# Rapporto — Baseline test e aggiunta A13

- Run ID: baseline-tests-2026-12-01. Agente: Claude (Cowork). Autorizzazione: richiesta PM in chat 2026-12-01.
- Commit iniziale `f169e13`; non committato. File: `tasks/A13.yaml` (nuovo, TODO, atto PM trascritto), `DECISIONS.md` (D-035).
- Ambiente: VM Linux del PC del PM; venv e node_modules creati fuori dal checkout (nessun file Windows toccato).

## Esiti osservati
| Componente | Comando | Esito |
|---|---|---|
| docs | `validate_context.py` (Python 3.12 + PyYAML) | PASS: 34 task (18 TODO, 16 BLK), DAG e link |
| shared-python | `pytest` | 9 passed |
| workers | `pytest` | 4 passed |
| backend | `pytest` | 97 passed, 43 errors: tutti `OperationalError` di connessione PostgreSQL (DB da `.env` non raggiungibile dalla VM; nessuna scrittura avvenuta) |
| frontend | `vitest run` | 32 passed (8 file) |
| frontend | `tsc --noEmit` (config attuale) | 0 errori; con `--strict`: 11 errori |
| frontend | `eslint .` | 3 errori, 9 warning |
| frontend | `vite build` | OK (warning dimensione chunk) |

## Note
- I test backend DB usano `POSTGRES_CONNECTION_STRING` dell'ambiente (transazioni con rollback):
  serve un PostgreSQL di test isolato/sacrificabile (A8) prima di eseguirli; non puntarli al DEV condiviso senza autorizzazione.

Nota sincronizzazione 2026-12-01: ID decisionali rimappati D-012–D-023 → D-025–D-036;
contenuti ed esiti non rivalidati. Originale preservato in `sources/workspace-sync-2026-12-01/`.
