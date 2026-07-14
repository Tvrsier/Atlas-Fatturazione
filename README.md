# Atlas Fatturazione

Workspace di sviluppo del prodotto SaaS Atlas Fatturazione.

## Componenti

| Directory | Responsabilità | Documentazione |
| --- | --- | --- |
| `backend/` | API FastAPI, persistenza, regole fiscali e documenti | [`backend/README.md`](backend/README.md) |
| `frontend/` | Applicazione React/Vite | [`frontend/README.md`](frontend/README.md) |
| `workers/` | Elaborazioni asincrone e integrazioni | [`workers/README.md`](workers/README.md) |
| `shared-python/` | Package versionato dei contratti Python cross-component | [`shared-python/README.md`](shared-python/README.md) |

Le directory sono repository Git indipendenti, ad eccezione di `workers/`. Verificare sempre stato e diff separatamente.

## Documentazione

- [`AGENTS.md`](AGENTS.md): policy ingegneristiche stabili del workspace.
- [`project-management/`](project-management/README.md): backlog operativo locale ignorato da Git; roadmap storica e checkpoint sono organizzati per stato.
- [`docs/README.md`](docs/README.md): inventario, proprietà e stato della documentazione e delle risorse.

I modelli Pydantic, le route FastAPI, i modelli SQLAlchemy e le migration sono la fonte autorevole del comportamento backend. I documenti descrittivi non sostituiscono il codice e i test verificati.

## Avvio rapido

Ogni componente usa il proprio toolchain. Consultare il relativo README prima di installare dipendenze o avviare servizi. Non usare dati, credenziali o identificativi di produzione negli ambienti locali.

### Visual Studio Code

Aprendo questa directory come workspace, il pannello **Esegui e debug** espone configurazioni per:

- backend tramite l'entrypoint autorevole `backend/launcher.py`, sia con debugger sia con autoreload;
- frontend nelle modalità `localhost`, `local-mocked` e `local-ngrok`;
- stack backend/frontend combinato;
- suite backend, frontend, workers e shared Python;
- test d'integrazione frontend con avvio del backend e attesa automatica della sua disponibilità.

Le configurazioni risiedono in `.vscode/` e saranno incluse nel futuro repository della workspace. La configurazione backend con debugger non abilita l'autoreload, perché il processo figlio generato dal reload renderebbe meno prevedibili breakpoint e arresto del processo; usare la variante `reload` quando interessa soprattutto il riavvio automatico.
