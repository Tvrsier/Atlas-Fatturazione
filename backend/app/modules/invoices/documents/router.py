from __future__ import annotations

from collections.abc import Awaitable, Callable
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.models.user import User
from app.db.session import get_db
from app.modules.auth.router import get_current_user
from app.modules.invoices.documents.exceptions import (
    AmbiguousInvoiceNumberError,
    InvalidInvoiceNumberError,
    InvoiceDocumentGenerationError,
    InvoiceNotFoundError,
)
from app.modules.invoices.documents.service import DocumentType, InvoiceDocumentService, InvoiceDownload

router = APIRouter(prefix="/api/v1/invoices", tags=["Invoices"])


def _error(status_code: int, code: str, message: str) -> HTTPException:
    return HTTPException(status_code=status_code, detail={"code": code, "message": message})


async def _respond(fetch: Callable[[], Awaitable[InvoiceDownload]]) -> FileResponse:
    try:
        result = await fetch()
        return FileResponse(path=result.path, media_type=result.media_type, filename=result.download_name)
    except InvalidInvoiceNumberError as exc:
        raise _error(status.HTTP_422_UNPROCESSABLE_ENTITY, "INVALID_INVOICE_NUMBER", "Invalid invoice number") from exc
    except AmbiguousInvoiceNumberError as exc:
        raise _error(
            status.HTTP_409_CONFLICT,
            "AMBIGUOUS_INVOICE_NUMBER",
            "Invoice number matches more than one invoice; download by invoice id or specify the year",
        ) from exc
    except InvoiceNotFoundError as exc:
        raise _error(status.HTTP_404_NOT_FOUND, "INVOICE_NOT_FOUND", "Invoice not found") from exc
    except InvoiceDocumentGenerationError as exc:
        raise _error(status.HTTP_500_INTERNAL_SERVER_ERROR, "DOCUMENT_GENERATION_FAILED", "Document generation failed") from exc


async def _download_by_id(invoice_id: UUID, document_type: DocumentType, current_user: User, db: Session) -> FileResponse:
    service = InvoiceDocumentService(db)
    return await _respond(
        lambda: service.get_for_download_by_id(
            authenticated_company_id=UUID(str(current_user.id)),
            invoice_id=invoice_id,
            document_type=document_type,
        )
    )


async def _download_by_number(
    invoice_number: str, invoice_year: int | None, document_type: DocumentType, current_user: User, db: Session
) -> FileResponse:
    service = InvoiceDocumentService(db)
    return await _respond(
        lambda: service.get_for_download(
            authenticated_company_id=UUID(str(current_user.id)),
            invoice_number=invoice_number,
            invoice_year=invoice_year,
            document_type=document_type,
        )
    )


# Routes by id are declared first: the number routes use a path converter that would capture them.
@router.get("/id/{invoice_id}/pdf", response_class=FileResponse)
async def download_invoice_pdf_by_id(
    invoice_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    return await _download_by_id(invoice_id, "pdf", current_user, db)


@router.get("/id/{invoice_id}/xml", response_class=FileResponse)
async def download_invoice_xml_by_id(
    invoice_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    return await _download_by_id(invoice_id, "xml", current_user, db)


# Legacy routes by number. The path converter supports encoded numbers containing '/'.
# Ambiguous numbers (same number in different years/sections) return 409 unless `year` disambiguates.
@router.get("/{invoice_number:path}/pdf", response_class=FileResponse)
async def download_invoice_pdf(
    invoice_number: str,
    year: int | None = Query(default=None, ge=1900, le=9999),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    return await _download_by_number(invoice_number, year, "pdf", current_user, db)


@router.get("/{invoice_number:path}/xml", response_class=FileResponse)
async def download_invoice_xml(
    invoice_number: str,
    year: int | None = Query(default=None, ge=1900, le=9999),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    return await _download_by_number(invoice_number, year, "xml", current_user, db)
