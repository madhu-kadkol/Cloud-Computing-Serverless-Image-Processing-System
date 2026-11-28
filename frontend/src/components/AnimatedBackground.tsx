import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
}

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

    // Particle nodes for serverless network
    const particleCount = Math.min(38, Math.floor(width / 35));
    const particles: Particle[] = [];
    const colors = ['#0071E3', '#5E5CE6', '#34C759', '#64D2FF'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2.5 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.4 + 0.3,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.15;
            ctx.strokeStyle = `rgba(0, 113, 227, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particle dots
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Dynamic Aurora Blur Blobs */}
      <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-tr from-blue-500/20 to-cyan-400/15 blur-[120px] animate-pulse duration-[8000ms]" />
      <div className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/15 blur-[140px] animate-pulse duration-[10000ms]" />
      <div className="absolute top-[40%] left-[25%] w-[40vw] h-[40vw] rounded-full bg-gradient-to-r from-emerald-500/10 to-blue-500/10 blur-[130px]" />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '36px 36px',
        }}
      />

      {/* Canvas for Particle Network */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Floating Serverless Processing Badges */}
      <div className="absolute top-16 left-[8%] hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-2xl bg-white/50 dark:bg-neutral-900/40 backdrop-blur-md border border-neutral-200/60 dark:border-neutral-800/60 shadow-lg animate-bounce duration-[6000ms]">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-300">
          s3://originals/photo.raw
        </span>
      </div>

      <div className="absolute bottom-24 left-[12%] hidden lg:flex items-center space-x-2 px-3.5 py-1.5 rounded-2xl bg-white/50 dark:bg-neutral-900/40 backdrop-blur-md border border-neutral-200/60 dark:border-neutral-800/60 shadow-lg animate-bounce duration-[8000ms]">
        <span className="text-[11px] font-mono font-semibold text-apple-blue">
          λ Pillow 150×150 px WebP • 42ms
        </span>
      </div>

      <div className="absolute top-28 right-[10%] hidden lg:flex items-center space-x-2 px-3.5 py-1.5 rounded-2xl bg-white/50 dark:bg-neutral-900/40 backdrop-blur-md border border-neutral-200/60 dark:border-neutral-800/60 shadow-lg animate-bounce duration-[7000ms]">
        <span className="w-2 h-2 rounded-full bg-blue-500" />
        <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-300">
          SigV4 Presigned S3 PUT
        </span>
      </div>

      <div className="absolute bottom-32 right-[8%] hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-2xl bg-white/50 dark:bg-neutral-900/40 backdrop-blur-md border border-neutral-200/60 dark:border-neutral-800/60 shadow-lg animate-bounce duration-[9000ms]">
        <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
          DynamoDB Status: COMPLETED (-82%)
        </span>
      </div>
    </div>
  );
};
