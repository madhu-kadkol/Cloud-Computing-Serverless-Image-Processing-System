import React from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Workflow,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Terminal,
  ArrowRight,
  Database,
  Cloud,
  FileCode,
  CircleCheck,
} from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const pipelineNodes = [
    {
      step: '01',
      title: 'React Client',
      subtitle: 'Browser Presigned PUT',
      desc: 'Direct multi-part stream to S3 originals folder',
      icon: Cloud,
      color: 'text-blue-500',
      badge: 'Frontend',
    },
    {
      step: '02',
      title: 'API Gateway',
      subtitle: 'REST Endpoint',
      desc: 'POST /upload-url HMAC SHA256 authorization',
      icon: Zap,
      color: 'text-amber-500',
      badge: 'Auth & Proxy',
    },
    {
      step: '03',
      title: 'Amazon S3',
      subtitle: 'originals/{id}/',
      desc: 'Raw master upload dispatches s3:ObjectCreated',
      icon: Layers,
      color: 'text-red-500',
      badge: 'Object Store',
    },
    {
      step: '04',
      title: 'AWS Lambda',
      subtitle: 'Python 3.12 Handler',
      desc: 'Triggered asynchronously with invocation recursion guard',
      icon: Cpu,
      color: 'text-orange-500',
      badge: 'Serverless',
    },
    {
      step: '05',
      title: 'Pillow Engine',
      subtitle: 'Lanczos Resampling',
      desc: 'Generates 150px, 500px, 1200px WebP in-memory',
      icon: FileCode,
      color: 'text-purple-500',
      badge: 'Transform',
    },
    {
      step: '06',
      title: 'S3 Processed',
      subtitle: 'processed/ WebP Tiers',
      desc: 'Thumbnails, medium & large tiered distribution',
      icon: CircleCheck,
      color: 'text-emerald-500',
      badge: 'CDN Ready',
    },
    {
      step: '07',
      title: 'DynamoDB',
      subtitle: 'Metadata & Status',
      desc: 'Stores image dimensions, sizes, and COMPLETED status',
      icon: Database,
      color: 'text-indigo-500',
      badge: 'NoSQL Data',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-4xl max-h-[90vh] rounded-2xl border border-white/80 dark:border-white/[0.1] shadow-overlay flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 text-xs bg-white/90 dark:bg-[#12131A]/95">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-[#2563EB] flex items-center justify-center">
              <Workflow className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[#171717] dark:text-white">
                Serverless Architecture & Event Flow
              </h3>
              <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">
                Full event-driven pipeline diagram from ingestion to persistence
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#737373] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </motion.button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-[#737373] dark:text-[#A1A1AA]">
          
          {/* Visual Node Flow */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              Connected Pipeline Nodes
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {pipelineNodes.map((node, i) => {
                const Icon = node.icon;
                return (
                  <div
                    key={node.step}
                    className="glass-card p-4 rounded-xl border border-black/[0.06] dark:border-white/[0.08] relative space-y-2 hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-[#2563EB] dark:text-blue-400">
                        {node.step}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-[#737373] dark:text-[#A1A1AA]">
                        {node.badge}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Icon className={`w-4 h-4 ${node.color}`} />
                      <p className="font-semibold text-xs text-[#171717] dark:text-white truncate">
                        {node.title}
                      </p>
                    </div>

                    <p className="font-mono text-[10px] text-[#2563EB] dark:text-blue-400">
                      {node.subtitle}
                    </p>

                    <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA] leading-relaxed">
                      {node.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Loop Prevention Rule */}
          <div className="p-4 rounded-xl glass-subtle border border-amber-500/20 bg-amber-500/[0.05] space-y-1.5">
            <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-semibold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Infinite Lambda Invocation Loop Prevention</span>
            </div>
            <p className="text-[#737373] dark:text-[#A1A1AA] text-xs leading-relaxed">
              S3 bucket notifications are strictly constrained to trigger only on the <code className="font-mono text-[#171717] dark:text-white px-1 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06]">originals/</code> prefix. The Python Lambda function inspects every incoming event key with an immutable guard clause:
              <br />
              <code className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 block my-1">
                if not key.startswith("originals/"): return # discard recursive trigger
              </code>
              All transformed WebP variants are strictly saved to <code className="font-mono text-[#171717] dark:text-white px-1 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06]">processed/</code>, guaranteeing zero recursion.
            </p>
          </div>

          {/* S3 Storage Hierarchy */}
          <div className="space-y-2">
            <h4 className="font-semibold text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              S3 Storage Hierarchy
            </h4>
            <div className="p-4 rounded-xl glass-panel bg-[#12131A]/95 text-[#EDEDED] font-mono text-[11px] overflow-x-auto border border-black/[0.06] dark:border-white/[0.08]">
              <pre>{`s3://cloudoptix-image-bucket/
├── originals/
│   └── {image_id}/{filename}            # Original incoming master file
└── processed/
    ├── thumbnails/{image_id}.webp       # 150 × 150 px (quality 80)
    ├── medium/{image_id}.webp           # max 500 × 500 px (quality 82)
    └── large/{image_id}.webp            # max 1200 × 1200 px (quality 85)`}</pre>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px] text-[#737373]">
          <span>Infrastructure: AWS SAM template.yaml / AWS CDK compatible</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] text-[#171717] dark:text-white transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
