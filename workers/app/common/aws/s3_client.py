from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from botocore.response import StreamingBody
    from mypy_boto3_s3.client import S3Client
    from mypy_boto3_s3.type_defs import GetObjectOutputTypeDef


class S3ClientWrapper:
    def __init__(self, client: S3Client) -> None:
        self._client = client

    def read_bytes(self, bucket: str, key: str) -> bytes:
        response: GetObjectOutputTypeDef = self._client.get_object(Bucket=bucket, Key=key)
        body: StreamingBody = response["Body"]
        return body.read()

    def read_text(self, bucket: str, key: str, encoding: str = "utf-8") -> str:
        return self.read_bytes(bucket, key).decode(encoding)
