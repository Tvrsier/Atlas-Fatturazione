from __future__ import annotations

import json

from atlas_fatturazione.contracts import SdiTransmissionJob
from aws_lambda_typing.context import Context
from aws_lambda_typing.events import SQSEvent

from app.common.aws.resources import s3_client
from app.common.aws.s3_client import S3ClientWrapper
from app.common.soap.sdi_client import FakeSdiClient
from app.transmission_sender.service import TransmissionSenderService


def lambda_handler(event: SQSEvent, context: Context) -> dict[str, list[dict[str, str]]]:
    _ = context

    with s3_client() as s3:
        s3_wrapper = S3ClientWrapper(s3)
        sdi_client = FakeSdiClient()

        service = TransmissionSenderService(s3_wrapper, sdi_client)
        results: list[dict[str, str]] = []

        for record in event["Records"]:
            body = json.loads(record["body"])
            job = SdiTransmissionJob.model_validate(body)
            result = service.process_job(job)

            results.append(
                {
                    "message_id": record["messageId"],
                    "transmission_id": job.transmission_id,
                    "status": result.status.value,
                }
            )

    return {"results": results}
