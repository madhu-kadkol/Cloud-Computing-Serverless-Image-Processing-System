export type ProcessingStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface ImageVariant {
  key: string;
  url: string;
  width: number;
  height: number;
  size: number;
  format: 'WEBP';
}

export interface ImageItem {
  id: string;
  filename: string;
  originalKey: string;
  contentType: string;
  originalSize: number;
  originalWidth?: number;
  originalHeight?: number;
  originalFormat?: string;
  originalUrl?: string;
  status: ProcessingStatus;
  errorMessage?: string;
  versions?: {
    thumbnail?: ImageVariant;
    medium?: ImageVariant;
    large?: ImageVariant;
  };
  savingsBytes?: number;
  savingsPercent?: number | string;
  processingTimeMs?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalImages: number;
  completed: number;
  failed: number;
  pending: number;
  totalOriginalBytes: number;
  totalSavedBytes: number;
  totalOptimizedBytes: number;
  overallSavingsPercent: number;
  formatDistribution: Array<{
    format: string;
    count: number;
  }>;
}

export interface UploadQueueItem {
  id: string;
  file: File;
  previewUrl: string;
  progress: number;
  status: 'queued' | 'uploading' | 'processing' | 'completed' | 'error' | 'cancelled';
  errorMessage?: string;
  imageId?: string;
  cancelController?: AbortController;
}

export type ViewTab = 'dashboard' | 'gallery' | 'upload' | 'analytics';

export interface AwsConfig {
  mode: 'simulator' | 'live';
  apiEndpoint: string;
  s3BucketName: string;
  awsRegion: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'Cloud Architect' | 'DevOps Engineer' | 'Demo Guest';
  avatar?: string;
  token?: string;
}

