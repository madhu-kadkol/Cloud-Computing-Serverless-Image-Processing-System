#!/usr/bin/env bash
set -e

# ==============================================================================
# CloudOptix Serverless Image Processing System - Deployment Automation
# ==============================================================================

echo "========================================================"
echo "  Deploying Serverless Image Processing Infrastructure  "
echo "========================================================"

# Check prerequisites
command -v aws >/dev/null 2>&1 || { echo >&2 "Error: AWS CLI is required but not installed. Aborting."; exit 1; }
command -v sam >/dev/null 2>&1 || { echo >&2 "Error: AWS SAM CLI is required but not installed. Aborting."; exit 1; }

ENV=${1:-prod}
REGION=${AWS_REGION:-$(aws configure get region || echo "us-east-1")}
STACK_NAME="cloudoptix-image-stack-${ENV}"

echo "Environment: ${ENV}"
echo "AWS Region:  ${REGION}"
echo "Stack Name:  ${STACK_NAME}"
echo "--------------------------------------------------------"

cd "$(dirname "$0")"

# Build SAM application
echo "Building AWS SAM application..."
sam build --use-container

# Deploy SAM application
echo "Deploying to AWS CloudFormation..."
sam deploy \
  --stack-name "${STACK_NAME}" \
  --resolve-s3 \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides Environment="${ENV}" AllowedOrigin="*" \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset

echo "--------------------------------------------------------"
echo "Retrieving Stack Outputs..."
API_ENDPOINT=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='ApiEndpoint'].OutputValue" \
  --output text)

BUCKET_NAME=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='ImageBucketName'].OutputValue" \
  --output text)

echo "Deployment Successful!"
echo "API Endpoint: ${API_ENDPOINT}"
echo "S3 Bucket:    ${BUCKET_NAME}"
echo ""
echo "To configure your React frontend, update .env.production with:"
echo "VITE_API_BASE_URL=${API_ENDPOINT}"
echo "========================================================"
