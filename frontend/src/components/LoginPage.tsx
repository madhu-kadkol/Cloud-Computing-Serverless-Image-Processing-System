import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Layers,
  Lock,
  Mail,
  UserRound,
  ArrowRight,
  Eye,
  EyeOff,
  CircleAlert,
  RefreshCw,
  Sun,
  Moon,
  Sparkles,
  ShieldCheck,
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
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#0B0C10] text-[#171717] dark:text-[#EDEDED] transition-colors duration-150 overflow-hidden">
      
      {/* Ambient Frosted Background */}
      <AnimatedBackground />

      {/* Top Header */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#60A5FA] p-[1px] shadow-sm">
            <div className="w-full h-full rounded-[11px] bg-white dark:bg-[#12131A] flex items-center justify-center">
              <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
          </div>
          <span className="font-semibold text-sm tracking-tight text-[#171717] dark:text-white">
            CloudOptix
          </span>
          <span className="text-[11px] text-[#737373] dark:text-[#A1A1AA] border-l border-black/[0.08] dark:border-white/[0.08] pl-2.5">
            Serverless Studio
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-xl glass-subtle text-[#737373] hover:text-[#171717] dark:hover:text-white transition-colors"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>
      </header>

      {/* Center Auth Card */}
      <main className="relative z-10 w-full max-w-md mx-auto px-4 py-8">
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/80 dark:border-white/[0.1] shadow-overlay space-y-6 bg-white/80 dark:bg-[#12131A]/85 backdrop-blur-2xl">
          
          {/* Header Title */}
          <div className="text-center space-y-1">
            <h1 className="text-xl font-bold font-display tracking-tight text-[#171717] dark:text-white">
              {mode === 'signin' ? 'Sign in to CloudOptix' : 'Create workspace account'}
            </h1>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Event-driven serverless image processing & optimization studio
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 flex items-center space-x-2 text-xs">
              <CircleAlert className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" strokeWidth={1.75} />
                  <input
                    type="text"
                    required
                    placeholder="Sarah Connor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider block mb-1">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider block mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717] dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl font-medium text-xs bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In to Workspace' : 'Create Account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </>
              )}
            </motion.button>
          </form>

          {/* Quick Demo Role Presets */}
          <div className="space-y-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
            <p className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider text-center">
              Or quick launch with role preset
            </p>
            <div className="grid grid-cols-3 gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleSelectPreset('architect')}
                className="p-2 rounded-xl glass-subtle text-left hover:border-[#2563EB]/40 transition-colors"
              >
                <div className="flex items-center space-x-1 text-[11px] font-semibold text-[#171717] dark:text-white truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500" strokeWidth={1.75} />
                  <span>Architect</span>
                </div>
                <p className="text-[9px] text-[#737373] dark:text-[#A1A1AA] truncate">Lead Admin</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleSelectPreset('devops')}
                className="p-2 rounded-xl glass-subtle text-left hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center space-x-1 text-[11px] font-semibold text-[#171717] dark:text-white truncate">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} />
                  <span>DevOps</span>
                </div>
                <p className="text-[9px] text-[#737373] dark:text-[#A1A1AA] truncate">Infra Eng</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleSelectPreset('guest')}
                className="p-2 rounded-xl glass-subtle text-left hover:border-purple-500/40 transition-colors"
              >
                <div className="flex items-center space-x-1 text-[11px] font-semibold text-[#171717] dark:text-white truncate">
                  <UserRound className="w-3.5 h-3.5 text-purple-500" strokeWidth={1.75} />
                  <span>Guest</span>
                </div>
                <p className="text-[9px] text-[#737373] dark:text-[#A1A1AA] truncate">Read-Only</p>
              </motion.button>
            </div>
          </div>

          {/* Toggle sign in / sign up */}
          <div className="text-center pt-2 text-xs">
            {mode === 'signin' ? (
              <p className="text-[#737373]">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  Create one
                </button>
              </p>
            ) : (
              <p className="text-[#737373]">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-[11px] text-[#737373]">
        CloudOptix Serverless Image Processing • Amazon S3, AWS Lambda, Python 3.12, DynamoDB
      </footer>

    </div>
  );
};
