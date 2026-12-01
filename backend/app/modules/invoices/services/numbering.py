"""Default decimal numbering, scoped by company, year and section by the caller."""
from __future__ import annotations

from collections.abc import Iterable


def next_invoice_number(existing: Iterable[str | None]) -> str:
    highest = max(
        (int(number) for number in existing if number and number.isascii() and number.isdecimal()),
        default=0,
    )
    result = str(highest + 1)
    if len(result) > 20:
        raise ValueError("Automatic invoice numbering exhausted")
    return result
