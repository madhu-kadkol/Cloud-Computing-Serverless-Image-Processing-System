import React, { useState } from 'react';
import { X, Sliders, CheckCircle2, RotateCcw } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="bg-white dark:bg-[#121214] w-full max-w-md rounded-xl border border-[#E5E7EB] dark:border-[#27272A] shadow-overlay p-6 space-y-5 text-xs">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#27272A]">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-[#2563EB]" />
            <h3 className="font-semibold text-sm text-[#171717] dark:text-white">
              Cloud Runtime Configuration
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#737373] hover:text-[#171717] dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="space-y-2">
          <label className="text-[11px] font-medium text-[#737373] uppercase tracking-wider">
            Execution Engine
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('simulator')}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                mode === 'simulator'
                  ? 'border-[#2563EB] bg-blue-500/5 text-[#2563EB]'
                  : 'border-[#E5E7EB] dark:border-[#27272A] text-[#737373]'
              }`}
            >
              <div className="font-medium text-xs text-[#171717] dark:text-white">
                Simulator
              </div>
              <p className="text-[11px] text-[#737373] mt-0.5">
                Client-side Lambda & S3 event pipeline.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('live')}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                mode === 'live'
                  ? 'border-emerald-600 bg-emerald-500/5 text-emerald-600'
                  : 'border-[#E5E7EB] dark:border-[#27272A] text-[#737373]'
              }`}
            >
              <div className="font-medium text-xs text-[#171717] dark:text-white">
                Live AWS
              </div>
              <p className="text-[11px] text-[#737373] mt-0.5">
                AWS API Gateway, S3 & Lambda.
              </p>
            </button>
          </div>
        </div>

        {/* Live AWS Inputs */}
        <div className={`space-y-3 ${mode === 'simulator' ? 'opacity-50 pointer-events-none' : ''}`}>
          <div>
            <label className="block text-[11px] font-medium text-[#737373] mb-1">
              API Gateway Endpoint URL
            </label>
            <input
              type="url"
              placeholder="https://xxxxxx.execute-api.us-east-1.amazonaws.com"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-md text-xs bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-mono focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-[#737373] mb-1">
                S3 Bucket Name
              </label>
              <input
                type="text"
                placeholder="cloudoptix-images-prod"
                value={s3BucketName}
                onChange={(e) => setS3BucketName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md text-xs bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-mono focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#737373] mb-1">
                Region
              </label>
              <input
                type="text"
                placeholder="us-east-1"
                value={awsRegion}
                onChange={(e) => setAwsRegion(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md text-xs bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] font-mono focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              simulator.resetToSamples();
              onResetData();
              onClose();
            }}
            className="flex items-center space-x-1 text-[11px] text-[#737373] hover:text-[#171717] dark:hover:text-white"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Demo Data</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5E7EB] dark:border-[#27272A] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors"
            >
              {savedSuccess ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
