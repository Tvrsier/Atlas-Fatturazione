from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class SdiResponse:
    identificativo_sdi: str | None = None
    data_ora_ricezione: str | None = None
    errore: str | None = None


class SdiClient(Protocol):
    def receive(self, file_name: str, file_content: bytes) -> SdiResponse: ...


class FakeSdiClient:
    def __init__(self, mode: str = "success") -> None:
        self._mode = mode

    def receive(self, file_name: str, file_content: bytes) -> SdiResponse:
        _ = file_name, file_content

        if self._mode == "success":
            return SdiResponse(
                identificativo_sdi="123456789",
                data_ora_ricezione="2026-03-28T17:20:00Z",
            )

        if self._mode == "retry":
            return SdiResponse(errore="EI02")

        return SdiResponse(errore="EI03")
