import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Film, MapPin, Play } from 'lucide-react';
import { SITE_CONFIG } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function Hero() {
  const prefersReduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  // Only load and play the hero video when the hero section enters the viewport
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setShouldLoadVideo(true);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Pause hero video when scrolled out of view or when reduced motion is preferred
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadVideo || videoFailed) return;

    if (prefersReduced || !isInView) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Ignore browser autoplay interruption; poster remains visible
        });
      }
    }
  }, [shouldLoadVideo, isInView, prefersReduced, videoFailed]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0B0B] flex flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {/* Full-viewport background video with poster & graceful error fallback */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#0B0B0B]">
        {!videoFailed && !prefersReduced && shouldLoadVideo ? (
          <video
            ref={videoRef}
            className="h-full w-full object-cover object-[50%_58%] sm:object-[48%_56%] scale-[1.02]"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={SITE_CONFIG.heroMedia.poster}
            onError={() => setVideoFailed(true)}
          >
            <source
              src={SITE_CONFIG.heroMedia.video}
              type="video/mp4"
              onError={() => setVideoFailed(true)}
            />
          </video>
        ) : (
          <img
            src={
              posterFailed
                ? '/media/hero/hero-fallback.svg'
                : SITE_CONFIG.heroMedia.poster
            }
            alt="Sanu Abraham cinematic hero background frame"
            onError={() => setPosterFailed(true)}
            className="h-full w-full object-cover object-[50%_58%] sm:object-[48%_56%] scale-[1.02]"
          />
        )}

        {/* Dark cinematic overlays & left-weighted contrast scrim for crisp white text */}
        <div className="absolute inset-0 bg-[#0B0B0B]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/88 via-[#0B0B0B]/50 to-[#0B0B0B]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/70" />
        <div
          aria-hidden="true"
          className="absolute right-[8%] top-1/4 h-[440px] w-[440px] rounded-full bg-[#F2D34F]/10 blur-[150px]"
        />
      </div>

      {/* Top metadata bar */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4"
        >
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F2D34F]/40 bg-[#0B0B0B]/80 px-3.5 py-1 font-mono text-[11px] tracking-[0.16em] text-[#F5F5F0]">
              <span className="h-2 w-2 rounded-full bg-[#F2D34F] animate-pulse" />
              {SITE_CONFIG.availability}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              <MapPin className="h-3.5 w-3.5 text-[#F2D34F]" />
              {SITE_CONFIG.location.toUpperCase()}
            </span>
          </div>

          {SITE_CONFIG.heroMedia.isPlaceholder && (
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141414]/85 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#929292]">
              <Film className="h-3 w-3 text-[#F2D34F]" />
              <span>HERO SHOWREEL PLACEHOLDER</span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Main Split Hero: Left Headline & Actions, Right Transparent Portrait Cutout */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10 my-auto pt-8 lg:pt-10 pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end">
          {/* Left Typography & CTAs */}
          <div className="lg:col-span-7 pb-4 lg:pb-14">
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="font-mono text-xs sm:text-sm tracking-[0.24em] text-[#F2D34F] mb-4"
            >
              {SITE_CONFIG.brandName} — {SITE_CONFIG.identity.toUpperCase()}
            </motion.p>

            <h1 className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.92] text-[clamp(2.4rem,6.4vw,5.6rem)] text-[#F5F5F0]">
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                {SITE_CONFIG.headlineLine1}
              </motion.span>
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F0] via-[#F5F5F0] to-[#F2D34F]"
              >
                {SITE_CONFIG.headlineLine2}
              </motion.span>
            </h1>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-7 space-y-4 max-w-xl"
            >
              <p className="font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/90">
                “{SITE_CONFIG.secondaryTagline}”
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#D0D0C8]">
                {SITE_CONFIG.introduction}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.52 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                data-cursor="WATCH"
                onClick={() => scrollToSection('films')}
                className="group inline-flex items-center gap-3 rounded-lg bg-[#F2D34F] px-6 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#0B0B0B] hover:bg-[#F5F5F0] transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                EXPLORE MY WORK
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="group inline-flex items-center gap-2 rounded-lg border border-[#F5F5F0]/30 bg-[#0B0B0B]/70 px-6 py-4 font-mono text-xs tracking-[0.18em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
              >
                LET&apos;S WORK TOGETHER
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </motion.div>
          </div>

          {/* Right Portrait Cutout */}
          {!portraitFailed && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 relative flex justify-center lg:justify-end items-end self-end pointer-events-none select-none"
            >
              {/* Soft subtle rim glow behind portrait */}
              <div
                aria-hidden="true"
                className="absolute bottom-8 left-1/2 -translate-x-1/2 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#F2D34F]/12 blur-[90px]"
              />

              <div className="relative w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[480px] h-[360px] sm:h-[430px] lg:h-[580px] flex items-end justify-center lg:justify-end">
                <img
                  src={SITE_CONFIG.heroPortrait.src}
                  alt={SITE_CONFIG.heroPortrait.alt}
                  onError={() => setPortraitFailed(true)}
                  className="relative z-10 h-full w-full object-contain object-bottom drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)]"
                />
                {/* Bottom fade so cutout blends seamlessly into hero floor */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/65 to-transparent"
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom social + scroll indicator bar */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] tracking-[0.18em] text-[#929292]">
            <a
              href={SITE_CONFIG.contact.instagram}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F2D34F] transition-colors"
            >
              INSTAGRAM
            </a>
            <a
              href={SITE_CONFIG.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F2D34F] transition-colors"
            >
              LINKEDIN
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="hover:text-[#F2D34F] transition-colors"
            >
              EMAIL
            </a>
            <a
              href={SITE_CONFIG.contact.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F2D34F] transition-colors"
            >
              WHATSAPP
            </a>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('films')}
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#929292] hover:text-[#F5F5F0] transition-colors cursor-pointer"
          >
            <span>SCROLL TO REEL</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#F2D34F] animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
}
