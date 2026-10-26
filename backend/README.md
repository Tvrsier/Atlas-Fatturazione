# Atlas Fatturazione Backend

API FastAPI autorevole per autenticazione, tenancy, persistenza, fatturazione, IVA e generazione dei documenti PDF/XML.

## Workspace WSL

Percorso corrente: `/home/tvrsier/projects/Atlas-Fatturazione/backend` su FrostForge,
WSL2 Ubuntu 26.04 LTS. Eseguire gli esempi Bash da questa directory; nessun fallback alla
precedente copia Windows. [Workspace autorevole](../README.md).

Python backend in `/home/tvrsier/projects/Atlas-Fatturazione/backend/.venv`, gestito con `uv`;
interprete PyCharm tramite WSL. `backend/.env` è stato trasferito localmente secondo il PM:
non leggerlo, stamparlo, modificarlo o versionarlo senza autorizzazione PM esplicita.
PostgreSQL DEV rimane su KatanaLab: [parametri e limiti](../docs/ai-context/ENVIRONMENTS.md).
I comandi sotto sono istruzioni operative, non eseguite nell'aggiornamento documentale WSL.

## Requisiti e installazione

- Python conforme a `.python-version` e `pyproject.toml`.
- `uv` per ambiente, dipendenze e lockfile.
- Servizi esterni e variabili ambiente configurati localmente senza versionare segreti.

```bash
uv sync
uv run python launcher.py --reload
```

`launcher.py` è l'entrypoint operativo autorevole in sviluppo e produzione: carica l'ambiente, applica host/porta, configura logging e retention, quindi avvia ASGI. Evitare l'avvio diretto di Uvicorn nei runbook e nelle verifiche operative, perché bypassa questa inizializzazione.

## Rete e dati sensibili

- `ALLOW_ORIGINS` deve elencare origini HTTP(S) esplicite separate da virgola; wildcard, path e credenziali sono rifiutati all'avvio.
- Il backend espone sempre i path API reali. Non deve essere configurato con il prefisso del proxy Vite `/api`.
- Autenticazione e autorizzazione usano Bearer token, non cookie cross-origin.
- API, fatture e documenti restituiscono `Cache-Control: no-store`; `Content-Disposition` è esposto al frontend via CORS.
- `data/` è storage privato locale e non viene montato come directory HTTP. PDF, XML e allegati devono passare soltanto da endpoint autenticati e tenant-scoped.

## Verifica

```bash
uv lock --check
uv run pytest
uv run ruff check .
uv run ruff format --check .
```

Eseguire i controlli configurati realmente nel repository; database e migration richiedono inoltre un ambiente locale/disposable appropriato.

## Struttura

- `app/`: applicazione, moduli di dominio, API e worker locali.
- `tests/`: test automatici.
- `docs/`: documentazione e specifiche storiche, indicizzate in [`docs/README.md`](docs/README.md).
- `resources/invoices/`: schemi FatturaPA e fixture usati da codice e test.
- `resources/SDIcoop/` e `resources/accreditamentoSDI/`: riferimenti esterni, indicizzati in [`resources/README.md`](resources/README.md).
- `data/` e `logs/`: output locali esclusi da Git; non sono documentazione né fixture versionate.

Route, modelli Pydantic, servizi, modelli SQLAlchemy, migration e test prevalgono sui documenti descrittivi in caso di divergenza.
