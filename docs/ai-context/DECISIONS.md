# Registro decisioni

Aggiornato: 2026-12-01 dopo sincronizzazione D-037; baseline 2026-10-26. Fonte conversazionale: chat corrente Atlas, messaggi PM sull'architettura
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

| D-024 | Windows `E:\Projects\Atlas-Fatturazione` e WSL `/home/tvrsier/projects/Atlas-Fatturazione` entrambi autorevoli | PM, chat del 2026-12-01: «rendi autorevole anche la workdir originale». Superata l’esclusività WSL; selezionato Windows per la revisione Claude corrente. Verificare sempre percorso/root Git/branch/HEAD/stato; nessuna sincronizzazione automatica, autorizzazione implementativa o accesso a segreti/DB/AWS impliciti |

| D-025 | C1 — Target primo rilascio: studi commercialisti (pilota già aderente) che registrano e gestiscono gli account delle aziende clienti, con regimi fiscali diversi. Tutti i TipoDocumento previsti; emissione FPR12 (B2B e B2C) principale, FPA12 da gestire; fatture passive e liquidazione IVA incluse | PM (Giacomo), chat Cowork 2026-12-01. Il perimetro fiscale effettivo di ogni TD/regime richiede comunque B1/B2; nessuna conformità dichiarata |
| D-026 | C2 — Tenancy: tenant = azienda (P.IVA/CF); lo studio opera tramite deleghe concesse dall'azienda. Ruoli: titolare studio, collaboratore studio, titolare azienda cliente | PM, chat 2026-12-01. Matrice permessi di dettaglio e assegnazione collaboratori→aziende da formalizzare nell'ADR C2. Sostituisce il modello attuale azienda=utente |
| D-027 | C3 — Autenticazione definitiva con AWS Cognito; MFA obbligatoria per utenti studio, opzionale per utenti azienda | PM, chat 2026-12-01. DEV KatanaLab: modalità di sviluppo da definire nell'ADR (pool Cognito DEV o equivalente) |
| D-028 | C4 — Congelamento all'emissione: bozza modificabile; all'emissione numero, snapshot dati/PDF/XML e accodamento invio; dopo, solo documenti di variazione. Scarto SDI: distinguere errori di generazione (sistema) da errori di compilazione (utente); nel secondo caso è l'utente a correggere | PM, chat 2026-12-01. Classificazione codici errore SDI e regole su numero/data in reinvio da ricavare da B1/B2 |
| D-029 | C5 — Numerazione automatica per azienda/anno/sezionale, modificabile dall'utente durante la compilazione (con controllo di unicità); immutabile dopo l'emissione. Sezionali configurabili | PM, chat 2026-12-01 (chiarimento: «in fase di compilazione») |
| D-030 | C6 — Canale SDI proprio, titolare Atlas (entità distinta da Piksel). Accreditamento non avviato | PM, chat 2026-12-01. Accreditamento SDICoop trasmissione/ricezione è percorso critico per il rilascio con invii reali |
| D-031 | C7 — Passive anomale (destinatario non corrispondente, duplicati, date incoerenti) in coda «Da verificare»; non entrano in IVA finché non confermate | PM, chat 2026-12-01 |
| D-032 | C8 — Conservazione a norma tramite conservatore esterno qualificato integrato; Atlas resta archivio operativo. Cessazione: export completo + periodo di sola lettura, poi cancellazione/anonimizzazione secondo obblighi (B4) | PM, chat 2026-12-01. Fornitore e durata periodo da definire |
| D-033 | C9 — Volumi primo anno 5.000–50.000 documenti/mese; disponibilità best effort; budget AWS PROD < 200 €/mese; RPO 5 min / RTO 4 h nel primo anno; incidenti gestiti dal team Atlas in orario lavorativo. Vincolo: una fattura conservata non deve mai andare persa; migrazione successiva verso infrastruttura con perdita quasi nulla | PM, chat 2026-12-01. Integra D-007/D-008 senza modificarle |
| D-034 | C10 — Invii incerti: lo studio vede lo stato «Incerto» e può riconciliare; ritrasmissione solo dopo verifica; supporto Atlas per casi tecnici; audit completo | PM, chat 2026-12-01 |
| D-035 | Accreditamento SDI (C6/D-030) subordinato all'apertura della P.IVA di Atlas: preparazione da dicembre 2026, apertura prevista indicativamente gennaio 2027. Backlog: aggiunto A13 Terraform PROD AWS (TODO) | PM, chat 2026-12-01. Fino ad allora invii solo simulati (D-009); date indicative, non impegni |
| D-036 | KatanaLab (server Linux di proprietà del PM, nella tailnet) utilizzabile liberamente dagli agenti per DEV/integrazione; supera il limite D-011 per l'accesso a KatanaLab | PM, chat 2026-12-01. Il 2026-12-01 la VM Cowork non raggiunge la tailnet (Network unreachable): test eseguiti su PostgreSQL locale usa-e-getta |
| D-037 | Sincronizzare il lavoro Claude fra Windows e WSL preservando gli avanzamenti di entrambe | PM, chat del 2026-12-01: «Sincronizza il lavoro di Claude». Fusione dei file e riconciliazione degli ID; nessun avvio task, commit/push, migrazione o operazione DB/AWS incluso |

| D-038 | Autorizzazione PM all’intero backlog per accelerare e completare il codice | PM, chat del 2026-12-01: «autorizzo l’intero backlog per terminare il codice». Copre sviluppo e verifiche isolate; non equivale a decisioni mancanti inventate, DONE, deploy, invii SDI reali, uso dei segreti o modifiche ai database condivisi. Le dipendenze documentali possono essere analizzate nello stesso percorso; i blocchi effettivi restano espliciti |

| D-039 | Preparare una procedura PostgreSQL locale riproducibile perché non esiste ancora un target test isolato | Risposta PM del 2026-12-01 alla domanda sui test DB: «Non ancora: prepara una procedura locale riproducibile». Preparati Compose/runner per PostgreSQL sacrificabile locale; Docker è scelta tecnica di questa procedura, non nuova infrastruttura PROD. Nessun avvio o installazione runtime eseguito |

| D-040 | Installare Docker in WSL ed eseguire A15 in quell’ambiente | PM, chat del 2026-12-01: «Installa docker su wsl ed esegui in quell’ambiente A15». Disposto sblocco BLK→RDY e successiva acquisizione; autorizzate installazione locale e verifiche su PostgreSQL sacrificabile. Restano esclusi atlas_dev, .env, AWS, invii reali, commit/push e DONE automatico |

| D-041 | Committare e pubblicare il lavoro attuale, poi procedere con i prossimi passi | PM, chat del 2026-12-01: «Ok, commita e pusha pure il lavoro attuale poi procedi con i prossimi passi». Autorizzati commit/push del checkpoint verificato e prosecuzione da A8 su target temporaneo isolato; superati i limiti della sola sessione di pianificazione e la finestra notturna storica per questo avvio. Nessun DONE, deploy, invio reale o accesso a atlas_dev/.env implicito |

Le [policy correnti](ENGINEERING_POLICY.md) sono preservate, ma non provano implementazione.

## Decisioni C — indirizzi ricevuti, dettagli ancora aperti

ID conservati dal [readiness assessment](sources/documentation-readiness-assessment.md).
Le risposte PM raccolte da Claude sono importate come D-025–D-034; D-035 riguarda
accreditamento/Terraform e D-036 KatanaLab. Fonti: rapporti Cowork, non verifiche live di
questa sincronizzazione. Le domande sotto descrivono gli aspetti da dettagliare negli ADR,
non riaprono le scelte già registrate. Nessun task C è dichiarato DONE per questo import.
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

## Divergenza fra copie rilevata il 2026-12-01

Windows: HEAD f169e13, modifiche applicative/documentali non committate e nuovi task/rapporti
Claude. WSL: HEAD d1c63d5, working tree pulito prima di questo aggiornamento documentale.
Gli ID D-012–D-015 designano decisioni diverse nelle due copie: prima di un futuro merge occorre
riconciliarli preservando fonti e riferimenti. Nessuna rinumerazione o fusione eseguita qui.
D-024 identifica la stessa nuova decisione in entrambe le copie; non importa le altre decisioni.

## Riconciliazione eseguita — 2026-12-01

La divergenza descritta sopra è lo stato osservato prima della sincronizzazione. D-037 ne
autorizza la fusione: gli ID WSL D-012–D-015 e il comune D-024 sono preservati;
le decisioni Claude originariamente D-012–D-023 sono ora D-025–D-036, con riferimenti aggiornati.
La rinumerazione non cambia contenuto, fonte o stato di approvazione delle decisioni.
Gli originali e la tabella completa sono nel [rapporto di sincronizzazione](runs/workspace-sync-2026-12-01.md).
D-036 registra l'autorizzazione KatanaLab riportata da Claude; non è stata usata per collegarsi
qui né autorizza implicitamente a leggere `.env`. I limiti specifici di A8 su atlas_dev restano.
