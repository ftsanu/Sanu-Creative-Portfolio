import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';
type ObstacleKind = 'cstand' | 'boom' | 'light' | 'tripod' | 'softbox';

interface ObstaclePair {
  x: number;
  width: number;
  gapTop: number;
  gapHeight: number;
  passed: boolean;
  topKind: ObstacleKind;
  bottomKind: ObstacleKind;
}

const LOGICAL_W = 800;
const LOGICAL_H = 440;
const GROUND_H = 34;
const PLAYER_X = 160;
const PLAYER_W = 42;
const PLAYER_H = 34;
const GRAVITY = 1380;
const FLAP_VELOCITY = -415;
const PIPE_SPEED = 235;
const OBSTACLE_INTERVAL_X = 275;
const STORAGE_KEY = 'sanu_clapboard_runner_best_v1';

const OBSTACLE_KINDS: ObstacleKind[] = [
  'cstand',
  'boom',
  'light',
  'tripod',
  'softbox',
];

function createRetroAudio() {
  let ctx: AudioContext | null = null;
  let disposed = false;

  const ensureCtx = (): AudioContext | null => {
    if (disposed || typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  };

  const playTone = (
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.06
  ) => {
    const audio = ensureCtx();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  };

  return {
    flap: () => playTone(320, 620, 0.08, 'square', 0.05),
    score: () => {
      playTone(587, 880, 0.09, 'square', 0.055);
      window.setTimeout(() => playTone(880, 1174, 0.11, 'square', 0.05), 65);
    },
    crash: () => playTone(220, 55, 0.28, 'sawtooth', 0.08),
    dispose: () => {
      disposed = true;
      if (ctx) {
        void ctx.close();
        ctx = null;
      }
    },
  };
}

function drawClapperboard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vy: number,
  clapTimer: number
) {
  ctx.save();
  ctx.translate(x + PLAYER_W / 2, y + PLAYER_H / 2);
  const tilt = Math.max(-0.36, Math.min(0.45, vy / 620));
  ctx.rotate(tilt);

  const bx = -PLAYER_W / 2;
  const by = -PLAYER_H / 2;

  // Slate body
  ctx.fillStyle = '#141414';
  ctx.fillRect(bx, by + 10, PLAYER_W, PLAYER_H - 10);
  ctx.strokeStyle = '#F5F5F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by + 10, PLAYER_W, PLAYER_H - 10);

  // Slate horizontal lines
  ctx.fillStyle = '#929292';
  ctx.fillRect(bx + 5, by + 16, PLAYER_W - 10, 2);
  ctx.fillRect(bx + 5, by + 22, 16, 2);
  ctx.fillStyle = '#F2D34F';
  ctx.fillRect(bx + 25, by + 22, 12, 3);

  // Hinged top clapstick (opens briefly when flapping)
  ctx.save();
  ctx.translate(bx + 2, by + 10);
  const openAngle = clapTimer > 0 ? -0.35 : 0;
  ctx.rotate(openAngle);
  ctx.fillStyle = '#F5F5F0';
  ctx.fillRect(0, -8, PLAYER_W - 2, 8);
  // Diagonal black/yellow stripes
  ctx.fillStyle = '#0B0B0B';
  ctx.fillRect(6, -8, 6, 8);
  ctx.fillRect(18, -8, 6, 8);
  ctx.fillStyle = '#F2D34F';
  ctx.fillRect(30, -8, 6, 8);
  ctx.restore();

  // Hinge pin
  ctx.fillStyle = '#F2D34F';
  ctx.fillRect(bx + 1, by + 7, 5, 5);

  ctx.restore();
}

function drawStudioObstacle(
  ctx: CanvasRenderingContext2D,
  x: number,
  w: number,
  yStart: number,
  height: number,
  fromTop: boolean,
  kind: ObstacleKind
) {
  if (height <= 0) return;

  const center = x + w / 2;
  ctx.save();

  if (kind === 'cstand') {
    // Vertical steel pole
    ctx.fillStyle = '#2d2d30';
    ctx.fillRect(center - 4, yStart, 8, height);
    ctx.fillStyle = '#929292';
    ctx.fillRect(center - 2, yStart, 2, height);
    // Knuckle grip + flag arm at tip
    const tipY = fromTop ? yStart + height - 18 : yStart + 6;
    ctx.fillStyle = '#F2D34F';
    ctx.fillRect(center - 8, tipY, 16, 12);
    ctx.fillStyle = '#F5F5F0';
    ctx.fillRect(x + 4, tipY + 4, w - 8, 4);
    // Base turtle leg if bottom
    if (!fromTop) {
      ctx.fillStyle = '#929292';
      ctx.fillRect(x + 4, yStart + height - 8, w - 8, 8);
    }
  } else if (kind === 'boom') {
    // Boom pole + fuzzy blimp mic at tip
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(center - 3, yStart, 6, height);
    const micY = fromTop ? yStart + height - 22 : yStart + 2;
    ctx.fillStyle = '#1f1f23';
    ctx.fillRect(x + 6, micY, w - 12, 20);
    ctx.strokeStyle = '#F5F5F0';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, micY, w - 12, 20);
    ctx.fillStyle = '#F2D34F';
    ctx.fillRect(center - 6, micY + 6, 12, 4);
  } else if (kind === 'light') {
    // Studio stand + Fresnel lamp head
    ctx.fillStyle = '#27272a';
    ctx.fillRect(center - 4, yStart, 8, height);
    const headY = fromTop ? yStart + height - 28 : yStart;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x + 2, headY, w - 4, 28);
    ctx.strokeStyle = '#F5F5F0';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, headY, w - 4, 28);
    // Glowing yellow Fresnel lens
    ctx.fillStyle = '#F2D34F';
    ctx.fillRect(x + 10, headY + 6, w - 20, 14);
    ctx.fillStyle = '#F5F5F0';
    ctx.fillRect(x + 16, headY + 9, w - 32, 6);
  } else if (kind === 'tripod') {
    // Angled pixel tripod legs + fluid head
    ctx.fillStyle = '#52525b';
    const step = 10;
    for (let offset = 0; offset < height - 18; offset += step) {
      const py = fromTop ? yStart + offset : yStart + height - offset - step;
      const spread = Math.min(18, Math.floor(offset * 0.08));
      ctx.fillRect(center - 4 - spread, py, 4, step);
      ctx.fillRect(center + spread, py, 4, step);
    }
    const headY = fromTop ? yStart + height - 22 : yStart;
    ctx.fillStyle = '#141414';
    ctx.fillRect(x + 6, headY, w - 12, 22);
    ctx.strokeStyle = '#F2D34F';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, headY, w - 12, 22);
  } else {
    // Softbox modifier
    ctx.fillStyle = '#27272a';
    ctx.fillRect(center - 3, yStart, 6, height);
    const boxY = fromTop ? yStart + height - 34 : yStart;
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x, boxY, w, 34);
    ctx.fillStyle = '#F5F5F0';
    ctx.fillRect(x + 5, boxY + 5, w - 10, 24);
    ctx.fillStyle = '#F2D34F';
    ctx.fillRect(x + 5, boxY + 5, w - 10, 4);
  }

  ctx.restore();
}

export function FilmmakerGame() {
  const prefersReduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<ReturnType<typeof createRetroAudio> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
  });
  const [muted, setMuted] = useState(false);

  // Mutable simulation state inside ref for 60fps loop without React re-render overhead
  const stateRef = useRef({
    phase: 'ready' as GamePhase,
    playerY: LOGICAL_H * 0.44,
    playerVy: 0,
    clapTimer: 0,
    bgOffset: 0,
    score: 0,
    bestScore: 0,
    muted: false,
    obstacles: [] as ObstaclePair[],
  });

  stateRef.current.bestScore = bestScore;
  stateRef.current.muted = muted;

  useEffect(() => {
    audioRef.current = createRetroAudio();
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  const spawnObstacle = useCallback((startX: number): ObstaclePair => {
    const gapHeight = 136;
    const minTop = 58;
    const maxTop = LOGICAL_H - GROUND_H - gapHeight - 58;
    const gapTop = minTop + Math.random() * (maxTop - minTop);
    const topKind =
      OBSTACLE_KINDS[Math.floor(Math.random() * OBSTACLE_KINDS.length)];
    const bottomKind =
      OBSTACLE_KINDS[Math.floor(Math.random() * OBSTACLE_KINDS.length)];
    return {
      x: startX,
      width: 52,
      gapTop,
      gapHeight,
      passed: false,
      topKind,
      bottomKind,
    };
  }, []);

  const resetAndStart = useCallback(() => {
    const s = stateRef.current;
    s.playerY = LOGICAL_H * 0.44;
    s.playerVy = FLAP_VELOCITY * 0.82;
    s.clapTimer = 0.16;
    s.score = 0;
    s.obstacles = [
      spawnObstacle(LOGICAL_W + 90),
      spawnObstacle(LOGICAL_W + 90 + OBSTACLE_INTERVAL_X),
      spawnObstacle(LOGICAL_W + 90 + OBSTACLE_INTERVAL_X * 2),
    ];
    s.phase = 'playing';
    setScore(0);
    setPhase('playing');
    if (!s.muted) audioRef.current?.flap();
  }, [spawnObstacle]);

  const flap = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'ready') {
      resetAndStart();
      return;
    }
    if (s.phase === 'paused') {
      s.phase = 'playing';
      s.playerVy = FLAP_VELOCITY * 0.7;
      s.clapTimer = 0.14;
      setPhase('playing');
      if (!s.muted) audioRef.current?.flap();
      return;
    }
    if (s.phase === 'gameover') {
      resetAndStart();
      return;
    }
    if (s.phase === 'playing') {
      s.playerVy = FLAP_VELOCITY;
      s.clapTimer = 0.16;
      if (!s.muted) audioRef.current?.flap();
    }
  }, [resetAndStart]);

  // Handle browser tab visibility changes
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && stateRef.current.phase === 'playing') {
        stateRef.current.phase = 'paused';
        setPhase('paused');
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Keyboard support (SPACE / ArrowUp) when game section or canvas is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;

      const activeTag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select'
      ) {
        return;
      }

      const gameEl = document.getElementById('game');
      const isPlaying = stateRef.current.phase === 'playing';
      const rect = gameEl?.getBoundingClientRect();
      const inView =
        rect !== undefined &&
        rect.top < window.innerHeight * 0.75 &&
        rect.bottom > window.innerHeight * 0.25;

      if (isPlaying || inView) {
        e.preventDefault();
        flap();
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flap]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const triggerGameOver = () => {
      const s = stateRef.current;
      s.phase = 'gameover';
      setPhase('gameover');
      if (!s.muted) audioRef.current?.crash();
      if (s.score > s.bestScore) {
        s.bestScore = s.score;
        setBestScore(s.score);
        try {
          window.localStorage.setItem(STORAGE_KEY, String(s.score));
        } catch {
          // Ignore storage quota errors
        }
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;

      // Update physics
      if (s.phase === 'ready') {
        s.playerY = LOGICAL_H * 0.44 + Math.sin(now * 0.004) * 8;
        s.bgOffset = (s.bgOffset + dt * 45) % 64;
      } else if (s.phase === 'playing') {
        s.bgOffset = (s.bgOffset + dt * 95) % 64;
        s.playerVy += GRAVITY * dt;
        s.playerY += s.playerVy * dt;
        if (s.clapTimer > 0) s.clapTimer = Math.max(0, s.clapTimer - dt);

        // Ceiling & floor bounds
        if (s.playerY < 4) {
          s.playerY = 4;
          s.playerVy = 0;
        }
        if (s.playerY + PLAYER_H >= LOGICAL_H - GROUND_H) {
          s.playerY = LOGICAL_H - GROUND_H - PLAYER_H;
          triggerGameOver();
        }

        // Move & spawn obstacles
        for (const obs of s.obstacles) {
          obs.x -= PIPE_SPEED * dt;

          // Score check
          if (!obs.passed && obs.x + obs.width < PLAYER_X) {
            obs.passed = true;
            s.score += 1;
            setScore(s.score);
            if (!s.muted) audioRef.current?.score();
          }

          // Forgiving inner AABB collision box
          const hitPadX = 6;
          const hitPadY = 5;
          const px1 = PLAYER_X + hitPadX;
          const px2 = PLAYER_X + PLAYER_W - hitPadX;
          const py1 = s.playerY + hitPadY;
          const py2 = s.playerY + PLAYER_H - hitPadY;

          const overlapsX = px2 > obs.x + 3 && px1 < obs.x + obs.width - 3;
          if (overlapsX) {
            if (py1 < obs.gapTop || py2 > obs.gapTop + obs.gapHeight) {
              triggerGameOver();
            }
          }
        }

        // Recycle off-screen obstacles
        if (s.obstacles.length > 0 && s.obstacles[0].x + s.obstacles[0].width < -20) {
          s.obstacles.shift();
          const rightmostX = s.obstacles[s.obstacles.length - 1].x;
          s.obstacles.push(spawnObstacle(rightmostX + OBSTACLE_INTERVAL_X));
        }
      }

      // Render crisp dark studio background
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#0B0B0B';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Parallax studio truss & grid lines
      ctx.strokeStyle = 'rgba(245, 245, 240, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = -s.bgOffset; gx < LOGICAL_W; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, LOGICAL_H - GROUND_H);
        ctx.stroke();
      }
      for (let gy = 48; gy < LOGICAL_H - GROUND_H; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(LOGICAL_W, gy);
        ctx.stroke();
      }

      // Distant studio lighting truss silhouette
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, LOGICAL_W, 22);
      ctx.fillStyle = '#F2D34F';
      for (let lx = 32 - Math.floor(s.bgOffset); lx < LOGICAL_W; lx += 128) {
        ctx.fillRect(lx, 18, 12, 4);
      }

      // Obstacles
      for (const obs of s.obstacles) {
        drawStudioObstacle(ctx, obs.x, obs.width, 0, obs.gapTop, true, obs.topKind);
        const bottomY = obs.gapTop + obs.gapHeight;
        drawStudioObstacle(
          ctx,
          obs.x,
          obs.width,
          bottomY,
          LOGICAL_H - GROUND_H - bottomY,
          false,
          obs.bottomKind
        );
      }

      // Studio floor track / cable ramp
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, LOGICAL_H - GROUND_H, LOGICAL_W, GROUND_H);
      ctx.fillStyle = '#F2D34F';
      ctx.fillRect(0, LOGICAL_H - GROUND_H, LOGICAL_W, 3);
      ctx.fillStyle = '#27272a';
      for (let tx = -Math.floor(s.bgOffset); tx < LOGICAL_W; tx += 32) {
        ctx.fillRect(tx, LOGICAL_H - GROUND_H + 10, 16, 6);
      }

      // Player clapperboard
      drawClapperboard(ctx, PLAYER_X, s.playerY, s.playerVy, s.clapTimer);

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnObstacle]);

  return (
    <section
      id="game"
      className="relative bg-[#141414] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-white/10">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-3">
              {SITE_CONFIG.sections.game.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-[-0.03em] text-[#F5F5F0]">
              {SITE_CONFIG.sections.game.heading}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/85">
              {SITE_CONFIG.sections.game.supportingLine}
            </p>
          </div>
        </div>

        {/* Arcade Cabinet Container */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="mt-12 border border-[#F5F5F0]/15 bg-[#0B0B0B] p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        >
          {/* Arcade Top HUD */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#F2D34F]" />
              <h3 className="font-arcade text-xs sm:text-sm tracking-wider text-[#F5F5F0]">
                CLAPBOARD RUNNER
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                  SCORE
                </span>
                <span className="font-arcade text-sm text-[#F2D34F]">
                  {String(score).padStart(3, '0')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Trophy className="h-3.5 w-3.5 text-[#F5F5F0]/70" />
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                  BEST
                </span>
                <span className="font-arcade text-sm text-[#F5F5F0]">
                  {String(bestScore).padStart(3, '0')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute arcade sound' : 'Mute arcade sound'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141414] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                {muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#929292]" /> MUTED
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#F2D34F]" /> SFX ON
                  </>
                )}
              </button>

              {phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    stateRef.current.phase = 'paused';
                    setPhase('paused');
                  }}
                  aria-label="Pause game"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141414] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] cursor-pointer"
                >
                  <Pause className="h-3.5 w-3.5" /> PAUSE
                </button>
              )}
            </div>
          </div>

          {/* Interactive Canvas Stage */}
          <div className="relative aspect-[16/9] sm:aspect-[20/11] w-full overflow-hidden border border-white/10 bg-[#0B0B0B] select-none">
            <canvas
              ref={canvasRef}
              width={LOGICAL_W}
              height={LOGICAL_H}
              onPointerDown={(e) => {
                e.preventDefault();
                flap();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
              }}
              style={{ imageRendering: 'pixelated', touchAction: 'none' }}
              className="block h-full w-full cursor-pointer"
            />

            {/* Subtle retro scanlines */}
            <div className="pointer-events-none absolute inset-0 scanlines opacity-35" />

            {/* Start / Pause / Game Over Overlays */}
            {phase === 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0B]/65 p-6 text-center">
                <p className="font-mono text-[11px] tracking-[0.22em] text-[#F2D34F] mb-3">
                  INSERT COIN / STUDIO BREAK
                </p>
                <h4 className="font-arcade text-base sm:text-xl text-[#F5F5F0] leading-relaxed mb-4">
                  READY FOR ACTION?
                </h4>
                <p className="font-mono text-xs text-[#929292] max-w-md mb-6">
                  Dodge C-stands, boom poles, tripods, softboxes &amp; studio lights.
                  Press <span className="text-[#F5F5F0]">SPACE</span>, click, or tap to fly.
                </p>
                <button
                  type="button"
                  onClick={resetAndStart}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#F2D34F] px-6 py-3 font-arcade text-[11px] text-[#0B0B0B] hover:bg-[#F5F5F0] transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  ACTION!
                </button>
              </div>
            )}

            {phase === 'paused' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0B]/75 p-6 text-center">
                <h4 className="font-arcade text-base sm:text-lg text-[#F5F5F0] mb-4">
                  ROLLING PAUSED
                </h4>
                <button
                  type="button"
                  onClick={flap}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#F2D34F] px-6 py-3 font-arcade text-[11px] text-[#0B0B0B] hover:bg-[#F5F5F0] transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  RESUME TAKE
                </button>
              </div>
            )}

            {phase === 'gameover' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0B]/82 p-6 text-center">
                <p className="font-mono text-[11px] tracking-[0.22em] text-[#F2D34F] mb-2">
                  RIG COLLISION DETECTED
                </p>
                <h4 className="font-arcade text-base sm:text-xl text-[#F5F5F0] leading-relaxed mb-5">
                  CUT! THAT&apos;S A WRAP.
                </h4>
                <div className="flex items-center gap-6 rounded-lg border border-white/15 bg-[#141414] px-6 py-3 mb-6">
                  <div>
                    <span className="block font-mono text-[10px] text-[#929292]">
                      TAKE SCORE
                    </span>
                    <span className="font-arcade text-sm text-[#F2D34F]">{score}</span>
                  </div>
                  <div className="h-8 w-px bg-white/15" />
                  <div>
                    <span className="block font-mono text-[10px] text-[#929292]">
                      BEST TAKE
                    </span>
                    <span className="font-arcade text-sm text-[#F5F5F0]">{bestScore}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetAndStart}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#F2D34F] px-6 py-3 font-arcade text-[11px] text-[#0B0B0B] hover:bg-[#F5F5F0] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  TAKE ANOTHER TAKE
                </button>
              </div>
            )}
          </div>

          {/* Arcade footer controls legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.16em] text-[#929292]">
            <span>CONTROLS: SPACE / UP ARROW / CLICK / TAP</span>
            <span>BEST SCORE SAVED LOCALLY IN BROWSER</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
