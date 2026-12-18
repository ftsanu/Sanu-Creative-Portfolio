import { ArrowUp } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '../data/portfolio';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B0B0B] border-t border-white/10 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div>
            <p className="font-display text-xl sm:text-2xl font-extrabold tracking-[0.1em] text-[#F5F5F0]">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-1 font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              {SITE_CONFIG.identity.toUpperCase()} — {SITE_CONFIG.location.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="font-mono text-[11px] tracking-[0.16em] text-[#929292] hover:text-[#F2D34F] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-lg border border-white/15 bg-[#141414] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
          >
            BACK TO TOP
            <ArrowUp className="h-3.5 w-3.5 text-[#F2D34F]" />
          </button>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] text-[#929292]">
          <p>
            © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.brandName}. ALL RIGHTS RESERVED.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={SITE_CONFIG.contact.instagram}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F5F5F0]"
            >
              INSTAGRAM
            </a>
            <a
              href={SITE_CONFIG.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F5F5F0]"
            >
              LINKEDIN
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="hover:text-[#F5F5F0]"
            >
              EMAIL
            </a>
            <a
              href={SITE_CONFIG.contact.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F5F5F0]"
            >
              WHATSAPP
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
