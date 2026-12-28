/* ==========================================================
   RKS UseVerse — Interactive Application Logic
   ========================================================== */

(() => {
  'use strict';

  /* ---------- Icon Helpers (Crisp inline SVGs) ---------- */
  const ICONS = {
    rks: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
      <path d="M10 13C10 10.8 11.8 9 14 9H38C48.5 9 55 15 55 24.5C55 31.8 50.8 37.2 44.2 39.2L54.2 52.8C55.4 54.4 54.2 56.5 52.2 56.5H41.2C40.1 56.5 39 55.9 38.4 55L29.8 41.2H24V53.5C24 55.2 22.7 56.5 21 56.5H13C11.3 56.5 10 55.2 10 53.5V13Z" fill="url(#rksLogoGrad)" />
      <path d="M10 13C10 10.8 11.8 9 14 9H38C44.5 9 49.5 11.5 52.2 15.8L41.5 21.8C40.3 20.4 38.3 19.6 35.6 19.6H21.2L10 13Z" fill="url(#rksLogoHighlight)" opacity="0.85" />
      <path d="M23.5 19.8H35.5C39.8 19.8 42.5 21.8 42.5 25.1C42.5 28.4 39.8 30.6 35.5 30.6H23.5V19.8Z" fill="#0d1033" />
    </svg>`,
    gamepad: `<svg viewBox="0 0 24 24" width="48" height="48" fill="url(#rksLogoGrad)" aria-hidden="true">
      <path d="M17.3 5.5H6.7C4.2 5.5 2.4 7.3 2.1 9.8L1.6 14.3C1.3 16.9 3 19 5.3 19c1.2 0 2.2-.5 3.1-1.4L10 16h4l1.6 1.6c.9.9 1.9 1.4 3.1 1.4 2.3 0 4-2.1 3.7-4.7l-.5-4.5c-.3-2.5-2.1-4.3-4.6-4.3zM8 12.2H6.5v1.5a.75.75 0 0 1-1.5 0v-1.5H3.5a.75.75 0 0 1 0-1.5H5V9.2a.75.75 0 0 1 1.5 0v1.5H8a.75.75 0 0 1 0 1.5zm7.6-.2a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2zm2.5 1.8a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2z"/>
    </svg>`,
    tools: `<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
      <path d="m14.5 14.5 5 5"/>
      <path d="m5 5 4.5 4.5"/>
    </svg>`,
    globe: `<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5"/>
      <path d="M2.5 12h19"/>
      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z"/>
      <path d="M4.2 7.5c2.2 1.2 5 1.8 7.8 1.8s5.6-.6 7.8-1.8"/>
      <path d="M4.2 16.5c2.2-1.2 5-1.8 7.8-1.8s5.6.6 7.8 1.8"/>
    </svg>`,
    phone: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    rocket: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>`,
    code: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#cffafe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    palette: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#f5d0fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
    music: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#d1fae5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    cloud: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
  };

  const CTA_ICONS = {
    download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    play: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`,
    gear: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
  };

  /* ---------- Catalog Data (12 curated items) ---------- */
  const CATALOG = [
    {
      id: 'useverse-app',
      title: 'RKS UseVerse App',
      subtitle: 'Your Personal Launcher',
      category: 'apps',
      rating: '5.0',
      reviews: '1K+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'purple',
      iconBox: 'icon-box-purple',
      icon: 'rks',
      ctaLabel: 'Get App',
      ctaClass: 'cta-purple',
      ctaIcon: 'download',
      featured: true,
      updated: true,
      version: 'v3.2.0',
      size: '28 MB',
      description: 'Unified cosmic desktop and mobile launcher for instant access to all your RKS apps, games, and web utilities with zero clutter and automatic background updates.',
      tags: ['Launcher', 'Cross-Platform', 'Auto-Sync', 'Lightweight'],
      sandbox: 'install'
    },
    {
      id: 'galaxy-games',
      title: 'Galaxy Games',
      subtitle: 'Play Without Limits',
      category: 'games',
      rating: '4.8',
      reviews: '500+',
      badge: 'HOT',
      badgeType: 'hot',
      accent: 'blue',
      iconBox: 'icon-box-blue',
      icon: 'gamepad',
      ctaLabel: 'Play Now',
      ctaClass: 'cta-blue',
      ctaIcon: 'play',
      featured: true,
      updated: false,
      version: 'v2.8.4',
      size: 'Instant Play',
      description: 'Jump straight into fast-loading arcade, puzzle, and sci-fi mini-games right in your browser with saved high scores and zero downloads required.',
      tags: ['Arcade', 'Multiplayer', 'Cloud Saves', '60 FPS'],
      sandbox: 'game'
    },
    {
      id: 'pro-tools-suite',
      title: 'Pro Tools Suite',
      subtitle: 'Powerful Utilities',
      category: 'tools',
      rating: '4.9',
      reviews: '800+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'green',
      iconBox: 'icon-box-cyan',
      icon: 'tools',
      ctaLabel: 'Open Tool',
      ctaClass: 'cta-green',
      ctaIcon: 'gear',
      featured: true,
      updated: true,
      version: 'v4.0.1',
      size: 'Web Native',
      description: 'An all-in-one privacy-first toolbox featuring secure password generation, unit converters, formatters, and developer utilities that run locally in your browser.',
      tags: ['Privacy First', 'Offline Ready', 'Dev Tools', 'Fast'],
      sandbox: 'password'
    },
    {
      id: 'web-explorer',
      title: 'Web Explorer',
      subtitle: 'Fast & Secure Browser',
      category: 'webapps',
      rating: '4.7',
      reviews: '600+',
      badge: 'HOT',
      badgeType: 'hot',
      accent: 'orange',
      iconBox: 'icon-box-web',
      icon: 'globe',
      ctaLabel: 'Launch Web',
      ctaClass: 'cta-orange',
      ctaIcon: 'globe',
      featured: true,
      updated: false,
      version: 'v5.1.0',
      size: 'Cloud App',
      description: 'Navigate the open web with speed and simplicity. Save custom cosmic bookmarks, launch web apps cleanly, and keep your browsing workspace organized.',
      tags: ['Bookmarks', 'Ad-Shield', 'Speed', 'Workspace'],
      sandbox: 'web'
    },
    {
      id: 'nova-notes',
      title: 'Nova Notes',
      subtitle: 'Smart Markdown Studio',
      category: 'apps',
      rating: '4.9',
      reviews: '420+',
      badge: 'UPD',
      badgeType: 'upd',
      accent: 'purple',
      iconBox: 'icon-box-purple',
      icon: 'phone',
      ctaLabel: 'Get App',
      ctaClass: 'cta-purple',
      ctaIcon: 'download',
      featured: false,
      updated: true,
      version: 'v2.4.0',
      size: '14 MB',
      description: 'Capture ideas, code snippets, and project plans in a distraction-free cosmic workspace with instant local persistence and markdown export.',
      tags: ['Productivity', 'Markdown', 'Notes'],
      sandbox: 'notes'
    },
    {
      id: 'orbit-runner',
      title: 'Orbit Runner',
      subtitle: 'Endless Space Arcade',
      category: 'games',
      rating: '4.7',
      reviews: '310+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'blue',
      iconBox: 'icon-box-blue',
      icon: 'rocket',
      ctaLabel: 'Play Now',
      ctaClass: 'cta-blue',
      ctaIcon: 'play',
      featured: false,
      updated: true,
      version: 'v1.9.2',
      size: 'Instant Play',
      description: 'Dodge asteroid fields, chain gravity boosts, and climb the cosmic leaderboard in a snappy neon space runner.',
      tags: ['Arcade', 'Endless', 'High Score'],
      sandbox: 'orbit'
    },
    {
      id: 'code-spark',
      title: 'CodeSpark Editor',
      subtitle: 'Live HTML/CSS/JS Pad',
      category: 'tools',
      rating: '4.8',
      reviews: '640+',
      badge: 'UPD',
      badgeType: 'upd',
      accent: 'green',
      iconBox: 'icon-box-cyan',
      icon: 'code',
      ctaLabel: 'Open Tool',
      ctaClass: 'cta-green',
      ctaIcon: 'gear',
      featured: false,
      updated: true,
      version: 'v3.5.0',
      size: 'Web Native',
      description: 'Prototype UI components, test JavaScript snippets, and inspect responsive layouts with zero local setup.',
      tags: ['Code', 'Sandbox', 'Preview'],
      sandbox: 'codepad'
    },
    {
      id: 'chroma-studio',
      title: 'Chroma Studio',
      subtitle: 'Gradient & Palette Lab',
      category: 'webapps',
      rating: '4.9',
      reviews: '530+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'orange',
      iconBox: 'icon-box-web',
      icon: 'palette',
      ctaLabel: 'Launch Web',
      ctaClass: 'cta-orange',
      ctaIcon: 'globe',
      featured: false,
      updated: true,
      version: 'v1.6.0',
      size: 'Cloud App',
      description: 'Craft harmonious color palettes, glassmorphic gradients, and accessible contrast pairs for modern websites.',
      tags: ['Design', 'CSS', 'Gradients'],
      sandbox: 'chroma'
    },
    {
      id: 'pulse-radio',
      title: 'Pulse Synth Radio',
      subtitle: 'Focus & Lo-Fi Beats',
      category: 'webapps',
      rating: '4.6',
      reviews: '280+',
      badge: 'HOT',
      badgeType: 'hot',
      accent: 'purple',
      iconBox: 'icon-box-purple',
      icon: 'music',
      ctaLabel: 'Launch Web',
      ctaClass: 'cta-orange',
      ctaIcon: 'globe',
      featured: false,
      updated: false,
      version: 'v2.1.0',
      size: 'Streaming',
      description: 'Synthesized ambient space synthwave and chill drone moods engineered with Web Audio for deep coding focus sessions.',
      tags: ['Audio', 'Focus', 'Ambient'],
      sandbox: 'synth'
    },
    {
      id: 'vault-guard',
      title: 'VaultGuard Mini',
      subtitle: 'Local Demo Locker',
      category: 'apps',
      rating: '4.9',
      reviews: '390+',
      badge: 'UPD',
      badgeType: 'upd',
      accent: 'green',
      iconBox: 'icon-box-cyan',
      icon: 'shield',
      ctaLabel: 'Get App',
      ctaClass: 'cta-purple',
      ctaIcon: 'download',
      featured: false,
      updated: true,
      version: 'v2.0.5',
      size: '19 MB',
      description: 'Keep demo notes and quick test snippets obfuscated inside your local browser workspace (for demo use, not real secrets).',
      tags: ['Demo', 'Privacy', 'Offline'],
      sandbox: 'vault'
    },
    {
      id: 'sky-sync',
      title: 'SkySync Drive',
      subtitle: 'Fast File Hub',
      category: 'apps',
      rating: '4.7',
      reviews: '250+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'blue',
      iconBox: 'icon-box-blue',
      icon: 'cloud',
      ctaLabel: 'Get App',
      ctaClass: 'cta-purple',
      ctaIcon: 'download',
      featured: false,
      updated: false,
      version: 'v1.4.0',
      size: '22 MB',
      description: 'Drop and preview local images, markdown, code, and creator assets right inside your browser with saved metadata.',
      tags: ['Storage', 'Preview', 'Creators'],
      sandbox: 'drive'
    },
    {
      id: 'speed-bench',
      title: 'QuickBench Pro',
      subtitle: 'Reaction Latency Tester',
      category: 'tools',
      rating: '4.8',
      reviews: '340+',
      badge: 'HOT',
      badgeType: 'hot',
      accent: 'orange',
      iconBox: 'icon-box-web',
      icon: 'zap',
      ctaLabel: 'Open Tool',
      ctaClass: 'cta-green',
      ctaIcon: 'gear',
      featured: false,
      updated: true,
      version: 'v3.0.1',
      size: 'Web Native',
      description: 'Measure your real reaction speed in milliseconds, track your rolling 5-run average, and beat your personal best.',
      tags: ['Metrics', 'Reflex', 'Speed'],
      sandbox: 'reaction'
    },
    {
      id: 'cosmic-memory',
      title: 'Cosmic Memory',
      subtitle: 'Star Pair Match Game',
      category: 'games',
      rating: '4.9',
      reviews: '180+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'purple',
      iconBox: 'icon-box-purple',
      icon: 'gamepad',
      ctaLabel: 'Play Now',
      ctaClass: 'cta-blue',
      ctaIcon: 'play',
      featured: true,
      updated: true,
      version: 'v1.0.0',
      size: 'Web Native',
      description: 'Match cosmic symbol pairs across Easy, Normal, and Pro grids. Track moves, timer, and personal best with optional Web Audio SFX.',
      tags: ['Puzzle', 'Memory', 'Arcade'],
      sandbox: 'memory'
    },
    {
      id: 'star-typer',
      title: 'Star Typer',
      subtitle: 'Cosmic Speed Typing',
      category: 'games',
      rating: '4.9',
      reviews: '140+',
      badge: 'NEW',
      badgeType: 'new',
      accent: 'blue',
      iconBox: 'icon-box-cyan',
      icon: 'zap',
      ctaLabel: 'Play Now',
      ctaClass: 'cta-blue',
      ctaIcon: 'play',
      featured: true,
      updated: true,
      version: 'v1.0.0',
      size: 'Web Native',
      description: 'Test your typing velocity across cosmic words and dev phrases. Track real-time WPM, accuracy percentage, combo streaks, and SFX.',
      tags: ['Typing', 'WPM', 'Arcade'],
      sandbox: 'typer'
    },
    {
      id: 'family-budget',
      title: 'RKS Family Budget',
      subtitle: '100% Offline Android App',
      category: 'apps',
      rating: '5.0',
      reviews: 'Android',
      badge: 'HOT',
      badgeType: 'hot',
      accent: 'green',
      iconBox: 'icon-box-cyan',
      icon: 'shield',
      ctaLabel: 'Get App',
      ctaClass: 'cta-green',
      ctaIcon: 'download',
      featured: true,
      updated: true,
      version: 'v1.1',
      size: '14.6 MB APK',
      description: 'Private household expense, monthly budget, bill reminder, receipt photo, and savings tracker for Android — 100% offline with zero ads and zero internet permission.',
      tags: ['Android', 'Offline', 'Finance'],
      sandbox: 'budget'
    }
  ];

  /* ---------- App State (Synced to Firestore when Signed In) ---------- */
  const createDefaultState = () => ({
    theme: 'dark',
    favorites: [],
    installed: [],
    recent: [],
    launches: 0,
    highScore: 0,
    orbitBest: 0,
    rxBest: 0,
    memBest: {},
    typerBest: {},
    sfxMuted: false,
    user: null,
    customItems: [],
    bookmarks: [
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
      { title: 'GitHub', url: 'https://github.com' },
      { title: 'RKS Showcase', url: '#collectionSection' }
    ]
  });

  const state = createDefaultState();
  let activeNav = 'home';
  let activeFilter = 'all';
  let searchQuery = '';
  let showAllItems = false;
  let activeSandboxCleanup = null;
  let saveTimer = null;

  const saveState = () => {
    if (!window.RksFirebase || !window.RksFirebase.getCurrentUser()) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      window.RksFirebase.saveUserState(state).catch((err) => {
        console.error('Failed to sync workspace state:', err);
      });
    }, 350);
  };

  /* ---------- DOM References ---------- */
  const el = {
    header: document.getElementById('siteHeader'),
    themeToggle: document.getElementById('themeToggle'),
    signInBtn: document.getElementById('signInBtn'),
    signInLabel: document.getElementById('signInLabel'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNav: document.getElementById('mobileNav'),
    exploreNowBtn: document.getElementById('exploreNowBtn'),
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    filterPills: document.getElementById('filterPills'),
    homeSection: document.getElementById('homeSection'),
    searchDock: document.querySelector('.search-dock'),
    collectionSection: document.getElementById('collectionSection'),
    dashboardSection: document.getElementById('dashboardSection'),
    landingExtras: document.getElementById('landingExtras'),
    trendingGrid: document.getElementById('trendingGrid'),
    submitAppBtn: document.getElementById('submitAppBtn'),
    submitAppModal: document.getElementById('submitAppModal'),
    submitAppForm: document.getElementById('submitAppForm'),
    sectionTitleText: document.getElementById('sectionTitleText'),
    resultCount: document.getElementById('resultCount'),
    viewAllBtn: document.getElementById('viewAllBtn'),
    viewAllLabel: document.getElementById('viewAllLabel'),
    cardsGrid: document.getElementById('cardsGrid'),
    emptyState: document.getElementById('emptyState'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    backToHomeBtn: document.getElementById('backToHomeBtn'),
    joinNowBtn: document.getElementById('joinNowBtn'),
    footerCommunityLink: document.getElementById('footerCommunityLink'),
    brandLink: document.getElementById('brandLink'),
    currentYear: document.getElementById('currentYear'),
    appModal: document.getElementById('appModal'),
    appModalBody: document.getElementById('appModalBody'),
    signInModal: document.getElementById('signInModal'),
    googleSignInBtn: document.getElementById('googleSignInBtn'),
    openExternalAuthLink: document.getElementById('openExternalAuthLink'),
    authErrorMsg: document.getElementById('authErrorMsg'),
    authSubtitle: document.getElementById('authSubtitle'),
    signOutBtn: document.getElementById('signOutBtn'),
    communityModal: document.getElementById('communityModal'),
    communityForm: document.getElementById('communityForm'),
    toastContainer: document.getElementById('toastContainer'),
    statSaved: document.getElementById('statSaved'),
    statInstalled: document.getElementById('statInstalled'),
    statLaunches: document.getElementById('statLaunches'),
    statCatalog: document.getElementById('statCatalog'),
    savedList: document.getElementById('savedList'),
    recentList: document.getElementById('recentList'),
    exportBackupBtn: document.getElementById('exportBackupBtn'),
    importBackupBtn: document.getElementById('importBackupBtn'),
    importBackupInput: document.getElementById('importBackupInput'),
    cmdPaletteBtn: document.getElementById('cmdPaletteBtn'),
    cmdPaletteModal: document.getElementById('cmdPaletteModal'),
    cmdPaletteInput: document.getElementById('cmdPaletteInput'),
    cmdPaletteList: document.getElementById('cmdPaletteList'),
    dashboardGreeting: document.getElementById('dashboardGreeting'),
    starfieldCanvas: document.getElementById('starfieldCanvas')
  };

  /* ---------- Utilities ---------- */
  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const showToast = (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHTML(message)}</span>`;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  };

  const applyTheme = (theme) => {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
  };

  const updateUserUI = () => {
    if (state.user) {
      el.signInLabel.textContent = (state.user.name || 'Account').split(' ')[0];
      el.authSubtitle.textContent = `Signed in as ${state.user.email || state.user.name}`;
      if (el.googleSignInBtn) el.googleSignInBtn.hidden = true;
      if (el.openExternalAuthLink) el.openExternalAuthLink.style.display = 'none';
      if (el.authErrorMsg) el.authErrorMsg.style.display = 'none';
      el.signOutBtn.hidden = false;
      el.dashboardGreeting.textContent = `Welcome back, ${state.user.name}! Track your favorites and launches.`;
    } else {
      el.signInLabel.textContent = 'Sign In';
      el.authSubtitle.textContent = 'Sign in with Google to save your favorites, custom apps, and dashboard.';
      if (el.googleSignInBtn) el.googleSignInBtn.hidden = false;
      el.signOutBtn.hidden = true;
      el.dashboardGreeting.textContent = 'Sign in with Google to save your favorites, installed apps, and launch history.';
    }
  };

  const showAuthFallback = (err) => {
    if (el.authErrorMsg) {
      el.authErrorMsg.textContent =
        err && err.code === 'auth/embedded-preview'
          ? 'Sign in requires a standalone browser tab.'
          : (err && err.message) || 'Google Sign-In could not complete.';
      el.authErrorMsg.style.display = 'block';
    }
    if (err && err.standaloneUrl && el.openExternalAuthLink) {
      el.openExternalAuthLink.href = err.standaloneUrl;
      el.openExternalAuthLink.style.display = 'inline-block';
    }
    openModal(el.signInModal);
  };

  const ensureSignedIn = async () => {
    if (window.RksFirebase && window.RksFirebase.getCurrentUser()) {
      return window.RksFirebase.getCurrentUser();
    }
    if (!window.RksFirebase) return null;
    try {
      return await window.RksFirebase.signInWithGoogle();
    } catch (err) {
      showAuthFallback(err);
      return null;
    }
  };

  const hydrateCustomApp = (raw) => {
    const styleMap = {
      apps:    { accent: 'purple', iconBox: 'icon-box-purple', icon: 'rocket', ctaLabel: 'Get App', ctaClass: 'cta-purple', ctaIcon: 'download' },
      games:   { accent: 'blue',   iconBox: 'icon-box-blue',   icon: 'gamepad', ctaLabel: 'Play Now', ctaClass: 'cta-blue', ctaIcon: 'play' },
      tools:   { accent: 'green',  iconBox: 'icon-box-cyan',   icon: 'tools', ctaLabel: 'Open Tool', ctaClass: 'cta-green', ctaIcon: 'gear' },
      webapps: { accent: 'orange', iconBox: 'icon-box-web',    icon: 'globe', ctaLabel: 'Launch Web', ctaClass: 'cta-orange', ctaIcon: 'globe' }
    };
    const st = styleMap[raw.category] || styleMap.webapps;
    return {
      ...raw,
      rating: '5.0',
      reviews: 'You',
      badgeType: String(raw.badge || 'NEW').toLowerCase(),
      accent: st.accent,
      iconBox: st.iconBox,
      icon: st.icon,
      ctaLabel: st.ctaLabel,
      ctaClass: st.ctaClass,
      ctaIcon: st.ctaIcon,
      featured: true,
      updated: true,
      isCustom: true,
      version: 'v1.0.0',
      size: 'Custom',
      tags: ['Custom', raw.category || 'webapps', 'Creator']
    };
  };

  /* ---------- Catalog Merge, Trending & Filtering ---------- */
  const getCatalog = () => {
    const custom = Array.isArray(state.customItems) ? state.customItems : [];
    return [...custom, ...CATALOG];
  };

  const renderTrending = () => {
    if (!el.trendingGrid) return;
    const picks = ['pro-tools-suite', 'orbit-runner', 'chroma-studio']
      .map((id) => getCatalog().find((item) => item.id === id))
      .filter(Boolean);
    el.trendingGrid.innerHTML = picks.map((item, idx) => `
      <button type="button" class="trending-card" data-open-id="${item.id}">
        <span class="trend-rank">#${idx + 1}</span>
        <span class="card-icon-box ${item.iconBox}" style="width:52px;height:52px;border-radius:14px">${ICONS[item.icon] || ICONS.rks}</span>
        <span class="trend-copy">
          <strong>${escapeHTML(item.title)}</strong>
          <span>${escapeHTML(item.subtitle)}</span>
        </span>
        <span class="trend-arrow" aria-hidden="true">&rarr;</span>
      </button>
    `).join('');
  };

  const getFilteredItems = () => {
    const q = searchQuery.trim().toLowerCase();
    let list = getCatalog().filter((item) => {
      if (activeFilter === 'featured' && !item.featured) return false;
      if (activeFilter === 'updated' && !item.updated) return false;
      if (['apps', 'games', 'tools', 'webapps'].includes(activeFilter) && item.category !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    // Keep the exact 4-card Featured showcase clean on initial Home/All view
    if (activeFilter === 'all' && !q && !showAllItems) {
      const custom = list.filter((item) => item.isCustom);
      const feat = list.filter((item) => item.featured && !item.isCustom);
      list = [...custom, ...feat];
    }
    return list;
  };

  const CATEGORY_TITLES = {
    all: 'Featured Collection',
    apps: 'Apps & Launchers',
    games: 'Galaxy Games',
    tools: 'Pro Tools Suite',
    webapps: 'Web Innovations',
    featured: 'Featured Collection',
    updated: 'Recently Updated'
  };

  const renderCards = () => {
    const items = getFilteredItems();
    const isSearching = searchQuery.trim().length > 0;

    if (isSearching) {
      el.sectionTitleText.textContent = `Search results for "${searchQuery.trim()}"`;
    } else if (activeFilter === 'all' && showAllItems) {
      el.sectionTitleText.textContent = 'All UseVerse Collection';
    } else {
      el.sectionTitleText.textContent = CATEGORY_TITLES[activeFilter] || 'Featured Collection';
    }

    if (isSearching || showAllItems || activeFilter !== 'all') {
      el.resultCount.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
      el.resultCount.hidden = false;
    } else {
      el.resultCount.hidden = true;
    }

    if (activeFilter === 'all' && !isSearching) {
      el.viewAllBtn.hidden = false;
      el.viewAllLabel.textContent = showAllItems ? 'Show Featured' : 'View All';
    } else {
      el.viewAllBtn.hidden = true;
    }

    if (!items.length) {
      el.cardsGrid.innerHTML = '';
      el.emptyState.hidden = false;
      return;
    }

    el.emptyState.hidden = true;
    el.cardsGrid.innerHTML = items.map((item) => {
      const isFav = state.favorites.includes(item.id);
      const isInstalled = state.installed.includes(item.id);
      const ctaText = item.ctaLabel === 'Get App' && isInstalled ? 'Open App' : item.ctaLabel;
      return `
        <article class="app-card" data-id="${item.id}" data-accent="${item.accent}" tabindex="0" role="button" aria-label="Open ${escapeHTML(item.title)}">
          <span class="card-badge ${item.badgeType}">${escapeHTML(item.badge)}</span>

          <div class="card-top">
            <div class="card-icon-box ${item.iconBox}">
              ${ICONS[item.icon] || ICONS.rks}
            </div>
            <div class="card-meta">
              <h3 class="card-title">${escapeHTML(item.title)}</h3>
              <p class="card-subtitle">${escapeHTML(item.subtitle)}</p>
              <div class="card-rating">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#fbbf24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span>${escapeHTML(item.rating)}</span>
                <span class="count">(${escapeHTML(item.reviews)})</span>
              </div>
            </div>
          </div>

          <button type="button" class="fav-toggle ${isFav ? 'saved' : ''}" data-fav-id="${item.id}" aria-label="${isFav ? 'Remove from favorites' : 'Save to favorites'}" title="${isFav ? 'Saved' : 'Save favorite'}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.4"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>

          <div class="card-action-row">
            <button type="button" class="card-cta ${item.ctaClass}" data-launch-id="${item.id}">
              <span>${escapeHTML(ctaText)}</span>
              ${CTA_ICONS[item.ctaIcon] || ''}
            </button>
          </div>
        </article>
      `;
    }).join('');
  };

  /* ---------- Navigation & View Switching ---------- */
  const setNavActive = (nav) => {
    activeNav = nav;
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === nav);
    });

    if (nav === 'dashboard') {
      if (el.homeSection) el.homeSection.hidden = true;
      if (el.searchDock) el.searchDock.hidden = true;
      if (el.landingExtras) el.landingExtras.hidden = true;
      el.collectionSection.hidden = true;
      el.dashboardSection.hidden = false;
      renderDashboard();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (el.homeSection) el.homeSection.hidden = false;
      if (el.searchDock) el.searchDock.hidden = false;
      if (el.landingExtras) el.landingExtras.hidden = false;
      el.dashboardSection.hidden = true;
      el.collectionSection.hidden = false;
      const filterMap = {
        home: 'all',
        apps: 'apps',
        games: 'games',
        tools: 'tools',
        webapps: 'webapps'
      };
      setFilter(filterMap[nav] || 'all', false);
      if (nav !== 'home') {
        el.collectionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    // Close mobile menu
    el.mobileNav.hidden = true;
    el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  };

  const setFilter = (filter, syncNav = true) => {
    activeFilter = filter;
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      const isActive = chip.dataset.filter === filter;
      chip.classList.toggle('active', isActive);
      chip.setAttribute('aria-selected', String(isActive));
    });
    if (syncNav && el.collectionSection.hidden) {
      if (el.homeSection) el.homeSection.hidden = false;
      if (el.searchDock) el.searchDock.hidden = false;
      if (el.landingExtras) el.landingExtras.hidden = false;
      el.dashboardSection.hidden = true;
      el.collectionSection.hidden = false;
    }
    if (syncNav) {
      const navMap = { all: 'home', apps: 'apps', games: 'games', tools: 'tools', webapps: 'webapps' };
      const mapped = navMap[filter];
      if (mapped) {
        document.querySelectorAll('[data-nav]').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.nav === mapped);
        });
      }
    }
    renderCards();
  };

  /* ---------- Dashboard Rendering ---------- */
  const renderDashboard = () => {
    const allItems = getCatalog();
    el.statSaved.textContent = String(state.favorites.length);
    el.statInstalled.textContent = String(state.installed.length);
    el.statLaunches.textContent = String(state.launches);
    el.statCatalog.textContent = String(allItems.length);

    const favItems = state.favorites
      .map((id) => allItems.find((item) => item.id === id))
      .filter(Boolean);

    el.savedList.innerHTML = favItems.length
      ? favItems.map((item) => `
          <div class="dash-item">
            <div class="dash-item-info">
              <strong>${escapeHTML(item.title)}</strong>
              <span>${escapeHTML(item.subtitle)} &middot; ${escapeHTML(item.version)}</span>
            </div>
            <button type="button" class="dash-launch-btn" data-open-id="${item.id}">Open</button>
          </div>
        `).join('')
      : `<p class="dash-empty">No favorites saved yet. Click the heart on any card to bookmark it here.</p>`;

    el.recentList.innerHTML = state.recent.length
      ? state.recent.slice(0, 5).map((entry) => `
          <div class="dash-item">
            <div class="dash-item-info">
              <strong>${escapeHTML(entry.title)}</strong>
              <span>${escapeHTML(entry.action)} &middot; ${escapeHTML(entry.time)}</span>
            </div>
            <button type="button" class="dash-launch-btn" data-open-id="${entry.id}">Relaunch</button>
          </div>
        `).join('')
      : `<p class="dash-empty">No recent launches yet. Launch any app, game, or tool to see your history.</p>`;
  };

  const logActivity = (item, action) => {
    state.launches += 1;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.recent = [
      { id: item.id, title: item.title, action, time },
      ...state.recent.filter((r) => r.id !== item.id)
    ].slice(0, 8);
    saveState();
    if (!el.dashboardSection.hidden) renderDashboard();
  };

  /* ---------- Modals ---------- */
  const openModal = (modalEl) => {
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const runSandboxCleanup = () => {
    if (typeof activeSandboxCleanup === 'function') {
      try { activeSandboxCleanup(); } catch { /* noop */ }
      activeSandboxCleanup = null;
    }
  };

  const closeModal = (modalEl) => {
    modalEl.hidden = true;
    if (modalEl === el.appModal) {
      runSandboxCleanup();
      if (window.location.search && (window.location.search.includes('app=') || window.location.search.includes('tool='))) {
        try {
          window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        } catch { /* noop */ }
      }
    }
    const anyOpen = [el.appModal, el.signInModal, el.communityModal, el.submitAppModal, el.cmdPaletteModal].some((m) => m && !m.hidden);
    if (!anyOpen) document.body.style.overflow = '';
  };

  /* ---------- App Detail Modal + Interactive Sandboxes ---------- */
  const sandboxCtx = () => ({
    state,
    saveState,
    showToast,
    logActivity,
    renderCards,
    openAppModal,
    escapeHTML,
    catalog: getCatalog()
  });

  const openAppModal = (id, initialTool = null) => {
    const item = getCatalog().find((c) => c.id === id);
    if (!item) return;
    runSandboxCleanup();
    const isFav = state.favorites.includes(item.id);
    logActivity(item, 'Opened');
    const ctx = sandboxCtx();
    const sandboxHTML = window.RksSandboxes ? window.RksSandboxes.build(item, ctx) : '';

    el.appModalBody.innerHTML = `
      <div class="detail-head">
        <div class="card-icon-box ${item.iconBox}" style="width:74px;height:74px">
          ${ICONS[item.icon] || ICONS.rks}
        </div>
        <div>
          <h2 id="appModalTitle">${escapeHTML(item.title)}</h2>
          <div class="detail-meta-line">
            <span style="color:#fbbf24;font-weight:700">&#9733; ${escapeHTML(item.rating)} (${escapeHTML(item.reviews)})</span>
            <span>&bull;</span>
            <span>${escapeHTML(item.version)}</span>
            <span>&bull;</span>
            <span>${escapeHTML(item.size)}</span>
          </div>
        </div>
      </div>

      <p class="detail-desc">${escapeHTML(item.description)}</p>

      <div class="detail-tags">
        ${item.tags.map((t) => `<span class="detail-tag">${escapeHTML(t)}</span>`).join('')}
      </div>

      <div class="detail-actions">
        <button type="button" class="card-cta ${item.ctaClass}" id="modalPrimaryAction" style="flex:1;padding:12px 20px;font-size:0.94rem">
          <span>${escapeHTML(item.ctaLabel)}</span>
          ${CTA_ICONS[item.ctaIcon] || ''}
        </button>
        <button type="button" class="detail-fav-btn ${isFav ? 'saved' : ''}" id="modalFavBtn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.4"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span>${isFav ? 'Saved' : 'Save'}</span>
        </button>
        <button type="button" class="detail-fav-btn" id="modalShareBtn" title="Copy shareable link">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          <span>Share</span>
        </button>
        ${item.isCustom ? `<button type="button" class="sb-btn danger" id="modalDeleteCustomBtn" style="padding:11px 16px;font-size:0.86rem">Delete</button>` : ''}
      </div>

      ${sandboxHTML}
    `;

    openModal(el.appModal);

    document.getElementById('modalPrimaryAction').addEventListener('click', () => {
      const actionMap = {
        install: 'runInstallBtn',
        game: 'startGameBtn',
        password: 'pwRegenBtn',
        orbit: 'orbitStartBtn',
        memory: 'memResetBtn',
        typer: 'typerStartBtn',
        budget: 'openBudgetSiteBtn',
        codepad: 'codeRunBtn',
        chroma: 'chromaCopyBtn',
        synth: 'synthToggleBtn',
        reaction: 'rxPad'
      };
      const targetId = actionMap[item.sandbox];
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.click();
      } else {
        showToast(`${item.title} is ready below!`, 'success');
      }
    });

    const shareBtn = document.getElementById('modalShareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const shareUrl = new URL(window.location.href);
        shareUrl.search = '';
        shareUrl.hash = '';
        shareUrl.searchParams.set('app', item.id);
        if (item.sandbox === 'password') {
          const activeTab = document.querySelector('#ptTabs [data-pt].active');
          if (activeTab && activeTab.dataset.pt && activeTab.dataset.pt !== 'pw') {
            shareUrl.searchParams.set('tool', activeTab.dataset.pt);
          }
        }
        const href = shareUrl.toString();
        try {
          await navigator.clipboard.writeText(href);
          showToast(`Share link copied for ${item.title}!`, 'success');
        } catch {
          showToast(href, 'info');
        }
      });
    }

    const delBtn = document.getElementById('modalDeleteCustomBtn');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        const user = await ensureSignedIn();
        if (!user) return;
        try {
          await window.RksFirebase.removeCustomApp(item.id);
          state.customItems = (state.customItems || []).filter((c) => c.id !== item.id);
          state.favorites = state.favorites.filter((fid) => fid !== item.id);
          saveState();
          closeModal(el.appModal);
          renderCards();
          renderTrending();
          showToast(`Deleted "${item.title}" from catalog`, 'info');
        } catch (err) {
          showToast('Could not delete item right now.', 'info');
        }
      });
    }

    const favBtn = document.getElementById('modalFavBtn');
    favBtn.addEventListener('click', async () => {
      await toggleFavorite(item.id);
      const nowFav = state.favorites.includes(item.id);
      favBtn.classList.toggle('saved', nowFav);
      favBtn.querySelector('span').textContent = nowFav ? 'Saved' : 'Save';
      favBtn.querySelector('svg').setAttribute('fill', nowFav ? 'currentColor' : 'none');
    });

    if (window.RksSandboxes) {
      activeSandboxCleanup = window.RksSandboxes.wire(item, ctx);
    }

    const ALLOWED_TOOLS = new Set(['pw', 'json', 'units', 'contrast', 'qr', 'focus', 'calc', 'dev', 'glass']);
    if (initialTool && item.sandbox === 'password' && ALLOWED_TOOLS.has(initialTool)) {
      const targetTab = document.querySelector(`#ptTabs [data-pt="${initialTool}"]`);
      if (targetTab) targetTab.click();
    }
  };

  const toggleFavorite = async (id) => {
    const item = getCatalog().find((c) => c.id === id);
    if (!item) return;
    const user = await ensureSignedIn();
    if (!user) return;
    if (state.favorites.includes(id)) {
      state.favorites = state.favorites.filter((fid) => fid !== id);
      showToast(`Removed ${item.title} from favorites`, 'info');
    } else {
      state.favorites.push(id);
      showToast(`Saved ${item.title} to favorites!`, 'success');
    }
    saveState();
    renderCards();
    if (!el.dashboardSection.hidden) renderDashboard();
  };

  /* ---------- Subtle Starfield Canvas ---------- */
  const initStarfield = () => {
    const canvas = el.starfieldCanvas;
    if (!canvas) return;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stars = [];
    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      const count = Math.min(85, Math.floor((canvas.width * canvas.height) / 11000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.45 + 0.35,
        a: Math.random() * 0.65 + 0.25,
        speed: Math.random() * 0.014 + 0.004,
        phase: Math.random() * Math.PI * 2
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let t = 0;
    const tick = () => {
      t += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        const alpha = s.a * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(214, 236, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Event Listeners ---------- */
  const bindEvents = () => {
    // Sticky header elevation on scroll
    window.addEventListener('scroll', () => {
      el.header.classList.toggle('scrolled', window.scrollY > 18);
    }, { passive: true });

    // Theme toggle
    el.themeToggle.addEventListener('click', () => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next === 'dark' ? 'Cosmic Dark' : 'Galactic Light'} theme`, 'info');
    });

    // Brand click
    el.brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      searchQuery = '';
      el.searchInput.value = '';
      el.clearSearchBtn.hidden = true;
      showAllItems = false;
      setNavActive('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Nav items (desktop & mobile)
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => setNavActive(btn.dataset.nav));
    });

    // Footer links
    document.querySelectorAll('[data-footer-nav]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        setNavActive(link.dataset.footerNav);
      });
    });

    // Mobile menu
    el.mobileMenuBtn.addEventListener('click', () => {
      const willOpen = el.mobileNav.hidden;
      el.mobileNav.hidden = !willOpen;
      el.mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    // Hero Explore CTA
    el.exploreNowBtn.addEventListener('click', () => {
      if (!el.dashboardSection.hidden) setNavActive('home');
      el.collectionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.searchInput.focus({ preventScroll: true });
    });

    // Search form & live input
    el.searchInput.addEventListener('input', () => {
      searchQuery = el.searchInput.value;
      el.clearSearchBtn.hidden = !searchQuery;
      if (!el.dashboardSection.hidden) {
        el.dashboardSection.hidden = true;
        el.collectionSection.hidden = false;
      }
      renderCards();
    });

    el.clearSearchBtn.addEventListener('click', () => {
      searchQuery = '';
      el.searchInput.value = '';
      el.clearSearchBtn.hidden = true;
      el.searchInput.focus();
      renderCards();
    });

    el.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      searchQuery = el.searchInput.value;
      if (!el.dashboardSection.hidden) {
        el.dashboardSection.hidden = true;
        el.collectionSection.hidden = false;
      }
      renderCards();
      el.collectionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Category Filter Pills
    el.filterPills.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      setFilter(chip.dataset.filter, true);
    });

    // View All toggle
    el.viewAllBtn.addEventListener('click', () => {
      showAllItems = !showAllItems;
      renderCards();
      if (showAllItems) {
        showToast(`Showing all ${getCatalog().length} items in RKS UseVerse`, 'info');
      }
    });

    // Reset filters
    el.resetFiltersBtn.addEventListener('click', () => {
      searchQuery = '';
      el.searchInput.value = '';
      el.clearSearchBtn.hidden = true;
      showAllItems = false;
      setFilter('all', true);
    });

    // Back from Dashboard
    el.backToHomeBtn.addEventListener('click', () => setNavActive('home'));

    // Card interactions (delegated)
    el.cardsGrid.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.favId);
        return;
      }
      const launchBtn = e.target.closest('[data-launch-id]');
      if (launchBtn) {
        e.stopPropagation();
        openAppModal(launchBtn.dataset.launchId);
        return;
      }
      const card = e.target.closest('.app-card');
      if (card) openAppModal(card.dataset.id);
    });

    el.cardsGrid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.app-card');
        if (card && e.target === card) {
          e.preventDefault();
          openAppModal(card.dataset.id);
        }
      }
    });

    // Dashboard & Trending open buttons
    el.dashboardSection.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-id]');
      if (btn) openAppModal(btn.dataset.openId);
    });
    if (el.trendingGrid) {
      el.trendingGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-id]');
        if (btn) openAppModal(btn.dataset.openId);
      });
    }

    // Submit App Creator Modal
    if (el.submitAppBtn && el.submitAppModal) {
      el.submitAppBtn.addEventListener('click', () => openModal(el.submitAppModal));
    }
    if (el.submitAppForm) {
      el.submitAppForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('subTitle').value.trim();
        const subtitle = document.getElementById('subSubtitle').value.trim();
        const category = document.getElementById('subCategory').value;
        const badge = document.getElementById('subBadge').value;
        const sandbox = document.getElementById('subSandbox').value;
        const description = document.getElementById('subDesc').value.trim();
        if (!title || !subtitle || !description) return;

        const user = await ensureSignedIn();
        if (!user) return;

        try {
          await window.RksFirebase.createCustomApp({
            title,
            subtitle,
            category,
            badge,
            sandbox,
            description
          });
          el.submitAppForm.reset();
          closeModal(el.submitAppModal);
          showToast(`Published "${title}" to your catalog!`, 'success');
        } catch (err) {
          showToast('Could not publish item right now.', 'info');
        }
      });
    }

    // Sign In Modal (Google Sign-In)
    el.signInBtn.addEventListener('click', () => openModal(el.signInModal));
    if (el.googleSignInBtn) {
      el.googleSignInBtn.addEventListener('click', async () => {
        if (el.authErrorMsg) el.authErrorMsg.style.display = 'none';
        try {
          const user = await window.RksFirebase.signInWithGoogle();
          if (user) {
            closeModal(el.signInModal);
            showToast(`Welcome, ${user.displayName || user.email}!`, 'success');
          }
        } catch (err) {
          showAuthFallback(err);
        }
      });
    }
    el.signOutBtn.addEventListener('click', async () => {
      if (window.RksFirebase) await window.RksFirebase.signOutUser();
      Object.assign(state, createDefaultState());
      document.documentElement.setAttribute('data-theme', state.theme);
      updateUserUI();
      renderCards();
      renderTrending();
      if (!el.dashboardSection.hidden) renderDashboard();
      closeModal(el.signInModal);
      showToast('Signed out of RKS UseVerse', 'info');
    });

    // Community Modal
    el.joinNowBtn.addEventListener('click', () => openModal(el.communityModal));
    el.footerCommunityLink.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(el.communityModal);
    });
    el.communityForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('communityEmail').value.trim();
      const interest = document.getElementById('communityInterest').value;
      const user = await ensureSignedIn();
      if (!user) return;
      try {
        await window.RksFirebase.createCommunitySignup(email, interest);
        closeModal(el.communityModal);
        el.communityForm.reset();
        showToast(`Welcome to RKS UseVerse! Saved ${email} (${interest}).`, 'success');
      } catch (err) {
        showToast('Could not save your community signup right now.', 'info');
      }
    });

    // Modal Close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) closeModal(target);
      });
    });

    [el.appModal, el.signInModal, el.communityModal, el.submitAppModal, el.cmdPaletteModal].filter(Boolean).forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (typeof openCommandPalette === 'function') {
          if (el.cmdPaletteModal && !el.cmdPaletteModal.hidden) {
            closeModal(el.cmdPaletteModal);
          } else {
            openCommandPalette();
          }
        }
        return;
      }
      if (e.key === 'Escape') {
        [el.appModal, el.signInModal, el.communityModal, el.submitAppModal, el.cmdPaletteModal].filter(Boolean).forEach((m) => {
          if (!m.hidden) closeModal(m);
        });
      }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        el.searchInput.focus();
      }
    });
  };

  /* ---------- Init ---------- */
  const initFirebaseSync = () => {
    if (!window.RksFirebase) {
      setTimeout(initFirebaseSync, 120);
      return;
    }
    window.RksFirebase.subscribeAuth({
      onUserChange: (user) => {
        if (user) {
          state.user = {
            uid: user.uid,
            name: user.displayName || user.email || 'Creator',
            email: user.email || ''
          };
        } else {
          state.user = null;
          state.customItems = [];
          state.favorites = [];
          state.installed = [];
          state.recent = [];
          state.launches = 0;
        }
        updateUserUI();
        renderCards();
        renderTrending();
        if (!el.dashboardSection.hidden) renderDashboard();
      },
      onUserState: (docData) => {
        if (!docData) return;
        const nextTheme = docData.theme === 'light' ? 'light' : 'dark';
        state.theme = nextTheme;
        document.documentElement.setAttribute('data-theme', nextTheme);
        state.favorites = Array.isArray(docData.favorites) ? docData.favorites : [];
        state.installed = Array.isArray(docData.installed) ? docData.installed : [];
        state.recent = Array.isArray(docData.recent) ? docData.recent : [];
        state.launches = Number.isFinite(docData.launches) ? docData.launches : 0;
        state.highScore = Number.isFinite(docData.highScore) ? docData.highScore : 0;
        state.orbitBest = Number.isFinite(docData.orbitBest) ? docData.orbitBest : 0;
        state.rxBest = Number.isFinite(docData.rxBest) ? docData.rxBest : 0;
        if (docData.memBest && typeof docData.memBest === 'object') state.memBest = sanitizeScoreMap(docData.memBest, 1000);
        if (docData.typerBest && typeof docData.typerBest === 'object') state.typerBest = sanitizeScoreMap(docData.typerBest, 500);
        state.sfxMuted = Boolean(docData.sfxMuted);
        if (typeof docData.noteText === 'string') state.noteText = docData.noteText;
        if (typeof docData.codeSnippet === 'string') state.codeSnippet = docData.codeSnippet;
        if (docData.chroma) state.chroma = docData.chroma;
        if (Array.isArray(docData.bookmarks)) state.bookmarks = docData.bookmarks;
        if (Array.isArray(docData.vault)) state.vault = docData.vault;
        if (Array.isArray(docData.driveFiles)) state.driveFiles = docData.driveFiles;
        renderCards();
        renderTrending();
        if (!el.dashboardSection.hidden) renderDashboard();
      },
      onCustomApps: (apps) => {
        state.customItems = apps.map(hydrateCustomApp);
        renderCards();
        renderTrending();
        if (!el.dashboardSection.hidden) renderDashboard();
      }
    });
  };

  const clampInt = (val, min, max, fallback = 0) => {
    const n = Math.trunc(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  const sanitizeScoreMap = (raw, maxVal) =>
    ['easy', 'normal', 'pro'].reduce((acc, k) => {
      const v = raw && typeof raw === 'object' ? Math.trunc(Number(raw[k])) : NaN;
      if (Number.isFinite(v) && v > 0) acc[k] = Math.min(maxVal, v);
      return acc;
    }, {});

  const validHex = (val, fallback) =>
    typeof val === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(val)
      ? val
      : fallback;

  const exportBackup = () => {
    const payload = {
      app: 'RKS UseVerse',
      version: '4.4',
      exportedAt: new Date().toISOString(),
      data: {
        theme: state.theme === 'light' ? 'light' : 'dark',
        favorites: Array.isArray(state.favorites) ? state.favorites.slice(0, 50) : [],
        installed: Array.isArray(state.installed) ? state.installed.slice(0, 50) : [],
        recent: Array.isArray(state.recent) ? state.recent.slice(0, 8) : [],
        launches: clampInt(state.launches, 0, 1000000000, 0),
        highScore: clampInt(state.highScore, 0, 1000000, 0),
        orbitBest: clampInt(state.orbitBest, 0, 1000000, 0),
        rxBest: clampInt(state.rxBest, 0, 600000, 0),
        memBest: sanitizeScoreMap(state.memBest, 1000),
        typerBest: sanitizeScoreMap(state.typerBest, 500),
        sfxMuted: Boolean(state.sfxMuted),
        noteText: typeof state.noteText === 'string' ? state.noteText.slice(0, 20000) : '',
        codeSnippet: typeof state.codeSnippet === 'string' ? state.codeSnippet.slice(0, 20000) : '',
        chroma: state.chroma || { c1: '#9333ea', c2: '#22d3ee', angle: 135 },
        bookmarks: Array.isArray(state.bookmarks) ? state.bookmarks.slice(0, 30) : [],
        vault: Array.isArray(state.vault) ? state.vault.slice(0, 30) : [],
        driveFiles: Array.isArray(state.driveFiles) ? state.driveFiles.slice(0, 20) : []
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rks-useverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Workspace backup exported!', 'success');
  };

  const importBackupFile = async (file) => {
    if (!file) return;
    if (file.size > 512 * 1024) {
      showToast('Backup file is too large (max 512 KB).', 'info');
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      const src = parsed && typeof parsed.data === 'object' && parsed.data !== null ? parsed.data : parsed;
      if (!src || typeof src !== 'object') throw new Error('Invalid format');

      state.theme = src.theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      state.favorites = Array.isArray(src.favorites)
        ? src.favorites.filter((id) => typeof id === 'string' && id.length <= 64).slice(0, 50)
        : state.favorites;
      state.installed = Array.isArray(src.installed)
        ? src.installed.filter((id) => typeof id === 'string' && id.length <= 64).slice(0, 50)
        : state.installed;
      state.recent = Array.isArray(src.recent) ? src.recent.slice(0, 8) : state.recent;
      if ('launches' in src) state.launches = clampInt(src.launches, 0, 1000000000, state.launches);
      if ('highScore' in src) state.highScore = clampInt(src.highScore, 0, 1000000, state.highScore);
      if ('orbitBest' in src) state.orbitBest = clampInt(src.orbitBest, 0, 1000000, state.orbitBest);
      if ('rxBest' in src) state.rxBest = clampInt(src.rxBest, 0, 600000, state.rxBest);
      if (src.memBest && typeof src.memBest === 'object') state.memBest = sanitizeScoreMap(src.memBest, 1000);
      if (src.typerBest && typeof src.typerBest === 'object') state.typerBest = sanitizeScoreMap(src.typerBest, 500);
      if ('sfxMuted' in src) state.sfxMuted = Boolean(src.sfxMuted);
      if (typeof src.noteText === 'string') state.noteText = src.noteText.slice(0, 20000);
      if (typeof src.codeSnippet === 'string') state.codeSnippet = src.codeSnippet.slice(0, 20000);
      if (src.chroma && typeof src.chroma === 'object') {
        state.chroma = {
          c1: validHex(src.chroma.c1, '#9333ea'),
          c2: validHex(src.chroma.c2, '#22d3ee'),
          angle: Math.min(360, Math.max(0, Number(src.chroma.angle) || 135))
        };
      }
      if (Array.isArray(src.bookmarks)) state.bookmarks = src.bookmarks.slice(0, 30);
      if (Array.isArray(src.vault)) state.vault = src.vault.slice(0, 30);
      if (Array.isArray(src.driveFiles)) state.driveFiles = src.driveFiles.slice(0, 20);

      renderCards();
      renderTrending();
      if (!el.dashboardSection.hidden) renderDashboard();
      if (window.RksFirebase && window.RksFirebase.getCurrentUser()) {
        saveState();
        showToast('Backup restored and synced to your account!', 'success');
      } else {
        showToast('Backup loaded locally — sign in to sync to cloud.', 'success');
      }
    } catch {
      showToast('Could not read backup JSON file.', 'info');
    }
  };

  const bindBackupControls = () => {
    if (el.exportBackupBtn) {
      el.exportBackupBtn.addEventListener('click', exportBackup);
    }
    if (el.importBackupBtn && el.importBackupInput) {
      el.importBackupBtn.addEventListener('click', () => el.importBackupInput.click());
      el.importBackupInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) importBackupFile(file);
        e.target.value = '';
      });
    }
  };

  const applyDeepLink = () => {
    const params = new URLSearchParams(window.location.search);
    const appParam = params.get('app');
    const toolParam = params.get('tool');
    if (!appParam && !toolParam) return;
    const all = getCatalog();
    const match = appParam
      ? all.find((c) => c.id === appParam || c.sandbox === appParam)
      : all.find((c) => c.sandbox === 'password');
    if (match) {
      setTimeout(() => openAppModal(match.id, toolParam || null), 60);
    }
  };

  let cmdSelected = 0;
  let cmdFiltered = [];

  const buildCommandItems = () => {
    const items = [];
    getCatalog().forEach((c) => {
      items.push({
        label: c.title,
        desc: c.subtitle,
        kind: c.category === 'webapps' ? 'Web' : c.category,
        run: () => openAppModal(c.id)
      });
    });
    const ptTabs = [
      ['pw', 'Password Generator', 'Generate strong local passwords'],
      ['json', 'JSON Formatter', 'Validate, prettify, or minify JSON'],
      ['units', 'Unit Converter', 'Convert length, weight, and temperature'],
      ['contrast', 'Contrast Checker', 'Check WCAG AAA/AA color contrast'],
      ['qr', 'Offline QR Generator', 'Create pure-JS offline SVG QR codes'],
      ['focus', 'Pomodoro Focus Timer', '25m focus / 5m break timer with ring'],
      ['calc', 'Cosmic Calculator', 'Safe zero-eval scientific calculator'],
      ['dev', 'Dev Encode / Hash', 'Base64, URL encode, SHA-256, Unix↔ISO'],
      ['glass', 'CSS Glass Generator', 'Live glassmorphism & shadow snippet']
    ];
    ptTabs.forEach(([key, label, desc]) => {
      items.push({
        label,
        desc: `Pro Tools → ${desc}`,
        kind: 'Tool',
        run: () => openAppModal('pro-tools-suite', key)
      });
    });
    items.push(
      { label: 'Personal Dashboard', desc: 'View favorites, recent launches, and stats', kind: 'View', run: () => setNavActive('dashboard') },
      { label: 'Toggle Theme', desc: 'Switch between Cosmic Dark and Galactic Light', kind: 'Action', run: () => el.themeToggle && el.themeToggle.click() },
      { label: 'Submit New App', desc: 'Publish a custom card to your catalog', kind: 'Action', run: () => el.submitAppModal && openModal(el.submitAppModal) },
      { label: 'Export Backup JSON', desc: 'Download your workspace backup file', kind: 'Action', run: exportBackup }
    );
    return items;
  };

  const renderCommandList = () => {
    if (!el.cmdPaletteList || !el.cmdPaletteInput) return;
    const q = el.cmdPaletteInput.value.trim().toLowerCase();
    const all = buildCommandItems();
    cmdFiltered = q
      ? all.filter((it) => `${it.label} ${it.desc} ${it.kind}`.toLowerCase().includes(q))
      : all;
    if (cmdSelected >= cmdFiltered.length) cmdSelected = 0;
    el.cmdPaletteList.innerHTML = cmdFiltered.length
      ? cmdFiltered.map((it, idx) => `
          <button type="button" class="cmd-item ${idx === cmdSelected ? 'active' : ''}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === cmdSelected}">
            <div class="cmd-item-main">
              <strong>${escapeHTML(it.label)}</strong>
              <span>${escapeHTML(it.desc)}</span>
            </div>
            <span class="cmd-item-kind">${escapeHTML(it.kind)}</span>
          </button>
        `).join('')
      : `<p class="dash-empty" style="padding:18px;text-align:center">No matching apps, tools, or actions.</p>`;
  };

  const runCommandAt = (idx) => {
    const entry = cmdFiltered[idx];
    if (!entry) return;
    closeModal(el.cmdPaletteModal);
    entry.run();
  };

  const openCommandPalette = () => {
    if (!el.cmdPaletteModal || !el.cmdPaletteInput) return;
    cmdSelected = 0;
    el.cmdPaletteInput.value = '';
    renderCommandList();
    openModal(el.cmdPaletteModal);
    setTimeout(() => el.cmdPaletteInput.focus(), 20);
  };

  const bindCommandPalette = () => {
    if (el.cmdPaletteBtn) {
      el.cmdPaletteBtn.addEventListener('click', openCommandPalette);
    }
    if (!el.cmdPaletteInput || !el.cmdPaletteList) return;
    el.cmdPaletteInput.addEventListener('input', () => {
      cmdSelected = 0;
      renderCommandList();
    });
    el.cmdPaletteInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdFiltered.length) {
          cmdSelected = (cmdSelected + 1) % cmdFiltered.length;
          renderCommandList();
          const active = el.cmdPaletteList.querySelector('.cmd-item.active');
          if (active) active.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdFiltered.length) {
          cmdSelected = (cmdSelected - 1 + cmdFiltered.length) % cmdFiltered.length;
          renderCommandList();
          const active = el.cmdPaletteList.querySelector('.cmd-item.active');
          if (active) active.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runCommandAt(cmdSelected);
      }
    });
    el.cmdPaletteList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (btn) runCommandAt(Number(btn.dataset.cmdIdx));
    });
  };

  const init = () => {
    if (el.currentYear) el.currentYear.textContent = String(new Date().getFullYear());
    document.documentElement.setAttribute('data-theme', state.theme);
    updateUserUI();
    renderCards();
    renderTrending();
    bindEvents();
    bindBackupControls();
    bindCommandPalette();
    initStarfield();
    initFirebaseSync();
    applyDeepLink();

    // Register PWA Service Worker when served over HTTP(S)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  };

  init();
})();
