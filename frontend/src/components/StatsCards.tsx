import React from 'react';
import { motion } from 'framer-motion';
import { DashboardStats } from '../types';
import { formatBytes } from '../utils/formatters';
import {
  Images,
  CircleCheck,
  Database,
  ChartNoAxesCombined,
} from 'lucide-react';

interface StatsCardsProps {
  stats: DashboardStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const successRate =
    stats.totalImages > 0
      ? Math.round((stats.completed / stats.totalImages) * 100)
      : 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Metric 1: Total Images */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-panel hover:shadow-glass-hover transition-shadow"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider font-sans">
            Total Images
          </span>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-[#2563EB] dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <Images className="w-5 h-5 flex-shrink-0" strokeWidth={1.75} />
          </div>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-semibold tracking-tight text-[#171717] dark:text-white font-display">
            {stats.totalImages}
          </span>
          <span className="text-xs text-[#737373] dark:text-[#A1A1AA]">
            registered
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">Queue status</span>
          <span className="font-mono text-[11px] font-medium text-blue-600 dark:text-blue-400">
            {stats.pending} in queue
          </span>
        </div>
      </motion.div>

      {/* Metric 2: Images Processed */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-panel hover:shadow-glass-hover transition-shadow"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider font-sans">
            Images Processed
          </span>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CircleCheck className="w-5 h-5 flex-shrink-0" strokeWidth={1.75} />
          </div>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-semibold tracking-tight text-[#171717] dark:text-white font-display">
            {stats.completed}
          </span>
          <span className="text-xs text-[#737373] dark:text-[#A1A1AA]">
            successful
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">Pipeline health</span>
          <span className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            {successRate}% rate
          </span>
        </div>
      </motion.div>

      {/* Metric 3: Storage Used */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-panel hover:shadow-glass-hover transition-shadow"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider font-sans">
            Storage Used
          </span>
          <div className="w-10 h-10 rounded-xl bg-slate-500/10 text-slate-700 dark:text-slate-300 flex items-center justify-center flex-shrink-0">
            <Database className="w-5 h-5 flex-shrink-0" strokeWidth={1.75} />
          </div>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-semibold tracking-tight text-[#171717] dark:text-white font-display">
            {formatBytes(stats.totalOriginalBytes)}
          </span>
          <span className="text-xs text-[#737373] dark:text-[#A1A1AA]">
            s3://originals
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">Optimized tiers</span>
          <span className="font-mono text-[11px] text-[#737373] dark:text-[#A1A1AA]">
            {formatBytes(stats.totalOptimizedBytes)}
          </span>
        </div>
      </motion.div>

      {/* Metric 4: Space Saved */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-panel hover:shadow-glass-hover transition-shadow"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider font-sans">
            Space Saved
          </span>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
            <ChartNoAxesCombined className="w-5 h-5 flex-shrink-0" strokeWidth={1.75} />
          </div>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 font-display">
            {formatBytes(stats.totalSavedBytes)}
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium font-display">
            -{stats.overallSavingsPercent}%
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between text-xs">
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">Compression ratio</span>
          <span className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            WebP Lanczos
          </span>
        </div>
      </motion.div>

    </div>
  );
};
