# Atlas Fatturazione Contracts

Package Python versionato per i contratti realmente condivisi tra componenti Atlas Fatturazione.

## Package

- Distribuzione: `atlas-fatturazione-contracts`
- Namespace: `atlas_fatturazione.contracts`
- Versione iniziale: `0.1.0`
- Python: `>=3.12`

L'API pubblica iniziale espone `SdiTransmissionJob`, il payload versionato consumato dal worker di trasmissione SDI. Gli stati di processing, gli adapter AWS/SDI e l'orchestrazione restano nel repository `workers`.

## Workspace WSL

Percorso corrente: `/home/tvrsier/projects/Atlas-Fatturazione/shared-python` su FrostForge,
WSL2 Ubuntu 26.04 LTS. Eseguire gli esempi Bash da questa directory; nessun fallback alla
precedente copia Windows. [Workspace autorevole](../README.md).

## Installazione e verifica

```bash
uv sync --locked --all-groups
uv lock --check
uv run ruff check .
uv run ruff format --check .
uv run mypy
uv run pytest -q
uv build
```

Ogni modifica di packaging deve essere verificata installando il wheel in un ambiente pulito.

## Documentazione

- [`docs/contracts/sdi-transmission-job-v1.md`](docs/contracts/sdi-transmission-job-v1.md): schema e compatibilità del messaggio.
- [`docs/versioning-and-distribution.md`](docs/versioning-and-distribution.md): strategia transitoria `uv`, futuro registry Forgejo, deployment e rollback.

## Criteri di ingresso

Il codice appartiene a questo package soltanto quando rappresenta un contratto cross-component autorevole, ha almeno due consumer reali o evita divergenze materiali in logica deterministica condivisa. Non inserire helper generici, adapter infrastrutturali o codice specifico di un servizio.
