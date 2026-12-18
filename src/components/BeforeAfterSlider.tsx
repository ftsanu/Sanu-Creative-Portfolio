import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface BeforeAfterSliderProps {
  mode?: 'video' | 'image';
  beforeMedia: string;
  afterMedia: string;
  beforePoster?: string;
  afterPoster?: string;
  beforeLabel: string;
  afterLabel: string;
  caption?: string;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00.0';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${mins}:${String(whole).padStart(2, '0')}.${tenths}`;
}

export function BeforeAfterSlider({
  mode = 'video',
  beforeMedia,
  afterMedia,
  beforePoster,
  afterPoster,
  beforeLabel,
  afterLabel,
  caption,
}: BeforeAfterSliderProps) {
  const isVideo = mode === 'video';

  const [position, setPosition] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [duration, setDuration] = useState(0);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef(false);

  const rawVideoRef = useRef<HTMLVideoElement | null>(null);
  const gradedVideoRef = useRef<HTMLVideoElement | null>(null);
  const isPlayingRef = useRef(false);
  const durationRef = useRef(0);
  const scrubbingRef = useRef(false);
  const wasPlayingBeforeScrubRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const progressThumbRef = useRef<HTMLDivElement | null>(null);
  const scrubberInputRef = useRef<HTMLInputElement | null>(null);
  const timeTextRef = useRef<HTMLSpanElement | null>(null);

  const updateProgressDOM = useCallback((currentTime: number, totalDuration: number) => {
    const safeDur = totalDuration > 0 ? totalDuration : 0;
    const clampedTime = safeDur > 0 ? Math.min(Math.max(0, currentTime), safeDur) : 0;
    const pct = safeDur > 0 ? (clampedTime / safeDur) * 100 : 0;

    if (progressFillRef.current) {
      progressFillRef.current.style.width = `${pct}%`;
    }
    if (progressThumbRef.current) {
      progressThumbRef.current.style.left = `${pct}%`;
    }
    if (scrubberInputRef.current && !scrubbingRef.current) {
      scrubberInputRef.current.value = String(clampedTime);
    }
    if (timeTextRef.current) {
      timeTextRef.current.textContent = `${formatSeconds(clampedTime)} / ${formatSeconds(safeDur)}`;
    }
  }, []);

  const updateSplitFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  };

  const pauseBoth = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setIsBuffering(false);

    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (graded) graded.pause();
    if (raw) {
      raw.pause();
      raw.playbackRate = 1;
    }
  }, []);

  const startBoth = useCallback(async () => {
    if (!isVideo) return;
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (!graded || !raw) return;

    setMediaError(null);
    isPlayingRef.current = true;
    setIsPlaying(true);

    // Keep RAW muted unconditionally so audio plays strictly from the graded track
    raw.muted = true;
    graded.muted = isMuted;

    // Align raw video to master clock before starting
    if (Math.abs(raw.currentTime - graded.currentTime) > 0.04) {
      raw.currentTime = graded.currentTime;
    }

    if (raw.readyState < 3 || graded.readyState < 3) {
      setIsBuffering(true);
    }

    try {
      const gradedPlay = graded.play();
      const rawPlay = raw.play();
      const results = await Promise.allSettled([gradedPlay, rawPlay]);

      const gradedRejected = results[0].status === 'rejected';
      const rawRejected = results[1].status === 'rejected';

      if (gradedRejected || rawRejected) {
        // Fallback if unmuted autoplay/play was blocked by browser policy
        if (gradedRejected && !graded.muted) {
          graded.muted = true;
          setIsMuted(true);
          await Promise.all([graded.play(), raw.play()]);
        } else {
          throw new Error('Synchronized playback failed to start.');
        }
      }

      if (isPlayingRef.current) {
        setIsBuffering(false);
      }
    } catch {
      if (isPlayingRef.current) {
        pauseBoth();
        setMediaError('Unable to play the comparison videos cleanly. Click retry below.');
      }
    }
  }, [isMuted, isVideo, pauseBoth]);

  const togglePlay = () => {
    if (!isVideo) return;
    if (isPlayingRef.current) {
      pauseBoth();
    } else {
      void startBoth();
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (gradedVideoRef.current) {
      gradedVideoRef.current.muted = nextMuted;
    }
    if (rawVideoRef.current) {
      rawVideoRef.current.muted = true;
    }
  };

  const handleReset = () => {
    setPosition(50);
    setMediaError(null);
    if (!isVideo) return;

    pauseBoth();
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (graded) graded.currentTime = 0;
    if (raw) {
      raw.playbackRate = 1;
      raw.currentTime = 0;
    }
    updateProgressDOM(0, durationRef.current);
  };

  const handleRetry = () => {
    setMediaError(null);
    setIsBuffering(true);
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (graded) {
      graded.load();
    }
    if (raw) {
      raw.load();
    }
    updateProgressDOM(0, durationRef.current);
    setIsBuffering(false);
  };

  const seekBothTo = useCallback(
    (targetTime: number) => {
      const graded = gradedVideoRef.current;
      const raw = rawVideoRef.current;
      const maxDur = durationRef.current;
      const clamped = maxDur > 0 ? Math.min(Math.max(0, targetTime), maxDur) : 0;

      if (graded) graded.currentTime = clamped;
      if (raw) {
        raw.playbackRate = 1;
        raw.currentTime = clamped;
      }
      updateProgressDOM(clamped, maxDur);
    },
    [updateProgressDOM]
  );

  // Sync loop: keeps timeline bar updated without React re-renders and corrects any frame drift
  useEffect(() => {
    if (!isVideo) return;

    const tick = () => {
      const graded = gradedVideoRef.current;
      const raw = rawVideoRef.current;

      if (graded && raw) {
        const dur = durationRef.current || graded.duration || 0;
        if (!scrubbingRef.current) {
          updateProgressDOM(graded.currentTime, dur);
        }

        if (isPlayingRef.current && !scrubbingRef.current) {
          const drift = raw.currentTime - graded.currentTime;
          const absDrift = Math.abs(drift);

          if (!raw.seeking && !graded.seeking) {
            if (absDrift > 0.2) {
              raw.playbackRate = 1;
              raw.currentTime = graded.currentTime;
            } else if (absDrift > 0.04) {
              raw.playbackRate = drift < 0 ? 1.06 : 0.94;
            } else if (raw.playbackRate !== 1) {
              raw.playbackRate = 1;
            }
          }
        }
      }

      if (isPlayingRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    if (isPlaying) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, isVideo, updateProgressDOM]);

  // Pause automatically if browser tab becomes hidden and cleanup on unmount
  useEffect(() => {
    if (!isVideo) return;

    const onVisibilityChange = () => {
      if (document.hidden && isPlayingRef.current) {
        pauseBoth();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      gradedVideoRef.current?.pause();
      rawVideoRef.current?.pause();
    };
  }, [isVideo, pauseBoth]);

  const handleVideoMetadata = () => {
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (!graded || !raw) return;

    const gDur = Number.isFinite(graded.duration) ? graded.duration : 0;
    const rDur = Number.isFinite(raw.duration) ? raw.duration : 0;
    const commonDur = gDur > 0 && rDur > 0 ? Math.min(gDur, rDur) : gDur || rDur;

    if (commonDur > 0) {
      durationRef.current = commonDur;
      setDuration(commonDur);
      updateProgressDOM(graded.currentTime, commonDur);
    }
  };

  const handleVideoEnded = () => {
    if (!isPlayingRef.current) return;
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (!graded || !raw) return;

    // Synchronized seamless loop from frame 0
    graded.currentTime = 0;
    raw.playbackRate = 1;
    raw.currentTime = 0;
    updateProgressDOM(0, durationRef.current);
    void startBoth();
  };

  const handleWaiting = () => {
    if (!isPlayingRef.current) return;
    setIsBuffering(true);
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (graded && graded.readyState < 3 && raw && !raw.paused) {
      raw.pause();
    } else if (raw && raw.readyState < 3 && graded && !graded.paused) {
      graded.pause();
    }
  };

  const handleCanPlay = () => {
    const graded = gradedVideoRef.current;
    const raw = rawVideoRef.current;
    if (!graded || !raw) return;

    if (graded.readyState >= 3 && raw.readyState >= 3) {
      setIsBuffering(false);
      if (isPlayingRef.current && (graded.paused || raw.paused)) {
        void startBoth();
      }
    }
  };

  const handleVideoError = () => {
    pauseBoth();
    setMediaError('Comparison video stream could not be loaded.');
  };

  const splitLeft = Math.round(position);
  const splitRight = 100 - splitLeft;

  return (
    <div className="border border-white/12 bg-[#141414] p-4 sm:p-6">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#F2D34F]" />
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#F5F5F0]">
            POST-PRODUCTION BREAKDOWN / COLOR &amp; GRADE PASS
          </span>
        </div>
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#929292]">
          DRAG SLIDER OR USE ARROW KEYS
        </span>
      </div>

      {/* Interactive split comparison stage */}
      <div
        ref={containerRef}
        data-cursor="DRAG"
        onPointerDown={(e) => {
          draggingSplitRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateSplitFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingSplitRef.current) {
            updateSplitFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingSplitRef.current = false;
        }}
        onPointerCancel={() => {
          draggingSplitRef.current = false;
        }}
        onLostPointerCapture={() => {
          draggingSplitRef.current = false;
        }}
        className="relative aspect-video w-full overflow-hidden border border-white/10 bg-[#0B0B0B] select-none touch-none cursor-ew-resize"
      >
        {isVideo ? (
          <>
            {/* Right / bottom layer: Colour-graded video (master clock & single audio source) */}
            <video
              ref={gradedVideoRef}
              src={afterMedia}
              poster={afterPoster}
              preload="metadata"
              playsInline
              muted={isMuted}
              disablePictureInPicture
              controls={false}
              onLoadedMetadata={handleVideoMetadata}
              onWaiting={handleWaiting}
              onCanPlay={handleCanPlay}
              onEnded={handleVideoEnded}
              onError={handleVideoError}
              aria-label={afterLabel}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />

            {/* Left / top clipped layer: Original RAW video (strictly muted) */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <video
                ref={rawVideoRef}
                src={beforeMedia}
                poster={beforePoster}
                preload="metadata"
                playsInline
                muted
                disablePictureInPicture
                controls={false}
                onLoadedMetadata={handleVideoMetadata}
                onWaiting={handleWaiting}
                onCanPlay={handleCanPlay}
                onError={handleVideoError}
                aria-label={beforeLabel}
                className="pointer-events-none h-full w-full object-cover"
              />
            </div>
          </>
        ) : (
          <>
            <img
              src={afterMedia}
              alt={afterLabel}
              loading="lazy"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={beforeMedia}
                alt={beforeLabel}
                loading="lazy"
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
              />
            </div>
          </>
        )}

        {/* Corner Labels */}
        <div className="pointer-events-none absolute top-3 left-3 bg-[#0B0B0B]/85 border border-white/15 px-2.5 py-1 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] text-[#F5F5F0]">
          {beforeLabel}
        </div>
        <div className="pointer-events-none absolute top-3 right-3 bg-[#0B0B0B]/85 border border-[#F2D34F]/45 px-2.5 py-1 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] text-[#F2D34F]">
          {afterLabel}
        </div>

        {/* Buffering badge */}
        {isVideo && isBuffering && !mediaError && (
          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 border border-[#F2D34F]/40 bg-[#0B0B0B]/90 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F2D34F]">
            <Loader2 className="h-3 w-3 animate-spin" />
            SYNCING STREAMS
          </div>
        )}

        {/* Playback error overlay */}
        {mediaError && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0B0B0B]/90 p-6 text-center cursor-default"
          >
            <AlertCircle className="h-7 w-7 text-[#F2D34F]" />
            <p className="font-mono text-xs text-[#F5F5F0] max-w-md">{mediaError}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="border border-[#F2D34F] bg-[#F2D34F] px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#0B0B0B] hover:bg-[#f6dc6b] transition-colors cursor-pointer"
            >
              RETRY PLAYBACK
            </button>
          </div>
        )}

        {/* Yellow #F2D34F vertical divider & handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#F2D34F]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2D34F] bg-[#0B0B0B] text-[#F5F5F0] shadow-lg">
            <MoveHorizontal className="h-4 w-4 text-[#F2D34F]" />
          </div>
        </div>

        {/* Accessible keyboard split-slider */}
        <input
          type="range"
          min={2}
          max={98}
          value={splitLeft}
          aria-label="Compare original RAW and colour-graded video"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="peer sr-only"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-inset peer-focus-visible:ring-2 peer-focus-visible:ring-[#F2D34F]"
        />
      </div>

      {/* Shared synchronized playback controls (video mode) */}
      {isVideo && (
        <div className="mt-4 border border-white/10 bg-[#0B0B0B] px-3.5 sm:px-4 py-3 flex flex-col gap-3">
          {/* Top row: buttons + live readout */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause comparison playback' : 'Play comparison playback'}
                className="inline-flex items-center gap-2 border border-[#F2D34F] bg-[#F2D34F] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#0B0B0B] hover:bg-[#f6dc6b] transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    PAUSE
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    PLAY
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset playback and 50/50 split"
                className="inline-flex items-center gap-1.5 border border-white/15 bg-[#141414] px-3 py-1.5 font-mono text-[11px] tracking-[0.15em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                RESET
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute colour-graded audio' : 'Mute colour-graded audio'}
                className="inline-flex items-center gap-1.5 border border-white/15 bg-[#141414] px-3 py-1.5 font-mono text-[11px] tracking-[0.15em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#929292]" />
                    MUTED
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#F2D34F]" />
                    AUDIO
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.14em]">
              <span ref={timeTextRef} className="text-[#F5F5F0]">
                0:00.0 / {formatSeconds(duration)}
              </span>
              <span className="text-[#F2D34F]">
                SPLIT {splitLeft}% / {splitRight}%
              </span>
            </div>
          </div>

          {/* Shared timeline scrubber */}
          <div className="relative flex h-6 items-center">
            <div className="relative h-1.5 w-full rounded-full bg-white/15">
              <div
                ref={progressFillRef}
                className="absolute inset-y-0 left-0 rounded-full bg-[#F2D34F]"
                style={{ width: '0%' }}
              />
              <div
                ref={progressThumbRef}
                className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0B0B0B] bg-[#F2D34F] shadow"
                style={{ left: '0%' }}
              />
            </div>

            <input
              ref={scrubberInputRef}
              type="range"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.01}
              defaultValue={0}
              disabled={duration <= 0}
              aria-label="Seek synchronized video timeline"
              onPointerDown={() => {
                scrubbingRef.current = true;
                wasPlayingBeforeScrubRef.current = isPlayingRef.current;
                if (isPlayingRef.current) {
                  gradedVideoRef.current?.pause();
                  rawVideoRef.current?.pause();
                }
              }}
              onChange={(e) => {
                seekBothTo(Number(e.target.value));
              }}
              onPointerUp={() => {
                scrubbingRef.current = false;
                if (wasPlayingBeforeScrubRef.current) {
                  wasPlayingBeforeScrubRef.current = false;
                  void startBoth();
                }
              }}
              onPointerCancel={() => {
                scrubbingRef.current = false;
                wasPlayingBeforeScrubRef.current = false;
              }}
              className="absolute inset-0 h-full w-full opacity-0 cursor-pointer disabled:cursor-default"
            />
          </div>
        </div>
      )}

      {/* Footer caption */}
      {caption && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-[#929292] leading-relaxed">{caption}</p>
          {!isVideo && (
            <span className="font-mono text-[11px] text-[#F2D34F]">
              SPLIT {splitLeft}% / {splitRight}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
