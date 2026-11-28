import React, { useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Download,
  Trash2,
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
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');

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
    <div className="space-y-4">
      
      {/* Control Bar: Filters, Search & Sort */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pb-1">
        
        {/* Status Filters */}
        <div className="inline-flex p-0.5 rounded-md border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] text-xs">
          {(['ALL', 'COMPLETED', 'PROCESSING', 'FAILED'] as const).map((st) => {
            const count =
              st === 'ALL'
                ? images.length
                : images.filter((i) => i.status === st || (st === 'PROCESSING' && i.status === 'PENDING')).length;

            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                  statusFilter === st
                    ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                    : 'text-[#737373] hover:text-[#171717] dark:hover:text-white'
                }`}
              >
                <span>{st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}</span>
                <span className="text-[10px] opacity-70 font-mono">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center space-x-2">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737373]" />
            <input
              type="text"
              placeholder="Filter by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1 rounded-md text-xs bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          {/* Sort Select */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none pl-2.5 pr-7 py-1 rounded-md text-xs bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] text-[#171717] dark:text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="size">File size</option>
              <option value="savings">Savings</option>
            </select>
            <ArrowUpDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
          </div>
        </div>

      </div>

      {/* Image Grid */}
      {sortedImages.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
                className="group bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] hover:border-[#2563EB] dark:hover:border-[#2563EB] rounded-lg transition-colors overflow-hidden flex flex-col cursor-pointer shadow-subtle"
              >
                {/* Image Frame */}
                <div className="relative aspect-[16/10] bg-[#F8F9FA] dark:bg-[#18181B] overflow-hidden flex items-center justify-center">
                  {displayUrl ? (
                    <img
                      src={displayUrl}
                      alt={image.filename}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="text-[11px] text-[#737373]">
                      Processing...
                    </div>
                  )}

                  {/* Format Indicator Tag */}
                  <div className="absolute top-2 left-2 flex items-center space-x-1">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-black/70 text-white">
                      {image.originalFormat || 'JPEG'}
                    </span>
                    {image.status === 'COMPLETED' && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-[#2563EB] text-white">
                        WEBP
                      </span>
                    )}
                  </div>

                  {/* Savings Tag */}
                  {image.status === 'COMPLETED' && image.savingsPercent && (
                    <div className="absolute top-2 right-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-600 text-white">
                        -{image.savingsPercent}%
                      </span>
                    </div>
                  )}

                  {/* Quick Inspect Icon on Hover */}
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="p-1.5 rounded-md bg-white dark:bg-[#18181B] text-[#171717] dark:text-white shadow-sm">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                {/* Metadata Body */}
                <div className="p-3 flex-1 flex flex-col justify-between text-xs">
                  <div>
                    <h4
                      className="font-medium text-xs text-[#171717] dark:text-white truncate"
                      title={image.filename}
                    >
                      {image.filename}
                    </h4>

                    <div className="flex items-center space-x-2 text-[11px] text-[#737373] mt-0.5 font-mono">
                      <span>
                        {image.originalWidth && image.originalHeight
                          ? `${image.originalWidth}×${image.originalHeight}`
                          : '—'}
                      </span>
                      <span>•</span>
                      <span>{formatBytes(image.originalSize)}</span>
                    </div>
                  </div>

                  {/* Bottom Strip */}
                  <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-[#E5E7EB] dark:border-[#27272A]/70">
                    <span
                      className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      <span className={`w-1 h-1 rounded-full ${badge.dot}`} />
                      <span>{badge.label}</span>
                    </span>

                    <div className="flex items-center space-x-1">
                      {image.status === 'COMPLETED' && largeVariant?.url && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerDownload(largeVariant.url, `${image.filename}-large.webp`);
                          }}
                          title="Download Large WebP"
                          className="p-1 rounded text-[#737373] hover:text-[#2563EB] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete "${image.filename}" and its optimized versions?`)) {
                            onDeleteImage(image.id);
                          }
                        }}
                        title="Delete Image"
                        className="p-1 rounded text-[#737373] hover:text-red-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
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
        <div className="border border-[#E5E7EB] dark:border-[#27272A] rounded-lg p-10 text-center bg-white dark:bg-[#121214]">
          <p className="text-xs font-medium text-[#171717] dark:text-white">
            No matching images found
          </p>
          <p className="text-[11px] text-[#737373] mt-1">
            {searchQuery || statusFilter !== 'ALL'
              ? 'Try modifying your search term or status filter.'
              : 'Upload images to start processing.'}
          </p>
        </div>
      )}

    </div>
  );
};
