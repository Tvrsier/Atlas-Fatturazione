# Ambienti Atlas — decisioni e verifiche residue

Fonte: D-007/D-008/D-011 nel [registro](DECISIONS.md), messaggio PM del 2026-10-26.
Architettura multirepo FE/BE/workers Lambda invariata. Questo documento non configura alcun servizio.

| Ambiente | Decisione approvata | Stato verificato |
| --- | --- | --- |
| DEV / integrazione | KatanaLab; PostgreSQL via Tailscale a `100.84.1.10` | Host comunicato dal PM; nessuna connessione, verifica rete, versione o stato DB effettuata |
| PROD | AWS, coerente con direzione serverless già approvata | Nessuna risorsa ispezionata o creata; topologia, dimensionamento e deployment restano da progettare |
| TEST separato AWS | Da considerare in futuro per dataset consolidati o integrazioni non riproducibili adeguatamente in DEV | Non implementato, non autorizzato e non prerequisito della prima verticale |

KatanaLab è il riferimento DEV/integrazione. Non è stabilito da questo messaggio dove debba
girare ogni processo FE/BE/worker: modalità di avvio e collegamento saranno documentate in A7/A9.
I test deterministici devono poter usare fixture e fake senza servizi AWS reali a ogni esecuzione.
La simulazione riguarda i comportamenti necessari ad Atlas, non una copia completa di AWS.
Non è stata scelta una suite di emulatori cloud o un'infrastruttura aggiuntiva.

## Configurazione e segreti

- Credenziali fornite dal PM nel `.env` locale del progetto, mai versionate, copiate nei rapporti
  o stampate. Non crearle né modificarle in questa fase; non leggere il `.env` per questo aggiornamento.
- Il codice attuale usa `POSTGRES_CONNECTION_STRING` e carica `backend/.env` tramite
  [Settings](../../backend/app/config/settings.py), righe 15–25. Il percorso operativo del `.env`
  va esplicitato in A7 senza introdurre automaticamente una seconda copia o spostare segreti.
- [env Alembic](../../backend/alembic_backups/env.py) prende la URL da Settings. I valori di esempio
  in `alembic.ini` non determinano il database DEV scelto dal PM e non vanno usati per inferire credenziali.
- Porta, nome DB, versione PostgreSQL, ruoli/permessi, opzioni TLS e isolamento dei dati di test
  non sono noti. Tailscale non decide da solo le opzioni TLS del driver.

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
| Endpoint completo senza segreti, DB, versione, TLS, ruoli, raggiungibilità Tailscale | PM/amministratore KatanaLab + sviluppatore | Configurazione e connessione A7 |
| Stato revisioni applicate, dati da preservare e target sacrificabile per prove | PM/amministratore + sviluppatore | Verifica live A8 |
| Topologia PROD, rete/certificati SDI, volumi/costi/RPO/RTO | PM + tecnico, C6/C9 | Piano PROD A12 e implementazioni successive |
| Criterio concreto per introdurre AWS TEST | PM dopo limite DEV documentato | V4, differito |

Nessuna scelta di host equivale ad autorizzazione ad accedere a DB, modificare rete o creare servizi.
