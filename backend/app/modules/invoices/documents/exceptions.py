class InvoiceDocumentError(Exception):
    """Base exception for invoice document operations."""


class InvoiceNotFoundError(InvoiceDocumentError):
    pass


class InvalidInvoiceNumberError(InvoiceDocumentError):
    pass


class InvoiceDocumentGenerationError(InvoiceDocumentError):
    pass


class AmbiguousInvoiceNumberError(InvoiceDocumentError):
    """Più fatture attive dell'azienda condividono lo stesso numero (anni o sezionali diversi)."""
