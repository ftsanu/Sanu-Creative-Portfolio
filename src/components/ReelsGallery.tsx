import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SITE_CONFIG, VERTICAL_REELS } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { PlaceholderReelCanvas } from './PlaceholderReelCanvas';

export function ReelsGallery() {
  const prefersReduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Drag & marquee refs
  const isHoveringRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const lastClientXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const manualPauseUntilRef = useRef(0);

  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Immersive viewer state
  const viewerVideoRef = useRef<HTMLVideoElement | null>(null);
  const [viewerVideoMissing, setViewerVideoMissing] = useState(false);
  const [viewerPlaying, setViewerPlaying] = useState(true);
  const [viewerMuted, setViewerMuted] = useState(false);
  const [simProgress, setSimProgress] = useState(0);

  // Duplicate track items slightly for seamless horizontal marquee glide
  const marqueeReels = useMemo(
    () => [
      ...VERTICAL_REELS.map((reel, originalIndex) => ({
        reel,
        originalIndex,
        key: `set1-${reel.id}`,
      })),
      ...VERTICAL_REELS.map((reel, originalIndex) => ({
        reel,
        originalIndex,
        key: `set2-${reel.id}`,
      })),
    ],
    []
  );

  const activeReel = activeIndex !== null ? VERTICAL_REELS[activeIndex] : null;

  // Gentle auto-glide marquee + momentum inertia loop
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const halfWidth = el.scrollWidth / 2;

      if (!isDraggingRef.current) {
        // Apply momentum decay after drag release
        if (Math.abs(velocityRef.current) > 8) {
          el.scrollLeft -= velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.06, dt);
          manualPauseUntilRef.current = now + 900;
        } else if (
          !prefersReduced &&
          !isHoveringRef.current &&
          activeIndex === null &&
          now > manualPauseUntilRef.current
        ) {
          // Gentle horizontal marquee glide
          el.scrollLeft += 34 * dt;
        }
      }

      // Seamless wraparound when reaching doubled end or start
      if (halfWidth > 0) {
        if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        } else if (el.scrollLeft <= 0 && velocityRef.current > 0) {
          el.scrollLeft += halfWidth;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced, activeIndex]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only handle primary mouse button or touch
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    lastClientXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    setIsDraggingUI(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = trackRef.current;
    if (!el) return;

    const dxTotal = e.clientX - dragStartXRef.current;
    if (Math.abs(dxTotal) > 6) {
      dragMovedRef.current = true;
      if (!el.hasPointerCapture(e.pointerId)) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
      }
    }

    if (dragMovedRef.current) {
      el.scrollLeft = dragStartScrollRef.current - dxTotal;
      const now = performance.now();
      const dt = Math.max(8, now - lastTimeRef.current);
      const instantVelocity = ((e.clientX - lastClientXRef.current) / dt) * 1000;
      velocityRef.current = instantVelocity * 0.7 + velocityRef.current * 0.3;
      lastClientXRef.current = e.clientX;
      lastTimeRef.current = now;
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);
    manualPauseUntilRef.current = performance.now() + 1000;

    const el = trackRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    // Clear moved flag shortly after click fires
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 40);
  };

  const scrollByCards = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    manualPauseUntilRef.current = performance.now() + 1500;
    el.scrollBy({ left: dir === 'left' ? -330 : 330, behavior: 'smooth' });
  };

  // Immersive viewer controls
  const closeViewer = useCallback(() => {
    if (viewerVideoRef.current) {
      viewerVideoRef.current.pause();
      viewerVideoRef.current.removeAttribute('src');
      viewerVideoRef.current.load();
    }
    setActiveIndex(null);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev + 1) % VERTICAL_REELS.length
    );
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + VERTICAL_REELS.length) % VERTICAL_REELS.length
    );
  }, []);

  // Placeholder simulated scrubber timer when real .mp4 isn't provided yet
  useEffect(() => {
    if (activeIndex === null || !viewerVideoMissing || !viewerPlaying) return;
    const id = window.setInterval(() => {
      setSimProgress((p) => (p >= 100 ? 0 : p + 0.6));
    }, 100);
    return () => window.clearInterval(id);
  }, [activeIndex, viewerVideoMissing, viewerPlaying]);

  useEffect(() => {
    if (activeIndex === null) return;

    setViewerVideoMissing(false);
    setViewerPlaying(true);
    setSimProgress(0);

    const videoEl = viewerVideoRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeViewer();
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
    };
  }, [activeIndex, closeViewer, goNext, goPrev]);

  return (
    <section
      id="reels"
      className="relative bg-[#141414] py-24 sm:py-32 border-t border-white/10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-3">
              {SITE_CONFIG.sections.reels.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-[-0.03em] text-[#F5F5F0]">
              {SITE_CONFIG.sections.reels.heading}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="font-serif italic text-xl sm:text-2xl text-[#F5F5F0]/85">
              {SITE_CONFIG.sections.reels.supportingLine}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollByCards('left')}
                aria-label="Scroll reels left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0B] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards('right')}
                aria-label="Scroll reels right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0B] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Drag indicator pill */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0B0B]/70 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#929292]">
            <GripHorizontal className="h-3.5 w-3.5 text-[#F2D34F]" />
            <span>DRAG, SWIPE OR SCROLL — CLICK ANY FRAME TO WATCH</span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#929292]">
            {VERTICAL_REELS.length} VERTICAL REELS (3:4 &amp; 9:16)
          </span>
        </div>
      </div>

      {/* Full-bleed Draggable Horizontal Marquee Track */}
      <div
        ref={trackRef}
        data-cursor={isDraggingUI ? 'DRAG' : ''}
        onMouseEnter={() => {
          isHoveringRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveringRef.current = false;
        }}
        onWheel={() => {
          manualPauseUntilRef.current = performance.now() + 1400;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`mt-8 flex gap-5 sm:gap-7 overflow-x-auto px-4 sm:px-8 lg:px-14 py-6 no-scrollbar select-none ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {marqueeReels.map(({ reel, originalIndex, key }, idx) => {
          // Subtle alternating editorial stagger for layered floating depth
          const verticalShift = idx % 2 === 0 ? 'translate-y-0' : 'sm:translate-y-4';
          const cardAspect =
            reel.aspectRatio === '3:4' ? 'aspect-[3/4]' : 'aspect-[9/16]';

          return (
            <motion.article
              key={key}
              whileHover={prefersReduced ? undefined : { y: -8, scale: 1.015 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative shrink-0 ${verticalShift}`}
            >
              <button
                type="button"
                data-cursor="PLAY"
                onClick={() => {
                  if (dragMovedRef.current) return;
                  setActiveIndex(originalIndex);
                }}
                aria-label={`Play vertical reel ${reel.title}`}
                className={`relative block h-[418px] sm:h-[484px] w-auto ${cardAspect} overflow-hidden rounded-2xl border border-white/15 bg-[#0B0B0B] text-left shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-colors group-hover:border-[#F2D34F]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] cursor-pointer`}
              >
                <img
                  src={reel.thumbnail}
                  alt={`${reel.title} poster`}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />

                {/* Cinematic vignette */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/95 via-transparent to-[#0B0B0B]/60" />

                {/* Top category & duration */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/15 bg-[#0B0B0B]/80 backdrop-blur-xs px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#F2D34F]">
                    {reel.category.toUpperCase()}
                  </span>
                  <span className="rounded-full bg-[#0B0B0B]/75 px-2 py-0.5 font-mono text-[10px] text-[#F5F5F0]/80">
                    {reel.duration}
                  </span>
                </div>

                {/* Tactile center play button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-[#0B0B0B]/70 text-[#F5F5F0] backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B]">
                    <Play className="h-5 w-5 fill-current translate-x-0.5" />
                  </span>
                </div>

                {/* Bottom title & role */}
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <p className="font-mono text-[9px] tracking-[0.18em] text-[#929292]">
                    {reel.role.toUpperCase()}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#F5F5F0] leading-snug group-hover:text-[#F2D34F] transition-colors">
                    {reel.title}
                  </h3>
                </div>
              </button>
            </motion.article>
          );
        })}
      </div>

      {/* Immersive 9:16 Vertical Video Viewer */}
      <AnimatePresence>
        {activeReel && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Vertical reel viewer: ${activeReel.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeViewer}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/95 backdrop-blur-md p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex items-center gap-3 sm:gap-6 max-h-[92vh]"
            >
              {/* Prev */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous vertical reel"
                className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#141414] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Aspect-accurate Immersive Frame (3:4 or 9:16) with non-overlapping header & footer */}
              <motion.div
                key={activeReel.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative flex flex-col max-h-[90vh] w-[min(92vw,440px)] rounded-2xl border border-white/15 bg-[#141414] overflow-hidden shadow-2xl"
              >
                {/* Top Viewer HUD */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#141414] px-4 py-3 shrink-0">
                  <span className="rounded-full border border-white/15 bg-[#0B0B0B] px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F2D34F]">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(VERTICAL_REELS.length).padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextMuted = !viewerMuted;
                        setViewerMuted(nextMuted);
                        if (viewerVideoRef.current) {
                          viewerVideoRef.current.muted = nextMuted;
                        }
                      }}
                      aria-label={viewerMuted ? 'Unmute reel' : 'Mute reel'}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0B0B0B] text-[#F5F5F0] hover:border-[#F2D34F] cursor-pointer"
                    >
                      {viewerMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-[#F2D34F]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={closeViewer}
                      aria-label="Close reel viewer"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0B0B0B] text-[#F5F5F0] hover:border-[#F2D34F] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Video Stage (unobstructed native controls) */}
                <div className="flex-1 min-h-0 bg-black flex items-center justify-center overflow-hidden">
                  <div
                    className={`relative h-full max-h-[64vh] max-w-full ${
                      activeReel.aspectRatio === '3:4' ? 'aspect-[3/4]' : 'aspect-[9/16]'
                    } bg-black`}
                  >
                    {!viewerVideoMissing ? (
                      <video
                        ref={viewerVideoRef}
                        key={activeReel.id}
                        src={activeReel.video}
                        poster={activeReel.thumbnail}
                        preload="metadata"
                        controls
                        autoPlay
                        loop
                        muted={viewerMuted}
                        playsInline
                        onPlay={() => setViewerPlaying(true)}
                        onPause={() => setViewerPlaying(false)}
                        onError={() => setViewerVideoMissing(true)}
                        className="h-full w-full object-contain bg-black"
                      />
                    ) : (
                      <PlaceholderReelCanvas
                        title={activeReel.title}
                        label={activeReel.placeholderLabel}
                        isPlaying={viewerPlaying}
                        progress={simProgress / 100}
                      />
                    )}
                  </div>
                </div>

                {/* Bottom Metadata & Controls Footer */}
                <div className="border-t border-white/10 bg-[#141414] px-4 py-3.5 space-y-2.5 shrink-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#F2D34F]">
                        {activeReel.category.toUpperCase()} • {activeReel.aspectRatio} • {activeReel.year}
                      </p>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#F5F5F0] truncate">
                        {activeReel.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#929292]">
                        {activeReel.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    {viewerVideoMissing ? (
                      <button
                        type="button"
                        onClick={() => setViewerPlaying((p) => !p)}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] cursor-pointer"
                      >
                        {viewerPlaying ? (
                          <>
                            <Pause className="h-3 w-3" /> PAUSE
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" /> PLAY
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] tracking-[0.14em] text-[#929292]">
                        {activeReel.duration}
                      </span>
                    )}

                    <div className="flex sm:hidden items-center gap-2">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous reel"
                        className="rounded-lg border border-white/20 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[10px] text-[#F5F5F0]"
                      >
                        PREV
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next reel"
                        className="rounded-lg border border-white/20 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[10px] text-[#F5F5F0]"
                      >
                        NEXT
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Next */}
              <button
                type="button"
                onClick={goNext}
                aria-label="Next vertical reel"
                className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#141414] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
