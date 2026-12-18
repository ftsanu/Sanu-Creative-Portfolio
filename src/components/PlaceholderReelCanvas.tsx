import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface PlaceholderReelCanvasProps {
  title: string;
  label?: string;
  isPlaying?: boolean;
  progress?: number;
  className?: string;
  compact?: boolean;
}

/**
 * Renders subtle atmospheric film motion on Canvas when a placeholder video file
 * is not yet present on disk. Automatically replaced by native <video> playback
 * once real .mp4 footage is placed in public/media/.
 */
export function PlaceholderReelCanvas({
  title,
  label = 'PLACEHOLDER FOOTAGE — REPLACE WITH REAL MP4',
  isPlaying = true,
  progress,
  className = '',
  compact = false,
}: PlaceholderReelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = typeof progress === 'number' ? progress * 12 : 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(180, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Deep charcoal backdrop
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.55, '#13120f');
      grad.addColorStop(1, '#211c0b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Drifting warm anamorphic flare
      const flareX = w * (0.5 + Math.sin(time * 0.45) * 0.22);
      const flareY = h * (0.45 + Math.cos(time * 0.35) * 0.14);
      const rad = ctx.createRadialGradient(flareX, flareY, 0, flareX, flareY, Math.max(w, h) * 0.45);
      rad.addColorStop(0, 'rgba(242, 211, 79, 0.24)');
      rad.addColorStop(0.45, 'rgba(242, 211, 79, 0.08)');
      rad.addColorStop(1, 'rgba(242, 211, 79, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Secondary cool shadow sweep
      const coolX = w * (0.3 + Math.cos(time * 0.28) * 0.18);
      const coolY = h * (0.65 + Math.sin(time * 0.32) * 0.12);
      const coolRad = ctx.createRadialGradient(coolX, coolY, 0, coolX, coolY, Math.max(w, h) * 0.38);
      coolRad.addColorStop(0, 'rgba(245, 245, 240, 0.06)');
      coolRad.addColorStop(1, 'rgba(245, 245, 240, 0)');
      ctx.fillStyle = coolRad;
      ctx.fillRect(0, 0, w, h);

      // Horizontal anamorphic streak
      const streakY = h * (0.48 + Math.sin(time * 0.4) * 0.03);
      const streak = ctx.createLinearGradient(0, streakY, w, streakY);
      streak.addColorStop(0, 'rgba(242, 211, 79, 0)');
      streak.addColorStop(0.5, 'rgba(242, 211, 79, 0.28)');
      streak.addColorStop(1, 'rgba(242, 211, 79, 0)');
      ctx.fillStyle = streak;
      ctx.fillRect(0, streakY, w, Math.max(2, h * 0.004));

      // Subtle motion bars simulating cut rhythm
      ctx.strokeStyle = 'rgba(245, 245, 240, 0.08)';
      ctx.lineWidth = 1;
      const pad = Math.min(w, h) * 0.06;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // Running timecode display inside simulated reel
      const sec = Math.floor(time) % 60;
      const frames = Math.floor((time * 24) % 24);
      const tc = `00:00:${String(sec).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;

      if (!compact) {
        ctx.fillStyle = 'rgba(245, 245, 240, 0.5)';
        ctx.font = `${Math.max(11, Math.round(w * 0.012))}px monospace`;
        ctx.fillText(`REC • 24FPS • ${tc}`, pad + 14, pad + 26);

        ctx.fillStyle = 'rgba(242, 211, 79, 0.85)';
        ctx.fillText(label, pad + 14, h - pad - 38);

        ctx.fillStyle = 'rgba(245, 245, 240, 0.82)';
        ctx.font = `700 ${Math.max(16, Math.round(w * 0.024))}px sans-serif`;
        ctx.fillText(title, pad + 14, h - pad - 12);
      }

      if (isPlaying && !prefersReduced) {
        time += 0.016;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [title, label, isPlaying, progress, compact, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Animated placeholder footage for ${title}`}
      className={`block h-full w-full ${className}`}
    />
  );
}
