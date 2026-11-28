import React from 'react';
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
    <div className="bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-lg shadow-subtle overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] dark:divide-[#27272A]">
        
        {/* Metric 1: Images processed */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
              Images processed
            </span>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
              {successRate}% success
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold tracking-tight text-[#171717] dark:text-white font-mono">
              {stats.completed}
            </span>
            <span className="text-xs text-[#737373]">
              of {stats.totalImages} total
            </span>
          </div>
        </div>

        {/* Metric 2: Storage used */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
              Storage used
            </span>
            <span className="text-[11px] text-[#737373] font-mono">
              s3://originals
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold tracking-tight text-[#171717] dark:text-white font-mono">
              {formatBytes(stats.totalOriginalBytes)}
            </span>
            <span className="text-xs text-[#737373]">
              raw ingest
            </span>
          </div>
        </div>

        {/* Metric 3: Bandwidth saved */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
              Bandwidth saved
            </span>
            <span className="text-[11px] font-medium text-[#2563EB] bg-blue-500/10 px-1.5 py-0.5 rounded">
              -{stats.overallSavingsPercent}% WebP
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 font-mono">
              {formatBytes(stats.totalSavedBytes)}
            </span>
            <span className="text-xs text-[#737373]">
              net reduction
            </span>
          </div>
        </div>

        {/* Metric 4: Processing failures */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
              Processing failures
            </span>
            <span
              className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${
                stats.failed > 0
                  ? 'text-red-600 bg-red-500/10'
                  : 'text-[#737373] bg-neutral-100 dark:bg-neutral-800'
              }`}
            >
              {stats.failed === 0 ? 'Normal' : 'Requires review'}
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span
              className={`text-2xl font-semibold tracking-tight font-mono ${
                stats.failed > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-[#171717] dark:text-white'
              }`}
            >
              {stats.failed}
            </span>
            <span className="text-xs text-[#737373]">
              failed executions
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
