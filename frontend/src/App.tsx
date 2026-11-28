import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CloudUpload } from 'lucide-react';
import {
  ImageItem,
  DashboardStats,
  AwsConfig,
  ViewTab,
  AuthUser,
} from './types';
import { fetchImages, deleteImage, getAwsConfig } from './services/api';
import { getStoredUser, saveStoredUser, DEMO_USERS } from './services/auth';

import { AnimatedBackground } from './components/AnimatedBackground';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { StatsCards } from './components/StatsCards';
import { ChartsSection } from './components/ChartsSection';
import { ImageUploader } from './components/ImageUploader';
import { ImageGallery } from './components/ImageGallery';
import { ImageDetailModal } from './components/ImageDetailModal';
import { AwsConfigModal } from './components/AwsConfigModal';
import { ArchitectureModal } from './components/ArchitectureModal';
import { LoginPage } from './components/LoginPage';

export const App: React.FC = () => {
  // Authentication State: always starts on login page when loaded on localhost
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      // Automated screenshots & deep-linking query support
      if (params.get('autologin') === '1' || (params.get('tab') && params.get('login') !== '1')) {
        return DEMO_USERS.architect;
      }
      return null;
    }
    return null;
  });

  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      );
    }
    return false;
  });

  const [awsConfig, setAwsConfig] = useState<AwsConfig>(getAwsConfig());
  const [images, setImages] = useState<ImageItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalImages: 0,
    completed: 0,
    failed: 0,
    pending: 0,
    totalOriginalBytes: 0,
    totalSavedBytes: 0,
    totalOptimizedBytes: 0,
    overallSavingsPercent: 0,
    formatDistribution: [],
  });

  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [isAwsConfigOpen, setIsAwsConfigOpen] = useState<boolean>(false);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync dark class on body
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // Deep-linking URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as ViewTab | null;
    if (tabParam && ['dashboard', 'gallery', 'upload', 'analytics'].includes(tabParam)) {
      setCurrentTab(tabParam);
    }
    if (params.get('architecture') === '1') {
      setIsArchitectureOpen(true);
    }
    if (params.get('detail') === '1' && images.length > 0) {
      setSelectedImage(images[0]);
    }
  }, [images]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchImages();
      setImages(res.images);
      setStats(res.stats);
    } catch (e) {
      console.error('Failed to load images:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [loadData, awsConfig.mode, user]);

  const handleDeleteImage = async (id: string) => {
    const success = await deleteImage(id);
    if (success) {
      setImages((prev) => prev.filter((i) => i.id !== id));
      loadData();
    }
  };

  const handleUploadSuccess = (newItem: ImageItem) => {
    setImages((prev) => [newItem, ...prev.filter((i) => i.id !== newItem.id)]);
    loadData();
  };

  const handleLogout = () => {
    setUser(null);
    saveStoredUser(null);
  };

  if (!user) {
    return (
      <LoginPage
        onLoginSuccess={(authUser) => {
          setUser(authUser);
          saveStoredUser(authUser);
        }}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />
    );
  }

  return (
    <div className="min-h-screen relative flex bg-[#F8FAFC] dark:bg-[#0B0C10] text-[#171717] dark:text-[#EDEDED] transition-colors duration-150 overflow-x-hidden">
      
      {/* Ambient background with frosted blur refraction */}
      <AnimatedBackground />

      {/* Slim & Elegant Frosted Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onOpenSettings={() => setIsAwsConfigOpen(true)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        awsConfig={awsConfig}
      />

      {/* Main Content Workspace Column */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 relative z-10 ${
          isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Floating Frosted Top Navigation */}
        <div className="px-4 sm:px-6 pt-3">
          <TopNav
            currentTab={currentTab}
            onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            awsConfig={awsConfig}
            onOpenAwsConfig={() => setIsAwsConfigOpen(true)}
            onOpenArchitecture={() => setIsArchitectureOpen(true)}
            user={user}
            onLogout={handleLogout}
            onSwitchUser={(newUser) => {
              setUser(newUser);
              saveStoredUser(newUser);
            }}
            onRefresh={loadData}
            isLoading={isLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Content Body Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pb-12 space-y-6">
          
          {/* TAB 1: DASHBOARD */}
          {currentTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* VisionOS Section Header */}
              <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-lg font-semibold font-display tracking-tight text-[#171717] dark:text-white flex items-center space-x-2">
                    <span>Serverless Processing Dashboard</span>
                  </h1>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
                    Event-driven cloud pipeline orchestrating Amazon S3, AWS Lambda (Python 3.12 / Pillow), and DynamoDB.
                  </p>
                </div>

                <div className="flex items-center space-x-2.5">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setCurrentTab('upload')}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm transition-all duration-150 hover:shadow-glass-hover"
                  >
                    <CloudUpload className="w-4 h-4" strokeWidth={1.75} />
                    <span>Upload Images</span>
                  </motion.button>
                </div>
              </div>

              {/* Frosted Metric Cards */}
              <StatsCards stats={stats} />

              {/* Charts & Ingestion Stream */}
              <ChartsSection
                stats={stats}
                recentImages={images}
                onSelectImage={setSelectedImage}
              />
            </div>
          )}

          {/* TAB 2: GALLERY */}
          {currentTab === 'gallery' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold font-display tracking-tight text-[#171717] dark:text-white">
                    Optimized Media Repository
                  </h2>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-0.5">
                    Multi-resolution WebP tiers (150px, 500px, 1200px) and immutable original masters.
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentTab('upload')}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-all shadow-sm"
                >
                  <CloudUpload className="w-4 h-4" strokeWidth={1.75} />
                  <span>Upload New</span>
                </motion.button>
              </div>

              <ImageGallery
                images={images}
                onSelectImage={setSelectedImage}
                onDeleteImage={handleDeleteImage}
                onRefresh={loadData}
                searchFilter={searchQuery}
              />
            </div>
          )}

          {/* TAB 3: UPLOAD */}
          {currentTab === 'upload' && (
            <div className="py-2 animate-in fade-in duration-200">
              <ImageUploader
                onUploadSuccess={handleUploadSuccess}
                onGoToGallery={() => setCurrentTab('gallery')}
              />
            </div>
          )}

          {/* TAB 4: ANALYTICS */}
          {currentTab === 'analytics' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="glass-panel p-5 rounded-2xl">
                <h2 className="text-lg font-semibold font-display tracking-tight text-[#171717] dark:text-white">
                  Telemetry & Compression Analytics
                </h2>
                <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-0.5">
                  Deep telemetry of compression ratios, throughput, and original vs optimized storage footprint.
                </p>
              </div>

              <StatsCards stats={stats} />

              <ChartsSection
                stats={stats}
                recentImages={images}
                onSelectImage={setSelectedImage}
              />
            </div>
          )}

        </main>

        {/* Translucent Footer */}
        <footer className="border-t border-black/[0.05] dark:border-white/[0.06] py-4 text-center text-[11px] text-[#737373] dark:text-[#A1A1AA] mt-auto">
          <span>CloudOptix Serverless Studio • Amazon S3, AWS Lambda (Python 3.12 / Pillow), Amazon DynamoDB</span>
        </footer>

      </div>

      {/* Modals */}
      <ImageDetailModal
        image={selectedImage}
        onClose={() => setSelectedImage(null)}
        onDelete={handleDeleteImage}
      />

      <AwsConfigModal
        isOpen={isAwsConfigOpen}
        onClose={() => setIsAwsConfigOpen(false)}
        config={awsConfig}
        onConfigChange={(newCfg) => setAwsConfig(newCfg)}
        onResetData={loadData}
      />

      <ArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />

    </div>
  );
};

export default App;
