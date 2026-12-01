# Session handoff — Atlas, workspace WSL

## Stato complessivo corrente — 2026-12-01, dopo verifica A15 in WSL

- Contesto AI/policy/backlog recuperati; entrambe le workdir autorizzate (D-024).
- Lavoro Claude recuperato e sincronizzato Windows/WSL (D-037), originali e mappa ID
  decisionali conservati. D-038 autorizza lo sviluppo dell'intero backlog, senza inventare
  requisiti o dichiarare dipendenze/accettazioni soddisfatte.
- Codice Claude presente: download per UUID e ambiguità per numero, etichette stato corrette,
  strict TypeScript e correzioni lint. A5/A14 restano REV, non approvati o integrati dal PM.
- A15 implementato: emissione bozze desktop/mobile, snapshot PDF/XML, IVA solo all'emissione,
  numerazione e conflitti, retry emissione idempotente. **A15 REV**, blocco Docker rimosso.
- Docker Engine 29.10.1/Compose v5.8.1 installati e daemon attivo in Ubuntu WSL; PostgreSQL 18.4
  isolato usato per test, poi container/rete sacrificabili rimossi. Nessun Docker Desktop Windows.
- Verifiche attuali WSL: **161 test backend passati**, inclusi concorrenza, rollback,
  cache bozza/emessa, snapshot XML e testo PDF dopo variazione anagrafiche/pagamento, tenant.
  Frontend precedente, stesso codice applicativo: 35 test/typecheck/build PASS, lint 0 errori
  e 9 warning preesistenti; non rieseguito in WSL in questa run.
- Backlog: 3 REV, 10 RDY, 0 JOB, 15 BLK, 10 TODO, 0 DONE. Nessun task DONE; revisione e integrazione restano del PM.
- A8 (nuova baseline Alembic) resta RDY, non implementato o validato: A15 ha usato metadata
  JSONB già esistenti, nessuna nuova migration necessaria. Non confondere bootstrap metadata
  con applicazione di migrazioni. A16/A17, Fake SDI stateful, Cognito/tenancy/deleghe,
  qualificazione SDI e readiness AWS restano da realizzare nei rispettivi perimetri.
- Git: Windows main/f169e13, WSL main/d1c63d5; file aggiornati allineati ma storie Git diverse,
  working tree non puliti e nessun commit/push/deploy. `.env`, atlas_dev e AWS non toccati.

Rapporti: [sincronizzazione](runs/workspace-sync-2026-12-01.md),
[A15 implementazione e blocco iniziale](runs/A15-2026-12-01-codex.md),
[A15 verifica WSL](runs/A15-2026-12-01-wsl.md). Le sezioni sotto sono snapshot precedenti:
non sostituiscono questo riepilogo. Nessuna certificazione di prontezza alla produzione.


## Consegna corrente — A15 e ambiente di test, 2026-12-01

Autorizzazione generale D-038 registrata su tutti i task; i blocchi di requisiti/dipendenze
non sono stati dichiarati risolti. A15 è ora BLK per assenza del runtime PostgreSQL locale:
codice emissione/snapshot/numerazione/IVA e interfaccia implementati, prove DB ancora mancanti.
Procedura sacrificabile preparata per D-039; nessun container, migrazione o DB condiviso toccato.
16 test unitari backend e 35 frontend verdi; typecheck/build FE PASS, lint 0 errori/9 warning.
Nessun JOB o DONE attuale; i riepiloghi sotto sono storici. Backlog corrente: 16 BLK, 10 RDY, 2 REV, 10 TODO.
File di codice e documentazione allineati Windows/WSL; ambienti e storie Git restano separati.
Dettagli e limiti nel [rapporto A15](runs/A15-2026-12-01-codex.md).


## Sviluppo corrente — D-038, 2026-12-01

PM autorizza l’intero backlog per completare il codice. Autorizzazione generale registrata
nei task senza cancellare fonti, stati o blocchi precedenti. TODO indipendenti di analisi/specifica
portati a RDY per atto PM; dipendenze/informazioni mancanti non dichiarate complete.
A15 acquisito JOB da Codex, run A15-2026-12-01-codex; nessun altro claim o DONE.
Workspace Windows per lavoro condiviso, WSL per verifiche isolate; file modificati allineati.
Prima verticale: emissione, snapshot, numerazione e IVA delle sole fatture emesse.
Nessun accesso .env, DB condiviso, AWS o invio reale autorizzato per effetto del solo backlog.
I riepiloghi sottostanti descrivono gli stati delle sessioni precedenti.


## Handoff corrente — 2026-12-01, Europe/Rome

Coordinatore/scrittore unico: agente principale della chat Atlas. Fonte: PM «Sincronizza il
lavoro di Claude», D-037. Workspace corrente Windows; anche WSL autorizzato (D-024).
Sincronizzati codice Claude e contesto documentale con fusione a tre vie dalla base f169e13.
HEAD restano Windows f169e13 e WSL d1c63d5: nessun merge Git/commit/push effettuato.

Backlog unificato: 38 task, 15 TODO, 15 BLK, 6 RDY, 2 REV; nessun JOB o DONE.
A5/A14 REV con rapporto Claude; A13 TODO, A15–A17 RDY da fonte Cowork. A7/A8/A9
mantengono autorizzazioni/storia WSL e finestra storica del 27 ottobre, non ripianificata.
Nessun claim, transizione o sviluppo autonomo per effetto della sincronizzazione.

Decisioni Claude rimappate da D-012–D-023 a D-025–D-036, riferimenti aggiornati;
D-012–D-015 WSL preservati, D-024 comune, D-037 sincronizzazione. Gli originali sono
archiviati e la corrispondenza è nel [rapporto](runs/workspace-sync-2026-12-01.md).
I risultati test/build di Claude restano risultati riportati, non rieseguiti in questa sessione.
Nessun `.env`, virtualenv, node_modules, `.git`, configurazione IDE o ZIP copiato.
Nessuna migrazione, accesso DB/AWS, invio reale o commit/push eseguito.

Da revisionare prima di nuove esecuzioni: A5 conserva descrizione/scope documentali mentre
la sua autorizzazione/rapporto descrivono interventi sulla toolchain; A14 dipende da A5 ancora
REV. La fonte Cowork li raggruppa ma non formalizza nel campo dipendenze una deroga DONE.
Sono incongruenze preesistenti conservate, non autorizzazioni aggiunte dalla sincronizzazione.
Gli ADR C1–C10 vanno dettagliati alla luce delle risposte D-025–D-034.

## Snapshot precedenti — storico

## Workspace autorizzati — decisione PM del 2026-12-01 (D-024)

Sono autorevoli entrambi i workspace: `E:\Projects\Atlas-Fatturazione` (Windows) e
`/home/tvrsier/projects/Atlas-Fatturazione` (WSL). La decisione sostituisce il precedente
vincolo di esclusività WSL e il divieto di usare la copia Windows; WSL resta valido.
Per la chat corrente è selezionato il workspace Windows, dove sono presenti gli avanzamenti
Claude da revisionare. Prima di ogni attività verificare percorso reale, root Git, branch,
HEAD e working tree; non assumere copie sincronizzate né trasferire modifiche automaticamente.
Il cambio di workspace non autorizza nuovi task, accessi DB/AWS, lettura di `.env`, commit o push.

### Stato operativo verificato il 2026-12-01

Coordinatore/scrittore unico di questo aggiornamento: agente principale della chat Atlas.
Windows su main/HEAD f169e13 contiene modifiche non committate backend/frontend, task A13–A17
e rapporti Claude del 1 dicembre. La revisione richiesta è ancora da completare.
WSL su main/HEAD d1c63d5 non contiene questi avanzamenti. Nessuna equivalenza fra gli stati
backlog delle due copie è stata verificata. Collisioni D-012–D-015 da riconciliare prima di merge.
Questo aggiornamento modifica solo istruzioni e documentazione sui workspace; nessun codice,
task, segreto, database, infrastruttura o commit modificato. Conservare tutte le modifiche pregresse.

## Handoff precedente — storico, non stato operativo attuale


## Workspace autorizzati — decisione PM del 2026-12-01 (D-024)

Sono autorevoli entrambi i workspace: `E:\Projects\Atlas-Fatturazione` (Windows) e
`/home/tvrsier/projects/Atlas-Fatturazione` (WSL). La decisione sostituisce il precedente
vincolo di esclusività WSL e il divieto di usare la copia Windows; WSL resta valido.
Per la chat corrente è selezionato il workspace Windows, dove sono presenti gli avanzamenti
Claude da revisionare. Prima di ogni attività verificare percorso reale, root Git, branch,
HEAD e working tree; non assumere copie sincronizzate né trasferire modifiche automaticamente.
Il cambio di workspace non autorizza nuovi task, accessi DB/AWS, lettura di `.env`, commit o push.

### Stato operativo verificato il 2026-12-01

Coordinatore/scrittore unico di questo aggiornamento: agente principale della chat Atlas.
Windows su main/HEAD f169e13 contiene modifiche non committate backend/frontend, task A13–A17
e rapporti Claude del 1 dicembre. La revisione richiesta è ancora da completare.
WSL su main/HEAD d1c63d5 non contiene questi avanzamenti. Nessuna equivalenza fra gli stati
backlog delle due copie è stata verificata. Collisioni D-012–D-015 da riconciliare prima di merge.
Questo aggiornamento modifica solo istruzioni e documentazione sui workspace; nessun codice,
task, segreto, database, infrastruttura o commit modificato. Conservare tutte le modifiche pregresse.

## Handoff precedente — storico, non stato operativo attuale


- Data: 2026-10-26, Europe/Rome.
- Coordinatore unico: agente principale della chat Atlas, pianificazione notturna A7/A8/A9 per disposizione PM.
- Workspace: `/home/tvrsier/projects/Atlas-Fatturazione`, FrostForge WSL2 Ubuntu 26.04 LTS.
- Backend: `/home/tvrsier/projects/Atlas-Fatturazione/backend`.
- Python: `/home/tvrsier/projects/Atlas-Fatturazione/backend/.venv`; gestione uv, PyCharm WSL.
- Branch main, HEAD `f169e13f25117da08bcd9a07a2fd328bb8698c5d`; modifiche pregresse presenti all’avvio della pianificazione A8. Il checkout era pulito all’avvio della precedente sessione di migrazione.
- Nessun commit creato; aggiornamento soltanto documentale da revisionare.

## Autorizzazione e limiti

Fonte corrente: messaggio PM sul piano notturno A7/A8/A9, [D-015](DECISIONS.md); restano validi D-012/D-013/D-014.
Sessione attuale: solo backlog A7/A8/A9 e documentazione di pianificazione. Nessuna creazione di revisioni, modifica applicativa, test, dipendenze o configurazioni servizi.
Niente DB/AWS, comandi Alembic, avvio applicativo o infrastruttura. Non usare la vecchia copia
Windows per modifiche/comandi/verifiche/fallback; se WSL è indisponibile fermarsi e segnalarlo.
Backend/.env locale trasferito secondo il PM: non leggerlo, stamparlo, modificarlo o versionarlo
senza autorizzazione PM esplicita, anche tramite caricamento implicito dell'applicazione.

## Stato e verifiche

Percorso reale e root Git coincidono col workspace WSL; Ubuntu 26.04 LTS confermato.
Backend/.venv e file interprete presenti; nessun sync/install o modifica del virtualenv.
Policy e documenti letti solo nella nuova copia. Nessuna lettura .env o connessione DB.
Nella precedente sessione di migrazione: controlli documentali PASS, 33 YAML e 256 link locali;
limiti nel [rapporto di migrazione](runs/wsl-migration-2026-10-26.md).
La modifica concorrente a backend/launcher.py (reload_dirs), già presente all’avvio di questa
pianificazione, è lasciata intatta, non eseguita o collaudata.

PostgreSQL 18.4 su KatanaLab, `100.84.1.10:5432`, DB `atlas_dev`, ruolo `atlas_dev_user`:
Il PM dichiara ora verificati SQLAlchemy con atlas_dev_user, FastAPI WSL e /openapi.json HTTP 200; database creato da zero, nessuna tabella, grafo 0001→0014 e alembic current senza revisione. Non ripetuti dall’agente. Backend/.env confermato ma non accessibile senza autorizzazione esplicita. Restano TLS, permessi effettivi e target temporaneo isolato.
PROD AWS, TEST eventuale, multirepo FE/BE/workers Lambda e fake SDI minimo invariati.
Backlog: 33 task, 15 TODO, 15 BLK e 3 RDY (A7/A8/A9) per atto PM. Nessun JOB/REV/DONE o agente avviato. Autorizzazioni limitate ai rispettivi scope; assegnazione/review/integrazione null. Nessuna dipendenza reciproca o DONE implicito.

## Prossimo passo

Non eseguire i task ora. Piano del 27 ottobre 2026, 00:00–08:00 Europe/Rome: LIGHT 1 A7 (solo runbook/evidenze/checklist DEV), HEAVY A8, LIGHT 2 A9 (solo progetto Fake SDI, nessun server implementato). Nessun parallelismo implicito. Per A8: RDY→JOB, nuova baseline down_revision=None indipendente dalla storia archiviata non attiva, confronto schema completo e test su solo target temporaneo sicuro. Se il live richiede altri permessi, completare analisi/generazione statica e JOB→BLK con richiesta precisa. REV solo al termine; DONE esclusivo PM. A7 non è più dipendenza: i residui DEV non bloccano il lavoro isolato. Nessuna applicazione a atlas_dev, produzione, forzatura modelli o commit/push automatici.
C1–C10 e fonti B restano aperti nei rispettivi ambiti, senza riaprire scelte già approvate.

## Coordinamento e storia

Solo il coordinatore aggiorna questo handoff, gli esecutori scrivono rapporti separati.
Ricontrollare HEAD/working tree/workspace all'avvio. Rapporti Windows, percorsi temporanei,
.idea/ZIP e stati non committati descrivono sessioni storiche, non il checkout WSL inizialmente
pulito. Non riscrivere i vecchi comandi come esecuzioni Linux.

## Sessione di pianificazione A8

Autorizzazione trascritta come atto PM BLK→RDY nella storia di A8; eventi precedenti preservati.
Schema documentale esteso con complexity opzionale LIGHT/HEAVY, senza default sugli altri task;
aggiornato esclusivamente il relativo controllo di metadati, non codice applicativo.
Controlli documentali della precedente pianificazione A8: PASS su 33 YAML (17 TODO, 15 BLK, 1 RDY), DAG, riferimenti,
cronologia e 256 link locali; policy root e quattro AGENTS dei componenti preservati.
In quella sessione: Git diff --check senza errori whitespace; storia A7 invariata e storia A8 precedente preservata.
Nessun Alembic/DB/test applicativo eseguito; soltanto aggiornamenti e controlli di pianificazione.
Lo scheduler resta non implementato: RDY notturno è intenzione di pianificazione, non avvio automatico.

## Aggiornamento piano A7/A8/A9 — D-015

Atti PM TODO→RDY aggiunti ad A7/A9 preservando la storia; A8 resta RDY senza claim.
A7/A9 classificati LIGHT, A8 HEAVY. Data finestra riportata nei tre authorization.scheduling.
Nessuna quota misurata o riserva verificata: va controllata prima degli avvii. Scheduler non
implementato; il piano non garantisce esecuzione automatica. Rapporti separati e revisione umana;
solo PM può impostare DONE. Segreti, DB DEV e AWS restano esclusi dai permessi attuali.

Verifica documentale piano D-015: PASS su 33 YAML (15 TODO, 15 BLK, 3 RDY), DAG,
cronologie preservate, riferimenti e 260 link locali. Policy root/componenti invariate;
git diff --check senza errori. Nessun test applicativo o lavoro dei task eseguito.
