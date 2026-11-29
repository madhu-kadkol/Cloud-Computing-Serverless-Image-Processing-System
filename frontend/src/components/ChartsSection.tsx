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
import { ArrowUpRight, Database, Images as ImagesIcon, RefreshCw } from 'lucide-react';

interface ChartsSectionProps {
  stats: DashboardStats;
  recentImages: ImageItem[];
  onSelectImage: (image: ImageItem) => void;
}

const FORMAT_COLORS: Record<string, string> = {
  JPEG: '#2563EB',
  JPG: '#3B82F6',
  PNG: '#6366F1',
  WEBP: '#10B981',
  OTHER: '#94A3B8',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="glass-panel px-3 py-2 rounded-xl text-xs shadow-overlay border border-black/[0.08] dark:border-white/[0.1] bg-white/90 dark:bg-[#12131A]/95 backdrop-blur-xl">
        <p className="font-semibold text-[#171717] dark:text-white">{label || data.name}</p>
        <p className="font-mono text-blue-600 dark:text-blue-400 mt-0.5">
          {data.payload?.mb !== undefined
            ? `${data.payload.mb} MB (${formatBytes(data.payload.bytes)})`
            : `${data.value} images`}
        </p>
      </div>
    );
  }
  return null;
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  stats,
  recentImages,
  onSelectImage,
}) => {
  const storageData = [
    {
      name: 'Originals',
      bytes: stats.totalOriginalBytes,
      mb: parseFloat((stats.totalOriginalBytes / (1024 * 1024)).toFixed(2)),
      fill: '#94A3B8',
    },
    {
      name: 'Optimized',
      bytes: stats.totalOptimizedBytes,
      mb: parseFloat((stats.totalOptimizedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#3B82F6',
    },
    {
      name: 'Saved',
      bytes: stats.totalSavedBytes,
      mb: parseFloat((stats.totalSavedBytes / (1024 * 1024)).toFixed(2)),
      fill: '#10B981',
    },
  ];

  const pieData = stats.formatDistribution.map((item) => ({
    name: item.format,
    value: item.count,
    color: FORMAT_COLORS[item.format.toUpperCase()] || '#94A3B8',
  }));

  const totalFormatCount = stats.formatDistribution.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="space-y-6">
      
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Storage Allocation & Compression */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-[#2563EB] flex-shrink-0" strokeWidth={1.75} />
                <h3 className="font-display font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
                  Storage Allocation & Savings
                </h3>
              </div>
              <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                -{stats.overallSavingsPercent}% WebP savings
              </span>
            </div>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mb-4">
              Comparison between raw incoming master files and multi-resolution WebP outputs.
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(150, 150, 150, 0.2)' }}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    unit=" MB"
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(150, 150, 150, 0.08)' }} />
                  <Bar dataKey="mb" radius={[8, 8, 2, 2]} barSize={42}>
                    {storageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-black/[0.05] dark:border-white/[0.06] grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA] uppercase">Raw Ingest</p>
              <p className="font-display font-semibold text-xs text-[#171717] dark:text-white mt-0.5">
                {formatBytes(stats.totalOriginalBytes)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA] uppercase">Generated Tiers</p>
              <p className="font-display font-semibold text-xs text-[#2563EB] dark:text-blue-400 mt-0.5">
                {formatBytes(stats.totalOptimizedBytes)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA] uppercase">Net Compression</p>
              <p className="font-display font-semibold text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                {formatBytes(stats.totalSavedBytes)}
              </p>
            </div>
          </div>
        </div>

        {/* Chart 2: Format Distribution */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1.5">
              <ImagesIcon className="w-4 h-4 text-indigo-500" strokeWidth={1.75} />
              <h3 className="font-display font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
                Original Format Distribution
              </h3>
            </div>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mb-2">
              Ingested formats normalized to WebP thumbnail, medium, and large tiers.
            </p>

            <div className="h-44 w-full relative flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={68}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`pie-cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-[#737373]">No ingestion events recorded</div>
              )}
              {pieData.length > 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold font-display text-[#171717] dark:text-white tracking-tight">
                    {totalFormatCount}
                  </span>
                  <span className="text-[9px] text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider font-sans">
                    Total Files
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-wrap gap-2 justify-center">
            {pieData.map((d) => (
              <div
                key={d.name}
                className="flex items-center space-x-1.5 px-2 py-1 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] text-[11px]"
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="font-mono text-[#171717] dark:text-white font-medium">{d.name}</span>
                <span className="text-[#737373] dark:text-[#A1A1AA] font-mono">({d.value})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Ingestion Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-emerald-500 flex-shrink-0" strokeWidth={1.75} />
            <h3 className="font-display font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              Recent Ingestion Stream
            </h3>
          </div>
          <span className="text-xs font-mono text-[#737373] dark:text-[#A1A1AA]">
            {recentImages.length} items logged
          </span>
        </div>

        {recentImages.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/[0.05] dark:border-white/[0.06] text-[#737373] dark:text-[#A1A1AA] font-medium uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-5 py-3">File Name</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Original Size</th>
                  <th className="px-5 py-3">Generated WebP</th>
                  <th className="px-5 py-3">Savings</th>
                  <th className="px-5 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {recentImages.slice(0, 5).map((img) => {
                  const badge = getStatusBadge(img.status);
                  const optSize = img.versions?.large?.size || img.versions?.medium?.size;

                  return (
                    <tr
                      key={img.id}
                      onClick={() => onSelectImage(img)}
                      className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/[0.04] dark:bg-white/[0.06] flex-shrink-0 border border-black/[0.06] dark:border-white/[0.08]">
                            {img.versions?.thumbnail?.url || img.originalUrl ? (
                              <img
                                src={img.versions?.thumbnail?.url || img.originalUrl}
                                alt={img.filename}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-[#A1A1AA]">
                                IMG
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#171717] dark:text-white truncate max-w-[200px] sm:max-w-[280px]">
                              {img.filename}
                            </p>
                            <p className="text-[10px] font-mono text-[#737373] dark:text-[#A1A1AA] truncate">
                              {img.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          <span>{badge.label}</span>
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-mono text-[#737373] dark:text-[#A1A1AA] whitespace-nowrap">
                        {formatBytes(img.originalSize)}
                      </td>

                      <td className="px-5 py-3.5 font-mono text-[#737373] dark:text-[#A1A1AA] whitespace-nowrap">
                        {optSize ? formatBytes(optSize) : '—'}
                      </td>

                      <td className="px-5 py-3.5 font-mono whitespace-nowrap">
                        {img.savingsPercent ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            -{img.savingsPercent}%
                          </span>
                        ) : (
                          <span className="text-[#A1A1AA]">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center space-x-1 text-xs text-[#2563EB] hover:text-[#1D4ED8] font-medium">
                          <span>View</span>
                          <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-[#737373] dark:text-[#A1A1AA]">
            No images uploaded yet. Drop an image into the upload tab to begin processing.
          </div>
        )}
      </div>

    </div>
  );
};
