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
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-apple-darkcard w-full max-w-lg rounded-4xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xl p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-apple-blue flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-neutral-900 dark:text-white">
                Cloud Architecture Settings
              </h3>
              <p className="text-xs text-neutral-400">
                Configure live AWS deployment or browser serverless simulator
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

        {/* Mode Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Operation Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('simulator')}
              className={`p-3 rounded-2xl border text-left transition-all ${
                mode === 'simulator'
                  ? 'border-apple-blue bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-apple-blue/20'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Interactive Simulator
                </span>
                <span className="w-2 h-2 rounded-full bg-apple-blue" />
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Simulates real S3 Presigned URLs + Lambda WebP Pillow pipeline directly in browser.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('live')}
              className={`p-3 rounded-2xl border text-left transition-all ${
                mode === 'live'
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Live AWS Cloud
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Connects to real AWS API Gateway (v2), S3 bucket, Lambda processor, and DynamoDB.
              </p>
            </button>
          </div>
        </div>

        {/* Live AWS Inputs (conditionally highlighted) */}
        <div className={`space-y-4 ${mode === 'simulator' ? 'opacity-60 pointer-events-none' : ''}`}>
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              API Gateway Base URL
            </label>
            <input
              type="url"
              placeholder="https://xxxxxx.execute-api.us-east-1.amazonaws.com"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 font-mono"
            />
            <p className="text-[10px] text-neutral-400 mt-1">
              Obtained after deploying the SAM template (output: <code className="text-apple-blue">ApiEndpoint</code>).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                S3 Bucket Name
              </label>
              <input
                type="text"
                placeholder="cloudoptix-images-prod"
                value={s3BucketName}
                onChange={(e) => setS3BucketName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                AWS Region
              </label>
              <input
                type="text"
                placeholder="us-east-1"
                value={awsRegion}
                onChange={(e) => setAwsRegion(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Reset Sample Data Button */}
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              simulator.resetToSamples();
              onResetData();
              onClose();
            }}
            className="flex items-center space-x-1.5 text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Images</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-semibold bg-apple-blue hover:bg-apple-blue-hover text-white shadow-sm shadow-blue-500/20 transition-all"
            >
              {savedSuccess ? <CheckCircle2 className="w-4 h-4 text-white" /> : null}
              <span>Save Configuration</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
