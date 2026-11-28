import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Settings2, CircleCheck, RefreshCw, Database, Zap } from 'lucide-react';
import { AwsConfig } from '../types';
import { saveAwsConfig } from '../services/api';
import { simulator } from '../services/imageSimulator';

interface AwsConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AwsConfig;
  onConfigChange: (newConfig: AwsConfig) => void;
  onResetData: () => void;
}

export const AwsConfigModal: React.FC<AwsConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onConfigChange,
  onResetData,
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<'simulator' | 'live'>(config.mode);
  const [apiEndpoint, setApiEndpoint] = useState<string>(config.apiEndpoint);
  const [s3BucketName, setS3BucketName] = useState<string>(config.s3BucketName);
  const [awsRegion, setAwsRegion] = useState<string>(config.awsRegion || 'us-east-1');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = () => {
    const updated: AwsConfig = {
      mode,
      apiEndpoint: apiEndpoint.trim(),
      s3BucketName: s3BucketName.trim(),
      awsRegion: awsRegion.trim(),
    };
    saveAwsConfig(updated);
    onConfigChange(updated);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-md rounded-2xl border border-white/80 dark:border-white/[0.1] shadow-overlay p-6 space-y-5 text-xs bg-white/90 dark:bg-[#12131A]/95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="flex items-center space-x-2">
            <motion.div whileHover={{ rotate: 20 }} transition={{ duration: 0.2 }}>
              <Settings2 className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} />
            </motion.div>
            <h3 className="font-display font-semibold text-sm text-[#171717] dark:text-white">
              Cloud Runtime Configuration
            </h3>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            onClick={onClose}
            className="p-1 rounded-xl text-[#737373] hover:text-[#171717] dark:hover:text-white"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </motion.button>
        </div>

        {/* Mode Selector */}
        <div className="space-y-2">
          <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
            Execution Engine
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('simulator')}
              className={`p-3 rounded-xl border text-left transition-all ${
                mode === 'simulator'
                  ? 'border-[#2563EB] bg-blue-500/10 text-[#2563EB] shadow-sm'
                  : 'border-black/[0.06] dark:border-white/[0.08] text-[#737373] hover:bg-black/[0.02]'
              }`}
            >
              <div className="flex items-center space-x-1.5 font-semibold text-xs text-[#171717] dark:text-white">
                <Zap className="w-3.5 h-3.5 text-blue-500" />
                <span>Simulator</span>
              </div>
              <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA] mt-1">
                Client-side event pipeline & Canvas WebP engine.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('live')}
              className={`p-3 rounded-xl border text-left transition-all ${
                mode === 'live'
                  ? 'border-emerald-600 bg-emerald-500/10 text-emerald-600 shadow-sm'
                  : 'border-black/[0.06] dark:border-white/[0.08] text-[#737373] hover:bg-black/[0.02]'
              }`}
            >
              <div className="flex items-center space-x-1.5 font-semibold text-xs text-[#171717] dark:text-white">
                <Database className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} />
                <span>Live AWS</span>
              </div>
              <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA] mt-1">
                Direct S3 Presigned URLs + AWS Lambda.
              </p>
            </button>
          </div>
        </div>

        {/* Live AWS Fields */}
        {mode === 'live' && (
          <div className="space-y-3 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
            <div>
              <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                API Gateway Endpoint
              </label>
              <input
                type="text"
                placeholder="https://xxx.execute-api.us-east-1.amazonaws.com/prod"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-xs font-mono text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                S3 Bucket Name
              </label>
              <input
                type="text"
                placeholder="cloudoptix-images-prod"
                value={s3BucketName}
                onChange={(e) => setS3BucketName(e.target.value)}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-xs font-mono text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                AWS Region
              </label>
              <input
                type="text"
                placeholder="us-east-1"
                value={awsRegion}
                onChange={(e) => setAwsRegion(e.target.value)}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-xs font-mono text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>
        )}

        {/* Demo Data Reset (when in simulator mode) */}
        {mode === 'simulator' && (
          <div className="pt-2 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">
              Reset demo images & stats
            </span>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                simulator.resetToSamples();
                onResetData();
              }}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-medium text-[#737373] hover:text-[#171717] dark:hover:text-white bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] transition-colors"
            >
              <RefreshCw className="w-3 h-3" strokeWidth={1.75} />
              <span>Reset State</span>
            </motion.button>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs text-[#737373] hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm transition-colors flex items-center space-x-1.5"
          >
            {savedSuccess ? (
              <>
                <CircleCheck className="w-3.5 h-3.5 text-white" strokeWidth={1.75} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Configuration</span>
            )}
          </motion.button>
        </div>

      </div>
    </div>
  );
};
