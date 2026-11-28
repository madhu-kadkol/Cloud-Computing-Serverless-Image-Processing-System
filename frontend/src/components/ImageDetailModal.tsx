import React, { useState } from 'react';
import {
  X,
  Download,
  Sparkles,
  Clock,
  Layers,
} from 'lucide-react';
import { ImageItem } from '../types';
import { formatBytes, formatDate, getStatusBadge } from '../utils/formatters';
import { triggerDownload } from '../services/api';

interface ImageDetailModalProps {
  image: ImageItem | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

type VersionKey = 'original' | 'large' | 'medium' | 'thumbnail';

export const ImageDetailModal: React.FC<ImageDetailModalProps> = ({
  image,
  onClose,
  onDelete,
}) => {
  if (!image) return null;

  const [activeVersion, setActiveVersion] = useState<VersionKey>('large');

  const versions = image.versions || {};
  const currentVariant = activeVersion === 'original' ? null : versions[activeVersion];

  // Active preview URL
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-apple-darkcard w-full max-w-5xl max-h-[92vh] rounded-4xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span
              className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
              <span>{badge.label}</span>
            </span>
            <h3 className="font-semibold text-base text-neutral-900 dark:text-white truncate max-w-md">
              {image.filename}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-100 dark:divide-neutral-800">
          
          {/* Left Column: Image Viewer & Version Switcher */}
          <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
            
            {/* Version Switcher Tabs */}
            <div className="flex items-center justify-center">
              <div className="inline-flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 text-xs">
                {(['large', 'medium', 'thumbnail', 'original'] as VersionKey[]).map((vKey) => {
                  const isCurrent = activeVersion === vKey;
                  const label =
                    vKey === 'large'
                      ? 'Large (1200px)'
                      : vKey === 'medium'
                      ? 'Medium (500px)'
                      : vKey === 'thumbnail'
                      ? 'Thumb (150px)'
                      : 'Original';

                  return (
                    <button
                      key={vKey}
                      onClick={() => setActiveVersion(vKey)}
                      className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                        isCurrent
                          ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                          : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Preview Container */}
            <div className="relative aspect-[4/3] w-full rounded-3xl bg-neutral-100 dark:bg-neutral-900/60 overflow-hidden flex items-center justify-center border border-neutral-200/60 dark:border-neutral-800">
              {currentPreviewUrl ? (
                <img
                  src={currentPreviewUrl}
                  alt={image.filename}
                  className="max-w-full max-h-full object-contain p-2"
                />
              ) : (
                <div className="text-center p-8 text-neutral-400">
                  <Layers className="w-10 h-10 mx-auto mb-2 animate-pulse" />
                  <p className="text-xs">Processing variant...</p>
                </div>
              )}

              {/* Version watermark badge */}
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-white text-[11px] font-mono">
                {activeVersion.toUpperCase()} •{' '}
                {activeVersion === 'original'
                  ? `${image.originalWidth || '?'}×${image.originalHeight || '?'}`
                  : `${currentVariant?.width || '?'}×${currentVariant?.height || '?'}`}
              </div>
            </div>

            {/* Quick action for current version */}
            <div className="flex items-center justify-between text-xs text-neutral-500 pt-2">
              <span>Format: {activeVersion === 'original' ? image.originalFormat || 'JPEG' : 'WEBP'}</span>
              <button
                onClick={() => {
                  const target = getDownloadUrlAndName(activeVersion);
                  if (target.url) triggerDownload(target.url, target.name);
                }}
                className="flex items-center space-x-1.5 font-semibold text-apple-blue hover:underline"
              >
                <Download className="w-4 h-4" />
                <span>Download {activeVersion}</span>
              </button>
            </div>
          </div>

          {/* Right Column: In-Depth Metrics & Version Downloads */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between space-y-6">
            
            <div className="space-y-6">
              {/* Savings Highlight Box */}
              {image.status === 'COMPLETED' && image.savingsPercent && (
                <div className="p-4 rounded-3xl bg-gradient-to-tr from-emerald-500/10 to-blue-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-emerald-500" />
                      <span className="font-semibold text-sm">Lambda Optimization</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                      -{image.savingsPercent}%
                    </span>
                  </div>
                  <p className="text-xs mt-1 text-neutral-600 dark:text-neutral-400">
                    Compressed from {formatBytes(image.originalSize)} down to{' '}
                    {formatBytes(versions.large?.size || image.originalSize)}. Saved{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      {formatBytes(image.savingsBytes || 0)}
                    </strong>{' '}
                    of S3 storage and transfer bandwidth.
                  </p>
                </div>
              )}

              {/* Technical Metadata Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Image Specifications
                </h4>

                <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl p-4 divide-y divide-neutral-200/50 dark:divide-neutral-700/50 text-xs">
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-neutral-500">Image ID</span>
                    <span className="font-mono text-neutral-900 dark:text-neutral-200 truncate max-w-[200px]">
                      {image.id}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-neutral-500">Original Dimensions</span>
                    <span className="font-mono font-medium text-neutral-900 dark:text-neutral-200">
                      {image.originalWidth && image.originalHeight
                        ? `${image.originalWidth} × ${image.originalHeight} px`
                        : '—'}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-neutral-500">Raw File Size</span>
                    <span className="font-mono font-medium text-neutral-900 dark:text-neutral-200">
                      {formatBytes(image.originalSize)}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-neutral-500">Processing Latency</span>
                    <span className="font-mono text-neutral-900 dark:text-neutral-200 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-apple-blue" />
                      <span>{image.processingTimeMs ? `${image.processingTimeMs} ms` : '—'}</span>
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-neutral-500">Uploaded At</span>
                    <span className="text-neutral-700 dark:text-neutral-300">
                      {formatDate(image.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Multi-Resolution Version Downloads */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Available Formats & Downloads
                </h4>

                <div className="space-y-2">
                  {/* Original */}
                  <div className="flex items-center justify-between p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-xs">
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-white">Original Master</p>
                      <p className="text-[11px] text-neutral-400 font-mono">
                        {image.originalFormat || 'JPEG'} • {formatBytes(image.originalSize)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const target = getDownloadUrlAndName('original');
                        if (target.url) triggerDownload(target.url, target.name);
                      }}
                      className="p-2 rounded-xl text-neutral-500 hover:text-apple-blue hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
                      title="Download Original Master"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Large */}
                  {versions.large && (
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-xs">
                      <div>
                        <p className="font-medium text-neutral-900 dark:text-white">Large WebP (1200px)</p>
                        <p className="text-[11px] text-neutral-400 font-mono">
                          {versions.large.width}×{versions.large.height} px • {formatBytes(versions.large.size)}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const target = getDownloadUrlAndName('large');
                          if (target.url) triggerDownload(target.url, target.name);
                        }}
                        className="p-2 rounded-xl text-neutral-500 hover:text-apple-blue hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
                        title="Download Large WebP"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Medium */}
                  {versions.medium && (
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-xs">
                      <div>
                        <p className="font-medium text-neutral-900 dark:text-white">Medium WebP (500px)</p>
                        <p className="text-[11px] text-neutral-400 font-mono">
                          {versions.medium.width}×{versions.medium.height} px • {formatBytes(versions.medium.size)}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const target = getDownloadUrlAndName('medium');
                          if (target.url) triggerDownload(target.url, target.name);
                        }}
                        className="p-2 rounded-xl text-neutral-500 hover:text-apple-blue hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
                        title="Download Medium WebP"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Thumbnail */}
                  {versions.thumbnail && (
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 text-xs">
                      <div>
                        <p className="font-medium text-neutral-900 dark:text-white">Thumbnail WebP (150px)</p>
                        <p className="text-[11px] text-neutral-400 font-mono">
                          {versions.thumbnail.width}×{versions.thumbnail.height} px • {formatBytes(versions.thumbnail.size)}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const target = getDownloadUrlAndName('thumbnail');
                          if (target.url) triggerDownload(target.url, target.name);
                        }}
                        className="p-2 rounded-xl text-neutral-500 hover:text-apple-blue hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
                        title="Download Thumbnail WebP"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${image.filename}"?`)) {
                    onDelete(image.id);
                    onClose();
                  }
                }}
                className="text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors"
              >
                Delete from S3 & DynamoDB
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors"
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
