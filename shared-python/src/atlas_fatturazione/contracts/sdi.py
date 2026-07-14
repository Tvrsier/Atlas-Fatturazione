from __future__ import annotations

from datetime import datetime
from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

NonEmptyString = Annotated[str, Field(min_length=1)]


class SdiTransmissionJob(BaseModel):
    """Version 1 payload consumed by the SDI transmission worker."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    job_type: Literal["SDI_TRANSMISSION"]
    job_version: Literal[1]
    transmission_id: NonEmptyString
    invoice_id: NonEmptyString
    tenant_id: NonEmptyString
    document_type: NonEmptyString
    s3_bucket: NonEmptyString
    s3_key: NonEmptyString
    file_name: NonEmptyString
    attempt: int = Field(ge=1)
    max_attempts: int = Field(ge=1)
    correlation_id: NonEmptyString
    created_at: datetime

    @field_validator("created_at")
    @classmethod
    def require_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("created_at must include a timezone")
        return value

    @model_validator(mode="after")
    def validate_attempts(self) -> Self:
        if self.attempt > self.max_attempts:
            raise ValueError("attempt cannot exceed max_attempts")
        return self
