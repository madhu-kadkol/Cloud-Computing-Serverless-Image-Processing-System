import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CloudUpload,
  Images,
  ChartNoAxesCombined,
  Workflow,
  Settings2,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { AwsConfig, ViewTab } from '../types';
import { AnimatedButton } from './AnimatedButton';

interface SidebarProps {
  currentTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  onOpenArchitecture: () => void;
  onOpenSettings: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  awsConfig: AwsConfig;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  onOpenArchitecture,
  onOpenSettings,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  awsConfig,
}) => {
  const navItems = [
    {
      id: 'dashboard' as ViewTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'upload' as ViewTab,
      label: 'Image Upload',
      icon: CloudUpload,
      badge: 'Dropzone',
    },
    {
      id: 'gallery' as ViewTab,
      label: 'Image Gallery',
      icon: Images,
      badge: null,
    },
    {
      id: 'analytics' as ViewTab,
      label: 'Analytics',
      icon: ChartNoAxesCombined,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Floating Liquid Glass Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 lg:top-3 lg:bottom-3 lg:left-3 z-50 flex flex-col transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } glass-floating lg:rounded-2xl border-r lg:border border-white/80 dark:border-white/[0.1] shadow-floating`}
      >
        {/* Brand & Logo Header */}
        <div
          className={`h-16 flex items-center border-b border-black/[0.05] dark:border-white/[0.06] ${
            isCollapsed ? 'justify-center px-0' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center space-x-3 overflow-hidden">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#60A5FA] p-[1px] shadow-sm cursor-pointer flex items-center justify-center"
            >
              <div className="w-full h-full rounded-[11px] bg-white dark:bg-[#12131A] flex items-center justify-center">
                <Layers className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA] flex-shrink-0" strokeWidth={1.75} />
              </div>
            </motion.div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0 justify-center">
                <span className="font-display font-semibold text-sm tracking-tight text-[#171717] dark:text-white leading-tight truncate">
                  CloudOptix
                </span>
                <span className="text-[10px] text-[#737373] dark:text-[#A1A1AA] tracking-wider uppercase font-mono leading-tight">
                  Serverless Studio
                </span>
              </div>
            )}
          </div>

          {/* Collapse Toggle (Desktop only) */}
          <AnimatedButton
            variant="ghost"
            size="sm"
            ariaLabel={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggleCollapse}
            className={`hidden lg:inline-flex ${isCollapsed ? 'hidden' : ''}`}
            icon={
              isCollapsed ? (
                <ChevronRight className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
              ) : (
                <ChevronLeft className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
              )
            }
          />
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Main Views */}
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 text-[10px] font-semibold text-[#A1A1AA] dark:text-[#71717A] uppercase tracking-wider mb-2">
                Core Views
              </p>
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={`group relative w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white/85 dark:bg-white/[0.12] text-[#2563EB] dark:text-white shadow-sm border border-white dark:border-white/[0.15] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95)]'
                      : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/[0.05]'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="flex-shrink-0 w-5 h-5 flex items-center justify-center"
                  >
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 block transition-colors duration-200 ${
                        isActive
                          ? 'text-[#2563EB] dark:text-blue-400 drop-shadow-sm'
                          : 'text-[#737373] dark:text-[#A1A1AA] group-hover:text-[#171717] dark:group-hover:text-white'
                      }`}
                      strokeWidth={1.75}
                    />
                  </motion.div>

                  {!isCollapsed && (
                    <span className="flex-1 text-left truncate leading-none">{item.label}</span>
                  )}
                  {!isCollapsed && item.badge && !isActive && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/15">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#2563EB] dark:bg-blue-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* System & Architecture */}
          <div className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 text-[10px] font-semibold text-[#A1A1AA] dark:text-[#71717A] uppercase tracking-wider mb-2">
                Infrastructure
              </p>
            )}

            {/* Architecture Node View */}
            <button
              onClick={() => {
                onOpenArchitecture();
                onCloseMobile();
              }}
              title={isCollapsed ? 'Architecture' : undefined}
              className={`group w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors ${
                isCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              <motion.div
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex-shrink-0 w-5 h-5 flex items-center justify-center"
              >
                <Workflow
                  className="w-[18px] h-[18px] text-indigo-500 dark:text-indigo-400 transition-colors flex-shrink-0 block"
                  strokeWidth={1.75}
                />
              </motion.div>
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <span className="truncate">Architecture</span>
                  <span className="text-[10px] font-mono text-[#A1A1AA] bg-black/[0.04] dark:bg-white/[0.06] px-1.5 py-0.5 rounded">
                    Lambda
                  </span>
                </div>
              )}
            </button>

            {/* Runtime Settings */}
            <button
              onClick={() => {
                onOpenSettings();
                onCloseMobile();
              }}
              title={isCollapsed ? 'Settings' : undefined}
              className={`group w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors ${
                isCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              <motion.div
                whileHover={{ rotate: 20 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="flex-shrink-0 w-5 h-5 flex items-center justify-center"
              >
                <Settings2
                  className="w-[18px] h-[18px] text-[#737373] group-hover:text-[#171717] dark:group-hover:text-white transition-colors flex-shrink-0 block"
                  strokeWidth={1.75}
                />
              </motion.div>
              {!isCollapsed && <span className="flex-1 text-left truncate">Settings</span>}
            </button>
          </div>
        </div>

        {/* Bottom Engine Badge / Pipeline Status */}
        <div className="p-3 border-t border-black/[0.05] dark:border-white/[0.06]">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={onOpenSettings}
            className={`p-3 rounded-xl cursor-pointer transition-all ${
              awsConfig.mode === 'live'
                ? 'bg-emerald-500/[0.08] hover:bg-emerald-500/[0.12] border border-emerald-500/20'
                : 'bg-blue-500/[0.08] hover:bg-blue-500/[0.12] border border-blue-500/20'
            }`}
          >
            {isCollapsed ? (
              <div className="flex justify-center" title={`Engine: ${awsConfig.mode}`}>
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    awsConfig.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
                  }`}
                />
              </div>
            ) : (
              <div className="flex items-center space-x-2.5">
                <div
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                    awsConfig.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#171717] dark:text-white truncate">
                      {awsConfig.mode === 'live' ? 'AWS Live Pipeline' : 'Client Simulator'}
                    </span>
                    <span className="text-[9px] font-mono text-[#737373] dark:text-[#A1A1AA]">
                      {awsConfig.awsRegion || 'us-east-1'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#737373] dark:text-[#A1A1AA] truncate mt-0.5">
                    {awsConfig.mode === 'live' ? 'S3 + Lambda Active' : 'In-browser Event Engine'}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </aside>
    </>
  );
};
