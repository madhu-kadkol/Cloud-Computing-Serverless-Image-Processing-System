import React, { useState, useRef, useCallback } from 'react';
import {
  UploadCloud,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { UploadQueueItem, ImageItem } from '../types';
import { formatBytes } from '../utils/formatters';
import { uploadImage } from '../services/api';

interface ImageUploaderProps {
  onUploadSuccess: (item: ImageItem) => void;
  onGoToGallery: () => void;
}

const ALLOWED_EXTENSIONS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onUploadSuccess,
  onGoToGallery,
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState<boolean>(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate single file
  const validateFile = (file: File): string | null => {
    if (!ALLOWED_EXTENSIONS.includes(file.type.toLowerCase())) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext || '')) {
        return `Unsupported format '${file.type || ext}'. Allowed: JPEG, PNG, WebP.`;
      }
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `File exceeds maximum limit of 25 MB (${formatBytes(file.size)}).`;
    }
    return null;
  };

  // Add files to staging queue
  const handleFiles = (files: FileList | File[]) => {
    setGeneralError(null);
    const newItems: UploadQueueItem[] = [];

    Array.from(files).forEach((file) => {
      const error = validateFile(file);
      const previewUrl = URL.createObjectURL(file);

      newItems.push({
        id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        file,
        previewUrl,
        progress: 0,
        status: error ? 'error' : 'queued',
        errorMessage: error || undefined,
      });
    });

    setQueue((prev) => [...prev, ...newItems]);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.cancelController) {
        target.cancelController.abort();
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearQueue = () => {
    queue.forEach((item) => {
      if (item.cancelController) item.cancelController.abort();
    });
    setQueue([]);
  };

  // Upload single item
  const uploadSingleItem = async (item: UploadQueueItem) => {
    const controller = new AbortController();

    setQueue((prev) =>
      prev.map((q) =>
        q.id === item.id
          ? { ...q, status: 'uploading', progress: 5, cancelController: controller }
          : q
      )
    );

    try {
      const result = await uploadImage(
        item.file,
        (progress, step) => {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    progress,
                    errorMessage: step,
                    status: progress === 100 ? 'completed' : 'processing',
                  }
                : q
            )
          );
        },
        controller.signal
      );

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: 'completed',
                progress: 100,
                imageId: result.id,
                errorMessage: 'Completed',
              }
            : q
        )
      );

      onUploadSuccess(result);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'cancelled', errorMessage: 'Upload cancelled by user' }
              : q
          )
        );
      } else {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', errorMessage: err.message || 'Upload failed' }
              : q
          )
        );
      }
    }
  };

  // Start processing all queued items
  const startUploadAll = async () => {
    setIsProcessingQueue(true);
    const pendingItems = queue.filter((i) => i.status === 'queued');

    for (const item of pendingItems) {
      await uploadSingleItem(item);
    }
    setIsProcessingQueue(false);
  };

  const queuedCount = queue.filter((i) => i.status === 'queued').length;
  const completedCount = queue.filter((i) => i.status === 'completed').length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Upload Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Upload & Optimize Images
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto">
          Direct browser-to-S3 ingestion via secure presigned URLs. Automatic event triggers generate
          responsive WebP variants in real time.
        </p>
      </div>

      {/* Drag & Drop Dropzone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
          dragActive
            ? 'border-apple-blue bg-blue-50/50 dark:bg-blue-950/20 scale-[1.01]'
            : 'border-neutral-300 dark:border-neutral-700 bg-white/60 dark:bg-apple-darkcard hover:border-apple-blue hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40'
        } shadow-apple`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/60 text-apple-blue flex items-center justify-center shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>

          <div>
            <p className="text-base font-semibold text-neutral-900 dark:text-white">
              Drag and drop your images here, or{' '}
              <span className="text-apple-blue hover:underline">browse files</span>
            </p>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
              Supports JPEG, JPG, PNG, and WebP (up to 25 MB per image)
            </p>
          </div>

          {/* Security badge */}
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Presigned S3 Upload • Zero AWS Secrets in Frontend</span>
          </div>
        </div>
      </div>

      {generalError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {/* Upload Queue Staging Section */}
      {queue.length > 0 && (
        <div className="bg-white dark:bg-apple-darkcard p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm sm:text-base text-neutral-900 dark:text-white">
                Upload Queue ({queue.length})
              </h3>
              <p className="text-xs text-neutral-500">
                {completedCount} completed, {queuedCount} ready to upload
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={clearQueue}
                disabled={isProcessingQueue}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors disabled:opacity-40"
              >
                Clear All
              </button>

              {queuedCount > 0 && (
                <button
                  onClick={startUploadAll}
                  disabled={isProcessingQueue}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-apple-blue hover:bg-apple-blue-hover text-white shadow-sm shadow-blue-500/20 transition-all disabled:opacity-50"
                >
                  {isProcessingQueue ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Optimizing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Upload & Process ({queuedCount})</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Queue items list */}
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {queue.map((item) => {
              return (
                <div key={item.id} className="py-3 flex items-center space-x-4">
                  {/* Thumbnail preview */}
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex-shrink-0">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info and Progress bar */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                        {item.file.name}
                      </p>
                      <span className="text-[11px] font-mono text-neutral-400">
                        {formatBytes(item.file.size)}
                      </span>
                    </div>

                    {/* Progress track */}
                    <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          item.status === 'completed'
                            ? 'bg-emerald-500'
                            : item.status === 'error'
                            ? 'bg-rose-500'
                            : 'bg-apple-blue'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span
                        className={`${
                          item.status === 'error'
                            ? 'text-rose-600 dark:text-rose-400'
                            : item.status === 'completed'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-neutral-500'
                        }`}
                      >
                        {item.errorMessage ||
                          (item.status === 'queued'
                            ? 'Ready'
                            : item.status === 'uploading'
                            ? 'Uploading...'
                            : item.status)}
                      </span>
                      {item.status === 'uploading' && (
                        <span className="font-mono text-apple-blue">{item.progress}%</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    {item.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    ) : item.status === 'error' ? (
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                    ) : item.status === 'uploading' ? (
                      <button
                        onClick={() => removeItem(item.id)}
                        title="Cancel Upload"
                        className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {completedCount > 0 && (
            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
              <button
                onClick={onGoToGallery}
                className="flex items-center space-x-1.5 text-xs font-semibold text-apple-blue hover:underline"
              >
                <span>View {completedCount} uploaded in Gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
