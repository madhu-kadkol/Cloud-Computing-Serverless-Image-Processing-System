import React, { useEffect, useRef } from 'react';

/**
 * Premium Apple visionOS / macOS inspired frosted ambient background.
 * Provides subtle diffused light gradients and an interactive fine grid that
 * softly refracts through frosted glass surfaces.
 */
export const AnimatedBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden">
      {/* Soft ambient visionOS light gradients */}
      <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-br from-blue-200/20 via-indigo-100/15 to-transparent dark:from-blue-600/10 dark:via-indigo-900/10 dark:to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute top-[25%] -right-[15%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-bl from-sky-100/25 via-slate-200/15 to-transparent dark:from-cyan-900/10 dark:via-slate-900/10 dark:to-transparent blur-[130px] pointer-events-none" />
      <div className="absolute -bottom-[20%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-slate-200/20 via-neutral-100/15 to-transparent dark:from-slate-950/20 dark:via-neutral-900/10 dark:to-transparent blur-[140px] pointer-events-none" />

      {/* Grid Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />
    </div>
  );
};
