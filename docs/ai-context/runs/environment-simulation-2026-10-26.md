# Rapporto — Ambienti DEV/PROD e simulazione SDI leggera

> Rapporto storico precedente alla migrazione WSL (D-012). I percorsi e comandi Windows sotto
> documentano quell'esecuzione, non vanno usati oggi o come fallback. Istruzioni correnti:
> [ENVIRONMENTS](../ENVIRONMENTS.md) e [indice AI](../README.md).

- Task ID: CONTEXT-ENV-SIMULATION (incarico documentale corrente, non claim di un task futuro).
- Run ID: environment-simulation-2026-10-26.
- Agente/coordinatore: agente principale della chat Atlas, nessun subagente avviato.
- Fonte/autorizzazione: messaggio PM di ripresa dalla baseline con precisazione sul Fake SDI leggero.
- Branch/worktree: `main`, checkout corrente Atlas; architettura multirepo invariata.
- Commit iniziale/finale: `f5ca4af8778186869d052766b6f542143e9efc30`, HEAD invariato; nessun commit creato.
- Stato: consegna documentale per revisione, nessuna integrazione/DONE auto-attribuita.

## Decisioni e modifiche

- D-007: DEV/integrazione KatanaLab, PostgreSQL via Tailscale `100.84.1.10`, segreti `.env` locali;
  PROD AWS. Raggiungibilità e configurazione non verificate.
- D-008: TEST AWS eventuale e differito, non gate obbligatorio per verticale/qualificazione.
- D-009: Fake SDI stateful minimo, riuso FakeSdiClient/XML, successo/scarto/timeout dopo ricezione/
  notifiche; nessun DB dedicato, UI o replica completa. Scelte tecniche F1–F6 ancora aperte.
- D-010: obiettivo futuro 00:00–08:00, fino a due leggeri e un pesante, revisione umana e riserva
  del 40% settimanale; scheduler e quota control non implementati o avviati.
- D-011: solo documentazione/backlog in questa fase, niente accessi o segreti.

Creati ENVIRONMENTS.md, FAKE_SDI_PLAN.md e AUTONOMOUS_EXECUTION.md, A7–A12 YAML e questo rapporto.
Aggiornati indice, stato corrente, decisioni, lacune, roadmap, handoff, protocollo task e
task V1/V2/V3/V4/V5/V6/C9. Analisi archiviate e policy non modificate.
V4 conserva l'identità del task AWS TEST, ora esplicitamente eventuale/differito; tolto il suo
ruolo di dipendenza obbligatoria da V5. A12 esplicita il piano PROD, preservando i gate reali.

## Backlog e ordine consigliato

33 task, 17 TODO e 16 BLK. Nessun RDY/JOB/REV/DONE, autorizzazioni/assegnazioni/integrazioni null.
A7→A8 per prerequisiti DEV; A9 progetto fake in discussione anche senza DB; C1/C4/C5/C10 e fonti
necessarie→V1; A10 supporto fake→V2, che richiede anche A7/A8. A11 non blocca la verticale.
I prerequisiti non autorizzano autonomamente gli agenti.

## Evidenze lette e limiti

Settings usa POSTGRES_CONNECTION_STRING e backend/.env; Alembic usa alembic_backups e la URL
da Settings. Letti wrapper/env e revisioni pertinenti senza importarli/eseguirli. Migrazione
0005 rimuove snapshot in upgrade; 0006 usa introspezione: nessuna garanzia di SQL offline completo.
FakeSdiClient attuale ignora bytes/nome, restituisce ID/data fissi e non è stateful. Riuso e adapter
minimi da progettare; nessuna duplicazione o refactor applicativo ora.

Nessun `.env` letto o modificato; nessuna credenziale creata. Nessuna connessione DB/Tailscale,
query, comando Alembic, suite/build applicativa, server fake, AWS/SDI, scheduler o lettura quota.
Hostname indicato dal PM non è una verifica di raggiungibilità o TLS. Norme esterne non ricontrollate.

## Controlli

Eseguiti dalla root, con Python bundled e PyYAML già disponibile nella directory temporanea
esterna al repository; nessun manifest o dipendenza applicativa modificato:

```powershell
$env:PYTHONPATH = 'C:\Users\Tvrsier\AppData\Local\Temp\atlas-context-yaml-validator'
& 'C:\Users\Tvrsier\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -B docs/ai-context/validate_context.py --initial
git diff --check
git status --short
```

| Controllo | Risultato osservato |
| --- | --- |
| YAML: sintassi, chiavi duplicate, campi/tipi, riferimenti e metadati | PASS, 33 task |
| Stati iniziali e assenza di autorizzazioni/claim | PASS, 17 TODO e 16 BLK |
| Dipendenze e decisioni bloccanti | PASS, grafo senza cicli e riferimenti esistenti |
| Link Markdown locali | PASS, 252 riferimenti |
| Policy integrale e AGENTS componenti | PASS, preservati; SHA-256 policy originale invariato |
| `git diff --check` | PASS, nessun errore sulle modifiche tracciate |

Il risultato non certifica l'applicazione o la correttezza delle migrazioni sul DB. Gli URL
esterni non sono stati interrogati e il controllo documentale non autentica le approvazioni PM.

Un primo controllo ha segnalato il link al diff ancora da generare. Lo snapshot pre-sessione
salvato nel TEMP del sandbox non è risultato disponibile al processo successivo; non viene
presentato come una base di confronto utilizzabile. Letti in memoria soltanto l'indice e i marker
di DECISIONS nell'archivio `docs/ai-context.zip`: precede la rettifica D-006 e non viene usato
come fotografia del working tree iniziale. Nessuna modifica all'archivio.

## Diff e stato Git

[Diff documentale cumulativo rispetto a HEAD](environment-simulation-2026-10-26.diff): la baseline
era già non committata, quindi comprende anche i documenti della precedente consegna e non va
interpretato come sole modifiche di questa sessione. Il riepilogo sopra identifica l'aggiornamento
corrente. Il diff include Markdown/YAML in ai-context, esclude il proprio file, il validator,
`.idea/` e `docs/ai-context.zip`. Non contiene file `.env` o credenziali.
Nessun git add/commit/push o cambiamento agli altri componenti in questa sessione.
Stato Git finale: i tre file tracciati di ingresso (`AGENTS.md`, `README.md`, `docs/README.md`)
erano già modificati dalla ricostruzione; restano non committati con `docs/ai-context/` non tracciata.
`.idea/` e `docs/ai-context.zip` erano preesistenti. Nessun task di sviluppo avviato.
