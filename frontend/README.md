# Atlas Fatturazione Frontend

Applicazione React/TypeScript basata su Vite per i flussi utente di Atlas Fatturazione. Il backend resta autorevole per autorizzazione, tenancy e calcoli fiscali.

## Workspace WSL

Percorso corrente: `/home/tvrsier/projects/Atlas-Fatturazione/frontend` su FrostForge,
WSL2 Ubuntu 26.04 LTS. Eseguire gli esempi Bash da questa directory; nessun fallback alla
precedente copia Windows. [Workspace autorevole](../README.md).

## Requisiti e installazione

- Node.js compatibile con le dipendenze del progetto.
- npm e `package-lock.json` come flusso di installazione riproducibile.

```bash
npm ci
npm run dev
```

Sono disponibili modalità Vite dedicate tramite gli script in `package.json`. I profili `.env.*` versionati contengono configurazione pubblica `VITE_*`; gli override locali restano ignorati. Nessuna variabile frontend può contenere segreti perché viene incorporata nel bundle client.

## Rete e sessione

La modalità `localhost` chiama direttamente il backend sulla porta `22000` e quindi esercita il CORS reale. La modalità `local-ngrok` è l'unica autorizzata ad attivare il proxy Vite: il browser chiama `/api/...`, Vite rimuove soltanto quel primo prefisso e inoltra il path reale al backend. Produzione e sviluppo ordinario non usano il proxy.

L'autenticazione è Bearer-only. Il token è conservato in `sessionStorage` per la sola tab corrente; profilo, dati fiscali e profili di pagamento restano in memoria e vengono ricaricati da `/auth/me`. Le vecchie chiavi auth in `localStorage` vengono eliminate all'avvio.

## Verifica

```bash
npm run lint
npm run test
npm run build
```

`npm run test` esegue soltanto test deterministici e indipendenti dai servizi. I test HTTP reali sono separati:

```bash
# In backend/, con configurazione locale valida
SCOPE=dev uv run python launcher.py --host 127.0.0.1 --port 22000 --overwrite-env

# In frontend/
npm run test:integration
```

La suite d'integrazione verifica esplicitamente la raggiungibilità del backend e fallisce con un messaggio operativo se il prerequisito manca.

## Struttura

- `src/`: pagine, componenti, client API, tipi e asset applicativi.
- `src/docs/`: privacy e termini caricati a runtime dalla registrazione.
- `public/`: asset statici pubblici.
- `docs/`: contratti consumer e specifiche storiche, indicizzati in [`docs/README.md`](docs/README.md).

I contenuti legali attuali usano dati di esempio e non sono approvati per produzione.
