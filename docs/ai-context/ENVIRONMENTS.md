# Ambienti Atlas — decisioni e verifiche residue

Fonte: D-007/D-008/D-011 precisate da D-012/D-013 nel [registro](DECISIONS.md), messaggio PM del 2026-10-26.
Architettura multirepo FE/BE/workers Lambda invariata. Questo documento non configura alcun servizio.

| Ambiente | Decisione approvata | Stato verificato |
| --- | --- | --- |
| DEV / integrazione | PostgreSQL 18.4 KatanaLab, Tailscale `100.84.1.10:5432`, DB `atlas_dev`, ruolo `atlas_dev_user` | Parametri PM, nessuna connessione o verifica live di versione/ruolo/stato DB |
| PROD | AWS, coerente con direzione serverless già approvata | Nessuna risorsa ispezionata o creata; topologia, dimensionamento e deployment restano da progettare |
| TEST separato AWS | Da considerare in futuro per dataset consolidati o integrazioni non riproducibili adeguatamente in DEV | Non implementato, non autorizzato e non prerequisito della prima verticale |

## Workspace di sviluppo corrente

FrostForge WSL2 Ubuntu 26.04 LTS, PyCharm WSL e progetto gestito con `uv`.
Repository: `/home/tvrsier/projects/Atlas-Fatturazione`.
Backend: `/home/tvrsier/projects/Atlas-Fatturazione/backend`.
Virtualenv: `/home/tvrsier/projects/Atlas-Fatturazione/backend/.venv`.
Percorso reale/root Git e presenza del virtualenv verificati; applicazione non avviata.
Non ripiegare sulla vecchia copia Windows: se WSL non è accessibile, fermarsi e segnalarlo.

KatanaLab è il riferimento DEV/integrazione. Non è stabilito da questo messaggio dove debba
girare ogni processo FE/BE/worker: modalità di avvio e collegamento saranno documentate in A7/A9.
I test deterministici devono poter usare fixture e fake senza servizi AWS reali a ogni esecuzione.
La simulazione riguarda i comportamenti necessari ad Atlas, non una copia completa di AWS.
Non è stata scelta una suite di emulatori cloud o un'infrastruttura aggiuntiva.

## Configurazione e segreti

- Il PM conferma il trasferimento locale di `backend/.env`. Non leggerlo, stamparlo, modificarlo
  o versionarlo senza autorizzazione PM esplicita, anche tramite comandi che lo caricherebbero
  implicitamente. Non creare credenziali né copiarle in documenti o rapporti.
- Il codice attuale usa `POSTGRES_CONNECTION_STRING` e carica `backend/.env` tramite
  [Settings](../../backend/app/config/settings.py), righe 15–25. Il percorso operativo del `.env`
  è ora confermato dal PM come `backend/.env`; A7 non deve introdurre copie o spostare segreti.
- [env Alembic](../../backend/alembic_backups/env.py) prende la URL da Settings. I valori di esempio
  in `alembic.ini` non determinano il database DEV scelto dal PM e non vanno usati per inferire credenziali.
- Porta `5432`, DB `atlas_dev`, versione `18.4` e ruolo `atlas_dev_user` sono dichiarati dal PM.
  Restano da verificare permessi effettivi, TLS, raggiungibilità e isolamento dei dati di test.
  Tailscale non decide da solo le opzioni TLS del driver.

## Primi task e gate operativi

1. [A7 — PostgreSQL DEV](tasks/A7.yaml), TODO: preparare/allineare il runbook di configurazione
   e le informazioni necessarie. Qualsiasi futura verifica di connessione richiederà RDY e scope PM
   esplicito; niente query o provisioning in questa fase.
2. [A8 — Migrazioni](tasks/A8.yaml), BLK: revisione statica e piano di verifica; prove reali solo
   dopo autorizzazione su un target DEV sacrificabile identificato. Non usare il DB di lavoro come
   ambiente da resettare e non assumere che sia vuoto.
3. [A9 — Progetto Fake SDI](tasks/A9.yaml) può essere discusso senza attendere il DB. Il fake non
   deve avere un database dedicato.

## Migrazioni: evidenze locali e rischi da validare

La directory corrente è `backend/alembic_backups`, selezionata in
[alembic.ini](../../backend/alembic.ini). Wrapper presente:
[app/scripts/migrate.py](../../backend/app/scripts/migrate.py).
La lettura delle revisioni mostra una catena da 0001 a 0014; non prova che il DB sia a head o
che ogni upgrade sia sicuro/eseguibile. Nessun comando Alembic è stato eseguito in questa sessione.

- [0005 upgrade](../../backend/alembic_backups/versions/0005_remove_invoice_client_snapshots.py)
  rimuove colonne snapshot: valutare dati e storia applicata prima di qualsiasi esecuzione.
- [0006 upgrade](../../backend/alembic_backups/versions/0006_recreate_invoice_and_client_tables.py)
  usa `sa.inspect(bind)` e controlli `has_table`; anche altre revisioni interrogano lo schema.
  Non assumere che `upgrade --sql` offline sia sufficiente o supportato da tutta la catena.
- Distinguere upgrade e downgrade nella revisione delle operazioni distruttive. Non modificare
  revisioni già applicate senza la conferma richiesta dalla policy; preferire correzioni forward-only.
- Chiedere disponibilità di target isolato, stato iniziale, eventuali dati esistenti e strategia
  di backup/ripristino. La disponibilità di un target di test su KatanaLab non è stata verificata.

## Sconosciuti da risolvere

| Informazione | Responsabile proposto | Attività bloccata |
| --- | --- | --- |
| TLS, permessi effettivi e raggiungibilità Tailscale; endpoint/DB/versione/ruolo già forniti dal PM | PM/amministratore KatanaLab + sviluppatore | Configurazione e connessione A7 |
| Stato revisioni applicate, dati da preservare e target sacrificabile per prove | PM/amministratore + sviluppatore | Verifica live A8 |
| Topologia PROD, rete/certificati SDI, volumi/costi/RPO/RTO | PM + tecnico, C6/C9 | Piano PROD A12 e implementazioni successive |
| Criterio concreto per introdurre AWS TEST | PM dopo limite DEV documentato | V4, differito |

Nessuna scelta di host equivale ad autorizzazione ad accedere a DB, modificare rete o creare servizi.
