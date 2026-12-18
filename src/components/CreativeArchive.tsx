import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Folder,
  Home,
  Image as ImageIcon,
  Instagram,
  Pause,
  Play,
  RotateCcw,
  Video,
  X,
} from 'lucide-react';
import {
  frames,
  instagramContributions,
  otherWorks,
  SITE_CONFIG,
  snaps,
  type ArchiveMediaItem,
} from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { PlaceholderReelCanvas } from './PlaceholderReelCanvas';

type FolderKey =
  | 'root'
  | 'otherWorks'
  | 'instagramContributions'
  | 'frames'
  | 'snaps';

interface FolderMeta {
  key: Exclude<FolderKey, 'root'>;
  name: string;
  description: string;
  itemCount: number;
  icon: typeof Film;
}

const ARCHIVE_FOLDERS: FolderMeta[] = [
  {
    key: 'otherWorks',
    name: 'other works',
    description: 'Additional edited cuts, experimental montages, and side timelines.',
    itemCount: otherWorks.length,
    icon: Video,
  },
  {
    key: 'instagramContributions',
    name: 'instagram contributions',
    description: 'Selected collaborative Reels and posts published on partner Instagram pages.',
    itemCount: instagramContributions.length,
    icon: Instagram,
  },
  {
    key: 'frames',
    name: 'frames',
    description: 'Captured video footage, camera movement tests, and raw visual studies.',
    itemCount: frames.length,
    icon: Film,
  },
  {
    key: 'snaps',
    name: 'snaps',
    description: 'Still photography, street geometry, and candid frames captured on location.',
    itemCount: snaps.length,
    icon: Camera,
  },
];

export function CreativeArchive() {
  const prefersReduced = usePrefersReducedMotion();
  const [currentFolder, setCurrentFolder] = useState<FolderKey>('root');
  const [history, setHistory] = useState<FolderKey[]>(['root']);
  const [historyIdx, setHistoryIdx] = useState(0);

  // Video & Photo lightboxes
  const [activeVideoItem, setActiveVideoItem] = useState<ArchiveMediaItem | null>(null);
  const [videoMissing, setVideoMissing] = useState(false);
  const [simPlaying, setSimPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [activeSnapIndex, setActiveSnapIndex] = useState<number | null>(null);
  const [failedContribThumbs, setFailedContribThumbs] = useState<Record<string, boolean>>({});

  const activeFolderMeta = ARCHIVE_FOLDERS.find((f) => f.key === currentFolder);
  const activeSnap =
    activeSnapIndex !== null ? snaps[activeSnapIndex] ?? null : null;

  const navigateTo = (target: FolderKey) => {
    if (target === currentFolder) return;
    const sliced = history.slice(0, historyIdx + 1);
    const nextHistory = [...sliced, target];
    setHistory(nextHistory);
    setHistoryIdx(nextHistory.length - 1);
    setCurrentFolder(target);
  };

  const goBack = () => {
    if (historyIdx > 0) {
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      setCurrentFolder(history[nextIdx]);
    } else if (currentFolder !== 'root') {
      navigateTo('root');
    }
  };

  const resetToRoot = () => {
    setCurrentFolder('root');
    setHistory(['root']);
    setHistoryIdx(0);
  };

  const closeVideoModal = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute('src');
      videoRef.current.load();
    }
    setActiveVideoItem(null);
  }, []);

  const closeSnapModal = useCallback(() => {
    setActiveSnapIndex(null);
  }, []);

  const nextSnap = useCallback(() => {
    setActiveSnapIndex((prev) =>
      prev === null ? 0 : (prev + 1) % snaps.length
    );
  }, []);

  const prevSnap = useCallback(() => {
    setActiveSnapIndex((prev) =>
      prev === null ? 0 : (prev - 1 + snaps.length) % snaps.length
    );
  }, []);

  // Video modal Escape & cleanup
  useEffect(() => {
    if (!activeVideoItem) return;
    setVideoMissing(false);
    setSimPlaying(true);

    const videoEl = videoRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeVideoModal();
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
  }, [activeVideoItem, closeVideoModal]);

  // Snap lightbox Escape & Arrow navigation
  useEffect(() => {
    if (activeSnapIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSnapModal();
      else if (e.key === 'ArrowRight') nextSnap();
      else if (e.key === 'ArrowLeft') prevSnap();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSnapIndex, closeSnapModal, nextSnap, prevSnap]);

  return (
    <section
      id="archive"
      className="relative bg-[#0B0B0B] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12 border-b border-white/10">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-3">
              {SITE_CONFIG.sections.archive.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-[-0.03em] text-[#F5F5F0]">
              {SITE_CONFIG.sections.archive.heading}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/85">
              {SITE_CONFIG.sections.archive.supportingLine}
            </p>
          </div>
        </div>

        {/* macOS Finder-inspired Dark Charcoal Window */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
          className="mt-12 overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
        >
          {/* Finder Titlebar & Toolbar */}
          <div className="border-b border-white/10 bg-[#1a1a1c] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
            {/* Left: Traffic Lights & Back/Home Controls */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2" aria-label="Archive window controls">
                <button
                  type="button"
                  onClick={resetToRoot}
                  title="Return to root folders"
                  aria-label="Reset archive to root folder view"
                  className="h-3 w-3 rounded-full bg-[#ff5f57] hover:opacity-80 transition-opacity cursor-pointer"
                />
                <button
                  type="button"
                  onClick={goBack}
                  title="Go back"
                  aria-label="Go back to previous folder"
                  className="h-3 w-3 rounded-full bg-[#febc2e] hover:opacity-80 transition-opacity cursor-pointer"
                />
                <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
              </div>

              <div className="h-4 w-px bg-white/12 hidden sm:block" />

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={currentFolder === 'root' && historyIdx === 0}
                  aria-label="Back"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#141414] text-[#F5F5F0] disabled:opacity-35 hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer disabled:cursor-default"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetToRoot}
                  aria-label="Archive root home"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#141414] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
                >
                  <Home className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Center: Breadcrumbs */}
            <nav aria-label="Archive breadcrumbs" className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={resetToRoot}
                className={`transition-colors cursor-pointer ${
                  currentFolder === 'root'
                    ? 'text-[#F2D34F] font-semibold'
                    : 'text-[#929292] hover:text-[#F5F5F0]'
                }`}
              >
                creative-archive
              </button>

              {activeFolderMeta && (
                <>
                  <span className="text-white/25">/</span>
                  <span className="text-[#F2D34F] font-semibold">
                    {activeFolderMeta.name}
                  </span>
                </>
              )}
            </nav>

            {/* Right: Reset / Item Count */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#929292]">
                {activeFolderMeta
                  ? `${activeFolderMeta.itemCount} ITEMS`
                  : `${ARCHIVE_FOLDERS.length} FOLDERS`}
              </span>
              {currentFolder !== 'root' && (
                <button
                  type="button"
                  onClick={resetToRoot}
                  aria-label="Return to folders view"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#141414] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  FOLDERS
                </button>
              )}
            </div>
          </div>

          {/* Finder Main Content Canvas */}
          <div className="p-6 sm:p-10 min-h-[400px] bg-[#0f0f10]">
            <AnimatePresence mode="wait">
              {currentFolder === 'root' ? (
                <motion.div
                  key="archive-root"
                  initial={prefersReduced ? false : { opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {ARCHIVE_FOLDERS.map((folder, idx) => {
                      const Icon = folder.icon;
                      return (
                        <motion.button
                          key={folder.key}
                          type="button"
                          onClick={() => navigateTo(folder.key)}
                          whileHover={prefersReduced ? undefined : { y: -4 }}
                          transition={{ duration: 0.22 }}
                          className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141414] p-5 sm:p-6 text-left hover:border-[#F2D34F]/60 hover:bg-[#18181a] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F]"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-7">
                              <div className="relative flex h-13 w-13 items-center justify-center rounded-xl border border-[#F2D34F]/25 bg-[#F2D34F]/10 text-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B] transition-colors">
                                <Folder className="h-6 w-6" />
                              </div>
                              <Icon className="h-4 w-4 text-[#929292] group-hover:text-[#F2D34F] transition-colors" />
                            </div>

                            <p className="font-mono text-[10px] tracking-[0.2em] text-[#929292]">
                              0{idx + 1} / FOLDER
                            </p>
                            <h3 className="mt-1 font-display text-xl sm:text-2xl leading-tight font-bold tracking-tight text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors">
                              {folder.name}
                            </h3>
                            <p className="mt-2.5 text-sm text-[#929292] leading-relaxed">
                              {folder.description}
                            </p>
                          </div>

                          <div className="mt-7 pt-4 border-t border-white/8 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#929292] group-hover:text-[#F5F5F0]">
                            <span>{folder.itemCount} ITEMS</span>
                            <span className="text-[#F2D34F]">OPEN FOLDER →</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`archive-${currentFolder}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Folder header inside Finder */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F0]">
                        {activeFolderMeta?.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#929292]">
                        {activeFolderMeta?.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={goBack}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#141414] px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      BACK TO FOLDERS
                    </button>
                  </div>

                  {/* Folder Items: Snaps Natural-Aspect Masonry, Mixed-Aspect Other Works Masonry, Instagram Contributions, or 16:9 Frames Grid */}
                  {currentFolder === 'instagramContributions' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {instagramContributions.map((item) => {
                        const isPost = item.type === 'post';
                        const showFallback =
                          !item.thumbnail || Boolean(failedContribThumbs[item.id]);

                        return (
                          <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${item.title} — Open on Instagram`}
                            className={`group flex flex-col justify-between overflow-hidden rounded-xl border bg-[#141414] text-left transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] ${
                              isPost
                                ? 'border-[#F2D34F]/40 hover:border-[#F2D34F]'
                                : 'border-white/12 hover:border-[#F2D34F]/55'
                            }`}
                          >
                            {/* Media preview surface: 9:16 vertical reel frame vs 4:5 framed Instagram Post */}
                            <div
                              className={`relative aspect-[9/16] w-full overflow-hidden ${
                                isPost
                                  ? 'bg-[#09090a] flex items-center justify-center p-3'
                                  : 'bg-black'
                              }`}
                            >
                              {!showFallback ? (
                                isPost ? (
                                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-[#F2D34F]/30 bg-black shadow-lg">
                                    <img
                                      src={item.thumbnail}
                                      alt={`${item.title} preview`}
                                      loading="lazy"
                                      onError={() =>
                                        setFailedContribThumbs((prev) => ({
                                          ...prev,
                                          [item.id]: true,
                                        }))
                                      }
                                      className="h-full w-full object-cover object-[50%_40%] transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                                  </div>
                                ) : (
                                  <>
                                    <img
                                      src={item.thumbnail}
                                      alt={`${item.title} preview`}
                                      loading="lazy"
                                      onError={() =>
                                        setFailedContribThumbs((prev) => ({
                                          ...prev,
                                          [item.id]: true,
                                        }))
                                      }
                                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                                  </>
                                )
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B0B0B] p-6 text-center">
                                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F2D34F]/35 bg-[#141414] text-[#F2D34F] mb-4">
                                    <Instagram className="h-6 w-6" />
                                  </div>
                                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#F2D34F]">
                                    {isPost ? 'INSTAGRAM POST' : 'INSTAGRAM REEL'}
                                  </span>
                                  <p className="mt-2 font-mono text-xs text-[#929292]">
                                    /{isPost ? 'p' : 'reel'}/{item.shortcode}
                                  </p>
                                  <span className="mt-4 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#141414] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F0]">
                                    OPEN ON INSTAGRAM
                                    <ArrowUpRight className="h-3 w-3 text-[#F2D34F]" />
                                  </span>
                                </div>
                              )}

                              {/* Top badges distinguishing Reel vs Instagram Post */}
                              <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.15em] ${
                                    isPost
                                      ? 'bg-[#F2D34F] text-[#0B0B0B]'
                                      : 'border border-white/20 bg-[#0B0B0B]/85 text-[#F5F5F0] backdrop-blur-sm'
                                  }`}
                                >
                                  {isPost ? (
                                    <ImageIcon className="h-2.5 w-2.5" />
                                  ) : (
                                    <Clapperboard className="h-2.5 w-2.5 text-[#F2D34F]" />
                                  )}
                                  {isPost ? 'INSTAGRAM POST' : 'REEL'}
                                </span>

                                <span className="rounded-full border border-white/15 bg-[#0B0B0B]/85 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.15em] text-[#F2D34F] backdrop-blur-sm">
                                  {item.indexLabel}
                                </span>
                              </div>
                            </div>

                            {/* Card footer */}
                            <div className="p-4 flex items-center justify-between gap-3 border-t border-white/8">
                              <div className="min-w-0">
                                <h4 className="font-display text-base font-bold text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors truncate">
                                  {item.title}
                                </h4>
                                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] text-[#929292] truncate max-w-full">
                                  <Instagram className="h-3 w-3 shrink-0 text-[#F2D34F]/85" />
                                  <span className="truncate">
                                    /{isPost ? 'p' : 'reel'}/{item.shortcode}
                                  </span>
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] text-[#F2D34F] shrink-0">
                                OPEN
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </span>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  ) : currentFolder === 'snaps' ? (
                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                      {snaps.map((snap, idx) => (
                        <button
                          key={snap.id}
                          type="button"
                          data-cursor="VIEW"
                          onClick={() => setActiveSnapIndex(idx)}
                          aria-label={`View ${snap.alt ?? snap.title}`}
                          className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-xl border border-white/12 bg-[#141414] text-left hover:border-[#F2D34F]/55 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] cursor-pointer"
                        >
                          <div className="relative w-full overflow-hidden bg-black">
                            <img
                              src={snap.thumbnail}
                              alt={snap.alt ?? snap.title}
                              loading="lazy"
                              className="block w-full h-auto transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-[#F2D34F]/50 bg-[#0B0B0B]/85 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#F2D34F] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              VIEW
                            </span>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between gap-3">
                            <p className="font-mono text-[11px] text-[#F5F5F0]/85 group-hover:text-[#F2D34F] transition-colors truncate">
                              {snap.title}
                            </p>
                            <span className="font-mono text-[10px] tracking-[0.14em] text-[#929292] group-hover:text-[#F2D34F] shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : currentFolder === 'otherWorks' ? (
                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                      {otherWorks.map((item) => {
                        const isPortrait = item.aspectRatio === '9:16';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-cursor="PLAY"
                            onClick={() => setActiveVideoItem(item)}
                            className="group mb-5 block w-full break-inside-avoid overflow-hidden rounded-xl border border-white/12 bg-[#141414] text-left hover:border-[#F2D34F]/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] cursor-pointer"
                          >
                            <div
                              className={`relative ${
                                isPortrait ? 'aspect-[9/16]' : 'aspect-video'
                              } w-full overflow-hidden bg-black`}
                            >
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                              <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-[#0B0B0B]/80 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#F2D34F]">
                                {isPortrait ? '9:16 PORTRAIT' : '16:9 LANDSCAPE'}
                              </span>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-[#0B0B0B]/75 text-[#F5F5F0] transition-all duration-300 group-hover:scale-110 group-hover:border-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B]">
                                  <Play className="h-4 w-4 fill-current translate-x-0.5" />
                                </span>
                              </div>
                            </div>
                            <div className="p-4 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <h4 className="font-display text-base font-bold text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors truncate">
                                  {item.title}
                                </h4>
                                <p className="mt-0.5 text-xs text-[#929292]">
                                  {item.description}
                                </p>
                              </div>
                              <span className="font-mono text-[10px] tracking-[0.14em] text-[#F2D34F] shrink-0">
                                PLAY
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {frames.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-cursor="PLAY"
                          onClick={() => setActiveVideoItem(item)}
                          className="group overflow-hidden rounded-xl border border-white/12 bg-[#141414] text-left hover:border-[#F2D34F]/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] cursor-pointer"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-black">
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-[#0B0B0B]/75 text-[#F5F5F0] transition-all duration-300 group-hover:scale-110 group-hover:border-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B]">
                                <Play className="h-4 w-4 fill-current translate-x-0.5" />
                              </span>
                            </div>
                            {item.isPlaceholder && (
                              <span className="absolute top-3 right-3 rounded-full border border-[#F2D34F]/40 bg-[#0B0B0B]/85 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#F2D34F]">
                                PLACEHOLDER
                              </span>
                            )}
                          </div>
                          <div className="p-4 sm:p-5">
                            <h4 className="font-display text-base sm:text-lg font-bold text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors">
                              {item.title}
                            </h4>
                            <p className="mt-1 text-xs sm:text-sm text-[#929292]">
                              {item.description}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Archive Video Modal ("other works" & "frames") */}
      <AnimatePresence>
        {activeVideoItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeVideoItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeVideoModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/92 backdrop-blur-md p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-2xl ${
                activeVideoItem.aspectRatio === '9:16' ? 'max-w-md' : 'max-w-4xl'
              }`}
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#F2D34F]">
                  ARCHIVE / {activeVideoItem.title}
                </span>
                <button
                  type="button"
                  onClick={closeVideoModal}
                  aria-label="Close archive video preview"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 font-mono text-[10px] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] cursor-pointer"
                >
                  ESC <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className={`relative bg-black mx-auto ${
                  activeVideoItem.aspectRatio === '9:16'
                    ? 'h-[72vh] max-h-[680px] max-w-full aspect-[9/16]'
                    : 'aspect-video w-full'
                }`}
              >
                {!videoMissing ? (
                  <video
                    ref={videoRef}
                    src={activeVideoItem.mediaPath}
                    poster={activeVideoItem.thumbnail}
                    preload="metadata"
                    controls
                    autoPlay
                    playsInline
                    onError={() => setVideoMissing(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="relative h-full w-full">
                    <PlaceholderReelCanvas
                      title={activeVideoItem.title}
                      label={activeVideoItem.placeholderLabel}
                      isPlaying={simPlaying}
                    />
                    <button
                      type="button"
                      onClick={() => setSimPlaying((p) => !p)}
                      aria-label={simPlaying ? 'Pause placeholder' : 'Play placeholder'}
                      className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0B0B]/85 px-3 py-2 font-mono text-[10px] text-[#F5F5F0] hover:border-[#F2D34F] cursor-pointer"
                    >
                      {simPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" /> PAUSE
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" /> PLAY
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="px-5 py-4 border-t border-white/10">
                <p className="text-sm text-[#929292]">{activeVideoItem.description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Archive Photo Lightbox ("snaps") */}
      <AnimatePresence>
        {activeSnap && activeSnapIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo lightbox: ${activeSnap.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSnapModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/94 backdrop-blur-md p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex items-center gap-3 sm:gap-6 max-w-5xl w-full justify-center"
            >
              <button
                type="button"
                onClick={prevSnap}
                aria-label="Previous photograph"
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#141414] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <motion.div
                key={activeSnap.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#141414] shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-[#F2D34F]">
                    SNAP {String(activeSnapIndex + 1).padStart(2, '0')} /{' '}
                    {String(snaps.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={closeSnapModal}
                    aria-label="Close photograph lightbox"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1 font-mono text-[10px] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] cursor-pointer"
                  >
                    ESC <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="bg-black flex items-center justify-center max-h-[75vh] overflow-hidden p-2 sm:p-4">
                  <img
                    src={activeSnap.mediaPath}
                    alt={activeSnap.alt ?? activeSnap.title}
                    className="max-h-[70vh] max-w-full w-auto h-auto object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-white/10">
                  <div className="min-w-0">
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#F5F5F0] truncate">
                      {activeSnap.title}
                    </h4>
                  </div>

                  <div className="flex sm:hidden items-center gap-2">
                    <button
                      type="button"
                      onClick={prevSnap}
                      aria-label="Previous photograph"
                      className="rounded-lg border border-white/20 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[10px] text-[#F5F5F0]"
                    >
                      PREV
                    </button>
                    <button
                      type="button"
                      onClick={nextSnap}
                      aria-label="Next photograph"
                      className="rounded-lg border border-white/20 bg-[#0B0B0B] px-3 py-1.5 font-mono text-[10px] text-[#F5F5F0]"
                    >
                      NEXT
                    </button>
                  </div>
                </div>
              </motion.div>

              <button
                type="button"
                onClick={nextSnap}
                aria-label="Next photograph"
                className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#141414] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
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
