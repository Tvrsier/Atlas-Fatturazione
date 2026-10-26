# Registro decisioni

Aggiornato: 2026-10-26. Fonte conversazionale: chat corrente Atlas, messaggi PM sull'architettura
SDI e sull'approvazione della ricostruzione. Non è disponibile un permalink stabile: non ne viene
inventato uno. Le analisi dell'assistente sono fonti secondarie.

## Decisioni approvate recuperabili

| ID | Decisione | Fonte e limiti |
| --- | --- | --- |
| D-001 | Destinazione AWS serverless; Lambda per preparare invii, leggere esiti e aggiornare tabelle | Messaggio PM della prima analisi. Non decide topologia, ingresso, database gestito o parametri |
| D-002 | Creare baseline, archiviare analisi, preservare policy e AGENTS componenti | Approvazione PM della ricostruzione con integrazioni. Autorizzazione documentale |
| D-003 | Task YAML TODO/RDY/JOB/REV/BLK/DONE; solo PM imposta RDY/DONE; agenti RDY→JOB e JOB→REV/BLK | Ultimo messaggio PM. Inizialmente tutti TODO/BLK, nessuno sviluppo autonomo |
| D-004 | Rapporti separati e handoff con scrittore unico | Ultimo messaggio PM. Il coordinatore aggrega i rapporti |
| D-005 | Nessuna modifica applicativa, a modelli, database o AWS in questa fase | Ultimo messaggio PM; vietata l'auto-autorizzazione di implementazioni |
| D-006 | Atlas è multirepo: frontend, backend e workers intesi come AWS Lambda | Chiarimento PM durante la ricostruzione: «il progetto è multirepo». La root Git unica osservata descrive il checkout locale, non sostituisce l'architettura o autorizza una migrazione a monorepo |
| D-007 | DEV e integrazione su KatanaLab; PostgreSQL DEV via Tailscale a `100.84.1.10`; PROD su AWS | Messaggio PM di ripresa dalla baseline del 2026-10-26. Credenziali nel `.env` locale del progetto, mai versionate. Host fornito dal PM, raggiungibilità/configurazione non verificate. Nessun accesso autorizzato in questa fase |
| D-008 | Ambiente TEST separato AWS differito e condizionale | Stesso messaggio: da considerare quando servono dataset consolidati o integrazioni non riproducibili adeguatamente in DEV. Non è un prerequisito obbligatorio della verticale né un ambiente da creare ora |
| D-009 | Simulazione dei comportamenti AWS rilevanti in DEV, con Fake SDI Server stateful estremamente leggero a supporto della verticale | Messaggio PM e precisazione finale: ricevere/validare XML, stato trasmissioni e notifiche simulate; riusare FakeSdiClient/validazione XML esistenti. Solo successo, scarto, timeout dopo ricezione e notifiche deterministiche. Nessuna replica SDI completa, DB dedicato, UI o infrastruttura complessa. Progettazione tecnica aperta, nessuna implementazione autorizzata |
| D-010 | Obiettivo futuro di esecuzione nella finestra 00:00–08:00, fino a due job leggeri e uno pesante, revisione umana obbligatoria e riserva del 40% della quota settimanale | Messaggio PM del 2026-10-26; finestra nel contesto Europe/Rome. Schedulazione e controllo quota non implementati. Non autorizza esecuzioni, agenti paralleli o automazioni; RDY/DONE restano esclusiva PM |
| D-011 | Questa fase aggiorna soltanto documentazione e backlog | Messaggio PM di ripresa e precisazione: tutti i task introdotti/aggiornati restano TODO/BLK; niente codice applicativo, DB, AWS, lettura/modifica segreti o creazione credenziali |
| D-012 | Workspace autorevole FrostForge WSL2 Ubuntu 26.04 LTS: `/home/tvrsier/projects/Atlas-Fatturazione`; backend `backend/`, Python `backend/.venv`, uv e PyCharm WSL | Messaggio PM di migrazione. Vecchia copia Windows vietata per modifiche/comandi/verifiche/fallback. Backend/.env trasferito localmente, nessuna lettura/stampa/modifica/versionamento senza autorizzazione esplicita |
| D-013 | DEV rimane PostgreSQL 18.4 KatanaLab via Tailscale `100.84.1.10:5432`, DB `atlas_dev`, ruolo `atlas_dev_user` | Parametri PM, non verificati con connessione. Solo aggiornamento documentale; codice, dipendenze, migrazioni e configurazioni servizi invariati; nessuna operazione DB/infrastrutturale |
| D-014 | Nuova baseline Alembic iniziale completa e indipendente dalla catena storica, con down_revision = None; 14 revisioni conservate come archivio non attivo | Messaggio PM del 2026-10-26: atlas_dev creato da zero su PostgreSQL 18.4 e senza tabelle. Autorizzate preparazione e validazione su target temporaneo isolato, non applicazione a DEV. A8 RDY/P0/HEAVY per prossima finestra notturna; nessuna esecuzione ora. Rimossa dipendenza A7 perché non blocca il lavoro isolato; A7 resta TODO. Se il target sicuro richiede nuovi permessi, analisi/generazione statica poi JOB→BLK. Niente PROD AWS, forzature dei modelli, eliminazione storica o commit/push automatici |

| D-015 | Piano notturno 26–27 ottobre 2026: LIGHT 1 A7 consolidamento DEV, HEAVY A8 nuova baseline, LIGHT 2 A9 progettazione Fake SDI | Messaggio PM del 2026-10-26. Finestra 27 ottobre 00:00–08:00 Europe/Rome. A7/A9 TODO→RDY, complessità LIGHT; A8 resta RDY/HEAVY secondo D-014. A7 solo runbook/evidenze/checklist senza DB o .env; A9 solo progetto, scelte aperte restano proposte. Nessuna dipendenza reciproca, nessuna esecuzione ora, scheduler o parallelismo implicitamente autorizzati. Riserva quota 40%, revisione umana, nessun DONE/commit/push automatico |

Le [policy correnti](ENGINEERING_POLICY.md) sono preservate, ma non provano implementazione.

## Decisioni mancanti C

ID conservati dal [readiness assessment](sources/documentation-readiness-assessment.md).
Restano **aperte** per gli aspetti sotto; le scelte già approvate sono sottratte esplicitamente
dalle domande residue. In particolare C9 è parzialmente definita da D-007/D-008, non chiusa.

| ID | Domanda PM | Supporto proposto | Implementazione dipendente |
| --- | --- | --- | --- |
| C1 | Funzionalità, clienti e documenti del primo rilascio e della verticale? | Sviluppatore e referente fiscale | Scope e accettazione |
| C2 | Tenant=utente, azienda o organizzazione? Più utenti/aziende e deleghe? | Responsabile tecnico | Identità e permessi |
| C3 | Autenticazione definitiva e lifecycle account/sessioni? | Responsabile tecnico | Credenziali, recupero e revoca |
| C4 | Quando congelare la fattura? Quali modifiche/correzioni per ogni fase? | Referente fiscale e sviluppatore | Stati, snapshot e contabilizzazione |
| C5 | Numerazione Atlas o utente? Sezionali e concorrenza? | Referente fiscale | Numerazione e conflitti |
| C6 | Titolare canale SDI e gestione accreditamento/certificati/incidenti? | Responsabile integrazione | Qualificazione e canale reale |
| C7 | Passive dubbie, duplicate, non attribuibili o da correggere? | Referente fiscale | Import ed eccezioni |
| C8 | Conservazione offerta/integrata/esterna? Export, cessazione e responsabilità? | Consulente competente | Policy dati e servizio |
| C9 | Volumi, budget, disponibilità, RPO/RTO e responsabilità operative? DEV KatanaLab/PROD AWS/TEST differito già decisi in D-007/D-008 | Responsabile tecnico | Dimensionamento, backup, allarmi, recovery; non rimettere in discussione gli ambienti approvati |
| C10 | Chi ritenta/riconcilia invii incerti? Quali audit e feedback? | Responsabile tecnico | Console e procedure |

## Proposte non approvate

- P-001: verticale su fixture sintetica semplice, per esempio TD01/EUR; non scope fiscale commerciale.
- P-002: snapshot, lavoro durevole, acquisizione atomica e archivio esiti con deduplica;
  valutare outbox database/coda. Non è una topologia già scelta.
- P-003: transizioni distinte per fattura, trasmissione, esito e contabilizzazione.
- P-004 (superata in parte da D-007–D-009): la proposta precedente rendeva AWS non produttivo
  un passaggio sequenziale. Ora DEV/integrazione sono su KatanaLab; AWS TEST è eventuale e
  differito, non gate obbligatorio. Restano da definire preparazione PROD e qualificazione reale.

Approvare la ricostruzione autorizza a documentare queste proposte, non a implementarle.

## Prossime decisioni

Registrare ID, stato, data, autore PM, fonte, domanda, scelta, alternative, motivazione, ambito,
impatti, task e decisione sostituita. Gli agenti preparano proposte; non attribuiscono approvazioni.
Una decisione non cambia automaticamente lo stato di un task: RDY/DONE richiedono il PM.

Dettagli persistenti: [ambienti](ENVIRONMENTS.md), [Fake SDI leggero](FAKE_SDI_PLAN.md),
[obiettivo autonomo futuro](AUTONOMOUS_EXECUTION.md). Le scelte tecniche elencate lì sono proposte
da risolvere nei task, non decisioni aggiunte per deduzione.

## Evidenze PM per A7/A8 — non rieseguite dall'agente

Fonte: messaggio PM di autorizzazione A8 del 2026-10-26, non log acquisiti o verifiche ripetute.
Il PM dichiara connessione SQLAlchemy con atlas_dev_user, FastAPI avviato in WSL e HTTP 200
su /openapi.json; grafo Alembic 0001→0014 lineare, alembic current senza revisione e schema
corrente senza tabelle applicative. Il database atlas_dev è stato creato da zero.
Questi fatti rendono superato il piano di applicare la catena storica a DEV, non completano
A7 e non autorizzano accessi all'ambiente DEV o lettura di backend/.env in questa sessione.

La validazione live futura di A8 richiede target temporaneo sicuro e identificato; l'autorizzazione
non comprende creare nuovi account/segreti o infrastruttura senza ulteriori permessi. Il lavoro
statico può procedere nella futura JOB anche se il live va bloccato. REV non sostituisce DONE PM.
