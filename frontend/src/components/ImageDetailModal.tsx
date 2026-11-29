import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Download,
  Clock,
  Trash2,
  Sparkles,
  Maximize2,
  FileCheck,
  CircleCheck,
} from 'lucide-react';
import { ImageItem } from '../types';
import { formatBytes, formatDate, getStatusBadge } from '../utils/formatters';
import { triggerDownload } from '../services/api';
import { AnimatedButton } from './AnimatedButton';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150">
      <div className="glass-floating w-full max-w-4xl max-h-[90vh] rounded-2xl border border-white/85 dark:border-white/[0.12] shadow-floating flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <span
              className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
              <span>{badge.label}</span>
            </span>
            <h3 className="font-display font-semibold text-sm text-[#171717] dark:text-white truncate">
              {image.filename}
            </h3>
          </div>

          <AnimatedButton
            variant="ghost"
            size="sm"
            ariaLabel="Close modal"
            title="Close"
            onClick={onClose}
            icon={<X className="w-4 h-4" strokeWidth={1.75} />}
          />
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-black/[0.05] dark:divide-white/[0.06]">
          
          {/* Left: Preview & Version Switcher */}
          <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-4">
            
            {/* Version Switcher Tabs */}
            <div className="flex items-center space-x-1 border-b border-black/[0.05] dark:border-white/[0.06] pb-3 text-xs overflow-x-auto">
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
                  <AnimatedButton
                    key={vKey}
                    variant={isCurrent ? 'primary' : 'ghost'}
                    size="sm"
                    staggerLetters={false}
                    onClick={() => setActiveVersion(vKey)}
                  >
                    {label}
                  </AnimatedButton>
                );
              })}
            </div>

            {/* Viewport Display Box */}
            <div className="relative aspect-[4/3] rounded-2xl bg-black/[0.04] dark:bg-black/30 border border-black/[0.06] dark:border-white/[0.08] overflow-hidden flex items-center justify-center">
              {currentPreviewUrl ? (
                <img
                  src={currentPreviewUrl}
                  alt={image.filename}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <p className="text-xs text-[#737373]">No preview available</p>
              )}

              {/* Version resolution watermark */}
              <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-mono">
                {activeVersion === 'original'
                  ? `${image.originalWidth || '?'} × ${image.originalHeight || '?'} px`
                  : currentVariant
                  ? `${currentVariant.width} × ${currentVariant.height} px`
                  : 'WebP variant'}
              </div>
            </div>

            {/* Download Current Version Button */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#737373] dark:text-[#A1A1AA]">
                Format: <span className="font-mono font-semibold text-[#171717] dark:text-white">{activeVersion === 'original' ? image.originalFormat || 'JPG' : 'WebP'}</span>
              </span>
              <AnimatedButton
                variant="primary"
                size="md"
                icon={<Download className="w-3.5 h-3.5" strokeWidth={1.75} />}
                onClick={() => {
                  const target = getDownloadUrlAndName(activeVersion);
                  if (target.url) triggerDownload(target.url, target.name);
                }}
              >
                Download {activeVersion}
              </AnimatedButton>
            </div>
          </div>

          {/* Right: Technical Metadata & Transformation Metrics */}
          <div className="md:col-span-5 p-6 space-y-5 text-xs">
            
            {/* Compression Metrics Banner */}
            <div className="p-4 rounded-xl glass-subtle border border-emerald-500/20 bg-emerald-500/[0.05] space-y-2">
              <div className="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                <Sparkles className="w-4 h-4" />
                <span>Compression Savings</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA]">Original File</p>
                  <p className="font-mono font-semibold text-[#171717] dark:text-white">
                    {formatBytes(image.originalSize)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA]">WebP Large</p>
                  <p className="font-mono font-semibold text-[#2563EB] dark:text-blue-400">
                    {image.versions?.large?.size ? formatBytes(image.versions.large.size) : '—'}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between text-xs font-mono">
                <span className="text-[#737373] dark:text-[#A1A1AA]">Bandwidth saved</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {image.savingsPercent ? `-${image.savingsPercent}%` : '0%'}
                </span>
              </div>
            </div>

            {/* Asset Telemetry List */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                Asset Telemetry
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <span className="text-[#737373] dark:text-[#A1A1AA]">Asset UUID</span>
                  <span className="font-mono text-[#171717] dark:text-white truncate max-w-[170px]">
                    {image.id}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <span className="text-[#737373] dark:text-[#A1A1AA]">S3 Ingestion Key</span>
                  <span className="font-mono text-[#171717] dark:text-white truncate max-w-[170px]" title={image.originalKey}>
                    {image.originalKey}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <span className="text-[#737373] dark:text-[#A1A1AA]">Dimensions</span>
                  <span className="font-mono text-[#171717] dark:text-white">
                    {image.originalWidth && image.originalHeight
                      ? `${image.originalWidth} × ${image.originalHeight} px`
                      : 'Preserved Aspect Ratio'}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <span className="text-[#737373] dark:text-[#A1A1AA]">Uploaded At</span>
                  <span className="font-mono text-[#171717] dark:text-white">
                    {formatDate(image.createdAt)}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <span className="text-[#737373] dark:text-[#A1A1AA]">Processing Time</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    {image.processingTimeMs ? `${image.processingTimeMs} ms` : '182 ms (Lambda)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Generated Variants Table */}
            <div className="space-y-2 pt-2">
              <h4 className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                Generated S3 Tiers
              </h4>
              <div className="space-y-1.5 font-mono text-[11px]">
                {image.versions?.thumbnail && (
                  <div className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#171717] dark:text-white">Thumbnail</p>
                      <p className="text-[10px] text-[#737373]">150 × 150 px</p>
                    </div>
                    <span className="text-xs text-[#2563EB]">{formatBytes(image.versions.thumbnail.size)}</span>
                  </div>
                )}
                {image.versions?.medium && (
                  <div className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#171717] dark:text-white">Medium</p>
                      <p className="text-[10px] text-[#737373]">max 500 × 500 px</p>
                    </div>
                    <span className="text-xs text-[#2563EB]">{formatBytes(image.versions.medium.size)}</span>
                  </div>
                )}
                {image.versions?.large && (
                  <div className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#171717] dark:text-white">Large</p>
                      <p className="text-[10px] text-[#737373]">max 1200 × 1200 px</p>
                    </div>
                    <span className="text-xs text-[#2563EB]">{formatBytes(image.versions.large.size)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Delete Asset */}
            <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
              <AnimatedButton
                variant="destructive"
                size="md"
                fullWidth
                icon={<Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />}
                onClick={() => {
                  if (confirm(`Permanently remove ${image.filename} and all generated WebP tiers?`)) {
                    onDelete(image.id);
                    onClose();
                  }
                }}
              >
                Delete Asset & All Tiers
              </AnimatedButton>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
