import React from 'react';
import {
  Image as ImageIcon,
  HardDrive,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { DashboardStats } from '../types';
import { formatBytes } from '../utils/formatters';

interface StatsCardsProps {
  stats: DashboardStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const successRate =
    stats.totalImages > 0
      ? Math.round((stats.completed / stats.totalImages) * 100)
      : 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      
      {/* 1. Total Images & Success Rate */}
      <div className="bg-white dark:bg-apple-darkcard p-5 sm:p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple transition-all hover:shadow-apple-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-apple-blue flex items-center justify-center">
            <ImageIcon className="w-5 h-5" />
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
            {successRate}% Success
          </span>
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Total Images Uploaded
        </p>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {stats.totalImages}
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {stats.completed} processed
          </span>
        </div>
      </div>

      {/* 2. Total Storage Uploaded vs Stored */}
      <div className="bg-white dark:bg-apple-darkcard p-5 sm:p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple transition-all hover:shadow-apple-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center">
            <HardDrive className="w-5 h-5" />
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40">
            S3 Originals
          </span>
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Total Storage Used
        </p>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {formatBytes(stats.totalOriginalBytes)}
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Across {stats.totalImages} objects
          </span>
        </div>
      </div>

      {/* 3. Storage Saved through Compression */}
      <div className="bg-white dark:bg-apple-darkcard p-5 sm:p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple transition-all hover:shadow-apple-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
            -{stats.overallSavingsPercent}% WebP
          </span>
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Storage Space Saved
        </p>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {formatBytes(stats.totalSavedBytes)}
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Reduced footprint
          </span>
        </div>
      </div>

      {/* 4. Serverless Optimization Efficiency */}
      <div className="bg-white dark:bg-apple-darkcard p-5 sm:p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple transition-all hover:shadow-apple-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/50 text-apple-blue dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/40">
            3 Sizes / Img
          </span>
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Optimized Versions
        </p>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {stats.completed * 3}
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Thumb, Med, Large
          </span>
        </div>
      </div>

    </div>
  );
};
