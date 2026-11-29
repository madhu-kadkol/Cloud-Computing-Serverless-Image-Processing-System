import React, { useEffect, useRef, useState } from 'react';
import Snowfall from 'react-snowfall';

/**
 * Premium Apple visionOS / macOS inspired frosted ambient background.
 * Provides subtle diffused light gradients, interactive dot grid, and a
 * calming, lightweight falling snow layer that refracts through Liquid Glass surfaces.
 */
export const AnimatedBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Theme detection to match snowflake luminescence to light / dark Liquid Glass
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // Accessibility: Respect user's reduced motion preference
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Responsive particle density: 25 on mobile, 42 on tablet / desktop
  const [particleCount, setParticleCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 25 : 42;
    }
    return 35;
  });

  useEffect(() => {
    // Listen for theme changes on html element
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Listen for prefers-reduced-motion changes
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    motionQuery.addEventListener?.('change', handleMotionChange);

    // Responsive window resize for canvas and snow count
    const handleWindowResize = () => {
      setParticleCount(window.innerWidth < 768 ? 25 : 42);
    };
    window.addEventListener('resize', handleWindowResize);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener?.('change', handleMotionChange);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let mouseX = width / 2;
    let mouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const isDarkMode = () => document.documentElement.classList.contains('dark');

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const dark = isDarkMode();
      const dotSpacing = 32;
      const baseDotColor = dark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(20, 20, 30, 0.045)';
      const activeDotColor = dark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(37, 99, 235, 0.16)';

      for (let x = 0; x < width; x += dotSpacing) {
        for (let y = 0; y < height; y += dotSpacing) {
          const dx = mouseX - x;
          const dy = mouseY - y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 180) {
            ctx.fillStyle = activeDotColor;
            ctx.beginPath();
            ctx.arc(x, y, 1.25, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = baseDotColor;
            ctx.beginPath();
            ctx.arc(x, y, 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Subtle crystalline snow color tailored for light vs dark liquid glass
  const snowColor = isDark
    ? 'rgba(255, 255, 255, 0.65)'
    : 'rgba(165, 185, 215, 0.55)';

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden">
      {/* Subtle neutral Liquid Glass ambient lighting with gentle cool-gray variations */}
      <div className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-slate-200/30 dark:bg-slate-800/10 blur-[140px] pointer-events-none" />
      <div className="absolute top-[25%] -right-[15%] w-[50vw] h-[50vw] rounded-full bg-neutral-200/25 dark:bg-neutral-900/15 blur-[150px] pointer-events-none" />
      <div className="absolute -bottom-[20%] left-[15%] w-[55vw] h-[55vw] rounded-full bg-slate-100/30 dark:bg-slate-900/10 blur-[150px] pointer-events-none" />

      {/* Interactive Dot Grid Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-80" />

      {/* Fixed Falling Snow Layer behind all UI content */}
      {!prefersReducedMotion && (
        <Snowfall
          color={snowColor}
          snowflakeCount={particleCount}
          radius={[0.6, 2.2]}
          speed={[0.4, 1.4]}
          wind={[-0.4, 0.6]}
          changeFrequency={180}
          enable3DRotation={true}
          style={{
            position: 'fixed',
            width: '100vw',
            height: '100vh',
            zIndex: 1,
            pointerEvents: 'none',
            filter: 'blur(0.35px)',
          }}
        />
      )}
    </div>
  );
};
