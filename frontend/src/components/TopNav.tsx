import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Shield,
  RefreshCw,
  Cpu,
  Sliders,
  Check,
  User,
} from 'lucide-react';
import { AuthUser, AwsConfig, ViewTab } from '../types';
import { DEMO_USERS } from '../services/auth';

interface TopNavProps {
  currentTab: ViewTab;
  onOpenMobileMenu: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  awsConfig: AwsConfig;
  onOpenAwsConfig: () => void;
  onOpenArchitecture: () => void;
  user: AuthUser | null;
  onLogout: () => void;
  onSwitchUser?: (u: AuthUser) => void;
  onRefresh: () => void;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTab,
  onOpenMobileMenu,
  isDark,
  onToggleTheme,
  awsConfig,
  onOpenAwsConfig,
  onOpenArchitecture,
  user,
  onLogout,
  onSwitchUser,
  onRefresh,
  isLoading,
  searchQuery,
  onSearchChange,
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

  const getPageTitle = (tab: ViewTab) => {
    switch (tab) {
      case 'dashboard':
        return { section: 'Overview', subtitle: 'Pipeline metrics & storage telemetry' };
      case 'upload':
        return { section: 'Image Upload', subtitle: 'Presigned S3 stream & Lambda processing' };
      case 'gallery':
        return { section: 'Image Gallery', subtitle: 'Optimized WebP assets & original masters' };
      case 'analytics':
        return { section: 'Telemetry & Analytics', subtitle: 'Storage optimization & format distribution' };
    }
  };

  const { section } = getPageTitle(currentTab);

  return (
    <header className="sticky top-3 z-30 mb-6 mx-auto w-full max-w-7xl">
      <div className="glass-panel rounded-2xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-4 transition-all duration-200">
        
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center space-x-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl text-[#737373] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-display font-semibold text-xs text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white transition-colors cursor-default hidden sm:inline">
              CloudOptix
            </span>
            <span className="text-[#A1A1AA] dark:text-[#52525B] hidden sm:inline">/</span>
            <span className="font-display font-semibold text-sm tracking-tight text-[#171717] dark:text-white truncate">
              {section}
            </span>
          </div>
        </div>

        {/* Center: Search Box */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#A1A1AA]" />
            <input
              type="text"
              placeholder="Search images, keys, formats... (⌘K)"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-12 py-1.5 rounded-xl text-xs bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08] text-[#171717] dark:text-white placeholder-[#A1A1AA] focus:outline-none focus:ring-1 focus:ring-[#2563EB] focus:bg-white dark:focus:bg-[#12131A] transition-all"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-[#737373] dark:text-[#A1A1AA] border border-black/[0.04] dark:border-white/[0.06] pointer-events-none">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right: Actions, Theme Toggle, Profile */}
        <div className="flex items-center space-x-2.5 sm:space-x-3">
          
          {/* Refresh Pipeline Button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 rounded-xl text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
            title="Refresh pipeline telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#2563EB]' : ''}`} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Divider */}
          <div className="h-5 w-px bg-black/[0.08] dark:bg-white/[0.08]" />

          {/* User Profile Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center space-x-2 p-1 pl-1.5 pr-2 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-all border border-transparent hover:border-black/[0.04] dark:hover:border-white/[0.06]"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#2563EB] to-[#60A5FA] p-[1px] shadow-sm">
                <div className="w-full h-full rounded-[7px] bg-white dark:bg-[#15161F] flex items-center justify-center font-bold text-xs text-[#2563EB] dark:text-[#60A5FA]">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold leading-tight text-[#171717] dark:text-white truncate max-w-[120px]">
                  {user?.name || 'Architect'}
                </p>
                <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA] leading-none truncate max-w-[120px]">
                  {user?.role || 'Engineer'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#737373] dark:text-[#A1A1AA]" />
            </button>

            {/* Frosted Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl glass-panel bg-white/90 dark:bg-[#12131A]/90 p-2 shadow-overlay border border-black/[0.06] dark:border-white/[0.08] text-xs z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-black/[0.05] dark:border-white/[0.06]">
                  <p className="font-semibold text-[#171717] dark:text-white">{user?.name}</p>
                  <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA] truncate">{user?.email}</p>
                  <div className="mt-1.5 inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-medium">
                    <Shield className="w-2.5 h-2.5" />
                    <span>{user?.role}</span>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      onOpenArchitecture();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-lg text-left text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Architecture Graph</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenAwsConfig();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-lg text-left text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Pipeline Settings</span>
                  </button>
                </div>

                {/* Profile switch presets */}
                {onSwitchUser && (
                  <div className="py-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                    <p className="px-3 py-1 text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
                      Switch Role
                    </p>
                    {Object.entries(DEMO_USERS).map(([key, demoUser]) => (
                      <button
                        key={key}
                        onClick={() => {
                          onSwitchUser(demoUser);
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-xs text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                      >
                        <span className="truncate">{demoUser.name}</span>
                        {user?.email === demoUser.email && (
                          <Check className="w-3.5 h-3.5 text-blue-500" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Logout */}
                <div className="pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                  <button
                    onClick={() => {
                      onLogout();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-lg text-left text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
