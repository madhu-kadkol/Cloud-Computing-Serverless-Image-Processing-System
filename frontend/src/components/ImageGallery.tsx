import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowUpDown,
  Download,
  Trash2,
  Maximize2,
  Images as ImagesIcon,
  ListFilter,
  Sparkles,
} from 'lucide-react';
import { ImageItem } from '../types';
import { formatBytes, formatDate, getStatusBadge } from '../utils/formatters';
import { triggerDownload } from '../services/api';

interface ImageGalleryProps {
  images: ImageItem[];
  onSelectImage: (image: ImageItem) => void;
  onDeleteImage: (id: string) => void;
  onRefresh: () => void;
  searchFilter?: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  onSelectImage,
  onDeleteImage,
  searchFilter = '',
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [localSearch, setLocalSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');

  const query = (localSearch || searchFilter).trim().toLowerCase();

  const filteredImages = images.filter((img) => {
    if (statusFilter !== 'ALL' && img.status !== statusFilter) return false;
    if (
      query &&
      !img.filename.toLowerCase().includes(query) &&
      !img.id.toLowerCase().includes(query)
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
      <div className="glass-panel p-2.5 rounded-2xl flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        
        {/* Status Segmented Control with ListFilter Icon */}
        <div className="flex items-center space-x-2">
          <div className="hidden sm:flex items-center text-[#737373] dark:text-[#A1A1AA] pl-1">
            <ListFilter className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div className="inline-flex p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] text-xs">
            {(['ALL', 'COMPLETED', 'PROCESSING', 'FAILED'] as const).map((st) => {
              const count =
                st === 'ALL'
                  ? images.length
                  : images.filter((i) => i.status === st || (st === 'PROCESSING' && i.status === 'PENDING')).length;

              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center space-x-1.5 ${
                    statusFilter === st
                      ? 'bg-white dark:bg-white/[0.1] text-[#171717] dark:text-white shadow-sm border border-black/[0.04] dark:border-white/[0.08]'
                      : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
                  }`}
                >
                  <span>{st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}</span>
                  <span className="text-[10px] opacity-70 font-mono">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center space-x-2">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-56 group">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#A1A1AA] group-focus-within:text-[#2563EB] transition-colors"
              strokeWidth={1.75}
            />
            <input
              type="text"
              placeholder="Filter by name or ID..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          {/* Sort Select */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-[#171717] dark:text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="size">File size</option>
              <option value="savings">Compression savings</option>
            </select>
            <ArrowUpDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" strokeWidth={1.75} />
          </div>
        </div>

      </div>

      {/* Image Grid */}
      {sortedImages.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedImages.map((image) => {
            const badge = getStatusBadge(image.status);
            const thumbUrl =
              image.versions?.thumbnail?.url ||
              image.versions?.medium?.url ||
              image.originalUrl;

            return (
              <div
                key={image.id}
                onClick={() => onSelectImage(image)}
                className="group glass-panel rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-glass-hover flex flex-col justify-between"
              >
                {/* Image Preview Container */}
                <div className="relative aspect-[4/3] bg-black/[0.03] dark:bg-white/[0.03] overflow-hidden border-b border-black/[0.05] dark:border-white/[0.06]">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={image.filename}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-xs text-[#A1A1AA]">
                      <ImagesIcon className="w-6 h-6 mb-1 text-[#A1A1AA]" strokeWidth={1.75} />
                      <span>Processing</span>
                    </div>
                  )}

                  {/* Status pill top-left */}
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-medium backdrop-blur-md shadow-sm border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      <span>{badge.label}</span>
                    </span>
                  </div>

                  {/* Savings percentage top-right */}
                  {image.savingsPercent && Number(image.savingsPercent) > 0 && (
                    <div className="absolute top-2.5 right-2.5">
                      <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium bg-emerald-500/80 text-white backdrop-blur-md shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" strokeWidth={1.75} />
                        <span>-{image.savingsPercent}%</span>
                      </span>
                    </div>
                  )}

                  {/* Hover Overlay Action Bar with motion micro-interactions */}
                  <div className="absolute inset-0 bg-black/35 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ duration: 0.15 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectImage(image);
                      }}
                      className="p-2 rounded-xl bg-white/90 text-[#171717] hover:bg-white shadow-sm transition-all"
                      title="Inspect variants"
                    >
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </motion.button>

                    {image.versions?.large?.url && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ y: 2, scale: 0.94 }}
                        transition={{ duration: 0.15 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerDownload(image.versions!.large!.url, `${image.filename}-large.webp`);
                        }}
                        className="p-2 rounded-xl bg-white/90 text-[#171717] hover:bg-white shadow-sm transition-all"
                        title="Download Large WebP"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ duration: 0.15 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete ${image.filename}?`)) {
                          onDeleteImage(image.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-white/90 text-red-600 hover:bg-white shadow-sm transition-all"
                      title="Delete asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </motion.button>
                  </div>
                </div>

                {/* Metadata Footer */}
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-xs text-[#171717] dark:text-white truncate max-w-[160px]">
                      {image.filename}
                    </p>
                    <span className="text-[10px] font-mono text-[#737373] dark:text-[#A1A1AA]">
                      {formatBytes(image.originalSize)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#737373] dark:text-[#A1A1AA] pt-1 border-t border-black/[0.04] dark:border-white/[0.04]">
                    <span className="font-mono text-[10px]">
                      {image.originalFormat || 'JPG'} → WebP
                    </span>
                    <span className="text-[10px]">
                      {formatDate(image.createdAt)}
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center text-xs text-[#737373] dark:text-[#A1A1AA]">
          <ImagesIcon className="w-8 h-8 mx-auto mb-2 opacity-40" strokeWidth={1.75} />
          <p className="font-display font-semibold text-[#171717] dark:text-white">No images match your criteria</p>
          <p className="text-[11px] text-[#737373] mt-1 font-sans">Try adjusting the status filter or clearing your search query.</p>
        </div>
      )}

    </div>
  );
};
