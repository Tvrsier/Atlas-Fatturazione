from __future__ import annotations

from time import perf_counter
from typing import Any, Awaitable, Callable, cast

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.config.settings import Settings, get_settings
from app.logger import logger
from app.modules.auth import router as auth_router
from app.modules.invoices.router import router as invoices_router
from app.modules.invoices.documents.router import router as invoice_documents_router
SENSITIVE_PATH_PREFIXES = ("/auth", "/invoices", "/api/v1/invoices")


def create_app(settings: Settings | None = None) -> FastAPI:
    active_settings = settings or get_settings()
    application = FastAPI(title=active_settings.app_name, version="0.1.0")

    @application.middleware("http")
    async def secure_responses(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        started_at = perf_counter()
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.url.path.startswith(SENSITIVE_PATH_PREFIXES):
            response.headers["Cache-Control"] = "no-store"
            response.headers["Pragma"] = "no-cache"
        logger.debug(
            "HTTP request method=%s path=%s status=%s duration_ms=%.1f",
            request.method,
            request.url.path,
            response.status_code,
            (perf_counter() - started_at) * 1000,
        )
        return response

    allowed_headers = ["Accept", "Authorization", "Content-Type"]
    if active_settings.scope == "dev":
        allowed_headers.append("Invoice-Form-Test")

    application.add_middleware(
        cast(Any, CORSMiddleware),
        allow_origins=active_settings.parsed_allow_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=allowed_headers,
        expose_headers=["Content-Disposition"],
        max_age=600,
    )

    application.include_router(auth_router, tags=["auth"])
    application.include_router(invoices_router, tags=["invoices"])
    application.include_router(invoice_documents_router)
    return application


app = create_app()
