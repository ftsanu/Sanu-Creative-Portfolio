import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Play } from 'lucide-react';
import { FILM_PROJECTS, SITE_CONFIG, type FilmProject } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { VideoModal } from './VideoModal';

export function CinematicProjects() {
  const prefersReduced = usePrefersReducedMotion();
  const [selectedProject, setSelectedProject] = useState<FilmProject | null>(null);
  const featureWithBreakdown = FILM_PROJECTS.find((p) => p.beforeAfter);

  return (
    <section
      id="films"
      className="relative bg-[#0B0B0B] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12 border-b border-white/10">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-3">
              {SITE_CONFIG.sections.bigScreen.eyebrow}
            </p>
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-[-0.03em] text-[#F5F5F0]">
              {SITE_CONFIG.sections.bigScreen.heading}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/85">
              {SITE_CONFIG.sections.bigScreen.supportingLine}
            </p>
            <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#929292]">
              WIDESCREEN &amp; EDITORIAL FORMATS • CLICK ANY FRAME TO WATCH
            </p>
          </div>
        </div>

        {/* Mixed full-width feature & supporting 2-column grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {FILM_PROJECTS.map((project, index) => {
            const isFeature = Boolean(project.featured);
            const aspectClass =
              project.aspectRatio === '2:1'
                ? 'aspect-[2/1]'
                : project.aspectRatio === '4:3'
                  ? 'aspect-[4/3]'
                  : 'aspect-video';
            return (
              <motion.article
                key={project.id}
                initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className={`group relative border border-white/12 bg-[#141414] overflow-hidden ${
                  isFeature ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              >
                <button
                  type="button"
                  data-cursor="PLAY"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Play ${project.title}`}
                  className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D34F] cursor-pointer"
                >
                  {/* Actual aspect ratio container (16:9, 2:1, or 4:3) */}
                  <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#0B0B0B]`}>
                    <img
                      src={project.thumbnail}
                      alt={`${project.title} thumbnail`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />

                    {/* Cinematic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/20 to-transparent opacity-80 group-hover:opacity-70 transition-opacity" />

                    {/* Top badges */}
                    <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="border border-white/15 bg-[#0B0B0B]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F5F5F0]">
                        {project.category.toUpperCase()}
                      </span>
                      <div className="flex items-center gap-2">
                        {project.isPlaceholder && (
                          <span className="border border-[#F2D34F]/40 bg-[#0B0B0B]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F2D34F]">
                            PLACEHOLDER
                          </span>
                        )}
                        <span className="border border-white/15 bg-[#0B0B0B]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#929292]">
                          {project.year} • {project.duration}
                        </span>
                      </div>
                    </div>

                    {/* Center Play Trigger */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-[#F5F5F0]/40 bg-[#0B0B0B]/70 text-[#F5F5F0] backdrop-blur-xs transition-all duration-300 group-hover:scale-110 group-hover:border-[#F2D34F] group-hover:bg-[#F2D34F] group-hover:text-[#0B0B0B]">
                        <Play className="h-6 w-6 fill-current translate-x-0.5" />
                      </div>
                    </div>

                    {/* Bottom overlay details revealed smoothly */}
                    <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#F2D34F]">
                          {isFeature ? 'FEATURED CUT' : 'SUPPORTING CUT'} / {project.role.toUpperCase()}
                        </span>
                        <h3 className="mt-1 font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-[#F5F5F0]">
                          {project.title}
                        </h3>
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.18em] text-[#F5F5F0]/80 group-hover:text-[#F2D34F] transition-colors shrink-0">
                        WATCH FILM
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* Editorial caption strip */}
                <div className="border-t border-white/10 px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#929292] max-w-2xl leading-relaxed">
                    {project.description}
                  </p>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#929292] shrink-0">
                    {project.aspectRatio} • {project.year}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Synchronised Before & After colour grading comparison */}
        {featureWithBreakdown?.beforeAfter && (
          <div className="mt-12">
            <BeforeAfterSlider
              mode={featureWithBreakdown.beforeAfter.mode}
              beforeMedia={featureWithBreakdown.beforeAfter.beforeMedia}
              afterMedia={featureWithBreakdown.beforeAfter.afterMedia}
              beforePoster={featureWithBreakdown.beforeAfter.beforePoster}
              afterPoster={featureWithBreakdown.beforeAfter.afterPoster}
              beforeLabel={featureWithBreakdown.beforeAfter.beforeLabel}
              afterLabel={featureWithBreakdown.beforeAfter.afterLabel}
              caption={featureWithBreakdown.beforeAfter.caption}
            />
          </div>
        )}
      </div>

      {/* Cinematic Video Modal */}
      <VideoModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
