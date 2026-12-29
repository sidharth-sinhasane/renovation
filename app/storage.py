"""Photos, kept in a private bucket. Works with any S3-compatible storage."""

import os
from uuid import uuid4

import boto3
from botocore.config import Config

BUCKET = os.environ["STORAGE_BUCKET"]
LINK_SECONDS = 12 * 60 * 60

client = boto3.client(
    "s3",
    endpoint_url=os.environ["STORAGE_ENDPOINT"],
    region_name=os.environ["STORAGE_REGION"],
    aws_access_key_id=os.environ["STORAGE_KEY_ID"],
    aws_secret_access_key=os.environ["STORAGE_SECRET_KEY"],
    config=Config(signature_version="s3v4", s3={"addressing_style": "path"}, request_checksum_calculation="when_required"),
)


def save_photo(photo: bytes) -> str:
    key = f"{uuid4()}.jpg"
    client.put_object(Bucket=BUCKET, Key=key, Body=photo, ContentType="image/jpeg")
    return key


def photo_link(key: str) -> str:
    """A link that shows the photo and stops working after 12 hours."""
    return client.generate_presigned_url("get_object", Params={"Bucket": BUCKET, "Key": key}, ExpiresIn=LINK_SECONDS)


def delete_photo(key: str) -> None:
    client.delete_object(Bucket=BUCKET, Key=key)
