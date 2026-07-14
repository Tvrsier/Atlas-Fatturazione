# Threat model sintetico: rete, sessione e documenti

Ultima verifica: 2026-07-14. Ambito: Step 5 della riorganizzazione.

## Confini e asset

- Browser non fidato -> frontend Vite/statico -> API FastAPI.
- API -> database tenant-scoped e storage locale di fatture, XML, PDF e allegati.
- Asset sensibili: token Bearer, identità utente, dati fiscali e di pagamento, fatture e documenti generati.

## Minacce e controlli applicati

| Minaccia | Controllo attuale | Verifica |
| --- | --- | --- |
| Origine web non autorizzata | allowlist CORS esplicita; niente wildcard/credentials; metodi e header limitati | test automatici e smoke browser diretto |
| Divergenza tra proxy e API | `/api` appartiene solo a Vite `local-ngrok`; backend con path invarianti | test URL, route e smoke proxy |
| Lettura cross-tenant | query e download filtrati per `company_id`; risorsa altrui restituisce 404 | test API cross-tenant esistente |
| Accesso diretto allo storage | rimosso il mount pubblico `/data`; accesso documenti solo tramite endpoint autenticati | ispezione route e test |
| Cache di dati finanziari | `Cache-Control: no-store` e `Pragma: no-cache` su auth, fatture e documenti | test middleware |
| Persistenza eccessiva nel browser | token in `sessionStorage`; profilo e pagamenti soltanto in memoria; pulizia chiavi legacy | test storage |
| PII nei log applicativi | richieste loggate senza query/body/header; auth senza email o payload JWT | ispezione e test regressivi |

## Rischi residui e gate pre-produzione

1. Il Bearer token resta leggibile da JavaScript: una XSS può sottrarlo. La migrazione a cookie `HttpOnly`, `Secure`, `SameSite` richiede una decisione su domini, CSRF e rinnovo sessione e non va introdotta senza quel contratto.
2. Origini e domini di produzione sono ancora placeholder. Prima del deploy occorre configurare una allowlist esatta e verificare preflight, download e scadenza sessione sul dominio reale.
3. Lo smoke locale simula il proxy `local-ngrok`; un tunnel ngrok reale va validato quando viene usato, inclusi HTTPS, header inoltrati e WebSocket/HMR.
4. I test di autenticazione esistenti registrano payload e token nelle sole catture di test. I log CI devono essere privati e soggetti a retention minima finché le fixture non vengono rese meno verbrose.
5. Non esistono ancora CSP e strategia completa anti-XSS. Vanno definite insieme a hosting statico, dipendenze terze e contenuti consentiti.

## Configurazione operativa

- Locale diretto: frontend `npm run dev:localhost`, backend su `localhost:22000`, `ALLOW_ORIGINS=http://localhost:8080,http://127.0.0.1:8080`.
- Tunnel locale: frontend `npm run dev:local-ngrok`; il browser usa `/api`, Vite inoltra al backend rimuovendo il solo prefisso di trasporto.
- Produzione: `VITE_USE_PROXY=false`, HTTPS obbligatorio, hostname definitivi e `ALLOW_ORIGINS` senza wildcard.
