import { motion } from 'framer-motion';
import { ArrowUpRight, Instagram } from 'lucide-react';
import {
  PERSONAL_INSTAGRAM_ACCOUNTS,
  SITE_CONFIG,
  SOCIAL_ACCOUNTS,
} from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function SocialAccounts() {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <section
      id="social"
      className="relative bg-[#0B0B0B] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12 border-b border-white/10">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-3">
              {SITE_CONFIG.sections.social.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-[-0.03em] text-[#F5F5F0]">
              {SITE_CONFIG.sections.social.heading}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/85">
              {SITE_CONFIG.sections.social.supportingLine}
            </p>
          </div>
        </div>

        {/* Logically Separated Subsection 1: Personal Instagram Accounts */}
        <div className="py-12 border-b border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#F2D34F]" />
              <h3 className="font-mono text-xs tracking-[0.22em] text-[#F5F5F0]">
                PERSONAL INSTAGRAM ACCOUNTS
              </h3>
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              DIRECT PERSONAL PROFILES
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {PERSONAL_INSTAGRAM_ACCOUNTS.map((account, idx) => (
              <motion.a
                key={account.id}
                href={account.profileUrl}
                target="_blank"
                rel="noreferrer"
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={prefersReduced ? undefined : { y: -3 }}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#141414] px-5 py-5 hover:border-[#F2D34F]/60 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {account.profilePicture ? (
                    <img
                      src={account.profilePicture}
                      alt={account.username}
                      loading="lazy"
                      className="h-14 w-14 rounded-full border border-white/20 object-cover bg-[#0B0B0B]"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#F2D34F]/40 bg-[#0B0B0B] font-display text-base font-bold tracking-wider text-[#F5F5F0] group-hover:border-[#F2D34F] group-hover:text-[#F2D34F] transition-colors">
                      {account.initials}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Instagram className="h-3.5 w-3.5 text-[#F2D34F] shrink-0" />
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                        INSTAGRAM
                      </span>
                    </div>
                    <p className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors truncate">
                      {account.username}
                    </p>
                  </div>
                </div>

                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0B] text-[#929292] group-hover:border-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B] transition-colors">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </motion.a>
            ))}
          </div>
        </div>

        {/* Logically Separated Subsection 2: Professionally Managed & Editorial Showcase */}
        <div className="pt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-white/40" />
              <h3 className="font-mono text-xs tracking-[0.22em] text-[#F5F5F0]">
                ACCOUNT MANAGEMENT &amp; VISUAL DIRECTION
              </h3>
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              CURATED EDITORIAL SHOWCASE
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {SOCIAL_ACCOUNTS.map((account, index) => (
              <motion.article
                key={account.id}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-70px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Left editorial identity column */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="flex items-center gap-4">
                    <img
                      src={account.profilePicture}
                      alt={`${account.accountName} profile`}
                      loading="lazy"
                      className="h-16 w-16 rounded-full border border-white/20 object-cover bg-[#141414]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#F2D34F]">
                          0{index + 1}
                        </span>
                        <span className="text-white/20">/</span>
                        <span className="font-mono text-[11px] tracking-[0.14em] text-[#929292]">
                          {account.username}
                        </span>
                      </div>
                      <h4 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F0] mt-0.5">
                        {account.accountName}
                      </h4>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-[#141414] px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0]">
                      {account.category.toUpperCase()}
                    </span>
                    {account.isPlaceholder && (
                      <span className="rounded-full border border-[#F2D34F]/40 bg-[#F2D34F]/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F2D34F]">
                        EDITABLE SLOT
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-[#929292] leading-relaxed">
                    {account.description}
                  </p>

                  <div className="border-l-2 border-[#F2D34F] pl-4">
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                      MY CONTRIBUTION
                    </span>
                    <p className="mt-1 text-sm text-[#F5F5F0]">
                      {account.contribution}
                    </p>
                  </div>

                  <a
                    href={account.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-lg border border-white/20 px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    OPEN INSTAGRAM PROFILE
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Right 3-frame editorial content preview */}
                <div className="lg:col-span-7">
                  <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    {account.thumbnails.map((thumb, thumbIdx) => (
                      <div
                        key={`${account.id}-thumb-${thumbIdx}`}
                        className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-white/12 bg-[#141414]"
                      >
                        <img
                          src={thumb}
                          alt={`${account.accountName} selected post ${thumbIdx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="pointer-events-none absolute bottom-2 left-2 font-mono text-[9px] tracking-[0.16em] text-[#F5F5F0]/80">
                          0{thumbIdx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 font-mono text-[10px] tracking-[0.14em] text-[#929292]">
                    {account.placeholderLabel}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
