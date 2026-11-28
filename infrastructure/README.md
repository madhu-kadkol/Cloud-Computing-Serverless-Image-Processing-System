# Serverless Image Processing Infrastructure Guide

This directory contains the Infrastructure as Code (IaC) definitions for the **Serverless Image Processing System**, built with AWS SAM and AWS CDK.

---

## 1. System Architecture Diagram

```
+---------------------------------------------------------------------------------------+
|                                    REACT FRONTEND                                     |
|               (Apple-inspired Modern SaaS Dashboard & Multi-Upload UI)                |
+--------------------------+---------------------------------+--------------------------+
                           |                                 |
         1. Request Presigned URL (POST /upload-url)         | 2. Direct PUT with Presigned URL
                           |                                 |    (Zero credential exposure)
                           v                                 v
+--------------------------+-------------+        +----------+--------------------------+
|          AWS API GATEWAY (HTTP v2)     |        |              AWS S3 BUCKET           |
|  - POST /upload-url                    |        |                                      |
|  - GET /images                         |        |  /originals/{id}/{filename}          |
|  - GET /images/{id}                    |        +------------------+-------------------+
|  - GET /images/{id}/download           |                           |
|  - DELETE /images/{id}                 |                           | S3 ObjectCreated
+--------------------------+-------------+                           | Notification Event
                           |                                         | (Prefix: 'originals/')
                           v                                         v
+--------------------------+-------------+        +------------------+-------------------+
|      API GATEWAY LAMBDA HANDLER        |        |    IMAGE PROCESSOR LAMBDA FUNCTION   |
|   (Python 3.12, boto3, CORS, SigV4)    |        |       (Python 3.12, Pillow, WebP)    |
+--------------------------+-------------+        +------------------+-------------------+
                           |                                         |
                           | Reads/Writes                            | Resizes & Converts
                           | Metadata                                | - 150x150 Thumbnail
                           v                                         | - 500x500 Medium
+--------------------------+-------------+                           | - 1200x1200 Large
|         AMAZON DYNAMODB TABLE          |<--------------------------+
|    (ImagesMetadata - Status & Sizes)   |   Updates status: COMPLETED / FAILED
+----------------------------------------+   Uploads variants back to S3:
                                             - /processed/thumbnails/{id}.webp
                                             - /processed/medium/{id}.webp
                                             - /processed/large/{id}.webp
```

---

## 2. Preventing Infinite Lambda Invocation Loops

> [!IMPORTANT]
> **Loop Prevention Architecture**
> When Lambda writes processed images back into the same S3 bucket, it can trigger an infinite recursive invocation loop if notification filters are misconfigured.
> 
> **How this architecture prevents loops:**
> 1. **S3 Notification Prefix Filter**: The notification is strictly configured with `prefix: originals/`.
> 2. **Code Guard**: The Python Lambda handler enforces an early exit guard:
>    ```python
>    if not key.startswith("originals/"):
>        logger.warning("Skipping key '%s': Not inside 'originals/'.", key)
>        return
>    ```
> 3. **Output Isolation**: Processed images are written to `processed/thumbnails/`, `processed/medium/`, and `processed/large/`, which never match the trigger rule.

---

## 3. Storage Hierarchy

```
s3://<bucket-name>/
├── originals/
│   └── <image-id>/
│       └── sample.jpg
└── processed/
    ├── thumbnails/
    │   └── <image-id>.webp     (150 × 150 px max, 80% quality)
    ├── medium/
    │   └── <image-id>.webp     (500 × 500 px max, 82% quality)
    └── large/
        └── <image-id>.webp     (1200 × 1200 px max, 85% quality)
```

---

## 4. IAM Permissions & Security Best Practices

1. **Least Privilege Principle**:
   - Processor Lambda only has `s3:GetObject` on `originals/*` and `s3:PutObject` on `processed/*`.
   - API Lambda only has `s3:PutObject` presigning capability and `s3:DeleteObject`.
2. **Direct Browser-to-S3 Upload**:
   - Web application never proxies image binaries through application servers.
   - Presigned URLs are time-limited (15 minutes expiration) and bound strictly to content type.
3. **No Hardcoded Credentials**:
   - Zero access keys in frontend or backend code. All permissions rely on IAM execution roles and AWS STS tokens.
4. **Encryption & Public Access Block**:
   - S3 bucket blocks all public ACLs and public bucket policies.
   - All access to images is gated via SigV4 presigned download URLs.

---

## 5. Deployment Instructions

### Prerequisites
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) configured with `aws configure`
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) or [AWS CDK](https://docs.aws.amazon.com/cdk/v2/guide/getting_started.html)
- Docker (for building Lambda container layers with native C extensions like Pillow)

### Method A: AWS SAM Deployment (Recommended)

```bash
# 1. Navigate to infrastructure folder
cd infrastructure

# 2. Build the application with container (compiles Pillow for Amazon Linux)
sam build --use-container

# 3. Guided deployment (first time)
sam deploy --guided

# 4. Subsequent deployments
./deploy.sh prod
```

### Method B: AWS CDK Deployment

```bash
cd infrastructure/cdk
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cdk synth
cdk deploy
```
