# SANU ABRAHAM — Cinematic Creative Portfolio

A dark, Apple-inspired minimalist filmmaker portfolio built for **Sanu Abraham** (Videographer, Video Editor & Creative Visual Storyteller based in Dubai, UAE). Designed as a responsive single-page scrolling experience combining a transparent hero portrait cutout, widescreen 16:9 cinema galleries, an interactive draggable 9:16 reels marquee, personal & professionally managed Instagram showcases, a macOS Finder-style **Creative Archive**, a playable 8-bit HTML5 Canvas arcade game (**Clapboard Runner**), and direct project inquiry workflows.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — Dark `#0B0B0B` / `#141414` surfaces with `#F2D34F` buttery-yellow accents
- **Motion:** Framer Motion (`framer-motion`) with `prefers-reduced-motion` support
- **Icons:** Lucide React (`lucide-react`)
- **Arcade & Fallbacks:** Native HTML5 `<video>` + HTML5 `<canvas>` + Web Audio API

---

## Project Structure

```text
├── public/
│   └── media/
│       ├── hero/       # Hero background showreel MP4, poster, and fallback frame
│       ├── films/      # 16:9 Big Screen film posters and MP4 videos
│       ├── reels/      # 9:16 Vertical Reels posters and MP4 videos
│       ├── archive/    # Creative Archive videos ("other works", "frames") & photos ("snaps")
│       └── images/     # Transparent hero cutout (sanu-cutout.webp), grade comparisons & social images
├── src/
│   ├── components/
│   │   ├── BeforeAfterSlider.tsx     # Interactive Raw Log vs Final Grade splitter
│   │   ├── CinematicProjects.tsx     # "THE BIG SCREEN." 16:9 showcase section
│   │   ├── Contact.tsx               # Validated contact brief + mailto / endpoint support
│   │   ├── CreativeArchive.tsx       # "THE CREATIVE ARCHIVE" macOS Finder-style browser
│   │   ├── CustomCursor.tsx          # Desktop viewfinder reticle cursor
│   │   ├── FilmmakerGame.tsx         # "CLAPBOARD RUNNER" pixel-art Canvas game
│   │   ├── Footer.tsx                # Credits, quick links & back-to-top
│   │   ├── Hero.tsx                  # Split hero with transparent portrait cutout & showreel
│   │   ├── Navbar.tsx                # Floating nav, scroll progress & mobile drawer
│   │   ├── PlaceholderReelCanvas.tsx # Animated fallback when local MP4s aren't added yet
│   │   ├── ReelsGallery.tsx          # "SMALL SCREEN. BIG STORIES." draggable 9:16 card gallery
│   │   ├── SocialAccounts.tsx        # Personal Instagram accounts + managed account showcase
│   │   └── VideoModal.tsx            # Escape-to-close 16:9 cinema modal
│   ├── data/
│   │   └── portfolio.ts              # SINGLE SOURCE OF TRUTH for all bio, links, accounts & archive media
│   ├── hooks/
│   │   ├── useActiveSection.ts
│   │   └── usePrefersReducedMotion.ts
│   ├── styles/
│   │   └── index.css                 # Palette tokens, film grain, scanlines & reduced-motion
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vercel.json
```

---

## Installation & Local Development

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

3. **Typecheck & build for production**

   ```bash
   npm run build
   ```

4. **Preview the production bundle locally**

   ```bash
   npm run preview
   ```

---

## Content & Asset Replacement Guide

All personal info, Instagram accounts, films, reels, and Creative Archive items are configured in **`src/data/portfolio.ts`**.

### 1. Updating the Hero Portrait Cutout
- The hero portrait reads from `SITE_CONFIG.heroPortrait.src` (`public/media/images/sanu-cutout.webp`).
- To swap it later, replace `public/media/images/sanu-cutout.webp` with another background-removed transparent `.webp` or `.png` cutout (keeping the subject centered and extending to the bottom edge).

### 2. Adding Reel Videos (`SMALL SCREEN. BIG STORIES.`)
- Place your vertical `9:16` `.mp4` videos and `.jpg`/`.webp` poster thumbnails inside `public/media/reels/`.
- Update the `VERTICAL_REELS` array in `src/data/portfolio.ts` with each file's `thumbnail`, `video`, `title`, `category`, `role`, `duration`, and set `isPlaceholder: false`.

### 3. Adding "other works" Edited Videos (Creative Archive)
- Place additional landscape `.mp4` edits and poster thumbnails inside `public/media/archive/`.
- Edit the `otherWorks` array in `src/data/portfolio.ts` (`title`, `description`, `thumbnail`, `mediaPath`, `aspectRatio`, `isPlaceholder: false`).

### 4. Adding "frames" Captured Footage (Creative Archive)
- Place raw captured video clips and thumbnails inside `public/media/archive/`.
- Edit the `frames` array in `src/data/portfolio.ts` (`title`, `description`, `thumbnail`, `mediaPath`, `aspectRatio`, `isPlaceholder: false`).

### 5. Adding "snaps" Photographs (Creative Archive)
- Place high-resolution photography `.jpg`/`.webp` files inside `public/media/archive/`.
- Edit the `snaps` array in `src/data/portfolio.ts` (`title`, `description`, `thumbnail`, `mediaPath`, `aspectRatio`, `isPlaceholder: false`).

### 6. Updating Instagram Accounts
- **Personal Instagram Accounts** (`@ft.sanuuu`, `@ft.none`): Edit `PERSONAL_INSTAGRAM_ACCOUNTS` in `src/data/portfolio.ts`. You may optionally add a `profilePicture` path for each entry.
- **Account Management & Visual Direction**: Edit `SOCIAL_ACCOUNTS` in `src/data/portfolio.ts` and place corresponding avatars and 4:5 post thumbnails inside `public/media/images/`.

> **Note:** Until real `.mp4` files are placed in `public/media/`, video modals and viewers automatically display clearly labelled placeholder posters and an animated canvas reel simulator so every interaction remains testable out of the box.

---

## Connecting a Contact Form Backend

By default, `SITE_CONFIG.formEndpoint` in `src/data/portfolio.ts` is `''`. Submissions validate all fields and open the visitor's email client with a pre-filled inquiry (`mailto:sanuabraham2004@gmail.com`) or let them copy the brief—without faking a backend response.

To connect a live form service (such as **Formspree**, **Getform**, or a custom serverless endpoint), set `formEndpoint: 'https://formspree.io/f/your-form-id'` in `src/data/portfolio.ts`.

---

## Deployment (GitHub + Vercel)

1. Push this repository to GitHub:

   ```bash
   git init
   git add .
   git commit -m "feat: update Sanu Abraham creative portfolio"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. Import the repository in **Vercel** (auto-configured via `vercel.json` for Vite `dist` output).
