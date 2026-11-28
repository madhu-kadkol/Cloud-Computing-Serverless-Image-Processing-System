"""
Serverless API Gateway Lambda Handler
Implements the REST API endpoints:
- POST   /upload-url
- GET    /images
- GET    /images/{id}
- GET    /images/{id}/download
- DELETE /images/{id}
"""

import json
import logging
import os
import re
import time
import uuid
from typing import Any, Dict, List, Optional
from urllib.parse import quote

import boto3
from boto3.dynamodb.conditions import Attr, Key
from botocore.config import Config
from botocore.exceptions import ClientError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

AWS_REGION = os.environ.get("AWS_REGION", os.environ.get("AWS_DEFAULT_REGION", "us-east-1"))

# Configuration with SigV4 for S3 presigned URLs
s3_config = Config(signature_version="s3v4")
s3_client = boto3.client("s3", region_name=AWS_REGION, config=s3_config)
dynamodb_resource = boto3.resource("dynamodb", region_name=AWS_REGION)

BUCKET_NAME = os.environ.get("IMAGE_BUCKET", "serverless-image-processing-bucket")
TABLE_NAME = os.environ.get("DYNAMODB_TABLE", "ServerlessImagesMetadata")
table = dynamodb_resource.Table(TABLE_NAME)

# Validation rules
ALLOWED_MIME_TYPES = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}
MAX_FILE_SIZE = int(os.environ.get("MAX_FILE_SIZE_BYTES", 25 * 1024 * 1024))  # 25 MB
PRESIGNED_URL_EXPIRES = int(os.environ.get("PRESIGNED_URL_EXPIRES_SEC", 900))  # 15 mins

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Content-Type": "application/json",
}


def create_response(status_code: int, body: Any) -> Dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": CORS_HEADERS,
        "body": json.dumps(body, default=str),
    }


def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent S3 key injection."""
    cleaned = re.sub(r"[^a-zA-Z0-9_.-]", "_", filename)
    return cleaned[:100]


def generate_presigned_download_url(
    key: str, filename: Optional[str] = None, force_download: bool = False
) -> str:
    """Generates secure signed URL for S3 asset reading or downloading."""
    params = {"Bucket": BUCKET_NAME, "Key": key}
    if force_download and filename:
        encoded_filename = quote(filename)
        params["ResponseContentDisposition"] = f"attachment; filename=\"{encoded_filename}\""
    return s3_client.generate_presigned_url(
        "get_object", Params=params, ExpiresIn=PRESIGNED_URL_EXPIRES
    )


def handle_options() -> Dict[str, Any]:
    return create_response(200, {"message": "OK"})


def handle_post_upload_url(body: Dict[str, Any]) -> Dict[str, Any]:
    """
    POST /upload-url
    Body: { filename: str, contentType: str, fileSize: int }
    """
    filename = body.get("filename", "").strip()
    content_type = body.get("contentType", "").lower().strip()
    file_size = body.get("fileSize", 0)

    # 1. Validation
    if not filename:
        return create_response(400, {"error": "Missing 'filename' parameter."})

    if content_type not in ALLOWED_MIME_TYPES:
        return create_response(
            400,
            {
                "error": f"Invalid content type '{content_type}'. Allowed types: {list(ALLOWED_MIME_TYPES.keys())}"
            },
        )

    if not isinstance(file_size, int) or file_size <= 0 or file_size > MAX_FILE_SIZE:
        return create_response(
            400,
            {
                "error": f"Invalid file size. Must be between 1 byte and {MAX_FILE_SIZE // (1024 * 1024)}MB."
            },
        )

    # 2. Key Generation
    image_id = str(uuid.uuid4())
    safe_name = sanitize_filename(filename)
    s3_key = f"originals/{image_id}/{safe_name}"

    # 3. Generate presigned S3 PUT URL
    presigned_url = s3_client.generate_presigned_url(
        "put_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": s3_key,
            "ContentType": content_type,
        },
        ExpiresIn=PRESIGNED_URL_EXPIRES,
        HttpMethod="PUT",
    )

    # 4. Save initial metadata record in DynamoDB
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    record = {
        "id": image_id,
        "filename": filename,
        "originalKey": s3_key,
        "contentType": content_type,
        "originalSize": file_size,
        "status": "PENDING",  # Will become COMPLETED or FAILED after Lambda triggers
        "createdAt": now_iso,
        "updatedAt": now_iso,
    }
    table.put_item(Item=record)

    logger.info("Generated presigned upload URL for image %s: %s", image_id, s3_key)

    return create_response(
        201,
        {
            "imageId": image_id,
            "uploadUrl": presigned_url,
            "key": s3_key,
            "expiresIn": PRESIGNED_URL_EXPIRES,
            "item": record,
        },
    )


def attach_signed_urls(item: Dict[str, Any]) -> Dict[str, Any]:
    """Augments DynamoDB item with temporary read URLs for all available versions."""
    res = dict(item)
    orig_key = res.get("originalKey")
    if orig_key:
        res["originalUrl"] = generate_presigned_download_url(orig_key, res.get("filename"))

    versions = res.get("versions", {})
    enriched_versions = {}
    for vname, vdata in versions.items():
        vkey = vdata.get("key")
        enriched_vdata = dict(vdata)
        if vkey:
            enriched_vdata["url"] = generate_presigned_download_url(
                vkey, f"{res.get('filename', 'image')}-{vname}.webp"
            )
        enriched_versions[vname] = enriched_vdata

    res["versions"] = enriched_versions
    return res


def handle_get_images(query_params: Dict[str, str]) -> Dict[str, Any]:
    """
    GET /images
    Params: status, search, sort, limit
    Returns list of items plus dashboard aggregates
    """
    status_filter = query_params.get("status")
    search_query = query_params.get("search", "").lower()
    sort_by = query_params.get("sort", "newest")

    # Scan items from DynamoDB
    scan_kwargs = {}
    if status_filter and status_filter.upper() in ["PENDING", "PROCESSING", "COMPLETED", "FAILED"]:
        scan_kwargs["FilterExpression"] = Attr("status").eq(status_filter.upper())

    response = table.scan(**scan_kwargs)
    items = response.get("Items", [])

    # Filter by search string if provided
    if search_query:
        items = [
            it for it in items
            if search_query in it.get("filename", "").lower() or search_query in it.get("id", "").lower()
        ]

    # Sort items
    if sort_by == "oldest":
        items.sort(key=lambda x: x.get("createdAt", ""))
    elif sort_by == "size":
        items.sort(key=lambda x: int(x.get("originalSize", 0)), reverse=True)
    elif sort_by == "savings":
        items.sort(key=lambda x: float(x.get("savingsPercent", 0.0)), reverse=True)
    else:  # 'newest' default
        items.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

    # Compute high-level dashboard metrics
    total_images = len(items)
    completed_count = sum(1 for it in items if it.get("status") == "COMPLETED")
    failed_count = sum(1 for it in items if it.get("status") == "FAILED")
    pending_count = sum(1 for it in items if it.get("status") in ["PENDING", "PROCESSING"])

    total_original_bytes = sum(int(it.get("originalSize", 0)) for it in items)
    total_saved_bytes = sum(int(it.get("savingsBytes", 0)) for it in items if it.get("status") == "COMPLETED")
    
    total_optimized_bytes = sum(
        int(it.get("versions", {}).get("large", {}).get("size", it.get("originalSize", 0)))
        for it in items if it.get("status") == "COMPLETED"
    )

    # Format distribution
    format_counts: Dict[str, int] = {}
    for it in items:
        fmt = it.get("originalFormat") or it.get("contentType", "").split("/")[-1].upper()
        if fmt:
            format_counts[fmt] = format_counts.get(fmt, 0) + 1

    overall_savings_percent = (
        round((total_saved_bytes / total_original_bytes) * 100, 1)
        if total_original_bytes > 0
        else 0.0
    )

    # Enrich items with fresh signed URLs
    enriched_items = [attach_signed_urls(it) for it in items]

    return create_response(
        200,
        {
            "images": enriched_items,
            "stats": {
                "totalImages": total_images,
                "completed": completed_count,
                "failed": failed_count,
                "pending": pending_count,
                "totalOriginalBytes": total_original_bytes,
                "totalSavedBytes": total_saved_bytes,
                "totalOptimizedBytes": total_optimized_bytes,
                "overallSavingsPercent": overall_savings_percent,
                "formatDistribution": [
                    {"format": k, "count": v} for k, v in format_counts.items()
                ],
            },
        },
    )


def handle_get_image_detail(image_id: str) -> Dict[str, Any]:
    """GET /images/{id}"""
    response = table.get_item(Key={"id": image_id})
    item = response.get("Item")
    if not item:
        return create_response(404, {"error": f"Image '{image_id}' not found."})

    return create_response(200, attach_signed_urls(item))


def handle_download_image(image_id: str, query_params: Dict[str, str]) -> Dict[str, Any]:
    """
    GET /images/{id}/download?version=thumbnail|medium|large|original
    """
    version = query_params.get("version", "large").lower()
    response = table.get_item(Key={"id": image_id})
    item = response.get("Item")

    if not item:
        return create_response(404, {"error": f"Image '{image_id}' not found."})

    filename = item.get("filename", f"image-{image_id}")
    base_name = filename.rsplit(".", 1)[0]

    if version == "original":
        key = item.get("originalKey")
        download_name = filename
    else:
        versions = item.get("versions", {})
        vdata = versions.get(version)
        if not vdata:
            return create_response(
                400,
                {
                    "error": f"Version '{version}' is not available for this image. Status: {item.get('status')}"
                },
            )
        key = vdata.get("key")
        download_name = f"{base_name}-{version}.webp"

    if not key:
        return create_response(404, {"error": "Image asset key not found."})

    download_url = generate_presigned_download_url(key, filename=download_name, force_download=True)

    return create_response(
        200,
        {
            "downloadUrl": download_url,
            "filename": download_name,
            "version": version,
            "expiresIn": PRESIGNED_URL_EXPIRES,
        },
    )


def handle_delete_image(image_id: str) -> Dict[str, Any]:
    """
    DELETE /images/{id}
    Deletes original object and all 3 generated WebP variants from S3, then deletes DynamoDB item.
    """
    response = table.get_item(Key={"id": image_id})
    item = response.get("Item")
    if not item:
        return create_response(404, {"error": f"Image '{image_id}' not found."})

    keys_to_delete = []

    # Original key
    if item.get("originalKey"):
        keys_to_delete.append({"Key": item["originalKey"]})

    # Processed variant keys
    for _, vdata in item.get("versions", {}).items():
        if vdata.get("key"):
            keys_to_delete.append({"Key": vdata["key"]})

    # Also clean up standard paths if versions dict wasn't populated (e.g. if failed mid-way)
    standard_keys = [
        f"processed/thumbnails/{image_id}.webp",
        f"processed/medium/{image_id}.webp",
        f"processed/large/{image_id}.webp",
    ]
    for sk in standard_keys:
        if not any(k["Key"] == sk for k in keys_to_delete):
            keys_to_delete.append({"Key": sk})

    # Batch delete from S3
    if keys_to_delete:
        try:
            s3_client.delete_objects(
                Bucket=BUCKET_NAME,
                Delete={"Objects": keys_to_delete, "Quiet": True},
            )
            logger.info("Deleted %d S3 objects for image %s", len(keys_to_delete), image_id)
        except Exception as e:
            logger.warning("Error deleting S3 objects for %s: %s", image_id, e)

    # Delete DynamoDB record
    table.delete_item(Key={"id": image_id})
    logger.info("Deleted DynamoDB item %s", image_id)

    return create_response(200, {"success": True, "deletedId": image_id})


def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Unified API Gateway Request Router
    Supports HTTP API (v2) and REST API formats.
    """
    logger.info("API Gateway Event: %s", json.dumps(event))

    # Normalize method and path
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "GET")
    http_method = http_method.upper()

    raw_path = event.get("path") or event.get("rawPath", "/")
    # Remove stage prefix if present
    path = re.sub(r"^/(prod|staging|dev)", "", raw_path)
    if not path.startswith("/"):
        path = "/" + path

    query_params = event.get("queryStringParameters") or {}

    # Handle CORS preflight
    if http_method == "OPTIONS":
        return handle_options()

    try:
        # Route: POST /upload-url
        if http_method == "POST" and path == "/upload-url":
            body = json.loads(event.get("body") or "{}")
            return handle_post_upload_url(body)

        # Route: GET /images
        if http_method == "GET" and path == "/images":
            return handle_get_images(query_params)

        # Route: GET /images/{id}/download
        match_download = re.match(r"^/images/([a-zA-Z0-9_-]+)/download/?$", path)
        if http_method == "GET" and match_download:
            image_id = match_download.group(1)
            return handle_download_image(image_id, query_params)

        # Route: GET /images/{id}
        match_get_one = re.match(r"^/images/([a-zA-Z0-9_-]+)/?$", path)
        if http_method == "GET" and match_get_one:
            image_id = match_get_one.group(1)
            return handle_get_image_detail(image_id)

        # Route: DELETE /images/{id}
        match_delete = re.match(r"^/images/([a-zA-Z0-9_-]+)/?$", path)
        if http_method == "DELETE" and match_delete:
            image_id = match_delete.group(1)
            return handle_delete_image(image_id)

        return create_response(404, {"error": f"Route not found: {http_method} {path}"})

    except Exception as exc:
        logger.exception("Unhandled API error: %s", exc)
        return create_response(500, {"error": "Internal server error", "details": str(exc)})
