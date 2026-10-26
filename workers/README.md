# Atlas Fatturazione Workers

Codice Python per elaborazioni asincrone, attualmente focalizzato sulla trasmissione SDI tramite messaggi SQS e oggetti S3.

## Stato attuale

- `app/transmission_sender/handler.py`: entrypoint Lambda/SQS.
- `app/transmission_sender/service.py`: orchestrazione della trasmissione.
- `atlas_fatturazione.contracts.SdiTransmissionJob`: contratto asincrono fornito dal package condiviso.
- `app/common/aws/` e `app/common/soap/`: adapter infrastrutturali.

Il progetto usa Python 3.12 come baseline comune e `uv.lock` come fonte riproducibile delle dipendenze. Il wheel mantiene temporaneamente il namespace applicativo `app`, coerente con l'entrypoint Lambda corrente.

## Workspace WSL

Percorso corrente: `/home/tvrsier/projects/Atlas-Fatturazione/workers` su FrostForge,
WSL2 Ubuntu 26.04 LTS. Eseguire gli esempi Bash da questa directory; nessun fallback alla
precedente copia Windows. [Workspace autorevole](../README.md).

## Installazione

```bash
uv sync --locked --all-groups
```

Le dipendenze runtime sono dichiarate in `[project.dependencies]`; mypy, pytest, Ruff e gli stub AWS appartengono al gruppo `dev`.

`atlas-fatturazione-contracts` usa temporaneamente un override `uv` relativo verso `../shared-python`. L'override sarà rimosso quando il package verrà pubblicato nel registry privato Forgejo.

## Verifica e build

```bash
uv lock --check
uv run ruff check .
uv run ruff format --check .
uv run mypy
uv run pytest -q
uv build
```

La verifica di packaging deve includere l'installazione congiunta dei wheel `atlas-fatturazione-contracts` e workers in un ambiente pulito, non soltanto l'import dalla working tree.

## Regole operative

I messaggi devono essere validati, tenant-scoped e processati in modo idempotente. Retry, fallimenti permanenti e conferma del messaggio devono essere espliciti prima di usare il worker in produzione.

## Interoperabilità SDI

`FakeSdiClient` è intenzionale nell'attuale fase di sviluppo. I test reali di interoperabilità saranno possibili soltanto quando saranno disponibili:

- un server pubblicamente raggiungibile e configurato per l'integrazione SDI;
- una società legalmente costituita con partita IVA utilizzabile per accreditamento e accesso.

Fino ad allora il protocollo `SdiClient` mantiene isolato il confine esterno e i test devono usare fake deterministici. Prima della produzione sarà obbligatorio implementare e selezionare esplicitamente un adapter reale: una configurazione di produzione non dovrà mai ripiegare silenziosamente sul fake.

Idempotenza persistente, deduplicazione e risposta SQS partial-batch non dipendono invece dall'accesso allo SDI e restano requisiti implementabili e verificabili localmente prima del deployment.

Il virtualenv è derivato esclusivamente da `pyproject.toml` e `uv.lock`; non usare `pip freeze` come fonte autorevole né modificare manualmente l'ambiente.
