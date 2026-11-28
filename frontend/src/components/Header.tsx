import React, { useState, useRef, useEffect } from 'react';
import {
  Layers,
  Moon,
  Sun,
  UploadCloud,
  LayoutGrid,
  BarChart3,
  Settings2,
  Cpu,
  LogOut,
  Shield,
  ChevronDown,
} from 'lucide-react';
import { AuthUser, AwsConfig, ViewTab } from '../types';

interface HeaderProps {
  currentTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  awsConfig: AwsConfig;
  onOpenAwsConfig: () => void;
  onOpenArchitecture: () => void;
  user: AuthUser | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  isDark,
  onToggleTheme,
  awsConfig,
  onOpenAwsConfig,
  onOpenArchitecture,
  user,
  onLogout,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-apple-dark/80 border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-apple-blue to-blue-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-lg tracking-tight text-neutral-900 dark:text-white">
                  CloudOptix
                </span>
                <span className="text-[11px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-blue-50 text-apple-blue dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/40">
                  Serverless
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 hidden sm:block">
                Event-Driven S3 & Lambda Image Pipeline
              </p>
            </div>
          </div>

          {/* Navigation Tabs (Apple Segmented Control) */}
          <nav className="flex items-center bg-neutral-100/90 dark:bg-neutral-800/80 p-1 rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50">
            <button
              onClick={() => onTabChange('dashboard')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentTab === 'dashboard'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onTabChange('gallery')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentTab === 'gallery'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Gallery</span>
            </button>

            <button
              onClick={() => onTabChange('upload')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentTab === 'upload'
                  ? 'bg-apple-blue text-white shadow-sm shadow-blue-500/20'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload</span>
            </button>
          </nav>

          {/* Controls & User Profile */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* AWS Architecture Info Button */}
            <button
              onClick={onOpenArchitecture}
              title="View AWS Serverless Architecture"
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors border border-neutral-200 dark:border-neutral-700"
            >
              <Cpu className="w-3.5 h-3.5 text-apple-blue" />
              <span>Architecture</span>
            </button>

            {/* Cloud Mode Badge / Toggle */}
            <button
              onClick={onOpenAwsConfig}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                awsConfig.mode === 'live'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
              }`}
              title="Click to configure AWS connection"
            >
              <span className={`w-2 h-2 rounded-full ${awsConfig.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
              <span className="capitalize">{awsConfig.mode === 'live' ? 'AWS Live' : 'Simulator'}</span>
              <Settings2 className="w-3 h-3 opacity-60 ml-0.5" />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle Theme"
              className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-600" />}
            </button>

            {/* User Profile & Menu */}
            {user && (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className="flex items-center space-x-2 pl-2 pr-2.5 py-1 rounded-2xl bg-neutral-100 dark:bg-neutral-800/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-700/80 border border-neutral-200/60 dark:border-neutral-700/60 transition-colors"
                >
                  <div className="w-7 h-7 rounded-xl overflow-hidden bg-apple-blue flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{user.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-medium text-neutral-900 dark:text-white leading-tight truncate max-w-[100px]">
                      {user.name.split(' ')[0]}
                    </p>
                    <p className="text-[10px] text-neutral-400 leading-tight">
                      {user.role === 'Cloud Architect' ? 'Architect' : user.role === 'DevOps Engineer' ? 'DevOps' : 'Guest'}
                    </p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-neutral-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-apple-darkcard rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                      <p className="font-semibold text-xs text-neutral-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {user.email}
                      </p>
                      <div className="mt-1.5 inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-apple-blue dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/40">
                        <Shield className="w-2.5 h-2.5" />
                        <span>{user.role}</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenArchitecture();
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-xs rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left transition-colors"
                      >
                        <Cpu className="w-3.5 h-3.5 text-apple-blue" />
                        <span>View Architecture</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAwsConfig();
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-xs rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left transition-colors"
                      >
                        <Settings2 className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Cloud Settings</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-neutral-100 dark:border-neutral-800">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2 text-xs rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left font-medium transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
