# Serverless Image Processing System — Presentation Deck

**Presented by:** Madhu  
**Focus:** Event-Driven Cloud Architecture  
**PowerPoint File:** [`Serverless-Image-Processing-System-Presentation.pptx`](Serverless-Image-Processing-System-Presentation.pptx)  
**Interactive Web Slides:** [`presentation/index.html`](index.html)

---

## Slide 1: Title Slide
### SERVERLESS IMAGE PROCESSING SYSTEM
**Subtitle:** Automated resizing, compression, and format conversion without idle server infrastructure.  
**Tech Stack:** Amazon S3 • AWS Lambda (Python 3.12 / Pillow) • DynamoDB • API Gateway • WebP

> **Speaker Notes:**  
> Welcome everyone. Today we are presenting the architecture and implementation of an event-driven serverless image processing system. Our core objective is delivering instantaneous, highly optimized responsive image variants at scale without maintaining or paying for idle server instances.

---

## Slide 2: 01 / Infrastructure Shift
### WHY MOVE BEYOND ALWAYS-ON SERVERS?

- **01. Eliminate Idle Overhead:**  
  Pay strictly per millisecond of active compute. Traditional VMs/EC2 instances run 24/7 paying for peak compute regardless of actual traffic. Serverless costs drop to absolute zero when no images are uploaded.
- **02. Elastic Burst Concurrency:**  
  Scale automatically from zero to thousands of simultaneous uploads. When 500 images hit S3 at once, 500 independent Lambda execution environments spin up in parallel within milliseconds.

---

## Slide 3: 02 / System Blueprint
### EVENT-DRIVEN ARCHITECTURE BLUEPRINT

- **01. Object Ingestion:** Store raw uploads in cloud object buckets via direct browser-to-S3 SigV4 presigned PUT URLs. Zero application server proxying.
- **02. Asynchronous Trigger:** Object storage dispatches `ObjectCreated` events to invoke serverless compute functions without polling.
- **03. Multi-Variant Output:** Resized WebP assets (150px thumbnail, 500px medium, 1200px large) are deposited in target storage with immutable caching.

---

## Slide 4: 03 / Cloud Stack Selection
### MATCH CLOUD SERVICES TO NEEDS

| Architectural Layer | AWS (This Implementation) | Google Cloud (GCP) | Microsoft Azure |
|---|---|---|---|
| **Object Storage** | **Amazon S3** | Cloud Storage (GCS) | Azure Blob Storage |
| **Serverless Compute** | **AWS Lambda (Python 3.12)** | Cloud Run Functions | Azure Functions |
| **Event Notification** | **S3 `ObjectCreated`** | Eventarc Finalized | Event Grid `BlobCreated` |
| **Metadata Database** | **Amazon DynamoDB** | Cloud Firestore | Azure Cosmos DB |
| **API Gateway** | **Amazon API Gateway (v2)** | API Gateway / Cloud Endpoints | Azure API Management |

---

## Slide 5: 04 / Pipeline Execution
### SEQUENCE TASKS & EVENT TRIGGERS

1. **`01 / UPLOAD` (Source Bucket):** Client requests a short-lived presigned URL from API Gateway and puts the raw image directly into `originals/{id}/{filename}`.
2. **`02 / NOTIFY` (Event Dispatch):** S3 detects object creation and triggers the Lambda image processor function asynchronously.
3. **`03 / PROCESS` (Pillow Resize):** Lambda downloads the binary in memory, inspects EXIF orientation, and executes Lanczos resampling into 150px, 500px, and 1200px WebP files.
4. **`04 / STORE` (Target Bucket):** Resized WebP images are uploaded to `processed/` subfolders and metadata is written to DynamoDB with status `COMPLETED`.

---

## Slide 6: 05 / Quality & Transformation
### PRECISION IMAGE TRANSFORMATION

- **01. EXIF Transpose:** Automatically reads camera orientation tags to prevent mobile portrait photos from displaying sideways.
- **02. Lanczos Filtering:** High-order resampling algorithm that preserves fine details, high-frequency textures, and typographic clarity during downscaling.
- **03. WebP Encoding:** Modern compression format delivering ~70–85% file size reductions over raw JPEG/PNG while retaining alpha channel transparency.
- **04. Output Tiers:**
  - **Thumbnail:** 150 × 150 px (quick grid avatars)
  - **Medium:** max 500 × 500 px (feed and card previews)
  - **Large:** max 1200 × 1200 px (hero and high-res detail inspection)

---

## Slide 7: 06 / Governance & Isolation
### IAM POLICIES & LOOP PREVENTION

> ⚠️ **Critical Loop Prevention Guarantee:** Strict bucket and prefix separation prevents infinite recursive trigger loops.

- **Source Bucket:** Compute role only possesses read-only `s3:GetObject` permission strictly scoped to `originals/*`.
- **Destination Folders:** Resized assets are written strictly to `processed/` subfolders which never emit notification events to the processor Lambda.
- **Presigned URLs:** Client uploads directly via temporary SigV4 PUT URLs (15-minute expiration). Zero AWS credentials or IAM secrets are stored in the frontend.

---

## Slide 8: 07 / Resource Efficiency
### REDUCE WASTE & SAVE COMPUTE

# **~70%**
**Faster processing latency with 1024 MB RAM and ARM64 Graviton execution.**

AWS Lambda allocates virtual CPU performance in direct proportion to memory size. Right-sizing memory to 1024MB provides a full dedicated vCPU core, slashing Pillow transformation latency by ~70% and minimizing total billable GB-seconds.

---

## Slide 9: 08 / Production Readiness
### OPERATIONS & RELIABILITY CHECKLIST

- **01. IaC Templates:** Fully reproducible AWS SAM (`template.yaml`) and AWS CDK stacks.
- **02. Dead-Letter Queue (DLQ):** Amazon SQS isolates corrupt or malformed image uploads for inspection without halting the pipeline.
- **03. CDN Cache Headers:** `Cache-Control: public, max-age=31536000, immutable` for edge caching.
- **04. CloudWatch Alarms:** Automated alarms on Lambda function errors, throttles, and latency spikes.

---

## Slide 10: Summary & Next Actions
### DEPLOY ZERO-SERVER MEDIA PIPELINES

- Automated, event-driven image transformations without idle compute.
- Sub-500ms processing times with high-compression WebP.
- 100% serverless, zero server maintenance overhead.

**Attribution:** Pexels, Unsplash, CloudOptix Event-Driven Architecture.
