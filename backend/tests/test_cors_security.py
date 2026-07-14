from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.config.settings import Settings
from app.main import create_app


ALLOWED_ORIGIN = "http://localhost:8080"


def make_settings(*, scope: str | None = None, origins: str = ALLOWED_ORIGIN) -> Settings:
    return Settings(ALLOW_ORIGINS=origins, SCOPE=scope)


def test_allowed_origin_receives_explicit_cors_headers() -> None:
    client = TestClient(create_app(make_settings()))

    response = client.get("/openapi.json", headers={"Origin": ALLOWED_ORIGIN})

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN
    assert "origin" in response.headers["vary"].lower()
    assert "access-control-allow-credentials" not in response.headers
    assert response.headers["access-control-expose-headers"] == "Content-Disposition"


def test_untrusted_origin_is_not_granted_cors_access() -> None:
    client = TestClient(create_app(make_settings()))

    response = client.get("/openapi.json", headers={"Origin": "https://attacker.example"})

    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers


def test_preflight_allows_only_required_method_and_headers() -> None:
    client = TestClient(create_app(make_settings()))

    response = client.options(
        "/auth/me",
        headers={
            "Origin": ALLOWED_ORIGIN,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN
    assert "GET" in response.headers["access-control-allow-methods"]
    assert "authorization" in response.headers["access-control-allow-headers"].lower()


def test_test_bypass_header_is_cors_enabled_only_in_development() -> None:
    headers = {
        "Origin": ALLOWED_ORIGIN,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "invoice-form-test,content-type",
    }

    dev_response = TestClient(create_app(make_settings(scope="dev"))).options("/invoices", headers=headers)
    production_response = TestClient(create_app(make_settings(scope="production"))).options("/invoices", headers=headers)

    assert dev_response.status_code == 200
    assert production_response.status_code == 400
    assert "access-control-allow-origin" in production_response.headers


def test_auth_errors_keep_cors_and_disable_caching() -> None:
    client = TestClient(create_app(make_settings()))

    response = client.get("/auth/me", headers={"Origin": ALLOWED_ORIGIN})

    assert response.status_code in {401, 403}
    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["pragma"] == "no-cache"
    assert response.headers["x-content-type-options"] == "nosniff"


def test_backend_routes_are_never_conditionally_prefixed_for_the_proxy() -> None:
    client = TestClient(create_app(make_settings()))

    assert client.get("/auth/me").status_code in {401, 403}
    assert client.get("/api/auth/me").status_code == 404
    assert not any(getattr(route, "path", None) == "/data" for route in client.app.routes)


@pytest.mark.parametrize(
    "origins",
    ["*", "", "https://example.com/path", "https://user:password@example.com", "javascript://example.com"],
)
def test_cors_origins_must_be_explicit_http_origins(origins: str) -> None:
    with pytest.raises(ValueError, match="ALLOW_ORIGINS|Invalid CORS origin"):
        make_settings(origins=origins).parsed_allow_origins()
