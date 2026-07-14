from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from typing import TYPE_CHECKING

import boto3

if TYPE_CHECKING:
    from mypy_boto3_s3 import S3Client


@contextmanager
def s3_client() -> Iterator[S3Client]:
    client: S3Client = boto3.client("s3")
    try:
        yield client
    finally:
        client.close()
