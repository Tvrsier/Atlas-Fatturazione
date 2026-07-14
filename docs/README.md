# Inventario documentazione e risorse

Ultima verifica: 2026-07-13.

Questo indice definisce proprietà e autorevolezza dei materiali presenti nel workspace. La vicinanza al componente proprietario prevale sulla duplicazione tra repository.

## Fonti autorevoli

| Ambito | Fonte autorevole | Consumatori |
| --- | --- | --- |
| API e autorizzazione | Route, dipendenze e modelli Pydantic in `backend/app/` | Frontend e workers |
| Persistenza e migrazioni | Modelli SQLAlchemy e migration del backend | Backend e operazioni |
| Contratti frontend | Client e tipi in `frontend/src/` | UI React |
| Validazione XML FatturaPA locale | Schemi versionati in `backend/resources/invoices/schemas/` | Backend e test XML |
| Contenuti legali mostrati dalla UI | Markdown in `frontend/src/docs/` | Registrazione frontend |
| Contratti asincroni | Package `atlas-fatturazione-contracts` in `shared-python/src/atlas_fatturazione/contracts/` | Workers e futuri producer |

## Inventario per componente

### Workspace

- `README.md`: mappa operativa del workspace.
- `AGENTS.md`: istruzioni stabili.
- `project-management/`: backlog e checkpoint locali ignorati da Git; non sono documentazione di prodotto.
- `docs/security/network-and-client-state.md`: threat model e requisiti operativi di rete, sessione e documenti.

### Backend

- `backend/docs/api-endpoints.md`: riferimento descrittivo delle API; il codice resta autorevole.
- `backend/docs/invoices.post.schema.json`: snapshot JSON del contratto di creazione fattura, da mantenere sincronizzato con Pydantic e test.
- `backend/docs/vat_and_passive_invoices_README.md`: guida funzionale del modulo IVA/fatture passive.
- `backend/app/modules/invoices/xml/README.md` e `backend/tests/test_xml/README.md`: guide locali al modulo e ai test XML.
- `backend/docs/*CHANGE*`, `db_startup.md`, `invoice_documents_backend.md` e `passive_invoices_vat_summary_agent_prompt.md`: specifiche di implementazione storiche, utili come contesto ma non autorevoli.
- `backend/resources/invoices/`: schemi e fixture runtime/test.
- `backend/resources/SDIcoop/` e `backend/resources/accreditamentoSDI/`: materiale esterno di riferimento, non aggiornato automaticamente.

La collocazione della documentazione SDI nel backend è **temporanea**. Questi materiali sono trasversali al prodotto e dovranno essere spostati in `docs/reference/sdi/` nella root quando il workspace sarà versionato in un repository Git privato. Fino ad allora restano nel backend per non perdere tracciabilità Git.

### Frontend

- `frontend/docs/api-endpoints.md`: vista consumer del contratto, non fonte autorevole.
- `frontend/docs/invoices.*.schema.json`: snapshot usati per confronto documentale; devono essere verificati contro il backend prima di una modifica contrattuale.
- `frontend/docs/*CHANGE*` e `invoice_documents_frontend.md`: specifiche storiche di implementazione.
- `frontend/src/docs/privacy_*.md` e `terms_*.md`: contenuti caricati a runtime dalla registrazione.
- `frontend/public/` e `frontend/src/assets/`: asset applicativi runtime.

### Workers e shared Python

- `workers/README.md`: stato e confini del worker.
- `shared-python/README.md`: API, sviluppo e build del package `atlas-fatturazione-contracts` 0.1.x.

## Duplicati e pulizia eseguita

- Rimosse dal frontend cinque copie byte-identiche degli schemi FatturaPA già posseduti dal backend e non importate dall'applicazione.
- Rimossa dalla working tree una pagina autenticata del portale di accreditamento SDI con relativi asset browser. Conteneva identificativi fiscali e non era una risorsa applicativa.
- Sostituiti i README boilerplate o riferiti a package non più presenti.

## Materiali locali, generati o sensibili

Le esclusioni Git coprono virtualenv, cache, IDE, output di build, file `.env`, log e dati runtime nei repository che li producono. In particolare:

- `backend/data/`, `backend/logs/`, cache e file `.env*` sono locali;
- `frontend/node_modules/`, `frontend/dist/`, cache e `.env.localhost` sono generati o locali; i profili `.env.*` già versionati contengono soltanto configurazione pubblica `VITE_*` destinata al bundle client;
- `.venv/` e `.idea/` non devono essere versionati.

Non inserire snapshot autenticati, dati cliente, fatture reali, credenziali, chiavi private o certificati client privati nelle risorse versionate.
Le variabili `VITE_*` sono pubbliche per definizione: nessun segreto deve essere affidato a un file ambiente del frontend, anche quando è ignorato da Git.

## Rischi e decisioni aperte

1. I contenuti legali frontend contengono ancora identità e contatti di esempio (`Atlas S.r.l.`, dominio `.example`). I documenti ufficiali non esistono ancora: le bozze restano intenzionalmente non approvate e dovranno essere sostituite prima della produzione.
2. Le copie backend e frontend di `api-endpoints.md` e degli schemi JSON non sono identiche. Prima di considerarli contratti pubblici occorre validarli contro route, modelli e test correnti.
3. Il materiale SDI/FatturaPA copiato nel repository non registra ancora URL sorgente, data di acquisizione, checksum ufficiale o procedura di aggiornamento.
4. La pagina autenticata rimossa può essere ancora presente nella cronologia Git pubblica. Il passaggio a Forgejo risolverà il rischio soltanto se il nuovo repository non importerà la history contaminata e il repository pubblico verrà rimosso o reso inaccessibile; cambiare il solo remote non costituisce bonifica.
5. Le vecchie astrazioni già in cancellazione nello staging di `shared-python` non fanno parte della nuova API; il package 0.1.x espone soltanto contratti cross-component intenzionali.

## Decisione differita: repository del workspace

Il Product Owner prevede di creare un repository Git privato per l'intera root `Atlas-Fatturazione`, probabilmente ospitato su Forgejo nella futura home lab. L'operazione è differita di alcune settimane, dopo la preparazione della nuova infrastruttura.

Quando il repository della root sarà disponibile:

1. spostare la documentazione trasversale da `backend/resources/SDIcoop/` e `backend/resources/accreditamentoSDI/` a `docs/reference/sdi/`;
2. lasciare nel backend soltanto schemi e fixture effettivamente consumati da codice o test;
3. aggiornare collegamenti e indici nei repository componenti;
4. verificare provenienza, versioni e checksum del materiale esterno prima del primo commit nel repository workspace.
