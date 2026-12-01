from __future__ import annotations

from uuid import UUID, uuid4
from collections.abc import Iterator

import pytest
from fastapi import HTTPException
from sqlalchemy import Select
from sqlalchemy.orm import Session

from app.db.models.invoice import Invoice
from app.modules.invoices.domain.enums import InvoiceStatus
from app.modules.invoices.services.numbering import next_invoice_number
from app.modules.invoices.services.invoice_service import InvoiceService
from app.modules.vat.services.vat_movement_service import VatMovementService


@pytest.mark.parametrize(
    ("numbers", "expected"),
    [([], "1"), ([None, ""], "1"), (["1", "003", "2"], "4"),
     (["2026/50", "CUSTOM", "7"], "8"), (["９", "-3", "1.5"], "1")],
)
def test_numbering_uses_only_decimal_sequence(numbers: list[str | None], expected: str) -> None:
    assert next_invoice_number(numbers) == expected


def test_numbering_rejects_overflow() -> None:
    with pytest.raises(ValueError, match="exhausted"):
        next_invoice_number(["9" * 20])


def test_numbering_exhaustion_is_a_controlled_conflict(monkeypatch: pytest.MonkeyPatch) -> None:
    with Session() as session:
        def existing_numbers(statement: Select[tuple[str | None]]) -> Iterator[str | None]:
            return iter(["9" * 20])

        monkeypatch.setattr(session, "scalars", existing_numbers)
        with pytest.raises(HTTPException) as error:
            InvoiceService(session)._next_number(uuid4(), 2026, "A")
        assert error.value.status_code == 409
        assert error.value.detail == {"code": "INVOICE_NUMBERING_EXHAUSTED"}


@pytest.mark.parametrize("status", [InvoiceStatus.DRAFT, InvoiceStatus.CANCELLED])
def test_unissued_invoices_do_not_create_vat_periods(
    status: InvoiceStatus, monkeypatch: pytest.MonkeyPatch,
) -> None:
    invoice = Invoice(id=uuid4(), status=status)
    with Session() as session:
        def find_invoice(model: type[Invoice], key: UUID) -> Invoice:
            assert model is Invoice and key == invoice.id
            return invoice

        monkeypatch.setattr(session, "get", find_invoice)
        # An unbound Session would fail if this path touched periods or movements.
        assert VatMovementService(session).create_from_active_invoice(invoice.id) == []
