# ⚡ CloudOptix — Serverless Image Processing System

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/AWS_S3-Storage-569A31?style=for-the-badge&logo=amazons3&logoColor=white" alt="AWS S3" />
  <img src="https://img.shields.io/badge/AWS_Lambda-Serverless-FF9900?style=for-the-badge&logo=awslambda&logoColor=white" alt="AWS Lambda" />
  <img src="https://img.shields.io/badge/Amazon_DynamoDB-Database-4053D6?style=for-the-badge&logo=amazondynamodb&logoColor=white" alt="Amazon DynamoDB" />
  <img src="https://img.shields.io/badge/AWS_SAM-IaC-FF4F8B?style=for-the-badge&logo=amazonwebservices&logoColor=white" alt="AWS SAM" />
</p>

An event-driven, production-ready **Serverless Image Processing Platform** built with **React**, **TypeScript**, **Tailwind CSS**, **Amazon S3**, **AWS Lambda (Python 3.12 / Pillow)**, **Amazon DynamoDB**, and **AWS API Gateway**.

Featuring an **Apple-inspired minimalist SaaS dashboard**, dark/light mode, real-time compression analytics, secure SigV4 browser-to-S3 direct uploads, and a dual-mode engine (Interactive In-Browser Cloud Simulator & Live AWS Deployment).

---

## 📊 Architecture Presentation (PPTX & Web Slides)

Presented by Madhu • Event-Driven Cloud Architecture:
- 📥 **Download PowerPoint Deck**: [`docs/Serverless-Image-Processing-System-Presentation.pptx`](docs/Serverless-Image-Processing-System-Presentation.pptx)
- 🌐 **Interactive Web Presentation**: [`presentation/index.html`](presentation/index.html) (Keyboard navigable with Arrow keys)
- 📄 **Slide Deck & Speaker Notes**: [`presentation/SLIDES.md`](presentation/SLIDES.md)

---

## 🎬 Output Video & Demo Walkthrough

Below is a live recorded walkthrough of the complete system in action:

<p align="center">
  <img src="docs/demo-walkthrough.gif" alt="CloudOptix Serverless Image Processing Demo Walkthrough" width="100%" style="border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
</p>

> 💡 **Tip:** You can also open the standalone [HTML5 Video Player](file:///Users/madhukadkol/Desktop/INSTA/docs/video-player.html) locally for dedicated playback.

### ⏱️ Video Walkthrough Breakdown

| Segment | Feature Demonstrated | Description |
|---|---|---|
| **00:00** | **Serverless Login & Animated Background** | Apple frosted-glass authentication card with dynamic aurora glow, floating serverless pipeline particles, and one-click demo profiles. |
| **00:03** | **Apple-Inspired Dashboard** | Real-time storage optimization cards, raw vs compressed MB comparison bar chart, and input format distribution donut chart. |
| **00:06** | **Presigned S3 Image Upload** | Drag-and-drop multi-file staging with format validation, 25MB safety checks, real-time upload progress, and cancellation capability. |
| **00:09** | **Optimized Media Gallery** | Responsive multi-column grid with status filtering (`All`, `Completed`, `Processing`, `Failed`), instant search, and sorting. |
| **00:12** | **Multi-Resolution Modal** | Interactive version switcher (Original vs Large 1200px vs Medium 500px vs Thumbnail 150px) with side-by-side specs and download buttons. |
| **00:15** | **Architecture & Safeguards** | Visual architectural map detailing the S3 event notification flow and the multi-tier recursive Lambda loop prevention guarantee. |

---

## 📸 Interface Screenshots

<p align="center">
  <strong>Serverless Authentication with Animated Dynamic Background</strong><br>
  <img src="docs/login.png" width="850" style="border-radius: 14px; margin-bottom: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.12);" />
</p>

<div align="center">

| Apple Dashboard & Analytics | Drag-and-Drop Image Uploader |
|:---:|:---:|
| <img src="docs/dashboard.png" width="480" /> | <img src="docs/upload.png" width="480" /> |

| Optimized Media Gallery | Multi-Resolution Comparison Viewer |
|:---:|:---:|
| <img src="docs/gallery.png" width="480" /> | <img src="docs/detail.png" width="480" /> |

</div>

<p align="center">
  <strong>System Architecture & Cloud Safeguards Modal</strong><br>
  <img src="docs/architecture.png" width="850" style="border-radius: 12px; margin-top: 8px;" />
</p>

---

## 1. System Architecture & Event-Driven Flow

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
+----------------------------------------+   Uploads WebP variants back to S3:
                                             - /processed/thumbnails/{id}.webp
                                             - /processed/medium/{id}.webp
                                             - /processed/large/{id}.webp
```

---

## 2. Preventing Infinite Lambda Invocation Loops

When an AWS Lambda function writes processed images back into the same S3 bucket, it can trigger an infinite recursive invocation loop unless strictly prevented.

**Three-Layer Safeguard Implemented:**
1. **S3 Notification Prefix Filter**: The bucket event notification is configured **exclusively** on the `originals/` prefix in [template.yaml](file:///Users/madhukadkol/Desktop/INSTA/infrastructure/template.yaml):
   ```yaml
   Filter:
     S3Key:
       Rules:
         - Name: prefix
           Value: originals/
   ```
2. **In-Code Guard in Lambda Handler**: In [lambda_function.py](file:///Users/madhukadkol/Desktop/INSTA/backend/lambda_processor/lambda_function.py):
   ```python
   if not key.startswith("originals/"):
       logger.warning("Skipping key '%s': Object is not inside 'originals/' folder. Recursive trigger prevented.", key)
       return
   ```
3. **Isolated Output Directories**: Resized images are written exclusively to:
   - `processed/thumbnails/`
   - `processed/medium/`
   - `processed/large/`

---

## 3. Image Optimization Specifications

When a new original image is uploaded to `originals/`:
1. S3 automatically triggers the AWS Lambda processor.
2. Lambda downloads the image and normalizes orientation using EXIF transposition (`ImageOps.exif_transpose`).
3. Generates 3 optimized versions:
   - **Thumbnail**: 150 × 150 px (aspect ratio preserved, quality 80)
   - **Medium**: maximum 500 × 500 px (aspect ratio preserved, quality 82)
   - **Large**: maximum 1200 × 1200 px (aspect ratio preserved, quality 85)
4. Converts all variants to high-efficiency **WebP** (`method=6`).
5. Uploads variants to S3 with `ContentType='image/webp'` and immutable cache headers (`public, max-age=31536000, immutable`).
6. Updates DynamoDB with dimensions, sizes, compression percentage, and execution latency.

---

## 4. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/upload-url` | Validates file format/size and generates a 15-minute presigned S3 PUT URL. |
| `GET` | `/images` | Lists images with status filtering, search, sorting, and aggregate dashboard metrics. |
| `GET` | `/images/{id}` | Retrieves image metadata and fresh signed download URLs for all variants. |
| `GET` | `/images/{id}/download?version=...` | Generates signed download URL with `Content-Disposition: attachment`. |
| `DELETE` | `/images/{id}` | Deletes raw original and all 3 processed WebP variants from S3, then deletes DynamoDB item. |

---

## 5. Security & Best Practices

- **Zero Hardcoded Secrets**: No AWS access keys or secret keys in frontend or backend code.
- **Direct S3 Upload**: Client uploads directly to S3 via SigV4 presigned URLs without proxying heavy binaries through server instances.
- **Bucket Restrictions**: S3 bucket has `BlockPublicAcls`, `BlockPublicPolicy`, and `RestrictPublicBuckets` enabled.
- **Input Validation**: Backend strictly validates MIME types (`image/jpeg`, `image/png`, `image/webp`) and enforces a 25MB file size limit.
- **IAM Least Privilege**: Lambda processor only has read access to `originals/` and write access to `processed/`.

---

## 6. Project Structure

```
├── frontend/                     # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx            # Apple navigation with dark mode & mode badge
│   │   │   ├── StatsCards.tsx        # Total images, storage used, space saved, versions
│   │   │   ├── LoginPage.tsx         # Apple frosted glass login card with demo profiles
│   │   │   ├── AnimatedBackground.tsx# Canvas aurora particle & serverless floating tags
│   │   │   ├── ChartsSection.tsx     # Recharts storage optimization & format distribution
│   │   │   ├── ImageUploader.tsx     # Drag-and-drop multi-file uploader with progress
│   │   │   ├── ImageGallery.tsx      # Responsive grid, filters, search, sorting
│   │   │   ├── ImageDetailModal.tsx  # Multi-version comparator & download buttons
│   │   │   ├── AwsConfigModal.tsx    # Live AWS / Simulator mode switcher
│   │   │   └── ArchitectureModal.tsx # Interactive system architecture modal
│   │   ├── services/
│   │   │   ├── auth.ts               # Serverless authentication & Cognito mock
│   │   │   ├── api.ts                # Direct S3 presigned upload & API Gateway client
│   │   │   └── imageSimulator.ts     # Realistic client-side event-driven image pipeline
│   │   ├── utils/
│   │   │   └── formatters.ts         # Byte, percentage, date formatters
│   │   ├── types/                    # TypeScript interfaces
│   │   ├── App.tsx                   # Main state & view coordinator
│   │   └── index.css                 # Apple typography & design tokens
├── backend/
│   ├── lambda_processor/
│   │   ├── lambda_function.py        # Python 3.12 S3 Event Processor (Pillow & WebP)
│   │   └── requirements.txt          # Pillow, boto3
│   └── api_lambdas/
│       ├── handler.py                # API Gateway REST Handler
│       └── requirements.txt          # boto3
├── infrastructure/
│   ├── template.yaml                 # AWS SAM infrastructure definition
│   ├── deploy.sh                     # Automated deployment shell script
│   ├── cdk/
│   │   └── image_processing_stack.py # AWS CDK Python infrastructure definition
│   └── README.md                     # Infrastructure guide & deployment instructions
├── docs/
│   ├── demo-walkthrough.gif          # 🎬 Output demonstration walkthrough video/GIF
│   ├── video-player.html             # Standalone HTML5 player for the demo
│   ├── login.png                     # Login page with animated background screenshot
│   ├── dashboard.png                 # Dashboard screenshot
│   ├── upload.png                    # Image uploader screenshot
│   ├── gallery.png                   # Image gallery screenshot
│   ├── detail.png                    # Multi-resolution modal screenshot
│   └── architecture.png              # Architecture modal screenshot
└── tests/
    └── test_serverless_pipeline.py   # Unit & integration test suite (5 passing tests)
```

---

## 7. Running Locally

### Prerequisites
- Node.js 18+ (tested on Node v22)
- Python 3.9+ with `boto3` and `Pillow`

### 1. Start Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the Apple-inspired dashboard.

The application starts in **Interactive Simulator Mode**, allowing immediate testing of:
- Multi-file drag and drop
- S3 presigned URL generation simulation
- WebP generation for Thumbnail (150px), Medium (500px), and Large (1200px)
- Compression analytics & byte calculation
- Multi-version downloads

### 2. Run Automated Verification Tests
```bash
python3 tests/test_serverless_pipeline.py
```
**Test Results:**
```
Ran 5 tests in 2.706s
OK
```

### 3. Production Build
```bash
cd frontend
npm run build
```

---

## 8. Deploying to AWS (AWS SAM)

```bash
# 1. Configure AWS CLI credentials
aws configure

# 2. Build the application with container (compiles Pillow C-extensions for Amazon Linux)
cd infrastructure
sam build --use-container

# 3. Deploy guided stack
sam deploy --guided
```

Once deployed, copy the `ApiEndpoint` output into `frontend/.env.production`:
```env
VITE_API_BASE_URL=https://<api-id>.execute-api.<region>.amazonaws.com
```

---

## 9. License

This project is licensed under the MIT License.
