# Atlas Fatturazione

Workspace di sviluppo del prodotto SaaS Atlas Fatturazione.

## Componenti

| Directory | Responsabilità | Documentazione |
| --- | --- | --- |
| `backend/` | API FastAPI, persistenza, regole fiscali e documenti | [`backend/README.md`](backend/README.md) |
| `frontend/` | Applicazione React/Vite | [`frontend/README.md`](frontend/README.md) |
| `workers/` | Elaborazioni asincrone e integrazioni | [`workers/README.md`](workers/README.md) |
| `shared-python/` | Package versionato dei contratti Python cross-component | [`shared-python/README.md`](shared-python/README.md) |

Atlas è un progetto multirepo: frontend, backend e workers (AWS Lambda) sono componenti
distinti, con toolchain e cicli di distribuzione propri; `shared-python/` contiene i contratti condivisi.
Nel checkout attualmente disponibile Git risolve un'unica root in questa directory: è un dato
locale e non ridefinisce l'architettura multirepo confermata dal PM. Verificare sempre i confini
Git effettivi delle workdir, i contratti e i controlli di ogni componente interessato.

## Documentazione

- [`AGENTS.md`](AGENTS.md): ingresso minimale alle istruzioni; la policy integrale è preservata in [`docs/ai-context/ENGINEERING_POLICY.md`](docs/ai-context/ENGINEERING_POLICY.md).
- [`docs/ai-context/`](docs/ai-context/README.md): baseline verificabile, decisioni, lacune, roadmap e handoff.
- [`docs/ai-context/tasks/`](docs/ai-context/tasks/README.md): backlog YAML; solo il PM imposta `RDY` e `DONE`.
- [`docs/ai-context/runs/`](docs/ai-context/runs/README.md): rapporti separati delle esecuzioni.
- [`docs/README.md`](docs/README.md): inventario, proprietà e stato della documentazione e delle risorse.

Il precedente riferimento a `project-management/` è storico: la directory non è presente nel
checkout recuperato. Le sue decisioni non vengono ricostruite per supposizione.

I modelli Pydantic, le route FastAPI, i modelli SQLAlchemy e le migration sono la fonte autorevole del comportamento backend. I documenti descrittivi non sostituiscono il codice e i test verificati.

## Workspace di sviluppo autorevole

FrostForge, WSL2 Ubuntu 26.04 LTS, progetto gestito con `uv` e aperto in PyCharm tramite WSL.
Repository: `/home/tvrsier/projects/Atlas-Fatturazione`.
Backend: `/home/tvrsier/projects/Atlas-Fatturazione/backend`.
Ambiente Python backend: `/home/tvrsier/projects/Atlas-Fatturazione/backend/.venv`.
Non usare la precedente copia Windows per modifiche, comandi, verifiche o fallback.
`backend/.env` è locale: nessuna lettura, stampa, modifica o versionamento senza autorizzazione PM
esplicita. [Ambienti e parametri DEV](docs/ai-context/ENVIRONMENTS.md).
Gli esempi correnti usano Bash in WSL; i rapporti Windows restano solo evidenze storiche.

## Avvio rapido

Ogni componente usa il proprio toolchain. Consultare il relativo README prima di installare dipendenze o avviare servizi. Non usare dati, credenziali o identificativi di produzione negli ambienti locali.

### Visual Studio Code

Aprendo questa directory come workspace, il pannello **Esegui e debug** espone configurazioni per:

- backend tramite l'entrypoint autorevole `backend/launcher.py`, sia con debugger sia con autoreload;
- frontend nelle modalità `localhost`, `local-mocked` e `local-ngrok`;
- stack backend/frontend combinato;
- suite backend, frontend, workers e shared Python;
- test d'integrazione frontend con avvio del backend e attesa automatica della sua disponibilità.

Le configurazioni risiedono in `.vscode/` e sono versionate nel checkout corrente del workspace. La configurazione backend con debugger non abilita l'autoreload, perché il processo figlio generato dal reload renderebbe meno prevedibili breakpoint e arresto del processo; usare la variante `reload` quando interessa soprattutto il riavvio automatico.
