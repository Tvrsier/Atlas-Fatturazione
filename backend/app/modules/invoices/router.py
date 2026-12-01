from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Header, Query, status
from sqlalchemy.orm import Session

from app.db.models.user import User
from app.db.session import get_db
from app.modules.auth.router import get_current_user
from app.modules.invoices.schemas.api import ClientsListResponse, InvoiceCreateRequest, InvoiceIssueRequest, InvoiceRead, InvoicesListResponse
from app.modules.invoices.services.invoice_service import InvoiceService
from app.workers.invoice_documents import InvoiceDocumentJobDispatcher


router = APIRouter(prefix="/invoices", tags=["invoices"])


@router.post("", response_model=InvoiceRead, status_code=status.HTTP_201_CREATED)
def create_invoice(
    payload: InvoiceCreateRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    invoice_form_test: str | None = Header(default=None, alias="Invoice-Form-Test"),
) -> InvoiceRead:
    service = InvoiceService(db)
    response = service.create_invoice(current_user, payload, invoice_form_test=invoice_form_test)
    if not service._is_test_mode(invoice_form_test) and response.status == "READY":
        InvoiceDocumentJobDispatcher(background_tasks).enqueue(invoice_id=UUID(response.id))
    return response


@router.post("/{invoice_id}/issue", response_model=InvoiceRead)
def issue_invoice(
    invoice_id: UUID,
    payload: InvoiceIssueRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InvoiceRead:
    response = InvoiceService(db).issue_invoice(
        current_user, invoice_id, invoice_number=payload.invoice_number,
        invoice_section=payload.invoice_section,
    )
    InvoiceDocumentJobDispatcher(background_tasks).enqueue(invoice_id=invoice_id)
    return response


@router.get("", response_model=InvoicesListResponse)
def list_invoices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    page: int | None = Query(default=None, ge=1),
    per_page: int | None = Query(default=None, alias="perPage", ge=1),
) -> InvoicesListResponse:
    service = InvoiceService(db)
    return service.list_invoices(current_user, page=page, per_page=per_page)


@router.get("/clients", response_model=ClientsListResponse)
def list_clients(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    q: str | None = Query(default=None, min_length=1, max_length=255),
) -> ClientsListResponse:
    service = InvoiceService(db)
    return service.list_clients(current_user, q=q)
