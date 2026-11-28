import React, { useState, useRef, useCallback } from 'react';
import {
  UploadCloud,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  ArrowRight,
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
              ? { ...q, status: 'cancelled', errorMessage: 'Upload cancelled' }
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
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-[#171717] dark:text-white">
          Upload and Ingest
        </h2>
        <p className="text-xs text-[#737373] mt-0.5">
          Stream raw images directly to S3 via presigned URLs for automated Lambda transformation.
        </p>
      </div>

      {/* Clean Drag & Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border border-dashed rounded-lg p-8 sm:p-10 text-center cursor-pointer transition-colors ${
          dragActive
            ? 'border-[#2563EB] bg-blue-500/5'
            : 'border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] hover:border-[#2563EB] dark:hover:border-[#2563EB]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-2.5">
          <div className="h-9 w-9 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[#737373] dark:text-[#A1A1AA] flex items-center justify-center">
            <UploadCloud className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-medium text-[#171717] dark:text-white">
              <span className="text-[#2563EB] hover:underline">Choose files</span> or drag and drop here
            </p>
            <p className="text-[11px] text-[#737373] mt-1">
              JPEG, PNG, or WebP up to 25 MB each
            </p>
          </div>
        </div>
      </div>

      {generalError && (
        <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {/* Upload Queue Table */}
      {queue.length > 0 && (
        <div className="bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-lg shadow-subtle overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
            <div>
              <span className="font-medium text-xs text-[#171717] dark:text-white">
                Staged items ({queue.length})
              </span>
              <span className="text-[11px] text-[#737373] ml-2">
                {completedCount} completed, {queuedCount} ready
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={clearQueue}
                disabled={isProcessingQueue}
                className="px-2.5 py-1 rounded text-xs text-[#737373] hover:text-[#171717] dark:hover:text-white transition-colors disabled:opacity-40"
              >
                Clear
              </button>

              {queuedCount > 0 && (
                <button
                  onClick={startUploadAll}
                  disabled={isProcessingQueue}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors disabled:opacity-50"
                >
                  {isProcessingQueue ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Upload {queuedCount} item{queuedCount > 1 ? 's' : ''}</span>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            {queue.map((item) => (
              <div key={item.id} className="p-3 flex items-center space-x-3 text-xs">
                <div className="w-10 h-10 rounded border border-[#E5E7EB] dark:border-[#27272A] overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex-shrink-0">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-[#171717] dark:text-white truncate text-xs">
                      {item.file.name}
                    </p>
                    <span className="text-[11px] font-mono text-[#737373]">
                      {formatBytes(item.file.size)}
                    </span>
                  </div>

                  <div className="w-full h-1 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        item.status === 'completed'
                          ? 'bg-emerald-500'
                          : item.status === 'error'
                          ? 'bg-red-500'
                          : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-1 text-[11px]">
                    <span
                      className={`${
                        item.status === 'error'
                          ? 'text-red-600 dark:text-red-400'
                          : item.status === 'completed'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#737373]'
                      }`}
                    >
                      {item.errorMessage || (item.status === 'queued' ? 'Ready' : item.status)}
                    </span>
                    {item.status === 'uploading' && (
                      <span className="font-mono text-[#2563EB]">{item.progress}%</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center pl-2">
                  {item.status === 'completed' ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ) : item.status === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  ) : item.status === 'uploading' ? (
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 rounded text-[#737373] hover:text-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 rounded text-[#737373] hover:text-[#171717] dark:hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {completedCount > 0 && (
            <div className="p-3 border-t border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#161619] flex justify-end">
              <button
                onClick={onGoToGallery}
                className="inline-flex items-center space-x-1 text-xs font-medium text-[#2563EB] hover:underline"
              >
                <span>View gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
