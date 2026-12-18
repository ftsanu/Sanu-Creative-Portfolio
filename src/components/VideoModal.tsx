import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import type { FilmProject } from '../data/portfolio';
import { PlaceholderReelCanvas } from './PlaceholderReelCanvas';

interface VideoModalProps {
  project: FilmProject | null;
  onClose: () => void;
}

export function VideoModal({ project, onClose }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoMissing, setVideoMissing] = useState(false);
  const [simPlaying, setSimPlaying] = useState(true);
  const [simMuted, setSimMuted] = useState(false);
  const [simProgress, setSimProgress] = useState(0);

  // Reset state when project changes
  useEffect(() => {
    setVideoMissing(false);
    setSimPlaying(true);
    setSimMuted(false);
    setSimProgress(0);
  }, [project?.id]);

  // Simulated scrubber timer only when placeholder fallback is active
  useEffect(() => {
    if (!project || !videoMissing || !simPlaying) return;
    const timer = window.setInterval(() => {
      setSimProgress((p) => (p >= 100 ? 0 : p + 0.5));
    }, 100);
    return () => window.clearInterval(timer);
  }, [project, videoMissing, simPlaying]);

  // Pause video & release playback on close + Escape listener + body scroll lock
  useEffect(() => {
    if (!project) return;

    const videoEl = videoRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const handleClose = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute('src');
      videoRef.current.load();
    }
    setSimPlaying(false);
    onClose();
  };

  const aspectClass =
    project?.aspectRatio === '2:1'
      ? 'aspect-[2/1]'
      : project?.aspectRatio === '4:3'
        ? 'aspect-[4/3]'
        : 'aspect-video';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/92 backdrop-blur-md p-4 sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl border border-white/15 bg-[#141414] shadow-2xl overflow-hidden"
          >
            {/* Modal top bar */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 sm:px-6 py-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#F2D34F]">
                  {project.category.toUpperCase()}
                </span>
                <span className="text-white/20">/</span>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                  {project.year} • {project.duration}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close video player"
                className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Aspect-accurate Cinema viewport */}
            <div className={`relative ${aspectClass} max-h-[72vh] mx-auto w-full bg-[#0B0B0B]`}>
              {!videoMissing ? (
                <video
                  ref={videoRef}
                  src={project.video}
                  poster={project.thumbnail}
                  preload="metadata"
                  controls
                  autoPlay
                  playsInline
                  onError={() => setVideoMissing(true)}
                  className="h-full w-full object-contain bg-black"
                />
              ) : (
                <div className="relative h-full w-full flex flex-col justify-between">
                  <div className="absolute inset-0">
                    <PlaceholderReelCanvas
                      title={project.title}
                      label={project.placeholderLabel}
                      isPlaying={simPlaying}
                      progress={simProgress / 100}
                    />
                  </div>

                  {/* Simulated player controls for placeholder testing */}
                  <div className="relative z-10 mt-auto bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 sm:px-6 pt-10 pb-4">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={simProgress}
                      onChange={(e) => setSimProgress(Number(e.target.value))}
                      aria-label="Simulated timeline scrubber"
                      className="w-full accent-[#F2D34F] cursor-pointer mb-3"
                    />
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSimPlaying((p) => !p)}
                          aria-label={simPlaying ? 'Pause placeholder playback' : 'Play placeholder playback'}
                          className="inline-flex h-9 w-9 items-center justify-center border border-white/20 bg-[#0B0B0B]/80 text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] cursor-pointer"
                        >
                          {simPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSimMuted((m) => !m)}
                          aria-label={simMuted ? 'Unmute audio' : 'Mute audio'}
                          className="inline-flex h-9 w-9 items-center justify-center border border-white/20 bg-[#0B0B0B]/80 text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] cursor-pointer"
                        >
                          {simMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </button>
                        <span className="font-mono text-[11px] text-[#929292]">
                          PLACEHOLDER SIMULATOR ({simMuted ? 'MUTED' : 'AUDIO READY'})
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#F5F5F0]">
                        {project.duration}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Project details */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-4 sm:px-6 py-5 border-t border-white/10">
              <div className="md:col-span-8">
                <h3
                  id="video-modal-title"
                  className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F5F5F0]"
                >
                  {project.title}
                </h3>
                <p className="mt-2 text-sm text-[#929292] leading-relaxed">
                  {project.description}
                </p>
              </div>
              <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-5 flex flex-col justify-center gap-2">
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                    MY ROLE
                  </span>
                  <span className="text-sm text-[#F5F5F0]">{project.role}</span>
                </div>
                {project.isPlaceholder && (
                  <p className="font-mono text-[10px] text-[#F2D34F] leading-snug">
                    {project.placeholderLabel}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
