"""
AWS CDK Python Stack for Serverless Image Processing System
Provides an alternative Infrastructure as Code implementation.
"""

from aws_cdk import (
    Duration,
    RemovalPolicy,
    Stack,
    aws_apigatewayv2 as apigwv2,
    aws_apigatewayv2_integrations as apigwv2_integrations,
    aws_dynamodb as dynamodb,
    aws_iam as iam,
    aws_lambda as lambda_,
    aws_s3 as s3,
    aws_s3_notifications as s3n,
)
from constructs import Construct


class ServerlessImageProcessingStack(Stack):
    def __init__(self, scope: Construct, construct_id: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        # 1. S3 Storage Bucket
        bucket = s3.Bucket(
            self,
            "ImageStorageBucket",
            encryption=s3.BucketEncryption.S3_MANAGED,
            block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
            enforce_ssl=True,
            removal_policy=RemovalPolicy.RETAIN,
            cors=[
                s3.CorsRule(
                    allowed_methods=[
                        s3.HttpMethods.GET,
                        s3.HttpMethods.PUT,
                        s3.HttpMethods.POST,
                        s3.HttpMethods.DELETE,
                        s3.HttpMethods.HEAD,
                    ],
                    allowed_origins=["*"],
                    allowed_headers=["*"],
                    exposed_headers=["ETag", "Content-Disposition"],
                    max_age=3600,
                )
            ],
        )

        # 2. DynamoDB Metadata Table
        table = dynamodb.Table(
            self,
            "ImagesMetadataTable",
            partition_key=dynamodb.Attribute(name="id", type=dynamodb.AttributeType.STRING),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            point_in_time_recovery=True,
            removal_policy=RemovalPolicy.RETAIN,
        )

        table.add_global_secondary_index(
            index_name="StatusCreatedAtIndex",
            partition_key=dynamodb.Attribute(name="status", type=dynamodb.AttributeType.STRING),
            sort_key=dynamodb.Attribute(name="createdAt", type=dynamodb.AttributeType.STRING),
            projection_type=dynamodb.ProjectionType.ALL,
        )

        # 3. Image Processor Lambda Function
        processor_fn = lambda_.Function(
            self,
            "ImageProcessorFunction",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="lambda_function.lambda_handler",
            code=lambda_.Code.from_asset("../backend/lambda_processor"),
            memory_size=1024,
            timeout=Duration.seconds(60),
            architecture=lambda_.Architecture.ARM_64,
            environment={
                "IMAGE_BUCKET": bucket.bucket_name,
                "DYNAMODB_TABLE": table.table_name,
            },
        )

        # Grant processor permissions
        bucket.grant_read_write(processor_fn)
        table.grant_read_write_data(processor_fn)

        # S3 Notification Trigger ONLY for 'originals/' to prevent infinite loops
        bucket.add_event_notification(
            s3.EventType.OBJECT_CREATED,
            s3n.LambdaDestination(processor_fn),
            s3.NotificationKeyFilter(prefix="originals/"),
        )

        # 4. REST API Lambda Handler
        api_fn = lambda_.Function(
            self,
            "ImageApiFunction",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="handler.lambda_handler",
            code=lambda_.Code.from_asset("../backend/api_lambdas"),
            memory_size=512,
            timeout=Duration.seconds(30),
            architecture=lambda_.Architecture.ARM_64,
            environment={
                "IMAGE_BUCKET": bucket.bucket_name,
                "DYNAMODB_TABLE": table.table_name,
                "PRESIGNED_URL_EXPIRES_SEC": "900",
            },
        )

        bucket.grant_read_write(api_fn)
        table.grant_read_write_data(api_fn)

        # 5. HTTP API Gateway (v2)
        http_api = apigwv2.HttpApi(
            self,
            "ImageHttpApi",
            cors_preflight=apigwv2.CorsPreflightOptions(
                allow_origins=["*"],
                allow_methods=[
                    apigwv2.CorsHttpMethod.GET,
                    apigwv2.CorsHttpMethod.POST,
                    apigwv2.CorsHttpMethod.DELETE,
                    apigwv2.CorsHttpMethod.OPTIONS,
                ],
                allow_headers=["*"],
                max_age=Duration.hours(1),
            ),
        )

        integration = apigwv2_integrations.HttpLambdaIntegration(
            "ApiIntegration",
            handler=api_fn,
        )

        http_api.add_routes(
            path="/upload-url",
            methods=[apigwv2.HttpMethod.POST],
            integration=integration,
        )
        http_api.add_routes(
            path="/images",
            methods=[apigwv2.HttpMethod.GET],
            integration=integration,
        )
        http_api.add_routes(
            path="/images/{id}",
            methods=[apigwv2.HttpMethod.GET, apigwv2.HttpMethod.DELETE],
            integration=integration,
        )
        http_api.add_routes(
            path="/images/{id}/download",
            methods=[apigwv2.HttpMethod.GET],
            integration=integration,
        )
