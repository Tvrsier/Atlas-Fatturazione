from __future__ import annotations

from datetime import UTC, datetime

import pytest
from atlas_fatturazione.contracts import SdiTransmissionJob

from app.common.domain.statuses import TransmissionStatus
from app.common.soap.sdi_client import FakeSdiClient, SdiResponse
from app.transmission_sender.service import TransmissionSenderService


class StubObjectReader:
    def __init__(self, content: bytes = b"<invoice />") -> None:
        self.content = content
        self.requests: list[tuple[str, str]] = []

    def read_bytes(self, bucket: str, key: str) -> bytes:
        self.requests.append((bucket, key))
        return self.content


class IncompleteSdiClient:
    def receive(self, file_name: str, file_content: bytes) -> SdiResponse:
        _ = file_name, file_content
        return SdiResponse(identificativo_sdi="123456789")


def make_job() -> SdiTransmissionJob:
    return SdiTransmissionJob(
        job_type="SDI_TRANSMISSION",
        job_version=1,
        transmission_id="transmission-1",
        invoice_id="invoice-1",
        tenant_id="tenant-1",
        document_type="FPR12",
        s3_bucket="invoice-bucket",
        s3_key="outbound/invoice.xml",
        file_name="invoice.xml",
        attempt=1,
        max_attempts=3,
        correlation_id="correlation-1",
        created_at=datetime(2026, 7, 13, tzinfo=UTC),
    )


@pytest.mark.parametrize(
    ("mode", "expected_status", "expected_error"),
    [
        ("success", TransmissionStatus.SUBMITTED, None),
        ("retry", TransmissionStatus.RETRY, "EI02"),
        ("failure", TransmissionStatus.FAILED, "EI03"),
    ],
)
def test_process_job_maps_sdi_response(
    mode: str,
    expected_status: TransmissionStatus,
    expected_error: str | None,
) -> None:
    object_reader = StubObjectReader()
    service = TransmissionSenderService(object_reader, FakeSdiClient(mode))

    result = service.process_job(make_job())

    assert result.status is expected_status
    assert result.error == expected_error
    assert object_reader.requests == [("invoice-bucket", "outbound/invoice.xml")]


def test_process_job_rejects_incomplete_success_response() -> None:
    service = TransmissionSenderService(StubObjectReader(), IncompleteSdiClient())

    result = service.process_job(make_job())

    assert result.status is TransmissionStatus.FAILED
    assert result.error == "incomplete_sdi_response"
