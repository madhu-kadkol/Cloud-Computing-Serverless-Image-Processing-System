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
import { ArrowUpRight } from 'lucide-react';

interface ChartsSectionProps {
  stats: DashboardStats;
  recentImages: ImageItem[];
  onSelectImage: (image: ImageItem) => void;
}

const FORMAT_COLORS: Record<string, string> = {
  JPEG: '#2563EB',
  JPG: '#2563EB',
  PNG: '#4F46E5',
  WEBP: '#16A34A',
  OTHER: '#71717A',
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  stats,
  recentImages,
  onSelectImage,
}) => {
  const storageData = [
    {
      name: 'Original',
      bytes: stats.totalOriginalBytes,
      mb: parseFloat((stats.totalOriginalBytes / (1024 * 1024)).toFixed(2)),
      fill: '#71717A',
    },
    {
      name: 'Optimized',
      bytes: stats.totalOptimizedBytes,
      mb: parseFloat((stats.totalOptimizedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#2563EB',
    },
    {
      name: 'Net Saved',
      bytes: stats.totalSavedBytes,
      mb: parseFloat((stats.totalSavedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#16A34A',
    },
  ];

  const pieData = stats.formatDistribution.map((item) => ({
    name: item.format,
    value: item.count,
    color: FORMAT_COLORS[item.format.toUpperCase()] || '#71717A',
  }));

  return (
    <div className="space-y-6">
      
      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Panel 1: Storage Optimization */}
        <div className="lg:col-span-7 bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-lg p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
                Storage Allocation & Compression
              </h3>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                {stats.overallSavingsPercent}% reduction
              </span>
            </div>
            <p className="text-xs text-[#737373] mb-4">
              Raw bytes ingested into S3 compared against generated multi-tier WebP outputs.
            </p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storageData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#A1A1AA"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#E5E7EB' }}
                  />
                  <YAxis
                    stroke="#A1A1AA"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    unit=" MB"
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-[#18181B] p-2.5 rounded border border-[#E5E7EB] dark:border-[#27272A] shadow-panel text-xs">
                            <p className="font-medium text-[#171717] dark:text-white">
                              {data.name}
                            </p>
                            <p className="text-[#737373] text-[11px] font-mono mt-0.5">
                              {formatBytes(data.bytes)} ({data.mb} MB)
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="mb" radius={[3, 3, 0, 0]} barSize={42}>
                    {storageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] text-xs">
            <div>
              <p className="text-[10px] text-[#737373] uppercase">Raw Ingest</p>
              <p className="font-mono text-xs font-medium text-[#171717] dark:text-[#EDEDED]">
                {formatBytes(stats.totalOriginalBytes)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#737373] uppercase">Optimized WebP</p>
              <p className="font-mono text-xs font-medium text-[#2563EB]">
                {formatBytes(stats.totalOptimizedBytes)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#737373] uppercase">Bandwidth Saved</p>
              <p className="font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {formatBytes(stats.totalSavedBytes)}
              </p>
            </div>
          </div>
        </div>

        {/* Panel 2: Format Breakdown */}
        <div className="lg:col-span-5 bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-lg p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
                Source Format Distribution
              </h3>
              <span className="text-xs text-[#737373] font-mono">
                {stats.totalImages} uploads
              </span>
            </div>
            <p className="text-xs text-[#737373] mb-3">
              Normalized into responsive WebP tiers upon S3 ingestion.
            </p>

            <div className="h-44 w-full flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0];
                          return (
                            <div className="bg-white dark:bg-[#18181B] px-2.5 py-1.5 rounded border border-[#E5E7EB] dark:border-[#27272A] shadow-panel text-xs">
                              <span className="font-medium text-[#171717] dark:text-white">
                                {data.name}:
                              </span>{' '}
                              <span className="font-mono">{data.value} images</span>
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
                      innerRadius={46}
                      outerRadius={68}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-[#737373] text-xs">No records available</div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] text-xs">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center space-x-1.5 text-[11px]">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[#737373]">{item.name}</span>
                <span className="font-mono font-medium text-[#171717] dark:text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Activity Table */}
      <div className="bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-lg shadow-subtle overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
          <h3 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
            Recent Pipeline Ingestions
          </h3>
          <span className="text-[11px] text-[#737373]">
            S3 Event-Driven Activity
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] dark:border-[#27272A] text-[#737373] text-[11px] font-medium bg-[#F8F9FA] dark:bg-[#161619]">
                <th className="py-2.5 px-4 font-medium">Asset</th>
                <th className="py-2.5 px-3 font-medium">Format</th>
                <th className="py-2.5 px-3 font-medium">Raw size</th>
                <th className="py-2.5 px-3 font-medium">Compressed</th>
                <th className="py-2.5 px-3 font-medium">Savings</th>
                <th className="py-2.5 px-3 font-medium">Latency</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]/70">
              {recentImages.length > 0 ? (
                recentImages.slice(0, 6).map((img) => {
                  const badge = getStatusBadge(img.status);
                  const largeVariant = img.versions?.large;
                  const thumbUrl = img.versions?.thumbnail?.url || img.originalUrl;

                  return (
                    <tr
                      key={img.id}
                      onClick={() => onSelectImage(img)}
                      className="hover:bg-[#F8F9FA] dark:hover:bg-[#18181B] transition-colors cursor-pointer group"
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-7 h-7 rounded border border-[#E5E7EB] dark:border-[#27272A] overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex-shrink-0">
                            {thumbUrl && (
                              <img
                                src={thumbUrl}
                                alt={img.filename}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="truncate max-w-[200px]">
                            <p className="font-medium text-[#171717] dark:text-white truncate">
                              {img.filename}
                            </p>
                            <p className="text-[10px] text-[#737373] font-mono truncate">
                              {img.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#737373]">
                        {img.originalFormat || 'JPEG'}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#737373]">
                        {formatBytes(img.originalSize)}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#2563EB] font-medium">
                        {largeVariant ? formatBytes(largeVariant.size) : '—'}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        {img.status === 'COMPLETED' ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            -{img.savingsPercent}%
                          </span>
                        ) : (
                          <span className="text-[#737373]">—</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#737373]">
                        {img.processingTimeMs ? `${img.processingTimeMs}ms` : '—'}
                      </td>

                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          <span>{badge.label}</span>
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectImage(img);
                          }}
                          className="inline-flex items-center text-[11px] text-[#2563EB] hover:underline"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3 h-3 ml-0.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-[#737373]">
                    No images ingested yet. Upload an image to start processing.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
