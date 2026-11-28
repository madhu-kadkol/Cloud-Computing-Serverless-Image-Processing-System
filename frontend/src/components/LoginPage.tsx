import React, { useState } from 'react';
import {
  Layers,
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Sun,
  Moon,
  Sparkles,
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
          throw new Error('Please fill in both email and password.');
        }
        const user = await loginWithEmail(email, password);
        onLoginSuccess(user);
      } else {
        if (!name.trim() || !email.trim() || !password.trim()) {
          throw new Error('Please fill in your name, email, and password.');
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
      setError(err.message || 'Preset login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-apple-50 dark:bg-apple-dark text-apple-500 dark:text-neutral-100 transition-colors duration-200">
      
      {/* Dynamic Animated Background with Aurora Blobs & Serverless Particles */}
      <AnimatedBackground />

      {/* Top Bar with Brand & Theme Switcher */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-apple-blue to-blue-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-lg tracking-tight text-neutral-900 dark:text-white">
                CloudOptix
              </span>
              <span className="text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full bg-blue-50 text-apple-blue dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/40">
                Serverless Auth
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 hidden sm:block">
              S3 Event-Driven Processing Platform
            </p>
          </div>
        </div>

        <button
          onClick={onToggleTheme}
          aria-label="Toggle Theme"
          className="p-2.5 rounded-2xl bg-white/70 dark:bg-neutral-800/70 backdrop-blur-md border border-neutral-200/80 dark:border-neutral-700/80 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white shadow-subtle transition-all"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[440px] bg-white/85 dark:bg-apple-darkcard/85 backdrop-blur-2xl rounded-4xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xl p-7 sm:p-9 space-y-6 animate-in zoom-in-95 duration-300">
          
          {/* Header & Mode Switcher */}
          <div className="space-y-3 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
              {mode === 'signin' ? 'Welcome Back' : 'Create CloudOptix Account'}
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {mode === 'signin'
                ? 'Sign in to access your event-driven S3 image processing workspace.'
                : 'Get started with serverless multi-resolution image optimization.'}
            </p>

            {/* Segmented Control */}
            <div className="inline-flex bg-neutral-100 dark:bg-neutral-800/80 p-1 rounded-2xl border border-neutral-200/60 dark:border-neutral-700/60 w-full text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`flex-1 py-1.5 rounded-xl font-medium transition-all ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center space-x-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {mode === 'signup' && (
              <div className="space-y-1">
                <label className="block font-medium text-neutral-700 dark:text-neutral-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    required
                    placeholder="Sarah Connor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 text-xs"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block font-medium text-neutral-700 dark:text-neutral-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block font-medium text-neutral-700 dark:text-neutral-300">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('••••••••••••');
                      setError('Demo password pre-filled. Click Sign In to continue.');
                    }}
                    className="text-[11px] text-apple-blue hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-neutral-100/80 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-apple-blue/30 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl font-semibold text-white bg-apple-blue hover:bg-apple-blue-hover shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 mt-2 text-xs"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In to Dashboard' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo Quick Login Presets */}
          <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span className="font-semibold uppercase tracking-wider">Quick Demo Profiles</span>
              <span className="flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>1-Click Test</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreset('architect')}
                disabled={isLoading}
                className="p-2 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-neutral-200/60 dark:border-neutral-700/60 text-left transition-all group disabled:opacity-50"
              >
                <div className="w-7 h-7 rounded-xl overflow-hidden mb-1.5 border border-neutral-200 dark:border-neutral-700">
                  <img src={DEMO_USERS.architect.avatar} alt="Sarah" className="w-full h-full object-cover" />
                </div>
                <p className="font-semibold text-neutral-900 dark:text-white text-[11px] truncate">
                  Sarah C.
                </p>
                <p className="text-[10px] text-neutral-400 truncate">Architect</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('devops')}
                disabled={isLoading}
                className="p-2 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-neutral-200/60 dark:border-neutral-700/60 text-left transition-all group disabled:opacity-50"
              >
                <div className="w-7 h-7 rounded-xl overflow-hidden mb-1.5 border border-neutral-200 dark:border-neutral-700">
                  <img src={DEMO_USERS.devops.avatar} alt="Alex" className="w-full h-full object-cover" />
                </div>
                <p className="font-semibold text-neutral-900 dark:text-white text-[11px] truncate">
                  Alex R.
                </p>
                <p className="text-[10px] text-neutral-400 truncate">DevOps</p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('guest')}
                disabled={isLoading}
                className="p-2 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-neutral-200/60 dark:border-neutral-700/60 text-left transition-all group disabled:opacity-50"
              >
                <div className="w-7 h-7 rounded-xl overflow-hidden mb-1.5 border border-neutral-200 dark:border-neutral-700">
                  <img src={DEMO_USERS.guest.avatar} alt="Guest" className="w-full h-full object-cover" />
                </div>
                <p className="font-semibold text-neutral-900 dark:text-white text-[11px] truncate">
                  Reviewer
                </p>
                <p className="text-[10px] text-neutral-400 truncate">Demo Guest</p>
              </button>
            </div>
          </div>

          {/* Security Badge */}
          <div className="pt-2 flex items-center justify-center space-x-1.5 text-[11px] text-neutral-400 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>AWS IAM SigV4 • S3 Event-Driven • Zero Secrets Stored</span>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-xs text-neutral-400">
        <p>CloudOptix Serverless Image Processing System • Apple-Inspired SaaS Architecture</p>
      </footer>

    </div>
  );
};
