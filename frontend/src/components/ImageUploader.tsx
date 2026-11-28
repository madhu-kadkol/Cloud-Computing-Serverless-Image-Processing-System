import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  CloudUpload,
  X,
  CircleCheck,
  CircleAlert,
  RefreshCw,
  Trash2,
  ArrowRight,
  Sparkles,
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
        (progress) => {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id ? { ...q, progress: Math.min(progress, 90) } : q
            )
          );
        },
        controller.signal
      );

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: 'processing', progress: 95, imageId: result.id }
            : q
        )
      );

      await new Promise((resolve) => setTimeout(resolve, 600));

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: 'completed', progress: 100 }
            : q
        )
      );

      onUploadSuccess(result);
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message?.includes('aborted')) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: 'cancelled' } : q
          )
        );
      } else {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  errorMessage: err.message || 'Presigned upload failed.',
                }
              : q
          )
        );
      }
    }
  };

  const handleStartAll = async () => {
    const pendingItems = queue.filter(
      (item) => item.status === 'queued' || item.status === 'error'
    );
    if (pendingItems.length === 0) return;

    setIsProcessingQueue(true);
    for (const item of pendingItems) {
      await uploadSingleItem(item);
    }
    setIsProcessingQueue(false);
  };

  const completedCount = queue.filter((i) => i.status === 'completed').length;
  const hasPending = queue.some((i) => i.status === 'queued' || i.status === 'error');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Frosted Dropzone Area with Upload Icon Micro-Interaction */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`glass-panel rounded-2xl p-8 sm:p-12 text-center border-2 border-dashed transition-all duration-200 cursor-pointer relative overflow-hidden group ${
          dragActive
            ? 'border-[#2563EB] bg-blue-500/[0.08] shadow-glass-hover scale-[1.01]'
            : 'border-black/[0.12] dark:border-white/[0.12] hover:border-[#2563EB]/70 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-3.5 max-w-md mx-auto">
          {/* Upload Icon Container: Upward movement on hover, gentle bounce on drop */}
          <motion.div
            animate={dragActive ? { scale: [1, 1.15, 0.95, 1], y: -4 } : { y: 0 }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#2563EB]/15 to-[#60A5FA]/20 dark:from-blue-600/20 dark:to-indigo-500/20 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shadow-subtle border border-[#2563EB]/20"
          >
            <CloudUpload className="w-7 h-7" strokeWidth={1.75} />
          </motion.div>

          <div>
            <h3 className="font-display font-semibold text-sm sm:text-base text-[#171717] dark:text-white">
              Drag and drop master images here
            </h3>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1 font-sans">
              or <span className="text-[#2563EB] dark:text-blue-400 font-medium">browse files</span> from your local filesystem
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] text-[#737373] dark:text-[#A1A1AA] font-mono">
            <span className="px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06]">
              JPEG
            </span>
            <span className="px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06]">
              PNG
            </span>
            <span className="px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.06]">
              WebP
            </span>
            <span className="text-[10px] text-[#A1A1AA] font-sans">• Max 25 MB per asset</span>
          </div>
        </div>

        {/* Ambient subtle glow when drag active */}
        {dragActive && (
          <div className="absolute inset-0 bg-blue-500/10 pointer-events-none animate-pulse" />
        )}
      </div>

      {/* General Error Banner */}
      {generalError && (
        <div className="glass-panel p-3.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 flex items-center space-x-2 text-xs">
          <CircleAlert className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
          <span>{generalError}</span>
        </div>
      )}

      {/* Queue & Status Manager */}
      {queue.length > 0 && (
        <div className="glass-panel rounded-2xl overflow-hidden shadow-panel">
          
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="font-display font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
                Upload Queue
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.06] text-[#737373] dark:text-[#A1A1AA]">
                {completedCount} / {queue.length} processed
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {hasPending && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleStartAll}
                  disabled={isProcessingQueue}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm transition-colors flex items-center space-x-1.5 disabled:opacity-60"
                >
                  {isProcessingQueue ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Start Pipeline</span>
                    </>
                  )}
                </motion.button>
              )}

              {completedCount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onGoToGallery}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:bg-blue-500/10 transition-colors flex items-center space-x-1"
                >
                  <span>Open Gallery</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={clearQueue}
                className="p-1.5 rounded-xl text-[#737373] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Clear queue"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.75} />
              </motion.button>
            </div>
          </div>

          {/* Queue List */}
          <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04] max-h-80 overflow-y-auto">
            {queue.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
              >
                {/* Thumbnail Preview */}
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] flex-shrink-0">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-[#171717] dark:text-white truncate">
                      {item.file.name}
                    </p>
                    <div className="flex items-center space-x-2 text-[10px] text-[#737373] dark:text-[#A1A1AA] font-mono mt-0.5">
                      <span>{formatBytes(item.file.size)}</span>
                      <span>•</span>
                      <span>{item.file.type || 'image'}</span>
                      {item.errorMessage && (
                        <span className="text-red-600 dark:text-red-400 font-sans">
                          • {item.errorMessage}
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {(item.status === 'uploading' || item.status === 'processing') && (
                      <div className="w-full max-w-md h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] mt-2 overflow-hidden">
                        <div
                          className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Status & Action */}
                <div className="flex items-center space-x-3 flex-shrink-0">
                  {item.status === 'queued' && (
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => uploadSingleItem(item)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#2563EB] dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
                    >
                      Process
                    </motion.button>
                  )}

                  {item.status === 'uploading' && (
                    <div className="flex items-center space-x-1.5 text-xs text-[#2563EB] dark:text-blue-400">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                      <span className="font-mono text-[11px]">{item.progress}% S3</span>
                    </div>
                  )}

                  {item.status === 'processing' && (
                    <div className="flex items-center space-x-1.5 text-xs text-amber-600 dark:text-amber-400">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                      <span className="font-mono text-[11px]">Lambda Pillow</span>
                    </div>
                  )}

                  {item.status === 'completed' && (
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="flex items-center space-x-1 text-xs text-emerald-600 dark:text-emerald-400"
                    >
                      <CircleCheck className="w-4 h-4 text-emerald-500" strokeWidth={1.75} />
                      <span className="font-medium text-[11px]">WebP Ready</span>
                    </motion.div>
                  )}

                  {item.status === 'error' && (
                    <div className="flex items-center space-x-1 text-xs text-red-600 dark:text-red-400">
                      <CircleAlert className="w-4 h-4" strokeWidth={1.75} />
                      <span className="font-medium text-[11px]">Failed</span>
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.88 }}
                    onClick={() => removeItem(item.id)}
                    className="p-1 rounded-lg text-[#737373] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </motion.button>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
