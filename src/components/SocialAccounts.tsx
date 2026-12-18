import { useState } from 'react';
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
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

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

        {/* Logically Separated Subsection 2: Managed Instagram Accounts */}
        <div className="pt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-white/40" />
              <h3 className="font-mono text-xs tracking-[0.22em] text-[#F5F5F0]">
                MANAGED INSTAGRAM ACCOUNTS
              </h3>
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              COMMUNITY, FEST &amp; EVENT PAGES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {SOCIAL_ACCOUNTS.map((account, index) => {
              const showFallback =
                !account.profilePicture || Boolean(failedAvatars[account.id]);
              const gridSpanClass =
                index < 3
                  ? 'lg:col-span-2'
                  : index === SOCIAL_ACCOUNTS.length - 1
                    ? 'md:col-span-2 lg:col-span-3'
                    : 'lg:col-span-3';

              return (
                <motion.article
                  key={account.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-70px' }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className={`group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#141414] p-6 sm:p-7 hover:border-[#F2D34F]/55 transition-colors ${gridSpanClass}`}
                >
                  <div className="space-y-5">
                    {/* Top index & optional period row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#F2D34F]">
                          0{index + 1}
                        </span>
                        <span className="text-white/20">/</span>
                        <span className="font-mono text-[11px] tracking-[0.12em] text-[#929292]">
                          {account.username}
                        </span>
                      </div>
                      {account.period && (
                        <span className="rounded-full border border-[#F2D34F]/35 bg-[#F2D34F]/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#F2D34F]">
                          {account.period}
                        </span>
                      )}
                    </div>

                    {/* Profile avatar + account name + category */}
                    <div className="flex items-center gap-4">
                      {!showFallback ? (
                        <img
                          src={account.profilePicture}
                          alt={`${account.accountName} profile picture`}
                          loading="lazy"
                          onError={() =>
                            setFailedAvatars((prev) => ({
                              ...prev,
                              [account.id]: true,
                            }))
                          }
                          className="h-16 w-16 shrink-0 rounded-full border border-white/20 object-cover bg-[#0B0B0B]"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#F2D34F]/40 bg-[#0B0B0B] font-display text-lg font-bold tracking-wider text-[#F5F5F0] group-hover:border-[#F2D34F] group-hover:text-[#F2D34F] transition-colors">
                          {account.initials}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="font-display text-xl sm:text-2xl leading-tight font-bold text-[#F5F5F0] group-hover:text-[#F2D34F] transition-colors">
                          {account.accountName}
                        </h4>
                        <span className="mt-1.5 inline-block rounded-full border border-white/15 bg-[#0B0B0B] px-3 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#929292]">
                          {account.category.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Neutral description */}
                    <p className="text-sm leading-relaxed text-[#929292]">
                      {account.description}
                    </p>
                  </div>

                  {/* Clickable Instagram link */}
                  <div className="mt-6 pt-5 border-t border-white/10">
                    <a
                      href={account.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${account.accountName} on Instagram`}
                      className="inline-flex w-full items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0B0B0B] px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-[#F5F5F0] group-hover:border-[#F2D34F]/50 hover:bg-[#F2D34F] hover:text-[#0B0B0B] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Instagram className="h-3.5 w-3.5" />
                        VISIT INSTAGRAM
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
