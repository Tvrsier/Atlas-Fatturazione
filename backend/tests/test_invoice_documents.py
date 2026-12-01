from __future__ import annotations

from datetime import date
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

import pytest
from lxml import etree

from app.modules.invoices.documents.dto import AddressDTO, InvoiceDocumentDTO, InvoiceLineDTO, PartyDTO, VatSummaryDTO
from app.modules.invoices.documents.paths import get_invoice_pdf_path, get_invoice_xml_path, sanitize_filename
from app.modules.invoices.documents.pdf_generator import build_invoice_pdf
from app.modules.invoices.documents.service import InvoiceDocumentService
from app.modules.invoices.documents.xml_generator import build_invoice_xml
from app.modules.invoices.documents.snapshot import SNAPSHOT_KEY, freeze_document, restore_document
from app.modules.invoices.documents.exceptions import InvoiceDocumentGenerationError
from app.db.models.invoice import Invoice
from sqlalchemy.orm import Session


@pytest.fixture()
def document_dto() -> InvoiceDocumentDTO:
    address = AddressDTO("Via Roma 1", None, "00100", "Roma", "RM", "IT")
    return InvoiceDocumentDTO(
        invoice_id=uuid4(), invoice_number="2026/026", issue_date=date(2026, 7, 11), document_type="TD01", currency="EUR",
        seller=PartyDTO("Atlas Fatturazione SRL", None, None, "01234567890", "01234567890", address, email="info@example.com"),
        customer=PartyDTO("Cliente SRL", None, None, "09876543210", "09876543210", address, recipient_code="ABC1234"),
        lines=(InvoiceLineDTO(1, "Consulenza", Decimal("1"), "h", Decimal("100"), Decimal("100"), Decimal("22"), None, Decimal("22"), Decimal("122")),),
        vat_summaries=(VatSummaryDTO(Decimal("22"), None, Decimal("100"), Decimal("22")),),
        payment_details=None, related_documents=(), ddt=(), taxable_amount=Decimal("100"), vat_amount=Decimal("22"),
        total_amount=Decimal("122"), vat_collectability="S",
    )


def test_sanitize_filename_and_paths(tmp_path: Path, document_dto: InvoiceDocumentDTO) -> None:
    assert sanitize_filename("../../2026/026") == "2026_026"
    assert get_invoice_pdf_path(tmp_path, document_dto.invoice_id, document_dto.invoice_number).name == "2026_026.pdf"
    assert get_invoice_xml_path(tmp_path, document_dto.invoice_id, document_dto.invoice_number).name == "2026_026.xml"


def test_generators_create_valid_documents(document_dto: InvoiceDocumentDTO) -> None:
    pdf = build_invoice_pdf(document_dto)
    xml = build_invoice_xml(document_dto)
    assert pdf.startswith(b"%PDF")
    assert etree.fromstring(xml).tag.endswith("FatturaElettronica")
    assert b"<EsigibilitaIVA>S</EsigibilitaIVA>" in xml


def test_atomic_write_replaces_file(tmp_path: Path) -> None:
    path = tmp_path / "invoice.xml"
    path.write_bytes(b"old")
    InvoiceDocumentService._atomic_write(path, b"new")
    assert path.read_bytes() == b"new"
    assert list(tmp_path.glob("*.tmp")) == []


def test_snapshot_preserves_decimal_precision_and_generated_xml(document_dto: InvoiceDocumentDTO) -> None:
    snapshot = freeze_document(document_dto)
    assert snapshot["total_amount"] == "122"
    restored = restore_document(snapshot, invoice_id=document_dto.invoice_id)
    assert restored == document_dto
    assert build_invoice_xml(restored) == build_invoice_xml(document_dto)


def test_snapshot_rejects_wrong_invoice_and_corrupt_data(document_dto: InvoiceDocumentDTO) -> None:
    with pytest.raises(InvoiceDocumentGenerationError):
        restore_document(freeze_document(document_dto), invoice_id=uuid4())
    with pytest.raises(InvoiceDocumentGenerationError):
        restore_document({"invoice_id": str(document_dto.invoice_id)}, invoice_id=document_dto.invoice_id)


def test_regeneration_uses_snapshot_without_loading_current_parties(
    document_dto: InvoiceDocumentDTO, monkeypatch: pytest.MonkeyPatch, tmp_path: Path,
) -> None:
    invoice = Invoice(
        id=document_dto.invoice_id, invoice_number=document_dto.invoice_number,
        invoice_metadata={SNAPSHOT_KEY: freeze_document(document_dto)},
    )
    with Session() as session:
        def find_invoice(model: type[Invoice], key: object) -> Invoice:
            assert model is Invoice, "Snapshot regeneration must not load current party data"
            assert key == invoice.id
            return invoice

        monkeypatch.setattr(session, "get", find_invoice)
        service = InvoiceDocumentService(session, root=tmp_path)
        assert service._storage_root(invoice) == tmp_path / "issued"
        assert service._build_dto(invoice.id) == document_dto
        service.capture_snapshot(invoice.id)
        assert service._build_dto(invoice.id) == document_dto


def test_draft_cache_is_separate_from_issued_document(tmp_path: Path) -> None:
    with Session() as session:
        service = InvoiceDocumentService(session, root=tmp_path)
        invoice = Invoice(invoice_metadata={})
        assert service._storage_root(invoice) == tmp_path
        invoice.invoice_metadata = {SNAPSHOT_KEY: {}}
        assert service._storage_root(invoice) == tmp_path / "issued"
