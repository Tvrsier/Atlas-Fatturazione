# Stato corrente verificato

Baseline originaria: 2026-10-26, `f5ca4af8778186869d052766b6f542143e9efc30`.
Workspace WSL verificato il 2026-10-26, HEAD `f169e13f25117da08bcd9a07a2fd328bb8698c5d`,
branch `main`, working tree inizialmente pulito. L'analisi applicativa sotto resta quella
precedente: non rieseguiti test applicativi né verificato lo stato delle migrazioni.
Metodo: lettura, ricerca riferimenti, inventario e Git; non collaudo applicativo.
Le analisi originali sono [archiviate](sources/architecture-assessment.md); gli entrypoint
principali sono stati ricontrollati nella ricostruzione.

Architettura confermata dal PM: **multirepo**, con frontend, backend e workers AWS Lambda
([D-006](DECISIONS.md)). Nel checkout esaminato i comandi Git restituiscono una root unica:
osservazione locale da non confondere con la decisione sull'organizzazione del progetto.
La disposizione dei repository nell'installazione precedente non è stata recuperata.

## Migrazione del workspace verificata

- Workspace/root Git: `/home/tvrsier/projects/Atlas-Fatturazione`.
- Backend: `/home/tvrsier/projects/Atlas-Fatturazione/backend`.
- Virtualenv e file interprete presenti: `backend/.venv/bin/python`; nessun sync/install.
- Sistema osservato: Ubuntu 26.04 LTS in WSL2. Host FrostForge e PyCharm WSL dichiarati dal PM;
  progetto gestito con `uv`. Non usare la vecchia copia Windows per comandi o fallback.
- PostgreSQL DEV 18.4 su KatanaLab, `100.84.1.10:5432`, DB `atlas_dev`, ruolo `atlas_dev_user`:
  dati forniti dal PM, non verificati con connessione. [Ambienti](ENVIRONMENTS.md).
- `backend/.env` trasferito secondo il PM; nessuna lettura, stampa, modifica o versionamento.
  Necessaria autorizzazione esplicita anche per accesso tramite caricamento applicativo.

## Direzione approvata successiva alla baseline — non implementazione

- D-007/D-008: DEV/integrazione KatanaLab, PostgreSQL via Tailscale `100.84.1.10`, credenziali
  locali `.env` non versionate; PROD AWS; TEST AWS eventuale e differito. Nessuna raggiungibilità
  o configurazione DB/AWS verificata. [Dettagli](ENVIRONMENTS.md).
- D-009: Fake SDI stateful estremamente leggero a supporto della verticale, riusando codice
  esistente. Non implementato; l'attuale FakeSdiClient non mantiene stato, ignora XML e non genera
  notifiche né timeout dopo ricezione. [Piano e limiti](FAKE_SDI_PLAN.md).
- D-010: obiettivo 00:00–08:00, fino a due job leggeri e uno pesante, revisione umana e riserva
  del 40% della quota settimanale. Scheduler/controllo quota non implementati o attivati.
  [Informazioni da definire](AUTONOMOUS_EXECUTION.md).
- D-011: aggiornamento soltanto documentale; nessun task RDY, accesso DB/AWS o modifica segreti.

| Ambito | Stato dal codice | Evidenza e righe indicative |
| --- | --- | --- |
| Frontend | Editor/lista collegati alle API; altre pagine con mock | [executeSubmit](../../frontend/src/pages/InvoiceEditor.tsx), 902; [Documents](../../frontend/src/pages/Documents.tsx), 11 |
| FastAPI | Auth, fatture/clienti e download registrati | [create_app](../../backend/app/main.py), 54–56; [router](../../backend/app/modules/invoices/router.py) |
| Creazione | Pydantic/Decimal; persistenza fattura e relazioni; DRAFT o READY; movimenti IVA e commit | [create_invoice](../../backend/app/modules/invoices/services/invoice_service.py), 73, 99, 183, 185 |
| Documenti | BackgroundTasks in-process, tre tentativi; file atomici locali e rigenerazione | [job](../../backend/app/workers/invoice_documents.py), 14; [service](../../backend/app/modules/invoices/documents/service.py), 55, 97 |
| Immutabilità | DTO rilegge User/Client/indirizzo correnti: snapshot incompleto | [_build_dto](../../backend/app/modules/invoices/documents/service.py), 154 |
| XML API | Separato dal modulo FatturaPA; FPR12/RF01 fissati; nessun gate XSD nel service | [build_invoice_xml](../../backend/app/modules/invoices/documents/xml_generator.py), 33, 45; [service](../../backend/app/modules/invoices/documents/service.py), 82 |
| Modulo FatturaPA | Converter, generatore, parser, validatore presenti, percorso diverso dall'API | [service](../../backend/app/modules/invoices/xml/service.py), [validator](../../backend/app/modules/invoices/xml/validator.py) |
| Sender | Handler SQS, S3 e fake; risultato non persistito | [handler](../../workers/app/transmission_sender/handler.py), 20, 38; [process_job](../../workers/app/transmission_sender/service.py), 29 |
| Contratto | Job SDI v1 tipizzato/versionato; schema non equivale ad autorizzazione tenant | [modello](../../shared-python/src/atlas_fatturazione/contracts/sdi.py), [contratto](../../shared-python/docs/contracts/sdi-transmission-job-v1.md) |
| Esiti | Nessun ingresso/parser/storico completo individuato; WSDL presenti | [route](../../backend/app/main.py), [WSDL](../../backend/resources/SDIcoop/schemas/latest/TrasmissioneFatture_v1.1.wsdl) |
| Passive/IVA | Import, hash, periodi, movimenti e liquidazioni; destinatario stub, matching/S3 TODO | [import](../../backend/app/modules/passive_invoices/services/passive_invoice_import_service.py), 145, 192, 213; [guida](../../backend/docs/vat_and_passive_invoices_README.md) |
| Autenticazione | JWT e lookup utente; login con credenziale condivisa di sviluppo | [login](../../backend/app/modules/auth/router.py), 205–216 |
| Tenancy | company_id da User.id, query/download filtrati; organizzazioni/ruoli non definiti | [creazione](../../backend/app/modules/invoices/services/invoice_service.py), 92; [repository](../../backend/app/modules/invoices/documents/repository.py), 15 |
| AWS/deploy | PROD AWS; DEV/integrazione KatanaLab, TEST AWS differito; nessuna IaC/pipeline completa riscontrata | [decisioni](DECISIONS.md), [ambienti](ENVIRONMENTS.md), [workers](../../workers/README.md) |

```mermaid
flowchart LR
  UI[Editor] --> API[POST invoices]
  API --> DB[(PostgreSQL: DRAFT o READY)]
  API --> BG[BackgroundTasks]
  BG --> FS[PDF XML locali]
  DB -. producer mancante .-> Q[SQS]
  S3[S3 XML] --> W[Sender Lambda]
  Q --> W
  W --> F[FakeSdiClient]
  F --> R[Risultato non persistito]
  R -. raccordo mancante .-> DB
  E[Esiti SDI] -. ingresso e applicazione mancanti .-> DB
```

## Rischi e contraddizioni aperte

- UI "inviata" dopo READY: [editor](../../frontend/src/pages/InvoiceEditor.tsx), 933.
- RETRY non diventa errore parziale SQS; eccezioni senza gestione per record e nessuna deduplica
  persistente: [handler](../../workers/app/transmission_sender/handler.py), 25–38.
- Commit/task in memoria non atomici; file/DB senza protocollo di recovery distribuito.
- Download per numero/azienda ambiguo fra anni/sezionali: [repository](../../backend/app/modules/invoices/documents/repository.py), 15;
  [indice univoco](../../backend/app/db/models/invoice.py), 256.
- Movimenti IVA anche per bozze; sync login solo READY/ISSUED: [creazione](../../backend/app/modules/invoices/services/invoice_service.py), 183;
  [sync](../../backend/app/modules/vat/services/vat_login_sync_service.py), 41.
- Policy typing forte contro strict/noImplicitAny false: [config](../../frontend/tsconfig.app.json), 19–22.
- Specifiche storiche e snapshot non equivalgono a contratti allineati: [task A1](tasks/A1.yaml).

## Inventario e limiti

Correnti: AGENTS, README componenti, contratto SDI, distribuzione package, threat model.
Storici: prompt IVA/passive, db_startup, specifiche documenti/pagamenti secondo gli indici.
Bozze: termini/privacy. Esterni da verificare: XSD/WSDL/PDF e materiali accreditamento.
Backlog e memorie non recuperati: [dettaglio](README.md).
Le vecchie note di staging/pulizia non sono prove dello stato Git corrente.

Nessuna suite, build, migrazione, chiamata SDI/AWS, verifica certificati, carico o restore
eseguiti in questa ricostruzione. Test presenti non significa test superati. Nessuna certificazione
production-ready. I controlli documentali sono rendicontati nel [rapporto di recupero](runs/context-recovery-2026-10-26.md).
