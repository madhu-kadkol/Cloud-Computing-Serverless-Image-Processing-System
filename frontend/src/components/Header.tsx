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
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-[#E5E7EB] dark:border-[#27272A] transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          
          {/* Left: Brand and Workspace Info */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2.5">
              <div className="h-6 w-6 rounded-md bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center font-bold text-xs shadow-subtle">
                <Layers className="h-3.5 w-3.5" />
              </div>
              <span className="font-semibold text-sm tracking-tight text-[#171717] dark:text-white">
                CloudOptix
              </span>
            </div>

            {/* Navigation Tabs (Linear / Vercel style tabs) */}
            <nav className="flex items-center space-x-1">
              <button
                onClick={() => onTabChange('dashboard')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentTab === 'dashboard'
                    ? 'text-[#171717] dark:text-white bg-neutral-100 dark:bg-[#1E1E22]'
                    : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-[#151518]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => onTabChange('gallery')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentTab === 'gallery'
                    ? 'text-[#171717] dark:text-white bg-neutral-100 dark:bg-[#1E1E22]'
                    : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-[#151518]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Gallery</span>
              </button>

              <button
                onClick={() => onTabChange('upload')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentTab === 'upload'
                    ? 'text-white bg-[#2563EB]'
                    : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-[#151518]'
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
            </nav>
          </div>

          {/* Right: Controls & User Profile */}
          <div className="flex items-center space-x-2">
            {/* Architecture Spec Button */}
            <button
              onClick={onOpenArchitecture}
              title="View Architecture Specification"
              className="hidden md:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#27272A]"
            >
              <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Architecture</span>
            </button>

            {/* Cloud Environment Indicator */}
            <button
              onClick={onOpenAwsConfig}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${
                awsConfig.mode === 'live'
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                  : 'bg-neutral-100 dark:bg-[#18181B] text-[#737373] dark:text-[#A1A1AA] border-[#E5E7EB] dark:border-[#27272A]'
              }`}
              title="AWS Runtime Configuration"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${awsConfig.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
              <span className="capitalize">{awsConfig.mode === 'live' ? 'AWS Live' : 'Simulator'}</span>
              <Settings2 className="w-3 h-3 opacity-60 ml-0.5" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle Theme"
              className="p-1.5 rounded-md text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* User Profile */}
            {user && (
              <div className="relative pl-1" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className="flex items-center space-x-2 p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <div className="w-6 h-6 rounded-md overflow-hidden bg-[#2563EB] text-white flex items-center justify-center text-[10px] font-bold">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{user.name.charAt(0)}</span>
                    )}
                  </div>
                  <ChevronDown className="w-3 h-3 text-[#737373]" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-[#121214] rounded-lg border border-[#E5E7EB] dark:border-[#27272A] shadow-overlay p-1.5 z-50 text-xs animate-in fade-in duration-100">
                    <div className="px-2.5 py-2 border-b border-[#E5E7EB] dark:border-[#27272A]">
                      <p className="font-medium text-[#171717] dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#737373] truncate">
                        {user.email}
                      </p>
                      <div className="mt-1.5 inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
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
                        className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 text-left transition-colors"
                      >
                        <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Architecture blueprint</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAwsConfig();
                        }}
                        className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 text-left transition-colors"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        <span>Runtime settings</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-[#E5E7EB] dark:border-[#27272A]">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-left font-medium transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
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
