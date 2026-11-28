import { DashboardStats, ImageItem, ImageVariant } from '../types';

const STORAGE_KEY = 'cloudoptix_simulated_images_v1';

// Seed sample images with real public high-res photos
const INITIAL_SEEDS: ImageItem[] = [
  {
    id: 'img-101-nature-mountains',
    filename: 'alpine-summit-peaks.jpg',
    originalKey: 'originals/img-101-nature-mountains/alpine-summit-peaks.jpg',
    contentType: 'image/jpeg',
    originalSize: 4892400, // ~4.9 MB
    originalWidth: 3840,
    originalHeight: 2160,
    originalFormat: 'JPEG',
    originalUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85',
    status: 'COMPLETED',
    savingsBytes: 3913920,
    savingsPercent: '80.0',
    processingTimeMs: 420,
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 4 + 420).toISOString(),
    versions: {
      thumbnail: {
        key: 'processed/thumbnails/img-101-nature-mountains.webp',
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=150&h=150&q=80',
        width: 150,
        height: 84,
        size: 9840,
        format: 'WEBP',
      },
      medium: {
        key: 'processed/medium/img-101-nature-mountains.webp',
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=500&q=82',
        width: 500,
        height: 281,
        size: 64200,
        format: 'WEBP',
      },
      large: {
        key: 'processed/large/img-101-nature-mountains.webp',
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
        width: 1200,
        height: 675,
        size: 978480,
        format: 'WEBP',
      },
    },
  },
  {
    id: 'img-102-architecture-minimal',
    filename: 'brutalist-concrete-facade.png',
    originalKey: 'originals/img-102-architecture-minimal/brutalist-concrete-facade.png',
    contentType: 'image/png',
    originalSize: 7654120, // ~7.6 MB
    originalWidth: 2800,
    originalHeight: 3500,
    originalFormat: 'PNG',
    originalUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=2000&q=85',
    status: 'COMPLETED',
    savingsBytes: 6352920,
    savingsPercent: '83.0',
    processingTimeMs: 510,
    createdAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 12 + 510).toISOString(),
    versions: {
      thumbnail: {
        key: 'processed/thumbnails/img-102-architecture-minimal.webp',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=150&h=150&q=80',
        width: 120,
        height: 150,
        size: 8900,
        format: 'WEBP',
      },
      medium: {
        key: 'processed/medium/img-102-architecture-minimal.webp',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=500&q=82',
        width: 400,
        height: 500,
        size: 82400,
        format: 'WEBP',
      },
      large: {
        key: 'processed/large/img-102-architecture-minimal.webp',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
        width: 960,
        height: 1200,
        size: 1301200,
        format: 'WEBP',
      },
    },
  },
  {
    id: 'img-103-workspace-setup',
    filename: 'studio-desk-creative.jpg',
    originalKey: 'originals/img-103-workspace-setup/studio-desk-creative.jpg',
    contentType: 'image/jpeg',
    originalSize: 3120000, // ~3.1 MB
    originalWidth: 2560,
    originalHeight: 1440,
    originalFormat: 'JPEG',
    originalUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=2000&q=85',
    status: 'COMPLETED',
    savingsBytes: 2433600,
    savingsPercent: '78.0',
    processingTimeMs: 380,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 24 + 380).toISOString(),
    versions: {
      thumbnail: {
        key: 'processed/thumbnails/img-103-workspace-setup.webp',
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=150&h=150&q=80',
        width: 150,
        height: 84,
        size: 7800,
        format: 'WEBP',
      },
      medium: {
        key: 'processed/medium/img-103-workspace-setup.webp',
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=82',
        width: 500,
        height: 281,
        size: 58900,
        format: 'WEBP',
      },
      large: {
        key: 'processed/large/img-103-workspace-setup.webp',
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
        width: 1200,
        height: 675,
        size: 686400,
        format: 'WEBP',
      },
    },
  },
  {
    id: 'img-104-urban-aerial',
    filename: 'metropolis-nightfall-lights.webp',
    originalKey: 'originals/img-104-urban-aerial/metropolis-nightfall-lights.webp',
    contentType: 'image/webp',
    originalSize: 5410000,
    originalWidth: 3200,
    originalHeight: 2000,
    originalFormat: 'WEBP',
    originalUrl: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=2000&q=85',
    status: 'COMPLETED',
    savingsBytes: 4219800,
    savingsPercent: '78.0',
    processingTimeMs: 460,
    createdAt: new Date(Date.now() - 3600 * 1000 * 36).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000 * 36 + 460).toISOString(),
    versions: {
      thumbnail: {
        key: 'processed/thumbnails/img-104-urban-aerial.webp',
        url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=150&h=150&q=80',
        width: 150,
        height: 94,
        size: 11200,
        format: 'WEBP',
      },
      medium: {
        key: 'processed/medium/img-104-urban-aerial.webp',
        url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=500&q=82',
        width: 500,
        height: 312,
        size: 79200,
        format: 'WEBP',
      },
      large: {
        key: 'processed/large/img-104-urban-aerial.webp',
        url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=1200&q=85',
        width: 1200,
        height: 750,
        size: 1190200,
        format: 'WEBP',
      },
    },
  },
];

class ImageSimulatorService {
  private images: ImageItem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.images = JSON.parse(stored);
      } else {
        this.images = [...INITIAL_SEEDS];
        this.saveToStorage();
      }
    } catch {
      this.images = [...INITIAL_SEEDS];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.images));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }

  public getImages(status?: string, search?: string, sortBy: string = 'newest'): { images: ImageItem[]; stats: DashboardStats } {
    let list = [...this.images];

    if (status && status !== 'ALL') {
      list = list.filter((img) => img.status === status);
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((img) => img.filename.toLowerCase().includes(q) || img.id.toLowerCase().includes(q));
    }

    if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === 'size') {
      list.sort((a, b) => b.originalSize - a.originalSize);
    } else if (sortBy === 'savings') {
      list.sort((a, b) => Number(b.savingsPercent || 0) - Number(a.savingsPercent || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const stats = this.computeStats(this.images);
    return { images: list, stats };
  }

  public getImage(id: string): ImageItem | undefined {
    return this.images.find((img) => img.id === id);
  }

  public deleteImage(id: string): boolean {
    const prevLen = this.images.length;
    this.images = this.images.filter((img) => img.id !== id);
    if (this.images.length !== prevLen) {
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public resetToSamples(): void {
    this.images = [...INITIAL_SEEDS];
    this.saveToStorage();
  }

  private computeStats(items: ImageItem[]): DashboardStats {
    const totalImages = items.length;
    const completed = items.filter((i) => i.status === 'COMPLETED').length;
    const failed = items.filter((i) => i.status === 'FAILED').length;
    const pending = items.filter((i) => i.status === 'PENDING' || i.status === 'PROCESSING').length;

    const totalOriginalBytes = items.reduce((acc, curr) => acc + curr.originalSize, 0);
    const totalSavedBytes = items
      .filter((i) => i.status === 'COMPLETED')
      .reduce((acc, curr) => acc + (curr.savingsBytes || 0), 0);

    const totalOptimizedBytes = items
      .filter((i) => i.status === 'COMPLETED')
      .reduce((acc, curr) => acc + (curr.versions?.large?.size || curr.originalSize), 0);

    const overallSavingsPercent =
      totalOriginalBytes > 0 ? parseFloat(((totalSavedBytes / totalOriginalBytes) * 100).toFixed(1)) : 0;

    const formatCounts: Record<string, number> = {};
    for (const item of items) {
      const fmt = item.originalFormat || (item.contentType ? item.contentType.split('/')[1].toUpperCase() : 'JPEG');
      formatCounts[fmt] = (formatCounts[fmt] || 0) + 1;
    }

    const formatDistribution = Object.entries(formatCounts).map(([format, count]) => ({
      format,
      count,
    }));

    return {
      totalImages,
      completed,
      failed,
      pending,
      totalOriginalBytes,
      totalSavedBytes,
      totalOptimizedBytes,
      overallSavingsPercent,
      formatDistribution,
    };
  }

  /**
   * Client-side processing pipeline mirroring AWS Lambda + Pillow behaviour:
   * 1. Extracts dimensions
   * 2. Generates Thumbnail (150x150), Medium (max 500x500), Large (max 1200x1200)
   * 3. Encodes to WebP format
   * 4. Updates simulated DynamoDB metadata
   */
  public async processUpload(
    file: File,
    onProgress?: (progress: number, step: string) => void
  ): Promise<ImageItem> {
    const imageId = `img-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const originalUrl = URL.createObjectURL(file);
    const startTime = performance.now();

    onProgress?.(15, 'Generating presigned URL...');
    await new Promise((r) => setTimeout(r, 200));

    // Initial PENDING state in simulated DynamoDB
    const initialItem: ImageItem = {
      id: imageId,
      filename: file.name,
      originalKey: `originals/${imageId}/${file.name}`,
      contentType: file.type || 'image/jpeg',
      originalSize: file.size,
      originalUrl,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.images.unshift(initialItem);
    this.saveToStorage();

    onProgress?.(40, 'Direct S3 upload via presigned URL...');
    await new Promise((r) => setTimeout(r, 350));

    // Status changes to PROCESSING (S3 Event triggers Lambda)
    initialItem.status = 'PROCESSING';
    this.saveToStorage();
    onProgress?.(60, 'S3 Event triggered Lambda with Pillow...');

    try {
      // Load image into DOM Image to measure and draw onto Canvas
      const img = await this.loadImageElement(originalUrl);
      const originalWidth = img.naturalWidth || img.width;
      const originalHeight = img.naturalHeight || img.height;
      const originalFormat = this.detectFormat(file.name, file.type);

      onProgress?.(75, 'Generating WebP Thumbnail, Medium, Large sizes...');

      // Generate sizes in parallel
      const [thumbVariant, mediumVariant, largeVariant] = await Promise.all([
        this.generateVariant(img, 150, 150, 0.8, `processed/thumbnails/${imageId}.webp`),
        this.generateVariant(img, 500, 500, 0.82, `processed/medium/${imageId}.webp`),
        this.generateVariant(img, 1200, 1200, 0.85, `processed/large/${imageId}.webp`),
      ]);

      const durationMs = Math.round(performance.now() - startTime);

      // Large is our target optimized benchmark
      const largeSize = largeVariant.size;
      const savingsBytes = Math.max(0, file.size - largeSize);
      const savingsPercent = file.size > 0 ? ((savingsBytes / file.size) * 100).toFixed(1) : '0.0';

      const completedItem: ImageItem = {
        ...initialItem,
        originalWidth,
        originalHeight,
        originalFormat,
        status: 'COMPLETED',
        processingTimeMs: durationMs,
        savingsBytes,
        savingsPercent,
        versions: {
          thumbnail: thumbVariant,
          medium: mediumVariant,
          large: largeVariant,
        },
        updatedAt: new Date().toISOString(),
      };

      // Replace in image array
      const idx = this.images.findIndex((i) => i.id === imageId);
      if (idx !== -1) {
        this.images[idx] = completedItem;
      }
      this.saveToStorage();

      onProgress?.(100, 'Optimization complete!');
      return completedItem;
    } catch (err: any) {
      console.error('Processing failed:', err);
      const failedItem: ImageItem = {
        ...initialItem,
        status: 'FAILED',
        errorMessage: err.message || 'Image processing failed in Lambda simulator.',
        updatedAt: new Date().toISOString(),
      };
      const idx = this.images.findIndex((i) => i.id === imageId);
      if (idx !== -1) {
        this.images[idx] = failedItem;
      }
      this.saveToStorage();
      throw err;
    }
  }

  private loadImageElement(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(new Error('Failed to load image buffer for resizing: ' + e));
      img.src = src;
    });
  }

  private detectFormat(filename: string, mimeType: string): string {
    if (mimeType.includes('png') || filename.toLowerCase().endsWith('.png')) return 'PNG';
    if (mimeType.includes('webp') || filename.toLowerCase().endsWith('.webp')) return 'WEBP';
    return 'JPEG';
  }

  private generateVariant(
    img: HTMLImageElement,
    maxWidth: number,
    maxHeight: number,
    quality: number,
    key: string
  ): Promise<ImageVariant> {
    return new Promise((resolve) => {
      let { naturalWidth: width, naturalHeight: height } = img;
      if (!width || !height) {
        width = 800;
        height = 600;
      }

      // Preserve aspect ratio
      const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
      const targetWidth = Math.max(1, Math.round(width * ratio));
      const targetHeight = Math.max(1, Math.round(height * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      }

      // Convert to WebP blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve({
              key,
              url: img.src,
              width: targetWidth,
              height: targetHeight,
              size: Math.round((targetWidth * targetHeight) / 4),
              format: 'WEBP',
            });
            return;
          }
          const blobUrl = URL.createObjectURL(blob);
          resolve({
            key,
            url: blobUrl,
            width: targetWidth,
            height: targetHeight,
            size: blob.size,
            format: 'WEBP',
          });
        },
        'image/webp',
        quality
      );
    });
  }
}

export const simulator = new ImageSimulatorService();
