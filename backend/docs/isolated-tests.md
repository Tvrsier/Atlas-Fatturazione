# PostgreSQL locale sacrificabile — test Atlas

Verificato il 2026-12-01: Docker Engine 29.10.1 e Compose v5.8.1 installati nella distro
Ubuntu 26.04 LTS WSL2. A15 validato con **161 test backend** su PostgreSQL 18.4.
[Rapporto completo](../../docs/ai-context/runs/A15-2026-12-01-wsl.md).

Il target è soltanto `127.0.0.1:65432/atlas_test_lifecycle`, ruolo `atlas_test`.
Credenziali pubbliche del Compose: fixture sintetiche esclusivamente per questo servizio locale,
non credenziali DEV/PROD. Nessun Tailscale, volume persistente o dato reale. Immagine PostgreSQL
fissata anche per digest osservato. Docker resta attivo; il container di test viene rimosso a fine run.

## Avvio in WSL

L'utente non è stato aggiunto al gruppo docker. Usare privilegi amministrativi per Docker,
mentre Python e test devono girare con l'utente di sviluppo.
Dalla root `/home/tvrsier/projects/Atlas-Fatturazione`:

```console
sudo docker compose --env-file backend/tools/compose.test.env -f backend/tools/compose.postgres-test.yaml up -d --wait
backend/.venv/bin/python -I -B backend/tools/run_isolated_tests.py --create-schema -- tests/test_invoices_api.py
```

Per la suite backend completa, omettere il percorso di test. Per esecuzioni successive sullo
stesso container omettere `--create-schema`. Se il bootstrap fallisce, non riutilizzare uno schema
parziale: fermare e ricreare esclusivamente questo servizio. Cleanup dalla root:

```console
sudo docker compose --env-file backend/tools/compose.test.env -f backend/tools/compose.postgres-test.yaml down
```

Da PowerShell, il Docker installato è quello WSL: anteporre ai comandi Docker
`wsl -d Ubuntu --user root --cd /home/tvrsier/projects/Atlas-Fatturazione --exec` ed eseguire
Python nello stesso workspace WSL come utente normale. Il percorso Windows resta autorizzato,
ma non costituisce un secondo Docker Engine installato.

`down` elimina solo il container/rete di questo progetto; i dati tmpfs sono sacrificabili.
Il runner verifica identità/versione e schema vuoto per il bootstrap, non consente override
della URL con variabili DEV, rimuove redirect libpq e disabilita `.env` prima degli import.
Non esegue drop. Creazione da metadata distinta dalla baseline Alembic A8: oggetti fuori
metadata e catena migratoria richiedono il proprio target/rapporto, senza usare atlas_dev.

Il tmpfs PostgreSQL 18 copre `/var/lib/postgresql`, coerentemente con la
[documentazione dell'immagine](https://github.com/docker-library/docs/blob/master/postgres/README.md).
La fixture transazionale API usa la
[modalità create_savepoint SQLAlchemy 2.x](https://docs.sqlalchemy.org/en/20/orm/session_transaction.html#joining-a-session-into-an-external-transaction-such-as-for-test-suites)
per preservare il setup dei test quando il servizio effettua rollback.
