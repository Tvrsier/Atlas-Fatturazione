from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from atlas_fatturazione.contracts import SdiTransmissionJob

from app.common.domain.statuses import TransmissionStatus
from app.common.soap.sdi_client import SdiClient, SdiResponse


@dataclass(frozen=True, slots=True)
class TransmissionProcessingResult:
    status: TransmissionStatus
    sdi_id: str | None = None
    rx_date: str | None = None
    error: str | None = None


class ObjectReader(Protocol):
    def read_bytes(self, bucket: str, key: str) -> bytes: ...


class TransmissionSenderService:
    def __init__(self, s3_client: ObjectReader, sdi_client: SdiClient) -> None:
        self._s3_client = s3_client
        self._sdi_client = sdi_client

    def process_job(self, job: SdiTransmissionJob) -> TransmissionProcessingResult:
        xml_content = self._s3_client.read_bytes(job.s3_bucket, job.s3_key)

        response: SdiResponse = self._sdi_client.receive(job.file_name, xml_content)

        if response.errore == "EI02":
            return TransmissionProcessingResult(status=TransmissionStatus.RETRY, error=response.errore)

        if response.errore is not None:
            return TransmissionProcessingResult(status=TransmissionStatus.FAILED, error=response.errore)

        if response.identificativo_sdi is not None and response.data_ora_ricezione is not None:
            return TransmissionProcessingResult(
                status=TransmissionStatus.SUBMITTED,
                sdi_id=response.identificativo_sdi,
                rx_date=response.data_ora_ricezione,
            )

        return TransmissionProcessingResult(
            status=TransmissionStatus.FAILED,
            error="incomplete_sdi_response",
        )
