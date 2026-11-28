import React, { useState } from 'react';
import {
  X,
  Download,
  Clock,
  Trash2,
} from 'lucide-react';
import { ImageItem } from '../types';
import { formatBytes, formatDate, getStatusBadge } from '../utils/formatters';
import { triggerDownload } from '../services/api';

interface ImageDetailModalProps {
  image: ImageItem | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

type VersionKey = 'large' | 'medium' | 'thumbnail' | 'original';

export const ImageDetailModal: React.FC<ImageDetailModalProps> = ({
  image,
  onClose,
  onDelete,
}) => {
  if (!image) return null;

  const [activeVersion, setActiveVersion] = useState<VersionKey>('large');

  const versions = image.versions || {};
  const currentVariant = activeVersion === 'original' ? null : versions[activeVersion];

  const currentPreviewUrl =
    activeVersion === 'original'
      ? image.originalUrl
      : currentVariant?.url || image.originalUrl;

  const badge = getStatusBadge(image.status);

  const getDownloadUrlAndName = (vKey: VersionKey) => {
    const baseName = image.filename.replace(/\.[^/.]+$/, '');
    if (vKey === 'original') {
      return {
        url: image.originalUrl || '',
        name: image.filename,
      };
    }
    const variant = versions[vKey];
    return {
      url: variant?.url || image.originalUrl || '',
      name: `${baseName}-${vKey}.webp`,
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="bg-white dark:bg-[#121214] w-full max-w-4xl max-h-[90vh] rounded-xl border border-[#E5E7EB] dark:border-[#27272A] shadow-overlay flex flex-col overflow-hidden animate-in zoom-in-95 duration-100">
        
        {/* Header */}
        <div className="px-5 py-3 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
          <div className="flex items-center space-x-2.5 min-w-0">
            <span
              className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
            >
              <span className={`w-1 h-1 rounded-full ${badge.dot}`} />
              <span>{badge.label}</span>
            </span>
            <h3 className="font-semibold text-xs text-[#171717] dark:text-white truncate">
              {image.filename}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-[#737373] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] dark:divide-[#27272A]">
          
          {/* Left: Preview & Version Switcher */}
          <div className="md:col-span-7 p-5 flex flex-col justify-between space-y-3">
            
            {/* Version Switcher Tabs */}
            <div className="flex items-center space-x-1 border-b border-[#E5E7EB] dark:border-[#27272A] pb-2 text-xs">
              {(['large', 'medium', 'thumbnail', 'original'] as VersionKey[]).map((vKey) => {
                const isCurrent = activeVersion === vKey;
                const label =
                  vKey === 'large'
                    ? 'Large (1200px)'
                    : vKey === 'medium'
                    ? 'Medium (500px)'
                    : vKey === 'thumbnail'
                    ? 'Thumb (150px)'
                    : 'Original master';

                return (
                  <button
                    key={vKey}
                    onClick={() => setActiveVersion(vKey)}
                    className={`px-2.5 py-1 rounded font-medium text-xs transition-colors ${
                      isCurrent
                        ? 'bg-neutral-100 dark:bg-[#202024] text-[#171717] dark:text-white'
                        : 'text-[#737373] hover:text-[#171717] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Preview Box */}
            <div className="relative aspect-[16/10] w-full rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#18181B] overflow-hidden flex items-center justify-center">
              {currentPreviewUrl ? (
                <img
                  src={currentPreviewUrl}
                  alt={image.filename}
                  className="max-w-full max-h-full object-contain p-2"
                />
              ) : (
                <span className="text-xs text-[#737373]">Processing variant...</span>
              )}

              <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                {activeVersion.toUpperCase()} •{' '}
                {activeVersion === 'original'
                  ? `${image.originalWidth || '?'}×${image.originalHeight || '?'}`
                  : `${currentVariant?.width || '?'}×${currentVariant?.height || '?'}`}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#737373] pt-1">
              <span>Format: {activeVersion === 'original' ? image.originalFormat || 'JPEG' : 'WEBP'}</span>
              <button
                onClick={() => {
                  const target = getDownloadUrlAndName(activeVersion);
                  if (target.url) triggerDownload(target.url, target.name);
                }}
                className="inline-flex items-center space-x-1 font-medium text-[#2563EB] hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {activeVersion}</span>
              </button>
            </div>
          </div>

          {/* Right: Technical Specifications */}
          <div className="md:col-span-5 p-5 flex flex-col justify-between space-y-5 text-xs">
            
            <div className="space-y-4">
              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#737373] mb-2">
                  Transformation Summary
                </h4>
                <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#161619] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373]">Optimization</span>
                    <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
                      -{image.savingsPercent || '0'}% reduction
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373]">Raw payload</span>
                    <span className="font-mono text-[#171717] dark:text-white">
                      {formatBytes(image.originalSize)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373]">Optimized size</span>
                    <span className="font-mono text-[#2563EB]">
                      {formatBytes(versions.large?.size || image.originalSize)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373]">Net bandwidth saved</span>
                    <span className="font-mono text-[#171717] dark:text-white">
                      {formatBytes(image.savingsBytes || 0)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#737373] mb-2">
                  Asset Specifications
                </h4>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] border border-[#E5E7EB] dark:border-[#27272A] rounded">
                  <div className="py-1.5 px-3 flex items-center justify-between">
                    <span className="text-[#737373]">Asset ID</span>
                    <span className="font-mono text-[11px] text-[#171717] dark:text-white truncate max-w-[150px]">
                      {image.id}
                    </span>
                  </div>
                  <div className="py-1.5 px-3 flex items-center justify-between">
                    <span className="text-[#737373]">Dimensions</span>
                    <span className="font-mono text-[11px] text-[#171717] dark:text-white">
                      {image.originalWidth && image.originalHeight
                        ? `${image.originalWidth}×${image.originalHeight} px`
                        : '—'}
                    </span>
                  </div>
                  <div className="py-1.5 px-3 flex items-center justify-between">
                    <span className="text-[#737373]">Processing latency</span>
                    <span className="font-mono text-[11px] text-[#171717] dark:text-white flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-[#2563EB]" />
                      <span>{image.processingTimeMs ? `${image.processingTimeMs} ms` : '—'}</span>
                    </span>
                  </div>
                  <div className="py-1.5 px-3 flex items-center justify-between">
                    <span className="text-[#737373]">Ingested</span>
                    <span className="text-[#171717] dark:text-white">
                      {formatDate(image.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#737373] mb-2">
                  All Variant Downloads
                </h4>
                <div className="space-y-1.5">
                  {(['large', 'medium', 'thumbnail', 'original'] as VersionKey[]).map((vk) => {
                    const dl = getDownloadUrlAndName(vk);
                    const varData = vk === 'original' ? null : versions[vk];
                    const label =
                      vk === 'large'
                        ? 'Large WebP (1200px)'
                        : vk === 'medium'
                        ? 'Medium WebP (500px)'
                        : vk === 'thumbnail'
                        ? 'Thumbnail WebP (150px)'
                        : 'Original Master';

                    const sizeStr = vk === 'original' ? formatBytes(image.originalSize) : varData ? formatBytes(varData.size) : '—';

                    return (
                      <div
                        key={vk}
                        className="flex items-center justify-between p-2 rounded border border-[#E5E7EB] dark:border-[#27272A] hover:bg-[#F8F9FA] dark:hover:bg-[#18181B] transition-colors"
                      >
                        <div>
                          <p className="font-medium text-[#171717] dark:text-white text-[11px]">{label}</p>
                          <p className="text-[10px] text-[#737373] font-mono">{sizeStr}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (dl.url) triggerDownload(dl.url, dl.name);
                          }}
                          className="p-1 rounded text-[#737373] hover:text-[#2563EB]"
                          title={`Download ${label}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
              <button
                onClick={() => {
                  if (confirm(`Delete "${image.filename}" from S3 and DynamoDB?`)) {
                    onDelete(image.id);
                    onClose();
                  }
                }}
                className="text-red-600 hover:text-red-700 text-xs font-medium flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded text-xs font-medium border border-[#E5E7EB] dark:border-[#27272A] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                Close
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
