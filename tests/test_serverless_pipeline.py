"""
Unit and Integration Test Suite for Serverless Image Processing System
Tests:
- Lambda Pillow Resizing (150x150, 500x500, 1200x1200, WebP)
- S3 Event Recursion Prevention Guard
- DynamoDB State Transitions
- API Gateway Presigned URL Generation and Validation
- Deletion of Originals and All Generated Variants
"""

import io
import json
import os
import sys
import unittest
from unittest.mock import MagicMock, patch

# Configure mock AWS environment variables before boto3 initializes
os.environ.setdefault("AWS_DEFAULT_REGION", "us-east-1")
os.environ.setdefault("AWS_REGION", "us-east-1")
os.environ.setdefault("AWS_ACCESS_KEY_ID", "testing")
os.environ.setdefault("AWS_SECRET_ACCESS_KEY", "testing")

from PIL import Image

# Add paths to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend", "lambda_processor")))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend", "api_lambdas")))

import lambda_function as processor
import handler as api_handler


class TestServerlessPipeline(unittest.TestCase):
    def setUp(self):
        # Create a sample synthetic RGBA image in memory (2400 x 1600 px)
        self.orig_width = 2400
        self.orig_height = 1600
        self.test_img = Image.new("RGB", (self.orig_width, self.orig_height), color=(255, 100, 50))
        
        self.img_bytes = io.BytesIO()
        self.test_img.save(self.img_bytes, format="JPEG", quality=90)
        self.img_bytes.seek(0)
        self.raw_data = self.img_bytes.getvalue()

    def test_optimize_and_resize_specifications(self):
        """Verify the 3 sizes: 150x150, max 500x500, max 1200x1200, and WebP format."""
        # 1. Thumbnail
        buf_thumb, dims_thumb, size_thumb = processor.optimize_and_resize(
            self.test_img, (150, 150), quality=80
        )
        self.assertLessEqual(dims_thumb[0], 150)
        self.assertLessEqual(dims_thumb[1], 150)
        # Verify aspect ratio preserved (2400 / 1600 = 1.5 -> 150 / 100)
        self.assertEqual(dims_thumb, (150, 100))
        # Verify output format is valid WebP
        with Image.open(buf_thumb) as out_img:
            self.assertEqual(out_img.format, "WEBP")
        self.assertGreater(size_thumb, 0)

        # 2. Medium (max 500x500)
        buf_med, dims_med, size_med = processor.optimize_and_resize(
            self.test_img, (500, 500), quality=82
        )
        self.assertLessEqual(dims_med[0], 500)
        self.assertLessEqual(dims_med[1], 500)
        self.assertEqual(dims_med, (500, 333))
        with Image.open(buf_med) as out_img:
            self.assertEqual(out_img.format, "WEBP")

        # 3. Large (max 1200x1200)
        buf_large, dims_large, size_large = processor.optimize_and_resize(
            self.test_img, (1200, 1200), quality=85
        )
        self.assertLessEqual(dims_large[0], 1200)
        self.assertLessEqual(dims_large[1], 1200)
        self.assertEqual(dims_large, (1200, 800))
        with Image.open(buf_large) as out_img:
            self.assertEqual(out_img.format, "WEBP")

        # Verify compression: thumbnail < medium < large < raw original
        self.assertLess(size_thumb, size_med)
        self.assertLess(size_med, size_large)

    @patch("lambda_function.s3_client")
    @patch("lambda_function.table")
    def test_recursion_prevention_on_processed_folder(self, mock_table, mock_s3):
        """
        CRITICAL RECURSION TEST:
        If an object is uploaded to processed/thumbnails/ or any non-originals folder,
        Lambda MUST ignore it and NEVER trigger downstream S3 uploads.
        """
        event = {
            "Records": [
                {
                    "s3": {
                        "bucket": {"name": "test-bucket"},
                        "object": {"key": "processed/thumbnails/image-123.webp"},
                    }
                }
            ]
        }
        res = processor.lambda_handler(event, None)
        self.assertEqual(res["statusCode"], 200)
        # S3 get_object and put_object should NOT have been called
        mock_s3.get_object.assert_not_called()
        mock_s3.put_object.assert_not_called()
        mock_table.update_item.assert_not_called()

    @patch("lambda_function.s3_client")
    @patch("lambda_function.table")
    def test_full_processor_lambda_execution(self, mock_table, mock_s3):
        """Tests complete event-driven pipeline execution for originals/ upload."""
        mock_s3.get_object.return_value = {
            "Body": io.BytesIO(self.raw_data),
            "ContentType": "image/jpeg",
        }

        event = {
            "Records": [
                {
                    "s3": {
                        "bucket": {"name": "test-bucket"},
                        "object": {"key": "originals/img-test-1/sample.jpg"},
                    }
                }
            ]
        }

        res = processor.lambda_handler(event, None)
        self.assertEqual(res["statusCode"], 200)

        # Verify S3 get_object was called for the original
        mock_s3.get_object.assert_called_once_with(
            Bucket="test-bucket", Key="originals/img-test-1/sample.jpg"
        )

        # Verify 3 WebP variants were uploaded to S3
        self.assertEqual(mock_s3.put_object.call_count, 3)
        uploaded_keys = [call.kwargs["Key"] for call in mock_s3.put_object.call_args_list]
        self.assertIn("processed/thumbnails/img-test-1.webp", uploaded_keys)
        self.assertIn("processed/medium/img-test-1.webp", uploaded_keys)
        self.assertIn("processed/large/img-test-1.webp", uploaded_keys)

        # Verify ContentType is image/webp
        for call in mock_s3.put_object.call_args_list:
            self.assertEqual(call.kwargs["ContentType"], "image/webp")

        # Verify DynamoDB status updated to COMPLETED
        mock_table.update_item.assert_called_once()
        ddb_call = mock_table.update_item.call_args
        self.assertEqual(ddb_call.kwargs["Key"], {"id": "img-test-1"})
        self.assertEqual(ddb_call.kwargs["ExpressionAttributeValues"][":status"], "COMPLETED")

    @patch("handler.s3_client")
    @patch("handler.table")
    def test_api_post_upload_url_validation(self, mock_table, mock_s3):
        """Tests POST /upload-url validation and presigned URL creation."""
        mock_s3.generate_presigned_url.return_value = "https://s3.amazonaws.com/test-bucket/presigned-url"

        # 1. Invalid MIME type (e.g. PDF)
        invalid_mime_event = {
            "httpMethod": "POST",
            "path": "/upload-url",
            "body": json.dumps({"filename": "doc.pdf", "contentType": "application/pdf", "fileSize": 1000}),
        }
        res = api_handler.lambda_handler(invalid_mime_event, None)
        self.assertEqual(res["statusCode"], 400)
        self.assertIn("Invalid content type", json.loads(res["body"])["error"])

        # 2. File size exceeds 25 MB limit
        oversized_event = {
            "httpMethod": "POST",
            "path": "/upload-url",
            "body": json.dumps({"filename": "huge.jpg", "contentType": "image/jpeg", "fileSize": 30 * 1024 * 1024}),
        }
        res = api_handler.lambda_handler(oversized_event, None)
        self.assertEqual(res["statusCode"], 400)
        self.assertIn("Invalid file size", json.loads(res["body"])["error"])

        # 3. Valid JPEG upload request
        valid_event = {
            "httpMethod": "POST",
            "path": "/upload-url",
            "body": json.dumps({"filename": "mountains.jpg", "contentType": "image/jpeg", "fileSize": 2500000}),
        }
        res = api_handler.lambda_handler(valid_event, None)
        self.assertEqual(res["statusCode"], 201)
        body = json.loads(res["body"])
        self.assertIn("uploadUrl", body)
        self.assertIn("imageId", body)
        self.assertTrue(body["key"].startswith("originals/"))
        mock_table.put_item.assert_called_once()

    @patch("handler.s3_client")
    @patch("handler.table")
    def test_api_delete_image_cleanup(self, mock_table, mock_s3):
        """Tests DELETE /images/{id} removes original + all 3 variants from S3 and DynamoDB."""
        mock_table.get_item.return_value = {
            "Item": {
                "id": "del-123",
                "originalKey": "originals/del-123/pic.jpg",
                "versions": {
                    "thumbnail": {"key": "processed/thumbnails/del-123.webp"},
                    "medium": {"key": "processed/medium/del-123.webp"},
                    "large": {"key": "processed/large/del-123.webp"},
                },
            }
        }

        event = {"httpMethod": "DELETE", "path": "/images/del-123"}
        res = api_handler.lambda_handler(event, None)
        self.assertEqual(res["statusCode"], 200)

        # Check S3 deletion was invoked
        mock_s3.delete_objects.assert_called_once()
        deleted_objects = mock_s3.delete_objects.call_args.kwargs["Delete"]["Objects"]
        deleted_keys = [o["Key"] for o in deleted_objects]
        self.assertIn("originals/del-123/pic.jpg", deleted_keys)
        self.assertIn("processed/thumbnails/del-123.webp", deleted_keys)
        self.assertIn("processed/medium/del-123.webp", deleted_keys)
        self.assertIn("processed/large/del-123.webp", deleted_keys)

        # Check DynamoDB deletion was invoked
        mock_table.delete_item.assert_called_once_with(Key={"id": "del-123"})


if __name__ == "__main__":
    unittest.main()
