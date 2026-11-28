import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { ChartsSection } from './components/ChartsSection';
import { ImageGallery } from './components/ImageGallery';
import { ImageUploader } from './components/ImageUploader';
import { ImageDetailModal } from './components/ImageDetailModal';
import { AwsConfigModal } from './components/AwsConfigModal';
import { ArchitectureModal } from './components/ArchitectureModal';
import { LoginPage } from './components/LoginPage';
import { AuthUser, AwsConfig, DashboardStats, ImageItem, ViewTab } from './types';
import { deleteImage, fetchImages, getAwsConfig } from './services/api';
import { getStoredUser, saveStoredUser, DEMO_USERS } from './services/auth';
import { UploadCloud, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  // Authentication State
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('login') === '1') return null;
      const stored = getStoredUser();
      if (stored) return stored;
      return DEMO_USERS.architect;
    }
    return null;
  });

  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');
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
    if (tabParam && ['dashboard', 'gallery', 'upload'].includes(tabParam)) {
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
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#09090B] text-[#171717] dark:text-[#EDEDED] transition-colors duration-150">
      
      {/* Top Navigation */}
      <Header
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        awsConfig={awsConfig}
        onOpenAwsConfig={() => setIsAwsConfigOpen(true)}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* TAB 1: DASHBOARD */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Clean Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#E5E7EB] dark:border-[#27272A]">
              <div>
                <h1 className="text-base font-semibold text-[#171717] dark:text-white tracking-tight">
                  Image Processing Overview
                </h1>
                <p className="text-xs text-[#737373]">
                  Event-driven pipeline transforming raw S3 uploads into multi-resolution WebP tiers via AWS Lambda.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={loadData}
                  disabled={isLoading}
                  className="p-1.5 rounded-md border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] text-[#737373] hover:text-[#171717] dark:hover:text-white transition-colors"
                  title="Refresh state"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={() => setCurrentTab('upload')}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-subtle transition-colors"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload images</span>
                </button>
              </div>
            </div>

            {/* Structured Metric Grid */}
            <StatsCards stats={stats} />

            {/* Analytics & Ingestion Table */}
            <ChartsSection
              stats={stats}
              recentImages={images}
              onSelectImage={setSelectedImage}
            />
          </div>
        )}

        {/* TAB 2: GALLERY */}
        {currentTab === 'gallery' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#27272A]">
              <div>
                <h2 className="text-base font-semibold text-[#171717] dark:text-white tracking-tight">
                  Media Repository
                </h2>
                <p className="text-xs text-[#737373]">
                  Inspect and download multi-tier WebP variants (150px, 500px, 1200px) and original masters.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('upload')}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors shadow-subtle"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload new</span>
              </button>
            </div>

            <ImageGallery
              images={images}
              onSelectImage={setSelectedImage}
              onDeleteImage={handleDeleteImage}
              onRefresh={loadData}
            />
          </div>
        )}

        {/* TAB 3: UPLOAD */}
        {currentTab === 'upload' && (
          <div className="py-2">
            <ImageUploader
              onUploadSuccess={handleUploadSuccess}
              onGoToGallery={() => setCurrentTab('gallery')}
            />
          </div>
        )}

      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-[#E5E7EB] dark:border-[#27272A] py-3.5 text-center text-[11px] text-[#737373]">
        <span>CloudOptix Serverless Image Processing • Amazon S3, AWS Lambda (Python 3.12 / Pillow), Amazon DynamoDB</span>
      </footer>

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
