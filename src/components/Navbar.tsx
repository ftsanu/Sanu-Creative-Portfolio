import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '../data/portfolio';
import { useActiveSection } from '../hooks/useActiveSection';

export function Navbar() {
  const sectionIds = useMemo(() => NAV_ITEMS.map((item) => item.id), []);
  const activeSection = useActiveSection(sectionIds);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);
      setScrolled(scrollTop > 40);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40">
      {/* Scroll progress indicator */}
      <div className="h-[2px] w-full bg-white/5">
        <div
          className="h-full bg-[#F2D34F] transition-[width] duration-75"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 pt-3 sm:pt-4">
        <nav
          aria-label="Primary Navigation"
          className={`flex items-center justify-between border px-4 sm:px-6 py-3 transition-all duration-300 ${
            scrolled
              ? 'border-[#F5F5F0]/15 bg-[#0B0B0B]/92 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,0,0.65)]'
              : 'border-[#F5F5F0]/10 bg-[#0B0B0B]/55 backdrop-blur-xs'
          }`}
        >
          {/* Brand */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('home');
            }}
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F2D34F]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F2D34F] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F2D34F]" />
            </span>
            <span className="font-display text-xs sm:text-sm font-bold tracking-[0.18em] text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors">
              {SITE_CONFIG.brandName}
            </span>
            <span className="hidden xl:inline-block font-mono text-[10px] tracking-[0.2em] text-[#929292] border-l border-white/15 pl-3">
              DXB
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative px-3 py-1.5 font-mono text-[11px] tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F2D34F] ${
                      isActive ? 'text-[#F5F5F0]' : 'text-[#929292] hover:text-[#F5F5F0]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="navActiveIndicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute left-3 right-3 -bottom-0.5 h-[1.5px] bg-[#F2D34F]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Availability pill + mobile menu trigger */}
          <div className="flex items-center gap-3">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('contact');
              }}
              className="hidden sm:inline-flex items-center gap-2 border border-[#F2D34F]/40 bg-[#F2D34F]/10 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0] hover:bg-[#F2D34F] hover:text-[#0B0B0B] transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F2D34F]" />
              BOOK A CUT
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center border border-white/15 p-2 text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Accessible mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mx-4 sm:mx-6 mt-2 border border-[#F5F5F0]/15 bg-[#141414]/98 backdrop-blur-lg p-6"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#929292]">
                MENU / {SITE_CONFIG.location.toUpperCase()}
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#F2D34F]">
                {SITE_CONFIG.availabilityShort}
              </span>
            </div>

            <ul className="space-y-1">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(item.id);
                      }}
                      className={`flex items-center justify-between py-3 border-b border-white/5 font-display text-lg tracking-[0.12em] ${
                        isActive ? 'text-[#F2D34F]' : 'text-[#F5F5F0]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[#929292]">
                        0{idx + 1}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
