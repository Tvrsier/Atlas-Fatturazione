from enum import StrEnum


class TransmissionStatus(StrEnum):
    ON_HOLD = "ON_HOLD"
    SENDING = "SENDING"
    SUBMITTED = "SUBMITTED"
    RETRY = "RETRY"
    FAILED = "FAILED"
