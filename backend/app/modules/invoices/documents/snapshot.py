"""Versioned document snapshots; Decimal values are serialized as strings."""
from __future__ import annotations

from uuid import UUID

from pydantic import JsonValue, TypeAdapter, ValidationError

from app.modules.invoices.documents.dto import InvoiceDocumentDTO
from app.modules.invoices.documents.exceptions import InvoiceDocumentGenerationError

SNAPSHOT_KEY = "document_snapshot_v1"
_document_adapter = TypeAdapter(InvoiceDocumentDTO)
_json_adapter = TypeAdapter(dict[str, JsonValue])


def freeze_document(document: InvoiceDocumentDTO) -> dict[str, JsonValue]:
    return _json_adapter.validate_json(_document_adapter.dump_json(document))


def restore_document(payload: object, *, invoice_id: UUID) -> InvoiceDocumentDTO:
    try:
        document = _document_adapter.validate_python(payload)
    except ValidationError as exc:
        raise InvoiceDocumentGenerationError("Stored document snapshot is invalid") from exc
    if document.invoice_id != invoice_id:
        raise InvoiceDocumentGenerationError("Stored document snapshot belongs to another invoice")
    return document
