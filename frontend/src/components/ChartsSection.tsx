import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { DashboardStats, ImageItem } from '../types';
import { formatBytes, getStatusBadge } from '../utils/formatters';
import { ArrowDownRight, Layers, PieChart as PieIcon } from 'lucide-react';

interface ChartsSectionProps {
  stats: DashboardStats;
  recentImages: ImageItem[];
  onSelectImage: (image: ImageItem) => void;
}

const FORMAT_COLORS: Record<string, string> = {
  JPEG: '#0071E3',
  JPG: '#0071E3',
  PNG: '#5E5CE6',
  WEBP: '#34C759',
  OTHER: '#FF9500',
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  stats,
  recentImages,
  onSelectImage,
}) => {
  // Data for Storage Comparison Bar Chart (in MB)
  const storageData = [
    {
      name: 'Original Storage',
      bytes: stats.totalOriginalBytes,
      mb: parseFloat((stats.totalOriginalBytes / (1024 * 1024)).toFixed(2)),
      fill: '#86868B',
    },
    {
      name: 'Optimized (WebP)',
      bytes: stats.totalOptimizedBytes,
      mb: parseFloat((stats.totalOptimizedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#0071E3',
    },
    {
      name: 'Net Storage Saved',
      bytes: stats.totalSavedBytes,
      mb: parseFloat((stats.totalSavedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#34C759',
    },
  ];

  const pieData = stats.formatDistribution.map((item) => ({
    name: item.format,
    value: item.count,
    color: FORMAT_COLORS[item.format.toUpperCase()] || '#AF52DE',
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Chart 1: Storage Optimization Statistics (Bar Chart) */}
      <div className="lg:col-span-7 bg-white dark:bg-apple-darkcard p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-apple-blue" />
              <h3 className="font-semibold text-base text-neutral-900 dark:text-white">
                Storage Optimization Analysis
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/40">
              {stats.overallSavingsPercent}% Overall Reduction
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
            Direct comparison of uploaded raw payloads vs optimized multi-resolution WebP outputs.
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={storageData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  stroke="#8E8E93"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E5EA' }}
                />
                <YAxis
                  stroke="#8E8E93"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  unit=" MB"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0, 113, 227, 0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-neutral-200 dark:border-neutral-700 text-xs">
                          <p className="font-semibold text-neutral-900 dark:text-white mb-1">
                            {data.name}
                          </p>
                          <p className="text-neutral-600 dark:text-neutral-300">
                            Size: <span className="font-mono font-medium">{formatBytes(data.bytes)}</span>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="mb" radius={[8, 8, 0, 0]}>
                  {storageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footnote stat summary */}
        <div className="grid grid-cols-3 gap-2 pt-4 mt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-center">
          <div>
            <p className="text-[11px] text-neutral-400 uppercase tracking-wider">Raw Ingested</p>
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              {formatBytes(stats.totalOriginalBytes)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 uppercase tracking-wider">WebP Final</p>
            <p className="text-sm font-semibold text-apple-blue">
              {formatBytes(stats.totalOptimizedBytes)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 uppercase tracking-wider">Bandwidth Saved</p>
            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              {formatBytes(stats.totalSavedBytes)}
            </p>
          </div>
        </div>
      </div>

      {/* Chart 2: Format Distribution (Pie/Donut Chart) */}
      <div className="lg:col-span-5 bg-white dark:bg-apple-darkcard p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <PieIcon className="w-4 h-4 text-purple-500" />
            <h3 className="font-semibold text-base text-neutral-900 dark:text-white">
              Format Distribution
            </h3>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
            Input file format breakdown automatically normalized into WebP.
          </p>

          <div className="h-48 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0];
                        return (
                          <div className="bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-lg border border-neutral-200 dark:border-neutral-700 text-xs">
                            <span className="font-semibold text-neutral-900 dark:text-white">
                              {data.name}:
                            </span>{' '}
                            {data.value} images
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-neutral-400 text-xs">No image uploads recorded yet</div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
          {pieData.map((item) => (
            <div key={item.name} className="flex items-center space-x-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-neutral-600 dark:text-neutral-300 font-medium">{item.name}</span>
              <span className="text-neutral-400 font-mono">({item.value})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Row: Recent Uploads Activity Table */}
      <div className="lg:col-span-12 bg-white dark:bg-apple-darkcard p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-base text-neutral-900 dark:text-white">
              Recent Serverless Pipeline Ingestions
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Live status of event-driven S3 to Lambda processing lifecycle.
            </p>
          </div>
          <span className="text-xs text-neutral-400">Auto-refreshed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800 text-neutral-400 uppercase font-medium">
                <th className="pb-3 pl-1">Image / Key</th>
                <th className="pb-3">Input Format</th>
                <th className="pb-3">Raw Size</th>
                <th className="pb-3">Compressed Size</th>
                <th className="pb-3">Savings</th>
                <th className="pb-3">Latency</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-1 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {recentImages.slice(0, 5).map((img) => {
                const badge = getStatusBadge(img.status);
                const largeVariant = img.versions?.large;
                const thumbUrl = img.versions?.thumbnail?.url || img.originalUrl;

                return (
                  <tr
                    key={img.id}
                    className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors group cursor-pointer"
                    onClick={() => onSelectImage(img)}
                  >
                    <td className="py-3 pl-1">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex-shrink-0">
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={img.filename}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-400">
                              <Layers className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="truncate max-w-[200px]">
                          <p className="font-medium text-neutral-900 dark:text-white truncate">
                            {img.filename}
                          </p>
                          <p className="text-[11px] text-neutral-400 font-mono truncate">
                            {img.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 font-mono font-medium text-neutral-600 dark:text-neutral-300">
                      {img.originalFormat || 'JPEG'}
                    </td>

                    <td className="py-3 font-mono text-neutral-600 dark:text-neutral-400">
                      {formatBytes(img.originalSize)}
                    </td>

                    <td className="py-3 font-mono text-apple-blue font-medium">
                      {largeVariant ? formatBytes(largeVariant.size) : '—'}
                    </td>

                    <td className="py-3">
                      {img.status === 'COMPLETED' ? (
                        <span className="inline-flex items-center space-x-0.5 text-emerald-600 dark:text-emerald-400 font-semibold font-mono">
                          <ArrowDownRight className="w-3 h-3" />
                          <span>{img.savingsPercent}%</span>
                        </span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>

                    <td className="py-3 font-mono text-neutral-500">
                      {img.processingTimeMs ? `${img.processingTimeMs} ms` : '—'}
                    </td>

                    <td className="py-3">
                      <span
                        className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        <span>{badge.label}</span>
                      </span>
                    </td>

                    <td className="py-3 pr-1 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectImage(img);
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium rounded-lg text-apple-blue hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
