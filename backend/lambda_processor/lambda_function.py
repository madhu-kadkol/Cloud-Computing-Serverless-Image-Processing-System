"""
AWS Lambda Image Processing Function
Triggered by S3 ObjectCreated events in the 'originals/' directory.
Resizes images to Thumbnail, Medium, and Large WebP formats, maintaining aspect ratio.
Updates metadata and status in DynamoDB.
"""

import json
import logging
import os
import time
import urllib.parse
from io import BytesIO
from typing import Any, Dict, Tuple

import boto3
from botocore.exceptions import ClientError
from PIL import Image, ImageOps

# Configure structured logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

AWS_REGION = os.environ.get("AWS_REGION", os.environ.get("AWS_DEFAULT_REGION", "us-east-1"))

# Initialize AWS clients outside handler for connection reuse
s3_client = boto3.client("s3", region_name=AWS_REGION)
dynamodb_resource = boto3.resource("dynamodb", region_name=AWS_REGION)

# Environment variables
TABLE_NAME = os.environ.get("DYNAMODB_TABLE", "ServerlessImagesMetadata")
table = dynamodb_resource.Table(TABLE_NAME)

# Size specifications as required by architecture
SIZES = {
    "thumbnail": {
        "max_size": (150, 150),
        "folder": "processed/thumbnails",
        "quality": 80,
    },
    "medium": {
        "max_size": (500, 500),
        "folder": "processed/medium",
        "quality": 82,
    },
    "large": {
        "max_size": (1200, 1200),
        "folder": "processed/large",
        "quality": 85,
    },
}


def parse_s3_key(key: str) -> Tuple[str, str]:
    """
    Extracts image_id and filename from S3 key.
    Expected key format: originals/<image_id>/<filename> or originals/<filename>
    """
    parts = key.split("/")
    if len(parts) >= 3:
        image_id = parts[1]
        filename = "/".join(parts[2:])
    elif len(parts) == 2:
        image_id = parts[1].split(".")[0]
        filename = parts[1]
    else:
        image_id = "unknown"
        filename = key
    return image_id, filename


def optimize_and_resize(
    img: Image.Image, max_size: Tuple[int, int], quality: int
) -> Tuple[BytesIO, Tuple[int, int], int]:
    """
    Resizes an image maintaining aspect ratio and encodes to WebP format.
    Returns (BytesIO buffer, (width, height), size_in_bytes).
    """
    # Clone image to preserve original for subsequent sizes
    resized_img = img.copy()
    
    # thumbnail() preserves aspect ratio and will not enlarge smaller images
    resized_img.thumbnail(max_size, Image.Resampling.LANCZOS)
    
    buffer = BytesIO()
    # Save as WebP with optimized method and quality
    resized_img.save(
        buffer,
        format="WEBP",
        quality=quality,
        method=6,  # Best compression speed/ratio tradeoff
        optimize=True,
    )
    buffer.seek(0)
    size_bytes = buffer.getbuffer().nbytes
    dimensions = resized_img.size

    return buffer, dimensions, size_bytes


def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    S3 Event Trigger Handler
    """
    start_time = time.time()
    logger.info("Received event: %s", json.dumps(event))

    records = event.get("Records", [])
    if not records:
        logger.warning("No records found in event payload.")
        return {"statusCode": 200, "body": json.dumps({"message": "No records to process"})}

    results = []

    for record in records:
        bucket = record["s3"]["bucket"]["name"]
        raw_key = record["s3"]["object"]["key"]
        key = urllib.parse.unquote_plus(raw_key)

        logger.info("Processing S3 object: s3://%s/%s", bucket, key)

        # CRITICAL RECURSION PREVENTION:
        # Only process images inside 'originals/' directory.
        if not key.startswith("originals/"):
            logger.warning(
                "Skipping key '%s': Object is not inside 'originals/' folder. Recursive trigger prevented.",
                key,
            )
            continue

        image_id, filename = parse_s3_key(key)

        try:
            # 1. Download original image from S3
            s3_response = s3_client.get_object(Bucket=bucket, Key=key)
            original_bytes = s3_response["Body"].read()
            original_size = len(original_bytes)
            content_type = s3_response.get("ContentType", "image/jpeg")

            # 2. Open image with Pillow and normalize orientation
            with Image.open(BytesIO(original_bytes)) as pil_img:
                # Transpose image based on EXIF orientation if present
                pil_img = ImageOps.exif_transpose(pil_img)

                original_format = pil_img.format or "JPEG"
                original_width, original_height = pil_img.size

                # Normalize color mode: RGBA if transparency is present, else RGB
                if pil_img.mode in ("RGBA", "LA") or (
                    pil_img.mode == "P" and "transparency" in pil_img.info
                ):
                    pil_img = pil_img.convert("RGBA")
                elif pil_img.mode != "RGB":
                    pil_img = pil_img.convert("RGB")

                versions_metadata = {}

                # 3. Process each size target
                for size_name, config in SIZES.items():
                    buffer, (w, h), size_bytes = optimize_and_resize(
                        pil_img, config["max_size"], config["quality"]
                    )

                    dest_key = f"{config['folder']}/{image_id}.webp"

                    # 4. Upload optimized WebP to destination folder
                    s3_client.put_object(
                        Bucket=bucket,
                        Key=dest_key,
                        Body=buffer.getvalue(),
                        ContentType="image/webp",
                        CacheControl="public, max-age=31536000, immutable",
                        Metadata={
                            "original-image-id": image_id,
                            "variant": size_name,
                            "original-format": original_format,
                        },
                    )

                    versions_metadata[size_name] = {
                        "key": dest_key,
                        "width": w,
                        "height": h,
                        "size": size_bytes,
                        "format": "WEBP",
                    }
                    logger.info("Successfully generated and uploaded %s to %s", size_name, dest_key)

            # 5. Compute compression stats (compared to large version)
            large_size = versions_metadata.get("large", {}).get("size", original_size)
            savings_bytes = max(0, original_size - large_size)
            savings_percent = (
                round((1.0 - (large_size / original_size)) * 100, 1)
                if original_size > 0
                else 0.0
            )

            processing_time_ms = int((time.time() - start_time) * 1000)

            # 6. Update DynamoDB metadata record
            now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            table.update_item(
                Key={"id": image_id},
                UpdateExpression="""
                    SET #st = :status,
                        originalWidth = :ow,
                        originalHeight = :oh,
                        originalSize = :os,
                        originalFormat = :of,
                        versions = :vers,
                        savingsBytes = :sb,
                        savingsPercent = :sp,
                        processingTimeMs = :pt,
                        processedAt = :pa,
                        updatedAt = :ua
                """,
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={
                    ":status": "COMPLETED",
                    ":ow": original_width,
                    ":oh": original_height,
                    ":os": original_size,
                    ":of": original_format,
                    ":vers": versions_metadata,
                    ":sb": savings_bytes,
                    ":sp": str(savings_percent),
                    ":pt": processing_time_ms,
                    ":pa": now_iso,
                    ":ua": now_iso,
                },
            )

            logger.info("Updated DynamoDB item %s to COMPLETED in %d ms", image_id, processing_time_ms)
            results.append({"imageId": image_id, "status": "COMPLETED", "savingsPercent": savings_percent})

        except Exception as err:
            logger.exception("Failed processing image %s: %s", key, str(err))
            now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            try:
                table.update_item(
                    Key={"id": image_id},
                    UpdateExpression="""
                        SET #st = :status,
                            errorMessage = :err,
                            updatedAt = :ua
                    """,
                    ExpressionAttributeNames={"#st": "status"},
                    ExpressionAttributeValues={
                        ":status": "FAILED",
                        ":err": str(err),
                        ":ua": now_iso,
                    },
                )
            except Exception as ddb_err:
                logger.error("Failed to update DynamoDB failure status: %s", ddb_err)

            results.append({"imageId": image_id, "status": "FAILED", "error": str(err)})

    return {
        "statusCode": 200,
        "body": json.dumps({"processedCount": len(results), "results": results}),
    }
