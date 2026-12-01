"""Run tests only against the fixed, disposable local PostgreSQL test service.

Never loads application .env files; creates schema only when explicitly requested
and the target public schema is empty. This is not Alembic baseline validation.
"""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

TEST_DATABASE = "atlas_test_lifecycle"
TEST_USER = "atlas_test"
TEST_URL = "postgresql+psycopg://atlas_test:atlas-test-local-only@127.0.0.1:65432/atlas_test_lifecycle"
BACKEND = Path(__file__).resolve().parents[1]


def configure_test_environment() -> None:
    sys.path.insert(0, str(BACKEND))
    from app.config.settings import Settings

    # Inherited libpq service/hostaddr settings must not redirect this connection.
    for key in list(os.environ):
        if key.startswith("PG"):
            del os.environ[key]
    Settings.model_config["env_file"] = None
    os.environ["POSTGRES_CONNECTION_STRING"] = TEST_URL
    os.environ["JWT_SECRET"] = "atlas-isolated-test-only-no-real-secret"
    os.environ["MOCKED_LOGIN_PASSWORD"] = "synthetic-test-fixture"
    os.environ["SCOPE"] = "test"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--create-schema", action="store_true", help="Create metadata schema on an empty test database")
    parser.add_argument("pytest_args", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    configure_test_environment()

    from sqlalchemy import create_engine, inspect, text
    from app.db.base import Base
    import app.db.models  # Register the application's metadata; no schema mutation at import.

    engine = create_engine(TEST_URL, connect_args={"connect_timeout": 3})
    try:
        with engine.begin() as connection:
            identity = connection.execute(text("SELECT current_database(), current_user, current_setting('server_version_num')::integer")).one()
            if identity[0] != TEST_DATABASE or identity[1] != TEST_USER or not 180000 <= identity[2] < 190000:
                raise RuntimeError("Refusing target: expected the isolated test identity and PostgreSQL 18")
            tables = inspect(connection).get_table_names(schema="public")
            if args.create_schema:
                if tables:
                    raise RuntimeError("Refusing schema bootstrap: public schema is not empty; recreate only the disposable container")
                Base.metadata.create_all(connection)
            elif not tables:
                raise RuntimeError("Empty test database: bootstrap explicitly with --create-schema")
    finally:
        engine.dispose()

    import pytest

    os.chdir(BACKEND)
    with TemporaryDirectory(prefix="atlas-isolated-tests-") as temporary:
        os.environ["INVOICE_FILES_ROOT"] = str(Path(temporary) / "invoices")
        os.environ["PUBLIC_DATA_DIR"] = str(Path(temporary) / "public")
        from app.config.settings import get_settings
        get_settings.cache_clear()
        forwarded = args.pytest_args
        if forwarded[:1] == ["--"]:
            forwarded = forwarded[1:]
        return int(pytest.main(["-p", "no:cacheprovider", "--basetemp", str(Path(temporary) / "pytest"), *forwarded]))


if __name__ == "__main__":
    raise SystemExit(main())
