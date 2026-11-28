import React from 'react';
import {
  X,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Terminal,
} from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="bg-white dark:bg-[#121214] w-full max-w-3xl max-h-[90vh] rounded-xl border border-[#E5E7EB] dark:border-[#27272A] shadow-overlay flex flex-col overflow-hidden animate-in zoom-in-95 duration-100 text-xs">
        
        {/* Header */}
        <div className="px-5 py-3 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-[#2563EB]" />
            <h3 className="font-semibold text-sm text-[#171717] dark:text-white">
              Serverless Architecture & Event Flow
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#737373] hover:text-[#171717] dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-[#737373] dark:text-[#A1A1AA]">
          
          {/* Step Sequence */}
          <div className="space-y-2">
            <h4 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              Event-Driven Pipeline Lifecycle
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#18181B] space-y-1">
                <span className="font-mono text-[10px] text-[#2563EB] font-bold">01 / INGEST</span>
                <p className="font-medium text-[#171717] dark:text-white text-xs">Presigned PUT</p>
                <p className="text-[11px] text-[#737373]">Browser streams raw asset directly to S3 originals/.</p>
              </div>

              <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#18181B] space-y-1">
                <span className="font-mono text-[10px] text-[#4F46E5] font-bold">02 / TRIGGER</span>
                <p className="font-medium text-[#171717] dark:text-white text-xs">S3 Notification</p>
                <p className="text-[11px] text-[#737373]">ObjectCreated dispatches async event to Lambda.</p>
              </div>

              <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#18181B] space-y-1">
                <span className="font-mono text-[10px] text-[#16A34A] font-bold">03 / TRANSFORM</span>
                <p className="font-medium text-[#171717] dark:text-white text-xs">Pillow Resizing</p>
                <p className="text-[11px] text-[#737373]">Generates 150px, 500px, 1200px WebP outputs in memory.</p>
              </div>

              <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#18181B] space-y-1">
                <span className="font-mono text-[10px] text-[#059669] font-bold">04 / PERSIST</span>
                <p className="font-medium text-[#171717] dark:text-white text-xs">S3 & DynamoDB</p>
                <p className="text-[11px] text-[#737373]">Uploads to processed/ and records COMPLETED status.</p>
              </div>
            </div>
          </div>

          {/* Loop Prevention Rule */}
          <div className="p-3.5 rounded border border-amber-500/20 bg-amber-500/5 text-xs space-y-1">
            <div className="flex items-center space-x-1.5 text-amber-600 dark:text-amber-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Infinite Lambda Invocation Loop Prevention</span>
            </div>
            <p className="text-[#737373] text-[11px]">
              Notification rules are strictly bounded to the <code className="font-mono text-[#171717] dark:text-white">originals/</code> prefix. The Python Lambda function enforces a strict guard clause (<code className="font-mono">if not key.startswith("originals/"): return</code>) and writes outputs solely into <code className="font-mono">processed/</code> subfolders.
            </p>
          </div>

          {/* S3 Tree */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              S3 Storage Hierarchy
            </h4>
            <div className="p-3 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#18181B] text-[#EDEDED] font-mono text-[11px] overflow-x-auto">
              <pre>{`s3://cloudoptix-images-prod/
├── originals/
│   └── {image_id}/sample.jpg       # Raw master image
└── processed/
    ├── thumbnails/{image_id}.webp  # 150 × 150 px (quality 80)
    ├── medium/{image_id}.webp      # max 500 × 500 px (quality 82)
    └── large/{image_id}.webp       # max 1200 × 1200 px (quality 85)`}</pre>
            </div>
          </div>

          {/* SAM Deployment */}
          <div className="space-y-1.5">
            <h4 className="font-medium text-xs text-[#171717] dark:text-white uppercase tracking-wider">
              Deployment Command
            </h4>
            <div className="p-2.5 rounded border border-[#E5E7EB] dark:border-[#27272A] bg-[#18181B] text-[#EDEDED] font-mono text-[11px]">
              <code>cd infrastructure && sam build --use-container && sam deploy --guided</code>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded text-xs font-medium bg-[#171717] dark:bg-white text-white dark:text-[#171717] transition-colors"
          >
            Dismiss
          </button>
        </div>

      </div>
    </div>
  );
};
