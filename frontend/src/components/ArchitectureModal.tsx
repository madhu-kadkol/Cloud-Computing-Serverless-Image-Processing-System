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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-apple-darkcard w-full max-w-4xl max-h-[90vh] rounded-4xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-apple-blue flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-neutral-900 dark:text-white">
                Serverless System Architecture & Cloud Design
              </h3>
              <p className="text-xs text-neutral-400">
                100% Serverless, Event-Driven AWS Architecture
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 text-neutral-700 dark:text-neutral-300 text-xs sm:text-sm">
          
          {/* Visual Workflow Flowchart */}
          <div className="p-5 rounded-3xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h4 className="font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
              <Zap className="w-4 h-4 text-apple-blue" />
              <span>End-to-End Processing Flow</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 space-y-1">
                <span className="font-bold text-apple-blue font-mono">STEP 1</span>
                <p className="font-semibold text-neutral-900 dark:text-white">Presigned URL</p>
                <p className="text-neutral-500 text-[11px]">
                  Client requests temporary SigV4 URL via <code>POST /upload-url</code>.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 space-y-1">
                <span className="font-bold text-indigo-500 font-mono">STEP 2</span>
                <p className="font-semibold text-neutral-900 dark:text-white">Direct S3 Upload</p>
                <p className="text-neutral-500 text-[11px]">
                  Browser PUTs directly to <code>originals/&#123;id&#125;/photo.jpg</code>. No server proxy.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 space-y-1">
                <span className="font-bold text-purple-500 font-mono">STEP 3</span>
                <p className="font-semibold text-neutral-900 dark:text-white">Lambda & Pillow</p>
                <p className="text-neutral-500 text-[11px]">
                  S3 triggers Python 3.12 Lambda. Resizes into 3 WebP sizes (150px, 500px, 1200px).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 space-y-1">
                <span className="font-bold text-emerald-500 font-mono">STEP 4</span>
                <p className="font-semibold text-neutral-900 dark:text-white">DynamoDB Update</p>
                <p className="text-neutral-500 text-[11px]">
                  Saves optimized sizes, compression % and marks status <code>COMPLETED</code>.
                </p>
              </div>
            </div>
          </div>

          {/* Loop Prevention Safeguard */}
          <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-neutral-800 dark:text-neutral-200 space-y-2">
            <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-semibold">
              <ShieldCheck className="w-5 h-5" />
              <span>Recursive Lambda Invocation Loop Prevention</span>
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              When AWS Lambda writes processed images back to the same S3 bucket, a naive notification
              rule would trigger another Lambda invocation, causing an infinite billing loop. This system prevents recursion using a two-tier guarantee:
            </p>
            <ul className="list-disc list-inside text-xs text-neutral-600 dark:text-neutral-400 space-y-1">
              <li>
                <strong>S3 Key Prefix Filter:</strong> The S3 event notification only fires on keys matching{' '}
                <code className="text-neutral-900 dark:text-white font-mono">originals/</code>.
              </li>
              <li>
                <strong>Strict In-Code Guard:</strong> The Python handler executes{' '}
                <code className="text-neutral-900 dark:text-white font-mono">if not key.startswith("originals/"): return</code>.
              </li>
              <li>
                <strong>Isolated Output Prefixes:</strong> Resized images are written exclusively to{' '}
                <code className="text-neutral-900 dark:text-white font-mono">processed/thumbnails/</code>,{' '}
                <code className="text-neutral-900 dark:text-white font-mono">processed/medium/</code>, and{' '}
                <code className="text-neutral-900 dark:text-white font-mono">processed/large/</code>.
              </li>
            </ul>
          </div>

          {/* S3 Storage Layout */}
          <div className="space-y-3">
            <h4 className="font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-apple-blue" />
              <span>S3 Bucket Structure</span>
            </h4>
            <div className="p-4 rounded-2xl bg-neutral-900 text-neutral-200 font-mono text-xs overflow-x-auto">
              <pre>{`s3://cloudoptix-images-prod/
├── originals/
│   └── {image_id}/
│       └── photo.jpg               # Unaltered raw upload (up to 25MB)
└── processed/
    ├── thumbnails/
    │   └── {image_id}.webp         # 150 × 150 px, WebP quality=80
    ├── medium/
    │   └── {image_id}.webp         # max 500 × 500 px, WebP quality=82
    └── large/
        └── {image_id}.webp         # max 1200 × 1200 px, WebP quality=85`}</pre>
            </div>
          </div>

          {/* Quick Deployment Guide */}
          <div className="space-y-3">
            <h4 className="font-semibold text-neutral-900 dark:text-white flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-apple-blue" />
              <span>One-Click AWS SAM Deployment</span>
            </h4>
            <div className="p-4 rounded-2xl bg-neutral-900 text-neutral-200 font-mono text-xs space-y-2">
              <p className="text-neutral-400"># 1. Build using container (packages Pillow C-extensions):</p>
              <p className="text-emerald-400 font-semibold">cd infrastructure && sam build --use-container</p>
              <p className="text-neutral-400"># 2. Deploy infrastructure to AWS:</p>
              <p className="text-emerald-400 font-semibold">sam deploy --guided</p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-apple-blue hover:bg-apple-blue-hover text-white transition-colors"
          >
            Got it
          </button>
        </div>

      </div>
    </div>
  );
};
