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
      if (params.get('login') === '1') return null; // Force login screen view
      const stored = getStoredUser();
      if (stored) return stored;
      // Default to logged-in demo architect for seamless instant onboarding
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

  // Check URL params for tabs or modals (useful for deep-linking and automated demos)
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

  // If not authenticated, show modern Serverless Login Page with animated background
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
    <div className="min-h-screen flex flex-col bg-apple-50 dark:bg-apple-dark text-apple-500 dark:text-neutral-100 transition-colors duration-200">
      
      {/* Sleek Apple-inspired Navigation Header */}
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

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        
        {/* TAB 1: DASHBOARD */}
        {currentTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Hero / Quick Action Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/70 dark:bg-apple-darkcard/70 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 shadow-apple">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Serverless Pipeline Online
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                  Event-Driven Image Optimization
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-xl">
                  Originals are stored in Amazon S3 and automatically trigger Python 3.12 Lambdas to generate
                  150px thumbnails, 500px medium, and 1200px responsive WebP formats.
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={loadData}
                  disabled={isLoading}
                  className="p-2.5 rounded-2xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                  title="Refresh Data"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={() => setCurrentTab('upload')}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold bg-apple-blue hover:bg-apple-blue-hover text-white shadow-md shadow-blue-500/25 transition-all"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Images</span>
                </button>
              </div>
            </div>

            {/* Apple Metric Cards */}
            <StatsCards stats={stats} />

            {/* Visual Charts & Ingestions Table */}
            <ChartsSection
              stats={stats}
              recentImages={images}
              onSelectImage={setSelectedImage}
            />
          </div>
        )}

        {/* TAB 2: GALLERY */}
        {currentTab === 'gallery' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                  Optimized Media Gallery
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                  Browse and download multi-resolution WebP variants and original high-res assets.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('upload')}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-2xl text-xs font-semibold bg-apple-blue text-white shadow-sm hover:bg-apple-blue-hover transition-all"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload New</span>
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
          <div className="animate-in fade-in duration-300 py-4">
            <ImageUploader
              onUploadSuccess={handleUploadSuccess}
              onGoToGallery={() => setCurrentTab('gallery')}
            />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200/80 dark:border-neutral-800/80 py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
        <p>
          CloudOptix Serverless Image Processing System • React, TypeScript, Tailwind CSS, S3, Lambda & Python
        </p>
      </footer>

      {/* Interactive Modals */}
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
