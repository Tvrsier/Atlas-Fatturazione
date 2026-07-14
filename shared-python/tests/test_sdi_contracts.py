from __future__ import annotations

from copy import deepcopy
from typing import Any

import pytest
from pydantic import ValidationError

from atlas_fatturazione.contracts import SdiTransmissionJob


@pytest.fixture
def payload() -> dict[str, Any]:
    return {
        "job_type": "SDI_TRANSMISSION",
        "job_version": 1,
        "transmission_id": "transmission-1",
        "invoice_id": "invoice-1",
        "tenant_id": "tenant-1",
        "document_type": "FPR12",
        "s3_bucket": "invoice-bucket",
        "s3_key": "outbound/invoice.xml",
        "file_name": "invoice.xml",
        "attempt": 1,
        "max_attempts": 3,
        "correlation_id": "correlation-1",
        "created_at": "2026-07-13T12:00:00Z",
    }


def test_sdi_transmission_job_round_trip(payload: dict[str, Any]) -> None:
    job = SdiTransmissionJob.model_validate(payload)

    encoded = job.model_dump_json()
    decoded = SdiTransmissionJob.model_validate_json(encoded)

    assert decoded == job
    assert decoded.created_at.utcoffset() is not None


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("job_type", "OTHER_JOB"),
        ("job_version", 2),
        ("transmission_id", ""),
        ("attempt", 0),
        ("max_attempts", 0),
        ("created_at", "2026-07-13T12:00:00"),
    ],
)
def test_sdi_transmission_job_rejects_invalid_payload(
    payload: dict[str, Any],
    field: str,
    value: object,
) -> None:
    invalid_payload = deepcopy(payload)
    invalid_payload[field] = value

    with pytest.raises(ValidationError):
        SdiTransmissionJob.model_validate(invalid_payload)


def test_sdi_transmission_job_rejects_attempt_above_maximum(payload: dict[str, Any]) -> None:
    payload["attempt"] = 4

    with pytest.raises(ValidationError, match="attempt cannot exceed max_attempts"):
        SdiTransmissionJob.model_validate(payload)


def test_sdi_transmission_job_rejects_unknown_fields(payload: dict[str, Any]) -> None:
    payload["unexpected"] = "value"

    with pytest.raises(ValidationError):
        SdiTransmissionJob.model_validate(payload)
