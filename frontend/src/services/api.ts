import { AwsConfig, DashboardStats, ImageItem } from '../types';
import { simulator } from './imageSimulator';

const AWS_CONFIG_KEY = 'cloudoptix_aws_config';

const DEFAULT_CONFIG: AwsConfig = {
  mode: 'simulator',
  apiEndpoint: import.meta.env.VITE_API_BASE_URL || '',
  s3BucketName: import.meta.env.VITE_S3_BUCKET || '',
  awsRegion: import.meta.env.VITE_AWS_REGION || 'us-east-1',
};

export function getAwsConfig(): AwsConfig {
  try {
    const raw = localStorage.getItem(AWS_CONFIG_KEY);
    if (raw) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Error reading AWS config:', e);
  }
  return DEFAULT_CONFIG;
}

export function saveAwsConfig(cfg: AwsConfig): void {
  try {
    localStorage.setItem(AWS_CONFIG_KEY, JSON.stringify(cfg));
  } catch (e) {
    console.error('Error saving AWS config:', e);
  }
}

export async function fetchImages(
  status?: string,
  search?: string,
  sort?: string
): Promise<{ images: ImageItem[]; stats: DashboardStats }> {
  const config = getAwsConfig();

  if (config.mode === 'live' && config.apiEndpoint) {
    try {
      const url = new URL(`${config.apiEndpoint.replace(/\/$/, '')}/images`);
      if (status && status !== 'ALL') url.searchParams.set('status', status);
      if (search) url.searchParams.set('search', search);
      if (sort) url.searchParams.set('sort', sort);

      const resp = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });

      if (!resp.ok) {
        throw new Error(`API responded with ${resp.status}: ${resp.statusText}`);
      }

      const data = await resp.json();
      return {
        images: data.images || [],
        stats: data.stats || {
          totalImages: 0,
          completed: 0,
          failed: 0,
          pending: 0,
          totalOriginalBytes: 0,
          totalSavedBytes: 0,
          totalOptimizedBytes: 0,
          overallSavingsPercent: 0,
          formatDistribution: [],
        },
      };
    } catch (err) {
      console.warn('Live API request failed, falling back to simulator:', err);
    }
  }

  // Simulator mode
  return simulator.getImages(status, search, sort);
}

export async function deleteImage(id: string): Promise<boolean> {
  const config = getAwsConfig();

  if (config.mode === 'live' && config.apiEndpoint) {
    try {
      const url = `${config.apiEndpoint.replace(/\/$/, '')}/images/${id}`;
      const resp = await fetch(url, { method: 'DELETE' });
      return resp.ok;
    } catch (err) {
      console.error('Failed to delete live image:', err);
      return false;
    }
  }

  return simulator.deleteImage(id);
}

/**
 * Uploads an image using direct S3 Presigned URL (Live Mode) or Client Pipeline (Simulator Mode)
 */
export async function uploadImage(
  file: File,
  onProgress: (progress: number, step: string) => void,
  cancelSignal?: AbortSignal
): Promise<ImageItem> {
  const config = getAwsConfig();

  // LIVE AWS MODE
  if (config.mode === 'live' && config.apiEndpoint) {
    onProgress(10, 'Requesting presigned upload URL from API Gateway...');

    // 1. Request presigned URL
    const presignedResp = await fetch(`${config.apiEndpoint.replace(/\/$/, '')}/upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || 'image/jpeg',
        fileSize: file.size,
      }),
      signal: cancelSignal,
    });

    if (!presignedResp.ok) {
      const errData = await presignedResp.json().catch(() => ({}));
      throw new Error(errData.error || `Upload URL request failed with ${presignedResp.status}`);
    }

    const { uploadUrl, imageId } = await presignedResp.json();

    // 2. Direct browser-to-S3 PUT using XMLHttpRequest to track progress
    onProgress(25, 'Directly streaming image to S3 originals/...');
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', file.type || 'image/jpeg');

      if (cancelSignal) {
        cancelSignal.addEventListener('abort', () => {
          xhr.abort();
          reject(new DOMException('Upload aborted by user', 'AbortError'));
        });
      }

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = 25 + Math.round((e.loaded / e.total) * 45); // 25% to 70%
          onProgress(percent, `Uploading to S3 (${Math.round((e.loaded / e.total) * 100)}%)...`);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`S3 direct upload failed with HTTP ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during direct S3 upload'));
      xhr.send(file);
    });

    // 3. Poll for Lambda processing completion
    onProgress(75, 'S3 triggered Lambda: processing thumbnail, medium & large WebP...');
    let attempts = 0;
    while (attempts < 20) {
      if (cancelSignal?.aborted) throw new DOMException('Aborted', 'AbortError');
      await new Promise((r) => setTimeout(r, 1200));
      attempts++;

      try {
        const detailResp = await fetch(`${config.apiEndpoint.replace(/\/$/, '')}/images/${imageId}`);
        if (detailResp.ok) {
          const detailItem: ImageItem = await detailResp.json();
          if (detailItem.status === 'COMPLETED') {
            onProgress(100, 'Processing completed successfully!');
            return detailItem;
          }
          if (detailItem.status === 'FAILED') {
            throw new Error(detailItem.errorMessage || 'AWS Lambda processing failed');
          }
        }
      } catch (pollErr: any) {
        if (pollErr.name === 'AbortError') throw pollErr;
      }
    }

    throw new Error('Image processing timed out waiting for Lambda event completion.');
  }

  // SIMULATOR MODE
  return simulator.processUpload(file, onProgress);
}

export function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
