import React, { useState } from 'react';
import {
  Layers,
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { AuthUser } from '../types';
import {
  loginWithEmail,
  loginWithPreset,
  signUpWithEmail,
  DEMO_USERS,
} from '../services/auth';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  isDark,
  onToggleTheme,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState<string>('sarah.connor@cloudoptix.io');
  const [password, setPassword] = useState<string>('••••••••••••');
  const [name, setName] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter your email and password.');
        }
        const user = await loginWithEmail(email, password);
        onLoginSuccess(user);
      } else {
        if (!name.trim() || !email.trim() || !password.trim()) {
          throw new Error('Please complete all required fields.');
        }
        const user = await signUpWithEmail(name, email, password);
        onLoginSuccess(user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = async (presetKey: 'architect' | 'devops' | 'guest') => {
    setError(null);
    setIsLoading(true);
    try {
      const user = await loginWithPreset(presetKey);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Preset authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-white dark:bg-[#09090B] text-[#171717] dark:text-[#EDEDED] transition-colors duration-150">
      
      {/* Restrained Background Grid */}
      <AnimatedBackground />

      {/* Top Header */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-6 h-16 flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#27272A]/80">
        <div className="flex items-center space-x-2.5">
          <div className="h-7 w-7 rounded-md bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center font-bold text-xs">
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-[#171717] dark:text-white">
            CloudOptix
          </span>
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA] border-l border-[#E5E7EB] dark:border-[#27272A] pl-2.5">
            Image Processing
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          aria-label="Toggle Theme"
          className="p-1.5 rounded-md text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Login Form */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[380px] bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] rounded-xl p-7 shadow-panel">
          
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-[#171717] dark:text-white tracking-tight">
              {mode === 'signin' ? 'Sign in to CloudOptix' : 'Create an account'}
            </h1>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
              {mode === 'signin'
                ? 'Serverless pipeline dashboard and S3 ingestion console.'
                : 'Start processing and optimizing media on AWS Lambda.'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-2.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {mode === 'signup' && (
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA]">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
                  <input
                    type="text"
                    required
                    placeholder="Sarah Connor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-md bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] text-xs transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA]">
                Email
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] text-xs transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-medium text-[#737373] dark:text-[#A1A1AA]">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('••••••••••••');
                      setError('Demo password applied. Click Continue to proceed.');
                    }}
                    className="text-[11px] text-[#2563EB] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-md bg-[#F8F9FA] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB] focus:border-[#2563EB] text-xs transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717] dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-1.5 py-2 px-3.5 rounded-md font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors disabled:opacity-50 text-xs shadow-subtle mt-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Continue' : 'Create account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Mode Switcher Link */}
          <div className="mt-4 text-center text-xs text-[#737373]">
            {mode === 'signin' ? (
              <span>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="text-[#2563EB] font-medium hover:underline"
                >
                  Sign up
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="text-[#2563EB] font-medium hover:underline"
                >
                  Sign in
                </button>
              </span>
            )}
          </div>

          {/* Quick Demo Access Bar */}
          <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#27272A]">
            <p className="text-[11px] font-medium text-[#737373] mb-2.5">
              Quick demo profiles:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreset('architect')}
                disabled={isLoading}
                className="px-2 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#27272A] hover:bg-[#F8F9FA] dark:hover:bg-[#18181B] text-left transition-colors"
              >
                <p className="font-medium text-[11px] text-[#171717] dark:text-[#EDEDED] truncate">
                  Sarah C.
                </p>
                <p className="text-[10px] text-[#737373] truncate">Architect</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('devops')}
                disabled={isLoading}
                className="px-2 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#27272A] hover:bg-[#F8F9FA] dark:hover:bg-[#18181B] text-left transition-colors"
              >
                <p className="font-medium text-[11px] text-[#171717] dark:text-[#EDEDED] truncate">
                  Alex R.
                </p>
                <p className="text-[10px] text-[#737373] truncate">DevOps</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('guest')}
                disabled={isLoading}
                className="px-2 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#27272A] hover:bg-[#F8F9FA] dark:hover:bg-[#18181B] text-left transition-colors"
              >
                <p className="font-medium text-[11px] text-[#171717] dark:text-[#EDEDED] truncate">
                  Reviewer
                </p>
                <p className="text-[10px] text-[#737373] truncate">Guest</p>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-[11px] text-[#737373] border-t border-[#E5E7EB] dark:border-[#27272A]/80">
        <span>AWS S3 • AWS Lambda • Python 3.12 Pillow • Amazon DynamoDB</span>
      </footer>

    </div>
  );
};
