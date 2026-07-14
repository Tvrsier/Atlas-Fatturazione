from __future__ import annotations

from decimal import Decimal
from io import BytesIO
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from xhtml2pdf import pisa

from app.modules.invoices.documents.dto import InvoiceDocumentDTO
from app.modules.invoices.documents.exceptions import InvoiceDocumentGenerationError

TEMPLATES_DIR = Path(__file__).with_name("templates")
STYLESHEET_PATH = TEMPLATES_DIR / "invoice.css"


def _money(value: Decimal | None) -> str:
    if value is None:
        return "—"
    formatted = f"{value:,.2f}"
    return formatted.replace(",", "X").replace(".", ",").replace("X", ".")


def _number(value: Decimal | None) -> str:
    if value is None:
        return "—"
    formatted = f"{value:f}".rstrip("0").rstrip(".")
    return formatted or "0"


def _build_environment() -> Environment:
    environment = Environment(
        loader=FileSystemLoader(TEMPLATES_DIR),
        autoescape=select_autoescape(("html", "xml")),
        trim_blocks=True,
        lstrip_blocks=True,
    )
    environment.filters["money"] = _money
    environment.filters["number"] = _number
    return environment


def build_invoice_pdf(invoice: InvoiceDocumentDTO) -> bytes:
    try:
        template = _build_environment().get_template("invoice.html")
        html = template.render(invoice=invoice)
        stylesheet = STYLESHEET_PATH.read_text(encoding="utf-8")
        output = BytesIO()
        result = pisa.CreatePDF(
            src=f"<style>{stylesheet}</style>{html}",
            dest=output,
            encoding="utf-8",
            path=str(TEMPLATES_DIR),
        )
        if result.err:
            raise ValueError(f"PDF renderer reported {result.err} error(s)")
        content = output.getvalue()
        if not content or not content.startswith(b"%PDF"):
            raise ValueError("invalid PDF output")
        return content
    except Exception as exc:
        raise InvoiceDocumentGenerationError("PDF generation failed") from exc
