# Session handoff — Atlas, workspace WSL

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
