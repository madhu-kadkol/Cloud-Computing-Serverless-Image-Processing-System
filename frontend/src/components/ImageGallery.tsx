import React, { useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Download,
  Trash2,
  Layers,
  ArrowDownRight,
  Maximize2,
} from 'lucide-react';
import { ImageItem } from '../types';
import { formatBytes, formatDate, getStatusBadge } from '../utils/formatters';
import { triggerDownload } from '../services/api';

interface ImageGalleryProps {
  images: ImageItem[];
  onSelectImage: (image: ImageItem) => void;
  onDeleteImage: (id: string) => void;
  onRefresh: () => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  onSelectImage,
  onDeleteImage,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Filtering
  const filteredImages = images.filter((img) => {
    if (statusFilter !== 'ALL' && img.status !== statusFilter) return false;
    if (
      searchQuery.trim() &&
      !img.filename.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !img.id.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Sorting
  const sortedImages = [...filteredImages].sort((a, b) => {
    if (sortBy === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === 'size') {
      return b.originalSize - a.originalSize;
    }
    if (sortBy === 'savings') {
      return Number(b.savingsPercent || 0) - Number(a.savingsPercent || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-6">
      
      {/* Controls Bar: Filters, Search, and Sort */}
      <div className="bg-white dark:bg-apple-darkcard p-4 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Status Filter Pills (All, Completed, Processing, Failed) */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {(['ALL', 'COMPLETED', 'PROCESSING', 'FAILED'] as const).map((st) => {
            const count =
              st === 'ALL'
                ? images.length
                : images.filter((i) => i.status === st || (st === 'PROCESSING' && i.status === 'PENDING')).length;

            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-apple-blue text-white shadow-sm shadow-blue-500/20'
                    : 'bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <span>{st === 'ALL' ? 'All Images' : st.charAt(0) + st.slice(1).toLowerCase()}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    statusFilter === st ? 'bg-white/20' : 'bg-neutral-200 dark:bg-neutral-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          {/* Search Box */}
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search images or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 focus:outline-none font-medium cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="size">Largest File Size</option>
              <option value="savings">Highest Savings %</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
          </div>
        </div>

      </div>

      {/* Image Grid */}
      {sortedImages.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedImages.map((image) => {
            const badge = getStatusBadge(image.status);
            const displayUrl =
              image.versions?.medium?.url ||
              image.versions?.thumbnail?.url ||
              image.originalUrl ||
              '';

            const largeVariant = image.versions?.large;

            return (
              <div
                key={image.id}
                onClick={() => onSelectImage(image)}
                className="group bg-white dark:bg-apple-darkcard rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple hover:shadow-apple-hover transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Image Preview Container */}
                <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  {displayUrl ? (
                    <img
                      src={displayUrl}
                      alt={image.filename}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400">
                      <Layers className="w-8 h-8 mb-2" />
                      <span className="text-xs">Processing...</span>
                    </div>
                  )}

                  {/* Format Pill (top left) */}
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wide uppercase bg-black/60 backdrop-blur-md text-white border border-white/20">
                      {image.originalFormat || 'JPEG'}
                    </span>
                    {image.status === 'COMPLETED' && (
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wide uppercase bg-apple-blue/80 backdrop-blur-md text-white border border-white/20">
                        WebP
                      </span>
                    )}
                  </div>

                  {/* Savings percentage badge (top right) */}
                  {image.status === 'COMPLETED' && image.savingsPercent && (
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 rounded-lg text-xs font-bold bg-emerald-500 text-white shadow-md">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        <span>{image.savingsPercent}%</span>
                      </span>
                    </div>
                  )}

                  {/* Hover Overlay with Action Icon */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="p-2 rounded-full bg-white/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-white shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                {/* Card Content & Metadata */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4
                        className="font-medium text-sm text-neutral-900 dark:text-white truncate"
                        title={image.filename}
                      >
                        {image.filename}
                      </h4>
                    </div>

                    {/* Dimensions & Date */}
                    <div className="flex items-center space-x-2 text-[11px] text-neutral-400 mb-3">
                      <span>
                        {image.originalWidth && image.originalHeight
                          ? `${image.originalWidth} × ${image.originalHeight} px`
                          : 'Dimensions pending'}
                      </span>
                      <span>•</span>
                      <span>{formatDate(image.createdAt)}</span>
                    </div>

                    {/* Size Comparison Badge */}
                    <div className="p-2.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 text-xs space-y-1 mb-3">
                      <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                        <span>Original:</span>
                        <span className="font-mono">{formatBytes(image.originalSize)}</span>
                      </div>
                      {largeVariant && (
                        <div className="flex items-center justify-between font-medium text-apple-blue">
                          <span>Optimized:</span>
                          <span className="font-mono">{formatBytes(largeVariant.size)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer: Status Badge & Quick Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <span
                      className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      <span>{badge.label}</span>
                    </span>

                    <div className="flex items-center space-x-1">
                      {image.status === 'COMPLETED' && largeVariant?.url && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerDownload(largeVariant.url, `${image.filename}-optimized.webp`);
                          }}
                          title="Quick Download Large WebP"
                          className="p-1.5 rounded-xl text-neutral-400 hover:text-apple-blue hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete image "${image.filename}" and its optimized versions?`)) {
                            onDeleteImage(image.id);
                          }
                        }}
                        title="Delete Image"
                        className="p-1.5 rounded-xl text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-apple-darkcard rounded-3xl border border-neutral-200/80 dark:border-neutral-800 p-12 text-center space-y-3">
          <Layers className="w-10 h-10 text-neutral-400 mx-auto" />
          <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
            No Images Found
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            {searchQuery || statusFilter !== 'ALL'
              ? 'Try adjusting your search query or status filter.'
              : 'Upload images to start automatic serverless S3 & Lambda optimization.'}
          </p>
        </div>
      )}

    </div>
  );
};
