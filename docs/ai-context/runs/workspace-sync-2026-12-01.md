# Sincronizzazione Windows ↔ WSL — 2026-12-01

- Fonte: PM, chat corrente: «Sincronizza il lavoro di Claude», D-037.
- Coordinatore: agente principale della chat Atlas; task di sincronizzazione fuori dal backlog.
- Origine Claude: Windows main/f169e13, lavoro non committato; destinazione WSL main/d1c63d5.
- Fusione da base comune f169e13. Nessun commit, push o riscrittura della storia Git.
- Rientrano in Windows anche gli aggiornamenti di contesto WSL e la riga reload_dirs del launcher
  già presente in d1c63d5; non è una nuova implementazione di questa sessione.

## Conflitti risolti

AGENTS e documenti correnti fusi preservando la doppia autorevolezza e i limiti sui segreti.
Mantenuti i contenuti WSL di migrazione, ambiente, baseline e backlog A7/A8/A9.
Importati codice/test Claude, A5 aggiornato, A13–A17 e tre rapporti Cowork.
Nessun task cambiato di stato durante la sincronizzazione; nessun RDY/DONE aggiunto.
Risultati test/build Claude conservati come evidenze riferite, non verifiche di questa sessione.

| ID originale Claude | ID unificato |
| --- | --- |
| D-012 | D-025 |
| D-013 | D-026 |
| D-014 | D-027 |
| D-015 | D-028 |
| D-016 | D-029 |
| D-017 | D-030 |
| D-018 | D-031 |
| D-019 | D-032 |
| D-020 | D-033 |
| D-021 | D-034 |
| D-022 | D-035 |
| D-023 | D-036 |

Gli ID WSL D-012–D-015 restano invariati. D-024 è comune; D-037 registra questa sincronizzazione.
Gli originali (prima della rimappatura) sono conservati come testo sotto
[sources/workspace-sync-2026-12-01](../sources/workspace-sync-2026-12-01/).
Fonti conversazionali Cowork riprese dai rapporti Claude; nessun permalink o log inventato.

## File sincronizzati

- `AGENTS.md` (both)
- `README.md` (WSL-only)
- `backend/README.md` (WSL-only)
- `backend/app/modules/invoices/documents/exceptions.py` (Windows-only)
- `backend/app/modules/invoices/documents/repository.py` (Windows-only)
- `backend/app/modules/invoices/documents/router.py` (Windows-only)
- `backend/app/modules/invoices/documents/service.py` (Windows-only)
- `backend/launcher.py` (WSL-only)
- `backend/tests/test_invoices_api.py` (Windows-only)
- `docs/README.md` (WSL-only)
- `docs/ai-context/AUTONOMOUS_EXECUTION.md` (WSL-only)
- `docs/ai-context/CURRENT_STATE.md` (both)
- `docs/ai-context/DECISIONS.md` (both)
- `docs/ai-context/ENVIRONMENTS.md` (both)
- `docs/ai-context/README.md` (both)
- `docs/ai-context/REQUIREMENTS_AND_GAPS.md` (WSL-only)
- `docs/ai-context/ROADMAP.md` (WSL-only)
- `docs/ai-context/SESSION_HANDOFF.md` (both)
- `docs/ai-context/runs/A14-2026-12-01.md` (Windows-only)
- `docs/ai-context/runs/README.md` (WSL-only)
- `docs/ai-context/runs/baseline-tests-2026-12-01.md` (Windows-only)
- `docs/ai-context/runs/context-recovery-2026-10-26.md` (WSL-only)
- `docs/ai-context/runs/decisions-C1-C10-2026-12-01.md` (Windows-only)
- `docs/ai-context/runs/environment-simulation-2026-10-26.md` (WSL-only)
- `docs/ai-context/runs/wsl-migration-2026-10-26.md` (WSL-only)
- `docs/ai-context/tasks/A13.yaml` (Windows-only)
- `docs/ai-context/tasks/A14.yaml` (Windows-only)
- `docs/ai-context/tasks/A15.yaml` (Windows-only)
- `docs/ai-context/tasks/A16.yaml` (Windows-only)
- `docs/ai-context/tasks/A17.yaml` (Windows-only)
- `docs/ai-context/tasks/A5.yaml` (Windows-only)
- `docs/ai-context/tasks/A7.yaml` (WSL-only)
- `docs/ai-context/tasks/A8.yaml` (WSL-only)
- `docs/ai-context/tasks/A9.yaml` (WSL-only)
- `docs/ai-context/tasks/README.md` (WSL-only)
- `docs/ai-context/validate_context.py` (WSL-only)
- `frontend/README.md` (WSL-only)
- `frontend/src/components/StatusBadge.tsx` (Windows-only)
- `frontend/src/components/ui/command.tsx` (Windows-only)
- `frontend/src/components/ui/textarea.tsx` (Windows-only)
- `frontend/src/i18n/translations/en.ts` (Windows-only)
- `frontend/src/i18n/translations/it.ts` (Windows-only)
- `frontend/src/layouts/AuthenticatedLayout.tsx` (Windows-only)
- `frontend/src/lib/api.ts` (Windows-only)
- `frontend/src/lib/invoice.ts` (Windows-only)
- `frontend/src/pages/Invoices.tsx` (Windows-only)
- `frontend/src/pages/Settings.tsx` (Windows-only)
- `frontend/src/test/api.test.ts` (Windows-only)
- `frontend/tailwind.config.ts` (Windows-only)
- `frontend/tsconfig.app.json` (Windows-only)
- `frontend/tsconfig.json` (Windows-only)
- `shared-python/README.md` (WSL-only)
- `workers/README.md` (WSL-only)

## Limiti e follow-up

- Le storie Git restano diverse; identità dei file non equivale a commit o integrazione PM.
- `.env`, ambienti Python/Node, IDE, `.git`, ZIP e file generati esclusi.
- A5 scope/descrizione e A14 dipendenza A5 da riallineare prima di ulteriori esecuzioni;
  mantenute integralmente autorizzazioni e cronologia, senza dedurre deroghe.
- A7/A8/A9 non sono completati; piano del 27 ottobre storico, nessuna riprogrammazione.
- Nessuna suite applicativa o build, Alembic, query DB/AWS o invio SDI eseguito qui.

## Verifiche della sincronizzazione

PASS in entrambe le copie: 38 YAML (15 TODO, 15 BLK, 6 RDY, 2 REV), DAG,
cronologie, 269 link locali, preservazione policy root e quattro AGENTS componenti.
PASS confronto contenuti dei 59 file del manifest, AST Python e unicità di 29 ID decisionali.
Le differenze CRLF/LF dei checkout sono intenzionali. Nessuna suite applicativa rieseguita.
