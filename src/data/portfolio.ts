import detectedSnaps from 'virtual:archive-snaps';

export type AspectRatioType = '16:9' | '9:16' | '2:1' | '4:3' | '3:4';

export interface FilmProject {
  id: string;
  title: string;
  description: string;
  category: string;
  role: string;
  year: string;
  duration: string;
  thumbnail: string;
  video: string;
  aspectRatio: '16:9' | '2:1' | '4:3';
  featured?: boolean;
  isPlaceholder: boolean;
  placeholderLabel: string;
  beforeAfter?: {
    beforeImage: string;
    afterImage: string;
    beforeLabel: string;
    afterLabel: string;
    caption: string;
  };
}

export interface VerticalReel {
  id: string;
  title: string;
  description: string;
  category: string;
  role: string;
  year: string;
  duration: string;
  thumbnail: string;
  video: string;
  aspectRatio: '9:16' | '3:4';
  isPlaceholder: boolean;
  placeholderLabel: string;
}

export interface PersonalInstagramAccount {
  id: string;
  username: string;
  profileUrl: string;
  initials: string;
  profilePicture?: string;
}

export interface SocialAccount {
  id: string;
  accountName: string;
  username: string;
  category: string;
  description: string;
  contribution: string;
  profilePicture: string;
  thumbnails: string[];
  profileUrl: string;
  isPlaceholder: boolean;
  placeholderLabel: string;
}

export type ArchiveMediaType = 'video' | 'image';

export interface ArchiveMediaItem {
  id: string;
  title: string;
  alt?: string;
  description: string;
  thumbnail: string;
  mediaPath: string;
  mediaType: ArchiveMediaType;
  aspectRatio: '16:9' | '9:16' | '4:5' | '3:2' | '1:1' | 'auto';
  isPlaceholder: boolean;
  placeholderLabel: string;
}

export interface NavItem {
  id: string;
  label: string;
}

export const SITE_CONFIG = {
  brandName: 'SANU ABRAHAM',
  identity: 'Videographer | Video Editor | Creative Visual Storyteller',
  location: 'Dubai, UAE',
  headlineLine1: 'TURNING MOMENTS',
  headlineLine2: 'INTO MOVING STORIES.',
  secondaryTagline: 'I shoot. I edit. I create.',
  introduction:
    'Turning raw footage into a story worth watching takes more than cuts, transitions, and effects. Great editing is about finding the right moments and building real emotion.',
  availability: 'Open for freelance projects and collaborations.',
  availabilityShort: 'AVAILABLE FOR PROJECTS',
  copyrightYear: new Date().getFullYear(),
  contact: {
    email: 'sanuabraham2004@gmail.com',
    instagram: 'https://www.instagram.com/ft.sanuuu/',
    instagramSecondary: 'https://www.instagram.com/ft.none/',
    instagramHandle: '@ft.sanuuu',
    linkedin: 'https://www.linkedin.com/in/ftsanuabraham/',
    linkedinLabel: 'linkedin.com/in/ftsanuabraham',
    whatsappNumber: '+971506299420',
    whatsappUrl: 'https://wa.me/971506299420',
  },
  heroMedia: {
    video: '/media/hero/hero-background.mp4',
    poster: '/media/hero/hero-poster.jpg',
    fallbackImage: '/media/hero/hero-poster.jpg',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  heroPortrait: {
    src: '/media/images/sanu-cutout.webp',
    alt: 'Sanu Abraham — Videographer, Video Editor and Creative Visual Storyteller',
  },
  sections: {
    bigScreen: {
      eyebrow: '01 / SELECTED LONG-FORM & COMMERCIAL CUTS',
      heading: 'THE BIG SCREEN.',
      supportingLine: 'Stories told frame by frame.',
    },
    reels: {
      eyebrow: '02 / VERTICAL SHORT-FORM SHOWCASE',
      heading: 'SMALL SCREEN. BIG STORIES.',
      supportingLine: 'Short-form content designed to stop the scroll.',
    },
    social: {
      eyebrow: '03 / CREATIVE DIRECTION & ACCOUNT GROWTH',
      heading: 'BEHIND THE ACCOUNTS.',
      supportingLine: 'More than content. Building a digital presence.',
    },
    archive: {
      eyebrow: '04 / PERSONAL FILE BROWSER',
      heading: 'THE CREATIVE ARCHIVE',
      supportingLine: 'Beyond the edits. A collection of moments, frames and experiments.',
    },
    game: {
      eyebrow: '05 / STUDIO BREAK — RETRO ARCADE',
      heading: 'TAKE FIVE. PLAY A GAME.',
      supportingLine: 'Every filmmaker deserves a break.',
    },
    contact: {
      eyebrow: '06 / INQUIRIES & COLLABORATIONS',
      heading: "LET'S MAKE SOMETHING THAT MOVES.",
      supportingLine:
        "Have a story to tell, a brand to build, or a project in mind? Let's create something worth watching.",
    },
  },
  projectTypes: [
    'Commercial / Brand Film',
    'Music Video / Performance',
    'Vertical Reels & Short-Form',
    'Post-Production / Color & Edit',
    'Social Media Content Management',
    'Other Creative Collaboration',
  ],
  /**
   * Optional form endpoint (e.g. Formspree, Getform, or custom serverless route).
   * Leave empty string '' to use the built-in mailto composer fallback without
   * faking a backend response.
   */
  formEndpoint: '',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'HOME' },
  { id: 'films', label: 'FILMS' },
  { id: 'reels', label: 'REELS' },
  { id: 'social', label: 'SOCIAL' },
  { id: 'archive', label: 'ARCHIVE' },
  { id: 'game', label: 'GAME' },
  { id: 'contact', label: 'CONTACT' },
];

/**
 * PERSONAL INSTAGRAM ACCOUNTS
 * Logically separated from professionally managed client/brand accounts.
 * Do not invent profile descriptions, profile pictures, follower counts, or stats.
 */
export const PERSONAL_INSTAGRAM_ACCOUNTS: PersonalInstagramAccount[] = [
  {
    id: 'personal-ft-sanuuu',
    username: '@ft.sanuuu',
    profileUrl: 'https://www.instagram.com/ft.sanuuu/',
    initials: 'FS',
  },
  {
    id: 'personal-ft-none',
    username: '@ft.none',
    profileUrl: 'https://www.instagram.com/ft.none/',
    initials: 'FN',
  },
];

/**
 * BIG SCREEN PROJECTS (4 videos)
 * Preserves actual aspect ratios: 16:9, 16:9, 2:1, 4:3.
 */
export const FILM_PROJECTS: FilmProject[] = [
  {
    id: 'cinematic-edit-01',
    title: 'CINEMATIC EDIT 01',
    description: '16:9 widescreen edit — H.264 web master.',
    category: 'Cinematic Edit',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:16',
    thumbnail: '/media/optimized/films/cinematic-edit-01-poster.webp',
    video: '/media/optimized/films/cinematic-edit-01.mp4',
    aspectRatio: '16:9',
    featured: true,
    isPlaceholder: false,
    placeholderLabel: '',
    beforeAfter: {
      beforeImage: '/media/images/grade-before-log.svg',
      afterImage: '/media/images/grade-after-final.svg',
      beforeLabel: 'RAW LOG-C FOOTAGE',
      afterLabel: 'FINAL CINEMATIC GRADE',
      caption: 'Interactive color & contrast pass comparison — replace with before/after frame grabs.',
    },
  },
  {
    id: 'cinematic-edit-02',
    title: 'CINEMATIC EDIT 02',
    description: '16:9 widescreen edit — H.264 web master.',
    category: 'Cinematic Edit',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:14',
    thumbnail: '/media/optimized/films/cinematic-edit-02-poster.webp',
    video: '/media/optimized/films/cinematic-edit-02.mp4',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'cinematic-edit-03',
    title: 'CINEMATIC EDIT 03',
    description: '2:1 widescreen edit — H.264 web master.',
    category: 'Cinematic Edit',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:47',
    thumbnail: '/media/optimized/films/cinematic-edit-03-poster.webp',
    video: '/media/optimized/films/cinematic-edit-03.mp4',
    aspectRatio: '2:1',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'cinematic-edit-04',
    title: 'CINEMATIC EDIT 04',
    description: '4:3 frame edit — H.264 web master.',
    category: 'Cinematic Edit',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '01:36',
    thumbnail: '/media/optimized/films/cinematic-edit-04-poster.webp',
    video: '/media/optimized/films/cinematic-edit-04.mp4',
    aspectRatio: '4:3',
    featured: true,
    isPlaceholder: false,
    placeholderLabel: '',
  },
];

/**
 * VERTICAL REELS (5 videos)
 * Preserves actual aspect ratios: Reel 01 is 3:4, Reels 02–05 are 9:16.
 */
export const VERTICAL_REELS: VerticalReel[] = [
  {
    id: 'reel-01',
    title: 'REEL 01',
    description: '3:4 vertical cut — H.264 web master.',
    category: 'Vertical Reel',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '01:09',
    thumbnail: '/media/optimized/reels/reel-01-poster.webp',
    video: '/media/optimized/reels/reel-01.mp4',
    aspectRatio: '3:4',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'reel-02',
    title: 'REEL 02',
    description: '9:16 vertical cut — H.264 web master.',
    category: 'Vertical Reel',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:13',
    thumbnail: '/media/optimized/reels/reel-02-poster.webp',
    video: '/media/optimized/reels/reel-02.mp4',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'reel-03',
    title: 'REEL 03',
    description: '9:16 vertical cut — H.264 web master.',
    category: 'Vertical Reel',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:21',
    thumbnail: '/media/optimized/reels/reel-03-poster.webp',
    video: '/media/optimized/reels/reel-03.mp4',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'reel-04',
    title: 'REEL 04',
    description: '9:16 vertical cut — H.264 web master.',
    category: 'Vertical Reel',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '00:21',
    thumbnail: '/media/optimized/reels/reel-04-poster.webp',
    video: '/media/optimized/reels/reel-04.mp4',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'reel-05',
    title: 'REEL 05',
    description: '9:16 vertical cut — H.264 web master.',
    category: 'Vertical Reel',
    role: 'Shoot & Edit',
    year: '2026',
    duration: '01:46',
    thumbnail: '/media/optimized/reels/reel-05-poster.webp',
    video: '/media/optimized/reels/reel-05.mp4',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
];

/**
 * PROFESSIONALLY MANAGED ACCOUNTS SHOWCASE
 * No invented follower counts or engagement metrics. Replace placeholder entries
 * with real accounts you have managed or contributed to.
 */
export const SOCIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: 'social-sanu',
    accountName: 'Sanu Abraham',
    username: '@ft.sanuuu',
    category: 'Personal Creative & Visual Storytelling',
    description:
      'Personal visual journal showcasing cinematic reels, framing experiments, behind-the-scenes setups, and color-graded visual stories',
    contribution: 'Concept Direction, Shooting, Editing, Color Grading & Publishing',
    profilePicture: '/media/images/avatar-sanu.svg',
    thumbnails: [
      '/media/images/social-thumb-01.svg',
      '/media/images/social-thumb-02.svg',
      '/media/images/social-thumb-03.svg',
    ],
    profileUrl: 'https://www.instagram.com/ft.sanuuu/',
    isPlaceholder: false,
    placeholderLabel: 'PERSONAL ACCOUNT — REPLACE THUMBNAILS IN public/media/images/',
  },
  {
    id: 'social-slot-01',
    accountName: 'Client / Brand Slot 01',
    username: '@placeholder.brand.one',
    category: 'Lifestyle & Hospitality Visuals (Placeholder)',
    description:
      'Placeholder editorial showcase for a brand Instagram account where visual consistency, rhythmic reels, and cohesive grid storytelling shape the identity.',
    contribution: 'Reels Production, Editorial Pacing, Thumbnail Direction & Content Calendar',
    profilePicture: '/media/images/avatar-placeholder-01.svg',
    thumbnails: [
      '/media/images/social-thumb-04.svg',
      '/media/images/social-thumb-05.svg',
      '/media/images/social-thumb-06.svg',
    ],
    profileUrl: 'https://www.instagram.com/ft.sanuuu/',
    isPlaceholder: true,
    placeholderLabel: 'PLACEHOLDER ACCOUNT SLOT 01 — EDIT IN src/data/portfolio.ts',
  },
  {
    id: 'social-slot-02',
    accountName: 'Client / Creator Slot 02',
    username: '@placeholder.studio.two',
    category: 'Creative Culture & Events (Placeholder)',
    description:
      'Placeholder editorial showcase for an event or creator account focused on rapid recap edits, narrative hooks, and consistent post-production style.',
    contribution: 'On-Site Shooting, Fast-Turnaround Event Edits & Visual Tone Guide',
    profilePicture: '/media/images/avatar-placeholder-02.svg',
    thumbnails: [
      '/media/images/social-thumb-07.svg',
      '/media/images/social-thumb-08.svg',
      '/media/images/social-thumb-09.svg',
    ],
    profileUrl: 'https://www.instagram.com/ft.sanuuu/',
    isPlaceholder: true,
    placeholderLabel: 'PLACEHOLDER ACCOUNT SLOT 02 — EDIT IN src/data/portfolio.ts',
  },
];

/**
 * THE CREATIVE ARCHIVE DATA ARRAYS
 * otherWorks: 14 unique videos (10 landscape 16:9, 4 portrait 9:16).
 */
export const otherWorks: ArchiveMediaItem[] = [
  {
    id: 'other-0104-1',
    title: '0104 (1)',
    description: '16:9 landscape video (00:19).',
    thumbnail: '/media/optimized/archive/other-works/0104(1)-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/0104(1).mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-0219',
    title: '0219',
    description: '16:9 landscape video (00:12).',
    thumbnail: '/media/optimized/archive/other-works/0219-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/0219.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-0625',
    title: '0625',
    description: '16:9 landscape video (00:17).',
    thumbnail: '/media/optimized/archive/other-works/0625-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/0625.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-0724',
    title: '0724',
    description: '16:9 landscape video (00:29).',
    thumbnail: '/media/optimized/archive/other-works/0724-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/0724.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-college',
    title: 'College',
    description: '16:9 landscape video (01:49).',
    thumbnail: '/media/optimized/archive/other-works/college-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/college.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-cultural',
    title: 'Cultural',
    description: '9:16 portrait video (00:27).',
    thumbnail: '/media/optimized/archive/other-works/cultural-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/cultural.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-fancyy',
    title: 'Fancyy',
    description: '9:16 portrait video (00:33).',
    thumbnail: '/media/optimized/archive/other-works/fancyy-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/fancyy.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-goodtimes',
    title: 'Goodtimes',
    description: '16:9 landscape video (00:30).',
    thumbnail: '/media/optimized/archive/other-works/goodtimes-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/goodtimes.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-hmmm',
    title: 'Hmmm',
    description: '16:9 landscape video (00:07).',
    thumbnail: '/media/optimized/archive/other-works/hmmm-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/hmmm.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-ivpromo',
    title: 'Ivpromo',
    description: '9:16 portrait video (01:41).',
    thumbnail: '/media/optimized/archive/other-works/ivpromo-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/ivpromo.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-ivv',
    title: 'Ivv',
    description: '16:9 landscape video (00:28).',
    thumbnail: '/media/optimized/archive/other-works/ivv-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/ivv.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-rbday',
    title: 'Rbday',
    description: '16:9 landscape video (01:05).',
    thumbnail: '/media/optimized/archive/other-works/rbday-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/rbday.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-reeel1',
    title: 'Reeel 1',
    description: '9:16 portrait video (00:16).',
    thumbnail: '/media/optimized/archive/other-works/reeel1-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/reeel1.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'other-vlog',
    title: 'Vlog',
    description: '16:9 landscape video (00:44).',
    thumbnail: '/media/optimized/archive/other-works/vlog-poster.webp',
    mediaPath: '/media/optimized/archive/other-works/vlog.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
];

/**
 * frames: 3 unique captured 16:9 clips.
 */
export const frames: ArchiveMediaItem[] = [
  {
    id: 'frame-20250727-185517',
    title: '20250727 185517',
    description: '16:9 captured frame clip (00:07).',
    thumbnail: '/media/optimized/archive/frames/20250727_185517-poster.webp',
    mediaPath: '/media/optimized/archive/frames/20250727_185517.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'frame-20260207-154212',
    title: '20260207 154212',
    description: '16:9 captured frame clip (00:06).',
    thumbnail: '/media/optimized/archive/frames/20260207_154212-poster.webp',
    mediaPath: '/media/optimized/archive/frames/20260207_154212.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
  {
    id: 'frame-20260207-162752',
    title: '20260207 162752',
    description: '16:9 captured frame clip (00:08).',
    thumbnail: '/media/optimized/archive/frames/20260207_162752-poster.webp',
    mediaPath: '/media/optimized/archive/frames/20260207_162752.mp4',
    mediaType: 'video',
    aspectRatio: '16:9',
    isPlaceholder: false,
    placeholderLabel: '',
  },
];

export const snaps: ArchiveMediaItem[] = detectedSnaps.map((entry) => ({
  id: entry.id,
  title: entry.title,
  alt: entry.alt,
  description: entry.filename,
  thumbnail: entry.src,
  mediaPath: entry.src,
  mediaType: 'image',
  aspectRatio: 'auto',
  isPlaceholder: false,
  placeholderLabel: '',
}));
