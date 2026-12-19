import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { CinematicProjects } from './components/CinematicProjects';
import { Contact } from './components/Contact';
import { CreativeArchive } from './components/CreativeArchive';
import { CustomCursor } from './components/CustomCursor';
import { FilmmakerGame } from './components/FilmmakerGame';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ReelsGallery } from './components/ReelsGallery';
import { SocialAccounts } from './components/SocialAccounts';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0B0B0B] text-[#F5F5F0]">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#films"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#F2D34F] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-[#0B0B0B]"
        >
          SKIP TO WORK
        </a>

        {/* Subtle organic film grain */}
        <div aria-hidden="true" className="film-grain" />

        {/* Desktop viewfinder cursor */}
        <CustomCursor />

        <Navbar />

        <main>
          <Hero />
          <CinematicProjects />
          <ReelsGallery />
          <SocialAccounts />
          <CreativeArchive />
          <FilmmakerGame />
          <Contact />
        </main>

        <Footer />
        <Analytics />
      </div>
    </MotionConfig>
  );
}
