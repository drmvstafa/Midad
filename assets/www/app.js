(function () {
  'use strict';

  const S = window.KOTOB_SOURCES;
  const CATS = window.KOTOB_CATALOG;
  const REC = window.KOTOB_RECOMMENDER;
  const HABIT = window.KOTOB_HABIT;
  const SOCIAL = window.MIDAD_SOCIAL;
  const $ = (id) => document.getElementById(id);
  const isAndroid = Boolean(typeof KTB !== 'undefined' && KTB && typeof KTB.isAndroid === 'function' && KTB.isAndroid());

  // Clean uniform SVG vector icon library (zero emojis anywhere in the app)
  const SVG = {
    grid: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    compass: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    brain: '<svg class="ic" viewBox="0 0 24 24"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-5.04"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-5.04"/></svg>',
    heartPulse: '<svg class="ic" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h5.27"/></svg>',
    briefcase: '<svg class="ic" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    feather: '<svg class="ic" viewBox="0 0 24 24"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    languages: '<svg class="ic" viewBox="0 0 24 24"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>',
    scroll: '<svg class="ic" viewBox="0 0 24 24"><path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"/></svg>',
    code: '<svg class="ic" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    comics: '<svg class="ic" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg>',
    moonBook: '<svg class="ic" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    rocket: '<svg class="ic" viewBox="0 0 24 24"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
    atom: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/></svg>',
    columns: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><polygon points="12 2 20 7 4 7"/></svg>',
    quill: '<svg class="ic" viewBox="0 0 24 24"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    heart: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFill: '<svg class="ic sm filled" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    bookOpen: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    download: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    user: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    sparkle: '<svg class="ic sm" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFill: '<svg class="ic sm filled" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    telegram: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/></svg>',
    globe: '<svg class="ic sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    chevronDown: '<svg class="ic sm" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',
    folder: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    flame: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    snowflake: '<svg class="ic sm" viewBox="0 0 24 24"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/></svg>',
    bell: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    check: '<svg class="ic sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    messageSquare: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    thumbsUp: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
    trash: '<svg class="ic sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    sliders: '<svg class="ic sm" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    quote: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M10 11H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v6a4 4 0 0 1-4 4"/><path d="M20 11h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v6a4 4 0 0 1-4 4"/></svg>',
    refresh: '<svg class="ic sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    headphones: '<svg class="ic sm" viewBox="0 0 24 24"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    play: '<svg class="ic sm" viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/></svg>',
    pause: '<svg class="ic sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/></svg>',
    starOutline: '<svg class="ic sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    verifiedAuthor: '<svg class="ic sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 14.9 4.2 18.5 3.9 19.6 7.3 22.5 9.4 21.6 12.9 22.5 16.4 19.6 18.5 18.5 21.9 14.9 21.6 12 23.8 9.1 21.6 5.5 21.9 4.4 18.5 1.5 16.4 2.4 12.9 1.5 9.4 4.4 7.3 5.5 3.9 9.1 4.2Z"/><path d="M9.5 12.4 11.3 14.2 15 10.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevronLeft: '<svg class="ic sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>',
    search: '<svg class="ic sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>',
    arabesque: '<svg class="ar-cov-motif" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="12 2 15.5 8.5 22 12 15.5 15.5 12 22 8.5 15.5 2 12 8.5 8.5 12 2"/><circle cx="12" cy="12" r="3"/></svg>',
  };

  function catIcon(key) {
    return SVG[key] || SVG.grid;
  }

  // O(1) Global Book Registry so delegated clicks never scan arrays
  const BOOK_MAP = new Map();

  function loadJson(k, fb) {
    try {
      const raw = readPersistRaw('ls_' + k, k);
      return raw ? (JSON.parse(raw) || fb) : fb;
    } catch (_) { return fb; }
  }
  function saveJson(k, v) {
    let raw = '';
    try { raw = JSON.stringify(v); } catch (_) { return; }
    if (!raw) return;
    try { localStorage.setItem(k, raw); } catch (_) { }
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv('ls_' + k, raw);
      }
    } catch (_) { }
  }
  function readPersistRaw(kvKey, lsKey) {
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.readPersistKv === 'function') {
        const nv = window.Native.readPersistKv(kvKey);
        if (nv && nv.length > 2) return nv;
      }
    } catch (_) {}
    try {
      const lv = lsKey ? localStorage.getItem(lsKey) : '';
      if (lv && lv.length > 2) {
        try {
          if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv(kvKey, lv);
          }
        } catch (_) {}
        return lv;
      }
    } catch (_) {}
    return '';
  }
  function readPersistObj(lsKey, kvKey, fb) {
    const raw = readPersistRaw(kvKey, lsKey);
    if (!raw) return fb;
    try { return JSON.parse(raw) || fb; } catch (_) { return fb; }
  }
  function writePersistObj(lsKey, kvKey, val) {
    let raw = '';
    try { raw = JSON.stringify(val); } catch (_) { return; }
    if (!raw) return;
    try { if (lsKey) localStorage.setItem(lsKey, raw); } catch (_) {}
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv(kvKey, raw);
      }
    } catch (_) {}
  }

  function initialLiveCache() {
    const raw = readPersistObj('wq_live_cache_v1', 'live_cache_v1', null);
    if (!raw || typeof raw !== 'object') {
      return { ar: [], en: [], trending: [], homeGrid: [], catLive: {}, catPlat: {}, disc: {}, _savedAt: 0 };
    }
    const catLive = (raw.catLive && typeof raw.catLive === 'object') ? raw.catLive : {};
    return {
      ar: Array.isArray(raw.ar) ? raw.ar : [],
      en: Array.isArray(raw.en) ? raw.en : [],
      trending: Array.isArray(raw.trending) ? raw.trending : [],
      homeGrid: Array.isArray(raw.homeGrid) ? raw.homeGrid : [],
      catLive,
      catPlat: {},
      disc: catLive,
      _savedAt: Number(raw._savedAt) || 0,
    };
  }

  let _liveSaveTimer = null;
  function compactLiveBook(b) {
    if (!b || !b.title) return null;
    return {
      id: b.id,
      title: b.title,
      author: b.author || '',
      cover: b.cover || '',
      cat: b.cat || '',
      subCat: b.subCat || '',
      lang: b.lang || '',
      format: b.format || '',
      pages: b.pages || '',
      desc: String(b.desc || b.summary || '').slice(0, 320),
      summary: String(b.summary || b.desc || '').slice(0, 320),
      grRating: b.grRating || 0,
      grRatingsCount: b.grRatingsCount || 0,
      firstPubYear: b.firstPubYear || 0,
      sourceId: b.sourceId || '',
      source: b.source || '',
      url: b.url || '',
      directUrl: b.directUrl || '',
      seriesKey: b.seriesKey || '',
      seriesName: b.seriesName || '',
      seriesPart: b.seriesPart || '',
      firstPublishYear: b.firstPublishYear || b.firstPubYear || 0,
      _recReason: b._recReason || '',
      _recSector: b._recSector || '',
      _simBadge: b._simBadge || '',
      _variantCount: b._variantCount || 1,
      _sourceNames: Array.isArray(b._sourceNames) ? b._sourceNames.slice(0, 3) : [],
    };
  }
  function scheduleSaveLiveCache() {
    if (_liveSaveTimer) return;
    _liveSaveTimer = setTimeout(() => {
      _liveSaveTimer = null;
      try {
        const compactList = (arr, maxLen) => (Array.isArray(arr) ? arr : [])
          .slice(0, maxLen)
          .map(compactLiveBook)
          .filter(Boolean);
        const catLiveOut = {};
        const catEntries = Object.entries(state.liveCache.catLive || {});
        for (const [k, v] of catEntries.slice(-24)) {
          if (Array.isArray(v) && v.length) {
            catLiveOut[k] = compactList(v, 48);
          } else if (v === true) {
            catLiveOut[k] = true;
          }
        }
        state.liveCache._savedAt = Date.now();
        writePersistObj('wq_live_cache_v1', 'live_cache_v1', {
          ar: compactList(state.liveCache.ar, 44),
          en: compactList(state.liveCache.en, 32),
          trending: compactList(state.liveCache.trending, 44),
          homeGrid: compactList(state.liveCache.homeGrid, 48),
          catLive: catLiveOut,
          _savedAt: state.liveCache._savedAt,
        });
      } catch (_) {}
    }, 800);
  }

  function initialTaste() {
    const saved = loadJson('wq_taste', null);
    if (saved && saved.cats) {
      delete saved.cats.comics_manga;
      return saved;
    }
    return JSON.parse(JSON.stringify(CATS.TABLET_TASTE_SEED));
  }

  const state = {
    tab: 'home',
    theme: localStorage.getItem('wq_theme') || 'sepia',
    prefLang: localStorage.getItem('wq_pref_lang') || 'both',
    prefFormat: localStorage.getItem('wq_pref_format') === 'epub' ? 'epub' : 'pdf',
    prefLength: (localStorage.getItem('wq_pref_length') === 'short' || localStorage.getItem('wq_pref_length') === 'long') ? localStorage.getItem('wq_pref_length') : 'all',
    showComics: false,
    prefCats: loadJson('wq_pref_cats', ['mystery_classics', 'psychology_habits', 'medicine_neuro', 'marketing_strategy', 'arabic_novels']).filter(c => c !== 'comics_manga'),
    trendingCats: loadJson('wq_trending_cats', ['all']).filter(c => c !== 'comics_manga'),
    sidebarHidden: localStorage.getItem('wq_rail_hidden') === '1',
    prefAccent: localStorage.getItem('wq_accent') || 'emerald',
    motionMode: localStorage.getItem('wq_motion') === 'reduced' ? 'reduced' : 'premium',
    gridDensity: localStorage.getItem('wq_density') === 'dense' ? 'dense' : 'normal',
    glassBlur: localStorage.getItem('wq_glass_blur') !== '0',
    hapticsEnabled: localStorage.getItem('wq_haptics') !== '0',
    autoUpdateMode: localStorage.getItem('wq_auto_update_mode') || 'auto_download',
    homeCat: 'all',
    discCat: 'mystery_classics',
    searchScope: 'all',
    searchLang: (localStorage.getItem('wq_pref_lang') === 'ar' ? 'ar' : (localStorage.getItem('wq_pref_lang') === 'en' ? 'en' : '')),
    searchFmt: '',
    searchQuery: '',
    searchResults: [],
    searchSeq: 0,
    _bgWebSearchSeq: 0,
    _bgWebSearchOwnedSolve: false,
    savedSub: 'liked',
    bookmarks: loadJson('wq_bookmarks', []),
    liked: loadJson('wq_liked', []),
    history: loadJson('wq_history', []),
    recentQ: loadJson('wq_recent_q', []),
    taste: initialTaste(),
    downloads: [],
    localBooks: [],
    deviceBooks: [],
    cloudLibrary: loadJson('wq_cloud_library', []),
    uriSources: loadJson('wq_uri_sources', {}),
    onlineReviewsCache: {},
    onlineReviewsLoading: {},
    readProgressMap: loadJson('wq_read_progress', {}),
    prepJobs: new Map(),
    bookHadPrep: new Map(),
    activeRowKeyByBook: new Map(),
    activeScribdBook: null,
    activeScribdDocId: '',
    scribdZoom: 100,
    activeComicStream: null,
    comicSeamless: localStorage.getItem('wq_comic_seamless') !== '0',
    searchOpenLib: 'all',
    searchComicPlat: 'all',
    discView: 'hub',
    discGenreId: '',
    noorSecId: 'popular',
    noorPage: 1,
    noorQuery: '',
    noorItems: [],
    noorLoading: false,
    catLivePage: {},
    discRankMode: 'all_time',
    discLenFilter: 'all',
    discMobileMode: 'shelves',
    discComicPlat: 'all',
    bookShelfMap: loadJson('wq_book_shelf_v1', {}),
    shelfBooksMeta: loadJson('wq_shelf_books_meta_v1', {}),
    favGenreIds: loadJson('wq_fav_genres_v1', ['arabic_lit', 'mystery', 'psychology', 'self_help', 'history', 'science']),
    libFilter: 'all',
    libSort: localStorage.getItem('wq_lib_sort') || 'smart',
    libViewMode: localStorage.getItem('wq_lib_view') === 'detailed' ? 'detailed' : 'compact',
    libFolders: loadJson('wq_lib_folders', []),
    libOpenFolderId: '',
    libQuery: '',
    libSelectedVer: {},
    hiddenWebUris: new Set(loadJson('wq_hidden_web', [])),
    seenDoneIds: new Set(),
    seenErrIds: new Set(),
    currentModalBook: null,
    currentModalLinks: [],
    modalGen: 0,
    currentAuthor: '',
    liveCache: initialLiveCache(),
    catFetching: {},
    tasteRotation: (() => {
      try {
        const next = ((parseInt(localStorage.getItem('wq_rot_seq') || '0', 10) || 0) % 99999) + 1;
        localStorage.setItem('wq_rot_seq', String(next));
        return next;
      } catch (_) {
        return 1;
      }
    })(),
    homeCatLimit: (typeof window !== 'undefined' && window.KTB && window.KTB.isAndroid && window.KTB.isAndroid()) ? 24 : 36,
    discLimit: 60,
    recTimeMode: localStorage.getItem('wq_time_mode') || 'auto',
    heroFocusMode: localStorage.getItem('wq_hero_focus_mode') || (localStorage.getItem('wq_show_continue_hero') === '0' ? 'discovery' : 'continue_only'),
    showContinueHero: (localStorage.getItem('wq_hero_focus_mode') || (localStorage.getItem('wq_show_continue_hero') === '0' ? 'discovery' : 'continue_next')) !== 'discovery',
    autoOpenLastBook: localStorage.getItem('wq_auto_open_last') === '1',
    homeMixFilter: 'all',
    homeMoodFilter: 'all',
    habitConfigOpen: false,
    reviewSort: 'positive',
    discSubCat: '',
    readerTelemetry: {},
    _lastHomeAlloc: null,
    _detailDwellTimer: null,
    abMode: 'all',
    abLang: 'all',
    abCat: 'ar',
    abLimit: 48,
    abLatestBooks: [],
    abQuery: '',
    abSearchResults: [],
    abSearching: false,
    abCurrentBook: loadJson('wq_ab_current', null),
    abTracksCache: {},
    abChapterPlanMap: {},
    abAudioState: null,
    pickedAudioBooks: loadJson('wq_picked_audio_v1', []),
    abProgressMap: loadJson('wq_ab_progress_v1', {}),
  };
  window.__midadPrefFormat = state.prefFormat;

  function canonicalSourceKey(src, url) {
    const s = String(src || '').toLowerCase().trim();
    const u = String(url || '').toLowerCase().trim();
    if (s && s !== 'مداد' && s !== 'تحميلات مداد') {
      if (s.includes('نور') || s.includes('noor')) return 'noorbook';
      if (s.includes('كتبي') || s.includes('كتوباتي') || s.includes('kotobati')) return 'kotobati';
      if (s.includes('هنداوي') || s.includes('hindawi')) return 'hindawi';
      if (s.includes('آنا') || s.includes('انا') || s.includes('anna')) return 'annas';
      if (s.includes('فولة') || s.includes('فوله') || s.includes('foulabook')) return 'foulabook';
      if (s.includes('8 غرب') || s.includes('8ghrb')) return '8ghrb';
      if (s.includes('الألوكة') || s.includes('الالوكة') || s.includes('الالوكه') || s.includes('alukah')) return 'alukah';
      if (s.includes('المكتبة العامة') || s.includes('maktaba-amma')) return 'maktaba_amma';
      if (s.includes('الأرشيف') || s.includes('الارشيف') || s.includes('archive')) return 'archive';
      if (s.includes('الوقفية') || s.includes('الوقفيه') || s.includes('waqfeya')) return 'waqfeya';
      if (s.includes('ويكي مصدر') || s.includes('wikisource')) return 'wikisource';
      if (s.includes('مجلة العرب') || s.includes('alarabimag')) return 'alarabimag';
      if (s.includes('حسوب') || s.includes('hsoub')) return 'hsoub';
      if (s.includes('جوته') || s.includes('goethe')) return 'goethe';
      if (s.includes('قطر') || s.includes('qnl')) return 'qnl';
      if (s.includes('oceanofpdf')) return 'oceanofpdf';
      if (s.includes('welib')) return 'welib';
      if (s.includes('libgen') || s.includes('library genesis')) return 'libgen';
      if (s.includes('gutenberg') || s.includes('gutendex')) return 'gutenberg';
      if (s.includes('standard ebooks') || s.includes('standardebooks')) return 'standardebooks';
      if (s.includes('pdf room') || s.includes('pdfroom')) return 'pdfroom';
      if (s.includes('manybooks')) return 'manybooks';
      if (s.includes('forcoder')) return 'forcoder';
      if (s.includes('kupdf')) return 'kupdf';
      if (s.includes('z-lib') || s.includes('zlib')) return 'zlib';
      if (s.includes('liber3')) return 'liber3';
      if (s.includes('scribd')) return 'scribd';
      if (s.includes('تيليجرام') || s.includes('تلجرام') || s.includes('telegram')) return 'telegram';
      if (s.includes('كتبيبديا') || s.includes('ketabpedia')) return 'ketabpedia';
    }
    if (u.includes('noor-book.com')) return 'noorbook';
    if (u.includes('kotobati.com')) return 'kotobati';
    if (u.includes('hindawi.org')) return 'hindawi';
    if (u.includes('annas-archive')) return 'annas';
    if (u.includes('foulabook.com')) return 'foulabook';
    if (u.includes('8ghrb.com') || u.includes('book-shadow.com')) return '8ghrb';
    if (u.includes('alukah.net')) return 'alukah';
    if (u.includes('maktaba-amma.com')) return 'maktaba_amma';
    if (u.includes('archive.org/')) return 'archive';
    if (u.includes('waqfeya')) return 'waqfeya';
    if (u.includes('wikisource.org')) return 'wikisource';
    if (u.includes('alarabimag.com')) return 'alarabimag';
    if (u.includes('hsoub.com')) return 'hsoub';
    if (u.includes('goethe.de')) return 'goethe';
    if (u.includes('qnl.qa') || u.includes('hbku.edu.qa')) return 'qnl';
    if (u.includes('oceanofpdf.com')) return 'oceanofpdf';
    if (u.includes('welib.')) return 'welib';
    if (u.includes('get.php?md5=')) return 'libgen';
    if (u.includes('gutenberg.org')) return 'gutenberg';
    if (u.includes('standardebooks.org')) return 'standardebooks';
    if (u.includes('openpdfs.org')) return 'pdfroom';
    if (u.includes('manybooks.net')) return 'manybooks';
    if (u.includes('forcoder.') || u.includes('coderprog.com')) return 'forcoder';
    if (u.includes('kupdf.net')) return 'kupdf';
    if (u.includes('scribd.com')) return 'scribd';
    if (u.includes('t.me/')) return 'telegram';
    if (u.includes('ketabpedia.com')) return 'ketabpedia';
    return '';
  }

  function findOwnedCopyFromSameSource(book, srcName, linkUrl) {
    if (!book) return null;
    const matches = findDownloadedMatches(book).filter(v => v && !v.isCloudOnly);
    if (!matches.length) return null;
    const reqKey = canonicalSourceKey(srcName, linkUrl);
    if (reqKey) {
      for (const v of matches) {
        const vUrl = (v.uri && state.uriSources['u:' + v.uri])
          || (v.downloadId && state.uriSources['u:' + v.downloadId])
          || (v.fileName && state.uriSources['u:' + v.fileName])
          || v.uri || '';
        const vKey = canonicalSourceKey(v.sourceName || '', vUrl);
        if (vKey && vKey === reqKey) return v;
      }
      return null;
    }
    const reqUrl = String(linkUrl || '').trim();
    if (/^https?:\/\//i.test(reqUrl)) {
      for (const v of matches) {
        const vUrl = (v.uri && state.uriSources['u:' + v.uri])
          || (v.downloadId && state.uriSources['u:' + v.downloadId])
          || (v.fileName && state.uriSources['u:' + v.fileName])
          || v.uri || '';
        if (vUrl && reqUrl === String(vUrl).trim()) return v;
      }
    }
    return null;
  }

  function recordCopySource(uriOrFile, title, sourceName, sourceUrl) {
    const src = String(sourceName || '').trim();
    const sUrl = String(sourceUrl || '').trim();
    let dirty = false;
    if (uriOrFile) {
      const k = String(uriOrFile).trim();
      if (k && src && state.uriSources[k] !== src) { state.uriSources[k] = src; dirty = true; }
      if (k && sUrl && /^https?:\/\//i.test(sUrl) && state.uriSources['u:' + k] !== sUrl) {
        state.uriSources['u:' + k] = sUrl;
        dirty = true;
      }
    }
    if (title && src) {
      const nt = typeof normBookText === 'function' ? normBookText(title) : String(title).toLowerCase().trim();
      if (nt && !state.uriSources['t:' + nt]) { state.uriSources['t:' + nt] = src; dirty = true; }
    }
    if (dirty) saveJson('wq_uri_sources', state.uriSources);
  }

  function resolveVersionSourceName(uri, fileName, title, explicitSource, sourceKind, folder) {
    if (explicitSource && String(explicitSource).trim() && String(explicitSource).trim() !== 'مداد') {
      return String(explicitSource).trim();
    }
    if (uri && state.uriSources[uri]) return state.uriSources[uri];
    if (fileName && state.uriSources[fileName]) return state.uriSources[fileName];
    if (String(uri || '').startsWith('scribd://')) return 'Scribd';
    if (String(uri || '').startsWith('webreader://')) return explicitSource || 'قراءة سحابية';
    const nt = typeof normBookText === 'function' ? normBookText(title || fileName || '') : '';
    if (nt && state.uriSources['t:' + nt]) return state.uriSources['t:' + nt];
    if (explicitSource && String(explicitSource).trim()) return String(explicitSource).trim();
    if (sourceKind === 'midad') return 'تحميلات مداد';
    return folder || 'ذاكرة الجهاز';
  }

  function recordReadingActivity(uri, title, label) {
    const now = Date.now();
    const rec = { lastReadAt: now, label: label || 'قيد القراءة • فُتح مؤخراً' };
    if (uri) state.readProgressMap[String(uri)] = rec;
    if (title && typeof normBookText === 'function') {
      const nt = normBookText(title);
      if (nt) state.readProgressMap['t:' + nt] = rec;
    }
    invalidateOwnedCache();
    saveJson('wq_read_progress', state.readProgressMap);
  }

  function openBookCopyInReader(uri, fileName, title, bookObj) {
    if (!uri) return;
    const uStr = String(uri);
    const resolvedTitle = title || (bookObj && bookObj.title) || fileName || '';
    try {
      const preEv = (HABIT && typeof HABIT.evaluateState === 'function') ? HABIT.evaluateState() : null;
      state._preReadSnapshot = {
        day: (HABIT && HABIT.dateKey) ? HABIT.dateKey() : '',
        pagesBefore: preEv ? Number(preEv.pagesToday || 0) : 0,
        goal: preEv ? Number(preEv.dailyGoalPages || 15) : 15,
        wasGoalDone: preEv ? (preEv.pagesToday >= preEv.dailyGoalPages) : false,
        uri: uStr,
        title: resolvedTitle,
        book: bookObj ? registerBook(bookObj) : null,
      };
    } catch (_) {}
    if (HABIT && typeof HABIT.setCurrentBookContext === 'function') {
      HABIT.setCurrentBookContext({
        title: resolvedTitle,
        page: 0,
        totalPages: (bookObj && Number(bookObj.pages)) || 1,
        uri: uStr,
        fileName: fileName || (bookObj && bookObj.fileName) || '',
      });
    }
    const isScUri = uStr.startsWith('scribd://');
    const isCsUri = uStr.startsWith('comicstream://');
    const isWtUri = uStr.startsWith('webtoon://');
    const isWrUri = uStr.startsWith('webreader://') || isCsUri || (isWtUri && !KTB.isAndroid());
    recordReadingActivity(uri, title || fileName, isScUri ? 'قيد القراءة • Scribd' : (isWrUri ? 'قيد القراءة • أونلاين داخل مداد' : 'قيد القراءة • فُتح مؤخراً'));
    if (bookObj && REC && typeof REC.recordSequentialView === 'function') {
      REC.recordSequentialView(bookObj);
      state._lastHomeAlloc = null;
    }
    if (isScUri) {
      const docId = uStr.slice(9).replace(/[^\d]/g, '');
      const bk = bookObj || state.cloudLibrary.find(c => String(c.uri) === uStr) || {
        id: 'scribd_' + docId,
        title: title || fileName || 'Scribd Document',
        source: 'Scribd',
        sourceId: 'scribd',
        format: 'pdf',
        url: 'https://www.scribd.com/document/' + docId,
        extra: { scribdId: docId },
      };
      openScribdInAppReader(bk, uri);
      return;
    }
    if (isWrUri) {
      const rawUrl = isCsUri ? uStr.slice(14) : (isWtUri ? uStr.slice(10) : uStr.slice(12));
      const bk = bookObj || state.cloudLibrary.find(c => String(c.uri) === uStr) || {
        id: 'wr_' + btoa(unescape(encodeURIComponent(rawUrl.slice(-30)))).replace(/[^a-z0-9]/gi, '').slice(0, 12),
        title: title || fileName || 'Comic',
        source: 'قراءة أونلاين',
        format: 'cbz',
        isComic: true,
        url: rawUrl,
      };
      if (isCsUri || bk.isComic || bk.cat === 'comics_manga' || /ysk-comics|comicsgate|arabcomics|arcomixverse|azcomics|webtoons\.com|globalcomix|tapas\.io|mangadex\.org|azoramoon\.com|olympustaff\.com|mangapill\.com/i.test(rawUrl)) {
        openComicInAppReader(bk, { url: rawUrl, episodeResolver: bk.resolverType || '' });
      } else {
        openWebBookInAppReader(bk, rawUrl);
      }
      return;
    }
    if (/\.cbr(?:$|\?)/i.test(String(fileName || uri || ''))) {
      ensureWebReaderLoaded().then((wr) => {
        if (wr && typeof wr.open === 'function') wr.open(uri, fileName || 'comic.cbr', title || fileName || '');
        else KTB.openInternalReader(uri, fileName || 'book.pdf', title || fileName || '');
      });
    } else {
      KTB.openInternalReader(uri, fileName || 'book.pdf', title || fileName || '');
    }
    setTimeout(() => {
      if (state.tab === 'downloads') renderDownloads();
      else _downloadsDirty = true;
      refreshOwnedCardBadges();
    }, 350);
  }

  let _webReaderLoadPromise = null;
  function ensureWebReaderLoaded() {
    if (window.MidadWebReader && typeof window.MidadWebReader.open === 'function') {
      return Promise.resolve(window.MidadWebReader);
    }
    if (_webReaderLoadPromise) return _webReaderLoadPromise;
    _webReaderLoadPromise = new Promise((resolve) => {
      try {
        if (!document.querySelector('link[href*="web_reader.css"]')) {
          const ln = document.createElement('link');
          ln.rel = 'stylesheet';
          ln.href = 'web_reader.css?v=38';
          document.head.appendChild(ln);
        }
        const sc = document.createElement('script');
        sc.src = 'web_reader.js?v=38';
        sc.onload = () => resolve(window.MidadWebReader || null);
        sc.onerror = () => { _webReaderLoadPromise = null; resolve(null); };
        document.body.appendChild(sc);
      } catch (_) {
        _webReaderLoadPromise = null;
        resolve(null);
      }
    });
    return _webReaderLoadPromise;
  }

  function isComicsVisible() {
    return false;
  }

  function getVisibleCategories(includeAll) {
    const showC = isComicsVisible();
    return (CATS.CATEGORIES || []).filter(c => {
      if (!includeAll && c.id === 'all') return false;
      if (!showC && c.id === 'comics_manga') return false;
      return true;
    });
  }

  function syncComicsSearchScopeVisibility() {
    const chip = document.querySelector('#searchScopeChips [data-scope="comics"], [data-scope="comics"]');
    if (chip) chip.classList.toggle('hidden', !isComicsVisible());
    if (!isComicsVisible() && state.searchScope === 'comics') {
      state.searchScope = 'all';
    }
  }

  function matchesPrefLang(b) {
    if (!b) return false;
    if (!isComicsVisible() && (b.isComic || b.cat === 'comics_manga')) return false;
    if (state.prefLang === 'ar') return b.lang === 'ar';
    if (state.prefLang === 'en') return b.lang !== 'ar';
    return true;
  }

  function getBookPagesNum(b) {
    if (!b) return 260;
    const raw = Number(String(b.pages || '').replace(/[^\d]/g, '')) || 0;
    if (raw > 0) return raw;
    if (REC && REC.enrichBook) return Number(REC.enrichBook(b).pages) || 260;
    return 260;
  }

  function interleaveByLengthMix(arr) {
    if (!Array.isArray(arr) || !arr.length) return arr || [];
    const pl = state.prefLength;
    if (pl !== 'short' && pl !== 'long') return arr;
    const isMatch = (b) => {
      const pg = getBookPagesNum(b);
      return pl === 'short' ? (pg < 250) : (pg >= 250);
    };
    const primary = [];
    const secondary = [];
    for (const x of arr) {
      if (isMatch(x)) primary.push(x);
      else secondary.push(x);
    }
    if (!primary.length || !secondary.length) return arr;
    const mixed = [];
    let pi = 0, si = 0;
    while (pi < primary.length || si < secondary.length) {
      for (let k = 0; k < 4 && pi < primary.length; k++) mixed.push(primary[pi++]);
      if (si < secondary.length) mixed.push(secondary[si++]);
      if (pi >= primary.length && si < secondary.length) {
        while (si < secondary.length) mixed.push(secondary[si++]);
      }
      if (si >= secondary.length && pi < primary.length) {
        while (pi < primary.length) mixed.push(primary[pi++]);
      }
    }
    return mixed;
  }

  function scorePrefLength(b) {
    if (!b || state.prefLength === 'all') return 0;
    const pages = getBookPagesNum(b);
    if (state.prefLength === 'short') return pages < 250 ? 22 : -14;
    if (state.prefLength === 'long') return pages >= 250 ? 18 : -12;
    return 0;
  }

  function esc(s) {
    if (window.MidadUtils && window.MidadUtils.esc) return window.MidadUtils.esc(s);
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function coverColors(seed, cat, isAr) {
    if (isAr) {
      const catPalettes = {
        arabic_novels: [['#0e4f44', '#07221f'], ['#5b1b2b', '#260a12'], ['#14453d', '#091f23']],
        mystery_classics: [['#19284c', '#0b1024'], ['#2c2246', '#110d20']],
        psychology_habits: [['#0d474f', '#072028'], ['#1d3b5a', '#0c1b2e']],
        medicine_neuro: [['#0f5257', '#07262c'], ['#164458', '#0a1f2d']],
        marketing_strategy: [['#3c3318', '#1c1608'], ['#1c3e35', '#0c1f1a']],
        history_thought: [['#4d2c1b', '#24120a'], ['#352a1b', '#17110b']],
        languages_skills: [['#1e4234', '#0c1e17'], ['#23395b', '#0d1829']],
        tech_ai: [['#17324d', '#091626'], ['#1b434b', '#0b2025']],
        comics_manga: [['#4f1d34', '#1e0b16'], ['#1f3359', '#0c162b']],
        islamic_heritage: [['#0e4a38', '#051f18'], ['#3a3216', '#171408']],
        scifi_fantasy: [['#1d2452', '#0a0d24'], ['#341c4a', '#14091f']],
        science_cosmos: [['#0f3554', '#061526'], ['#163b4d', '#081822']],
        philosophy_wisdom: [['#3c2b21', '#1a120d'], ['#2c3047', '#11131e']],
        poetry_arts: [['#4d1f36', '#210b17'], ['#38284a', '#160f21']],
        novels_horror_thriller: [['#3d0c11', '#140407'], ['#281022', '#0d040b']],
        novels_social_drama: [['#542336', '#1e0b13'], ['#1a473f', '#071b18']],
        novels_historical: [['#4d3116', '#1e1207'], ['#2d3c4e', '#101720']],
        sociology_society: [['#233c4d', '#0c161e'], ['#3b2e4a', '#140e1c']],
        law_economics: [['#1e3a32', '#0a1612'], ['#36301a', '#141208']],
        education_pedagogy: [['#194740', '#071c19'], ['#2a3b5c', '#0f1626']],
        biography_memoirs: [['#472b1f', '#1c100a'], ['#2e3d34', '#101713']],
        misc_books: [['#223b47', '#0b161c'], ['#3d2d3b', '#171016']],
      };
      const choices = catPalettes[cat] || [['#0e4f44', '#082124'], ['#4a251d', '#1e0e0b'], ['#192a4c', '#0c1428']];
      let h = 0;
      const str = String(seed || 'book');
      for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
      return choices[Math.abs(h) % choices.length];
    }
    let h = 0;
    const str = String(seed || 'book');
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    const hue = Math.abs(h) % 360;
    return ['hsl(' + hue + ',44%,25%)', 'hsl(' + ((hue + 40) % 360) + ',34%,14%)'];
  }

  const COVER_CACHE_KEY = 'wq_cover_cache';
  let COVER_CACHE = readPersistObj(COVER_CACHE_KEY, 'cover_cache_v1', {});
  if (!COVER_CACHE || typeof COVER_CACHE !== 'object') COVER_CACHE = {};
  const LOCAL_PDF_COV_KEY = 'wq_local_cov_v1';
  let LOCAL_PDF_COVERS = {};
  try { LOCAL_PDF_COVERS = JSON.parse(localStorage.getItem(LOCAL_PDF_COV_KEY) || '{}') || {}; } catch (e) { LOCAL_PDF_COVERS = {}; }
  const DL_META_KEY = 'wq_dl_book_meta';
  let DL_META = {};
  try { DL_META = JSON.parse(localStorage.getItem(DL_META_KEY) || '{}') || {}; } catch (e) { DL_META = {}; }
  const COVER_MISS_KEY = 'wq_cover_miss_v1';
  let COVER_MISS;
  try {
    const arr = JSON.parse(localStorage.getItem(COVER_MISS_KEY) || '[]');
    COVER_MISS = new Set(Array.isArray(arr) ? arr : []);
  } catch (e) { COVER_MISS = new Set(); }
  try {
    if (localStorage.getItem('wq_cov_upgrade_v3') !== '1') {
      COVER_MISS.clear();
      localStorage.removeItem(COVER_MISS_KEY);
      for (const k of Object.keys(COVER_CACHE)) {
        const u = String(COVER_CACHE[k] || '');
        if (/telesco\.pe|nophoto|openlibrary\.org\/b\/isbn\/|-[SM]\.jpg/i.test(u)) {
          delete COVER_CACHE[k];
        } else if (/mzstatic\.com/i.test(u)) {
          COVER_CACHE[k] = u.replace(/\/\d+x\d+bb\./i, '/600x600bb.');
        } else if (/gr-assets\.com|goodreads\.com/i.test(u)) {
          COVER_CACHE[k] = u.replace(/\._S[XY]\d+_/i, '');
        }
      }
      localStorage.setItem(COVER_CACHE_KEY, JSON.stringify(COVER_CACHE));
      localStorage.setItem('wq_cov_upgrade_v3', '1');
    }
    if (localStorage.getItem('wq_cov_upgrade_v4') !== '1') {
      COVER_MISS.clear();
      localStorage.removeItem(COVER_MISS_KEY);
      for (const k of Object.keys(COVER_CACHE)) {
        const u = String(COVER_CACHE[k] || '');
        if (!u || /^data:image\//i.test(u) || /archive\.org\/services\/img\//i.test(u) || /archive\.org\/download\/[^/]+\/.*(?:thumb|_itemimage)/i.test(u)) {
          delete COVER_CACHE[k];
        }
      }
      writePersistObj(COVER_CACHE_KEY, 'cover_cache_v1', COVER_CACHE);
      let dlDirty = false;
      for (const k of Object.keys(DL_META)) {
        const m = DL_META[k];
        const u = m && String(m.cover || '');
        if (u && (/^data:image\//i.test(u) || /archive\.org\/services\/img\//i.test(u) || /archive\.org\/download\/[^/]+\/.*(?:thumb|_itemimage)/i.test(u))) {
          m.cover = '';
          dlDirty = true;
        }
      }
      if (dlDirty) saveJson(DL_META_KEY, DL_META);
      localStorage.setItem('wq_cov_upgrade_v4', '1');
    }
  } catch (e) {}
  function saveCoverMiss(k) {
    if (!k) return;
    COVER_MISS.add(k);
    if (COVER_MISS.size > 260) {
      const keep = Array.from(COVER_MISS).slice(-200);
      COVER_MISS = new Set(keep);
    }
    try { localStorage.setItem(COVER_MISS_KEY, JSON.stringify(Array.from(COVER_MISS))); } catch (e) {}
  }
  function saveLocalPdfCovCache() {
    try {
      const entries = Object.entries(LOCAL_PDF_COVERS).filter(([, v]) => v && String(v).length < 130000);
      const trimmed = Object.fromEntries(entries.slice(-36));
      localStorage.setItem(LOCAL_PDF_COV_KEY, JSON.stringify(trimmed));
    } catch (e) {}
  }
  const CUSTOM_TITLES_KEY = 'wq_custom_titles_v1';
  let CUSTOM_TITLES = {};
  try { CUSTOM_TITLES = JSON.parse(localStorage.getItem(CUSTOM_TITLES_KEY) || '{}') || {}; } catch (e) { CUSTOM_TITLES = {}; }
  function getCustomBookTitle(uri, fileName, groupKey) {
    if (uri && CUSTOM_TITLES['u:' + uri]) return CUSTOM_TITLES['u:' + uri];
    if (groupKey && CUSTOM_TITLES['g:' + groupKey]) return CUSTOM_TITLES['g:' + groupKey];
    if (fileName && CUSTOM_TITLES['f:' + String(fileName).toLowerCase()]) return CUSTOM_TITLES['f:' + String(fileName).toLowerCase()];
    return '';
  }
  function setCustomBookTitle(g, newTitle) {
    const clean = String(newTitle || '').trim();
    if (!g) return;
    const setOrDel = (k) => {
      if (!k) return;
      if (clean) CUSTOM_TITLES[k] = clean;
      else delete CUSTOM_TITLES[k];
    };
    if (g.key) setOrDel('g:' + g.key);
    for (const v of (g.versions || [])) {
      if (v && v.uri) setOrDel('u:' + v.uri);
      if (v && v.fileName) setOrDel('f:' + String(v.fileName).toLowerCase());
    }
    try { localStorage.setItem(CUSTOM_TITLES_KEY, JSON.stringify(CUSTOM_TITLES)); } catch (e) {}
  }

  function saveDlBookMeta(book, uriOrId) {
    if (!book) return;
    const cov = safeBookCoverUrl(book);
    const auth = (S && S.cleanAuthorName) ? S.cleanAuthorName(book.author || '') : (book.author || '');
    const cleanAuth = (auth && auth !== 'مؤلف غير محدد') ? auth : '';
    if (!cov && !cleanAuth && !book.cat) return;
    const entry = { cover: cov || '', author: cleanAuth || '', cat: book.cat || '' };
    let dirty = false;
    const setK = (k) => {
      if (!k) return;
      const cur = DL_META[k] || {};
      const next = {
        cover: entry.cover || cur.cover || '',
        author: entry.author || cur.author || '',
        cat: entry.cat || cur.cat || '',
      };
      if (next.cover !== cur.cover || next.author !== cur.author || next.cat !== cur.cat) {
        DL_META[k] = next;
        dirty = true;
      }
    };
    if (uriOrId) setK(String(uriOrId));
    if (book.id) setK(String(book.id));
    if (book.localUri) setK(String(book.localUri));
    if (book.title) {
      const nt = (typeof normBookText === 'function') ? normBookText(book.title) : String(book.title).toLowerCase().trim();
      if (nt) setK('t:' + nt);
    }
    if (dirty) {
      const ks = Object.keys(DL_META);
      if (ks.length > 300) {
        const trim = {};
        for (const k of ks.slice(-240)) trim[k] = DL_META[k];
        DL_META = trim;
      }
      saveJson(DL_META_KEY, DL_META);
    }
  }

  function lookupDlBookMeta(uriOrId, fileName, title) {
    if (uriOrId && DL_META[uriOrId]) return DL_META[uriOrId];
    if (fileName && DL_META[fileName]) return DL_META[fileName];
    const nt = (typeof normBookText === 'function') ? normBookText(title || fileName || '') : '';
    if (nt && DL_META['t:' + nt]) return DL_META['t:' + nt];
    return null;
  }

  let _covSaveTimer = null;
  function coverTitleKey(book) {
    if (!book || !book.title) return '';
    const nt = (typeof normBookText === 'function')
      ? normBookText(book.title)
      : String(book.title).toLowerCase().replace(/\s+/g, ' ').trim();
    return nt && nt.length >= 2 ? ('nt:' + nt) : '';
  }
  function setBookCoverCache(book, url) {
    if (!book || !url) return;
    if (book.id) COVER_CACHE[book.id] = url;
    const tk = coverTitleKey(book);
    if (tk) COVER_CACHE[tk] = url;
    saveCoverCache();
  }
  function saveCoverCache() {
    if (_covSaveTimer) return;
    _covSaveTimer = setTimeout(() => {
      _covSaveTimer = null;
      try {
        const keys = Object.keys(COVER_CACHE);
        if (keys.length > 2200) {
          const trimmed = {};
          for (const k of keys.slice(-1800)) trimmed[k] = COVER_CACHE[k];
          COVER_CACHE = trimmed;
        }
        writePersistObj(COVER_CACHE_KEY, 'cover_cache_v1', COVER_CACHE);
      } catch (e) {}
    }, 600);
  }

  function isLowPriorityScanCover(cov) {
    const s = String(cov || '').trim();
    if (!s) return true;
    return /^data:image\//i.test(s)
      || /archive\.org\/services\/img\//i.test(s)
      || /archive\.org\/download\/[^/]+\/.*(?:thumb|_itemimage)/i.test(s);
  }

  function hasOfficialCoverUrl(b) {
    const u = safeBookCoverUrl(b);
    return Boolean(u && !isLowPriorityScanCover(u));
  }

  function isSafeCoverForBook(b, cov) {
    if (!cov || /nophoto|no_cover|placeholder/i.test(cov)) return false;
    if (/^data:image\/(jpeg|png|webp);base64,/i.test(cov)) return true;
    if (/^\/api\/download\?inline=1&/i.test(cov)) return true;
    // Block generic OpenLibrary ISBN fallbacks on Arabic books, while allowing verified Arabic editions (/b/id/)
    if (b && b.lang === 'ar' && /covers\.openlibrary\.org\/b\/isbn\//i.test(cov)) return false;
    return /^https?:\/\//i.test(cov);
  }

  function upgradeKnownCoverUrl(cov) {
    const s = String(cov || '').trim();
    if (!s) return '';
    let out = (S && typeof S.normalizeCoverUrl === 'function')
      ? S.normalizeCoverUrl(s)
      : s
        .replace(/\/\d+x\d+bb\./i, '/600x600bb.')
        .replace(/(\/books\/\d+i\/\d+)\._S[XY]\d+_/i, '$1');
    if (S && typeof S.proxyWebImageIfNeeded === 'function') out = S.proxyWebImageIfNeeded(out);
    return out;
  }

  function safeBookCoverUrl(b) {
    if (!b) return '';
    const direct = b.cover ? upgradeKnownCoverUrl(b.cover) : '';
    if (isSafeCoverForBook(b, direct) && !isLowPriorityScanCover(direct)) {
      if (direct !== b.cover) b.cover = direct;
      return direct;
    }
    const rawCached = (b.id && COVER_CACHE[b.id]) || (() => {
      const tk = coverTitleKey(b);
      return tk ? COVER_CACHE[tk] : '';
    })();
    const cached = rawCached ? upgradeKnownCoverUrl(rawCached) : '';
    if (isSafeCoverForBook(b, cached) && !isLowPriorityScanCover(cached)) {
      b.cover = cached;
      return cached;
    }
    if (isSafeCoverForBook(b, direct)) {
      if (direct !== b.cover) b.cover = direct;
      return direct;
    }
    if (b.id && LOCAL_PDF_COVERS[b.id]) return LOCAL_PDF_COVERS[b.id];
    return '';
  }

  const brokenCovRetried = new Set();

  window.__midadImgErr = function (img) {
    if (!img) return;
    const isDetail = img.id === 'detailCovImg';
    const card = !isDetail ? img.closest('.bcard') : null;
    const bookId = isDetail
      ? (state.currentModalBook && state.currentModalBook.id)
      : (card && card.dataset && card.dataset.bookId);
    const parent = img.parentElement;
    if (parent) parent.classList.remove('has-cover-img');
    img.remove();
    const book = bookId ? (BOOK_MAP.get(bookId) || (isDetail ? state.currentModalBook : null)) : null;
    if (!book || brokenCovRetried.has(book.id)) return;
    if (!isDetail && (state.tab === 'downloads' || COVER_MISS.has(book.id))) return;
    brokenCovRetried.add(book.id);
    book.cover = '';
    if (COVER_CACHE[book.id]) {
      delete COVER_CACHE[book.id];
      saveCoverCache();
    }
    if (isDetail) COVER_MISS.delete(book.id);
    if (S && typeof S.resolveBookCover === 'function') {
      S.resolveBookCover(book, { force: isDetail, priority: isDetail ? 'high' : 'low' }).then(url => {
        if (!isSafeCoverForBook(book, url)) {
          if (!isDetail) rememberCoverMiss(book.id);
          return;
        }
        book.cover = url;
        setBookCoverCache(book, url);
        applyCoverToCardDom(book.id, url);
        if (isDetail && state.currentModalBook && state.currentModalBook.id === book.id && $('detailCovFallback')) {
          let dImg = $('detailCovImg');
          if (!dImg) {
            dImg = document.createElement('img');
            dImg.id = 'detailCovImg';
            dImg.alt = '';
            dImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s';
            dImg.onload = function () { window.__midadImgLoad(this); };
            dImg.onerror = function () { this.remove(); };
            $('detailCovFallback').appendChild(dImg);
          }
          dImg.src = url;
        }
      }).catch(() => {});
    }
  };

  window.__midadImgLoad = function (img) {
    if (!img || img.naturalWidth < 60 || img.naturalHeight < 60) {
      window.__midadImgErr(img);
      return;
    }
    // Reject Internet Archive's generic temple notfound placeholder images (320x220 / 160x110)
    if (/archive\.org/i.test(img.src || '')
        && ((img.naturalWidth === 320 && img.naturalHeight === 220)
            || (img.naturalWidth === 160 && img.naturalHeight === 110))) {
      window.__midadImgErr(img);
      return;
    }
    const ratio = img.naturalHeight > 0 ? (img.naturalWidth / img.naturalHeight) : 0.75;
    img.classList.toggle('cov-full', ratio > 0.45 && ratio <= 1.15);
    img.style.opacity = '1';
    if (img.parentElement) img.parentElement.classList.add('has-cover-img');
  };

  const CAT_SEAL_MAP = {
    mystery_classics: 'غموض وكلاسيك',
    psychology_habits: 'علم النفس',
    medicine_neuro: 'الطب والأعصاب',
    marketing_strategy: 'تسويق ومال',
    arabic_novels: 'أدب ورواية',
    languages_skills: 'لغات ومهارات',
    history_thought: 'تاريخ وفكر',
    tech_ai: 'تقنية وذكاء',
  };

  function coverInnerHtml(b) {
    const isAr = b && (b.lang === 'ar' || /[\u0600-\u06FF]/.test(b.title || ''));
    if (!isAr) {
      return '<strong>' + esc(b.title) + '</strong><span>' + esc(b.author) + '</span>';
    }
    const arTitle = String(b.title || '').split('—')[0].trim() || b.title;
    const cleanAuth = S.cleanAuthorName(b.author || '');
    const seal = CAT_SEAL_MAP[b.cat] || 'مداد العربية';
    return '<div class="ar-cov-top">' + SVG.arabesque + '<span class="ar-cov-seal">' + esc(seal) + '</span></div>'
      + '<strong class="ar-cov-title">' + esc(arTitle) + '</strong>'
      + '<div class="ar-cov-foot"><span class="ar-cov-rule"></span><span class="ar-cov-author">' + esc(cleanAuth) + '</span></div>';
  }

  function registerBook(b) {
    if (!b) return null;
    const prev = b.id ? BOOK_MAP.get(b.id) : null;
    const nb = S.normBook(b);
    if (b.desc && !nb.summary) nb.summary = b.desc;
    if (Array.isArray(b.tags)) nb.tags = b.tags;
    if (b.cat) nb.cat = b.cat;
    if (b.query) nb.query = b.query;
    const lu = b.localUri || (prev && prev.localUri);
    if (lu) nb.localUri = lu;
    const fn = b.fileName || (prev && prev.fileName);
    if (fn) nb.fileName = fn;
    const mv = Array.isArray(b._mergedVariants) ? b._mergedVariants : (prev && Array.isArray(prev._mergedVariants) ? prev._mergedVariants : null);
    if (mv) nb._mergedVariants = mv;
    const vc = Number(b._variantCount || (prev && prev._variantCount) || 0);
    if (vc > 1) nb._variantCount = vc;
    const sn = Array.isArray(b._sourceNames) ? b._sourceNames : (prev && Array.isArray(prev._sourceNames) ? prev._sourceNames : null);
    if (sn) nb._sourceNames = sn;
    if (b._relScore != null) nb._relScore = b._relScore;
    if (b._isAltEdition) nb._isAltEdition = true;
    if (b.subCat) nb.subCat = b.subCat;
    if (Array.isArray(b.microTags)) nb.microTags = b.microTags;
    if (b.tone) nb.tone = b.tone;
    if (b.toneLabel) nb.toneLabel = b.toneLabel;
    if (b.pages) nb.pages = b.pages;
    if (b.avgMinutes) nb.avgMinutes = b.avgMinutes;
    if (b.fame != null) nb.fame = b.fame;
    if (b._recReason) nb._recReason = b._recReason;
    if (b._recSector) nb._recSector = b._recSector;
    if (b._seriesOrderLabel) nb._seriesOrderLabel = b._seriesOrderLabel;
    if (b._bestEditionBadge) nb._bestEditionBadge = b._bestEditionBadge;
    if (b._bestEdition) nb._bestEdition = true;
    if (CATS && typeof CATS.detectBookSeries === 'function') CATS.detectBookSeries(nb);
    if (REC && REC.enrichBook) REC.enrichBook(nb);
    BOOK_MAP.set(nb.id, nb);
    return nb;
  }

  function isLiked(id) {
    return state.liked.some(x => x.id === id);
  }

  function isBookmarked(id) {
    return state.bookmarks.some(x => x.id === id);
  }

  // ------------------------------------------------------------------ Collapsible Sidebar & Theme
  function applySidebar() {
    $('appShell').classList.toggle('rail-hidden', !!state.sidebarHidden);
  }

  function toggleSidebar() {
    state.sidebarHidden = !state.sidebarHidden;
    localStorage.setItem('wq_rail_hidden', state.sidebarHidden ? '1' : '0');
    applySidebar();
    if (KTB.haptic) KTB.haptic('tick');
  }

  function applyVisualPrefs() {
    const root = document.documentElement;
    if (!root) return;
    const validAccents = ['emerald', 'amber', 'sapphire', 'violet'];
    const acc = validAccents.includes(state.prefAccent) ? state.prefAccent : 'emerald';
    state.prefAccent = acc;
    root.dataset.accent = acc;
    root.dataset.motion = state.motionMode === 'reduced' ? 'reduced' : 'premium';
    root.dataset.density = state.gridDensity === 'dense' ? 'dense' : 'normal';
    root.dataset.blur = state.glassBlur === false ? 'off' : 'on';
    if (KTB.setHapticsEnabled) KTB.setHapticsEnabled(state.hapticsEnabled !== false);
  }

  let _themeAnimTimer = null;
  function updateThemeToggleGlyph(t) {
    const btn = $('btnTheme');
    if (!btn) return;
    const svgMap = {
      dark: '<svg class="ic" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
      sepia: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><circle cx="13" cy="9" r="2.2"/></svg>',
      light: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    };
    btn.innerHTML = svgMap[t] || svgMap.dark;
  }

  function playThemeTransitionFx(prevTheme) {
    const btn = $('btnTheme');
    if (btn) {
      btn.classList.remove('theme-spin');
      void btn.offsetWidth;
      btn.classList.add('theme-spin');
    }
    const wave = $('themeTransitionWave');
    if (wave && state.motionMode !== 'reduced') {
      const oldBg = prevTheme === 'light' ? '#f5f7fa' : (prevTheme === 'sepia' ? '#f7f3ea' : '#0d1016');
      wave.style.backgroundColor = oldBg;
      wave.classList.remove('go');
      void wave.offsetWidth;
      wave.classList.add('go');
      clearTimeout(_themeAnimTimer);
      _themeAnimTimer = setTimeout(() => wave.classList.remove('go'), 240);
    }
  }

  function applyTheme(t, animateFlag) {
    const prev = state.theme;
    state.theme = t;
    if (prev && prev !== t && animateFlag !== false) {
      playThemeTransitionFx(prev);
    }
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('wq_theme', t);
    updateThemeToggleGlyph(t);
    if (KTB.setSystemBars) {
      const bgHex = t === 'light' ? '#f4f5f2' : (t === 'sepia' ? '#e7e9e3' : '#111310');
      KTB.setSystemBars(bgHex, t !== 'dark');
    }
  }

  function cycleTheme(ev) {
    const order = ['dark', 'sepia', 'light'];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    applyTheme(next, ev !== false);
    if (KTB.haptic) KTB.haptic('light');
  }

  // ------------------------------------------------------------------ Navigation & Android Back
  let _lastTabRenderedSig = {};
  let _downloadsDirty = false;
  let _lastTelemetrySig = '';
  let _splashDismissed = false;
  let _pendingColdStart = false;

  function dismissLaunchSplash(immediate) {
    if (_splashDismissed) return;
    _splashDismissed = true;
    const fill = $('splashBarFill');
    if (fill) fill.style.width = '100%';
    const sp = $('appSplash');
    const finishAfter = () => {
      if (_pendingColdStart) {
        _pendingColdStart = false;
        openColdStartWizard();
      }
    };
    if (typeof window.Native !== 'undefined' && typeof window.Native.notifyAppReady === 'function') {
      try { if (sp) sp.remove(); } catch (_) {}
      finishAfter();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        try { window.Native.notifyAppReady(); } catch (_) {}
      }));
      return;
    }
    if (!sp) {
      finishAfter();
      return;
    }
    const hideNow = () => {
      sp.classList.add('done');
      finishAfter();
      setTimeout(() => { try { sp.remove(); } catch (_) {} }, 200);
    };
    if (immediate) hideNow();
    else {
      markUiBusy(950);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!sp.isConnected) return;
        sp.classList.add('is-playing');
        setTimeout(() => {
          sp.classList.add('is-exiting');
          setTimeout(hideNow, 110);
        }, 560);
      }));
    }
  }

  const TAB_ORDER = ['home', 'search', 'discover', 'audiobooks', 'saved', 'downloads'];

  function markUiBusy(ms) {
    const until = Date.now() + (Number(ms) || 260);
    if (!window.__midadUiBusyUntil || until > window.__midadUiBusyUntil) {
      window.__midadUiBusyUntil = until;
    }
  }

  function triggerNavSweep() {
    const el = $('midadNavSweep');
    if (!el) return;
    el.classList.remove('is-sweeping');
    void el.offsetWidth;
    el.classList.add('is-sweeping');
  }

  function openModalSmooth(elOrId) {
    markUiBusy(320);
    const m = typeof elOrId === 'string' ? $(elOrId) : elOrId;
    if (!m) return;
    if (m._closeTimer) {
      clearTimeout(m._closeTimer);
      m._closeTimer = null;
    }
    m.classList.remove('is-closing');
    m.classList.remove('hidden');
  }

  function closeModalSmooth(elOrId, immediate) {
    const m = typeof elOrId === 'string' ? $(elOrId) : elOrId;
    if (!m || m.classList.contains('hidden')) return;
    if (m._closeTimer) {
      clearTimeout(m._closeTimer);
      m._closeTimer = null;
    }
    if (immediate) {
      m.classList.remove('is-closing');
      m.classList.add('hidden');
      return;
    }
    markUiBusy(220);
    if (m.classList.contains('is-closing')) return;
    m.classList.add('is-closing');
    m._closeTimer = setTimeout(() => {
      m._closeTimer = null;
      m.classList.remove('is-closing');
      m.classList.add('hidden');
    }, 175);
  }

  function buildCardsSkeletonHtml(count) {
    const n = Math.max(1, Number(count) || 6);
    let out = '<div class="m-skel-grid">';
    for (let i = 0; i < n; i++) {
      out += '<div class="m-skel-book">'
        + '<div class="m-skel m-skel-cov"></div>'
        + '<div class="m-skel m-skel-line"></div>'
        + '<div class="m-skel m-skel-line short"></div>'
        + '</div>';
    }
    return out + '</div>';
  }

  function buildAudioRowsSkeletonHtml(count) {
    const n = Math.max(1, Number(count) || 6);
    let out = '<div class="m-skel-ab-list">';
    for (let i = 0; i < n; i++) {
      out += '<div class="m-skel-ab-row">'
        + '<div class="m-skel m-skel-ab-play"></div>'
        + '<div class="m-skel-ab-lines">'
        + '<div class="m-skel m-skel-line"></div>'
        + '<div class="m-skel m-skel-line short"></div>'
        + '</div>'
        + '<div class="m-skel m-skel-ab-disc"></div>'
        + '</div>';
    }
    return out + '</div>';
  }

  function buildHubSkeletonHtml() {
    let out = '<div class="m-skel-hub">';
    for (let r = 0; r < 2; r++) {
      out += '<div class="m-skel m-skel-title"></div><div class="m-skel-pockets">'
        + '<div class="m-skel m-skel-pocket"></div>'
        + '<div class="m-skel m-skel-pocket"></div>'
        + '<div class="m-skel m-skel-pocket"></div>'
        + '</div>';
    }
    return out + '</div>';
  }

  let _bootUsedHomeSnap = false;
  let _bootSnapSavedAt = 0;
  let _bootStaggerDone = false;
  const _tabScrollTop = { home: 0, discover: 0, search: 0, audiobooks: 0, saved: 0, downloads: 0 };

  function buildHomeSnapSig() {
    return [
      state.prefLang,
      state.prefLength,
      (state.prefCats || []).join(','),
      state.liked.length,
      Object.keys(state.bookShelfMap || {}).length,
    ].join('|');
  }

  function saveHomeSnapshot(alloc) {
    if (!alloc || !Array.isArray(alloc.personal70) || !alloc.personal70.length) return;
    const compact = (arr, cap) => (Array.isArray(arr) ? arr : [])
      .slice(0, cap)
      .map(compactLiveBook)
      .filter(Boolean);
    const savedAt = Date.now();
    _bootSnapSavedAt = savedAt;
    writePersistObj('wq_home_snap_v2', 'home_snap_v2', {
      sig: buildHomeSnapSig(),
      savedAt,
      personal70: compact(alloc.personal70, 28),
      horizon20: compact(alloc.horizon20, 18),
      explore10: compact(alloc.explore10, 14),
    });
  }

  function loadHomeSnapshot() {
    const snap = readPersistObj('wq_home_snap_v2', 'home_snap_v2', null);
    if (!snap || typeof snap !== 'object') return null;
    if (snap.sig !== buildHomeSnapSig()) return null;
    const age = Date.now() - (Number(snap.savedAt) || 0);
    if (age >= 7 * 24 * 3600 * 1000) return null;
    if (!Array.isArray(snap.personal70) || snap.personal70.length < 6) return null;
    const hydrateList = (arr) => (Array.isArray(arr) ? arr : [])
      .map((raw) => {
        if (!raw || !raw.title) return null;
        const reg = registerBook(raw);
        if (reg) {
          if (raw._recReason) reg._recReason = raw._recReason;
          if (raw._recSector) reg._recSector = raw._recSector;
          if (raw._simBadge) reg._simBadge = raw._simBadge;
        }
        return reg;
      })
      .filter(Boolean);
    const personal70 = hydrateList(snap.personal70);
    if (personal70.length < 6) return null;
    return {
      personal70,
      horizon20: hydrateList(snap.horizon20),
      explore10: hydrateList(snap.explore10),
      savedAt: Number(snap.savedAt) || Date.now(),
    };
  }

  function prewarmSavedBook(book) {
    if (!book || !book.title) return;
    try {
      const cu = safeBookCoverUrl(book);
      if (cu) {
        const im = new Image();
        im.decoding = 'async';
        im.src = cu;
      }
    } catch (_) { }
    setTimeout(() => {
      try {
        if (S && typeof S.resolveBookDownloads === 'function' && !findDownloadedMatches(book).length) {
          S.resolveBookDownloads(book).catch(() => {});
        }
      } catch (_) { }
    }, 350);
  }

  function cancelBgWebSearch() {
    state._bgWebSearchSeq = 0;
    if (state._bgWebSearchOwnedSolve) {
      state._bgWebSearchOwnedSolve = false;
      if (KTB && typeof KTB.cancelSolve === 'function') {
        try { KTB.cancelSolve(); } catch (_) {}
      }
    }
  }

  let _cachedNavBtns = null;
  let _cachedTabEls = null;
  let _topBarAnchorY = 0;
  let _topBarScrollDir = 0;
  let _topBarLastScrollY = 0;

  function resetTopBarScrollAnchor(y) {
    const v = Math.max(0, Number(y || 0));
    _topBarAnchorY = v;
    _topBarLastScrollY = v;
    _topBarScrollDir = 0;
  }

  function switchTab(tab) {
    if (tab !== 'search') cancelBgWebSearch();
    const prevTab = state.tab;
    const changed = prevTab !== tab;
    const mainScrollEl = $('mainScroll');
    if (changed && mainScrollEl) {
      _tabScrollTop[prevTab] = mainScrollEl.scrollTop;
    }
    if (changed) {
      markUiBusy(220);
      triggerNavSweep();
    }
    state.tab = tab;
    const qInput = $('q');
    if (qInput) {
      qInput.placeholder = tab === 'audiobooks'
        ? 'ابحث عن كتاب صوتي أو كاتب...'
        : 'ابحث عن كتاب أو مؤلف...';
      if (tab === 'audiobooks') {
        qInput.value = state.abQuery || '';
        if (typeof hideRecentBar === 'function') hideRecentBar();
        if (typeof hideSearchSuggest === 'function') hideSearchSuggest();
      } else if (prevTab === 'audiobooks') {
        qInput.value = state.searchQuery || '';
      }
    }
    if (changed && tab !== 'home' && KTB.pushNavGuard) {
      KTB.pushNavGuard('tab:' + tab);
    }
    const prevIdx = TAB_ORDER.indexOf(prevTab);
    const nextIdx = TAB_ORDER.indexOf(tab);
    const dirCls = (changed && prevIdx >= 0 && nextIdx >= 0)
      ? (nextIdx > prevIdx ? 'tab-dir-fwd' : 'tab-dir-back')
      : '';
    if (!_cachedNavBtns) _cachedNavBtns = Array.from(document.querySelectorAll('.nav-btn'));
    if (!_cachedTabEls) _cachedTabEls = Array.from(document.querySelectorAll('.tab'));
    _cachedNavBtns.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    _cachedTabEls.forEach(s => {
      const on = s.id === 'tab-' + tab;
      s.classList.remove('tab-dir-fwd', 'tab-dir-back');
      s.classList.toggle('active', on);
      if (on && dirCls) s.classList.add(dirCls);
    });
    const nextScrollTop = _tabScrollTop[tab] || 0;
    if (changed && mainScrollEl) {
      mainScrollEl.scrollTop = nextScrollTop;
    }
    resetTopBarScrollAnchor(changed ? nextScrollTop : (mainScrollEl ? mainScrollEl.scrollTop : 0));
    const topBarEl = document.querySelector('.top-bar');
    if (topBarEl) {
      topBarEl.classList.remove('top-bar-hidden');
      topBarEl.classList.toggle('scrolled', (mainScrollEl ? mainScrollEl.scrollTop : 0) > 8);
    }
    if (changed && KTB.haptic) KTB.haptic('tick');
    const scheduleAfterSlide = (fn) => {
      requestAnimationFrame(() => requestAnimationFrame(fn));
    };
    if (tab === 'saved') {
      const sig = state.liked.length + '|' + state.bookmarks.length + '|' + (state.savedSub || '');
      if (_lastTabRenderedSig.saved !== sig) {
        _lastTabRenderedSig.saved = sig;
        const sg = $('savedGrid');
        if (sg && !sg.children.length) sg.innerHTML = buildCardsSkeletonHtml(6);
        scheduleAfterSlide(() => {
          if (state.tab === 'saved') renderSaved();
        });
      }
    }
    if (tab === 'downloads') {
      const libGrid = $('libGroupedGrid');
      if (_downloadsDirty || !libGrid || !libGrid.children.length) {
        _downloadsDirty = false;
        if (libGrid && !libGrid.children.length) libGrid.innerHTML = buildCardsSkeletonHtml(6);
        scheduleAfterSlide(() => {
          if (state.tab === 'downloads') renderDownloads();
        });
      }
      const now = Date.now();
      if (KTB.isAndroid() && KTB.scanDeviceBooks && (now - _lastAutoScanAt > 25000)) {
        _lastAutoScanAt = now;
        setTimeout(() => KTB.scanDeviceBooks(), 220);
      }
    }
    if (tab === 'home' || tab === 'discover' || tab === 'search') {
      if (covQueue.length) setTimeout(pumpCovQueue, 120);
    }
    if (tab === 'home' && changed && !state._lastHomeAlloc) {
      scheduleAfterSlide(() => {
        if (state.tab === 'home') {
          renderHero();
          renderHomeGrid();
        }
      });
    }
    if (tab === 'discover') {
      const fannedEl = $('genreFannedRows');
      const spotsEl = $('genreSpotlightsHost');
      const hasHubContent = fannedEl && fannedEl.children.length && !fannedEl.querySelector('.m-skel-hub')
        && spotsEl && spotsEl.children.length;
      const needsInit = (state.discView === 'genre')
        ? (!($('discCatSelect') && $('discCatSelect').options.length) || !($('discGrid') && $('discGrid').children.length))
        : !hasHubContent;
      if (needsInit) {
        if (state.discView !== 'genre' && fannedEl && !fannedEl.children.length) {
          fannedEl.innerHTML = buildHubSkeletonHtml();
        }
        scheduleAfterSlide(() => {
          if (state.tab === 'discover') renderDiscover();
        });
      }
      if (typeof ensureVaultLoaded === 'function' && (!CATS || !CATS.VAULT_READY)) {
        setTimeout(() => ensureVaultLoaded(), 240);
      }
    }
    if (tab === 'search') {
      if (typeof ensureVaultLoaded === 'function' && (!CATS || !CATS.VAULT_READY)) {
        setTimeout(() => ensureVaultLoaded(), 200);
      }
      const qp = $('quickPrompts');
      if ((!qp || !qp.children.length) && typeof renderQuickPrompts === 'function') renderQuickPrompts();
      const ol = $('searchOpenLibs');
      if ((state.searchScope === 'open' || !ol) && typeof renderOpenLibrariesStrip === 'function') renderOpenLibrariesStrip();
      const cp = $('searchComicPlatforms');
      if ((state.searchScope === 'comics' || !cp) && typeof renderComicPlatformStrip === 'function') renderComicPlatformStrip('search');
    }
    if (tab === 'audiobooks') {
      if (typeof ensureVaultLoaded === 'function' && (!CATS || !CATS.VAULT_READY)) {
        setTimeout(() => ensureVaultLoaded(), 200);
      }
      const abGrid = $('abGrid');
      const abSig = getAudiobooksRenderSig();
      if (_lastTabRenderedSig.audiobooks !== abSig || !abGrid || !abGrid.children.length) {
        if (abGrid && !abGrid.children.length) abGrid.innerHTML = buildAudioRowsSkeletonHtml(6);
        requestAnimationFrame(() => {
          if (state.tab === 'audiobooks') renderAudiobooks();
        });
      }
      if (state.abAudioState) {
        _lastAbCardTrackKey = '';
        syncAudioPlayerUi(state.abAudioState);
      }
    }
  }

  KTB.openTab = switchTab;
  KTB.back = () => {
    if (window.MidadWebReader && window.MidadWebReader.handleBack && window.MidadWebReader.handleBack()) {
      if (KTB.haptic) KTB.haptic('tick');
      return true;
    }
    const srm = $('scribdReaderModal');
    if (srm && !srm.classList.contains('hidden')) {
      if (typeof closeScribdReaderModal === 'function') closeScribdReaderModal();
      else srm.classList.add('hidden');
      if (KTB.haptic) KTB.haptic('tick');
      return true;
    }
    for (const mid of ['authModal', 'socialModal', 'feedbackModal', 'updateModal', 'audiobookModal', 'habitModal', 'tasteProfileModal', 'aboutModal', 'coldStartModal', 'renameBookModal', 'libBookActionsModal', 'libFolderModal', 'bookDeleteModal', 'pickCopyModal', 'confirmModal', 'authorModal', 'bookModal', 'settingsModal']) {
      const m = $(mid);
      if (m && !m.classList.contains('hidden') && !m.classList.contains('is-closing')) {
        if (mid === 'authModal' && SOCIAL) {
          SOCIAL.markAuthSkipped();
        } else if (mid === 'coldStartModal') {
          try { localStorage.setItem('wq_cold_start_v2', '1'); } catch (_) { }
        } else if (mid === 'bookModal') {
          if (state._detailDwellTimer) { clearTimeout(state._detailDwellTimer); state._detailDwellTimer = null; }
          state.modalGen = (state.modalGen || 0) + 1;
          state.currentModalBook = null;
          state.currentModalLinks = [];
          if (KTB.abortHttp) KTB.abortHttp('modal');
        }
        closeModalSmooth(m);
        if (KTB.haptic) KTB.haptic('tick');
        return true;
      }
    }
    const suggestBox = $('searchSuggestBox');
    const recentBar = $('recentSearches');
    if ((suggestBox && !suggestBox.classList.contains('hidden')) || (recentBar && !recentBar.classList.contains('hidden'))) {
      if (typeof hideRecentBar === 'function') hideRecentBar();
      if (typeof hideSearchSuggest === 'function') hideSearchSuggest();
      if ($('q') && document.activeElement === $('q')) $('q').blur();
      return true;
    }
    const libMore = $('libMoreMenu');
    if (libMore && !libMore.classList.contains('hidden')) {
      libMore.classList.add('hidden');
      return true;
    }
    if (state.tab === 'downloads' && state.libOpenFolderId) {
      state.libOpenFolderId = '';
      renderDownloads();
      return true;
    }
    if (state.tab !== 'home') {
      switchTab('home');
      return true;
    }
    return false;
  };

  function formatCompactCount(n) {
    const num = Number(n || 0);
    if (!Number.isFinite(num) || num <= 0) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(num));
  }

  function slug(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32) || 'bk';
  }

  // ------------------------------------------------------------------ First Edition Dates DB & Metadata Hydration
  function normPubTitleKey(rawTitle) {
    return String(rawTitle || '')
      .split(/\s*[—–]\s*/)[0]
      .replace(/\(.*?\)/g, ' ')
      .replace(/\[.*?\]/g, ' ')
      .replace(/^(?:رواية|كتاب|سلسلة|ترجمة|ملخص)\s+/i, '')
      .replace(/\s+(?:جـ?\s*\d+|الجزء\s+(?:الأول|الثاني|الثالث|الرابع|الخامس|\d+)|مجلد\s*\d+)\s*$/i, '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const FIRST_EDITION_RAW = [
    ['الجريمة والعقاب|Crime and Punishment|Преступление и наказание', 1866, 'يناير 1866 م'],
    ['الأخوة كارامازوف|الاخوة كارامازوف|The Brothers Karamazov|Братья Карамазовы', 1880, 'نوفمبر 1880 م'],
    ['الأبله|الابله|The Idiot|Идиот', 1869, 'عام 1869 م'],
    ['الشياطين|Demons|Besy|Бесы', 1872, 'عام 1872 م'],
    ['الليالي البيضاء|White Nights|Белые ночи', 1848, 'عام 1848 م'],
    ['المقامر|The Gambler|Игрок', 1867, 'عام 1867 م'],
    ['الفقراء|Poor Folk', 1846, 'يناير 1846 م'],
    ['مذكرات من بيت الموتى|The House of the Dead', 1862, 'عام 1862 م'],
    ['مذكرات قبو|رسائل من تحت الأرض|Notes from Underground', 1864, 'عام 1864 م'],
    ['المراهق|The Adolescent', 1875, 'عام 1875 م'],
    ['الزوج الأبدي|The Eternal Husband', 1870, 'عام 1870 م'],
    ['مذلون مهانون|Humiliated and Insulted', 1861, 'عام 1861 م'],
    ['حلم رجل مضحك|The Dream of a Ridiculous Man', 1877, 'أبريل 1877 م'],
    ['قلب ضعيف|A Weak Heart', 1848, 'عام 1848 م'],
    ['التمساح|The Crocodile', 1865, 'عام 1865 م'],
    ['نيتوتشكا نزفانوفا|Netochka Nezvanova', 1849, 'عام 1849 م'],
    ['يوميات كاتب|A Writers Diary', 1873, 'عام 1873 م'],
    ['الفلاح ماري|The Peasant Marey', 1876, 'عام 1876 م'],
    ['مراسلات دوستويفسكي', 1883, 'عام 1883 م'],
    ['الحرب والسلام|War and Peace|Война и мир', 1869, 'عام 1869 م'],
    ['آنا كارنينا|انا كارنينا|Anna Karenina|Анна Каренина', 1878, 'عام 1878 م'],
    ['موت إيفان إيليتش|The Death of Ivan Ilyich', 1886, 'عام 1886 م'],
    ['البعث|Resurrection', 1899, 'عام 1899 م'],
    ['الحاج مراد|Hadji Murat', 1912, 'عام 1912 م'],
    ['اعتراف|A Confession', 1882, 'عام 1882 م'],
    ['سوناتا كرويتزر|The Kreutzer Sonata', 1889, 'عام 1889 م'],
    ['المسخ|The Metamorphosis|Die Verwandlung', 1915, 'أكتوبر 1915 م'],
    ['المحاكمة|The Trial|Der Prozess', 1925, 'أبريل 1925 م'],
    ['القلعة|The Castle', 1926, 'عام 1926 م'],
    ['رسائل إلى ميلينا|Letters to Milena', 1952, 'عام 1952 م'],
    ['رسالة إلى الوالد|Letter to His Father', 1952, 'عام 1952 م'],
    ['1984|Nineteen Eighty-Four', 1949, '8 يونيو 1949 م'],
    ['مزرعة الحيوان|Animal Farm', 1945, '17 أغسطس 1945 م'],
    ['الحنين إلى كاتالونيا|Homage to Catalonia', 1938, 'عام 1938 م'],
    ['أيام في بورما|Burmese Days', 1934, 'عام 1934 م'],
    ['الغريب|The Stranger|L Etranger', 1942, 'مايو 1942 م'],
    ['الطاعون|The Plague|La Peste', 1947, 'يونيو 1947 م'],
    ['السقوط|The Fall', 1956, 'عام 1956 م'],
    ['أسطورة سيزيف|The Myth of Sisyphus', 1942, 'عام 1942 م'],
    ['البؤساء|Les Miserables|Les Misérables', 1862, 'أبريل 1862 م'],
    ['أحدب نوتردام|The Hunchback of Notre-Dame', 1831, 'يناير 1831 م'],
    ['آخر يوم لمحكوم عليه بالإعدام|The Last Day of a Condemned Man', 1829, 'فبراير 1829 م'],
    ['عمال البحر|Toilers of the Sea', 1866, 'عام 1866 م'],
    ['الخيميائي|The Alchemist|O Alquimista', 1988, 'عام 1988 م'],
    ['إحدى عشرة دقيقة|Eleven Minutes', 2003, 'عام 2003 م'],
    ['فيرونيكا تقرر أن تموت|Veronika Decides to Die', 1998, 'عام 1998 م'],
    ['الجبل الخامس|The Fifth Mountain', 1996, 'عام 1996 م'],
    ['على نهر بييدرا جلست وبكيت', 1994, 'عام 1994 م'],
    ['الزهير|The Zahir', 2005, 'عام 2005 م'],
    ['مئة عام من العزلة|مائة عام من العزلة|One Hundred Years of Solitude', 1967, 'مايو 1967 م'],
    ['الحب في زمن الكوليرا|Love in the Time of Cholera', 1985, 'عام 1985 م'],
    ['ليس لدى الكولونيل من يكاتبه', 1961, 'عام 1961 م'],
    ['وقائع موت معلن|Chronicle of a Death Foretold', 1981, 'عام 1981 م'],
    ['قواعد العشق الأربعون|The Forty Rules of Love', 2009, 'مارس 2009 م'],
    ['بنات حواء الثلاث|Three Daughters of Eve', 2016, 'عام 2016 م'],
    ['لقيطة إسطنبول|The Bastard of Istanbul', 2006, 'عام 2006 م'],
    ['شرف|Honour', 2011, 'عام 2011 م'],
    ['جزيرة الأشجار المفقودة|The Island of Missing Trees', 2021, 'عام 2021 م'],
    ['عداء الطائرة الورقية|The Kite Runner', 2003, '29 مايو 2003 م'],
    ['ألف شمس ساطعة|A Thousand Splendid Suns', 2007, '22 مايو 2007 م'],
    ['ورددت الجبال الصدى|And the Mountains Echoed', 2013, '21 مايو 2013 م'],
    ['جريمة في قطار الشرق السريع|Murder on the Orient Express', 1934, '1 يناير 1934 م'],
    ['ثم لم يبق أحد|عشرة عبيد صغار|And Then There Were None', 1939, '6 نوفمبر 1939 م'],
    ['مقتل روجر أكرويد|The Murder of Roger Ackroyd', 1926, 'يونيو 1926 م'],
    ['أبجدية القتلى|جرائم الحروف الأبجدية|The A.B.C. Murders', 1936, '6 يناير 1936 م'],
    ['موت فوق النيل|جريمة على نهر النيل|Death on the Nile', 1937, '1 نوفمبر 1937 م'],
    ['القضية الغامضة في ستايلز|قضية ستايلز الغامضة|The Mysterious Affair at Styles', 1920, 'أكتوبر 1920 م'],
    ['جريمة في القرية|The Murder at the Vicarage', 1930, 'أكتوبر 1930 م'],
    ['موعد مع الموت|Appointment with Death', 1938, 'مايو 1938 م'],
    ['البيت المائل|Crooked House', 1949, 'مارس 1949 م'],
    ['الجثة في المكتبة|The Body in the Library', 1942, 'فبراير 1942 م'],
    ['الستار|Curtain', 1975, 'سبتمبر 1975 م'],
    ['خمسة خنازير صغيرة|Five Little Pigs', 1942, 'مايو 1942 م'],
    ['الشر تحت الشمس|Evil Under the Sun', 1941, 'يونيو 1941 م'],
    ['إعلان عن جريمة|A Murder Is Announced', 1950, 'يونيو 1950 م'],
    ['المتحرك|القطار الأزرق|The Mystery of the Blue Train', 1928, 'مارس 1928 م'],
    ['دراسة في اللون القرمزي|A Study in Scarlet', 1887, 'نوفمبر 1887 م'],
    ['علامة الأربعة|The Sign of the Four', 1890, 'فبراير 1890 م'],
    ['مغامرات شيرلوك هولمز|The Adventures of Sherlock Holmes', 1892, 'أكتوبر 1892 م'],
    ['كلب آل باسكرفيل|The Hound of the Baskervilles', 1902, 'أبريل 1902 م'],
    ['مذكرات شيرلوك هولمز|The Memoirs of Sherlock Holmes', 1893, 'ديسمبر 1893 م'],
    ['عودة شيرلوك هولمز|The Return of Sherlock Holmes', 1905, 'مارس 1905 م'],
    ['وادي الخوف|The Valley of Fear', 1915, 'فبراير 1915 م'],
    ['شيفرة دافنشي|شفرة دافنشي|The Da Vinci Code', 2003, '18 مارس 2003 م'],
    ['ملائكة وشياطين|Angels and Demons', 2000, 'مايو 2000 م'],
    ['الرمز المفقود|The Lost Symbol', 2009, '15 سبتمبر 2009 م'],
    ['الجحيم|Inferno', 2013, '14 مايو 2013 م'],
    ['الأصل|Origin', 2017, '3 أكتوبر 2017 م'],
    ['الحصن الرقمي|Digital Fortress', 1998, 'عام 1998 م'],
    ['نقطة الخداع|حقيقة الخديعة|Deception Point', 2001, 'عام 2001 م'],
    ['هاري بوتر وحجر الفيلسوف|حجر الفيلسوف', 1997, '26 يونيو 1997 م'],
    ['هاري بوتر وحجرة الأسرار|حجرة الأسرار', 1998, '2 يوليو 1998 م'],
    ['هاري بوتر وسجين أزكابان|سجين أزكابان', 1999, '8 يوليو 1999 م'],
    ['هاري بوتر وكأس النار|كأس النار', 2000, '8 يوليو 2000 م'],
    ['هاري بوتر وجماعة العنقاء|جماعة العنقاء', 2003, '21 يونيو 2003 م'],
    ['هاري بوتر والأمير الهجين|الأمير الهجين', 2005, '16 يوليو 2005 م'],
    ['هاري بوتر ومقدسات الموت|مقدسات الموت', 2007, '21 يوليو 2007 م'],
    ['الهوبيت|The Hobbit', 1937, '21 سبتمبر 1937 م'],
    ['رفقة الخاتم|سيد الخواتم|The Fellowship of the Ring', 1954, '29 يوليو 1954 م'],
    ['البرجان|The Two Towers', 1954, '11 نوفمبر 1954 م'],
    ['عودة الملك|The Return of the King', 1955, '20 أكتوبر 1955 م'],
    ['السيلماريليون|The Silmarillion', 1977, '15 سبتمبر 1977 م'],
    ['لعبة العروش|A Game of Thrones', 1996, '1 أغسطس 1996 م'],
    ['صدام الملوك|A Clash of Kings', 1998, '16 نوفمبر 1998 م'],
    ['عاصفة السيوف|A Storm of Swords', 2000, '8 أغسطس 2000 م'],
    ['وليمة للغربان|A Feast for Crows', 2005, '17 أكتوبر 2005 م'],
    ['رقصة مع التنانين|A Dance with Dragons', 2011, '12 يوليو 2011 م'],
    ['كثيب|Dune', 1965, 'أغسطس 1965 م'],
    ['البريق|The Shining', 1977, '28 يناير 1977 م'],
    ['الميل الأخضر|The Green Mile', 1996, 'مارس 1996 م'],
    ['مقبرة الحيوانات الأليفة|Pet Sematary', 1983, 'نوفمبر 1983 م'],
    ['أولاد حارتنا', 1959, 'عام 1959 م'],
    ['بين القصرين', 1956, 'عام 1956 م'],
    ['قصر الشوق', 1957, 'عام 1957 م'],
    ['السكرية', 1957, 'عام 1957 م'],
    ['اللص والكلاب', 1961, 'عام 1961 م'],
    ['زقاق المدق', 1947, 'عام 1947 م'],
    ['ملحمة الحرافيش|الحرافيش', 1977, 'عام 1977 م'],
    ['ثرثرة فوق النيل', 1966, 'عام 1966 م'],
    ['ليالي ألف ليلة', 1982, 'عام 1982 م'],
    ['ميرامار', 1967, 'عام 1967 م'],
    ['بداية ونهاية', 1949, 'عام 1949 م'],
    ['الكرنك', 1974, 'عام 1974 م'],
    ['حديث الصباح والمساء', 1987, 'عام 1987 م'],
    ['القاهرة الجديدة', 1945, 'عام 1945 م'],
    ['رادوبيس', 1943, 'عام 1943 م'],
    ['كفاح طيبة', 1944, 'عام 1944 م'],
    ['الأيام', 1929, 'عام 1929 م'],
    ['دعاء الكروان', 1934, 'عام 1934 م'],
    ['في الشعر الجاهلي', 1926, 'عام 1926 م'],
    ['مستقبل الثقافة في مصر', 1938, 'عام 1938 م'],
    ['المعذبون في الأرض', 1949, 'عام 1949 م'],
    ['يوميات نائب في الأرياف', 1937, 'عام 1937 م'],
    ['عودة الروح', 1933, 'عام 1933 م'],
    ['أهل الكهف', 1933, 'عام 1933 م'],
    ['عصفور من الشرق', 1938, 'عام 1938 م'],
    ['رجال في الشمس', 1963, 'عام 1963 م'],
    ['عائد إلى حيفا', 1969, 'عام 1969 م'],
    ['أم سعد', 1969, 'عام 1969 م'],
    ['ما تبقى لكم', 1966, 'عام 1966 م'],
    ['ثلاثية غرناطة|غرناطة', 1994, 'عام 1994 م'],
    ['الطنطورية', 2010, 'عام 2010 م'],
    ['سراج', 1992, 'عام 1992 م'],
    ['أثقل من رضوى', 2013, 'عام 2013 م'],
    ['عزازيل', 2008, 'عام 2008 م'],
    ['النبطي', 2010, 'عام 2010 م'],
    ['ظل الأفعى', 2006, 'عام 2006 م'],
    ['محال', 2012, 'عام 2012 م'],
    ['فردقان', 2018, 'عام 2018 م'],
    ['الفيل الأزرق', 2012, 'أكتوبر 2012 م'],
    ['تراب الماس', 2010, 'عام 2010 م'],
    ['1919', 2014, 'عام 2014 م'],
    ['فيرتيجو', 2007, 'عام 2007 م'],
    ['أرض الإله', 2016, 'عام 2016 م'],
    ['موسم صيد الغزلان', 2017, 'أكتوبر 2017 م'],
    ['لوكاندة بير الوطاويط', 2020, 'يناير 2020 م'],
    ['أبو الهول', 2023, 'عام 2023 م'],
    ['بساتين عربستان', 2015, 'عام 2015 م'],
    ['عصبة الشياطين', 2016, 'عام 2016 م'],
    ['رياح هجر', 2016, 'عام 2016 م'],
    ['العرجاء', 2017, 'عام 2017 م'],
    ['الساحرة الهجينة', 2020, 'عام 2020 م'],
    ['عرين الأسد', 2021, 'عام 2021 م'],
    ['خوف', 2015, 'عام 2015 م'],
    ['خوف 2', 2018, 'عام 2018 م'],
    ['خوف 3', 2020, 'عام 2020 م'],
    ['لج', 2017, 'عام 2017 م'],
    ['ملكة الغرانيق', 2018, 'عام 2018 م'],
    ['ثورة الحور', 2019, 'عام 2019 م'],
    ['صولة المرجان', 2020, 'عام 2020 م'],
    ['وهج البنفسج', 2017, 'عام 2017 م'],
    ['شبكة العنكبوت', 2018, 'عام 2018 م'],
    ['الدوائر الخمس', 2019, 'عام 2019 م'],
    ['صخب الخسف', 2016, 'عام 2016 م'],
    ['أجيج', 2018, 'عام 2018 م'],
    ['هذا ما حدث معي', 2021, 'عام 2021 م'],
    ['أرض زيكولا', 2010, 'عام 2010 م'],
    ['أماريتا', 2016, 'عام 2016 م'],
    ['وادي الذئاب المنسية', 2023, 'عام 2023 م'],
    ['قواعد جارتين', 2018, 'عام 2018 م'],
    ['دقات الشامو', 2019, 'عام 2019 م'],
    ['أمواج أكما', 2020, 'عام 2020 م'],
    ['فتاة الياقة الزرقاء', 2021, 'عام 2021 م'],
    ['إيكادولي', 2017, 'عام 2017 م'],
    ['أوبال', 2018, 'عام 2018 م'],
    ['أمانوس', 2019, 'عام 2019 م'],
    ['كويكول', 2020, 'عام 2020 م'],
    ['سقطرى', 2021, 'عام 2021 م'],
    ['سيروش', 2023, 'عام 2023 م'],
    ['كوني صحابية', 2015, 'عام 2015 م'],
    ['أنتيخريستوس', 2015, 'عام 2015 م'],
    ['أنتيخريستوس 2', 2021, 'عام 2021 م'],
    ['أرض السافلين', 2017, 'عام 2017 م'],
    ['ملائك نصيبين', 2018, 'عام 2018 م'],
    ['يوتوبيا', 2008, 'عام 2008 م'],
    ['في ممر الفئران', 2016, 'عام 2016 م'],
    ['شآبيب', 2018, 'عام 2018 م'],
    ['مثل إيكاروس', 2015, 'عام 2015 م'],
    ['السنجة', 2012, 'عام 2012 م'],
    ['أسطورة مصاص الدماء', 1993, 'عام 1993 م'],
    ['حوار مع صديقي الملحد', 1974, 'عام 1974 م'],
    ['رحلتي من الشك إلى الإيمان', 1970, 'عام 1970 م'],
    ['العنكبوت', 1965, 'عام 1965 م'],
    ['لغز الموت', 1959, 'عام 1959 م'],
    ['الخروج عن النص', 2016, 'عام 2016 م'],
    ['علاقات خطرة', 2017, 'عام 2017 م'],
    ['لأ بطعم الفلامنكو', 2019, 'عام 2019 م'],
    ['ذكر شرقي منقرض', 2021, 'عام 2021 م'],
    ['أبي الذي أكره', 2020, 'عام 2020 م'],
    ['أحببت وغداً', 2018, 'عام 2018 م'],
    ['عقدك النفسية سجنك الأبدي', 2021, 'عام 2021 م'],
    ['يسمعون حسيسها', 2012, 'عام 2012 م'],
    ['يا صاحبي السجن', 2012, 'عام 2012 م'],
    ['في قلبي أنثى عبرية', 2012, 'عام 2012 م'],
    ['غربة الياسمين', 2015, 'عام 2015 م'],
    ['العادات الذرية|Atomic Habits', 2018, '16 أكتوبر 2018 م'],
    ['قوة العادات|The Power of Habit', 2012, '28 فبراير 2012 م'],
    ['التأثير: علم نفس الإقناع|التأثير علم نفس الإقناع|Influence', 1984, 'عام 1984 م'],
    ['قوانين القوة الـ 48|قوانين السطوة|The 48 Laws of Power', 1998, 'عام 1998 م'],
    ['التفكير السريع والبطيء|Thinking Fast and Slow', 2011, '25 أكتوبر 2011 م'],
    ['العاقل: تاريخ مختصر للبشرية|العاقل|Sapiens', 2011, 'عام 2011 م'],
    ['فن اللامبالاة|The Subtle Art of Not Giving a F*ck', 2016, '13 سبتمبر 2016 م'],
    ['العمل العميق|Deep Work', 2016, '5 يناير 2016 م'],
    ['العادات السبع للناس الأكثر فعالية|The 7 Habits of Highly Effective People', 1989, '15 أغسطس 1989 م'],
    ['كيف تكسب الأصدقاء وتؤثر في الناس|How to Win Friends and Influence People', 1936, 'أكتوبر 1936 م'],
    ['الإنسان يبحث عن المعنى|Man Search for Meaning', 1946, 'عام 1946 م'],
    ['قوة الآن|The Power of Now', 1997, 'عام 1997 م'],
    ['الأب الغني والأب الفقير|Rich Dad Poor Dad', 1997, 'عام 1997 م'],
    ['محاط بالحمقى|Surrounded by Idiots', 2014, 'عام 2014 م'],
    ['الأمير|The Prince', 1532, 'عام 1532 م'],
    ['التأملات|Meditations', 180, 'عام 180 م'],
    ['النبي|The Prophet', 1923, 'سبتمبر 1923 م'],
    ['الأجنحة المتكسرة|The Broken Wings', 1912, 'عام 1912 م'],
    ['دمعة وابتسامة', 1914, 'عام 1914 م'],
    ['جين إير|Jane Eyre', 1847, '16 أكتوبر 1847 م'],
    ['مرتفعات ويذرينغ|Wuthering Heights', 1847, 'ديسمبر 1847 م'],
    ['كبرياء وهوى|Pride and Prejudice', 1813, '28 يناير 1813 م'],
    ['العجوز والبحر|The Old Man and the Sea', 1952, '1 سبتمبر 1952 م'],
    ['لمن تقرع الأجراس|For Whom the Bell Tolls', 1940, '21 أكتوبر 1940 م'],
    ['قصة مدينتين|A Tale of Two Cities', 1859, 'أبريل 1859 م'],
    ['آمال عظيمة|Great Expectations', 1860, 'ديسمبر 1860 م'],
    ['أوليفر تويست|Oliver Twist', 1838, 'عام 1838 م'],
    ['هاملت|Hamlet', 1603, 'عام 1603 م'],
    ['ماكبث|Macbeth', 1623, 'عام 1623 م'],
    ['روميو وجولييت|Romeo and Juliet', 1597, 'عام 1597 م'],
    ['عطيل|Othello', 1622, 'عام 1622 م'],
    ['سيكولوجية الجماهير|The Crowd', 1895, 'عام 1895 م'],
    ['عالم صوفي|Sophie World', 1991, 'عام 1991 م'],
    ['الأمير الصغير|The Little Prince|Le Petit Prince', 1943, '6 أبريل 1943 م'],
    ['دون كيخوته|Don Quixote', 1605, 'يناير 1605 م'],
    ['روبنسون كروزو|Robinson Crusoe', 1719, '25 أبريل 1719 م'],
    ['ألف ليلة وليلة', 850, 'القرن التاسع الميلادي'],
    ['كليلة ودمنة', 750, 'القرن الثاني الهجري'],
    ['طوق الحمامة', 1022, 'عام 1022 م (412 هـ)'],
    ['مقدمة ابن خلدون|المقدمة', 1377, 'عام 1377 م (779 هـ)'],
    ['حي بن يقظان', 1160, 'نحو عام 1160 م'],
    ['الرحيق المختوم', 1979, 'عام 1979 م'],
    ['لا تحزن', 2001, 'عام 2001 م'],
    ['فاتتني صلاة', 2016, 'عام 2016 م'],
    ['لأنك الله', 2016, 'عام 2016 م'],
    ['نظرية الفستق', 2016, 'عام 2016 م']
  ];

  const FIRST_EDITION_YEARS_DB = new Map();
  for (const [keysStr, yr, lbl] of FIRST_EDITION_RAW) {
    const rec = { year: yr, label: lbl, shortLabel: yr + ' م' };
    for (const k of keysStr.split('|')) {
      const nk = normPubTitleKey(k);
      if (nk && !FIRST_EDITION_YEARS_DB.has(nk)) FIRST_EDITION_YEARS_DB.set(nk, rec);
    }
  }

  let _firstPubCacheMem = null;
  function getStoredFirstPubCache() {
    if (_firstPubCacheMem) return _firstPubCacheMem;
    try {
      _firstPubCacheMem = JSON.parse(localStorage.getItem('wq_first_pub_v1') || '{}') || {};
    } catch (_) {
      _firstPubCacheMem = {};
    }
    return _firstPubCacheMem;
  }

  function getBookFirstEditionInfo(b) {
    if (!b) return { year: 0, label: '', shortLabel: '' };
    const existingY = Number(b.firstPublishYear || 0);
    if (existingY >= 500 && existingY <= 2026) {
      return {
        year: existingY,
        label: b.firstPublishDate || ('عام ' + existingY + ' م'),
        shortLabel: existingY + ' م',
      };
    }
    const candidates = [b.title || '', b.query || ''];
    if (String(b.title || '').includes('—')) {
      candidates.push(String(b.title).split('—').slice(1).join(' ').trim());
    }
    for (const c of candidates) {
      const nk = normPubTitleKey(c);
      if (!nk) continue;
      if (FIRST_EDITION_YEARS_DB.has(nk)) {
        const hit = FIRST_EDITION_YEARS_DB.get(nk);
        b.firstPublishYear = hit.year;
        b.firstPublishDate = hit.label;
        if (!b.year) b.year = String(hit.year);
        return hit;
      }
      for (const [dk, dv] of FIRST_EDITION_YEARS_DB.entries()) {
        if (dk.length >= 6 && (nk === dk || nk.startsWith(dk + ' ') || (nk.length >= 6 && dk.startsWith(nk + ' ')))) {
          b.firstPublishYear = dv.year;
          b.firstPublishDate = dv.label;
          if (!b.year) b.year = String(dv.year);
          return dv;
        }
      }
    }
    try {
      const sc = getStoredFirstPubCache();
      const cTitle = (S && S.cleanSearchTitle) ? S.cleanSearchTitle(b.title, b.author) : String(b.title || '');
      const cAuth = (S && S.cleanAuthorName) ? S.cleanAuthorName(b.author || '') : String(b.author || '');
      const normalizeT = (x) => String(x || '').toLowerCase().replace(/[^\u0600-\u06FFa-z0-9]+/g, '');
      const cKey = normalizeT(cTitle) + '|' + normalizeT(cAuth);
      const cached = sc[cKey];
      if (cached && cached.year) {
        b.firstPublishYear = cached.year;
        b.firstPublishDate = cached.labelAr;
        if (!b.year) b.year = String(cached.year);
        return { year: cached.year, label: cached.labelAr, shortLabel: cached.shortAr || (cached.year + ' م') };
      }
    } catch (_) {}
    const yMatch = String(b.year || b.publishedDate || '').match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
    if (yMatch) {
      const y = parseInt(yMatch[1], 10);
      const res = { year: y, label: 'عام ' + y + ' م', shortLabel: y + ' م' };
      b.firstPublishYear = y;
      b.firstPublishDate = res.label;
      return res;
    }
    return { year: 0, label: '', shortLabel: '' };
  }

  function hydrateBookMetaForSort(b) {
    if (!b) return b;
    if (S && typeof S.getStoredGoodreadsQuickMeta === 'function') S.getStoredGoodreadsQuickMeta(b);
    getBookFirstEditionInfo(b);
    return b;
  }

  // ------------------------------------------------------------------ Book Card Builder (Delegated Events + Fast Render)
  function cardHtml(raw, staggerIdx) {
    const b = hydrateBookMetaForSort(registerBook(raw));
    const isAr = b.lang === 'ar' || /[\u0600-\u06FF]/.test(b.title || '');
    const [c1, c2] = coverColors(b.title, b.cat, isAr);
    const covUrl = safeBookCoverUrl(b);
    const liked = isLiked(b.id);
    const isAboveFold = typeof staggerIdx === 'number' && staggerIdx >= 0 && staggerIdx < 10;
    const covHtml =
      '<div class="bcover-fallback' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + '">'
      + coverInnerHtml(b) + '</div>'
      + (covUrl
        ? '<img src="' + esc(covUrl) + '" alt="" loading="' + (isAboveFold ? 'eager' : 'lazy') + '" decoding="async" style="position:absolute;inset:0;opacity:0;transition:opacity .18s" onload="window.__midadImgLoad(this)" onerror="window.__midadImgErr(this)">'
        : '');

    const hasAuthor = b.author && b.author !== 'مؤلف غير محدد';
    const authorHtml = hasAuthor
      ? '<button type="button" class="bauthor-btn" data-author="' + esc(b.author) + '">' + esc(b.author) + '</button>'
      : '<span class="bauthor-btn" style="cursor:default">' + esc(b.author) + '</span>';

    const ownCount = findDownloadedMatches(b).length;
    const footStatus = ownCount > 1
      ? ('<button type="button" class="bfoot-owned" data-quick-read="' + esc(b.id) + '">' + ownCount + ' نسخ محملة</button>')
      : (ownCount === 1
        ? ('<button type="button" class="bfoot-owned" data-quick-read="' + esc(b.id) + '">محمل • جاهز</button>')
        : ('<button type="button" class="bcard-dl-btn" data-quick-dl="' + esc(b.id) + '" title="تحميل مباشر بضغطة واحدة">' + SVG.download + '<span>تحميل</span></button>'));

    const needCovAttr = (!hasOfficialCoverUrl(b) && !COVER_MISS.has(b.id)) ? ' data-cov-needed="1"' : '';
    const vCount = Number(b._variantCount || 1);
    const vBadgeHtml = (b._seriesOrderLabel && b._bestEdition)
      ? '<span class="bcard-variants-badge series-best-badge">' + esc(b._seriesOrderLabel) + ' • ' + esc(b._bestEditionBadge || 'أفضل نسخة') + '</span>'
      : (vCount > 1
        ? '<span class="bcard-variants-badge">' + vCount + ' مصادر: ' + esc((b._sourceNames || []).slice(0, 2).join(' + ')) + '</span>'
        : '');
    const seriesPillHtml = b.seriesName
      ? '<button type="button" class="bcard-series-pill" data-open-series="' + esc(b.seriesKey || b.seriesName) + '" title="عرض كل أجزاء ' + esc(b.seriesName) + ' بالترتيب">' + SVG.bookOpen + '<span>' + esc(b.seriesName) + (b.seriesPart ? (' • ج ' + b.seriesPart) : '') + '</span></button>'
      : '';
    const recReason = (raw && raw._simBadge) || (raw && raw._recReason) || b._recReason || '';
    const recSector = (raw && raw._recSector) || b._recSector || 'personal';
    const recReasonHtml = recReason
      ? '<div class="bcard-reason ' + esc(recSector) + '" title="' + esc(recReason) + '">' + esc(recReason) + '</div>'
      : '';
    const storedGr = (S && typeof S.getStoredGoodreadsQuickMeta === 'function') ? S.getStoredGoodreadsQuickMeta(b) : null;
    const grVal = Number(b.grRating || (storedGr && storedGr.avgRating) || b.rating || 0);
    const grCnt = Number(b.grRatingsCount || (storedGr && storedGr.ratingsCount) || 0);
    const needGrAttr = (!grVal && !GR_MISS.has(b.id)) ? ' data-gr-needed="1"' : '';
    const bProg = ownCount > 0 ? getBookReadingProgressInfo(b) : null;
    const progBarHtml = (bProg && bProg.pct > 0)
      ? '<div class="bcover-prog"><span style="width:' + bProg.pct + '%"></span></div><span class="bcover-pct-pill">' + bProg.pct + '%</span>'
      : '';
    const pubInfo = getBookFirstEditionInfo(b);
    const pgCountNum = Number(String(b.pages || '').replace(/[^\d]/g, '')) || 0;
    const footMetaTxt = grVal > 0
      ? ('★ ' + grVal.toFixed(1) + (grCnt > 99 ? ' · ' + formatCompactCount(grCnt) : '') + (pubInfo.year ? (' · ' + pubInfo.year + ' م') : ''))
      : (pubInfo.year
        ? ('صدور ' + pubInfo.year + ' م' + (pgCountNum > 0 && !(b._fromVault && pgCountNum === 240) ? (' · ' + pgCountNum + ' ص') : ''))
        : ((pgCountNum > 0 && !(b._fromVault && pgCountNum === 240)) ? (pgCountNum + ' ص · ' + (b.lang === 'ar' ? 'عربي' : 'EN')) : (b.lang === 'ar' ? 'عربي' : 'EN')));
    const useStagger = !_bootStaggerDone && typeof staggerIdx === 'number' && staggerIdx >= 0 && staggerIdx < 8;
    return '<article class="bcard' + (useStagger ? ' card-stagger' : '') + '" data-book-id="' + esc(b.id) + '"' + needGrAttr + (useStagger ? (' style="--idx:' + staggerIdx + '"') : '') + '>'
      + '<div class="bcover"' + needCovAttr + '>'
      + covHtml
      + progBarHtml
      + vBadgeHtml
      + '<button type="button" class="bcard-like ' + (liked ? 'on' : '') + '" data-like-id="' + esc(b.id) + '" title="أعجبني — اقترح مشابه">'
      + (liked ? SVG.heartFill : SVG.heart)
      + '</button>'
      + '</div>'
      + '<div class="bmeta">'
      + '<div class="btitle">' + esc(b.title) + '</div>'
      + authorHtml
      + seriesPillHtml
      + recReasonHtml
      + '<div class="bfoot"><span class="bfoot-rate' + (grVal > 0 ? ' has-rate' : '') + '">' + esc(footMetaTxt) + '</span>' + footStatus + '</div>'
      + '</div></article>';
  }

  let _isMainScrolling = false;
  let _mainScrollIdleTimer = null;
  let _myLibDirty = false;
  let _bootWarm = true;

  const GR_MISS = new Set();
  const grQueue = [];
  const grPendingIds = new Set();
  let grWorkers = 0;

  function applyGrMetaToCardDom(book) {
    if (!book || !book.id) return;
    const val = Number(book.grRating || 0);
    const pubInfo = getBookFirstEditionInfo(book);
    if (val <= 0 && !pubInfo.year) return;
    const cnt = Number(book.grRatingsCount || 0);
    const pgCountNum = Number(String(book.pages || '').replace(/[^\d]/g, '')) || 0;
    const txt = val > 0
      ? ('★ ' + val.toFixed(1) + (cnt > 99 ? ' · ' + formatCompactCount(cnt) : '') + (pubInfo.year ? (' · ' + pubInfo.year + ' م') : ''))
      : ('صدور ' + pubInfo.year + ' م' + (pgCountNum > 0 && !(book._fromVault && pgCountNum === 240) ? (' · ' + pgCountNum + ' ص') : ''));
    document.querySelectorAll('.bcard[data-book-id="' + CSS.escape(book.id) + '"]').forEach(card => {
      if (val > 0) card.removeAttribute('data-gr-needed');
      const rEl = card.querySelector('.bfoot-rate');
      if (rEl) {
        rEl.textContent = txt;
        if (val > 0) rEl.classList.add('has-rate');
      }
    });
  }

  function pumpGrQueue() {
    if (_bootWarm || _isMainScrolling || state.currentModalBook) return;
    if (!S || typeof S.resolveGoodreadsQuickMeta !== 'function') return;
    while (grWorkers < 1 && grQueue.length) {
      const bookId = grQueue.shift();
      const b = BOOK_MAP.get(bookId);
      if (!b || b.grRating > 0 || GR_MISS.has(bookId) || !document.querySelector('.bcard[data-book-id="' + CSS.escape(bookId) + '"]')) {
        grPendingIds.delete(bookId);
        continue;
      }
      grWorkers++;
      S.resolveGoodreadsQuickMeta(b, { priority: 'low' }).then(meta => {
        if (meta && meta.avgRating > 0) applyGrMetaToCardDom(b);
        else GR_MISS.add(bookId);
      }).catch(() => {}).finally(() => {
        grWorkers--;
        grPendingIds.delete(bookId);
        setTimeout(pumpGrQueue, 120);
      });
    }
  }

  function renderFractionalStarsHtml(avg, uid) {
    const val = Math.max(0, Math.min(5, Number(avg) || 0));
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const fill = Math.max(0, Math.min(1, val - (i - 1)));
      const gid = 'g_' + String(uid || 's').replace(/[^a-z0-9_]/gi, '') + '_' + i;
      const pct = Math.round(fill * 100);
      stars.push(
        '<span class="gr-star-svg" aria-hidden="true">'
        + '<svg viewBox="0 0 24 24">'
        + '<defs><linearGradient id="' + gid + '" x1="0%" y1="0%" x2="100%" y2="0%">'
        + '<stop offset="' + pct + '%" stop-color="#e59819"/>'
        + '<stop offset="' + pct + '%" stop-color="rgba(148,163,184,0.34)"/>'
        + '</linearGradient></defs>'
        + '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#' + gid + ')"/>'
        + '</svg></span>'
      );
    }
    return '<span class="gr-stars-lg">' + stars.join('') + '</span>';
  }

  function getBookReadingProgressInfo(book, matchesOpt) {
    if (!book) return null;
    const tel = resolveTelemetryForBook(book, state.readerTelemetry || {});
    const matches = Array.isArray(matchesOpt) ? matchesOpt : findDownloadedMatches(book);
    let page = tel ? (Number(tel.page || tel.maxPage) || 0) : 0;
    let totalPages = tel ? (Number(tel.totalPages) || 0) : 0;
    let pct = 0;
    if (tel) {
      const rp = Number(tel.pct != null ? tel.pct : (tel.maxPct != null ? tel.maxPct : 0));
      pct = rp > 1 ? Math.round(rp) : (rp > 0 ? Math.round(rp * 100) : 0);
    }
    if (!pct && matches.length && matches[0].hasReadProgress) {
      const m = String(matches[0].progressLabel || '').match(/(\d+)/);
      if (m) pct = Math.min(99, Math.max(2, Number(m[1])));
    }
    if (!totalPages) totalPages = Number(String(book.pages || '').replace(/[^\d]/g, '')) || 220;
    if (page > 0 && !pct) pct = Math.round((page / Math.max(page, totalPages)) * 100);
    if (pct > 0 && !page) page = Math.max(1, Math.round((pct / 100) * totalPages));
    if (page <= 0 && pct <= 0) return null;
    totalPages = Math.max(page || 1, totalPages);
    pct = Math.max(2, Math.min(100, pct));
    return {
      page,
      totalPages,
      pct,
      remainingPages: Math.max(0, totalPages - page),
    };
  }

  function shelfLabelAr(st) {
    if (st === 'reading') return 'قيد القراءة حالياً';
    if (st === 'read') return 'أتممت قراءته';
    if (st === 'want') return 'أرغب في قراءته';
    return 'إضافة إلى رفوفي';
  }

  function getBookShelfStatus(book) {
    if (!book) return '';
    return (state.bookShelfMap && state.bookShelfMap[book.id]) || '';
  }

  let _cloudSyncTimer = null;
  function buildCloudSyncExtra() {
    return {
      bookShelfMap: state.bookShelfMap,
      bookMap: BOOK_MAP,
      readProgressMap: state.readProgressMap,
      knownBooks: CATS && CATS.CURATED ? CATS.CURATED : [],
    };
  }
  function scheduleCloudAutoSync() {
    const auth = SOCIAL && SOCIAL.getAuthState ? SOCIAL.getAuthState() : null;
    if (!auth || !auth.signedIn || auth.autoSync === false || !SOCIAL.isCloudConfigured()) return;
    if (_cloudSyncTimer) clearTimeout(_cloudSyncTimer);
    _cloudSyncTimer = setTimeout(() => {
      _cloudSyncTimer = null;
      SOCIAL.backupToCloud(buildCloudSyncExtra()).catch(() => {});
    }, 2200);
  }

  function setBookShelfStatus(book, shelf) {
    if (!book || !book.id) return;
    if (!state.bookShelfMap) state.bookShelfMap = {};
    if (!state.shelfBooksMeta) state.shelfBooksMeta = {};
    if (shelf) {
      state.bookShelfMap[book.id] = shelf;
      const comp = compactLiveBook(book);
      if (comp) state.shelfBooksMeta[book.id] = comp;
    } else {
      delete state.bookShelfMap[book.id];
      delete state.shelfBooksMeta[book.id];
    }
    saveJson('wq_book_shelf_v1', state.bookShelfMap);
    saveJson('wq_shelf_books_meta_v1', state.shelfBooksMeta);
    _myLibDirty = true;
    scheduleCloudAutoSync();
    if (shelf === 'reading' || shelf === 'want') {
      prewarmSavedBook(book);
    }
    if (typeof renderSaved === 'function') {
      renderSaved();
    }
  }

  // Fast, High-Precision Same-Category Similar Book Matcher (<1.2ms, O(1) cached)
  const _sameCatSimCache = new Map();
  function inferEffectiveBookCat(book) {
    if (!book) return 'novels_social_drama';
    if (book.cat && book.cat !== 'all') return book.cat;
    if (REC && REC.enrichBook) {
      const en = REC.enrichBook(book);
      if (en && en.cat && en.cat !== 'all') return en.cat;
    }
    const hay = ((book.title || '') + ' ' + (book.subCat || '') + ' ' + (book.summary || '')).toLowerCase();
    if (/جريم|قتل|تحقيق|غامض|غموض|أجاثا|agatha|sherlock|mystery|thriller|detective/.test(hay)) return 'mystery_classics';
    if (/نفس|تطوير|عادات|سلوك|إدراك|psychology|habit|mind|brain/.test(hay)) return 'psychology_habits';
    if (/طب|تشريح|جراح|علاج|سرير|medical|anatomy|neuro|clinical/.test(hay)) return 'medicine_neuro';
    if (/برمج|ذكاء اصطناعي|خوارزم|تقن|python|javascript|coding|software|algorithm|ai\b/.test(hay)) return 'tech_ai';
    if (/تسويق|اقتصاد|إدارة|مال|استثمار|business|marketing|finance|startup|strategy/.test(hay)) return 'marketing_strategy';
    if (/تاريخ|حضار|فلسف|سياس|history|philosophy|civilization/.test(hay)) return 'history_thought';
    if (/فلك|فيزياء|رياضيات|كيمياء|فضاء|science|physics|cosmos|biology/.test(hay)) return 'science_cosmos';
    return (book.lang === 'ar' || /[\u0600-\u06FF]/.test(book.title || '')) ? 'arabic_novels' : 'novels_social_drama';
  }

  function getAccurateSameCategoryBooks(seedBook, limitCount) {
    const cap = Math.max(1, limitCount || 6);
    if (!seedBook || !seedBook.title) return [];
    const effCat = inferEffectiveBookCat(seedBook);
    const cacheK = (seedBook.id || seedBook.title) + '|' + effCat + '|' + cap + '|' + (state.prefLang || 'both');
    if (_sameCatSimCache.has(cacheK)) return _sameCatSimCache.get(cacheK);

    const effBook = REC && REC.enrichBook ? REC.enrichBook(Object.assign({}, seedBook, { cat: effCat })) : seedBook;
    const seedNt = typeof normBookText === 'function' ? normBookText(seedBook.title || '') : '';
    const seedId = seedBook.id || '';
    const seedSub = String(effBook.subCat || '').toLowerCase();
    const seedAuth = S && S.cleanAuthorName ? S.cleanAuthorName(effBook.author || '').toLowerCase() : String(effBook.author || '').toLowerCase();
    const seedLang = effBook.lang || (/[\u0600-\u06FF]/.test(effBook.title || '') ? 'ar' : 'en');
    const seedPages = getBookPagesNum(effBook);
    const seedToks = new Set([
      ...((Array.isArray(effBook.microTags) ? effBook.microTags : []).map(t => String(t).toLowerCase())),
      ...((Array.isArray(effBook.tags) ? effBook.tags : []).map(t => String(t).toLowerCase())),
      ...(seedNt.split(' ').filter(w => w.length >= 3)),
    ]);

    const catBase = CATS.getByCat ? CATS.getByCat(effCat).slice(0, 140) : [];
    const catPackSim = (CATS && typeof CATS.getVaultSimilarBooks === 'function')
      ? CATS.getVaultSimilarBooks(seedBook, effCat, 55)
      : [];
    const catLive = (state.liveCache.catLive && Array.isArray(state.liveCache.catLive[effCat])) ? state.liveCache.catLive[effCat].slice(0, 40) : [];
    const rawCands = [...catLive, ...catBase, ...catPackSim];
    if (rawCands.length < cap * 2 && Array.isArray(CATS.CURATED)) {
      for (let i = 0; i < CATS.CURATED.length && rawCands.length < 180; i++) {
        if (CATS.CURATED[i] && CATS.CURATED[i].cat === effCat) rawCands.push(CATS.CURATED[i]);
      }
    }

    const catMeta = CATS.CATEGORIES && CATS.CATEGORIES.find(c => c.id === effCat);
    const catArName = (catMeta && catMeta.name) || 'نفس التصنيف';
    const dismissed = REC && REC.getDismissedMap ? REC.getDismissedMap() : {};
    const seenKeys = new Set();
    const scored = [];

    for (let i = 0; i < rawCands.length; i++) {
      const raw = rawCands[i];
      if (!raw || !raw.title || !isValidDisplayBook(raw)) continue;
      if (raw.id && raw.id === seedId) continue;
      const candNt = typeof normBookText === 'function' ? normBookText(raw.title || '') : raw.title.toLowerCase().trim();
      if (!candNt || (seedNt && (candNt === seedNt || (seedNt.length >= 5 && (candNt.includes(seedNt) || seedNt.includes(candNt)))))) continue;
      if (seenKeys.has(candNt)) continue;
      seenKeys.add(candNt);
      const bk = REC && REC.canonicalBookKey ? REC.canonicalBookKey(raw) : candNt;
      if (dismissed[bk]) continue;

      const nb = REC && REC.enrichBook ? REC.enrichBook(registerBook(raw)) : registerBook(raw);
      let sc = 100; // Base for exact same category
      let reason = 'نفس التصنيف • ' + catArName;

      if (nb.lang === seedLang) sc += 42;
      else if (state.prefLang !== 'both' && !matchesPrefLang(nb)) sc -= 60;

      const cSub = String(nb.subCat || '').toLowerCase();
      if (seedSub && cSub && (cSub === seedSub || cSub.includes(seedSub) || seedSub.includes(cSub))) {
        sc += 58;
        reason = 'نفس المجال • ' + (nb.subCat || catArName);
      }

      const cAuth = S && S.cleanAuthorName ? S.cleanAuthorName(nb.author || '').toLowerCase() : '';
      if (seedAuth && cAuth && seedAuth.length >= 3 && (cAuth === seedAuth || cAuth.includes(seedAuth) || seedAuth.includes(cAuth))) {
        sc += 28;
        if (!seedSub || cSub !== seedSub) reason = 'من أعمال نفس الكاتب في ' + catArName;
      }

      let sharedToks = 0;
      const candTags = [
        ...((Array.isArray(nb.microTags) ? nb.microTags : [])),
        ...((Array.isArray(nb.tags) ? nb.tags : [])),
        ...(candNt.split(' ')),
      ];
      for (let j = 0; j < candTags.length; j++) {
        const tg = String(candTags[j] || '').toLowerCase();
        if (tg.length >= 3 && seedToks.has(tg)) sharedToks++;
      }
      if (sharedToks > 0) sc += Math.min(48, sharedToks * 16);

      const pgDiff = Math.abs(getBookPagesNum(nb) - seedPages);
      if (pgDiff <= 90) sc += 14;
      else if (pgDiff <= 160) sc += 7;

      const fameSc = typeof scoreBookFame === 'function' ? scoreBookFame(nb) : 50;
      sc += fameSc * 0.12 + (Number(nb.grRating || 0) * 6);
      if (safeBookCoverUrl(nb)) sc += 8;

      scored.push({ book: nb, sc, reason, authorKey: cAuth });
    }

    scored.sort((a, b) => b.sc - a.sc);
    const out = [];
    const authCounts = {};
    for (let i = 0; i < scored.length && out.length < cap; i++) {
      const item = scored[i];
      if (item.authorKey && item.authorKey !== 'مؤلف غير محدد') {
        authCounts[item.authorKey] = (authCounts[item.authorKey] || 0) + 1;
        if (authCounts[item.authorKey] > 1 && scored.length > cap + 2) continue;
      }
      const resBook = Object.assign({}, item.book, { _simBadge: item.reason, _recReason: item.reason });
      BOOK_MAP.set(resBook.id, Object.assign(BOOK_MAP.get(resBook.id) || {}, { _simBadge: item.reason }));
      out.push(resBook);
    }

    if (_sameCatSimCache.size >= 80) _sameCatSimCache.delete(_sameCatSimCache.keys().next().value);
    _sameCatSimCache.set(cacheK, out);
    return out;
  }

  // Lazy Viewport Real-Cover Hydrator (max 2 concurrent HTTP lookups for visible un-covered cards)
  const covQueue = [];
  const covPendingIds = new Set();
  let covWorkers = 0;

  function applyCoverToCardDom(bookId, url) {
    if (!bookId || !url) return;
    const incomingIsScan = isLowPriorityScanCover(url);
    document.querySelectorAll('.bcard[data-book-id="' + CSS.escape(bookId) + '"] .bcover').forEach(slot => {
      if (!incomingIsScan) slot.removeAttribute('data-cov-needed');
      const existing = slot.querySelector('img');
      if (existing) {
        if (!incomingIsScan && isLowPriorityScanCover(existing.getAttribute('src') || existing.src)) {
          existing.style.opacity = '0';
          existing.src = url;
        }
        return;
      }
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .2s';
      img.onload = function () { window.__midadImgLoad(this); };
      img.onerror = function () { window.__midadImgErr(this); };
      img.src = url;
      const overlayEl = slot.querySelector('.bcard-variants-badge, .bcard-like');
      if (overlayEl) slot.insertBefore(img, overlayEl);
      else slot.appendChild(img);
    });
  }

  function pumpCovQueue() {
    if (_bootWarm || _isMainScrolling || state.currentModalBook) return;
    if (!S || typeof S.resolveBookCover !== 'function') return;
    if (state.tab === 'downloads') return;
    while (covWorkers < 2 && covQueue.length) {
      const bookId = covQueue.shift();
      const b = BOOK_MAP.get(bookId);
      if (!b || hasOfficialCoverUrl(b) || COVER_MISS.has(bookId) || !document.querySelector('.bcard[data-book-id="' + CSS.escape(bookId) + '"]')) {
        covPendingIds.delete(bookId);
        continue;
      }
      covWorkers++;
      S.resolveBookCover(b).then(url => {
        if (isSafeCoverForBook(b, url) && !isLowPriorityScanCover(url)) {
          b.cover = url;
          setBookCoverCache(b, url);
          applyCoverToCardDom(b.id, url);
        } else {
          rememberCoverMiss(b.id);
        }
      }).catch(() => {}).finally(() => {
        covWorkers--;
        covPendingIds.delete(bookId);
        pumpCovQueue();
      });
    }
  }

  const covObserver = (typeof IntersectionObserver !== 'undefined')
    ? new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const slot = en.target;
        covObserver.unobserve(slot);
        const card = slot.closest('.bcard');
        const id = card && card.dataset.bookId;
        if (!id || covPendingIds.has(id) || COVER_MISS.has(id)) continue;
        const b = BOOK_MAP.get(id);
        if (!b || hasOfficialCoverUrl(b)) continue;
        covPendingIds.add(id);
        covQueue.push(id);
      }
      pumpCovQueue();
    }, { rootMargin: '240px' })
    : null;

  const grObserver = (typeof IntersectionObserver !== 'undefined')
    ? new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const card = en.target;
        grObserver.unobserve(card);
        const id = card.dataset && card.dataset.bookId;
        if (!id || grPendingIds.has(id) || GR_MISS.has(id)) continue;
        const b = BOOK_MAP.get(id);
        if (!b || b.grRating > 0) continue;
        grPendingIds.add(id);
        grQueue.push(id);
      }
      pumpGrQueue();
    }, { rootMargin: '180px' })
    : null;

  function observeLazyCovers(container) {
    if (!container) return;
    if (covObserver) container.querySelectorAll('.bcover[data-cov-needed="1"]').forEach(el => covObserver.observe(el));
    if (grObserver) container.querySelectorAll('.bcard[data-gr-needed="1"]').forEach(el => grObserver.observe(el));
  }

  function skeletonCardsHtml(count) {
    let html = '';
    for (let i = 0; i < (count || 8); i++) {
      html += '<div class="bcard-skel" aria-hidden="true">'
        + '<div class="skel-cov"></div>'
        + '<div style="padding:10px;display:flex;flex-direction:column;gap:7px">'
        + '<div class="skel-line w75"></div>'
        + '<div class="skel-line w50"></div>'
        + '</div></div>';
    }
    return html;
  }

  function syncAllLikeButtonsForBook(bookId) {
    if (!bookId) return;
    const nowLiked = isLiked(bookId);
    document.querySelectorAll('[data-like-id="' + CSS.escape(bookId) + '"]').forEach(btn => {
      btn.classList.toggle('on', nowLiked);
      btn.innerHTML = nowLiked ? SVG.heartFill : SVG.heart;
    });
    if ($('modalLike') && state.currentModalBook && state.currentModalBook.id === bookId) {
      $('modalLike').classList.toggle('like-on', nowLiked);
    }
  }

  function renderCards(container, books) {
    if (!container) return;
    const gen = (container._renderGen = (container._renderGen || 0) + 1);
    if (!books || !books.length) {
      container.innerHTML = '';
      return;
    }
    const FIRST = KTB.isAndroid() ? 12 : 20;
    const CHUNK = 16;
    if (books.length <= FIRST) {
      container.innerHTML = books.map((b, i) => cardHtml(b, i)).join('');
      observeLazyCovers(container);
      return;
    }
    container.innerHTML = books.slice(0, FIRST).map((b, i) => cardHtml(b, i)).join('');
    observeLazyCovers(container);
    let idx = FIRST;
    const step = () => {
      if (container._renderGen !== gen || !container.isConnected) return;
      const slice = books.slice(idx, idx + CHUNK);
      if (slice.length) {
        appendCards(container, slice);
        idx += CHUNK;
        if (idx < books.length) requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  function appendCards(container, newBooks) {
    if (!container || !newBooks || !newBooks.length) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = newBooks.map(b => cardHtml(b, -1)).join('');
    const added = Array.from(tpl.content.querySelectorAll('.bcover[data-cov-needed="1"]'));
    container.appendChild(tpl.content);
    if (covObserver) added.forEach(el => covObserver.observe(el));
  }

  // Global Event Delegation for ALL book cards, Like hearts, and Author links (ultra-fast!)
  document.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('[data-like-id]');
    if (likeBtn) {
      e.stopPropagation();
      const book = BOOK_MAP.get(likeBtn.dataset.likeId);
      if (book) toggleLike(book);
      return;
    }
    const quickDlBtn = e.target.closest('[data-quick-dl]');
    if (quickDlBtn) {
      e.stopPropagation();
      const book = BOOK_MAP.get(quickDlBtn.dataset.quickDl);
      if (book) quickDownloadBook(book, quickDlBtn);
      return;
    }
    const quickReadBtn = e.target.closest('[data-quick-read]');
    if (quickReadBtn) {
      e.stopPropagation();
      const book = BOOK_MAP.get(quickReadBtn.dataset.quickRead);
      if (book) openReadOrPickCopy(book);
      return;
    }
    const serBtn = e.target.closest('[data-open-series]');
    if (serBtn) {
      e.stopPropagation();
      const sk = serBtn.dataset.openSeries;
      if (sk) openSeriesInDiscover(sk);
      return;
    }
    const authBtn = e.target.closest('[data-author]');
    if (authBtn) {
      e.stopPropagation();
      const authorName = authBtn.dataset.author;
      if (authorName) openAuthorHub(authorName);
      return;
    }
    const card = e.target.closest('.bcard[data-book-id]');
    if (card) {
      const book = BOOK_MAP.get(card.dataset.bookId);
      if (book) openBookDetail(book);
    }
  });

  // ------------------------------------------------------------------ Taste Engine & Like Recommendations
  function recordTaste(book, weight) {
    if (!book) return;
    const w = weight || 1;
    if (book.cat) {
      state.taste.cats[book.cat] = (state.taste.cats[book.cat] || 0) + w;
    }
    const ca = S.cleanAuthorName(book.author);
    if (ca && ca !== 'مؤلف غير محدد') {
      state.taste.authors[ca] = (state.taste.authors[ca] || 0) + w;
    }
    (book.tags || []).forEach(tg => {
      const k = String(tg).toLowerCase();
      state.taste.tags[k] = (state.taste.tags[k] || 0) + w * 0.8;
    });
    saveJson('wq_taste', state.taste);
  }

  const FAMOUS_AUTHORS_RE = /نجيب محفوظ|أجاثا كريستي|دوستويفسكي|أحمد خالد توفيق|محمد طه|طه حسين|ابن خلدون|غسان كنفاني|جبران|علي الوردي|مصطفى محمود|فيكتور فرانكل|جيمس كلير|روبرت غرين|كانيمان|رضوى عاشور|يوسف زيدان|سعود السنعوسي|أورويل|ستيفن كوفي|ديورانت|بيغوفيتش|الكواكبي|ألكسندر دوما|كافكا|كامو|أحمد مراد|يوسف الحسني|Sherlock|Agatha|Dostoevsky|Clear|Frankl|Netter|Guyton|Gray|Drake/i;

  function scoreBookFame(b) {
    if (!b) return 0;
    let sc = Number(b.fame || 0) * 0.45;
    if (String(b.id || '').startsWith('cur_') && !b._fromVault) sc += 18;
    else if (b._fromVault) sc += 14;
    if (FAMOUS_AUTHORS_RE.test((b.author || '') + ' ' + (b.title || ''))) sc += 26;
    if (safeBookCoverUrl(b)) sc += 36;
    if (!b._fromVault && (b.desc || b.summary || '').length > 25) sc += 8;
    if (b.dlUrl) sc += 12;
    return sc;
  }

  function tasteJitter(b, seed) {
    if (!seed || !b) return 0;
    const key = String(b.id || b.title || '');
    let h = (Number(seed) || 1) * 2654435761;
    for (let i = 0; i < key.length; i++) {
      h = ((h << 5) - h + key.charCodeAt(i)) | 0;
    }
    return ((h >>> 0) % 43);
  }

  function scoreBookByTaste(b) {
    let sc = 0;
    if (b.cat && Array.isArray(state.prefCats) && state.prefCats.includes(b.cat)) sc += 6.0;
    if (b.cat && state.taste.cats[b.cat]) sc += state.taste.cats[b.cat] * 1.4;
    const ca = S.cleanAuthorName(b.author);
    if (ca && state.taste.authors[ca]) sc += state.taste.authors[ca] * 1.8;
    (b.tags || []).forEach(tg => {
      const w = state.taste.tags[String(tg).toLowerCase()];
      if (w) sc += w;
    });
    return sc;
  }

  function buildOwnedKeysSet() {
    const owned = new Set();
    if (!REC) return owned;
    const addTitle = (t) => {
      const k = REC.canonicalBookKey(t);
      if (k) owned.add(k);
    };
    (state.downloads || []).forEach(d => { if (d && d.status === 'done') addTitle(d.title || d.fileName); });
    (state.localBooks || []).forEach(l => { if (l) addTitle(l.title || l.fileName); });
    (state.deviceBooks || []).forEach(dv => { if (dv) addTitle(dv.title || dv.fileName); });
    (state.cloudLibrary || []).forEach(c => { if (c) addTitle(c.title); });
    return owned;
  }

  let _vaultLoadPromise = null;
  function ensureVaultLoaded() {
    if (!CATS || typeof CATS.loadVault !== 'function' || CATS.VAULT_READY) return Promise.resolve();
    if (_vaultLoadPromise) return _vaultLoadPromise;
    _vaultLoadPromise = CATS.loadVault().then(() => {
      _suggestDictCache = { sig: '', list: [] };
      _similarCache.clear();
      _sameCatSimCache.clear();
      if (state.tab === 'discover') requestAnimationFrame(() => renderDiscover());
      if (state.tab === 'home') requestAnimationFrame(() => renderHomeGrid());
    }).catch(() => { _vaultLoadPromise = null; });
    return _vaultLoadPromise;
  }

  function getHomeUniversePool() {
    const isAnd = Boolean(KTB && KTB.isAndroid && KTB.isAndroid());
    const maxCurated = isAnd ? 420 : 850;
    const curated = Array.isArray(CATS.CURATED) ? CATS.CURATED : [];
    const picked = [];
    const seenIds = new Set();
    const pushItem = (b) => {
      if (!b || !b.title) return;
      const k = b.id || b.title;
      if (seenIds.has(k)) return;
      seenIds.add(k);
      picked.push(b);
    };
    const curatedCap = Math.floor(maxCurated * 0.55);
    for (let i = 0; i < curated.length && picked.length < curatedCap; i++) {
      const b = curated[i];
      if (b && !b._fromVault) pushItem(b);
    }
    const prefList = Array.isArray(state.prefCats) && state.prefCats.length ? state.prefCats : [];
    const activeIntent = REC && typeof REC.analyzeActiveIntent === 'function' ? REC.analyzeActiveIntent() : null;
    if (activeIntent && activeIntent.hasActiveIntent && CATS) {
      if (typeof CATS.searchCatalog === 'function') {
        for (const sq of (activeIntent.recentSearches || []).slice(-2).reverse()) {
          const hits = CATS.searchCatalog(sq, { lang: state.prefLang === 'both' ? '' : state.prefLang, limit: 16 });
          for (let i = 0; i < hits.length && picked.length < maxCurated; i++) pushItem(hits[i]);
        }
      }
      if (typeof CATS.getVirtualSampleForCat === 'function') {
        for (const ic of (activeIntent.topCats || []).slice(0, 3)) {
          const vHits = CATS.getVirtualSampleForCat(ic, 'all', 34, state.tasteRotation);
          for (let i = 0; i < vHits.length && picked.length < maxCurated; i++) {
            if (matchesPrefLang(vHits[i])) pushItem(vHits[i]);
          }
        }
      }
    }
    if (prefList.length && CATS.getByCat) {
      let prefAdded = 0;
      for (const cid of prefList) {
        const arr = CATS.getByCat(cid) || [];
        for (let i = 0; i < arr.length && prefAdded < 90 && picked.length < Math.floor(maxCurated * 0.72); i++) {
          const prevLen = picked.length;
          pushItem(arr[i]);
          if (picked.length > prevLen) prefAdded++;
        }
        if (typeof CATS.getVirtualSampleForCat === 'function' && picked.length < Math.floor(maxCurated * 0.85)) {
          const vp = CATS.getVirtualSampleForCat(cid, 'all', 20, state.tasteRotation + 1);
          for (const vb of vp) if (matchesPrefLang(vb)) pushItem(vb);
        }
      }
    }
    if (CATS && typeof CATS.getVirtualSampleForCat === 'function' && picked.length < maxCurated) {
      const genV = CATS.getVirtualSampleForCat('all', 'all', Math.min(120, maxCurated - picked.length), state.tasteRotation);
      for (const vb of genV) {
        if (matchesPrefLang(vb)) pushItem(vb);
      }
    }
    for (let i = 0; i < curated.length && picked.length < maxCurated; i++) {
      pushItem(curated[i]);
    }
    const extraCatLive = Object.values(state.liveCache.catLive || {}).flat();
    return [...picked, ...state.liveCache.trending, ...state.liveCache.homeGrid, ...state.liveCache.ar, ...state.liveCache.en, ...extraCatLive];
  }

  function getFullUniversePool() {
    const extraCatLive = Object.values(state.liveCache.catLive || {}).flat();
    return [...CATS.CURATED, ...state.liveCache.trending, ...state.liveCache.homeGrid, ...state.liveCache.ar, ...state.liveCache.en, ...extraCatLive];
  }

  function syncTelemetryAndSignals() {
    try {
      const latest = KTB.getReaderTelemetry ? KTB.getReaderTelemetry() : null;
      if (latest && typeof latest === 'object' && Object.keys(latest).length) {
        state.readerTelemetry = Object.assign({}, state.readerTelemetry || {}, latest);
      }
      if (HABIT && HABIT.syncFromTelemetry) {
        HABIT.syncFromTelemetry(state.readerTelemetry || {});
      }
      if (!REC) return false;
      return REC.ingestReaderTelemetry(state.readerTelemetry || {}, getHomeUniversePool());
    } catch (_) {
      return false;
    }
  }

  function getHomeFeedAllocations(force) {
    if (!REC) return null;
    if (!force && state._lastHomeAlloc) return state._lastHomeAlloc;
    state._lastHomeAlloc = REC.buildHomeAllocations({
      pool: getHomeUniversePool(),
      ownedKeys: buildOwnedKeysSet(),
      telemetryMap: state.readerTelemetry || {},
      likedBooks: state.liked || [],
      bookmarks: state.bookmarks || [],
      shelfMap: state.bookShelfMap || {},
      readProgressMap: state.readProgressMap || {},
      baseTasteSeed: state.taste || CATS.TABLET_TASTE_SEED,
      prefCats: state.prefCats || [],
      timeMode: state.recTimeMode || 'auto',
      rotation: state.tasteRotation || 0,
      prefLength: state.prefLength || 'all',
      matchesPref: matchesPrefLang,
      fameFn: scoreBookFame,
    });
    return state._lastHomeAlloc;
  }

  function refreshRecommendationShelves(opts) {
    const o = opts || {};
    if (!o.keepAlloc) state._lastHomeAlloc = null;
    renderHero();
    renderCompanionWidget();
    renderHomeGrid();
    renderTrendingShelf();
    if (!o.keepAlloc && CATS && CATS.VAULT_READY && state._lastHomeAlloc) {
      saveHomeSnapshot(state._lastHomeAlloc);
    }
    if (state.tab === 'discover') renderDiscover();
    if (state.currentModalBook && !$('bookModal').classList.contains('hidden')) {
      renderDetailSimilar(state.currentModalBook);
    }
    if (o.recordImpressions && REC && state._lastHomeAlloc) {
      const shown = [
        ...(state._lastHomeAlloc.personal70 || []).slice(0, 12),
        ...(state._lastHomeAlloc.horizon20 || []).slice(0, 6),
        ...(state._lastHomeAlloc.explore10 || []).slice(0, 4),
      ];
      REC.recordImpressions(shown, Date.now(), { force: !!o.forceImpressions });
    }
  }

  const _similarCache = new Map();

  function toggleLike(book) {
    if (!book) return;
    if (KTB.haptic) KTB.haptic('light');
    const idx = state.liked.findIndex(x => x && (x.id === book.id || (book.localUri && x.localUri && x.localUri === book.localUri)));
    let nowLiked = false;
    let reg = book;
    if (idx >= 0) {
      const removed = state.liked.splice(idx, 1)[0];
      if (removed && removed.id && removed.id !== book.id) syncAllLikeButtonsForBook(removed.id);
      if (REC) REC.syncFavoriteSignal(book, false);
      KTB.toast('أُزيل من المفضلة');
    } else {
      reg = registerBook(book) || book;
      state.liked.unshift(reg);
      state.liked = state.liked.slice(0, 120);
      recordTaste(reg, 4);
      if (REC) REC.syncFavoriteSignal(reg, true);
      nowLiked = true;
      KTB.toast('تمت الإضافة إلى المفضلة — تظهر في صفحة المفضلة (+8 لإشارات الذوق)');
    }
    saveJson('wq_liked', state.liked);
    if (nowLiked) prewarmSavedBook(reg);
    syncAllLikeButtonsForBook(book.id);
    state._lastHomeAlloc = null;
    _similarCache.clear();
    if (state.tab === 'home') {
      renderLikedSimilarShelf();
    } else if (state.tab === 'saved') {
      renderSaved();
    }
    return nowLiked;
  }

  function getSimilarFromPool(seedBook) {
    if (!seedBook) return [];
    const sameCatPicks = getAccurateSameCategoryBooks(seedBook, 8);
    if (sameCatPicks.length >= 6) return sameCatPicks;
    const cacheKey = seedBook.id || seedBook.title || '';
    if (cacheKey && _similarCache.has(cacheKey)) return _similarCache.get(cacheKey);
    const seedCat = inferEffectiveBookCat(seedBook);
    const bridgeCats = (CATS.CROSS_DOMAIN_BRIDGES && CATS.CROSS_DOMAIN_BRIDGES[seedCat] || []).map(br => br.targetCat).filter(Boolean);
    const targetedParts = [];
    if (CATS.getByCat && seedCat && seedCat !== 'all') targetedParts.push(CATS.getByCat(seedCat));
    for (const bc of bridgeCats) {
      if (CATS.getByCat) targetedParts.push(CATS.getByCat(bc));
    }
    if (!targetedParts.length && CATS.CURATED) targetedParts.push(CATS.CURATED.slice(0, 600));
    const rawPool = [...targetedParts.flat(), ...state.liveCache.ar, ...state.liveCache.en];
    const pool = [];
    const seenIds = new Set();
    for (const raw of rawPool) {
      if (!raw) continue;
      const bid = raw.id || (raw.title ? slug(raw.title) : '');
      if (bid && seenIds.has(bid)) continue;
      if (bid) seenIds.add(bid);
      pool.push(raw);
      if (pool.length >= 1600) break;
    }
    let out = [];
    if (REC && REC.getSimilarBooks) {
      const alloc = getHomeFeedAllocations(false);
      const res = REC.getSimilarBooks(seedBook, pool, {
        limit: 8,
        ownedKeys: buildOwnedKeysSet(),
        profile: alloc ? alloc.profile : null,
        excludeOwned: false,
      });
      if (res.length) {
        out = res.map(x => Object.assign({}, x.book, { _recReason: x.reason, _recSector: 'personal' }));
      }
    }
    if (!out.length) {
      const ranked = [];
      for (const raw of pool.slice(0, 500)) {
        const nb = registerBook(raw);
        const sc = S.scoreSimilar(seedBook, nb);
        if (sc > 0) ranked.push({ sc, book: nb });
      }
      ranked.sort((a, b) => b.sc - a.sc);
      out = ranked.slice(0, 8).map(x => x.book);
    }
    if (cacheKey) {
      if (_similarCache.size >= 40) _similarCache.clear();
      _similarCache.set(cacheKey, out);
    }
    return out;
  }

  function renderLikedSimilarShelf() {
    const wrap = $('likedSimilarWrap');
    const shelf = $('likedSimilarShelf');
    if (!state.liked.length) {
      wrap.classList.add('hidden');
      return;
    }
    const anchor = state.liked[0];
    $('likedSimilarTitle').textContent = 'مشابه لكتاب أعجبك: ' + anchor.title.slice(0, 38);
    const matches = getSimilarFromPool(anchor);
    if (!matches.length) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    renderCards(shelf, matches);
  }

  function renderTimeCtxBar(timeCtx) {
    const bar = $('timeCtxBar');
    if (!bar) return;
    bar.querySelectorAll('[data-tmode]').forEach(btn => {
      const active = (state.recTimeMode || 'auto') === btn.dataset.tmode;
      btn.classList.toggle('on', active);
    });
    bar.title = timeCtx ? timeCtx.label : '';
  }

  function renderPersonalShelf() {
    if (state.homeMixFilter === 'personal' && state.homeCat === 'all') {
      renderHomeGrid();
    } else if (typeof renderHomeSmartMeta === 'function') {
      renderHomeSmartMeta(getHomeFeedAllocations(false));
    }
  }

  function renderHorizonShelf() {
    if (state.homeMixFilter === 'horizon' && state.homeCat === 'all') {
      renderHomeGrid();
    } else if (typeof renderHomeSmartMeta === 'function') {
      renderHomeSmartMeta(getHomeFeedAllocations(false));
    }
  }

  function toggleBookmark(book) {
    if (KTB.haptic) KTB.haptic('light');
    const idx = state.bookmarks.findIndex(x => x.id === book.id);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
      if (REC) REC.removeSignalsByDedupe('quote:' + REC.canonicalBookKey(book));
      KTB.toast('أُزيل من المحفوظة');
    } else {
      state.bookmarks.unshift(book);
      state.bookmarks = state.bookmarks.slice(0, 100);
      if (REC) REC.recordSignal(book, 'quote');
      KTB.toast('تم حفظ الكتاب وعلامة القراءة (+4 للترشيحات)');
    }
    saveJson('wq_bookmarks', state.bookmarks);
    state._lastHomeAlloc = null;
    if (state.tab === 'saved') renderSaved();
  }

  function pushHistory(book) {
    recordTaste(book, 1);
    state.history = [book, ...state.history.filter(x => x.id !== book.id)].slice(0, 60);
    saveJson('wq_history', state.history);
  }

  function resolveTelemetryForBook(book, telemetryMap) {
    if (!book || !telemetryMap) return null;
    const nt = typeof normBookText === 'function' ? normBookText(book.title || '') : '';
    const uriCandidates = new Set([book.localUri, book.uri].filter(Boolean).map(String));
    const matches = findDownloadedMatches(book);
    for (const m of matches) {
      if (m && m.uri) uriCandidates.add(String(m.uri));
    }
    let best = null;
    for (const [k, raw] of Object.entries(telemetryMap)) {
      if (!raw || typeof raw !== 'object') continue;
      const hitUri = uriCandidates.has(String(k)) || (raw.uri && uriCandidates.has(String(raw.uri)));
      const rawNt = typeof normBookText === 'function' ? normBookText(raw.title || '') : '';
      const hitTitle = nt && rawNt && (rawNt === nt || rawNt.includes(nt) || nt.includes(rawNt));
      if (hitUri || hitTitle) {
        if (!best || Number(raw.lastReadAt || 0) >= Number(best.lastReadAt || 0)) best = raw;
      }
    }
    return best;
  }

  function isValidDisplayBook(b) {
    if (S && typeof S.isAdultOrNsfwContent === 'function' && S.isAdultOrNsfwContent(b)) return false;
    if (S && typeof S.isGenuineBookItem === 'function') return S.isGenuineBookItem(b);
    if (!b || !b.title) return false;
    const t = String(b.title).trim();
    if (t.length < 2) return false;
    if (/^(بدون عنوان|untitled|document|book|unknown|null|undefined|pdf|epub)$/i.test(t)) return false;
    return true;
  }

  function firstValidCurated(predFn) {
    const cur = CATS.CURATED || [];
    for (let i = 0; i < cur.length; i++) {
      if (predFn(cur[i])) return cur[i];
    }
    return null;
  }

  function takeValidCurated(predFn, cap) {
    const cur = CATS.CURATED || [];
    const out = [];
    for (let i = 0; i < cur.length; i++) {
      if (predFn(cur[i])) {
        out.push(cur[i]);
        if (out.length >= cap) break;
      }
    }
    return out;
  }

  let _bookLookupIdx = null;
  let _bookLookupSig = '';
  function getBookLookupIndex() {
    const extraCatLive = Object.values(state.liveCache.catLive || {}).filter(Array.isArray);
    const sig = BOOK_MAP.size + '|' + (CATS.CURATED ? CATS.CURATED.length : 0) + '|' + state.liveCache.trending.length + '|' + state.liveCache.homeGrid.length + '|' + extraCatLive.length;
    if (_bookLookupIdx && _bookLookupSig === sig) return _bookLookupIdx;
    const byId = new Map();
    const byTitle = new Map();
    const smallList = [];
    const seenSmall = new Set();
    const indexBook = (b, addToSmall) => {
      if (!b || !isValidDisplayBook(b)) return;
      const idK = b.id ? String(b.id).toLowerCase() : '';
      if (idK && !byId.has(idK)) byId.set(idK, b);
      const nt = typeof normBookText === 'function' ? normBookText(b.title || '') : '';
      if (nt && !byTitle.has(nt)) byTitle.set(nt, b);
      if (addToSmall && !seenSmall.has(b)) {
        seenSmall.add(b);
        smallList.push({ b, nt });
      }
    };
    for (const b of BOOK_MAP.values()) indexBook(b, true);
    for (const arr of [state.liveCache.trending, state.liveCache.homeGrid, state.liveCache.ar, state.liveCache.en, ...extraCatLive]) {
      if (!Array.isArray(arr)) continue;
      for (const b of arr) indexBook(b, true);
    }
    if (Array.isArray(CATS.CURATED)) {
      const lim = Math.min(1200, CATS.CURATED.length);
      for (let i = 0; i < lim; i++) indexBook(CATS.CURATED[i], false);
    }
    _bookLookupIdx = { byId, byTitle, smallList };
    _bookLookupSig = sig;
    return _bookLookupIdx;
  }

  function findBookInPoolByTitleOrKey(rawEntry) {
    if (!rawEntry) return null;
    const idx = getBookLookupIndex();
    const rk = rawEntry.bookKey ? String(rawEntry.bookKey).toLowerCase() : '';
    if (rk && idx.byId.has(rk)) return idx.byId.get(rk);
    const nt = typeof normBookText === 'function' ? normBookText(rawEntry.title || '') : '';
    if (nt && idx.byTitle.has(nt)) return idx.byTitle.get(nt);
    if (nt) {
      for (let i = 0; i < idx.smallList.length; i++) {
        const entry = idx.smallList[i];
        if (entry.nt && (entry.nt.includes(nt) || nt.includes(entry.nt))) return entry.b;
      }
    }
    return null;
  }

  function getContinueReadingContext(alloc) {
    const telMap = state.readerTelemetry || {};
    const entries = Object.entries(telMap).map(([k, v]) => Object.assign({ _k: k }, v || {}))
      .filter(v => {
        if (!(v.title || v.bookKey || v.page > 0 || v.maxPage > 0)) return false;
        if (getCustomBookTitle(v._k, v.fileName, '')) return true;
        if (v.title && S && typeof S.isGenuineBookItem === 'function' && !S.isGenuineBookItem({ title: v.title, format: 'pdf' })) return false;
        return true;
      })
      .sort((a, b) => Number(b.lastReadAt || 0) - Number(a.lastReadAt || 0));

    let chosenTel = null;
    for (const e of entries) {
      const rp = Number(e.maxPct != null ? e.maxPct : e.pct) || 0;
      const pctNorm = rp > 1 ? rp : rp * 100;
      if (pctNorm < 97) { chosenTel = e; break; }
    }
    if (!chosenTel && entries.length) chosenTel = entries[0];

    let ownedFallbackBook = null;
    let ownedCopy = null;
    const hasAnyLocalBook = (state.downloads && state.downloads.length) || (state.localBooks && state.localBooks.length) || (state.deviceBooks && state.deviceBooks.length);
    if (!chosenTel && hasAnyLocalBook) {
      const pool = (CATS && Array.isArray(CATS.CURATED) ? CATS.CURATED.slice(0, 450) : []).filter(isValidDisplayBook);
      let bestTs = -1;
      for (const b of pool) {
        const ms = findDownloadedMatches(b);
        if (ms.length && ms[0].hasReadProgress && Number(ms[0].lastReadAt || 0) >= bestTs) {
          bestTs = Number(ms[0].lastReadAt || 0);
          ownedFallbackBook = b;
          ownedCopy = ms[0];
        }
      }
    }

    let currentBook = null;
    let page = 0;
    let totalPages = 0;
    let pct = 0;
    let hasActiveRead = false;

    if (chosenTel) {
      hasActiveRead = true;
      const matched = findBookInPoolByTitleOrKey(chosenTel);
      const validTitle = chosenTel.title && !/^(بدون عنوان|untitled|document|unknown|null|undefined)$/i.test(String(chosenTel.title).trim());
      const cleanTelTitle = validTitle && S && typeof S.cleanDisplayBookTitle === 'function'
        ? S.cleanDisplayBookTitle(chosenTel.title, chosenTel.author)
        : chosenTel.title;
      const dlMeta = lookupDlBookMeta(chosenTel._k, chosenTel.fileName, cleanTelTitle || '');
      const officialDlCov = (dlMeta && dlMeta.cover && !isLowPriorityScanCover(dlMeta.cover)) ? dlMeta.cover : '';
      const cachedHeroCov = COVER_CACHE[chosenTel.bookKey || ''] || '';
      const officialHeroCache = (cachedHeroCov && !isLowPriorityScanCover(cachedHeroCov)) ? cachedHeroCov : '';
      const localCov = officialDlCov || officialHeroCache || LOCAL_PDF_COVERS[chosenTel._k] || '';
      currentBook = matched || registerBook({
        id: chosenTel.bookKey || ('read_' + Math.abs(chosenTel._k.length * 997)),
        title: validTitle ? (cleanTelTitle || chosenTel.title) : ((dlMeta && dlMeta.title) || 'كتابك الحالي'),
        author: chosenTel.author || (dlMeta && dlMeta.author) || 'من قراءاتك الحالية',
        cat: chosenTel.cat || (dlMeta && dlMeta.cat) || 'selfdev',
        pages: Number(chosenTel.totalPages || 220),
        cover: localCov,
        lang: (dlMeta && dlMeta.lang) || (/[\u0600-\u06FF]/.test(chosenTel.title || '') ? 'ar' : 'en'),
        desc: 'كتاب تتابعه حالياً في قارئ مداد — واصل من الصفحة التي توقفت عندها.',
        localUri: /^content:\/\/|^file:\/\//i.test(chosenTel._k) ? chosenTel._k : '',
        fileName: chosenTel.fileName || '',
      });
      page = Math.max(1, Number(chosenTel.page || chosenTel.maxPage || 1));
      totalPages = Math.max(page, Number(chosenTel.totalPages || (currentBook && currentBook.pages) || 200));
      const rp = Number(chosenTel.pct != null ? chosenTel.pct : (chosenTel.maxPct != null ? chosenTel.maxPct : 0));
      pct = rp > 1 ? Math.round(rp) : (rp > 0 ? Math.round(rp * 100) : Math.round((page / Math.max(1, totalPages)) * 100));
      pct = Math.max(2, Math.min(100, pct));
    } else if (ownedFallbackBook) {
      hasActiveRead = true;
      currentBook = ownedFallbackBook;
      totalPages = Math.max(1, Number(currentBook.pages || 200));
      const lblMatch = String((ownedCopy && ownedCopy.progressLabel) || '').match(/(\d+)/);
      pct = lblMatch ? Math.min(99, Math.max(5, Number(lblMatch[1]))) : 24;
      page = Math.max(1, Math.round((pct / 100) * totalPages));
    } else {
      currentBook = (alloc && isValidDisplayBook(alloc.heroBook) && alloc.heroBook)
        || firstValidCurated(b => isValidDisplayBook(b) && matchesPrefLang(b))
        || firstValidCurated(isValidDisplayBook);
      totalPages = Math.max(1, Number((currentBook && currentBook.pages) || 220));
      page = 0;
      pct = 0;
    }

    const effCurCat = inferEffectiveBookCat(currentBook);
    const enrichedCurrent = (REC && REC.enrichBook ? REC.enrichBook(Object.assign({}, currentBook, { cat: effCurCat })) : currentBook);
    const sameCatMatches = getAccurateSameCategoryBooks(enrichedCurrent, 3);
    let nextBook = sameCatMatches[0] || null;
    if (!nextBook && alloc) {
      const curId = enrichedCurrent && enrichedCurrent.id;
      const curNt = typeof normBookText === 'function' ? normBookText((enrichedCurrent && enrichedCurrent.title) || '') : '';
      const isNotCur = b => isValidDisplayBook(b) && b.id !== curId && (!curNt || (typeof normBookText === 'function' ? normBookText(b.title) !== curNt : true));
      const pList = [...(alloc.personal70 || []), ...(alloc.horizon20 || []), ...(alloc.explore10 || [])].filter(isNotCur);
      nextBook = pList.find(b => b.cat === effCurCat && matchesPrefLang(b)) || pList.find(matchesPrefLang) || pList[0] || null;
    }

    return {
      hasActiveRead,
      currentBook: enrichedCurrent,
      nextBook: nextBook && REC && REC.enrichBook ? REC.enrichBook(nextBook) : nextBook,
      page,
      totalPages,
      pct,
      remainingPages: Math.max(0, totalPages - page),
      hook: HABIT && HABIT.getPositiveMotivationHook ? HABIT.getPositiveMotivationHook(enrichedCurrent, pct) : null,
      ownedCopy: ownedCopy || (enrichedCurrent ? findDownloadedMatches(enrichedCurrent)[0] || null : null),
      chosenTelUri: (chosenTel && chosenTel._k) ? String(chosenTel._k) : '',
      chosenTelFileName: (chosenTel && chosenTel.fileName) ? String(chosenTel.fileName) : '',
    };
  }

  let _autoOpenedOnBoot = false;
  let _awaitingAutoOpenDevice = false;

  function openContinueTargetBook(ctx) {
    const c = ctx || getContinueReadingContext(getHomeFeedAllocations(false));
    if (c && c.currentBook) {
      const matches = findDownloadedMatches(c.currentBook);
      if (matches.length) {
        if (c.chosenTelUri) {
          const exact = matches.find(m => m && String(m.uri) === String(c.chosenTelUri));
          if (exact) {
            openBookCopyInReader(exact.uri, exact.fileName, c.currentBook.title, c.currentBook);
            return true;
          }
        }
        openReadOrPickCopy(c.currentBook);
        return true;
      }
      const directUri = (c.chosenTelUri && /^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(c.chosenTelUri))
        ? c.chosenTelUri
        : (c.currentBook.localUri && /^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(c.currentBook.localUri) ? c.currentBook.localUri : '');
      if (directUri) {
        openBookCopyInReader(directUri, c.chosenTelFileName || c.currentBook.fileName || '', c.currentBook.title || '', c.currentBook);
        return true;
      }
      openBookDetail(c.currentBook);
      return true;
    }
    const habitState = (window.READING_HABIT && typeof window.READING_HABIT.getHabit === 'function')
      ? window.READING_HABIT.getHabit()
      : null;
    if (habitState && habitState.lastBookUri && /^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(habitState.lastBookUri)) {
      openBookCopyInReader(habitState.lastBookUri, habitState.lastBookFileName || '', habitState.lastBookTitle || '');
      return true;
    }
    if (habitState && habitState.lastBookTitle) {
      const needle = String(habitState.lastBookTitle).trim().toLowerCase();
      const localMatch = (state.localBooks || []).find(b => b && String(b.title || '').trim().toLowerCase() === needle)
        || [...BOOK_MAP.values()].find(b => b && String(b.title || '').trim().toLowerCase() === needle);
      if (localMatch) {
        if (localMatch.localUri) {
          openBookCopyInReader(localMatch.localUri, localMatch.fileName || '', localMatch.title || '', localMatch);
        } else {
          openBookDetail(localMatch);
        }
        return true;
      }
    }
    return false;
  }

  function findMostRecentProgressEntry() {
    const map = state.readProgressMap || {};
    let best = null;
    for (const [k, rec] of Object.entries(map)) {
      if (!rec || !/^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(k)) continue;
      const ts = Number(rec.lastReadAt || 0);
      if (!best || ts >= best.lastReadAt) {
        best = { uri: k, lastReadAt: ts };
      }
    }
    return best;
  }

  function tryAutoOpenLastBookOnBoot(fromDeviceScan) {
    if (_autoOpenedOnBoot || !state.autoOpenLastBook) return false;
    // Do not interrupt if user already opened a modal manually
    if (state.currentModalBook || ($('scribdReaderModal') && !$('scribdReaderModal').classList.contains('hidden'))) {
      _autoOpenedOnBoot = true;
      _awaitingAutoOpenDevice = false;
      return false;
    }
    const ctx = getContinueReadingContext(getHomeFeedAllocations(false));
    const recentProg = findMostRecentProgressEntry();
    const ctxTs = ctx && ctx.hasActiveRead
      ? Number((ctx.ownedCopy && ctx.ownedCopy.lastReadAt) || (ctx.chosenTelUri && state.readerTelemetry && state.readerTelemetry[ctx.chosenTelUri] && state.readerTelemetry[ctx.chosenTelUri].lastReadAt) || 0)
      : 0;
    if (recentProg && (!ctx || !ctx.hasActiveRead || recentProg.lastReadAt > ctxTs)) {
      _autoOpenedOnBoot = true;
      _awaitingAutoOpenDevice = false;
      openBookCopyInReader(recentProg.uri, '', '');
      return true;
    }
    if (ctx && ctx.hasActiveRead && ctx.currentBook) {
      const matches = findDownloadedMatches(ctx.currentBook);
      const hasDirectUri = Boolean(
        (ctx.chosenTelUri && /^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(ctx.chosenTelUri))
        || (ctx.currentBook.localUri && /^(content:\/\/|file:\/\/|scribd:\/\/)/i.test(ctx.currentBook.localUri))
      );
      if (matches.length || hasDirectUri) {
        _autoOpenedOnBoot = true;
        _awaitingAutoOpenDevice = false;
        return openContinueTargetBook(ctx);
      }
      if (!fromDeviceScan && KTB.isAndroid() && KTB.scanDeviceBooks) {
        _awaitingAutoOpenDevice = true;
        return false;
      }
      _autoOpenedOnBoot = true;
      _awaitingAutoOpenDevice = false;
      openBookDetail(ctx.currentBook);
      return true;
    }
    return false;
  }

  function setHeroFocusMode(mode) {
    const valid = (mode === 'continue_next' || mode === 'discovery') ? mode : 'continue_only';
    state.heroFocusMode = valid;
    state.showContinueHero = valid !== 'discovery';
    localStorage.setItem('wq_hero_focus_mode', valid);
    localStorage.setItem('wq_show_continue_hero', valid === 'discovery' ? '0' : '1');
  }

  function syncTopStreakBadge(evState) {
    const pill = $('btnTopStreak');
    const cnt = $('topStreakCount');
    const ev = evState || (HABIT && HABIT.evaluateState ? HABIT.evaluateState() : null);
    if (!pill || !ev) return;
    if (cnt) cnt.textContent = String(ev.streak || 0);
    pill.classList.remove('mood-eager', 'mood-angry', 'mood-frozen', 'mood-completed');
    pill.classList.add('mood-' + (ev.mood || 'eager'));
    pill.title = 'ورد اليوم: ' + (ev.pagesToday || 0) + ' من ' + (ev.dailyGoalPages || 15) + ' صفحة — سلسلة ' + (ev.streak || 0) + ' يوم';
  }

  function renderCompanionWidget(targetHostId) {
    const host = $(targetHostId || 'socialHabitHost') || $('socialHabitHost') || $('homeCompanionHost');
    if (!HABIT) return;
    const ev = HABIT.evaluateState();
    syncTopStreakBadge(ev);
    if (!host) return;
    const ctx = getContinueReadingContext(getHomeFeedAllocations(false));
    const goalOptions = [10, 20, 30, 50, 75, 100];
    const presetsHtml = goalOptions.map(g =>
      '<button type="button" class="comp-goal-pill' + (ev.dailyGoalPages === g ? ' on' : '') + '" data-goal-pages="' + g + '">' + g + ' ص</button>'
    ).join('');
    const moodBtns = [
      { id: 'auto', label: 'تلقائي' },
      { id: 'eager', label: 'متحمس' },
      { id: 'angry', label: 'غاضب' },
      { id: 'frozen', label: 'متجمد' },
      { id: 'completed', label: 'منجز' },
    ].map(m =>
      '<button type="button" class="comp-mood-chip' + (ev.previewMood === m.id ? ' on' : '') + '" data-mood-preview="' + m.id + '">' + m.label + '</button>'
    ).join('');

    const freezeHtml = (ev.mood === 'frozen' && ev.freezesAvailable > 0)
      ? '<button type="button" id="btnThawWithFreeze" class="btn emerald sm comp-thaw-btn">' + SVG.snowflake + '<span>ذوّب الجليد (' + ev.freezesAvailable + ')</span></button>'
      : '<span class="comp-freeze-pill" title="دروع حماية السلسلة">' + SVG.snowflake + '<span>' + ev.freezesAvailable + ' درع</span></span>';

    const taskNote = ev.mood === 'completed'
      ? 'تم إنجاز هدف اليوم'
      : (ev.mood === 'frozen'
        ? ('تجمّدت أمس — اقرأ ' + ev.thawRemaining + ' ص')
        : ('متبقي ' + ev.remainingPages + ' ص • ' + ev.reminderTimeStr));

    host.innerHTML = ''
      + '<section class="companion-card compact mood-' + esc(ev.mood) + (state.habitConfigOpen ? ' config-open' : '') + '" id="homeCompanionCard" data-mood="' + esc(ev.mood) + '">'
      + '<div class="comp-top-bar">'
      + '<span class="comp-mood-badge mood-' + esc(ev.mood) + '" id="compMoodBadge">' + esc(ev.badgeLabel) + '</span>'
      + '<div class="comp-top-chips">'
      + '<span class="comp-streak-pill" id="compStreakPill">' + SVG.flame + '<strong>' + ev.streak + '</strong><span>يوم</span></span>'
      + freezeHtml
      + '<button type="button" class="icon-btn sm comp-gear-btn" id="btnToggleHabitConfig" aria-label="ضبط مهمة القراءة" title="ضبط هدف الصفحات والتذكير">' + SVG.sliders + '</button>'
      + '</div></div>'
      + '<div class="comp-hero-row">'
      + '<button type="button" class="comp-mascot-btn" id="btnCompanionMascot" title="اضغط للتفاعل مع رفيق مداد">' + HABIT.getMascotSvg(ev.mood) + '</button>'
      + '<div class="comp-speech-col">'
      + '<div class="comp-quip-bubble" id="compQuipText">' + esc(ev.quip) + '</div>'
      + '<div class="comp-task-box">'
      + '<div class="comp-task-head"><span>مهمة اليوم</span><strong id="compTaskCounter">صفحة ' + ev.pagesToday + ' من ' + ev.dailyGoalPages + ' (' + ev.progressPct + '%)</strong></div>'
      + '<div class="comp-prog-track"><div class="comp-prog-fill" style="width:' + ev.progressPct + '%"></div></div>'
      + '<div class="comp-task-sub" id="compTaskNote">' + esc(taskNote) + '</div>'
      + '</div></div></div>'
      + '<div class="comp-actions-row">'
      + '<button type="button" class="btn glass sm" id="btnLogPage1">' + SVG.check + '<span>+1 ص</span></button>'
      + '<button type="button" class="btn emerald sm" id="btnLogPage5">' + SVG.flame + '<span>+5 صفحات</span></button>'
      + '<button type="button" class="btn glass sm" id="btnLogPage10"><span>+10 ص</span></button>'
      + (ev.mood === 'completed' ? '<button type="button" class="btn emerald sm" id="btnOpenPostReadFromHabit"><span>🎉 تشجيع الأصدقاء</span></button>' : '')
      + '</div>'
      + '<div class="comp-config-drawer' + (state.habitConfigOpen ? '' : ' hidden') + '" id="compConfigDrawer">'
      + '<div class="comp-cfg-grp"><span class="comp-cfg-lbl">هدف الصفحات اليومي (أي عدد حتى 1000):</span><div class="comp-goal-pills">' + presetsHtml
      + '<input type="number" id="compGoalCustomInput" class="comp-num-inp" min="1" max="1000" value="' + ev.dailyGoalPages + '" aria-label="عدد صفحات مخصص"/>'
      + '<button type="button" class="btn glass sm" id="btnSaveCustomGoal">حفظ</button></div></div>'
      + '<div class="comp-cfg-grp comp-cfg-row"><label class="comp-cfg-lbl" for="compReminderTime">' + SVG.bell + '<span>التذكير (' + (ev.notifFrequency || 3) + '× يومياً):</span></label>'
      + '<input type="time" id="compReminderTime" class="comp-time-inp" value="' + esc(ev.reminderTimeStr) + '"/>'
      + '<button type="button" class="btn glass sm' + (ev.notificationsEnabled ? ' on' : '') + '" id="btnToggleHabitNotif">' + (ev.notificationsEnabled ? 'مفعّل' : 'متوقف') + '</button>'
      + '<button type="button" class="btn glass sm" id="btnTestHabitNotif">اختبار</button></div>'
      + '<div class="comp-cfg-grp"><span class="comp-cfg-lbl">وتيرة الإشعارات اليومية:</span><div class="comp-preview-row">'
      + [1, 2, 3].map(f => '<button type="button" class="btn glass sm' + ((ev.notifFrequency || 3) === f ? ' on' : '') + '" data-comp-freq="' + f + '">' + (f === 1 ? 'مرة' : (f === 2 ? 'مرتين' : '3 مرات')) + '</button>').join('')
      + '</div></div>'
      + '<div class="comp-cfg-grp"><span class="comp-cfg-lbl">معاينة تفاعل الرفيق:</span><div class="comp-preview-row">' + moodBtns + '</div></div>'
      + '</div></section>';

    const bookStub = (ctx && ctx.currentBook) ? {
      id: ctx.currentBook.id,
      title: ctx.currentBook.title,
      author: ctx.currentBook.author,
      page: ctx.page || 1,
      totalPages: ctx.totalPages || ctx.currentBook.pages || 200,
    } : null;

    if ($('btnCompanionMascot')) {
      $('btnCompanionMascot').onclick = () => {
        const nextEv = HABIT.cycleMascotQuip();
        renderCompanionWidget();
        KTB.toast(nextEv.badgeLabel + ': ' + nextEv.quip);
      };
    }
    if ($('btnToggleHabitConfig')) {
      $('btnToggleHabitConfig').onclick = () => {
        state.habitConfigOpen = !state.habitConfigOpen;
        renderCompanionWidget();
      };
    }
    const handleManualLogResult = (nextEv, addedPages) => {
      if (KTB.haptic) KTB.haptic(addedPages >= 5 ? 'medium' : 'light');
      renderHero();
      renderCompanionWidget();
      const celKey = 'wq_wird_cel_' + nextEv.today;
      if (nextEv.mood === 'completed' && !localStorage.getItem(celKey)) {
        try { localStorage.setItem(celKey, '1'); } catch (_) {}
        KTB.toast('أنجزت مهمة اليوم بالكامل! سلسلتك الآن ' + nextEv.streak + ' يوم 🎉');
        setTimeout(() => {
          if (typeof openPostReadCelebration === 'function') {
            openPostReadCelebration({ ev: nextEv, currentBook: bookStub, justFinishedWird: true });
          }
        }, 280);
      } else {
        KTB.toast(nextEv.mood === 'completed'
          ? ('أحسنت! الإجمالي اليوم ' + nextEv.pagesToday + '/' + nextEv.dailyGoalPages)
          : ('تم تسجيل +' + addedPages + ' ص • متبقي ' + nextEv.remainingPages + ' صفحة'));
      }
    };
    if ($('btnLogPage1')) {
      $('btnLogPage1').onclick = () => handleManualLogResult(HABIT.logPagesRead(1, bookStub), 1);
    }
    if ($('btnLogPage5')) {
      $('btnLogPage5').onclick = () => handleManualLogResult(HABIT.logPagesRead(5, bookStub), 5);
    }
    if ($('btnLogPage10')) {
      $('btnLogPage10').onclick = () => handleManualLogResult(HABIT.logPagesRead(10, bookStub), 10);
    }
    if ($('btnOpenPostReadFromHabit')) {
      $('btnOpenPostReadFromHabit').onclick = () => {
        if ($('habitModal')) $('habitModal').classList.add('hidden');
        if (typeof openPostReadCelebration === 'function') {
          openPostReadCelebration({ ev, currentBook: bookStub, justFinishedWird: true });
        }
      };
    }
    if ($('btnThawWithFreeze')) {
      $('btnThawWithFreeze').onclick = () => {
        if (HABIT.activateFreezeShield()) {
          renderCompanionWidget();
          KTB.toast('تم تفعيل درع التجميد وذوبان الجليد — سلسلتك آمنة!');
        }
      };
    }
    host.querySelectorAll('[data-goal-pages]').forEach(btn => {
      btn.onclick = () => {
        HABIT.updateConfig({ dailyGoalPages: Number(btn.dataset.goalPages) });
        renderCompanionWidget();
        KTB.toast('تم تحديد هدف القراءة اليومي: ' + btn.dataset.goalPages + ' صفحة');
      };
    });
    if ($('btnSaveCustomGoal') && $('compGoalCustomInput')) {
      $('btnSaveCustomGoal').onclick = () => {
        const v = Math.max(1, Math.min(1000, Number($('compGoalCustomInput').value) || 15));
        HABIT.updateConfig({ dailyGoalPages: v });
        renderCompanionWidget();
        KTB.toast('تم حفظ هدف الصفحات اليومي: ' + v + ' صفحة');
      };
    }
    if ($('compReminderTime')) {
      $('compReminderTime').onchange = (e) => {
        HABIT.updateConfig({ reminderTime: e.target.value || '20:00' });
        renderCompanionWidget();
        KTB.toast('سيصلك إشعار مهمة القراءة يومياً الساعة ' + (e.target.value || '20:00'));
      };
    }
    if ($('btnToggleHabitNotif')) {
      $('btnToggleHabitNotif').onclick = () => {
        const cur = HABIT.evaluateState();
        const nextOn = !cur.notificationsEnabled;
        HABIT.updateConfig({ notificationsEnabled: nextOn });
        if (nextOn && KTB.requestNotificationPermission) KTB.requestNotificationPermission();
        renderCompanionWidget();
        KTB.toast(nextOn ? 'تم تفعيل تذكير القراءة اليومي' : 'تم إيقاف تذكير القراءة');
      };
    }
    if ($('btnTestHabitNotif')) {
      $('btnTestHabitNotif').onclick = () => {
        if (KTB.requestNotificationPermission) KTB.requestNotificationPermission();
        const samp = HABIT.buildNotificationSample ? HABIT.buildNotificationSample({ rotate: true, ignoreCompleted: true }) : null;
        if (KTB.testReadingNotification) {
          KTB.testReadingNotification(samp ? samp.slot : null, samp);
        }
        KTB.toast(samp ? (samp.title + ' — ' + samp.body) : ('إشعار مهمة اليوم: اقرأ ' + HABIT.evaluateState().dailyGoalPages + ' صفحة'));
      };
    }
    host.querySelectorAll('[data-comp-freq]').forEach(btn => {
      btn.onclick = () => {
        const f = Number(btn.dataset.compFreq) || 3;
        HABIT.updateConfig({ notifFrequency: f });
        renderCompanionWidget();
        KTB.toast('تم ضبط الإشعارات على ' + (f === 1 ? 'مرة واحدة يومياً' : (f === 2 ? 'مرتين يومياً' : '3 مرات يومياً')));
      };
    });
    host.querySelectorAll('[data-mood-preview]').forEach(btn => {
      btn.onclick = () => {
        const mode = btn.dataset.moodPreview;
        HABIT.simulateMoodScenario(mode === 'auto' ? 'reset' : mode);
        renderCompanionWidget();
      };
    });
  }

  // ------------------------------------------------------------------ Home Boot & Shelves
  function resolveCoverAsyncForElem(book, targetCovEl) {
    if (!book || !targetCovEl) return;
    targetCovEl.dataset.coverBookId = book.id || '';
    if (hasOfficialCoverUrl(book)) return;
    const triggerPdfFallback = () => {
      if (book.localUri && KTB.extractPdfCoverAsync && !LOCAL_PDF_COVERS[book.localUri]
          && (/\.pdf$/i.test(book.fileName || book.localUri) || !book.fileName)) {
        KTB.extractPdfCoverAsync(book.id, book.localUri, book.fileName || '', book.title || '');
      }
    };
    if (!S || typeof S.resolveBookCover !== 'function') {
      triggerPdfFallback();
      return;
    }
    S.resolveBookCover(book).then(url => {
      if (!isSafeCoverForBook(book, url) || isLowPriorityScanCover(url)) {
        triggerPdfFallback();
        return;
      }
      book.cover = url;
      setBookCoverCache(book, url);
      if (targetCovEl && targetCovEl.isConnected) {
        let img = targetCovEl.querySelector('img');
        if (img) {
          if (isLowPriorityScanCover(img.getAttribute('src') || img.src)) {
            img.style.opacity = '0';
            img.src = url;
          }
        } else {
          img = document.createElement('img');
          img.alt = '';
          img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .2s';
          img.onload = function () { window.__midadImgLoad(this); };
          img.onerror = function () { this.remove(); };
          img.src = url;
          targetCovEl.appendChild(img);
        }
      }
    }).catch(() => { triggerPdfFallback(); });
  }

  function applyCoverToLibGroupDom(groupKey, url, gridEl) {
    if (!url || !groupKey) return;
    const incomingIsScan = isLowPriorityScanCover(url);
    const scope = gridEl || $('libGroupedGrid') || document;
    const cards = scope.querySelectorAll('[data-lib-group]');
    for (const card of cards) {
      if (card.dataset.libGroup !== groupKey) continue;
      const host = card.querySelector('.lib-thumb, .lib-compact-cover');
      if (!host) continue;
      let img = host.querySelector('img');
      if (img) {
        if (incomingIsScan) continue;
        if (img.src !== url) {
          img.style.opacity = '0';
          img.src = url;
        }
        continue;
      }
      img = document.createElement('img');
      img.alt = '';
      img.style.cssText = 'opacity:0;transition:opacity .15s';
      img.onload = function () { window.__midadImgLoad(this); };
      img.onerror = function () { this.remove(); };
      img.src = url;
      host.appendChild(img);
    }
  }

  function hydrateLibraryCovers(groups, gridEl) {
    if (!Array.isArray(groups) || !groups.length) return;
    let pdfQueue = 0;
    let webQueue = 0;
    for (const g of groups) {
      if (!g || (g.cover && !isLowPriorityScanCover(g.cover))) continue;
      const ver = (g.versions && g.versions[0]) || {};
      const triggerPdfFallback = () => {
        if (!g.cover && ver.uri && KTB.extractPdfCoverAsync && !LOCAL_PDF_COVERS[ver.uri] && pdfQueue < 14
            && (/\.pdf$/i.test(ver.fileName || ver.uri) || !ver.isCloudOnly)) {
          pdfQueue++;
          KTB.extractPdfCoverAsync(g.key, ver.uri, ver.fileName || '', g.title || '');
        }
      };
      const cleanTitle = (g.title && S && S.cleanDisplayBookTitle) ? S.cleanDisplayBookTitle(g.title, g.author).trim() : String(g.title || '').trim();
      if (S && typeof S.resolveBookCover === 'function' && cleanTitle.length >= 3 && !COVER_MISS.has(g.key) && webQueue < 14) {
        webQueue++;
        const stub = {
          id: g.key,
          title: cleanTitle,
          author: g.author || '',
          lang: g.lang || (/[\u0600-\u06FF]/.test(cleanTitle) ? 'ar' : 'en'),
          cat: g.cat || '',
          localUri: ver.uri || '',
        };
        S.resolveBookCover(stub).then(url => {
          if (!url || !isSafeCoverForBook(stub, url) || isLowPriorityScanCover(url)) {
            saveCoverMiss(g.key);
            triggerPdfFallback();
            return;
          }
          g.cover = url;
          COVER_CACHE[g.key] = url;
          saveCoverCache();
          stub.cover = url;
          saveDlBookMeta(stub, ver.uri || ver.downloadId || g.key);
          applyCoverToLibGroupDom(g.key, url, gridEl);
        }).catch(() => { saveCoverMiss(g.key); triggerPdfFallback(); });
      } else {
        triggerPdfFallback();
      }
    }
  }

  function renderHero() {
    const heroEl = $('heroCarousel');
    const nextHost = $('heroNextHost');
    const subRow = $('homeLeadSubrow');
    const topShowcase = $('homeTopShowcase');
    if (!heroEl) return;
    const alloc = getHomeFeedAllocations(false);
    const focusMode = state.heroFocusMode || (state.showContinueHero !== false ? 'continue_only' : 'discovery');

    if (focusMode === 'discovery') {
      if (topShowcase) topShowcase.classList.add('single-lead');
      if (nextHost) {
        nextHost.innerHTML = '';
        nextHost.classList.add('hidden');
      }
      if (subRow) {
        subRow.classList.add('no-next', 'hidden');
      }
      const pickRaw = (alloc && isValidDisplayBook(alloc.heroBook) && alloc.heroBook)
        || firstValidCurated(b => isValidDisplayBook(b) && matchesPrefLang(b))
        || firstValidCurated(isValidDisplayBook);
      const pick = registerBook(pickRaw);
      const isAr = pick.lang === 'ar' || /[\u0600-\u06FF]/.test(pick.title || '');
      const [c1, c2] = coverColors(pick.title, pick.cat, isAr);
      const covUrl = safeBookCoverUrl(pick);
      const liked = isLiked(pick.id);
      const cov =
        '<div class="hero-cover hero-main-cov' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:6px;text-align:center;font-weight:800;font-size:11px;background:linear-gradient(140deg,' + c1 + ',' + c2 + ')">'
        + (isAr ? coverInnerHtml(pick) : ('<span>' + esc(pick.title) + '</span>'))
        + (covUrl
          ? '<img src="' + esc(covUrl) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">'
          : '')
        + '</div>';
      const metaLine = [pick.subCat, pick.toneLabel, pick.readTimeLabel].filter(Boolean).join(' • ');
      const kickerText = pick._recReason
        ? ('مُرشّح الآن • ' + pick._recReason)
        : ('مُرشّح على ذوقك' + (alloc && alloc.timeCtx ? (' • ' + alloc.timeCtx.badge) : ''));

      heroEl.dataset.heroMode = 'discovery';
      heroEl.dataset.heroSubmode = 'discovery';
      heroEl.classList.add('hero-continue-card');
      heroEl.innerHTML = '<div class="hero-main-spotlight compact">'
        + cov
        + '<div class="hero-meta">'
        + '<div class="hero-kicker-row">'
        + '<div class="hero-kicker">' + SVG.sparkle + '<span>' + esc(kickerText) + '</span></div>'
        + '<button type="button" id="btnToggleContinueOption" class="hero-opt-toggle" title="متابعة آخر كتاب فقط">' + SVG.sliders + '</button>'
        + '</div>'
        + '<h1 class="hero-title">' + esc(pick.title) + '</h1>'
        + (metaLine ? '<p class="hero-sub-line">' + esc(metaLine) + '</p>' : '')
        + '<div class="hero-btns">'
        + '<button id="heroOpenBtn" class="btn emerald sm hero-continue-cta">' + SVG.bookOpen + '<span>تصفح وتحميل</span></button>'
        + '<button id="heroLikeBtn" class="btn ' + (liked ? 'like' : 'glass') + ' sm hero-like-icon-btn" title="' + (liked ? 'في المفضلة' : 'أعجبني') + '" aria-label="أعجبني">' + (liked ? SVG.heartFill : SVG.heart) + '</button>'
        + (pick.author ? '<button id="heroAuthorBtn" class="btn glass sm hero-author-chip">' + SVG.user + '<span>' + esc(S.cleanAuthorName(pick.author)) + '</span></button>' : '')
        + '</div></div></div>';

      $('heroOpenBtn').onclick = () => openBookDetail(pick);
      const discCovEl = heroEl.querySelector('.hero-cover');
      if (discCovEl) {
        discCovEl.style.cursor = 'pointer';
        discCovEl.onclick = () => openBookDetail(pick);
      }
      $('heroLikeBtn').onclick = () => { toggleLike(pick); renderHero(); };
      if ($('heroAuthorBtn')) $('heroAuthorBtn').onclick = () => openAuthorHub(pick.author);
      if ($('btnToggleContinueOption')) {
        $('btnToggleContinueOption').onclick = () => {
          setHeroFocusMode('continue_only');
          renderHero();
          renderHomeGrid();
          KTB.toast('تم تفعيل واجهة متابعة آخر كتاب فقط');
        };
      }
      resolveCoverAsyncForElem(pick, heroEl.querySelector('.hero-cover'));
      return;
    }

    const ctx = getContinueReadingContext(alloc);
    const pick = registerBook(ctx.currentBook || base[0]);
    if (ctx.hasActiveRead && pick && pick.title && HABIT && typeof HABIT.setCurrentBookContext === 'function') {
      const remCand = typeof getUnreadLibraryReminders === 'function' ? getUnreadLibraryReminders(pick, 1)[0] : null;
      HABIT.setCurrentBookContext({
        title: pick.title,
        page: ctx.page || 0,
        totalPages: ctx.totalPages || pick.pages || 1,
        uri: ctx.chosenTelUri || pick.localUri || '',
        fileName: ctx.chosenTelFileName || pick.fileName || '',
        libReminderBook: (remCand && remCand.title) ? remCand.title : '',
        similarNextBook: (ctx.nextBook && ctx.nextBook.title) ? ctx.nextBook.title : '',
      });
    }
    const isAr = pick.lang === 'ar' || /[\u0600-\u06FF]/.test(pick.title || '');
    const [c1, c2] = coverColors(pick.title, pick.cat, isAr);
    const covUrl = safeBookCoverUrl(pick);
    const liked = isLiked(pick.id);
    const cov =
      '<div class="hero-cover hero-main-cov' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:6px;text-align:center;font-weight:800;font-size:11px;background:linear-gradient(140deg,' + c1 + ',' + c2 + ')">'
      + (isAr ? coverInnerHtml(pick) : ('<span>' + esc(pick.title) + '</span>'))
      + (covUrl
        ? '<img src="' + esc(covUrl) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">'
        : '')
      + '</div>';

    const metaLine = [S.cleanAuthorName(pick.author || ''), pick.subCat, pick.readTimeLabel].filter(Boolean).join(' • ');
    const habitEv = (HABIT && HABIT.evaluateState) ? HABIT.evaluateState() : null;
    const kickerText = ctx.hasActiveRead
      ? ('متابعة آخر كتاب • ' + ctx.pct + '%')
      : ('ابدأ قراءتك الآن');

    let progressHtml = '';
    if (ctx.hasActiveRead) {
      const remPages = Math.max(1, Number(ctx.remainingPages || 10));
      const habitChip = habitEv
        ? '<span class="hero-motivate-chip">' + SVG.flame + '<span>هدف اليوم: ' + (habitEv.pagesToday || 0) + ' من ' + (habitEv.dailyGoalPages || 15) + ' صفحة</span></span>'
        : '';
      progressHtml = '<div class="hero-prog-wrap prominent">'
        + '<div class="hero-prog-head"><span>صفحة ' + ctx.page + ' من ' + ctx.totalPages + '</span><strong>متبقي ' + remPages + ' صفحة</strong></div>'
        + '<div class="hero-prog-track"><div class="hero-prog-fill" style="width:' + ctx.pct + '%"></div></div>'
        + (habitChip ? '<div class="hero-motivate-row">' + habitChip + '</div>' : '')
        + '</div>';
    } else {
      progressHtml = metaLine
        ? '<p class="hero-sub-line">' + esc(metaLine) + '</p>'
        : '<p class="hero-sub-line">' + esc(pick.desc || pick.summary) + '</p>';
    }

    const authorBtnHtml = pick.author
      ? '<button id="heroAuthorBtn" class="btn glass sm hero-author-chip">' + SVG.user + '<span>' + esc(S.cleanAuthorName(pick.author)) + '</span></button>'
      : '';

    const primaryActionHtml = ctx.hasActiveRead
      ? '<button id="heroContinueBtn" class="btn emerald sm hero-continue-cta">' + SVG.bookOpen + '<span>متابعة القراءة</span></button>'
        + '<button id="heroOpenBtn" class="btn glass sm"><span>التفاصيل</span></button>'
      : '<button id="heroOpenBtn" class="btn emerald sm hero-continue-cta">' + SVG.bookOpen + '<span>قراءة وتحميل</span></button>';

    heroEl.dataset.heroMode = 'continue';
    heroEl.dataset.heroSubmode = focusMode;
    heroEl.style.setProperty('--hero-c1', c1);
    heroEl.classList.add('hero-continue-card');
    heroEl.innerHTML =
      '<div class="hero-main-spotlight compact">'
      + '<div class="hero-cov-wrap">' + cov + (ctx.hasActiveRead ? '<span class="hero-cov-pct">' + ctx.pct + '%</span>' : '') + '</div>'
      + '<div class="hero-meta">'
      + '<div class="hero-kicker-row">'
      + '<div class="hero-kicker' + (ctx.hasActiveRead ? ' resume' : '') + '">' + (ctx.hasActiveRead ? SVG.flame : SVG.bookOpen) + '<span>' + esc(kickerText) + '</span></div>'
      + '<button type="button" id="btnToggleContinueOption" class="hero-opt-toggle on" title="تبديل وضع المقدمة" aria-label="تبديل وضع المقدمة">' + SVG.sliders + '</button>'
      + '</div>'
      + '<h1 class="hero-title">' + esc(pick.title) + '</h1>'
      + (pick.author ? '<div class="hero-author-sub"><button type="button" id="heroAuthorBtn" class="hero-author-link">' + esc(S.cleanAuthorName(pick.author)) + '</button></div>' : '')
      + progressHtml
      + '<div class="hero-btns">'
      + primaryActionHtml
      + '<button id="heroLikeBtn" class="btn ' + (liked ? 'like' : 'glass') + ' sm hero-like-icon-btn" title="' + (liked ? 'في المفضلة' : 'أعجبني') + '" aria-label="أعجبني">' + (liked ? SVG.heartFill : SVG.heart) + '</button>'
      + '</div></div></div>';

    if ($('heroContinueBtn')) $('heroContinueBtn').onclick = () => openContinueTargetBook(ctx);
    if ($('heroOpenBtn')) $('heroOpenBtn').onclick = () => openBookDetail(pick);
    const mainCovEl = heroEl.querySelector('.hero-main-cov');
    if (mainCovEl) {
      mainCovEl.style.cursor = 'pointer';
      mainCovEl.title = ctx.hasActiveRead ? 'متابعة القراءة الآن' : 'فتح الكتاب';
      mainCovEl.onclick = () => (ctx.hasActiveRead ? openContinueTargetBook(ctx) : openBookDetail(pick));
    }
    if ($('heroLikeBtn')) $('heroLikeBtn').onclick = () => { toggleLike(pick); renderHero(); };
    if ($('heroAuthorBtn')) $('heroAuthorBtn').onclick = () => openAuthorHub(pick.author);
    if ($('btnToggleContinueOption')) {
      $('btnToggleContinueOption').onclick = () => {
        const nextMode = focusMode === 'continue_only' ? 'continue_next' : (focusMode === 'continue_next' ? 'discovery' : 'continue_only');
        setHeroFocusMode(nextMode);
        renderHero();
        renderHomeGrid();
        KTB.toast(nextMode === 'continue_next'
          ? 'تم إظهار الكتاب المشابه بجانب المتابعة'
          : (nextMode === 'discovery' ? 'تم التبديل إلى واجهة الاكتشاف فقط' : 'تم الاكتفاء بمتابعة آخر كتاب'));
      };
    }

    resolveCoverAsyncForElem(pick, heroEl.querySelector('.hero-main-cov'));

    const showNext = focusMode === 'continue_next' && ctx.nextBook;
    const nb = showNext ? registerBook(ctx.nextBook) : null;
    if (nextHost) {
      if (nb) {
        const nAr = nb.lang === 'ar' || /[\u0600-\u06FF]/.test(nb.title || '');
        const [nc1, nc2] = coverColors(nb.title, nb.cat, nAr);
        const nCovUrl = safeBookCoverUrl(nb);
        const nCov =
          '<div class="hero-next-cov' + (nAr ? ' ar-cover' : '') + '" style="--c1:' + nc1 + ';--c2:' + nc2 + ';background:linear-gradient(140deg,' + nc1 + ',' + nc2 + ')">'
          + (nAr ? coverInnerHtml(nb) : ('<span>' + esc(nb.title) + '</span>'))
          + (nCovUrl
            ? '<img src="' + esc(nCovUrl) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">'
            : '')
          + '</div>';
        const simCatObj = CATS.CATEGORIES && CATS.CATEGORIES.find(c => c.id === (nb.cat || pick.cat));
        const nReason = nb._recReason || nb.subCat || ((simCatObj && simCatObj.name) || '');
        const nMeta = [nb.subCat, nb.toneLabel].filter(Boolean).join(' • ');
        nextHost.classList.remove('hidden');
        if (subRow) subRow.classList.remove('no-next', 'hidden');
        if (topShowcase) topShowcase.classList.remove('single-lead');
        nextHost.innerHTML =
          '<article class="hero-next-card editorial-sim-pair" id="heroNextCard">'
          + '<div class="hero-next-body">'
          + nCov
          + '<div class="hero-next-info">'
          + '<h3 class="hero-next-title">' + esc(nb.title) + '</h3>'
          + (nb.author ? '<div class="hero-next-author">' + esc(S.cleanAuthorName(nb.author)) + '</div>' : '')
          + (nMeta ? '<div class="hero-next-meta">' + esc(nMeta) + '</div>' : '')
          + (nReason ? '<p class="hero-next-why">' + esc(nReason) + '</p>' : '')
          + '</div></div>'
          + '<button type="button" id="heroNextOpenBtn" class="btn glass sm hero-next-btn">' + SVG.bookOpen + '<span>معاينة الكتاب</span></button>'
          + '</article>';
        if ($('heroNextOpenBtn')) $('heroNextOpenBtn').onclick = (e) => { e.stopPropagation(); openBookDetail(nb); };
        if ($('heroNextCard')) $('heroNextCard').onclick = () => openBookDetail(nb);
        resolveCoverAsyncForElem(nb, nextHost.querySelector('.hero-next-cov'));
      } else {
        nextHost.innerHTML = '';
        nextHost.classList.add('hidden');
        if (subRow) subRow.classList.add('no-next', 'hidden');
        if (topShowcase) topShowcase.classList.add('single-lead');
      }
    }
  }

  async function fetchCategoryLiveBooks(catId, force, subCatLabel) {
    if (!catId || catId === 'all') return [];
    const cat = CATS.CATEGORIES.find(c => c.id === catId);
    if (!cat) return [];
    const subKey = subCatLabel && subCatLabel !== 'all' ? (catId + '::' + subCatLabel) : '';
    const isComicPlat = catId === 'comics_manga' && state.discComicPlat && state.discComicPlat !== 'all';
    const platKey = isComicPlat ? ('comics_manga::' + state.discComicPlat) : '';
    const existing = state.liveCache.catLive[catId];
    if (!force && !subKey && !platKey && Array.isArray(existing) && existing.length) return existing;
    if (platKey && !force && !subKey && state.liveCache.catPlat && Array.isArray(state.liveCache.catPlat[platKey])) {
      return state.liveCache.catPlat[platKey];
    }
    if (subKey && !force && !platKey && state.liveCache.catLive[subKey]) return existing || [];
    if (state.catFetching[catId]) return existing || [];
    state.catFetching[catId] = true;
    try {
      if (catId === 'comics_manga' && isComicPlat && typeof S.searchComicPlatform === 'function') {
        const platQ = (subCatLabel && subCatLabel !== 'all') ? String(subCatLabel).replace(/^[^-]+-\s*/, '').trim() : 'كوميكس';
        const platList = await S.searchComicPlatform(state.discComicPlat, platQ, { browseHome: !(subCatLabel && subCatLabel !== 'all') }).catch(() => []);
        const mapped = (Array.isArray(platList) ? platList : [])
          .filter(raw => raw && raw.title)
          .map(raw => registerBook(Object.assign({}, raw, { cat: catId, isComic: true, sourceId: raw.sourceId || state.discComicPlat })));
        if (!state.liveCache.catPlat) state.liveCache.catPlat = {};
        state.liveCache.catPlat[platKey] = mapped;
        const prevCat = Array.isArray(state.liveCache.catLive[catId]) ? state.liveCache.catLive[catId] : [];
        const seenM = new Set();
        const combinedM = [...mapped, ...prevCat].filter(it => {
          const k = (it && it.title || '').toLowerCase().trim();
          if (!k || seenM.has(k)) return false;
          seenM.add(k);
          return true;
        });
        state.liveCache.catLive[catId] = combinedM.slice(0, 64);
        state.liveCache.disc[catId] = state.liveCache.catLive[catId];
        return mapped;
      }
      if (catId === 'comics_manga' && typeof S.searchAllComics === 'function') {
        const comicJobs = [];
        if (state.prefLang !== 'en') {
          if (typeof S.searchAzoraMoon === 'function') comicJobs.push(S.searchAzoraMoon('', { browseHome: true }).catch(() => []));
          if (typeof S.searchOlympusStaff === 'function') comicJobs.push(S.searchOlympusStaff('', { browseHome: true }).catch(() => []));
          if (typeof S.searchMangaDex === 'function') comicJobs.push(S.searchMangaDex('', { lang: 'ar', browseHome: true }).catch(() => []));
          comicJobs.push(S.searchYskComics('باتمان', { lang: 'ar' }).catch(() => []));
          if (typeof S.searchArabComics === 'function') comicJobs.push(S.searchArabComics('باتمان', { arQuery: 'باتمان', enQuery: 'batman' }).catch(() => []));
          if (typeof S.searchComicsGate === 'function') comicJobs.push(S.searchComicsGate('كوميكس', { browseHome: true }).catch(() => []));
          if (typeof S.searchComicverse === 'function') comicJobs.push(S.searchComicverse('كوميكس', { browseHome: true }).catch(() => []));
          if (typeof S.searchAzComics === 'function') comicJobs.push(S.searchAzComics('batman', { browseHome: true, enQuery: 'batman' }).catch(() => []));
          comicJobs.push(S.searchArchiveComicsAr('ميكي تان ماجد', { rows: 10 }).catch(() => []));
          comicJobs.push(S.searchComicsTelegram('مانجا', { maxChannels: 8, limitPerCh: 4 }).catch(() => []));
        }
        if (state.prefLang !== 'ar') {
          if (typeof S.searchMangaDex === 'function') comicJobs.push(S.searchMangaDex('', { browseHome: true }).catch(() => []));
          if (typeof S.searchMangapill === 'function') comicJobs.push(S.searchMangapill('one piece', { browseHome: true }).catch(() => []));
          comicJobs.push(S.searchYskComics('spider', { lang: 'en' }).catch(() => []));
          comicJobs.push(S.searchGetComics('batman').catch(() => []));
          if (typeof S.searchWebtoon === 'function') comicJobs.push(S.searchWebtoon('batman', { enQuery: 'batman' }).catch(() => []));
          if (typeof S.searchGlobalComix === 'function') comicJobs.push(S.searchGlobalComix('batman', { enQuery: 'batman' }).catch(() => []));
          if (typeof S.searchTapas === 'function') comicJobs.push(S.searchTapas('action', { enQuery: 'action' }).catch(() => []));
          comicJobs.push(S.searchArchiveComicsEn('batman', { rows: 8 }).catch(() => []));
        }
        const comicChunks = await Promise.all(comicJobs);
        const seen = new Set();
        const merged = [];
        comicChunks.forEach(list => {
          if (!Array.isArray(list)) return;
          list.forEach(raw => {
            if (!raw || !raw.title) return;
            const key = raw.title.toLowerCase().trim();
            if (seen.has(key)) return;
            seen.add(key);
            merged.push(registerBook(Object.assign({}, raw, { cat: catId, isComic: true })));
          });
        });
        state.liveCache.catLive[catId] = merged.slice(0, 48);
        state.liveCache.disc[catId] = state.liveCache.catLive[catId];
        return state.liveCache.catLive[catId];
      }
      const subCleanQ = subCatLabel && subCatLabel !== 'all'
        ? String(subCatLabel).replace(/^[^-]+-\s*/, '').trim()
        : '';
      const activeArQ = subCleanQ && /[\u0600-\u06FF]/.test(subCleanQ) ? subCleanQ : cat.arQuery;
      const activeEnQ = subCleanQ && /[a-z]/i.test(subCleanQ) ? subCleanQ.replace(/[\u0600-\u06FF-]+/g, ' ').trim() : cat.enQuery;
      const tasks = [];
      if (state.prefLang !== 'en') {
        const fbPromise = (!subCleanQ && cat.foulaSlug)
          ? S.browseFoulabook(cat.foulaSlug).catch(() => [])
          : Promise.resolve([]);
        tasks.push(fbPromise);
        if (activeArQ) {
          tasks.push(S.searchFoulabook(activeArQ).catch(() => []));
          tasks.push(S.searchHindawiHttp(activeArQ).catch(() => []));
          tasks.push(S.searchArchive(activeArQ, { arabicOnly: true, rows: 10 }).catch(() => []));
          tasks.push(S.searchWikisource(activeArQ).catch(() => []));
          if (typeof S.searchWikibooks === 'function') tasks.push(S.searchWikibooks(activeArQ).catch(() => []));
          tasks.push(S.searchTelegramChannels(activeArQ, { cat: catId, maxChannels: 5, limitPerCh: 3 }).catch(() => []));
          if (typeof S.searchOpenAlexBooks === 'function') tasks.push(S.searchOpenAlexBooks(activeArQ).catch(() => []));
        }
      }
      if (state.prefLang !== 'ar') {
        if (!subCleanQ && cat.enSubject) tasks.push(S.subjectOpenLibrary(cat.enSubject).catch(() => []));
        if (activeEnQ) {
          tasks.push(S.searchOpenLibrary(activeEnQ).catch(() => []));
          if (typeof S.searchGutendex === 'function') tasks.push(S.searchGutendex(activeEnQ).catch(() => []));
          if (typeof S.searchStandardEbooks === 'function') tasks.push(S.searchStandardEbooks(activeEnQ).catch(() => []));
          if (typeof S.searchDoab === 'function') tasks.push(S.searchDoab(activeEnQ).catch(() => []));
          if (typeof S.searchOpenTextbooks === 'function') tasks.push(S.searchOpenTextbooks(activeEnQ).catch(() => []));
          if (typeof S.searchOpenStax === 'function') tasks.push(S.searchOpenStax(activeEnQ).catch(() => []));
          if (typeof S.searchWikibooks === 'function') tasks.push(S.searchWikibooks(activeEnQ).catch(() => []));
          if (typeof S.searchZenodo === 'function') tasks.push(S.searchZenodo(activeEnQ).catch(() => []));
          if (catId === 'medicine_neuro' || catId === 'tech_ai' || catId === 'science_cosmos') {
            tasks.push(S.searchArxiv(activeEnQ).catch(() => []));
            if (typeof S.searchOpenAlexBooks === 'function') tasks.push(S.searchOpenAlexBooks(activeEnQ).catch(() => []));
          }
          if (catId === 'medicine_neuro' || catId === 'psychology_habits') {
            if (typeof S.searchEuropePmcBooks === 'function') tasks.push(S.searchEuropePmcBooks(activeEnQ).catch(() => []));
          }
        }
      }
      const chunks = await Promise.all(tasks);
      const seen = new Set();
      const merged = [];
      chunks.forEach(list => {
        if (!Array.isArray(list)) return;
        list.forEach(raw => {
          if (!raw || !raw.title) return;
          const key = raw.title.toLowerCase().trim();
          if (seen.has(key)) return;
          seen.add(key);
          const item = Object.assign({}, raw, { cat: catId, subCat: subCatLabel && subCatLabel !== 'all' ? subCatLabel : (raw.subCat || '') });
          merged.push(registerBook(item));
        });
      });
      const prevPool = Array.isArray(state.liveCache.catLive[catId]) ? state.liveCache.catLive[catId] : [];
      const combined = subKey ? [...merged, ...prevPool] : merged;
      const dedupedCombined = [];
      const seenAll = new Set();
      combined.forEach(it => {
        const k = (it && it.title || '').toLowerCase().trim();
        if (!k || seenAll.has(k)) return;
        seenAll.add(k);
        dedupedCombined.push(it);
      });
      if (subKey) state.liveCache.catLive[subKey] = true;
      state.liveCache.catLive[catId] = dedupedCombined.slice(0, 60);
      state.liveCache.disc[catId] = state.liveCache.catLive[catId];
      scheduleSaveLiveCache();
      return state.liveCache.catLive[catId];
    } finally {
      state.catFetching[catId] = false;
      if (state.homeCat === catId) renderHomeGrid();
      const chosenT = Array.isArray(state.trendingCats) && state.trendingCats[0];
      if (chosenT === catId) renderTrendingShelf();
      if (state.tab === 'discover' && state.discCat === catId) renderDiscover();
    }
  }

  function renderMyLibraryShelf() {
    const wrap = $('myLibraryShelfWrap');
    if (wrap) wrap.classList.add('hidden');
  }

  function renderHomePills() {
    const allVisible = getVisibleCategories(true);
    if (!isComicsVisible() && state.homeCat === 'comics_manga') state.homeCat = 'all';
    const host = $('homeCatPills');
    if (!host) return;
    const priorityIds = ['all', 'arabic_novels', 'selfdev', 'psychology_habits', 'history_thought', 'mystery_classics', 'scifi_fantasy'];
    const curatedPills = priorityIds.map(id => allVisible.find(c => c.id === id)).filter(Boolean);
    const activeExtra = state.homeCat && !curatedPills.some(c => c.id === state.homeCat)
      ? allVisible.find(c => c.id === state.homeCat)
      : null;
    const visibleCats = activeExtra ? [...curatedPills, activeExtra] : curatedPills;
    host.className = 'chips-row home-cat-chips';
    host.innerHTML =
      visibleCats.map(c =>
        '<button type="button" class="chip editorial-cat-chip' + (state.homeCat === c.id ? ' on' : '') + '" data-hcat="' + esc(c.id) + '">'
        + esc(c.name)
        + '</button>'
      ).join('')
      + '<button type="button" id="btnHomeJumpDiscover" class="chip cat-jump-chip" title="عرض دليل كل التصنيفات">'
      + SVG.compass + '<span>كل التصنيفات</span></button>';

    host.querySelectorAll('[data-hcat]').forEach(btn => {
      btn.onclick = () => {
        state.homeCat = btn.dataset.hcat || 'all';
        state.homeCatLimit = (KTB && KTB.isAndroid && KTB.isAndroid()) ? 24 : 36;
        host.querySelectorAll('[data-hcat]').forEach(x => x.classList.toggle('on', x === btn));
        const gridEl = $('homeGrid');
        if (gridEl) gridEl.innerHTML = skeletonCardsHtml(6);
        requestAnimationFrame(() => {
          renderHomeGrid();
          if (state.homeCat !== 'all') fetchCategoryLiveBooks(state.homeCat);
        });
      };
    });
    const jumpBtn = $('btnHomeJumpDiscover');
    if (jumpBtn) {
      jumpBtn.onclick = () => {
        switchTab('discover');
        const mainScroll = $('mainScroll');
        if (mainScroll) mainScroll.scrollTop = 0;
      };
    }
  }

  function renderTrendingPills() {
    const el = $('trendingCatPills');
    if (!el) return;
    if (!isComicsVisible() && Array.isArray(state.trendingCats) && state.trendingCats[0] === 'comics_manga') {
      state.trendingCats = ['all'];
    }
    const chosenId = (Array.isArray(state.trendingCats) && state.trendingCats[0]) || 'all';
    const cats = getVisibleCategories(true);
    el.innerHTML =
      '<select id="trendingCatSelect" class="disc-select compact" aria-label="تصنيف الأكثر رواجاً">'
      + cats.map(c => '<option value="' + esc(c.id) + '"' + (chosenId === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('')
      + '</select>';
    const sel = $('trendingCatSelect');
    if (sel) {
      sel.onchange = () => {
        const id = sel.value || 'all';
        state.trendingCats = [id];
        saveJson('wq_trending_cats', state.trendingCats);
        renderTrendingShelf();
        if (state.trendingCats[0] !== 'all') hydrateTrendingCategories();
      };
    }
  }

  function renderTrendingShelf() {
    if (state.homeMixFilter === 'trending' && state.homeCat === 'all') {
      renderHomeGrid();
    } else if (typeof renderHomeSmartMeta === 'function') {
      renderHomeSmartMeta(getHomeFeedAllocations(false));
    }
  }

  function renderHomeSmartMeta() {
    const subEl = $('homeSmartSub');
    if (subEl) {
      subEl.textContent = '';
      subEl.classList.add('hidden');
    }
  }

  async function hydrateTrendingCategories() {
    const chosenId = (Array.isArray(state.trendingCats) && state.trendingCats[0]) || 'all';
    if (!chosenId || chosenId === 'all') return;
    await fetchCategoryLiveBooks(chosenId);
  }

  function renderHomeGrid() {
    const cat = CATS.CATEGORIES.find(c => c.id === state.homeCat) || CATS.CATEGORIES[0];
    const isFiltered = state.homeCat !== 'all';

    if ($('heroCarousel')) $('heroCarousel').classList.toggle('hidden', isFiltered);
    if ($('dailyQuoteStrip')) $('dailyQuoteStrip').classList.toggle('hidden', isFiltered);
    const hideNext = isFiltered || state.heroFocusMode !== 'continue_next' || !$('heroNextHost') || !$('heroNextHost').innerHTML.trim();
    if ($('heroNextHost')) $('heroNextHost').classList.toggle('hidden', hideNext);
    if ($('homeLeadSubrow')) $('homeLeadSubrow').classList.toggle('hidden', hideNext);
    if ($('homeTopShowcase')) $('homeTopShowcase').classList.toggle('filtered-out', isFiltered);
    if ($('likedSimilarWrap')) $('likedSimilarWrap').classList.toggle('hidden', isFiltered || !state.liked.length);
    if ($('homeSmartToolbar')) $('homeSmartToolbar').classList.toggle('hidden', isFiltered);
    if ($('btnSmartCustomize')) $('btnSmartCustomize').classList.toggle('hidden', isFiltered);
    if ($('btnResetHomeCat')) $('btnResetHomeCat').classList.toggle('hidden', !isFiltered);

    $('homeCatIcon').innerHTML = catIcon(cat.iconKey);
    $('homeGridTitle').textContent = !isFiltered ? 'مختارات مداد الذكية' : ('تخصص: ' + cat.name);

    const mix = state.homeMixFilter || 'all';
    const defLim = (KTB && KTB.isAndroid && KTB.isAndroid()) ? 24 : 36;
    if ($('smartMixTabs')) {
      $('smartMixTabs').querySelectorAll('[data-hmix]').forEach(btn => {
        btn.classList.toggle('on', btn.dataset.hmix === mix);
        btn.onclick = () => {
          state.homeMixFilter = btn.dataset.hmix || 'all';
          state.homeCatLimit = defLim;
          renderHomeGrid();
          if (state.homeMixFilter === 'trending') hydrateTrendingCategories();
        };
      });
    }
    if ($('btnQuickTasteTune')) {
      $('btnQuickTasteTune').onclick = () => {
        if (typeof renderTasteProfileContent === 'function') renderTasteProfileContent();
        openModalSmooth('tasteProfileModal');
      };
    }
    const moodHost = $('homeMoodPills');
    if (moodHost) {
      moodHost.classList.toggle('hidden', isFiltered);
      if (!isFiltered) {
        const moods = [
          { id: 'all', label: 'كل الأمزجة' },
          { id: 'for_me_now', label: 'يكمّل قراءاتك' },
          { id: 'quick', label: 'خفيف وسريع' },
          { id: 'gripping', label: 'تشويق وروايات' },
          { id: 'deep', label: 'عميق ومعرفي' },
        ];
        const activeMood = state.homeMoodFilter || 'all';
        moodHost.innerHTML = moods.map(m =>
          '<button type="button" class="chip' + (activeMood === m.id ? ' on' : '') + '" data-hmood="' + m.id + '">' + esc(m.label) + '</button>'
        ).join('');
        moodHost.querySelectorAll('[data-hmood]').forEach(btn => {
          btn.onclick = () => {
            state.homeMoodFilter = btn.dataset.hmood || 'all';
            state.homeCatLimit = defLim;
            renderHomeGrid();
          };
        });
      }
    }
    if ($('trendingCatPills')) {
      $('trendingCatPills').classList.toggle('hidden', isFiltered || mix !== 'trending');
    }

    let merged = [];
    const alloc = !isFiltered ? getHomeFeedAllocations(false) : null;
    if (!isFiltered && alloc) {
      renderTimeCtxBar(alloc.timeCtx);
      renderHomeSmartMeta(alloc);
      if (mix === 'personal') {
        merged = Array.isArray(alloc.personalFull) && alloc.personalFull.length ? alloc.personalFull : (alloc.personal70 || []);
      } else if (mix === 'horizon') {
        merged = Array.isArray(alloc.horizonFull) && alloc.horizonFull.length ? alloc.horizonFull : (alloc.horizon20 || []);
      } else if (mix === 'trending') {
        const chosenId = (Array.isArray(state.trendingCats) && state.trendingCats[0]) || 'all';
        const catPool = chosenId === 'all' ? [] : (state.liveCache.catLive[chosenId] || []);
        const exploreBase = chosenId === 'all' && Array.isArray(alloc.exploreFull) && alloc.exploreFull.length
          ? alloc.exploreFull
          : [];
        const basePool = chosenId !== 'all' && CATS.getByCat ? CATS.getByCat(chosenId) : CATS.CURATED;
        const pool = [...exploreBase, ...catPool, ...state.liveCache.trending, ...basePool];
        const dismissed = REC && REC.getDismissedMap ? REC.getDismissedMap() : {};
        const seen = new Set();
        const scoredT = [];
        for (let i = 0; i < pool.length; i++) {
          const rawB = pool[i];
          if (!matchesPrefLang(rawB)) continue;
          if (chosenId !== 'all' && rawB.cat !== chosenId) continue;
          const bk = REC && REC.canonicalBookKey ? REC.canonicalBookKey(rawB) : (rawB.title || '').toLowerCase().trim();
          if (!bk || seen.has(bk) || dismissed[bk]) continue;
          seen.add(bk);
          const b = REC ? REC.enrichBook(rawB) : rawB;
          const sc = scoreBookFame(b) + scorePrefLength(b) + (REC && REC.scoreBookForTimeContext ? Number(REC.scoreBookForTimeContext(b, state.recTimeMode)) || 0 : 0) + tasteJitter(b, state.tasteRotation);
          scoredT.push({ b, sc });
        }
        scoredT.sort((a, b) => b.sc - a.sc);
        merged = interleaveByLengthMix(scoredT.map(x => x.b));
      } else {
        merged = Array.isArray(alloc.combinedFeed) && alloc.combinedFeed.length
          ? alloc.combinedFeed
          : [];
      }
    }
    if (!merged.length) {
      const catLive = isFiltered
        ? (state.liveCache.catLive[state.homeCat] || [])
        : [...state.liveCache.homeGrid, ...state.liveCache.trending, ...Object.values(state.liveCache.catLive || {}).flat()];
      const homeScanCap = Math.max(180, (state.homeCatLimit || 36) * 4);
      const baseCurated = (isFiltered
        ? (CATS.getByCat ? CATS.getByCat(state.homeCat) : CATS.CURATED.filter(b => b.cat === state.homeCat))
        : CATS.CURATED).slice(0, homeScanCap);
      const homePackSlice = (CATS && typeof CATS.getVirtualSampleForCat === 'function')
        ? CATS.getVirtualSampleForCat(isFiltered ? state.homeCat : 'all', 'all', Math.max(48, (state.homeCatLimit || 36) + 24), state.tasteRotation)
        : [];
      const dismissed = REC && REC.getDismissedMap ? REC.getDismissedMap() : {};
      const seen = new Set();
      const srcPool = [...baseCurated, ...homePackSlice, ...catLive];
      const scoredH = [];
      for (let i = 0; i < srcPool.length; i++) {
        const rawB = srcPool[i];
        if (!matchesPrefLang(rawB)) continue;
        if (isFiltered && rawB.cat !== state.homeCat) continue;
        const k = (rawB.title || '').toLowerCase().trim();
        const bk = REC && REC.canonicalBookKey ? REC.canonicalBookKey(rawB) : k;
        if (!k || seen.has(k) || dismissed[bk]) continue;
        seen.add(k);
        const b = REC ? REC.enrichBook(rawB) : rawB;
        const sc = isFiltered
          ? (scoreBookFame(b) + scorePrefLength(b) + scoreBookByTaste(b) * 0.55 + tasteJitter(b, state.tasteRotation))
          : (scoreBookByTaste(b) * 1.8 + scorePrefLength(b) + scoreBookFame(b) * 0.45 + tasteJitter(b, state.tasteRotation));
        scoredH.push({ b, sc });
      }
      scoredH.sort((a, b) => b.sc - a.sc);
      merged = interleaveByLengthMix(scoredH.map(x => x.b));
    }
    const countBar = $('homeFoundCountBar');
    if (countBar) {
      countBar.textContent = '';
      countBar.classList.add('hidden');
    }
    if ($('homeSmartSub')) {
      $('homeSmartSub').textContent = '';
      $('homeSmartSub').classList.add('hidden');
    }
    if (!isFiltered && state.homeMoodFilter && state.homeMoodFilter !== 'all') {
      const mId = state.homeMoodFilter;
      let filteredMood = [];
      if (mId === 'quick') {
        filteredMood = merged.filter(b => {
          const pg = Number(b && b.pages) || 260;
          return pg < 230 || (b && b.tone === 'light');
        });
      } else if (mId === 'gripping') {
        const gripCats = new Set(['mystery_classics', 'arabic_novels', 'novels_horror_thriller', 'novels_social_drama', 'novels_historical', 'scifi_fantasy']);
        filteredMood = merged.filter(b => b && (gripCats.has(b.cat) || b.tone === 'narrative'));
      } else if (mId === 'deep') {
        const deepCats = new Set(['psychology_habits', 'history_thought', 'philosophy_wisdom', 'medicine_neuro', 'tech_ai', 'islamic_heritage', 'science_cosmos']);
        filteredMood = merged.filter(b => b && (deepCats.has(b.cat) || b.tone === 'deep' || b.tone === 'academic' || (Number(b.pages) || 0) >= 320));
      } else if (mId === 'for_me_now') {
        const seedBooks = [...(state.liked || []), ...Object.values(state.shelfBooksMeta || {})];
        const seedSeries = new Set(seedBooks.map(x => x && x.seriesKey).filter(Boolean));
        const seedDna = new Set(seedBooks.map(x => x && x.dnaCluster).filter(Boolean));
        const seedCats = new Set([...(state.prefCats || []), ...seedBooks.map(x => x && x.cat).filter(Boolean)]);
        filteredMood = merged.filter(b => b && ((b.seriesKey && seedSeries.has(b.seriesKey)) || (b.dnaCluster && seedDna.has(b.dnaCluster)) || (b._recReason && /سلسلتك|عمل آخر|قراءاتك|ذوقك/.test(b._recReason)) || seedCats.has(b.cat)));
      }
      if (filteredMood.length >= 4) merged = filteredMood;
    }
    const homeLimit = state.homeCatLimit || defLim;
    const shownHome = merged.slice(0, homeLimit);
    renderCards($('homeGrid'), shownHome);
    const homeMoreWrap = $('homeMoreWrap');
    const homeMoreBtn = $('btnLoadMoreHome');
    if (homeMoreWrap && homeMoreBtn) {
      const rem = merged.length - shownHome.length;
      homeMoreWrap.classList.toggle('hidden', rem <= 0);
      if (rem > 0) {
        homeMoreBtn.textContent = 'تحميل المزيد';
        homeMoreBtn.onclick = () => {
          const prevLim = state.homeCatLimit || defLim;
          const step = defLim;
          const nextLim = prevLim + step;
          state.homeCatLimit = nextLim;
          const newlyAdded = merged.slice(prevLim, nextLim);
          if (newlyAdded.length && $('homeGrid') && $('homeGrid').children.length >= prevLim) {
            appendCards($('homeGrid'), newlyAdded);
            const newRem = merged.length - nextLim;
            homeMoreWrap.classList.toggle('hidden', newRem <= 0);
          } else {
            renderHomeGrid();
          }
        };
      }
    }
    if (!isFiltered) {
      renderMyLibraryShelf();
      renderLikedSimilarShelf();
    } else if ($('myLibraryShelfWrap')) {
      $('myLibraryShelfWrap').classList.add('hidden');
    }
  }

  async function hydrateHomeLive(opts) {
    const forceRender = Boolean(opts && opts.forceRender);
    if (!forceRender && state.liveCache && state.liveCache._savedAt
        && (Date.now() - state.liveCache._savedAt) < 7 * 24 * 3600 * 1000
        && ((state.liveCache.ar && state.liveCache.ar.length) || (state.liveCache.homeGrid && state.liveCache.homeGrid.length))) {
      return;
    }
    const [arFoula, arArch, arHind, arWiki, arTg, appleEn, stdEn] = await Promise.all([
      state.prefLang !== 'en' ? S.browseFoulabook('psychology').catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'en' ? S.searchArchive('نجيب محفوظ OR أجاثا كريستي OR دوستويفسكي', { arabicOnly: true, rows: 14 }).catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'en' ? S.searchHindawiHttp('طه حسين OR توفيق الحكيم').catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'en' ? S.searchWikisource('طوق الحمامة OR ابن خلدون').catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'en' ? S.searchTelegramChannels('رواية', { maxChannels: 3, limitPerCh: 3 }).catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'ar' ? S.getAppleCharts('us').catch(() => []) : Promise.resolve([]),
      state.prefLang !== 'ar' ? S.searchStandardEbooks('sherlock OR mystery').catch(() => []) : Promise.resolve([]),
    ]);

    arFoula.forEach(b => { b.cat = b.cat || 'psychology_habits'; if (REC) REC.enrichBook(b); });
    arArch.forEach(b => { b.cat = b.cat || 'mystery_classics'; if (REC) REC.enrichBook(b); });
    arHind.forEach(b => { b.cat = b.cat || 'arabic_novels'; if (REC) REC.enrichBook(b); });
    arWiki.forEach(b => { b.cat = b.cat || 'history_thought'; if (REC) REC.enrichBook(b); });
    arTg.forEach(b => { b.cat = b.cat || 'arabic_novels'; if (REC) REC.enrichBook(b); });
    appleEn.forEach(b => { b.cat = b.cat || 'psychology_habits'; if (REC) REC.enrichBook(b); });
    stdEn.forEach(b => { b.cat = b.cat || 'mystery_classics'; if (REC) REC.enrichBook(b); });

    state.liveCache.ar = [...arFoula.slice(0, 6), ...arHind.slice(0, 6), ...arTg.slice(0, 5), ...arArch.slice(0, 6), ...arWiki.slice(0, 4)];
    state.liveCache.en = [...stdEn.slice(0, 6), ...appleEn.slice(0, 6)];
    state.liveCache.trending = [...state.liveCache.ar, ...state.liveCache.en];

    if (!state.liveCache.homeGrid.length) {
      state.liveCache.homeGrid = [...arFoula.slice(0, 8), ...arHind.slice(0, 8), ...arTg.slice(0, 6), ...appleEn.slice(0, 6), ...stdEn.slice(0, 6)];
    }
    const quietMode = _bootUsedHomeSnap && !forceRender;
    if (!quietMode) {
      state._lastHomeAlloc = null;
      renderTrendingShelf();
      renderPersonalShelf();
      renderHorizonShelf();
      if (state.homeCat === 'all') renderHomeGrid();
    }
    const topCat = (Object.entries(state.taste.cats || {}).sort((a, b) => b[1] - a[1])[0] || [])[0]
      || (Array.isArray(state.prefCats) && state.prefCats[0])
      || 'psychology_habits';
    if (topCat && topCat !== 'all' && !state.liveCache.catLive[topCat]) {
      fetchCategoryLiveBooks(topCat).catch(() => {});
    }
    scheduleSaveLiveCache();
    if (!quietMode) renderLikedSimilarShelf();
  }

  // ------------------------------------------------------------------ Autocomplete & Fuzzy Search Spell-Correction
  function normFuzzyAr(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function collapseRepeats(s) {
    return String(s || '').replace(/(.)\1+/g, '$1');
  }

  function damerauLevenshtein(a, b) {
    const la = a.length, lb = b.length;
    if (!la) return lb;
    if (!lb) return la;
    if (Math.abs(la - lb) > 6) return 99;
    const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) dp[i][0] = i;
    for (let j = 0; j <= lb; j++) dp[0][j] = j;
    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, dp[i - 2][j - 2] + cost);
        }
        dp[i][j] = v;
      }
    }
    return dp[la][lb];
  }

  let _suggestDictCache = { sig: '', list: [] };

  function buildSearchSuggestDict() {
    const sig = (CATS.CURATED ? CATS.CURATED.length : 0) + '|' + state.recentQ.length + '|' + Math.min(250, BOOK_MAP.size);
    if (_suggestDictCache.sig === sig && _suggestDictCache.list.length) return _suggestDictCache.list;
    const map = new Map();
    const addEntry = (text, sub, kind) => {
      const clean = String(text || '').split('—')[0].replace(/\s+/g, ' ').trim();
      const norm = normFuzzyAr(clean);
      if (!clean || norm.length < 2 || map.has(norm)) return;
      map.set(norm, { text: clean, sub: sub || '', kind: kind || 'book', norm, col: collapseRepeats(norm) });
    };
    (state.recentQ || []).forEach(q => addEntry(q, 'بحث سابق', 'recent'));
    (CATS.QUICK_PROMPTS || []).forEach(p => addEntry(p, 'مقترح', 'prompt'));
    const curArr = CATS.CURATED || [];
    let vaultIdxAdded = 0;
    for (let i = 0; i < curArr.length; i++) {
      const b = curArr[i];
      if (!b || !b.title) continue;
      if (b._fromVault) {
        if (vaultIdxAdded >= 2400) continue;
        vaultIdxAdded++;
      } else if (b.author && b.author !== 'مؤلف عربي' && b.author !== 'Classic Author') {
        addEntry(b.author, 'مؤلف', 'author');
      }
      addEntry(b.title, b.author || 'كتاب مقترح', 'book');
    }
    let bmAdded = 0;
    BOOK_MAP.forEach(b => {
      if (bmAdded++ > 320) return;
      if (b && b.title) addEntry(b.title, b.author || b.source || '', 'book');
    });
    const list = Array.from(map.values());
    _suggestDictCache = { sig, list };
    return list;
  }

  function getLocalSearchSuggestions(rawQ) {
    const qNorm = normFuzzyAr(rawQ);
    if (qNorm.length < 2) return { correction: '', items: [] };
    const qCol = collapseRepeats(qNorm);
    const dict = buildSearchSuggestDict();
    const prefixHits = [];
    const subHits = [];
    let bestFuzzy = null;
    const maxDist = Math.max(2, Math.floor(qNorm.length / 3) + 1);
    const qWords = qNorm.split(' ').filter(w => w.length >= 3);
    let fuzzyChecked = 0;

    for (let i = 0; i < dict.length; i++) {
      const d = dict[i];
      if (d.norm === qNorm) continue;
      if (d.norm.startsWith(qNorm)) {
        prefixHits.push(d);
        continue;
      }
      if (d.norm.includes(qNorm) || (qCol.length >= 3 && d.col.includes(qCol))) {
        if (subHits.length < 16) subHits.push(d);
        continue;
      }
      if (prefixHits.length + subHits.length >= 8 || fuzzyChecked >= 450) continue;
      fuzzyChecked++;
      if (Math.abs(d.norm.length - qNorm.length) <= maxDist) {
        const dist = Math.min(damerauLevenshtein(qNorm, d.norm), damerauLevenshtein(qCol, d.col));
        if (dist <= maxDist) {
          const score = (100 - dist * 14) - Math.abs(d.norm.length - qNorm.length) * 2;
          if (!bestFuzzy || score > bestFuzzy.score) {
            bestFuzzy = { item: d, dist, score };
          }
          continue;
        }
      }
      if (qWords.length >= 1 && qWords.length <= 3) {
        const dWords = d.norm.split(' ').filter(w => w.length >= 3);
        if (dWords.length >= qWords.length && dWords.length <= 8) {
          let totalDist = 0;
          let matchedAll = true;
          for (const qw of qWords) {
            let minW = 99;
            for (const dw of dWords) {
              if (Math.abs(dw.length - qw.length) > 2) continue;
              const wd = Math.min(damerauLevenshtein(qw, dw), damerauLevenshtein(collapseRepeats(qw), collapseRepeats(dw)));
              if (wd < minW) minW = wd;
            }
            if (minW > Math.max(1, Math.floor(qw.length / 3))) { matchedAll = false; break; }
            totalDist += minW;
          }
          if (matchedAll) {
            const score = (90 - totalDist * 15) - Math.abs(dWords.length - qWords.length) * 3;
            if (!bestFuzzy || score > bestFuzzy.score) {
              bestFuzzy = { item: d, dist: totalDist, score };
            }
          }
        }
      }
    }

    const items = [...prefixHits.slice(0, 4), ...subHits.slice(0, 4)];
    if (items.length < 6 && CATS && typeof CATS.searchCatalog === 'function') {
      const catHits = CATS.searchCatalog(rawQ, { limit: 6 });
      const seenSug = new Set(items.map(it => it.norm));
      for (const cb of catHits) {
        if (!cb || !cb.title) continue;
        const n = normFuzzyAr(cb.title);
        if (!n || seenSug.has(n)) continue;
        seenSug.add(n);
        items.push({ text: cb.title, sub: cb.author || cb.subCat || 'مكتبة مداد', kind: 'book', norm: n, col: collapseRepeats(n) });
        if (items.length >= 8) break;
      }
    }
    const correction = (bestFuzzy && bestFuzzy.score >= 40) ? bestFuzzy.item.text : '';
    if (correction && !items.some(it => it.text === correction)) {
      items.unshift(bestFuzzy.item);
    }
    return { correction, items: items.slice(0, 8) };
  }

  let _suggestTimer = null;
  let _suggestSeq = 0;
  let _suggestSelIdx = -1;

  function hideSearchSuggest() {
    const box = $('searchSuggestBox');
    if (box) box.classList.add('hidden');
    _suggestSelIdx = -1;
  }

  function renderSuggestDom(box, correction, items) {
    if (!box) return;
    if (!correction && (!items || !items.length)) {
      hideSearchSuggest();
      return;
    }
    _suggestSelIdx = -1;
    const dymHtml = correction
      ? ('<button type="button" class="suggest-didyoumean" data-sug-pick="' + esc(correction) + '">'
        + '<span>هل تقصد: <strong>' + esc(correction) + '</strong>؟</span>'
        + '<span class="suggest-item-sub">تصحيح إملائي • بحث مباشر</span></button>')
      : '';
    const rowsHtml = (items || []).slice(0, 8).map((it, idx) =>
      '<button type="button" class="suggest-item" data-sug-idx="' + idx + '" data-sug-pick="' + esc(it.text) + '">'
      + '<span class="suggest-item-main">' + SVG.search + '<span>' + esc(it.text) + '</span></span>'
      + '<span class="suggest-item-sub">' + esc(it.sub || '') + '</span>'
      + '</button>'
    ).join('');
    box.innerHTML = dymHtml + rowsHtml;
    box.classList.remove('hidden');
    box.querySelectorAll('[data-sug-pick]').forEach(btn => {
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = () => {
        const chosen = btn.dataset.sugPick;
        if (!chosen) return;
        $('q').value = chosen;
        if ($('qClear')) $('qClear').classList.remove('hidden');
        hideSearchSuggest();
        hideRecentBar();
        runSearch(chosen);
      };
    });
  }

  function triggerLiveSuggest(rawQ) {
    const q = String(rawQ || '').trim();
    const box = $('searchSuggestBox');
    if (!box || q.length < 2) {
      hideSearchSuggest();
      if (document.activeElement === $('q') && q.length === 0) showRecentBar();
      return;
    }
    hideRecentBar();
    const localRes = getLocalSearchSuggestions(q);
    renderSuggestDom(box, localRes.correction, localRes.items);

    const seq = ++_suggestSeq;
    if (_suggestTimer) clearTimeout(_suggestTimer);
    if (!S || typeof S.fetchSearchSuggestions !== 'function') return;
    _suggestTimer = setTimeout(async () => {
      const remote = await S.fetchSearchSuggestions(q).catch(() => ({ correction: '', suggestions: [] }));
      if (seq !== _suggestSeq || !$('q') || $('q').value.trim() !== q || document.activeElement !== $('q')) return;
      const mergedItems = localRes.items.slice();
      const seenNorm = new Set(mergedItems.map(it => normFuzzyAr(it.text)));
      const finalCorr = remote.correction || localRes.correction || '';
      (remote.suggestions || []).forEach(sg => {
        const n = normFuzzyAr(sg);
        if (n && !seenNorm.has(n)) {
          seenNorm.add(n);
          mergedItems.push({ text: sg, sub: 'اقتراح فوري', kind: 'remote' });
        }
      });
      renderSuggestDom(box, finalCorr, mergedItems);
    }, 280);
  }

  function showRecentBar() {
    const rb = $('recentSearches');
    if (!rb) return;
    if ($('q') && $('q').value.trim().length >= 2) return;
    if (state.recentQ && state.recentQ.length) rb.classList.remove('hidden');
  }

  function hideRecentBar() {
    const rb = $('recentSearches');
    if (rb) rb.classList.add('hidden');
  }

  function renderQuickPrompts() {
    const qpHost = $('quickPrompts');
    if (qpHost) {
      const authorPrompts = ['نجيب محفوظ', 'أحمد خالد توفيق', 'غسان كنفاني', 'أجاثا كريستي', 'دوستويفسكي', 'د. محمد طه'];
      const bookPrompts = ['العادات الذرية', 'الخيميائي', 'الإنسان يبحث عن المعنى', 'الأيام', 'شيرلوك هولمز'];
      qpHost.innerHTML =
        '<div class="search-prompts-group">'
        + '<span class="search-prompts-label">مؤلفون</span>'
        + '<div class="search-prompts-grid">'
        + authorPrompts.map(t => '<button type="button" class="chip" data-qp="' + esc(t) + '">' + esc(t) + '</button>').join('')
        + '</div></div>'
        + '<div class="search-prompts-group">'
        + '<span class="search-prompts-label">كتب</span>'
        + '<div class="search-prompts-grid">'
        + bookPrompts.map(t => '<button type="button" class="chip" data-qp="' + esc(t) + '">' + esc(t) + '</button>').join('')
        + '</div></div>';
      qpHost.querySelectorAll('button[data-qp]').forEach(b => {
        b.onclick = () => { $('q').value = b.dataset.qp; runSearch(b.dataset.qp); };
      });
    }

    const emptyRecent = $('searchEmptyRecent');
    if (emptyRecent) {
      if (state.recentQ && state.recentQ.length) {
        emptyRecent.classList.remove('hidden');
        emptyRecent.innerHTML =
          '<div class="search-hub-head"><span>عمليات البحث الأخيرة</span><button type="button" id="btnClearRecentSearch" class="link-btn" style="font-size:12px">مسح السجل</button></div>'
          + '<div class="search-prompts-grid">'
          + state.recentQ.slice(0, 6).map(q => '<button type="button" class="chip" data-srq="' + esc(q) + '">' + esc(q) + '</button>').join('')
          + '</div>';
        emptyRecent.querySelectorAll('[data-srq]').forEach(b => {
          b.onclick = () => { $('q').value = b.dataset.srq; runSearch(b.dataset.srq); };
        });
        if ($('btnClearRecentSearch')) {
          $('btnClearRecentSearch').onclick = () => {
            state.recentQ = [];
            saveJson('wq_recent_q', []);
            renderQuickPrompts();
          };
        }
      } else {
        emptyRecent.classList.add('hidden');
        emptyRecent.innerHTML = '';
      }
    }

    const qgHost = $('searchQuickGenres');
    if (qgHost && Array.isArray(CATS.GENRE_DIRECTORY)) {
      const picks = ['arabic_lit', 'psychology', 'self_help', 'science', 'mystery', 'historical_fiction', 'fantasy', 'medicine'];
      const picked = picks.map(id => CATS.GENRE_DIRECTORY.find(g => g.id === id)).filter(Boolean);
      const list = picked.length >= 8 ? picked : CATS.GENRE_DIRECTORY.slice(0, 8);
      qgHost.innerHTML = list.map(g =>
        '<button type="button" class="search-genre-tile" data-qgenre-id="' + esc(g.id) + '">'
        + '<span class="search-genre-ic">' + catIcon(g.iconKey) + '</span>'
        + '<span class="search-genre-meta"><strong>' + esc(g.name) + '</strong><span>' + esc(g.enName || '') + '</span></span>'
        + '</button>'
      ).join('');
      qgHost.querySelectorAll('[data-qgenre-id]').forEach(btn => {
        btn.onclick = () => {
          ensureVaultLoaded();
          openGenreInDiscover(btn.dataset.qgenreId);
          if (typeof renderDiscover === 'function') renderDiscover(true);
        };
      });
    }

    const rb = $('recentSearches');
    if (rb) {
      if (state.recentQ.length) {
        rb.innerHTML = '<span style="font-size:12px;color:var(--muted)">أبحاث سابقة:</span>'
          + state.recentQ.slice(0, 6).map(q => '<button class="chip" data-rq="' + esc(q) + '">' + esc(q) + '</button>').join('');
        rb.querySelectorAll('button').forEach(b => {
          b.onmousedown = (e) => { e.preventDefault(); };
          b.onclick = () => {
            $('q').value = b.dataset.rq;
            hideRecentBar();
            runSearch(b.dataset.rq);
          };
        });
        if (document.activeElement === $('q')) rb.classList.remove('hidden');
        else rb.classList.add('hidden');
      } else {
        rb.innerHTML = '';
        rb.classList.add('hidden');
      }
    }
  }

  function normSearchKey(b) {
    return (b.title || '').toLowerCase().replace(/[^\u0600-\u06FFa-z0-9]/g, '') + '_' + (b.sourceId || '') + '_' + (b.url || b.id || '').slice(-16);
  }

  function extractBookPartTag(rawTitle) {
    const s = String(rawTitle || '').toLowerCase();
    const ordMap = { 'الاول': '1', 'الأول': '1', 'الثاني': '2', 'الثالث': '3', 'الرابع': '4', 'الخامس': '5', 'السادس': '6', 'السابع': '7', 'الثامن': '8', 'التاسع': '9', 'العاشر': '10' };
    let m = s.match(/(?:الجزء|جزء|ج|المجلد|مجلد|الكتاب|الحلقه|الحلقة|عدد|موسم|vol\.?|part|book|season|#)\s*(\d{1,3}|[أإا]ل(?:[أا]ول|ثاني|ثالث|رابع|خامس|سادس|سابع|ثامن|عاشر))/i);
    if (m && m[1]) {
      const v = ordMap[m[1].replace(/^[أإ]/, 'ا')] || m[1];
      return v;
    }
    m = s.match(/[-:\s#](\d{1,2})\s*(?:$|\()/);
    if (m && m[1] && Number(m[1]) >= 2 && Number(m[1]) <= 30) return m[1];
    return '';
  }

  function extractCoreBookTitle(b) {
    let raw = String((b && b.title) || '').trim();
    if (!raw) return '';
    // Keep Arabic half before bilingual dash separator, unless the English half is the only part
    if (raw.includes('—')) raw = raw.split('—')[0].trim();
    // Strip subtitles/publishers/series after : or | or / or - when core prefix has >= 4 chars
    const splitSubs = raw.split(/\s*(?::|\||–|—|\s-\s|\/)\s*/);
    if (splitSubs[0] && splitSubs[0].trim().length >= 4) raw = splitSubs[0].trim();
    // Strip explicit author/edition clauses
    raw = raw
      .replace(/(?:\s+(?:للكاتب|للمؤلف|تأليف|بقلم|للدكتور|ترجمة|تحقيق|شرح|تقديم|دار\s+\S+|منشورات\s+\S+|مكتبة\s+\S+|لـ\s+\S+)).*$/i, '')
      .replace(/\((?:[^()]*?(?:pdf|epub|azw3|نسخة|النسخة|كاملة|مصور|دار|طبعة|الأصلية|مجانا|مترجم|رواية|كتاب)[^()]*)\)/gi, ' ')
      .replace(/\[[^\]]*\]/g, ' ');

    let k = normBookText(raw)
      .replace(/^(?:(?:تحميل|تنزيل|قراءة|مكتبه|مكتبة|كتاب|روايه|رواية|قصه|قصة|موسوعه|موسوعة|ديوان)\s+)+/, '')
      .replace(/\b(?:pdf|epub|azw3|mobi|fb2|cbz|djvu|نسخه|اصليه|كامله|مصور|مجانا)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Remove author name words if embedded at the end of title (e.g. "الايام طه حسين")
    const authRaw = String((b && b.author) || '').trim();
    if (authRaw && !/غير محدد|مكتبة|أرشيف|archive|scribd|تيليجرام|telegram/i.test(authRaw)) {
      const aToks = new Set(normBookText(authRaw).split(' ').filter(w => w.length >= 3));
      if (aToks.size) {
        const filtered = k.split(' ').filter(w => w && !aToks.has(w) && !aToks.has(w.replace(/^ال/, '')));
        if (filtered.length >= 1 && filtered.join(' ').length >= 3) k = filtered.join(' ');
      }
    }
    return k.trim();
  }

  function canonicalBookGroupKey(b) {
    const rawTitle = String((b && b.title) || '');
    const isSummary = /^(?:ملخص|خلاصة)\b|ملخص كتاب|\bsummary\s+of\b|\bworkbook\b/i.test(rawTitle);
    const partTag = extractBookPartTag(rawTitle);
    const core = extractCoreBookTitle(b);
    if (!core || core.length < 3) return String((b && b.id) || Math.random());

    // Collapse bilingual curated matches to one shared curated canonical key
    const aliasList = getCatalogAliasMap();
    const coreStem = core.replace(/\bال(?=[\u0600-\u06FF]{3,})/g, '');
    for (let i = 0; i < aliasList.length; i++) {
      const entry = aliasList[i];
      for (const ak of entry.keys) {
        if (ak === core || ak.replace(/\bال(?=[\u0600-\u06FF]{3,})/g, '') === coreStem) {
          return (isSummary ? 'sum:' : '') + 'cur:' + i + (partTag ? '#p' + partTag : '');
        }
      }
    }
    return (isSummary ? 'sum:' : '') + core + (partTag ? '#p' + partTag : '');
  }

  function getPreferredFormat() {
    return state.prefFormat === 'epub' ? 'epub' : 'pdf';
  }

  function scoreEditionQuality(labelOrFile, urlOrName, sourceName) {
    let decoded = String(urlOrName || '');
    try { decoded = decodeURIComponent(decoded); } catch (_) {}
    const meta = (String(labelOrFile || '') + ' ' + decoded + ' ' + String(sourceName || '')).toLowerCase();
    let sc = 0;
    if (/\b(hq|hd|high[\s_-]?res|high[\s_-]?quality|original|vector|digital|epub3|searchable|retail|clean)\b|النسخة الأصلية|نسخة أصلية|الطبعة الأصلية|طبعة دار|طبعة كاملة|جودة عالية|دقة عالية|أصلي|منسق|ملون/i.test(meta)) {
      sc += 26;
    }
    if (/epub3\.images/i.test(meta)) sc += 12;
    else if (/\.noimages\b/i.test(meta)) sc -= 18;
    if (/_bw\.pdf|_text\.pdf|_abbyy\.|_djvu\.|_jp2|compressed|low[\s_-]?res|low[\s_-]?quality|small[\s_-]?size|thumbnail|نسخة مصغرة|مضغوط|جودة منخفضة|جودة ضعيفة|نص فقط|أبيض وأسود/i.test(meta)) {
      sc -= 110;
    }
    if (/\.zip(?:\?|#|$)/i.test(decoded)) sc -= 75;
    if (/\b(sample|preview|excerpt)\b|_sample\.|_preview\.|عينة مجانية|معاينة فقط/i.test(meta)) sc -= 120;
    return sc;
  }

  function scoreBookQuality(b, qIsArabic) {
    if (!b) return -999;
    let sc = Number(b._relScore || 0) * 1.4;
    const matches = findDownloadedMatches(b);
    if (matches.some(m => m.hasReadProgress)) sc += 600;
    else if (matches.length > 0) sc += 380;
    if (b.dlUrl && !/t\.me\/|scribd\.com\/search/i.test(String(b.dlUrl))) sc += 140;
    const prefFmt = getPreferredFormat();
    const fmt = String(b.format || '').toLowerCase();
    const isComicResult = Boolean(b.isComic || b.cat === 'comics_manga' || state.searchScope === 'comics');
    if (isComicResult && fmt.includes('cbz')) {
      sc += 125;
    } else if (prefFmt === 'pdf') {
      if (fmt.includes('pdf')) sc += 110;
      else if (fmt.includes('epub')) sc += 70;
      else if (fmt.includes('azw3') || fmt.includes('mobi')) sc += 60;
      else if (fmt.includes('cbz')) sc += 55;
    } else {
      if (fmt.includes('epub')) sc += 110;
      else if (fmt.includes('azw3') || fmt.includes('mobi')) sc += 80;
      else if (fmt.includes('pdf')) sc += 65;
      else if (fmt.includes('cbz')) sc += 55;
    }
    sc += scoreEditionQuality('', b.dlUrl || b.url || '', b.source || '');
    const srcTier = {
      yskcomics: 86,
      getcomics: 82,
      hindawi: 72,
      standardebooks: 72,
      standard: 72,
      gutendex: 70,
      gutenberg: 68,
      openstax: 68,
      feedbooks: 66,
      opentextbooks: 66,
      doab: 65,
      oapen: 64,
      arabic_pd: 62,
      pdfroom: 62,
      ebookhunter: 60,
      zenodo: 60,
      openalex: 58,
      wikibooks: 58,
      archive: 64,
      '8gharb': 64,
      foulabook: 62,
      eric: 66,
      hal: 64,
      doaj: 62,
      alarabimag: 58,
      wikisource: 56,
      noorbook: 56,
      scribd: 52,
      waqfeya: 50,
      openlibrary: 48,
      libgen: 46,
      telegram: 40,
    };
    sc += (srcTier[String(b.sourceId || '').toLowerCase()] || 35);
    if (qIsArabic && b.lang === 'ar') sc += 28;
    if (b.cover) sc += 32;
    if (b.summary && String(b.summary).length > 35) sc += 22;
    if (b.pages && Number(b.pages) > 15) sc += 16;
    if (Number(b._variantCount || 1) > 1) sc += Math.min(40, Number(b._variantCount) * 8);
    return sc;
  }

  function groupAndRankSearchResults(rawList, qIsArabic) {
    if (!Array.isArray(rawList) || !rawList.length) return [];
    const groups = [];
    const exactMap = new Map();

    const normStemToks = (text) => {
      return normBookText(text)
        .split(' ')
        .map(w => w.replace(/^و?(?:ال)?(?=[\u0600-\u06FF]{3,})/, ''))
        .filter(w => w.length >= 2 && !/^(?:في|من|علي|الي|عن|مع|او|و|the|and|of|in|a|an)$/.test(w));
    };
    const isGroupCompatible = (gMeta, nb, partTag, isSum, toks) => {
      if (gMeta.isSummary !== isSum || gMeta.partTag !== partTag || Boolean(gMeta.rep.isComic) !== Boolean(nb.isComic)) return false;
      // Do not merge different authors when both provide distinct real author names
      const sa = String(gMeta.rep.author || '').trim();
      const ca = String(nb.author || '').trim();
      if (sa && ca && !/غير محدد|أرشيف|archive|scribd|ويكي|تيليجرام|telegram/i.test(sa) && !/غير محدد|أرشيف|archive|scribd|ويكي|تيليجرام|telegram/i.test(ca)) {
        if (typeof S.expandAuthorTokens === 'function') {
          const sA = S.expandAuthorTokens(sa);
          const cA = S.expandAuthorTokens(ca);
          if (sA.length && cA.length && (sA.some(S.isArabicText) === cA.some(S.isArabicText))) {
            const overlapA = sA.some(x => S.tokenMatches(x, '', cA));
            if (!overlapA) return false;
          }
        }
      }
      if (gMeta.stemStr === toks.join(' ') && toks.length) return true;
      // If one card lacked an author metadata field and embedded the other's author in its title, strip matched author words before similarity check
      const stripKnownAuth = (tArr, authStr) => {
        if (!authStr || /غير محدد|أرشيف|archive|scribd|ويكي|تيليجرام|telegram/i.test(authStr)) return tArr;
        const aWords = new Set(normStemToks(authStr));
        const pruned = tArr.filter(w => !aWords.has(w));
        return pruned.length >= 1 ? pruned : tArr;
      };
      const effA = stripKnownAuth(gMeta.toks, ca);
      const effB = stripKnownAuth(toks, sa);
      if (effA.join(' ') === effB.join(' ') && effA.length) return true;
      if (!effB.length || !effA.length) return false;
      const setA = new Set(effA);
      const setB = new Set(effB);
      let inter = 0;
      setA.forEach(t => { if (setB.has(t)) inter++; });
      const minLen = Math.min(setA.size, setB.size);
      const maxLen = Math.max(setA.size, setB.size);
      if (minLen >= 2 && (inter / minLen) >= 0.9 && maxLen <= minLen + 2) return true;
      if ((inter / (setA.size + setB.size - inter)) >= 0.72) return true;
      return false;
    };

    for (const raw of rawList) {
      const nb = registerBook(raw);
      const gk = canonicalBookGroupKey(nb);
      let gObj = exactMap.get(gk);
      const partTag = extractBookPartTag(nb.title);
      const isSum = /^(?:ملخص|خلاصة)\b|ملخص كتاب|\bsummary\s+of\b|\bworkbook\b/i.test(String(nb.title || ''));
      const toks = normStemToks(extractCoreBookTitle(nb) || nb.title);
      // Extract bilingual alias keys if title uses "Arabic — English" separator
      const aliasKeys = [];
      if (String(nb.title || '').includes('—')) {
        String(nb.title || '').split('—').forEach(p => {
          const ak = extractCoreBookTitle({ title: p, author: nb.author });
          if (ak && ak.length >= 3) aliasKeys.push((isSum ? 'sum:' : '') + ak + (partTag ? '#p' + partTag : ''));
        });
      }
      if (!gObj) {
        for (const ak of aliasKeys) {
          if (exactMap.has(ak)) { gObj = exactMap.get(ak); break; }
        }
      }
      if (!gObj) {
        for (let i = 0; i < groups.length; i++) {
          if (isGroupCompatible(groups[i], nb, partTag, isSum, toks)) {
            gObj = groups[i];
            exactMap.set(gk, gObj);
            break;
          }
        }
      }
      if (!gObj) {
        gObj = { rep: nb, partTag, isSummary: isSum, toks, stemStr: toks.join(' '), variants: [nb] };
        exactMap.set(gk, gObj);
        aliasKeys.forEach(ak => { if (!exactMap.has(ak)) exactMap.set(ak, gObj); });
        groups.push(gObj);
      } else {
        gObj.variants.push(nb);
        exactMap.set(gk, gObj);
        aliasKeys.forEach(ak => { if (!exactMap.has(ak)) exactMap.set(ak, gObj); });
      }
    }

    const out = [];
    for (const gObj of groups) {
      const variants = gObj.variants;
      variants.sort((a, b) => scoreBookQuality(b, qIsArabic) - scoreBookQuality(a, qIsArabic));
      const best = Object.assign({}, variants[0]);
      best._mergedVariants = variants.slice(1);
      const srcSeen = new Set();
      const srcNames = [];
      for (const v of variants) {
        if (!best.cover && v.cover) best.cover = v.cover;
        if (!best.dlUrl && v.dlUrl) best.dlUrl = v.dlUrl;
        if (!best.summary && v.summary) best.summary = v.summary;
        if (!best.pages && v.pages) best.pages = v.pages;
        if ((!best.author || best.author === 'مؤلف غير محدد') && v.author && v.author !== 'مؤلف غير محدد') best.author = v.author;
        const sn = String(v.source || '').trim();
        if (sn && !srcSeen.has(sn)) {
          srcSeen.add(sn);
          srcNames.push(sn);
        }
      }
      best._sourceNames = srcNames;
      best._variantCount = Math.max(srcNames.length, variants.length > 1 ? variants.length : 1);
      BOOK_MAP.set(best.id, best);
      out.push(best);
    }

    out.sort((a, b) => scoreBookQuality(b, qIsArabic) - scoreBookQuality(a, qIsArabic));
    return out;
  }

  function passesSearchFilter(b) {
    if (state.searchLang && b.lang !== state.searchLang) return false;
    if (state.searchFmt && !(b.format || '').toLowerCase().includes(state.searchFmt)) return false;
    return true;
  }

  function refilterSearchGrid() {
    const filtered = state.searchResults.filter(passesSearchFilter);
    renderCards($('searchGrid'), filtered);
    $('searchEmpty').classList.toggle('hidden', filtered.length > 0 || !!state.searchQuery);
  }

  const COMIC_PLATFORMS = [
    { id: 'all', label: 'كل المنصات' },
    { id: 'mangadex', label: 'MangaDex مانجا ومانهوا' },
    { id: 'azoramoon', label: 'أزورا مانهوا' },
    { id: 'olympustaff', label: 'أولمبوس مانجا' },
    { id: 'mangapill', label: 'Mangapill' },
    { id: 'telegram_comics', label: 'تيليجرام مانجا وكوميكس' },
    { id: 'yskcomics', label: 'YSK Comics' },
    { id: 'comicsgate', label: 'بوابة الكوميكس' },
    { id: 'arabcomics', label: 'عرب كوميكس' },
    { id: 'comicverse', label: 'Comicverse' },
    { id: 'azcomics', label: 'AZComics' },
    { id: 'webtoon', label: 'WEBTOON' },
    { id: 'globalcomix', label: 'GlobalComix' },
    { id: 'tapas', label: 'Tapas' },
  ];

  function matchesComicPlatform(b, pid) {
    if (!b || !pid || pid === 'all') return true;
    if (b.sourceId === pid || b.resolverType === pid) return true;
    const hay = (String(b.source || '') + ' ' + String(b.url || '')).toLowerCase();
    if (pid === 'mangadex') return hay.includes('mangadex');
    if (pid === 'azoramoon') return hay.includes('azoramoon') || hay.includes('أزورا');
    if (pid === 'olympustaff') return hay.includes('olympustaff') || hay.includes('أولمبوس');
    if (pid === 'mangapill') return hay.includes('mangapill');
    if (pid === 'telegram_comics') return b.sourceId === 'telegram_comics' || (b.isComic && (hay.includes('تيليجرام') || hay.includes('t.me/')));
    if (pid === 'yskcomics') return hay.includes('ysk');
    if (pid === 'comicsgate') return hay.includes('comicsgate') || hay.includes('بوابة الكوميكس');
    if (pid === 'arabcomics') return hay.includes('arabcomics') || hay.includes('عرب كوميكس');
    if (pid === 'comicverse') return hay.includes('comicverse') || hay.includes('arcomixverse');
    if (pid === 'azcomics') return hay.includes('azcomics');
    if (pid === 'webtoon') return hay.includes('webtoon');
    if (pid === 'globalcomix') return hay.includes('globalcomix');
    if (pid === 'tapas') return hay.includes('tapas');
    return false;
  }

  const OPEN_LIBRARIES = [
    { id: 'all', label: 'كل المكتبات المفتوحة', sub: 'شامل', icon: 'grid', hub: false },
    { id: 'noorbook', label: 'مكتبة نور (+مليون)', sub: 'تصفح حي لأكبر مكتبة عربية', icon: 'bookOpen', hub: true },
    { id: 'hindawi', label: 'مؤسسة هنداوي', sub: 'أدب وفكر عربي مفتوح', icon: 'bookOpen', hub: true },
    { id: 'wikisource_ar', label: 'ويكي مصدر العربي', sub: 'عيون التراث والأدب PDF', icon: 'feather', hub: true },
    { id: 'ar_pd', label: 'التراث والملكية العامة', sub: 'أمهات الكتب العربية', icon: 'scroll', hub: true },
    { id: 'gutendex', label: 'Project Gutenberg', sub: '+70 ألف كتاب ملكية عامة', icon: 'globe', hub: true },
    { id: 'standard', label: 'Standard Ebooks', sub: 'كلاسيكيات EPUB فاخرة', icon: 'sparkle', hub: true },
    { id: 'feedbooks', label: 'Feedbooks PD', sub: 'روايات الملكية العامة', icon: 'quill', hub: true },
    { id: 'openlibrary', label: 'Open Library & IA', sub: 'الأرشيف والمكتبة المفتوحة', icon: 'compass', hub: true },
    { id: 'doab', label: 'DOAB & OAPEN', sub: 'كتب أكاديمية محكّمة', icon: 'columns', hub: true },
    { id: 'openstax', label: 'OpenStax & Textbooks', sub: 'مراجع جامعية مصورة PDF', icon: 'atom', hub: true },
    { id: 'arxiv', label: 'arXiv & OpenAlex', sub: 'أبحاث وكتب علمية مفتوحة', icon: 'rocket', hub: true },
    { id: 'wikibooks', label: 'ويكي الكتب', sub: 'كتب تعليمية مفتوحة', icon: 'bookOpen', hub: false },
    { id: 'librivox', label: 'LibriVox صوتية', sub: 'كتب مسموعة مجانية كاملة', icon: 'headphones', hub: true },
  ];

  function renderOpenLibrariesStrip() {
    const el = $('searchOpenLibs');
    if (!el) return;
    const active = state.searchScope === 'open';
    el.classList.toggle('hidden', !active);
    if (!active) return;
    const curId = state.searchOpenLib || 'all';
    el.innerHTML = OPEN_LIBRARIES.map(lib =>
      '<button type="button" class="chip' + (curId === lib.id ? ' on' : '') + '" data-openlib-chip="' + esc(lib.id) + '">' + esc(lib.label) + '</button>'
    ).join('');
    el.querySelectorAll('[data-openlib-chip]').forEach(btn => {
      btn.onclick = () => selectOpenLibrarySource(btn.dataset.openlibChip);
    });
  }

  function selectOpenLibrarySource(libId) {
    if (!libId) return;
    if (libId === 'librivox') {
      const qVal = $('q') ? $('q').value.trim() : '';
      switchTab('audiobooks');
      const freeBtn = document.querySelector('#abCatPills button[data-abcat="free"]');
      if (freeBtn) freeBtn.click();
      if (qVal && $('abSearchInput')) {
        $('abSearchInput').value = qVal;
        if ($('abSearchForm')) $('abSearchForm').dispatchEvent(new Event('submit', { cancelable: true }));
      }
      return;
    }
    state.searchScope = 'open';
    state.searchOpenLib = libId;
    const enOnlyLibs = ['gutendex', 'standard', 'feedbooks', 'doab', 'openstax', 'openlibrary', 'arxiv'];
    const arOnlyLibs = ['hindawi', 'wikisource_ar', 'ar_pd'];
    if ((state.searchLang === 'ar' && enOnlyLibs.includes(libId)) || (state.searchLang === 'en' && arOnlyLibs.includes(libId))) {
      state.searchLang = '';
      if ($('langFilter')) {
        $('langFilter').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.lang === ''));
      }
    }
    if ($('sourceScope')) {
      $('sourceScope').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.scope === 'open'));
    }
    renderOpenLibrariesStrip();
    const curQ = $('q') ? $('q').value.trim() : '';
    if (curQ) runSearch(curQ);
    else browseOpenLibrary(libId);
  }

  async function browseOpenLibrary(libId) {
    if (!S || typeof S.browseOrSearchOpenSource !== 'function') return;
    const mySeq = ++state.searchSeq;
    const meta = OPEN_LIBRARIES.find(x => x.id === libId) || OPEN_LIBRARIES[0];
    switchTab('search');
    renderOpenLibrariesStrip();
    $('searchEmpty').classList.add('hidden');
    const statusBar = $('searchStatusBar');
    statusBar.classList.remove('hidden');
    statusBar.innerHTML = '<span class="spin"></span><span>جاري تحميل أشهر الكتب المفتوحة من ' + esc(meta.label) + '...</span>';
    $('qSpin').classList.remove('hidden');
    $('searchGrid').innerHTML = skeletonCardsHtml(6);

    try {
      let rawList = [];
      if (libId === 'all') {
        const chunks = await Promise.all([
          S.browseOrSearchOpenSource('hindawi', '').catch(() => []),
          S.browseOrSearchOpenSource('gutendex', '').catch(() => []),
          S.browseOrSearchOpenSource('standard', '').catch(() => []),
          S.browseOrSearchOpenSource('openstax', '').catch(() => []),
        ]);
        rawList = chunks.flat();
      } else {
        rawList = await S.browseOrSearchOpenSource(libId, '', { lang: state.searchLang }).catch(() => []);
      }
      if (state.searchSeq !== mySeq) return;
      const seen = new Set();
      const regs = [];
      for (const raw of (rawList || [])) {
        if (S.isGenuineBookItem && !S.isGenuineBookItem(raw)) continue;
        const nb = registerBook(raw);
        if (!isValidDisplayBook(nb)) continue;
        const k = normSearchKey(nb);
        if (seen.has(k)) continue;
        seen.add(k);
        regs.push(nb);
      }
      state.searchResults = regs;
      state.searchQuery = '';
      refilterSearchGrid();
      $('qSpin').classList.add('hidden');
      const backHtml = ' — <button type="button" id="btnBackOpenHub" class="link-btn">كل المكتبات المفتوحة ←</button>';
      if (regs.length) {
        statusBar.innerHTML = '<b>' + regs.length + '</b> كتاب من ' + esc(meta.label) + backHtml;
      } else {
        $('searchEmpty').classList.remove('hidden');
        statusBar.innerHTML = 'لم تتوفر نتائج فورية الآن من ' + esc(meta.label) + backHtml;
      }
      const backBtn = $('btnBackOpenHub');
      if (backBtn) {
        backBtn.onclick = () => {
          state.searchResults = [];
          $('searchGrid').innerHTML = '';
          statusBar.classList.add('hidden');
          $('searchEmpty').classList.remove('hidden');
          renderQuickPrompts();
        };
      }
    } catch (_) {
      if (state.searchSeq !== mySeq) return;
      $('qSpin').classList.add('hidden');
      statusBar.innerHTML = 'تعذّر الاتصال بالمكتبة الآن — <button type="button" id="btnBackOpenHub" class="link-btn">رجوع</button>';
      if ($('btnBackOpenHub')) {
        $('btnBackOpenHub').onclick = () => {
          statusBar.classList.add('hidden');
          $('searchEmpty').classList.remove('hidden');
        };
      }
    }
  }

  function renderComicPlatformStrip(mode) {
    const isSearch = mode === 'search';
    const el = $(isSearch ? 'searchComicPlatforms' : 'discComicPlatforms');
    if (!el) return;
    const active = isSearch
      ? (state.searchScope === 'comics')
      : (state.discCat === 'comics_manga');
    el.classList.toggle('hidden', !active || !isComicsVisible());
    if (!active || !isComicsVisible()) return;
    const curId = isSearch ? (state.searchComicPlat || 'all') : (state.discComicPlat || 'all');
    el.innerHTML = COMIC_PLATFORMS.map(p =>
      '<button type="button" class="chip comic-plat-chip' + (curId === p.id ? ' on' : '') + '" data-cplat="' + p.id + '">' + esc(p.label) + '</button>'
    ).join('');
    el.querySelectorAll('[data-cplat]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.cplat || 'all';
        if (isSearch) {
          state.searchComicPlat = pid;
          renderComicPlatformStrip('search');
          runSearch(state.searchQuery || $('q').value.trim() || 'كوميكس');
        } else {
          state.discComicPlat = pid;
          state.discLimit = 60;
          renderComicPlatformStrip('discover');
          renderDiscover(false);
          if (pid !== 'all') fetchCategoryLiveBooks('comics_manga', true);
        }
      };
    });
  }

  const searchQueryCache = new Map();

  async function runSearch(query, onlyCf, autoCorrected) {
    const q = (query || $('q').value || '').trim();
    if (!q) return;
    cancelBgWebSearch();

    if (S && typeof S.isAdultQuery === 'function' && S.isAdultQuery(q)) {
      state.searchQuery = q;
      state.searchResults = [];
      switchTab('search');
      $('qSpin').classList.add('hidden');
      if ($('qClear')) $('qClear').classList.remove('hidden');
      $('searchGrid').innerHTML = '';
      $('searchEmpty').classList.add('hidden');
      $('searchStatusBar').classList.remove('hidden');
      $('searchStatusBar').innerHTML = '<span>هذا المحتوى محظور وفق سياسة الاستخدام الآمن في مداد — جرّب البحث عن كتب أو كوميكس مناسبة.</span>';
      KTB.toast('هذا المحتوى محظور وفق سياسة الاستخدام الآمن');
      return;
    }

    state.searchQuery = q;
    state.recentQ = [q, ...state.recentQ.filter(x => x !== q)].slice(0, 8);
    saveJson('wq_recent_q', state.recentQ);
    hideRecentBar();
    hideSearchSuggest();
    renderQuickPrompts();

    switchTab('search');
    renderComicPlatformStrip('search');
    renderOpenLibrariesStrip();
    $('qSpin').classList.remove('hidden');
    if ($('qClear')) $('qClear').classList.remove('hidden');
    $('searchEmpty').classList.add('hidden');

    const statusBar = $('searchStatusBar');
    statusBar.classList.remove('hidden');

    const sc = state.searchScope === 'cf' ? 'all' : state.searchScope;
    const sLang = state.searchLang || '';
    const isGenericComic = !!(S && typeof S.isGenericComicQuery === 'function' && S.isGenericComicQuery(q));
    const isComicQ = sc === 'comics' || isGenericComic || !!(S && typeof S.isComicQuery === 'function' && S.isComicQuery(q));
    const cPlat = (sc === 'comics' && state.searchComicPlat) ? state.searchComicPlat : 'all';
    const oLib = (sc === 'open' && state.searchOpenLib) ? state.searchOpenLib : '';
    const cacheKey = sc + '|' + cPlat + '|' + oLib + '|' + sLang + '|' + q.toLowerCase();
    const cached = cacheKey ? searchQueryCache.get(cacheKey) : null;
    if (cached && (Date.now() - cached.at) < 3 * 60 * 1000 && cached.results.length) {
      state.searchSeq++;
      state.searchResults = cached.results.map(x => {
        const reg = registerBook(x);
        if (x._mergedVariants) reg._mergedVariants = x._mergedVariants;
        if (x._variantCount) reg._variantCount = x._variantCount;
        if (x._sourceNames) reg._sourceNames = x._sourceNames;
        return reg;
      });
      refilterSearchGrid();
      $('qSpin').classList.add('hidden');
      statusBar.innerHTML = 'النتائج: <b>' + state.searchResults.length + '</b> كتاب (مرتبة حسب الجودة) — ' + esc(cached.sources);
      return;
    }

    const mySeq = ++state.searchSeq;
    const seenKeys = new Set();
    const rawSearchPool = [];
    const loosePool = [];
    const looseSeen = new Set();
    const qIsArabic = /[\u0600-\u06FF]/.test(q);
    const preferArabicRank = sLang === 'ar' ? true : (sLang === 'en' ? false : qIsArabic);

    triggerNavSweep();
    covQueue.length = 0;
    covPendingIds.clear();
    if (KTB.abortHttp) KTB.abortHttp('modal');
    state.searchResults = [];
    $('searchGrid').innerHTML = skeletonCardsHtml(8);
    statusBar.innerHTML = '<span class="spin"></span><span>جاري البحث وتجميع النسخ حسب الجودة...</span>';
    markUiBusy(240);
    await new Promise((r) => requestAnimationFrame(r));
    if (state.searchSeq !== mySeq) return;

    let comicTerms = { arQuery: qIsArabic ? q : '', enQuery: !qIsArabic ? q : '', isGeneric: isGenericComic };
    if (isComicQ && S && typeof S.resolveComicSearchTerms === 'function') {
      try {
        const resolved = await S.resolveComicSearchTerms(q);
        if (state.searchSeq !== mySeq) return;
        if (resolved) comicTerms = resolved;
      } catch (_) { }
    }

    function scoreItemRel(nb, rawOpt) {
      if (!nb) return 0;
      const semBonus = (rawOpt && rawOpt._semanticRelBonus) || nb._semanticRelBonus || 0;
      if (isGenericComic && (nb.isComic || nb.cat === 'comics_manga')) {
        if (/^(?:mangadex|azoramoon|olympustaff|mangapill|yskcomics|getcomics)$/.test(String(nb.sourceId || ''))) return 220;
        return 160;
      }
      if (!(S && typeof S.scoreSearchRelevance === 'function')) {
        const hay = ((nb.title || '') + ' ' + (nb.author || '')).toLowerCase();
        return hay.includes(q.toLowerCase()) ? 100 : semBonus;
      }
      let rel = S.scoreSearchRelevance(q, nb, { broadSearch: true });
      if (semBonus > 0) rel = Math.max(rel, semBonus);
      if (rel === 0 && nb.sourceId === 'scribd' && nb.summary) {
        const nq = normBookText(q);
        const ns = normBookText(nb.summary);
        if (nq && ns) {
          if (ns.includes(nq)) {
            rel = 24;
          } else {
            const toks = nq.split(' ').filter(w => w.length >= 2);
            if (toks.length && toks.filter(w => ns.includes(w)).length >= Math.ceil(toks.length / 2)) {
              rel = 24;
            }
          }
        }
      }
      if (isComicQ && comicTerms) {
        if (comicTerms.arQuery && comicTerms.arQuery !== q) {
          rel = Math.max(rel, S.scoreSearchRelevance(comicTerms.arQuery, nb, { broadSearch: true }));
        }
        if (comicTerms.enQuery && comicTerms.enQuery !== q) {
          rel = Math.max(rel, S.scoreSearchRelevance(comicTerms.enQuery, nb, { broadSearch: true }));
        }
      }
      return rel;
    }

    // Coalesce rapid chunks via rAF & keep searchGrid grouped by book and ranked by quality
    let renderPending = false;
    function flushSortedGrid() {
      renderPending = false;
      if (state.searchSeq !== mySeq) return;
      state.searchResults = groupAndRankSearchResults(rawSearchPool, preferArabicRank);
      refilterSearchGrid();
    }

    function pushChunk(list) {
      if (state.searchSeq !== mySeq || !Array.isArray(list)) return;
      let added = false;
      for (const raw of list) {
        if (S && typeof S.isGenuineBookItem === 'function' && !S.isGenuineBookItem(raw)) continue;
        const nb = registerBook(raw);
        if (!isValidDisplayBook(nb)) continue;
        const rel = scoreItemRel(nb, raw);
        const k = normSearchKey(nb);
        if (rel > 0) {
          if (seenKeys.has(k)) continue;
          seenKeys.add(k);
          nb._relScore = rel;
          rawSearchPool.push(nb);
          added = true;
        } else if (loosePool.length < 16 && !looseSeen.has(k)) {
          const qWords = q.toLowerCase().split(/\s+/).filter(w => w.length >= 3);
          const hay = ((nb.title || '') + ' ' + (nb.author || '')).toLowerCase();
          if (qWords.some(w => hay.includes(w))) {
            looseSeen.add(k);
            nb._relScore = 1;
            loosePool.push(nb);
          }
        }
      }
      if (added && !renderPending) {
        renderPending = true;
        requestAnimationFrame(flushSortedGrid);
      }
    }

    if (typeof ensureVaultLoaded === 'function' && CATS && !CATS.VAULT_READY) {
      ensureVaultLoaded().then(() => {
        if (state.searchSeq !== mySeq) return;
        let extraBooks = [];
        if (typeof CATS.searchCatalog === 'function') {
          extraBooks = CATS.searchCatalog(q, { lang: sLang, limit: 90 });
        }
        if (extraBooks.length < 20 && REC && typeof REC.expandIntelligentSearchTerms === 'function' && typeof CATS.searchCatalog === 'function') {
          const sem = REC.expandIntelligentSearchTerms(q);
          for (const st of sem.terms.slice(0, 3)) {
            extraBooks.push(...CATS.searchCatalog(st, { lang: sLang, limit: 14 }));
          }
        }
        if (extraBooks.length) {
          pushChunk(extraBooks);
          if (REC && typeof REC.recordSearchIntent === 'function') {
            REC.recordSearchIntent(q, state.searchResults);
            state._lastHomeAlloc = null;
          }
        }
      });
    }

    // Instant curated + 105k+ pack catalog match + semantic intent expansion
    if (!(sc === 'open' && state.searchOpenLib && state.searchOpenLib !== 'all')) {
      let localHits = [];
      if (CATS && typeof CATS.searchCatalog === 'function') {
        localHits = CATS.searchCatalog(q, { lang: sLang, limit: 95 });
      } else {
        const scoredLocal = [];
        const curList = CATS.CURATED || [];
        for (let i = 0; i < curList.length; i++) {
          const b = curList[i];
          const rel = scoreItemRel(b);
          if (rel > 0) scoredLocal.push({ b, rel });
        }
        scoredLocal.sort((x, y) => y.rel - x.rel);
        localHits = scoredLocal.slice(0, 90).map(x => x.b);
      }
      if (localHits.length < 18 && REC && typeof REC.expandIntelligentSearchTerms === 'function' && typeof CATS.searchCatalog === 'function') {
        const sem = REC.expandIntelligentSearchTerms(q);
        const semCap = 18;
        let semAdded = 0;
        for (const st of sem.terms.slice(0, 2)) {
          if (semAdded >= semCap) break;
          const semHits = CATS.searchCatalog(st, { lang: sLang, limit: 8 });
          for (const sh of semHits) {
            sh._semanticRelBonus = 18;
            localHits.push(sh);
            semAdded++;
          }
        }
      }
      if (localHits.length) {
        pushChunk(localHits);
        if (REC && typeof REC.recordSearchIntent === 'function') {
          REC.recordSearchIntent(q, localHits);
          state._lastHomeAlloc = null;
        }
      }
    }

    const doneSources = [];
    const jobs = [];
    let scribdHttpCount = 0;
    const waitWrap = (p, ms) => (S && typeof S.withTimeout === 'function') ? S.withTimeout(p, ms || 9500, []) : p;
    const track = (label, p, timeoutMs) => waitWrap(p, timeoutMs || 9500).then(res => {
      if (state.searchSeq !== mySeq) return;
      const arr = Array.isArray(res) ? res : (res && res.items) || [];
      if (label === 'Scribd') scribdHttpCount += arr.length;
      if (arr.length) {
        doneSources.push(label + ' (' + arr.length + ')');
        pushChunk(arr);
      }
      statusBar.innerHTML = '<span class="spin"></span><span>جاري التجميع (' + state.searchResults.length + ' كتاب من ' + rawSearchPool.length + ' نسخة): ' + esc(doneSources.join(' • ') || 'جاري الاتصال...') + '</span>';
    }).catch(() => {});

    let pushedArchive = false;
    let pushedScribd = false;
    const arComicQ = (comicTerms && comicTerms.arQuery) || q;
    const enComicQ = (comicTerms && comicTerms.enQuery) || q;
    const wantArComics = sLang !== 'en' && sc !== 'global';
    const wantEnComics = sLang !== 'ar' && sc !== 'arabic';

    function pushComicJobs(fullMode) {
      if (wantArComics) {
        if (typeof S.searchAzoraMoon === 'function') {
          jobs.push(track('أزورا مانهوا ومانجا', S.searchAzoraMoon(arComicQ, { arQuery: arComicQ, enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchOlympusStaff === 'function') {
          jobs.push(track('أولمبوس مانجا ومانهوا', S.searchOlympusStaff(arComicQ, { arQuery: arComicQ, enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchMangaDex === 'function') {
          jobs.push(track('MangaDex عربي', S.searchMangaDex(enComicQ || arComicQ, { lang: 'ar', arQuery: arComicQ, enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchYskComics === 'function') {
          jobs.push(track('YSK Comics عربي', S.searchYskComics(arComicQ, { lang: 'ar', arQuery: arComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchArabComics === 'function') {
          jobs.push(track('عرب كوميكس', S.searchArabComics(arComicQ, { arQuery: arComicQ, enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchComicsGate === 'function') {
          jobs.push(track('ComicsGate', S.searchComicsGate(arComicQ, { arQuery: arComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchComicverse === 'function') {
          jobs.push(track('Comicverse عربي', S.searchComicverse(arComicQ, { arQuery: arComicQ, enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchAzComics === 'function') {
          jobs.push(track('AZComics', S.searchAzComics(arComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchArchiveComicsAr === 'function') {
          jobs.push(track('أرشيف الكوميكس', S.searchArchiveComicsAr(arComicQ, { rows: fullMode ? 14 : 10 })));
        }
        if (typeof S.searchComicsTelegram === 'function') {
          jobs.push(track('تيليجرام مانجا وكوميكس', S.searchComicsTelegram(arComicQ, { tag: 'search' })));
        }
      }
      if (wantEnComics) {
        if (typeof S.searchMangaDex === 'function') {
          jobs.push(track('MangaDex Global', S.searchMangaDex(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchMangapill === 'function') {
          jobs.push(track('Mangapill', S.searchMangapill(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchYskComics === 'function') {
          jobs.push(track('YSK Comics', S.searchYskComics(enComicQ, { lang: 'en', enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchGetComics === 'function') {
          jobs.push(track('GetComics', S.searchGetComics(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchWebtoon === 'function') {
          jobs.push(track('WEBTOON', S.searchWebtoon(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchGlobalComix === 'function') {
          jobs.push(track('GlobalComix', S.searchGlobalComix(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchTapas === 'function') {
          jobs.push(track('Tapas', S.searchTapas(enComicQ, { enQuery: enComicQ, browseHome: isGenericComic, tag: 'search' })));
        }
        if (typeof S.searchArchiveComicsEn === 'function') {
          jobs.push(track('Archive Comics', S.searchArchiveComicsEn(enComicQ, { rows: fullMode ? 14 : 10 })));
        }
        if (typeof S.searchLibgenComics === 'function') {
          jobs.push(track('LibGen Comics', S.searchLibgenComics(isGenericComic ? 'batman' : enComicQ, { tag: 'search' })));
        }
      }
    }

    if (!isGenericComic && (sc === 'arabic' || (sc === 'all' && qIsArabic && sLang !== 'en'))) {
      jobs.push(track('فولة بوك', S.searchFoulabook(q)));
      if (typeof S.searchAlukah === 'function') jobs.push(track('مكتبة الألوكة', S.searchAlukah(q)));
      if (typeof S.searchMaktabaAmma === 'function') jobs.push(track('المكتبة العامة', S.searchMaktabaAmma(q)));
      if (typeof S.search8gharb === 'function') jobs.push(track('قهوة 8 غرب', S.search8gharb(q)));
      jobs.push(track('مجلة العرب', S.searchAlarabimag(q)));
      jobs.push(track('مؤسسة هنداوي', S.searchHindawiHttp(q)));
      jobs.push(track('ويكي مصدر', S.searchWikisource(q)));
      if (typeof S.searchWikibooks === 'function') jobs.push(track('ويكي الكتب', S.searchWikibooks(q)));
      jobs.push(track('الوقفية', S.searchWaqfeya(q)));
      jobs.push(track('الأرشيف', S.searchArchive(q, { arabicOnly: false, rows: 14 })));
      if (typeof S.searchOpenAlexBooks === 'function') jobs.push(track('OpenAlex', S.searchOpenAlexBooks(q)));
      if (typeof S.searchZenodo === 'function') jobs.push(track('Zenodo', S.searchZenodo(q)));
      if (typeof S.searchHalOpenBooks === 'function') jobs.push(track('HAL Archive', S.searchHalOpenBooks(q)));
      if (typeof S.searchDoajArticles === 'function') jobs.push(track('DOAJ Open', S.searchDoajArticles(q)));
      pushedArchive = true;
      if (typeof S.searchScribd === 'function') {
        jobs.push(track('Scribd', S.searchScribd(q)));
        pushedScribd = true;
      }
      jobs.push(track('تيليجرام', S.searchTelegramChannels(q, { lang: qIsArabic ? 'ar' : 'en', maxChannels: 14, limitPerCh: 4 })));
      if (typeof S.searchTelegramMtproto === 'function' && S.getMtprotoConfig && S.getMtprotoConfig().url) {
        jobs.push(track('تيليجرام MTProto', S.searchTelegramMtproto(q, { format: getPreferredFormat() }), 18000));
      }
    }
    if (sc === 'telegram') {
      jobs.push(track('قنوات تيليجرام', S.searchTelegramChannels(q, { lang: qIsArabic ? 'ar' : 'en', maxChannels: 20, limitPerCh: 6, tag: 'search' }), 9500));
      if (typeof S.searchTelegramMtproto === 'function' && S.getMtprotoConfig && S.getMtprotoConfig().url) {
        jobs.push(track('بوت تيليجرام MTProto', S.searchTelegramMtproto(q, { format: getPreferredFormat(), tag: 'search' }), 18000));
      }
      jobs.push(track('قهوة 8 غرب', typeof S.search8gharb === 'function' ? S.search8gharb(q, { tag: 'search' }) : Promise.resolve([]), 8000));
      jobs.push(track('هنداوي (أرشيف)', S.searchHindawiHttp(q), 7000));
    }
    if (sc === 'comics') {
      const cPlat = state.searchComicPlat || 'all';
      if (cPlat !== 'all' && typeof S.searchComicPlatform === 'function') {
        const platMeta = COMIC_PLATFORMS.find(p => p.id === cPlat);
        jobs.push(track((platMeta && platMeta.label) || cPlat, S.searchComicPlatform(cPlat, q, {
          arQuery: arComicQ,
          enQuery: enComicQ,
          browseHome: isGenericComic,
          tag: 'search',
        }), 11000));
      } else {
        pushComicJobs(true);
      }
    }
    if (sc === 'open') {
      const selLib = state.searchOpenLib || 'all';
      if (selLib !== 'all' && typeof S.browseOrSearchOpenSource === 'function') {
        const libMeta = OPEN_LIBRARIES.find(x => x.id === selLib);
        jobs.push(track((libMeta && libMeta.label) || selLib, S.browseOrSearchOpenSource(selLib, q, { lang: sLang })));
      } else {
        if (sLang !== 'en') {
          jobs.push(track('مؤسسة هنداوي', S.searchHindawiHttp(q)));
          jobs.push(track('ويكي مصدر', S.searchWikisource(q, { lang: 'ar' })));
          if (typeof S.searchArabicPublicDomain === 'function') jobs.push(track('التراث والملكية العامة', S.searchArabicPublicDomain(q)));
        }
        if (sLang !== 'ar') {
          if (typeof S.searchGutendex === 'function') jobs.push(track('Project Gutenberg', S.searchGutendex(q)));
          jobs.push(track('Standard Ebooks', S.searchStandardEbooks(q)));
          if (typeof S.searchFeedbooksPd === 'function') jobs.push(track('Feedbooks PD', S.searchFeedbooksPd(q)));
          jobs.push(track('Open Library', S.searchOpenLibrary(enComicQ)));
        }
        jobs.push(new Promise((resolve) => {
          setTimeout(() => {
            if (state.searchSeq !== mySeq) { resolve(); return; }
            const w2 = [];
            if (typeof S.searchDoab === 'function') w2.push(track('DOAB', S.searchDoab(q)));
            if (typeof S.searchOapen === 'function') w2.push(track('OAPEN', S.searchOapen(q)));
            if (typeof S.searchOpenStax === 'function') w2.push(track('OpenStax', S.searchOpenStax(q)));
            if (typeof S.searchOpenTextbooks === 'function') w2.push(track('OpenTextbooks', S.searchOpenTextbooks(q)));
            if (typeof S.searchWikibooks === 'function') w2.push(track('ويكي الكتب', S.searchWikibooks(q, { lang: sLang })));
            w2.push(track('arXiv', S.searchArxiv(q)));
            if (typeof S.searchOpenAlexBooks === 'function') w2.push(track('OpenAlex', S.searchOpenAlexBooks(q)));
            if (typeof S.searchZenodo === 'function') w2.push(track('Zenodo', S.searchZenodo(q)));
            if (typeof S.searchEricBooks === 'function') w2.push(track('ERIC Library', S.searchEricBooks(q)));
            if (typeof S.searchHalOpenBooks === 'function') w2.push(track('HAL Archive', S.searchHalOpenBooks(q)));
            if (typeof S.searchDoajArticles === 'function') w2.push(track('DOAJ Open', S.searchDoajArticles(q)));
            Promise.all(w2).then(resolve, resolve);
          }, 320);
        }));
        if (!pushedScribd && typeof S.searchScribd === 'function' && !isGenericComic) {
          jobs.push(track('Scribd', S.searchScribd(q)));
          pushedScribd = true;
        }
      }
    }
    if (sc === 'all' || sc === 'global') {
      if (!isGenericComic && sLang !== 'ar') {
        jobs.push(track('OpenLibrary', S.searchOpenLibrary(enComicQ)));
        if (!pushedArchive) jobs.push(track('Archive', S.searchArchive(q, { arabicOnly: false, rows: 16 })));
        jobs.push(track('Gutenberg', S.searchGutenberg(q)));
        if (typeof S.searchGutendex === 'function') jobs.push(track('Gutendex', S.searchGutendex(q)));
        jobs.push(track('StandardEbooks', S.searchStandardEbooks(q)));
        if (typeof S.searchFeedbooksPd === 'function') jobs.push(track('Feedbooks PD', S.searchFeedbooksPd(q)));
        if (typeof S.searchWikisource === 'function') jobs.push(track('Wikisource EN', S.searchWikisource(q, { lang: 'en' })));
        if (typeof S.searchPdfRoom === 'function') jobs.push(track('PDF Room', S.searchPdfRoom(q)));
        if (typeof S.searchEbookHunter === 'function') jobs.push(track('ebook-hunter', S.searchEbookHunter(q)));
        if (typeof S.searchSciHub === 'function' && (sc === 'academic' || (typeof S.extractDoiFromText === 'function' && S.extractDoiFromText(q)))) {
          jobs.push(track('Sci-Hub', S.searchSciHub(q)));
        }
        if (typeof S.searchMagazinesFast === 'function' && /\b(magazine|mag|issue|journal|forbes|economist|time|vogue|wired|science\s*focus|national\s*geographic)\b/i.test(q)) {
          jobs.push(track('Magazines', S.searchMagazinesFast(q)));
        }
        jobs.push(track('LibGen', S.searchLibgen(q)));
        jobs.push(new Promise((resolve) => {
          setTimeout(() => {
            if (state.searchSeq !== mySeq) { resolve(); return; }
            const w2 = [];
            if (typeof S.searchDoab === 'function') w2.push(track('DOAB', S.searchDoab(q)));
            if (typeof S.searchOapen === 'function') w2.push(track('OAPEN', S.searchOapen(q)));
            if (typeof S.searchOpenTextbooks === 'function') w2.push(track('OpenTextbooks', S.searchOpenTextbooks(q)));
            if (typeof S.searchOpenStax === 'function') w2.push(track('OpenStax', S.searchOpenStax(q)));
            if (typeof S.searchWikibooks === 'function') w2.push(track('Wikibooks', S.searchWikibooks(q)));
            if (typeof S.searchZenodo === 'function') w2.push(track('Zenodo', S.searchZenodo(q)));
            if (typeof S.searchOpenAlexBooks === 'function') w2.push(track('OpenAlex', S.searchOpenAlexBooks(q)));
            if (typeof S.searchEricBooks === 'function') w2.push(track('ERIC Library', S.searchEricBooks(q)));
            if (typeof S.searchHalOpenBooks === 'function') w2.push(track('HAL Archive', S.searchHalOpenBooks(q)));
            if (typeof S.searchDoajArticles === 'function') w2.push(track('DOAJ Open', S.searchDoajArticles(q)));
            Promise.all(w2).then(resolve, resolve);
          }, sc === 'global' ? 0 : 320);
        }));
      }
      if (isComicQ) {
        pushComicJobs(false);
      }
      if (!pushedScribd && typeof S.searchScribd === 'function' && !isGenericComic) {
        jobs.push(track('Scribd', S.searchScribd(q)));
        pushedScribd = true;
      }
      if (sc === 'all' && !qIsArabic && !isComicQ) {
        jobs.push(track('تيليجرام', S.searchTelegramChannels(q, { lang: 'en', maxChannels: 12, limitPerCh: 3 })));
        if (typeof S.searchTelegramMtproto === 'function' && S.getMtprotoConfig && S.getMtprotoConfig().url) {
          jobs.push(track('تيليجرام MTProto', S.searchTelegramMtproto(q, { format: getPreferredFormat() }), 18000));
        }
      }
    }
    if (sc === 'arabic' && isComicQ) {
      pushComicJobs(false);
    }
    if ((sc === 'all' && !isGenericComic && sLang !== 'ar') || sc === 'academic') {
      jobs.push(track('arXiv', S.searchArxiv(q)));
      if (typeof S.searchEuropePmcBooks === 'function') jobs.push(track('NCBI Medical', S.searchEuropePmcBooks(q)));
      if (sc === 'academic') {
        if (typeof S.searchOpenTextbooks === 'function') jobs.push(track('OpenTextbooks', S.searchOpenTextbooks(q)));
        if (typeof S.searchOpenStax === 'function') jobs.push(track('OpenStax', S.searchOpenStax(q)));
        if (typeof S.searchPdfRoom === 'function') jobs.push(track('PDF Room', S.searchPdfRoom(q)));
        if (typeof S.searchEbookHunter === 'function') jobs.push(track('ebook-hunter', S.searchEbookHunter(q)));
        if (typeof S.searchSciHub === 'function' && (sc === 'academic' || (typeof S.extractDoiFromText === 'function' && S.extractDoiFromText(q)))) {
          jobs.push(track('Sci-Hub', S.searchSciHub(q)));
        }
        if (typeof S.searchMagazinesFast === 'function' && /\b(magazine|mag|issue|journal|forbes|economist|time|vogue|wired|science\s*focus|national\s*geographic)\b/i.test(q)) {
          jobs.push(track('Magazines', S.searchMagazinesFast(q)));
        }
        if (typeof S.searchWikibooks === 'function') jobs.push(track('Wikibooks', S.searchWikibooks(q)));
        if (typeof S.searchZenodo === 'function') jobs.push(track('Zenodo', S.searchZenodo(q)));
        if (typeof S.searchOpenAlexBooks === 'function') jobs.push(track('OpenAlex', S.searchOpenAlexBooks(q)));
        if (typeof S.searchEricBooks === 'function') jobs.push(track('ERIC Library', S.searchEricBooks(q)));
        if (typeof S.searchHalOpenBooks === 'function') jobs.push(track('HAL Archive', S.searchHalOpenBooks(q)));
        if (typeof S.searchDoajArticles === 'function') jobs.push(track('DOAJ Open', S.searchDoajArticles(q)));
        jobs.push(track('LibGen', S.searchLibgen(q)));
        if (!pushedScribd && typeof S.searchScribd === 'function') jobs.push(track('Scribd', S.searchScribd(q)));
      }
    }

    await Promise.all(jobs);
    if (state.searchSeq !== mySeq) return;
    if (!rawSearchPool.length && loosePool.length) {
      loosePool.forEach((b) => { rawSearchPool.push(b); });
    }
    flushSortedGrid();
    $('qSpin').classList.add('hidden');
    if (REC && typeof REC.recordSearchIntent === 'function') {
      REC.recordSearchIntent(q, state.searchResults);
      state._lastHomeAlloc = null;
    }

    if (cacheKey && state.searchResults.length) {
      if (searchQueryCache.size >= 20) searchQueryCache.delete(searchQueryCache.keys().next().value);
      searchQueryCache.set(cacheKey, {
        at: Date.now(),
        results: state.searchResults.slice(),
        sources: doneSources.join(' • '),
      });
    }
    const visibleResultsCount = state.searchResults.filter(passesSearchFilter).length;
    if (!visibleResultsCount && !autoCorrected) {
      const localCorr = getLocalSearchSuggestions(q).correction;
      let corr = localCorr;
      if (!corr && S && typeof S.fetchSearchSuggestions === 'function') {
        const rem = await S.fetchSearchSuggestions(q).catch(() => ({ correction: '' }));
        corr = (rem && rem.correction) || '';
      }
      if (corr && corr.toLowerCase() !== q.toLowerCase()) {
        $('q').value = corr;
        KTB.toast('تم تصحيح البحث تلقائياً إلى: «' + corr + '»');
        return runSearch(corr, false, true);
      }
    }
    const localDym = (visibleResultsCount > 0 && visibleResultsCount <= 3 && !autoCorrected)
      ? getLocalSearchSuggestions(q).correction
      : '';
    const dymBanner = localDym && localDym.toLowerCase() !== q.toLowerCase()
      ? (' — <button type="button" id="btnDidYouMeanInline" class="link-btn" style="font-size:12.5px">هل تقصد: <b>' + esc(localDym) + '</b>؟</button>')
      : '';
    const formatStatusText = (cnt) => {
      const mNote = rawSearchPool.length > cnt
        ? (' (مجمعة ومرتبة حسب الجودة من ' + rawSearchPool.length + ' نسخة)')
        : '';
      return cnt
        ? 'النتائج: <b>' + cnt + '</b> كتاب' + mNote + ' — ' + esc(doneSources.join(' • ')) + dymBanner
        : 'لم نعثر على نتائج مطابقة — جرّب كلمات أبسط أو عدّل عنوان الكتاب أو اسم المؤلف';
    };
    statusBar.innerHTML = formatStatusText(visibleResultsCount);
    const dymInlineBtn = $('btnDidYouMeanInline');
    if (dymInlineBtn) {
      dymInlineBtn.onclick = () => {
        $('q').value = localDym;
        runSearch(localDym, false, true);
      };
    }

    // Wave-2 non-blocking background WebView sweep (Android only, runs strictly sequentially when idle on search tab)
    if (KTB.isAndroid() && S && typeof S.searchWebEngine === 'function'
      && sc !== 'telegram' && sc !== 'comics' && !isGenericComic
      && state.tab === 'search' && !state.currentModalBook && state.prepJobs.size === 0) {
      const webQueue = [];
      const useArabicWeb = sc === 'arabic' || (sc === 'all' && qIsArabic && sLang !== 'en') || (sc === 'open' && qIsArabic);
      if (useArabicWeb) {
        webQueue.push(
          { id: 'noorbook', label: 'مكتبة نور' },
          { id: 'kotobati', label: 'كتبي' },
          { id: 'hindawi', label: 'مؤسسة هنداوي' }
        );
        if (scribdHttpCount === 0) webQueue.push({ id: 'scribd', label: 'Scribd' });
        if (rawSearchPool.length < 18) webQueue.push({ id: 'annas', label: "Anna's" });
      } else {
        webQueue.push(
          { id: 'oceanofpdf', label: 'OceanofPDF' },
          { id: 'annas', label: "Anna's" }
        );
        if (scribdHttpCount === 0) webQueue.push({ id: 'scribd', label: 'Scribd' });
      }
      const canContinueWave2 = () => (
        state.searchSeq === mySeq
        && state._bgWebSearchSeq === mySeq
        && state.tab === 'search'
        && !state.currentModalBook
        && state.prepJobs.size === 0
      );
      state._bgWebSearchSeq = mySeq;
      (async () => {
        for (const engMeta of webQueue) {
          if (!canContinueWave2()) break;
          let sr = null;
          state._bgWebSearchOwnedSolve = true;
          try {
            sr = await S.withTimeout(S.searchWebEngine(engMeta.id, q), 7500, { items: [] });
          } catch (_) {
            sr = { items: [] };
          } finally {
            state._bgWebSearchOwnedSolve = false;
          }
          if (!canContinueWave2()) break;
          const items = (sr && Array.isArray(sr.items)) ? sr.items : [];
          if (items.length) {
            doneSources.push(engMeta.label + ' (' + items.length + ')');
            pushChunk(items);
            flushSortedGrid();
            if (cacheKey && state.searchResults.length) {
              searchQueryCache.set(cacheKey, {
                at: Date.now(),
                results: state.searchResults.slice(),
                sources: doneSources.join(' • '),
              });
            }
            const nextVis = state.searchResults.filter(passesSearchFilter).length;
            statusBar.innerHTML = formatStatusText(nextVis);
            const rebindDym = $('btnDidYouMeanInline');
            if (rebindDym) {
              rebindDym.onclick = () => {
                $('q').value = localDym;
                runSearch(localDym, false, true);
              };
            }
          }
        }
        if (state._bgWebSearchSeq === mySeq) state._bgWebSearchSeq = 0;
      })();
    }
  }

  // ------------------------------------------------------------------ Discover / Categories
  function renderTasteProfileContent() {
    const profile = REC && REC.buildDecayedProfile ? REC.buildDecayedProfile() : null;
    const rawCats = (profile && Object.keys(profile.cats || {}).length) ? profile.cats : (state.taste.cats || {});
    let hiddenTaste = [];
    try { hiddenTaste = JSON.parse(localStorage.getItem('wq_hidden_taste_cats') || '[]'); } catch (_) {}
    const hiddenSet = new Set(Array.isArray(hiddenTaste) ? hiddenTaste : []);
    const catEntries = Object.entries(rawCats)
      .filter(([id, sc]) => sc > 0 && !hiddenSet.has(id))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const pillsHost = $('tastePills');
    if (pillsHost) {
      if (!catEntries.length) {
        pillsHost.innerHTML = '<div class="taste-auto-note">يتحدّث لوحده كل ما تخلّص كتاب أو تقيّمه — ابدأ بقراءة أي كتاب لتظهر اهتماماتك هنا.</div>';
      } else {
        const topScore = Math.max(1, catEntries[0][1]);
        pillsHost.innerHTML = catEntries.map(([id, sc]) => {
          const c = CATS.CATEGORIES.find(x => x.id === id);
          if (!c) return '';
          const pct = Math.max(12, Math.min(96, Math.round((sc / topScore) * 84 + 10)));
          return '<div class="taste-bar-row">'
            + '<div class="taste-bar-head">'
            + '<span class="taste-bar-name">' + esc(c.name) + '</span>'
            + '<div class="taste-bar-meta">'
            + '<span class="taste-bar-pct">%' + pct + '</span>'
            + '<button type="button" class="taste-bar-rm" data-rm-tastecat="' + esc(c.id) + '" title="إزالة من الاهتمامات" aria-label="إزالة">×</button>'
            + '</div></div>'
            + '<div class="taste-bar-track"><div class="taste-bar-fill" style="width:' + pct + '%"></div></div>'
            + '</div>';
        }).filter(Boolean).join('')
        + '<div class="taste-auto-note">يتحدّث لوحده كل ما تخلّص كتاب أو تقيّمه — مش محتاج تعدّل حاجة بإيدك.</div>';

        pillsHost.querySelectorAll('[data-rm-tastecat]').forEach(btn => {
          btn.onclick = () => {
            const cid = btn.dataset.rmTastecat;
            if (!cid) return;
            if (state.taste && state.taste.cats) delete state.taste.cats[cid];
            saveJson('wq_taste', state.taste);
            if (!hiddenSet.has(cid)) {
              hiddenSet.add(cid);
              try { localStorage.setItem('wq_hidden_taste_cats', JSON.stringify(Array.from(hiddenSet))); } catch (_) {}
            }
            state._lastHomeAlloc = null;
            renderTasteProfileContent();
            refreshRecommendationShelves();
            KTB.toast('تمت إزالة الاهتمام وتحديث الترشيحات');
          };
        });
      }
    }

    const cohortsRow = $('tasteCohortsRow');
    if (cohortsRow) {
      cohortsRow.classList.add('hidden');
      cohortsRow.innerHTML = '';
    }
  }

  function openTasteProfileModal() {
    renderTasteProfileContent();
    openModalSmooth('tasteProfileModal');
  }

  function matchesSubCategory(book, activeSub) {
    if (!activeSub || activeSub === 'all') return true;
    if ((book.subCat || '') === activeSub) return true;
    const cleanTerms = String(activeSub)
      .replace(/^[^-]+-\s*/, '')
      .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 3 && !/^(?:رواية|روايات|كتاب|كتب|الأدب|العربي|العالمية|في|من|عن|مع)$/.test(w));
    if (!cleanTerms.length) return false;
    const hay = [book.title, book.author, book.summary, book.subCat, Array.isArray(book.tags) ? book.tags.join(' ') : ''].join(' ').toLowerCase();
    return cleanTerms.some(t => hay.includes(t.toLowerCase()));
  }

  function primeDiscoverGenreTransition(titleText) {
    markUiBusy(280);
    triggerNavSweep();
    const hubView = $('discHubView');
    const genreView = $('discGenreView');
    if (hubView) hubView.classList.add('hidden');
    if (genreView) {
      genreView.classList.remove('hidden', 'disc-sub-enter');
      void genreView.offsetWidth;
      genreView.classList.add('disc-sub-enter');
    }
    if ($('discTitle') && titleText) $('discTitle').textContent = titleText;
    const discGrid = $('discGrid');
    if (discGrid) discGrid.innerHTML = buildCardsSkeletonHtml(8);
  }

  function openSeriesInDiscover(seriesKeyOrName) {
    const ser = (CATS && typeof CATS.findSeriesMeta === 'function')
      ? CATS.findSeriesMeta(seriesKeyOrName)
      : null;
    if ($('bookModal')) $('bookModal').classList.add('hidden');
    if ($('authorModal')) $('authorModal').classList.add('hidden');
    state.currentModalBook = null;
    state.discGenreId = '';
    state.discCat = 'book_series';
    state.discSubCat = ser ? ser.name : String(seriesKeyOrName || 'all');
    state.discSeriesKey = ser ? ser.id : String(seriesKeyOrName || '');
    state.discLenFilter = 'all';
    state.discView = 'genre';
    state.discLimit = 120;
    switchTab('discover');
    primeDiscoverGenreTransition(state.discSubCat || 'سلسلة الكتب');
    requestAnimationFrame(() => {
      if (state.tab === 'discover' && state.discView === 'genre') renderDiscover(true);
    });
  }

  function openGenreInDiscover(genreId, lenBucket) {
    const dir = Array.isArray(CATS.GENRE_DIRECTORY) ? CATS.GENRE_DIRECTORY : [];
    const gObj = dir.find(x => x.id === genreId);
    if (gObj) {
      state.discGenreId = gObj.id;
      state.discCat = gObj.catId || 'mystery_classics';
      state.discSubCat = gObj.subFilter || 'all';
    } else {
      state.discGenreId = '';
      state.discCat = genreId || 'mystery_classics';
      state.discSubCat = 'all';
    }
    state.discLenFilter = lenBucket || 'all';
    state.discView = 'genre';
    state.discLimit = 60;
    switchTab('discover');
    primeDiscoverGenreTransition((gObj && gObj.name) || 'التصنيف');
    requestAnimationFrame(() => {
      if (state.tab === 'discover' && state.discView === 'genre') renderDiscover(true);
    });
    fetchCategoryLiveBooks(state.discCat, false, state.discSubCat !== 'all' ? state.discSubCat : '');
    if (gObj && gObj.grSlug && S && typeof S.fetchGoodreadsGenreBooks === 'function') {
      S.fetchGoodreadsGenreBooks({
        grSlug: gObj.grSlug,
        grShelfAr: gObj.grShelfAr || '',
        mode: state.discRankMode || 'all_time',
        catId: gObj.catId,
        prefLang: state.prefLang,
      }).then(grList => {
        if (Array.isArray(grList) && grList.length && state.discCat === gObj.catId) {
          const prev = state.liveCache.catLive[gObj.catId] || [];
          state.liveCache.catLive[gObj.catId] = [...grList, ...prev].slice(0, 70);
          if (state.tab === 'discover' && state.discView === 'genre') renderDiscover(false);
        }
      }).catch(() => {});
    }
  }

  function getSpotlightCategoryBooks(catId, usedTitles) {
    const SELF_DEV_RE = /تطوير الذات|بناء العادات|إنتاجية|إنتاج|عادات|التركيز|إدارة الوقت|نجاح|تفكير|القيادة|اللامبالاة|self-help|self help|productivity|habit|atomic|deep work|focus|mindset|effective|essentialism|7 habits/i;
    const rawPool = catId === 'selfdev'
      ? [
          ...(CATS.getByCat ? CATS.getByCat('psychology_habits').slice(0, 110) : []),
          ...(CATS.getByCat ? CATS.getByCat('marketing_strategy').slice(0, 60) : []),
          ...(CATS.getVirtualSampleForCat ? CATS.getVirtualSampleForCat('psychology_habits', 'all', 28, 3) : []),
          ...(CATS.getVirtualSampleForCat ? CATS.getVirtualSampleForCat('marketing_strategy', 'all', 14, 5) : []),
        ]
      : [
          ...(CATS.getByCat ? CATS.getByCat(catId).slice(0, 110) : []),
          ...(CATS.getVirtualSampleForCat ? CATS.getVirtualSampleForCat(catId, 'all', 24, 2) : []),
        ];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawPool.length; i++) {
      const b = rawPool[i];
      if (!b || !b.title || !isValidDisplayBook(b) || !matchesPrefLang(b)) continue;
      const tk = String(b.title).trim().toLowerCase();
      if (!tk || seen.has(tk)) continue;
      seen.add(tk);
      out.push(b);
    }
    if (catId === 'selfdev') {
      out.sort((a, b) => {
        const hayA = [a.title, a.subCat, Array.isArray(a.tags) ? a.tags.join(' ') : '', Array.isArray(a.microTags) ? a.microTags.join(' ') : ''].join(' ');
        const hayB = [b.title, b.subCat, Array.isArray(b.tags) ? b.tags.join(' ') : '', Array.isArray(b.microTags) ? b.microTags.join(' ') : ''].join(' ');
        const sdA = SELF_DEV_RE.test(hayA) ? 1 : 0;
        const sdB = SELF_DEV_RE.test(hayB) ? 1 : 0;
        const freshA = usedTitles && !usedTitles.has(String(a.title).trim().toLowerCase()) ? 1 : 0;
        const freshB = usedTitles && !usedTitles.has(String(b.title).trim().toLowerCase()) ? 1 : 0;
        const covA = safeBookCoverUrl(a) ? 1 : 0;
        const covB = safeBookCoverUrl(b) ? 1 : 0;
        return (sdB * 10 + freshB * 6 + covB * 2) - (sdA * 10 + freshA * 6 + covA * 2);
      });
    }
    return out.slice(0, 140);
  }

  function renderFannedGenreShelves() {
    const host = $('genreFannedRows');
    if (!host) return;
    const spotlightCats = [
      { id: 'arabic_novels', name: 'الرواية والأدب العربي', genreId: 'arabic_lit' },
      { id: 'mystery_classics', name: 'الغموض والكلاسيكيات', genreId: 'mystery' },
      { id: 'psychology_habits', name: 'علم النفس والعادات', genreId: 'psychology' },
      { id: 'selfdev', name: 'تطوير الذات والإنتاجية', genreId: 'self_help' },
    ];
    const buckets = [
      { id: 'short', label: '< ١٥٠ صفحة', pred: (pg) => pg > 0 && pg < 150 },
      { id: 'medium', label: '١٥٠–٣٠٠ صفحة', pred: (pg) => pg >= 150 && pg <= 300 },
      { id: 'long', label: '٣٠٠+ صفحة', pred: (pg) => pg > 300 },
    ];
    const usedSpotlightTitles = new Set();

    host.innerHTML = spotlightCats.map(sc => {
      const catBooks = getSpotlightCategoryBooks(sc.id, usedSpotlightTitles);
      const targetOpenId = sc.id === 'selfdev' ? sc.genreId : sc.id;
      const pocketsHtml = buckets.map(bk => {
        const subset = catBooks.filter(b => bk.pred(getBookPagesNum(b)));
        const merged = [];
        const pickedKeys = new Set();
        const addFrom = (arr) => {
          for (let i = 0; i < arr.length && merged.length < 3; i++) {
            const p = arr[i];
            const k = String(p && p.title || '').trim().toLowerCase();
            if (!k || pickedKeys.has(k)) continue;
            pickedKeys.add(k);
            merged.push(p);
          }
        };
        addFrom(subset);
        if (merged.length < 3) addFrom(catBooks);
        const picks = merged.slice(0, 3);
        picks.forEach(p => usedSpotlightTitles.add(String(p.title || '').trim().toLowerCase()));
        const fanCards = picks.map((p, idx) => {
          const isAr = p.lang === 'ar' || /[\u0600-\u06FF]/.test(p.title || '');
          const [c1, c2] = coverColors(p.title, p.cat, isAr);
          const covU = safeBookCoverUrl(p);
          return '<div class="fanned-book fanned-' + idx + '" style="--c1:' + c1 + ';--c2:' + c2 + ';background:linear-gradient(145deg,' + c1 + ',' + c2 + ')">'
            + '<span class="fanned-fallback-t">' + esc(String(p.title || '').slice(0, 22)) + '</span>'
            + (covU ? '<img src="' + esc(covU) + '" alt="" loading="lazy" decoding="async" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
            + '</div>';
        }).join('');
        return '<button type="button" class="genre-pocket-card" data-pocket-cat="' + esc(targetOpenId) + '" data-pocket-len="' + esc(bk.id) + '">'
          + '<div class="genre-pocket-stage">'
          + '<div class="genre-fanned-stack">' + fanCards + '</div>'
          + '<div class="genre-pocket-tray" aria-hidden="true"></div>'
          + '</div>'
          + '<span class="genre-pocket-lbl">' + esc(bk.label) + '</span>'
          + '</button>';
      }).join('');

      return '<section class="genre-fanned-sec">'
        + '<div class="genre-spotlight-head">'
        + '<button type="button" class="genre-spotlight-title" data-open-cat="' + esc(targetOpenId) + '"><span>' + esc(sc.name) + '</span></button>'
        + '<button type="button" class="link-btn editorial-more-link" data-open-cat="' + esc(targetOpenId) + '">عرض الكل ‹</button>'
        + '</div>'
        + '<div class="genre-pocket-row">' + pocketsHtml + '</div>'
        + '</section>';
    }).join('');

    host.querySelectorAll('[data-open-cat]').forEach(btn => {
      btn.onclick = () => openGenreInDiscover(btn.dataset.openCat, 'all');
    });
    host.querySelectorAll('[data-pocket-cat]').forEach(btn => {
      btn.onclick = () => openGenreInDiscover(btn.dataset.pocketCat, btn.dataset.pocketLen || 'all');
    });
  }

  let _genresHubToken = 0;
  let _genresHubRenderedSig = '';
  let _genreSearchTimer = null;

  function renderGenreDirectoryOnly() {
    const dir = Array.isArray(CATS.GENRE_DIRECTORY) ? CATS.GENRE_DIRECTORY : [];
    const qVal = normBookText(($('genreSearchInput') && $('genreSearchInput').value) || '');
    const filteredDir = dir.filter(g => !qVal || normBookText(g.name + ' ' + (g.enName || '')).includes(qVal));
    const rowsHost = $('genreListRows');
    if (rowsHost) {
      rowsHost.innerHTML = filteredDir.map(g => {
        return '<button type="button" class="genre-list-row" data-dir-id="' + esc(g.id) + '">'
          + '<span class="genre-row-ic">' + catIcon(g.iconKey) + '</span>'
          + '<span class="genre-row-main"><span class="genre-row-name">' + esc(g.name) + '</span>'
          + (g.enName ? '<span class="genre-row-en">' + esc(g.enName) + '</span>' : '') + '</span>'
          + '<span class="genre-row-chev">' + SVG.chevronLeft + '</span></button>';
      }).join('');
      rowsHost.querySelectorAll('[data-dir-id]').forEach(btn => {
        btn.onclick = () => openGenreInDiscover(btn.dataset.dirId, 'all');
      });
    }
  }

  function syncGenresHubModeUi() {
    const mode = state.discMobileMode === 'list' ? 'list' : 'shelves';
    const layout = $('genresHubLayout');
    if (layout) {
      layout.classList.toggle('mob-shelves', mode === 'shelves');
      layout.classList.toggle('mob-list', mode === 'list');
    }
    if ($('discMobileModeSeg')) {
      $('discMobileModeSeg').querySelectorAll('button').forEach(b => {
        b.classList.toggle('on', b.dataset.gview === mode);
      });
    }
    if ($('btnGenreToggleSearch')) {
      $('btnGenreToggleSearch').classList.toggle('on', mode === 'list');
    }
  }

  function renderGenresHub() {
    const dir = Array.isArray(CATS.GENRE_DIRECTORY) ? CATS.GENRE_DIRECTORY : [];
    syncGenresHubModeUi();

    if ($('discMobileModeSeg') && !$('discMobileModeSeg')._wired) {
      $('discMobileModeSeg')._wired = true;
      $('discMobileModeSeg').querySelectorAll('button').forEach(b => {
        b.onclick = () => {
          state.discMobileMode = b.dataset.gview === 'list' ? 'list' : 'shelves';
          syncGenresHubModeUi();
        };
      });
    }
    if ($('btnGenreToggleSearch') && !$('btnGenreToggleSearch')._wired) {
      $('btnGenreToggleSearch')._wired = true;
      $('btnGenreToggleSearch').onclick = () => {
        state.discMobileMode = 'list';
        syncGenresHubModeUi();
        const inp = $('genreSearchInput');
        if (inp) setTimeout(() => { try { inp.focus(); inp.scrollIntoView({ block: 'nearest' }); } catch (_) {} }, 40);
      };
    }
    if ($('genreSearchInput') && !$('genreSearchInput')._wired) {
      $('genreSearchInput')._wired = true;
      $('genreSearchInput').addEventListener('input', () => {
        clearTimeout(_genreSearchTimer);
        _genreSearchTimer = setTimeout(() => renderGenreDirectoryOnly(), 120);
      });
    }
    if ($('btnGenreEditPrefs') && !$('btnGenreEditPrefs')._wired) {
      $('btnGenreEditPrefs')._wired = true;
      $('btnGenreEditPrefs').onclick = () => openColdStartWizard();
    }

    const favHost = $('genreFavChips');
    if (favHost) {
      const favList = (state.favGenreIds || []).map(gid => dir.find(g => g.id === gid)).filter(Boolean);
      favHost.innerHTML = (favList.length ? favList : dir.slice(0, 6)).map(g =>
        '<button type="button" class="chip" data-dir-id="' + esc(g.id) + '">' + esc(g.name) + '</button>'
      ).join('');
      favHost.querySelectorAll('[data-dir-id]').forEach(btn => {
        btn.onclick = () => openGenreInDiscover(btn.dataset.dirId, 'all');
      });
    }

    const allSeries = (CATS && typeof CATS.getAllSeries === 'function')
      ? CATS.getAllSeries()
      : (Array.isArray(CATS.BOOK_SERIES) ? CATS.BOOK_SERIES : []);
    const hubSig = [
      state.prefLang || 'both',
      state.tasteRotation || 0,
      allSeries.length,
      (CATS && CATS.CURATED) ? CATS.CURATED.length : 0,
    ].join('|');

    const fannedEl = $('genreFannedRows');
    const spotsHost = $('genreSpotlightsHost');
    const alreadyRendered = Boolean(
      _genresHubRenderedSig === hubSig
      && fannedEl && fannedEl.children.length
      && spotsHost && spotsHost.children.length
    );

    if (alreadyRendered) {
      const rowsHost = $('genreListRows');
      if (rowsHost && !rowsHost.children.length) renderGenreDirectoryOnly();
      return;
    }

    _genresHubRenderedSig = hubSig;
    renderFannedGenreShelves();
    renderGenreDirectoryOnly();

    if (spotsHost) {
      if (!spotsHost._hubDelegated) {
        spotsHost._hubDelegated = true;
        spotsHost.addEventListener('click', (e) => {
          const spotBtn = e.target.closest('[data-spot-cat]');
          if (spotBtn) {
            openGenreInDiscover(spotBtn.dataset.spotCat, 'all');
            return;
          }
          const serBtn = e.target.closest('[data-hub-series]');
          if (serBtn) {
            openSeriesInDiscover(serBtn.dataset.hubSeries);
          }
        });
      }

      const renderTok = ++_genresHubToken;
      const initialSeries = allSeries.slice(0, 5);
      const deferredSeries = allSeries.slice(5, 12);
      const seriesShowcaseHtml = allSeries.length
        ? ('<div class="genre-spotlight-sec series-spotlight-sec">'
          + '<div class="genre-spotlight-head">'
          + '<button type="button" class="genre-spotlight-title" data-spot-cat="book_series">' + catIcon('bookOpen') + '<span>سلاسل الكتب الكاملة بالترتيب</span></button>'
          + '<button type="button" class="genre-spotlight-more" data-spot-cat="book_series">كل السلاسل (' + allSeries.length + ') ‹</button>'
          + '</div>'
          + '<div class="series-hub-cards" id="seriesHubStrip">' + initialSeries.map(ser => seriesCardHtml(ser)).join('') + '</div>'
          + '</div>')
        : '';

      spotsHost.innerHTML = seriesShowcaseHtml;

      requestAnimationFrame(() => {
        if (renderTok !== _genresHubToken || !spotsHost.isConnected) return;
        const strip = $('seriesHubStrip');
        if (strip && deferredSeries.length) {
          strip.insertAdjacentHTML('beforeend', deferredSeries.map(ser => seriesCardHtml(ser)).join(''));
        }

        requestAnimationFrame(() => {
          if (renderTok !== _genresHubToken || !spotsHost.isConnected) return;
          const spotCats = getVisibleCategories(false)
            .filter(c => !['arabic_novels', 'mystery_classics', 'psychology_habits', 'selfdev', 'book_series'].includes(c.id))
            .slice(0, 4);
          const catsHtml = spotCats.map(c => {
            const curPicks = (CATS.getByCat ? CATS.getByCat(c.id) : []).filter(b => isValidDisplayBook(b) && matchesPrefLang(b));
            const vaultSample = (CATS.getVirtualSampleForCat ? CATS.getVirtualSampleForCat(c.id, 'all', 12, state.tasteRotation) : []).filter(b => isValidDisplayBook(b) && matchesPrefLang(b));
            const picks = [];
            const seenT = new Set();
            for (const b of [...curPicks.slice(0, 12), ...vaultSample]) {
              if (!b || !b.title) continue;
              const tk = normBookText(b.title);
              if (!tk || seenT.has(tk)) continue;
              seenT.add(tk);
              picks.push(b);
              if (picks.length >= 12) break;
            }
            if (!picks.length) return '';
            return '<div class="genre-spotlight-sec">'
              + '<div class="genre-spotlight-head">'
              + '<button type="button" class="genre-spotlight-title" data-spot-cat="' + esc(c.id) + '">' + catIcon(c.iconKey) + '<span>' + esc(c.name) + '</span></button>'
              + '<button type="button" class="genre-spotlight-more" data-spot-cat="' + esc(c.id) + '">المزيد ‹</button>'
              + '</div>'
              + '<div class="shelf">' + picks.map((p, idx) => cardHtml(p, idx)).join('') + '</div>'
              + '</div>';
          }).join('');
          if (catsHtml) {
            spotsHost.insertAdjacentHTML('beforeend', catsHtml);
            spotsHost.querySelectorAll('.shelf').forEach(sh => observeLazyCovers(sh));
          }

          setTimeout(() => {
            if (renderTok !== _genresHubToken || !spotsHost.isConnected || state.tab !== 'discover' || state.discView === 'genre') return;
            const topAuthors = (CATS && typeof CATS.getTopVaultAuthors === 'function') ? CATS.getTopVaultAuthors(24) : [];
            if (!topAuthors.length) return;
            const topAuthorsHtml = '<div class="genre-spotlight-sec top-authors-hub-sec">'
              + '<div class="genre-spotlight-head">'
              + '<div class="genre-spotlight-title">' + SVG.user + '<span>كُتّاب بارزون في مكتبة مداد</span></div>'
              + '</div>'
              + '<div class="top-authors-strip">'
              + topAuthors.map(a =>
                '<button type="button" class="top-author-pill" data-author="' + esc(a.name) + '">'
                + '<span>' + esc(a.name) + '</span>'
                + '<span class="top-author-cnt">' + a.count + '</span>'
                + '</button>'
              ).join('')
              + '</div></div>';
            spotsHost.insertAdjacentHTML('beforeend', topAuthorsHtml);
          }, 40);
        });
      });
    }
  }

  function seriesCardHtml(ser) {
    const serBooks = (CATS && typeof CATS.getSeriesPreviewBooks === 'function')
      ? CATS.getSeriesPreviewBooks(ser.id, 3)
      : ((CATS && typeof CATS.getSeriesBooksOrdered === 'function')
        ? CATS.getSeriesBooksOrdered(ser.id).slice(0, 3)
        : []);
    const fanHtml = serBooks.map((sb, idx) => {
      const isAr = sb.lang === 'ar' || /[\u0600-\u06FF]/.test(sb.title || '');
      const [c1, c2] = coverColors(sb.title, sb.cat, isAr);
      const cu = safeBookCoverUrl(sb);
      return '<div class="fanned-book fanned-' + idx + '" style="--c1:' + c1 + ';--c2:' + c2 + ';background:linear-gradient(145deg,' + c1 + ',' + c2 + ')">'
        + '<span class="fanned-fallback-t">' + esc(String(sb.title || '').slice(0, 20)) + '</span>'
        + (cu ? '<img src="' + esc(cu) + '" alt="" loading="lazy" decoding="async" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
        + '</div>';
    }).join('');
    const partsCount = ser.parts ? ser.parts.length : (ser._partsCount || serBooks.length);
    return '<button type="button" class="series-hub-card" data-hub-series="' + esc(ser.id) + '">'
      + '<div class="series-hub-stack">' + fanHtml + '</div>'
      + '<div class="series-hub-meta">'
      + '<strong>' + esc(ser.name) + '</strong>'
      + '<small>' + esc(ser.author || '') + '</small>'
      + '<span class="series-hub-pill">' + partsCount + (ser.openEnded ? '+ أجزاء مرتبة' : ' أجزاء بالترتيب') + ' • أفضل نسخة</span>'
      + '</div></button>';
  }

  function renderNoorMegaBanner() {
    const host = $('noorMegaBanner');
    if (!host) return;
    const secs = (CATS && Array.isArray(CATS.NOOR_CATEGORIES)) ? CATS.NOOR_CATEGORIES : [];
    const quick = secs.slice(0, 10);
    host.innerHTML =
      '<div class="noor-mega-top">'
      + '<div class="noor-mega-title">' + catIcon('bookOpen') + '<span>مكتبة نور الشاملة</span>'
      + '<span class="noor-mega-badge">+1,000,000 كتاب</span></div>'
      + '<button type="button" class="btn emerald sm" id="btnOpenNoorHubAll">تصفح الكل (' + secs.length + ' قسم) ‹</button>'
      + '</div>'
      + '<p class="noor-mega-sub">تصفح حي وسريع لأقسام مكتبة نور والمكتبات المفتوحة — خفيف بالصفحات بدون زيادة حجم التطبيق</p>'
      + '<div class="noor-mega-pills">'
      + quick.map(s =>
        '<button type="button" class="noor-mega-pill" data-noor-sec="' + esc(s.id) + '">'
        + '<span>' + esc(s.name) + '</span>'
        + (s.countLabel ? '<small>' + esc(s.countLabel) + '</small>' : '')
        + '</button>'
      ).join('')
      + '</div>';
    const allBtn = $('btnOpenNoorHubAll');
    if (allBtn) allBtn.onclick = () => openNoorLiveHub('popular', '');
    host.querySelectorAll('[data-noor-sec]').forEach(btn => {
      btn.onclick = () => openNoorLiveHub(btn.dataset.noorSec || 'popular', '');
    });
  }

  let _noorLoadSeq = 0;

  function renderNoorCatStrip() {
    const strip = $('noorCatStrip');
    if (!strip) return;
    const secs = (CATS && Array.isArray(CATS.NOOR_CATEGORIES)) ? CATS.NOOR_CATEGORIES : [];
    strip.innerHTML = secs.map(s =>
      '<button type="button" class="chip' + (state.noorSecId === s.id ? ' on' : '') + '" data-noor-strip="' + esc(s.id) + '">'
      + esc(s.name)
      + '</button>'
    ).join('');
    strip.querySelectorAll('[data-noor-strip]').forEach(btn => {
      btn.onclick = () => openNoorLiveHub(btn.dataset.noorStrip || 'popular', '');
    });
  }

  function openNoorLiveHub(secId, queryText) {
    state.noorSecId = secId || state.noorSecId || 'popular';
    state.noorQuery = String(queryText || '').trim();
    state.noorPage = 1;
    state.noorItems = [];
    state.discView = 'noor';
    if ($('noorLiveSearchInput')) $('noorLiveSearchInput').value = state.noorQuery;
    switchTab('discover');
    renderDiscover(true);
    loadNoorLivePage(false);
  }

  async function loadNoorLivePage(append) {
    if (!S || typeof S.browseNoorCategoryLive !== 'function') return;
    const seq = ++_noorLoadSeq;
    state.noorLoading = true;
    const secs = (CATS && Array.isArray(CATS.NOOR_CATEGORIES)) ? CATS.NOOR_CATEGORIES : [];
    const secMeta = secs.find(s => s.id === state.noorSecId) || secs[0] || { id: 'popular', name: 'الأكثر تحميلاً', countLabel: '1,000,000+' };
    if ($('noorLiveTitle')) {
      $('noorLiveTitle').textContent = state.noorQuery ? ('بحث مكتبة نور: ' + state.noorQuery) : secMeta.name;
    }
    const grid = $('noorLiveGrid');
    const sub = $('noorLiveSub');
    const moreWrap = $('noorMoreWrap');
    const moreBtn = $('btnLoadMoreNoor');

    if (!append) {
      if (grid) grid.innerHTML = skeletonCardsHtml(6);
      if (sub) sub.textContent = 'جاري جلب الصفحة ' + state.noorPage + ' من مكتبة نور...';
      if (moreWrap) moreWrap.classList.add('hidden');
    } else if (moreBtn) {
      moreBtn.disabled = true;
      moreBtn.textContent = 'جاري التحميل...';
    }

    try {
      const res = await S.browseNoorCategoryLive(secMeta.id, state.noorPage, {
        query: state.noorQuery,
        allowWebView: true,
        force: !append && state.noorPage === 1 && !!state._noorForceOnce,
      });
      state._noorForceOnce = false;
      if (seq !== _noorLoadSeq || state.discView !== 'noor') return;

      const rawItems = Array.isArray(res && res.items) ? res.items : [];
      const seen = new Set((append ? state.noorItems : []).map(x => String((x && x.title) || '').toLowerCase().trim()));
      const fresh = [];
      for (const raw of rawItems) {
        if (!raw || !raw.title) continue;
        const k = String(raw.title).toLowerCase().trim();
        if (!k || seen.has(k)) continue;
        seen.add(k);
        const nb = registerBook(raw);
        if (isValidDisplayBook(nb)) fresh.push(nb);
      }
      state.noorItems = append ? [...state.noorItems, ...fresh].slice(0, 180) : fresh;
      if (grid) renderCards(grid, state.noorItems);
      if (sub) {
        sub.textContent = 'صفحة ' + state.noorPage + ' • ' + state.noorItems.length + ' كتاب معروض من ملايين الكتب المتاحة'
          + (secMeta.countLabel ? (' (' + secMeta.countLabel + ')') : '');
      }
      if (moreWrap && moreBtn) {
        const hasMore = Boolean(res && res.hasMore) && state.noorItems.length < 180;
        moreWrap.classList.toggle('hidden', !hasMore);
        moreBtn.disabled = false;
        moreBtn.textContent = 'تحميل الصفحة التالية (' + (state.noorPage + 1) + ')';
        moreBtn.onclick = () => {
          if (state.noorLoading) return;
          state.noorPage += 1;
          loadNoorLivePage(true);
        };
      }
    } catch (_) {
      if (seq === _noorLoadSeq && sub) sub.textContent = 'تعذر جلب نتائج الآن — اضغط تحديث للمحاولة مرة أخرى';
      if (moreBtn) {
        moreBtn.disabled = false;
        moreBtn.textContent = 'إعادة المحاولة';
      }
    } finally {
      if (seq === _noorLoadSeq) state.noorLoading = false;
    }
  }

  function renderDiscover(scrollToList) {
    const hubView = $('discHubView');
    const genreView = $('discGenreView');
    const noorView = $('discNoorView');
    const isGenreMode = state.discView === 'genre';
    const isNoorMode = state.discView === 'noor';
    const isHubMode = !isGenreMode && !isNoorMode;
    const switchedSub = (hubView && hubView.classList.contains('hidden') === isHubMode)
      || (genreView && genreView.classList.contains('hidden') === isGenreMode)
      || (noorView && noorView.classList.contains('hidden') === isNoorMode);
    if (hubView) {
      hubView.classList.toggle('hidden', !isHubMode);
      if (isHubMode && switchedSub) {
        hubView.classList.remove('disc-sub-enter');
        void hubView.offsetWidth;
        hubView.classList.add('disc-sub-enter');
      }
    }
    if (genreView) {
      genreView.classList.toggle('hidden', !isGenreMode);
      if (isGenreMode && switchedSub) {
        genreView.classList.remove('disc-sub-enter');
        void genreView.offsetWidth;
        genreView.classList.add('disc-sub-enter');
      }
    }
    if (noorView) {
      noorView.classList.toggle('hidden', !isNoorMode);
      if (isNoorMode && switchedSub) {
        noorView.classList.remove('disc-sub-enter');
        void noorView.offsetWidth;
        noorView.classList.add('disc-sub-enter');
      }
    }

    if ($('btnBackToGenresHub') && !$('btnBackToGenresHub')._wired) {
      $('btnBackToGenresHub')._wired = true;
      $('btnBackToGenresHub').onclick = () => {
        state.discView = 'hub';
        if ($('discFiltersDrawer')) $('discFiltersDrawer').classList.add('hidden');
        if ($('btnDiscToggleFilters')) {
          $('btnDiscToggleFilters').classList.remove('on');
          $('btnDiscToggleFilters').setAttribute('aria-expanded', 'false');
        }
        renderDiscover(false);
        const ms = $('mainScroll');
        if (ms) ms.scrollTop = 0;
      };
    }
    if ($('btnDiscToggleFilters') && !$('btnDiscToggleFilters')._wired) {
      $('btnDiscToggleFilters')._wired = true;
      $('btnDiscToggleFilters').onclick = () => {
        const drw = $('discFiltersDrawer');
        if (!drw) return;
        const opening = drw.classList.contains('hidden');
        drw.classList.toggle('hidden', !opening);
        $('btnDiscToggleFilters').classList.toggle('on', opening);
        $('btnDiscToggleFilters').setAttribute('aria-expanded', opening ? 'true' : 'false');
      };
    }
    if ($('btnBackFromNoor') && !$('btnBackFromNoor')._wired) {
      $('btnBackFromNoor')._wired = true;
      $('btnBackFromNoor').onclick = () => {
        state.discView = 'hub';
        renderDiscover(false);
        const ms = $('mainScroll');
        if (ms) ms.scrollTop = 0;
      };
    }
    if ($('btnNoorLiveRefresh') && !$('btnNoorLiveRefresh')._wired) {
      $('btnNoorLiveRefresh')._wired = true;
      $('btnNoorLiveRefresh').onclick = () => {
        state.noorPage = 1;
        state._noorForceOnce = true;
        loadNoorLivePage(false);
      };
    }
    if ($('noorLiveSearchForm') && !$('noorLiveSearchForm')._wired) {
      $('noorLiveSearchForm')._wired = true;
      $('noorLiveSearchForm').onsubmit = (e) => {
        e.preventDefault();
        const qVal = $('noorLiveSearchInput') ? $('noorLiveSearchInput').value.trim() : '';
        openNoorLiveHub(state.noorSecId || 'popular', qVal);
      };
    }

    if (isNoorMode) {
      renderNoorCatStrip();
      if (scrollToList) {
        const ms = $('mainScroll');
        if (ms) ms.scrollTop = 0;
      }
      return;
    }

    if (isHubMode) {
      renderGenresHub();
      if (_tgHubDirty) renderTelegramHub();
      return;
    }

    const visibleContentCats = getVisibleCategories(false);
    if (!visibleContentCats.some(c => c.id === state.discCat)) {
      state.discCat = (visibleContentCats[0] && visibleContentCats[0].id) || 'mystery_classics';
    }
    const catSel = $('discCatSelect');
    if (catSel) {
      catSel.innerHTML = visibleContentCats.map(c =>
        '<option value="' + esc(c.id) + '"' + (state.discCat === c.id ? ' selected' : '') + '>'
        + esc(c.name)
        + '</option>'
      ).join('');
      catSel.onchange = () => {
        state.discCat = catSel.value || visibleContentCats[0].id;
        state.discGenreId = '';
        state.discSubCat = 'all';
        state.discComicPlat = 'all';
        state.discLimit = 60;
        renderDiscover(false);
        fetchCategoryLiveBooks(state.discCat);
      };
    }
    if (scrollToList) {
      const ms = $('mainScroll');
      if (ms) ms.scrollTop = 0;
    }

    if ($('tasteProfileModal') && !$('tasteProfileModal').classList.contains('hidden')) {
      renderTasteProfileContent();
    }

    if ($('discRankSeg')) {
      $('discRankSeg').querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('on', (btn.dataset.grank || 'all_time') === (state.discRankMode || 'all_time'));
        btn.onclick = () => {
          state.discRankMode = btn.dataset.grank || 'all_time';
          renderDiscover(false);
          const dir = Array.isArray(CATS.GENRE_DIRECTORY) ? CATS.GENRE_DIRECTORY : [];
          const gObj = dir.find(x => x.id === state.discGenreId || x.catId === state.discCat);
          if (gObj && S && typeof S.fetchGoodreadsGenreBooks === 'function') {
            S.fetchGoodreadsGenreBooks({
              grSlug: gObj.grSlug,
              grShelfAr: gObj.grShelfAr || '',
              mode: state.discRankMode,
              catId: gObj.catId || state.discCat,
              prefLang: state.prefLang,
            }).then(grList => {
              if (Array.isArray(grList) && grList.length) {
                const prev = state.liveCache.catLive[state.discCat] || [];
                state.liveCache.catLive[state.discCat] = [...grList, ...prev].slice(0, 70);
                if (state.tab === 'discover' && state.discView === 'genre') renderDiscover(false);
              }
            }).catch(() => {});
          }
        };
      });
    }

    if ($('discLenPills')) {
      $('discLenPills').querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('on', (btn.dataset.glen || 'all') === (state.discLenFilter || 'all'));
        btn.onclick = () => {
          state.discLenFilter = btn.dataset.glen || 'all';
          state.discLimit = 60;
          renderDiscover(false);
        };
      });
    }

    const activeCat = CATS.CATEGORIES.find(c => c.id === state.discCat) || CATS.CATEGORIES[1];
    const subCatsMap = (CATS.SUBCATEGORIES && CATS.SUBCATEGORIES[activeCat.id]) || [];
    const subField = $('discSubCatField');
    const subSel = $('discSubCatSelect');
    if (subSel && subField) {
      if (subCatsMap.length) {
        subField.classList.remove('hidden');
        const opts = ['all', ...subCatsMap];
        if (!opts.includes(state.discSubCat || 'all')) state.discSubCat = 'all';
        subSel.innerHTML = opts.map(sc => {
          const lbl = sc === 'all' ? ('الكل في ' + activeCat.name) : sc;
          const on = (state.discSubCat || 'all') === sc;
          return '<option value="' + esc(sc) + '"' + (on ? ' selected' : '') + '>' + esc(lbl) + '</option>';
        }).join('');
        subSel.onchange = () => {
          state.discSubCat = subSel.value || 'all';
          state.discLimit = 60;
          renderDiscover();
          if (state.discSubCat !== 'all') fetchCategoryLiveBooks(state.discCat, true, state.discSubCat);
        };
      } else {
        subField.classList.add('hidden');
        subSel.innerHTML = '';
      }
    }

    const activeSub = state.discSubCat && state.discSubCat !== 'all' ? state.discSubCat : '';
    const activePlat = (activeCat.id === 'comics_manga' && state.discComicPlat && state.discComicPlat !== 'all') ? state.discComicPlat : '';
    const activeLen = state.discLenFilter || 'all';
    renderComicPlatformStrip('discover');

    const matchedSeries = (CATS && typeof CATS.findSeriesMeta === 'function' && activeSub)
      ? CATS.findSeriesMeta(activeSub)
      : null;
    const allSeriesPool = (CATS && typeof CATS.getAllSeries === 'function')
      ? CATS.getAllSeries()
      : (Array.isArray(CATS.BOOK_SERIES) ? CATS.BOOK_SERIES : []);
    const isSeriesCategory = activeCat.id === 'book_series' || Boolean(matchedSeries);
    const isSeriesIndex = activeCat.id === 'book_series' && !matchedSeries;
    if ($('discRankSeg')) $('discRankSeg').classList.toggle('hidden', isSeriesCategory);
    if ($('btnLoadMoreCat')) $('btnLoadMoreCat').classList.toggle('hidden', isSeriesCategory);
    if ($('btnDiscToggleFilters')) $('btnDiscToggleFilters').classList.toggle('hidden', isSeriesIndex);
    if (isSeriesIndex && $('discFiltersDrawer')) $('discFiltersDrawer').classList.add('hidden');
    if ($('discFilterDot')) {
      const hasSubOrLen = Boolean((state.discSubCat && state.discSubCat !== 'all') || (state.discLenFilter && state.discLenFilter !== 'all'));
      $('discFilterDot').classList.toggle('hidden', !hasSubOrLen);
    }
    const discGrid = $('discGrid');
    if (discGrid) {
      discGrid.classList.toggle('series-directory-grid', isSeriesIndex);
    }
    const catCardsStrip = $('catCards');
    if (catCardsStrip) {
      if (isSeriesCategory && allSeriesPool.length) {
        if (matchedSeries) {
          const relevantSeries = activeCat.id === 'book_series'
            ? allSeriesPool.slice(0, 48)
            : allSeriesPool.filter(s => s.cat === activeCat.id);
          const chipList = relevantSeries.length ? relevantSeries : allSeriesPool.slice(0, 32);
          catCardsStrip.className = 'chips-row sm series-chips-strip';
          catCardsStrip.removeAttribute('aria-hidden');
          catCardsStrip.innerHTML =
            '<button type="button" class="chip" data-pick-series="all">‹ كل السلاسل (' + allSeriesPool.length + ')</button>'
            + chipList.map(s =>
              '<button type="button" class="chip' + (matchedSeries.id === s.id ? ' on' : '') + '" data-pick-series="' + esc(s.id) + '">' + esc(s.name) + '</button>'
            ).join('');
        } else {
          const serFilterGroups = [
            { id: 'all', label: 'الكل (' + allSeriesPool.length + ')' },
            { id: 'arabic_novels', label: 'روايات عربية' },
            { id: 'scifi_fantasy', label: 'فانتازيا وخيال علمي' },
            { id: 'mystery_classics', label: 'غموض وكلاسيكيات' },
            { id: 'novels_historical', label: 'تاريخية وملحمية' },
            { id: 'novels_horror_thriller', label: 'رعب وتشويق' },
            { id: 'islamic_heritage', label: 'تراث ومعارف' },
            { id: 'history_thought', label: 'فكر وموسوعات' },
          ];
          const activeSerGroup = state.discSeriesGroupFilter || 'all';
          catCardsStrip.className = 'series-dir-controls';
          catCardsStrip.removeAttribute('aria-hidden');
          catCardsStrip.innerHTML =
            '<div class="series-dir-search-wrap">'
            + '<input type="search" id="seriesDirSearch" class="series-dir-search" value="' + esc(state.discSeriesQuery || '') + '" placeholder="ابحث في ' + allSeriesPool.length + ' سلسلة أو باسم المؤلف..." autocomplete="off">'
            + '</div>'
            + '<div class="chips-row sm series-chips-strip">'
            + serFilterGroups.map(fg =>
              '<button type="button" class="chip' + (activeSerGroup === fg.id ? ' on' : '') + '" data-ser-group="' + esc(fg.id) + '">' + esc(fg.label) + '</button>'
            ).join('')
            + '</div>';
          const serSearchEl = $('seriesDirSearch');
          if (serSearchEl) {
            let _serSearchTimer = null;
            serSearchEl.oninput = () => {
              const v = serSearchEl.value || '';
              clearTimeout(_serSearchTimer);
              _serSearchTimer = setTimeout(() => {
                state.discSeriesQuery = v;
                state.discSeriesLimit = 36;
                renderDiscover(false);
                const refocused = $('seriesDirSearch');
                if (refocused) {
                  refocused.focus();
                  try { refocused.setSelectionRange(refocused.value.length, refocused.value.length); } catch (_) { }
                }
              }, 140);
            };
          }
          catCardsStrip.querySelectorAll('[data-ser-group]').forEach(btn => {
            btn.onclick = () => {
              state.discSeriesGroupFilter = btn.dataset.serGroup || 'all';
              state.discSeriesLimit = 36;
              renderDiscover(false);
            };
          });
        }
        catCardsStrip.querySelectorAll('[data-pick-series]').forEach(btn => {
          btn.onclick = () => {
            const pk = btn.dataset.pickSeries;
            if (pk === 'all') {
              state.discSubCat = 'all';
              state.discSeriesKey = '';
            } else {
              const sObj = CATS.findSeriesMeta(pk);
              state.discSubCat = sObj ? sObj.name : 'all';
              state.discSeriesKey = pk;
            }
            renderDiscover(false);
          };
        });
      } else {
        catCardsStrip.className = 'hidden';
        catCardsStrip.setAttribute('aria-hidden', 'true');
        catCardsStrip.innerHTML = '';
      }
    }

    if (matchedSeries && CATS && typeof CATS.getSeriesBooksOrdered === 'function') {
      let serBooks = CATS.getSeriesBooksOrdered(matchedSeries.id);
      if (activeLen !== 'all') {
        serBooks = serBooks.filter(rawB => {
          const pg = getBookPagesNum(rawB);
          if (activeLen === 'short') return pg < 150;
          if (activeLen === 'medium') return pg >= 150 && pg <= 300;
          if (activeLen === 'long') return pg > 300;
          return true;
        });
      }
      $('discTitle').textContent = matchedSeries.name;
      if ($('discCountSub')) {
        $('discCountSub').textContent = (matchedSeries.author ? (matchedSeries.author + ' · ') : '') + serBooks.length + ' أجزاء مرتبة';
      }
      renderCards($('discGrid'), serBooks);
      if ($('discMoreWrap')) $('discMoreWrap').classList.add('hidden');
      renderTelegramHub();
      return;
    }

    if (activeCat.id === 'book_series' && allSeriesPool.length) {
      const qSer = normBookText(state.discSeriesQuery || '');
      const grpSer = state.discSeriesGroupFilter || 'all';
      const filteredSeries = allSeriesPool.filter(sObj => {
        if (grpSer !== 'all' && sObj.cat !== grpSer) return false;
        if (qSer) {
          const hay = normBookText((sObj.name || '') + ' ' + (sObj.author || ''));
          if (!hay.includes(qSer)) return false;
        }
        return true;
      });
      const serLimit = state.discSeriesLimit || 36;
      const shownSeries = filteredSeries.slice(0, serLimit);
      $('discTitle').textContent = 'سلاسل الكتب الكاملة';
      if ($('discCountSub')) {
        $('discCountSub').textContent = filteredSeries.length + ' سلسلة مرتبة';
      }
      if (discGrid) {
        if (!shownSeries.length) {
          discGrid.innerHTML = '<div class="empty-state"><p>لا توجد سلاسل مطابقة لبحثك.</p></div>';
        } else {
          discGrid.innerHTML = shownSeries.map(ser => seriesCardHtml(ser)).join('');
          discGrid.querySelectorAll('[data-hub-series]').forEach(btn => {
            btn.onclick = () => openSeriesInDiscover(btn.dataset.hubSeries);
          });
        }
      }
      const discMoreWrap = $('discMoreWrap');
      const discMoreBtn = $('btnLoadMoreDiscLocal');
      if (discMoreWrap && discMoreBtn) {
        const rem = filteredSeries.length - shownSeries.length;
        discMoreWrap.classList.toggle('hidden', rem <= 0);
        if (rem > 0) {
          discMoreBtn.textContent = 'تحميل المزيد';
          discMoreBtn.onclick = () => {
            state.discSeriesLimit = (state.discSeriesLimit || 36) + 36;
            renderDiscover(false);
          };
        }
      }
      renderTelegramHub();
      return;
    }

    const baseSrc = CATS.getByCat ? CATS.getByCat(activeCat.id) : CATS.CURATED.filter(b => b.cat === activeCat.id);
    const packRes = (CATS && typeof CATS.getPackPageForCat === 'function')
      ? CATS.getPackPageForCat(activeCat.id, activeSub || 'all', 0, Math.max(90, (state.discLimit || 60) + 40), state.prefLang === 'both' ? '' : state.prefLang, activeLen)
      : { items: [], totalAvailable: 0 };
    const base = [...baseSrc, ...(packRes.items || [])].filter(b => matchesPrefLang(b));
    const platLive = activePlat && state.liveCache.catPlat ? (state.liveCache.catPlat['comics_manga::' + activePlat] || []) : [];
    const live = (state.liveCache.catLive[activeCat.id] || state.liveCache.disc[activeCat.id] || []).filter(matchesPrefLang);
    const srcDisc = [...platLive, ...base, ...live];
    const seen = new Set();
    const scoredDisc = [];
    const discScoreCap = Math.max(220, (state.discLimit || 60) * 3);
    for (let i = 0; i < srcDisc.length && scoredDisc.length < discScoreCap; i++) {
      const rawB = srcDisc[i];
      if (!rawB || !rawB.title || !isValidDisplayBook(rawB)) continue;
      if (activeSub && !matchesSubCategory(rawB, activeSub)) continue;
      if (activePlat && !matchesComicPlatform(rawB, activePlat)) continue;
      if (activeLen !== 'all') {
        const pg = getBookPagesNum(rawB);
        if (activeLen === 'short' && pg >= 150) continue;
        if (activeLen === 'medium' && (pg < 150 || pg > 300)) continue;
        if (activeLen === 'long' && pg <= 300) continue;
      }
      const k = rawB.title.toLowerCase().trim();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      const b = REC ? REC.enrichBook(rawB) : rawB;
      const tSc = REC && REC.scoreBookForTimeContext ? Number(REC.scoreBookForTimeContext(b, state.recTimeMode)) || 0 : 0;
      const trendBonus = (state.discRankMode === 'trending' && b.isTrendingNow) ? 140 : 0;
      const sc = scoreBookFame(b) + trendBonus + scoreBookByTaste(b) * 0.45 + tSc + scorePrefLength(b) + tasteJitter(b, state.tasteRotation);
      scoredDisc.push({ b, sc });
    }
    scoredDisc.sort((a, b) => b.sc - a.sc);
    const list = scoredDisc.map(x => x.b);
    const platTitleMeta = activePlat ? COMIC_PLATFORMS.find(p => p.id === activePlat) : null;
    $('discTitle').textContent = activePlat && platTitleMeta
      ? ('منصة ' + platTitleMeta.label)
      : (activeSub ? (activeCat.name + ' — ' + activeSub) : activeCat.name);
    if ($('discCountSub')) {
      $('discCountSub').textContent = '';
    }
    const orderedDisc = interleaveByLengthMix(list);
    const discLimit = state.discLimit || 60;
    const shownDisc = orderedDisc.slice(0, discLimit);
    renderCards($('discGrid'), shownDisc);
    const discMoreWrap = $('discMoreWrap');
    const discMoreBtn = $('btnLoadMoreDiscLocal');
    if (discMoreWrap && discMoreBtn) {
      const rem = orderedDisc.length - shownDisc.length;
      discMoreWrap.classList.toggle('hidden', rem <= 0);
      if (rem > 0) {
        discMoreBtn.textContent = 'تحميل المزيد';
        discMoreBtn.onclick = () => {
          state.discLimit = (state.discLimit || 60) + 60;
          renderDiscover();
        };
      }
    }
    renderTelegramHub();
    const hasPlatLive = !activePlat || Boolean(state.liveCache.catPlat && state.liveCache.catPlat['comics_manga::' + activePlat]);
    if ((!live.length || !hasPlatLive) && !state.catFetching[activeCat.id]) {
      setTimeout(() => {
        if (state.tab === 'discover' && state.discCat === activeCat.id) {
          fetchCategoryLiveBooks(activeCat.id);
        }
      }, 40);
    }
  }

  function getCustomTelegramList() {
    const raw = loadJson('wq_tg_custom', []);
    return Array.isArray(raw) ? raw : [];
  }

  function openTelegramWithBook(handle, queryText) {
    const cleanH = S.sanitizeTelegramHandle(handle);
    if (!cleanH) return;
    const cleanQ = S.cleanSearchTitle(queryText || '');
    if (cleanQ) {
      KTB.copy(cleanQ);
      KTB.toast('تم نسخ اسم الكتاب "' + cleanQ.slice(0, 32) + '" — الصقه داخل @' + cleanH);
    } else {
      KTB.toast('جاري فتح @' + cleanH + ' في تيليجرام...');
    }
    KTB.openUrl('https://t.me/' + encodeURIComponent(cleanH));
  }

  let _tgHubDirty = true;

  function renderTelegramHub(force) {
    const grid = $('tgHubGrid');
    if (!grid) return;
    if (!force && !_tgHubDirty && grid.children.length) return;
    _tgHubDirty = false;
    const preset = Array.isArray(CATS.TELEGRAM_HUB) ? CATS.TELEGRAM_HUB : [];
    const custom = getCustomTelegramList();
    const all = [
      ...custom.map(c => {
        const h = typeof c === 'string' ? c : (c && c.handle ? c.handle : '');
        const isBot = String(h).toLowerCase().includes('bot');
        return {
          handle: h,
          name: (c && c.name) || ('@' + h),
          kind: isBot ? 'bot' : 'channel',
          cat: (c && c.cat) || 'all',
          webSearch: typeof (c && c.webSearch) === 'boolean' ? c.webSearch : !isBot,
          badge: (c && c.webSearch === false) ? 'خارجي' : 'مخصصة • بحث مباشر',
          desc: (c && c.postCount)
            ? ('قناة مخصصة (' + c.postCount + ' منشور متاح للبحث المباشر)')
            : 'قناة أو بوت أضفته بنفسك للبحث داخل مداد',
          isCustom: true,
        };
      }).filter(x => x.handle),
      ...preset,
    ];

    const cntBadge = $('tgHubCountBadge');
    if (cntBadge) cntBadge.textContent = String(all.length);

    const activeCat = state.tgHubCat || 'all';
    const catList = getVisibleCategories(false);
    const filterSel = $('tgHubFilterSelect');
    if (filterSel) {
      filterSel.innerHTML =
        '<option value="all"' + (activeCat === 'all' ? ' selected' : '') + '>الكل</option>'
        + '<option value="custom"' + (activeCat === 'custom' ? ' selected' : '') + '>قنواتي المخصصة</option>'
        + catList.map(c => '<option value="' + esc(c.id) + '"' + (activeCat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
      filterSel.onchange = () => {
        state.tgHubCat = filterSel.value || 'all';
        _tgHubDirty = true;
        renderTelegramHub(true);
      };
    }
    const customCatSel = $('tgCustomCat');
    if (customCatSel && !customCatSel.options.length) {
      customCatSel.innerHTML =
        '<option value="all">تصنيف: عام</option>'
        + catList.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('');
    }

    const filtered = all.filter(item => {
      if (activeCat === 'all') return true;
      if (activeCat === 'custom') return !!item.isCustom;
      return item.cat === activeCat;
    });

    const toggleBtn = $('tgHubToggleBtn');
    const bodyEl = $('tgHubBody');
    if (toggleBtn && bodyEl && !toggleBtn._wired) {
      toggleBtn._wired = true;
      toggleBtn.onclick = () => {
        const willOpen = bodyEl.classList.contains('hidden');
        bodyEl.classList.toggle('hidden', !willOpen);
        toggleBtn.classList.toggle('open', willOpen);
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      };
    }

    grid.innerHTML = filtered.length
      ? filtered.map(item =>
        '<div class="tg-hub-card">'
        + '<div><div class="tg-hub-card-top"><h4>' + esc(item.name) + '</h4>'
        + '<span class="dl-src-pill tg">' + esc(item.kind === 'bot' ? 'بوت' : (item.webSearch ? 'بحث مباشر' : 'قناة')) + '</span></div>'
        + '<small title="' + esc(item.desc || '') + '">@' + esc(item.handle) + (item.desc ? (' • ' + esc(item.desc)) : '') + '</small></div>'
        + '<div class="tg-hub-actions">'
        + (item.webSearch
          ? '<button type="button" class="btn emerald sm" data-tg-scan="' + esc(item.handle) + '">تصفح</button>'
          : '<button type="button" class="btn emerald sm" data-tg-open="' + esc(item.handle) + '">' + SVG.telegram + '<span>فتح</span></button>')
        + (item.webSearch ? '<button type="button" class="btn glass sm" data-tg-open="' + esc(item.handle) + '">خارجي</button>' : '')
        + (item.isCustom ? '<button type="button" class="btn glass sm" data-tg-del="' + esc(item.handle) + '">حذف</button>' : '')
        + '</div></div>'
      ).join('')
      : '<div style="grid-column:1/-1;color:var(--muted);font-size:12px;padding:8px 2px">لا توجد قنوات في هذا التصنيف حالياً — أضف قناة جديدة من الحقل أعلاه.</div>';

    grid.querySelectorAll('[data-tg-open]').forEach(btn => {
      btn.onclick = () => openTelegramWithBook(btn.dataset.tgOpen, '');
    });
    grid.querySelectorAll('[data-tg-scan]').forEach(btn => {
      btn.onclick = async () => {
        const h = btn.dataset.tgScan;
        switchTab('search');
        $('sourceScope').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.scope === 'telegram'));
        state.searchScope = 'telegram';
        $('q').value = 'رواية';
        if ($('qClear')) $('qClear').classList.remove('hidden');
        $('searchStatusBar').classList.remove('hidden');
        $('searchStatusBar').innerHTML = '<span class="spin"></span><span>جاري جلب أحدث الكتب من قناة @' + esc(h) + '...</span>';
        $('searchEmpty').classList.add('hidden');
        const hits = await S.searchTelegramChannels('كتاب OR رواية OR pdf', { channels: [h], maxChannels: 1, limitPerCh: 12 }).catch(() => []);
        state.searchQuery = '@' + h;
        state.searchResults = hits;
        $('searchStatusBar').innerHTML = '<span>عثرنا على <strong>' + hits.length + '</strong> كتاب في قناة @' + esc(h) + '</span>';
        renderCards($('searchGrid'), hits);
      };
    });
    grid.querySelectorAll('[data-tg-del]').forEach(btn => {
      btn.onclick = () => {
        const h = btn.dataset.tgDel;
        const next = getCustomTelegramList().filter(x => (x.handle || x) !== h);
        saveJson('wq_tg_custom', next);
        _tgHubDirty = true;
        renderTelegramHub(true);
        KTB.toast('تمت إزالة @' + h);
      };
    });

    const addBtn = $('tgAddBtn');
    const inp = $('tgCustomInput');
    const catSel = $('tgCustomCat');
    if (addBtn && inp && !addBtn._wired) {
      addBtn._wired = true;
      addBtn.onclick = async () => {
        const tokens = String(inp.value || '')
          .split(/[\s,،;\n]+/)
          .map(t => S.sanitizeTelegramHandle(t))
          .filter(h => h && h.length >= 3);
        const uniqueHandles = Array.from(new Set(tokens));
        if (!uniqueHandles.length) {
          KTB.toast('أدخل معرّف قناة أو عدة قنوات صحيحة مثل @ketab_n');
          return;
        }
        const chosenCat = (catSel && catSel.value) || 'all';
        addBtn.disabled = true;
        addBtn.textContent = 'جاري الفحص...';
        try {
          const curr = getCustomTelegramList();
          let addedCount = 0;
          let liveCount = 0;
          const probes = await Promise.all(
            uniqueHandles.slice(0, 12).map(h => (S.probeTelegramChannel ? S.probeTelegramChannel(h) : Promise.resolve({ ok: true, handle: h, previewable: !h.toLowerCase().includes('bot') })))
          );
          probes.forEach((p) => {
            const h = p.handle;
            if (!h) return;
            const entry = {
              handle: h,
              name: (p.title && p.title !== ('@' + h)) ? p.title : ('@' + h),
              cat: chosenCat,
              webSearch: Boolean(p.previewable),
              postCount: p.postCount || 0,
            };
            const idx = curr.findIndex(x => String(x.handle || x).toLowerCase() === h.toLowerCase());
            if (idx >= 0) curr[idx] = entry;
            else { curr.unshift(entry); addedCount++; }
            if (p.previewable) liveCount++;
          });
          saveJson('wq_tg_custom', curr);
          inp.value = '';
          _tgHubDirty = true;
          renderTelegramHub(true);
          KTB.toast('تم حفظ ' + probes.length + ' قناة (' + liveCount + ' متاحة للبحث المباشر داخل مداد)');
        } finally {
          addBtn.disabled = false;
          addBtn.textContent = 'فحص وإضافة';
        }
      };
    }
  }

  async function loadMoreCategory() {
    const activeCat = CATS.CATEGORIES.find(c => c.id === state.discCat);
    if (!activeCat) return;
    KTB.toast('جاري جلب المزيد من الكتب الحية في ' + activeCat.name + '...');
    const nextP = (state.catLivePage[activeCat.id] || 1) + 1;
    state.catLivePage[activeCat.id] = nextP;
    const [, pageRes] = await Promise.all([
      fetchCategoryLiveBooks(activeCat.id, true, state.discSubCat).catch(() => []),
      (S && typeof S.browseNoorCategoryLive === 'function')
        ? S.browseNoorCategoryLive(activeCat.id, nextP, { allowWebView: false }).catch(() => null)
        : Promise.resolve(null),
    ]);
    const extra = Array.isArray(pageRes && pageRes.items) ? pageRes.items : [];
    if (extra.length) {
      const prev = Array.isArray(state.liveCache.catLive[activeCat.id]) ? state.liveCache.catLive[activeCat.id] : [];
      const seen = new Set();
      const merged = [];
      [...prev, ...extra.map(it => registerBook(Object.assign({}, it, { cat: activeCat.id })))].forEach((b) => {
        const k = String((b && b.title) || '').toLowerCase().trim();
        if (!k || seen.has(k)) return;
        seen.add(k);
        merged.push(b);
      });
      state.liveCache.catLive[activeCat.id] = merged.slice(0, 160);
      state.liveCache.disc[activeCat.id] = state.liveCache.catLive[activeCat.id];
      scheduleSaveLiveCache();
    }
    state.discLimit = (state.discLimit || 60) + 30;
    renderDiscover();
  }

  // ------------------------------------------------------------------ Saved / Liked / Shelves / History
  function getBooksForShelf(shelfKey) {
    const shelfMap = state.bookShelfMap || {};
    const metaMap = state.shelfBooksMeta || {};
    const out = [];
    const seen = new Set();
    const resolveKnown = (bid) => {
      const fromMap = BOOK_MAP.get(bid);
      if (fromMap) return fromMap;
      if (metaMap[bid]) return registerBook(metaMap[bid]);
      const lists = [state.liked, state.bookmarks, state.history, CATS && CATS.CURATED];
      for (const arr of lists) {
        if (!Array.isArray(arr)) continue;
        const found = arr.find(x => x && x.id === bid);
        if (found) return registerBook(found);
      }
      return null;
    };
    for (const [bid, val] of Object.entries(shelfMap)) {
      if (val !== shelfKey) continue;
      const b = resolveKnown(bid);
      if (!b || !b.title) continue;
      const dedupKey = String(b.id || b.title).toLowerCase().trim();
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      out.push(b);
    }
    return out;
  }

  function renderSaved() {
    const buckets = {
      liked: Array.isArray(state.liked) ? state.liked : [],
      reading: getBooksForShelf('reading'),
      want: getBooksForShelf('want'),
      read: getBooksForShelf('read'),
      bookmarks: Array.isArray(state.bookmarks) ? state.bookmarks : [],
      history: Array.isArray(state.history) ? state.history : [],
    };
    if (!buckets[state.savedSub]) state.savedSub = 'liked';
    const list = buckets[state.savedSub] || [];

    const seg = $('savedSeg');
    if (seg) {
      seg.querySelectorAll('button[data-saved]').forEach(btn => {
        const key = btn.dataset.saved;
        btn.classList.toggle('on', key === state.savedSub);
        const cntEl = btn.querySelector('.saved-tab-cnt');
        if (cntEl) {
          const n = (buckets[key] && buckets[key].length) || 0;
          cntEl.textContent = n > 0 ? String(n) : '';
          cntEl.classList.toggle('hidden', n <= 0);
        }
      });
    }
    if ($('savedCountPill')) {
      $('savedCountPill').textContent = list.length + ' كتاب';
      $('savedCountPill').classList.toggle('hidden', list.length <= 0);
    }

    renderCards($('savedGrid'), list);
    const emptyEl = $('savedEmpty');
    if (emptyEl) {
      emptyEl.classList.toggle('hidden', list.length > 0);
      if (list.length === 0) {
        const emptyMsgs = {
          liked: { t: 'لا توجد كتب في المفضلة بعد', d: 'اضغط على القلب في أي كتاب بالرئيسية أو صفحة التفاصيل ليظهر هنا.' },
          reading: { t: 'رف «قيد القراءة حالياً» فارغ', d: 'افتح تفاصيل أي كتاب واختر «إضافة إلى رفوفي ← قيد القراءة حالياً».' },
          want: { t: 'رف «أرغب في قراءته» فارغ', d: 'افتح تفاصيل أي كتاب واختر «إضافة إلى رفوفي ← أرغب في قراءته» لحفظه لقراءاتك القادمة.' },
          read: { t: 'رف «أتممت قراءته» فارغ', d: 'عند إضافة أي كتاب إلى «أتممت قراءته» من صفحة التفاصيل سيظهر هنا.' },
          bookmarks: { t: 'لا توجد كتب محفوظة بعد', d: 'استخدم زر الحفظ في صفحة تفاصيل الكتاب للرجوع إليه سريعاً هنا.' },
          history: { t: 'لا يوجد سجل تصفح بعد', d: 'الكتب التي تفتح تفاصيلها ستظهر هنا للوصول السريع.' },
        };
        const msg = emptyMsgs[state.savedSub] || emptyMsgs.liked;
        if ($('savedEmptyTitle')) $('savedEmptyTitle').textContent = msg.t;
        if ($('savedEmptyDesc')) $('savedEmptyDesc').textContent = msg.d;
      }
    }
  }

  // ------------------------------------------------------------------ Author Hub Page Modal
  async function openAuthorHub(rawAuthor) {
    const clean = S.cleanAuthorName(rawAuthor);
    if (!clean || /^(?:مؤلف غير محدد|مؤلف عربي|author|غير معروف)$/i.test(clean)) {
      KTB.toast('لا يتوفر اسم كاتب واضح لهذا الكتاب');
      return;
    }
    state.currentAuthor = clean;
    openModalSmooth('authorModal');
    if ($('authorTopTitle')) $('authorTopTitle').textContent = 'أعمال الكاتب: ' + clean;
    if ($('authorBioHero')) {
      $('authorBioHero').innerHTML = '<div class="m-skel m-skel-hero"></div>';
    }
    if ($('authorBooksGrid')) {
      $('authorBooksGrid').innerHTML = buildCardsSkeletonHtml(6);
    }
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 12)));
    if (state.currentAuthor !== clean || ($('authorModal') && $('authorModal').classList.contains('hidden'))) return;

    // 1. Resolve complete bibliography (Series ordered #1..#N + All CURATED & 95k+ PACK_STORE works deduplicated to Best Edition)
    const bundle = (CATS && typeof CATS.getAuthorBooksComplete === 'function')
      ? CATS.getAuthorBooksComplete(clean)
      : { author: clean, aliases: [clean], seriesList: [], seriesBooks: [], standaloneBooks: [], allBooks: [] };
    const displayAuthor = bundle.author || clean;
    const aliases = (bundle.aliases && bundle.aliases.length) ? bundle.aliases : [clean];
    $('authorTopTitle').textContent = 'أعمال الكاتب: ' + displayAuthor;
    $('authorSearchAll').onclick = () => {
      $('authorModal').classList.add('hidden');
      $('bookModal').classList.add('hidden');
      $('q').value = displayAuthor;
      runSearch(displayAuthor);
    };

    const getWorkKey = (title) => (CATS && typeof CATS.canonicalWorkKey === 'function')
      ? CATS.canonicalWorkKey(title, aliases)
      : S.normBook({ title }).title.toLowerCase();

    const cleanWorkTitle = (title) => (CATS && typeof CATS.cleanCanonicalBookTitle === 'function')
      ? CATS.cleanCanonicalBookTitle(title, aliases)
      : String(title || '').trim();

    const matchesAuthorAliases = (authStr) => {
      if (!authStr) return false;
      const ba = String(authStr).toLowerCase();
      return aliases.some((a) => {
        const al = String(a || '').toLowerCase().trim();
        if (al.length < 3) return false;
        if (ba.includes(al) || al.includes(ba)) return true;
        const toks = al.split(/\s+/).filter(w => w.length >= 3);
        return toks.length >= 2 && toks.every(w => ba.includes(w));
      });
    };

    const registeredSeriesList = bundle.seriesList.map((entry) => ({
      series: entry.series,
      books: entry.books.map(b => hydrateBookMetaForSort(registerBook(b))),
    }));
    const seenWorkKeys = new Set();
    const standaloneList = [];
    for (const sb of bundle.seriesBooks) {
      const reg = hydrateBookMetaForSort(registerBook(sb));
      const wk = getWorkKey(reg.title);
      if (wk) seenWorkKeys.add(wk);
    }

    const mergeBookMeta = (target, src) => {
      if (!target || !src || target === src) return;
      if (!target.cover && src.cover) target.cover = src.cover;
      if (!target.dlUrl && src.dlUrl) target.dlUrl = src.dlUrl;
      const sy = getBookFirstEditionInfo(src).year || 0;
      const ty = getBookFirstEditionInfo(target).year || 0;
      if (sy >= 500 && sy <= 2026 && (!ty || sy < ty)) {
        target.firstPublishYear = sy;
        target.firstPublishDate = src.firstPublishDate || ('عام ' + sy + ' م');
        if (!target.year) target.year = String(sy);
      }
      const sr = Number(src.grRating || src.rating || 0);
      const tr = Number(target.grRating || target.rating || 0);
      if (sr > tr) {
        target.grRating = sr;
        target.rating = sr.toFixed(2);
      }
      const scnt = Number(src.grRatingsCount || 0);
      if (scnt > Number(target.grRatingsCount || 0)) target.grRatingsCount = scnt;
      const spg = Number(String(src.pages || '').replace(/[^\d]/g, '')) || 0;
      const tpg = Number(String(target.pages || '').replace(/[^\d]/g, '')) || 0;
      const tIsGenericVault = Boolean(target._fromVault && tpg === 240);
      const sIsGenericVault = Boolean(src._fromVault && spg === 240);
      if (spg > 0 && !sIsGenericVault && (!tpg || tIsGenericVault)) {
        target.pages = String(spg);
      }
      hydrateBookMetaForSort(target);
    };

    const workByKey = new Map();
    const pushStandalone = (raw) => {
      const nb = hydrateBookMetaForSort(registerBook(raw));
      if (nb.cat === 'comics_manga') return false;
      const wk = getWorkKey(nb.title);
      if (!wk) return false;
      const existing = workByKey.get(wk);
      if (existing) {
        mergeBookMeta(existing, nb);
        existing._variantCount = Math.max(Number(existing._variantCount || 1), Number(existing._variantCount || 1) + 1);
        existing._bestEditionBadge = 'أفضل نسخة • ' + existing._variantCount + ' مصادر';
        return false;
      }
      // Also cross-enrich Arabic equivalent work if incoming item is an original-language match (e.g., OpenLibrary)
      const nkPub = normPubTitleKey(nb.title);
      if (nkPub) {
        for (const sw of standaloneList) {
          if (normPubTitleKey(sw.title) === nkPub) {
            mergeBookMeta(sw, nb);
          }
        }
        for (const sEntry of registeredSeriesList) {
          for (const sb of sEntry.books) {
            if (normPubTitleKey(sb.title) === nkPub) mergeBookMeta(sb, nb);
          }
        }
      }
      if (seenWorkKeys.has(wk)) return false;
      seenWorkKeys.add(wk);
      workByKey.set(wk, nb);
      standaloneList.push(nb);
      return true;
    };

    for (const b of bundle.standaloneBooks) pushStandalone(b);
    for (const b of [...BOOK_MAP.values(), ...(state.localBooks || [])]) {
      if (b && matchesAuthorAliases(b.author)) pushStandalone(b);
    }

    const totalWorks = () => bundle.seriesBooks.length + standaloneList.length;

    const body = $('authorBody');
    const initials = displayAuthor.slice(0, 2).toUpperCase();
    const seriesPillsHtml = registeredSeriesList.map((sEntry) =>
      '<button type="button" class="author-pill" data-af="' + esc('ser:' + sEntry.series.id) + '">'
      + esc(sEntry.series.name) + ' (' + sEntry.books.length + ')</button>'
    ).join('');

    const AR_MONTHS = {
      january: 'يناير', jan: 'يناير',
      february: 'فبراير', feb: 'فبراير',
      march: 'مارس', mar: 'مارس',
      april: 'أبريل', apr: 'أبريل',
      may: 'مايو',
      june: 'يونيو', jun: 'يونيو',
      july: 'يوليو', jul: 'يوليو',
      august: 'أغسطس', aug: 'أغسطس',
      september: 'سبتمبر', sep: 'سبتمبر', sept: 'سبتمبر',
      october: 'أكتوبر', oct: 'أكتوبر',
      november: 'نوفمبر', nov: 'نوفمبر',
      december: 'ديسمبر', dec: 'ديسمبر',
    };
    const localizeBirthDateAr = (rawDate) => {
      const s = String(rawDate || '').trim();
      if (!s) return '';
      return s.replace(/\b([A-Za-z]+)\b/g, (m) => AR_MONTHS[m.toLowerCase()] || m);
    };

    const TOP_WORK_AR_MAP = {
      'преступление и наказание': 'الجريمة والعقاب',
      'crime and punishment': 'الجريمة والعقاب',
      'идиот': 'الأبله',
      'the idiot': 'الأبله',
      'братья карамазовы': 'الإخوة كارامازوف',
      'the brothers karamazov': 'الإخوة كارامازوف',
      'бесы': 'الشياطين',
      'demons': 'الشياطين',
      'игрок': 'المقامر',
      'the gambler': 'المقامر',
      'записки из мёртвого дома': 'مذكرات من بيت الموتى',
      'белые ночи': 'الليالي البيضاء',
      'white nights': 'الليالي البيضاء',
      'война и мир': 'الحرب والسلام',
      'war and peace': 'الحرب والسلام',
      'анна каренина': 'آنا كارنينا',
      'anna karenina': 'آنا كارنينا',
      'отцы и дети': 'الآباء والبنون',
      'мастер и маргарита': 'المعلم ومارغريتا',
      'die verwandlung': 'المسخ',
      'the metamorphosis': 'المسخ',
      'der prozess': 'المحاكمة',
      'the trial': 'المحاكمة',
      'nineteen eighty-four': '1984',
      '1984': '1984',
      'animal farm': 'مزرعة الحيوان',
      'o alquimista': 'الخيميائي',
      'the alchemist': 'الخيميائي',
      'les misérables': 'البؤساء',
      'the hunchback of notre-dame': 'أحدب نوتردام',
      'notre-dame de paris': 'أحدب نوتردام',
      'don quijote': 'دون كيخوته',
      'don quixote': 'دون كيخوته',
      'cien años de soledad': 'مئة عام من العزلة',
      'one hundred years of solitude': 'مئة عام من العزلة',
      'el amor en los tiempos del cólera': 'الحب في زمن الكوليرا',
      'l’étranger': 'الغريب',
      "l'étranger": 'الغريب',
      'the stranger': 'الغريب',
      'la peste': 'الطاعون',
      'le petit prince': 'الأمير الصغير',
      'the little prince': 'الأمير الصغير',
      'murder on the orient express': 'جريمة في قطار الشرق السريع',
      'and then there were none': 'ثم لم يبق أحد',
      'the murder of roger ackroyd': 'مقتل روجر أكرويد',
      'pride and prejudice': 'كبرياء وهوى',
      'wuthering heights': 'مرتفعات ويذرينغ',
      'jane eyre': 'جين إير',
      'great expectations': 'آمال عظيمة',
      'oliver twist': 'أوليفر تويست',
      'a tale of two cities': 'قصة مدينتين',
      'the old man and the sea': 'العجوز والبحر',
      'for whom the bell tolls': 'لمن تقرع الأجراس',
      'hamlet': 'هاملت',
      'macbeth': 'ماكبث',
      'othello': 'عطيل',
      'romeo and juliet': 'روميو وجولييت',
      'atomic habits': 'العادات الذرية',
      'influence': 'التأثير: علم نفس الإقناع',
      'sapiens': 'العاقل: تاريخ مختصر للبشرية',
      'thinking, fast and slow': 'التفكير السريع والبطيء',
      'rich dad poor dad': 'الأب الغني والأب الفقير',
      'the forty rules of love': 'قواعد العشق الأربعون',
    };

    const extractPureArabicTitle = (t) => {
      const s = String(t || '').trim();
      if (!s) return '';
      if (/[\u0600-\u06FF]/.test(s) && /\s[—–-]\s/.test(s)) {
        const parts = s.split(/\s[—–-]\s/);
        if (parts[0] && /[\u0600-\u06FF]/.test(parts[0]) && !/[\u0600-\u06FF]/.test(parts[1] || '')) {
          return parts[0].trim();
        }
      }
      return s;
    };

    const resolveArabicTopWork = (rawTopWork, catalogPool) => {
      const raw = String(rawTopWork || '').trim();
      const pool = Array.isArray(catalogPool) ? catalogPool : [];
      if (raw) {
        const low = raw.toLowerCase().replace(/\s+/g, ' ');
        if (TOP_WORK_AR_MAP[low]) return TOP_WORK_AR_MAP[low];
        if (/[\u0600-\u06FF]/.test(raw)) return extractPureArabicTitle(raw);
        for (const [k, ar] of Object.entries(TOP_WORK_AR_MAP)) {
          if (k.length >= 5 && (low.includes(k) || k.includes(low))) return ar;
        }
        const matched = pool.find((b) => {
          const bt = String((b && (b.origTitle || b.title)) || '').toLowerCase();
          return bt && (bt.includes(low) || low.includes(bt)) && /[\u0600-\u06FF]/.test(String((b && b.title) || ''));
        });
        if (matched && matched.title) return extractPureArabicTitle(matched.title);
      }
      const arabicPool = pool.filter(b => b && b.title && /[\u0600-\u06FF]/.test(b.title));
      if (arabicPool.length) {
        const ranked = arabicPool.slice().sort((a, b) =>
          (Number(b.downloads || b.dlCount || b.readers || 0) + Number(b.grRatingsCount || 0) + (Number(b.grRating || b.rating || 0) * 5000))
          - (Number(a.downloads || a.dlCount || a.readers || 0) + Number(a.grRatingsCount || 0) + (Number(a.grRating || a.rating || 0) * 5000))
        );
        return extractPureArabicTitle(ranked[0].title);
      }
      return raw;
    };

    const parseYearNum = (b) => {
      if (!b) return 0;
      return getBookFirstEditionInfo(b).year || 0;
    };

    const realPagesNum = (b) => {
      if (!b) return 999999;
      const p = Number(String(b.pages || b.pageCount || '').replace(/[^\d]/g, '')) || 0;
      if (!p) return 999999;
      if (b._fromVault && p === 240) return 500000;
      return p;
    };

    const popularityScore = (b) => {
      if (!b) return 0;
      const isCurated = (b.sourceId === 'midad_curated' || (!b._fromVault && b.sourceId === 'midad_multi'));
      const srcBoost = isCurated ? 32000 : (b._fromVault ? 8000 : 4000);
      const fameBoost = Number(b.fame || 0) * 250;
      const varBoost = (Number(b._variantCount || 1) - 1) * 14000;
      const ratingBoost = Number(b.grRating || b.rating || 0) * 6500;
      const dlBoost = Number(b.downloads || b.dlCount || b.readers || 0) + Math.min(200000, Number(b.grRatingsCount || 0));
      const arBoost = /[\u0600-\u06FF]/.test(String(b.title || '')) ? 6000 : 0;
      return srcBoost + fameBoost + varBoost + ratingBoost + dlBoost + arBoost;
    };

    const sortModeLabelAr = (mode) => {
      if (mode === 'rating') return 'الأعلى تقييماً ★';
      if (mode === 'newest') return 'الزمن (الأحدث)';
      if (mode === 'oldest') return 'الأقدم زمناً';
      if (mode === 'shortest') return 'الأقصر صفحات';
      return 'الأشهر';
    };

    const sortAuthorWorks = (list, sortMode) => {
      const arr = list.map(b => hydrateBookMetaForSort(b));
      if (sortMode === 'rating') {
        arr.sort((a, b) => {
          const ra = Number(a.grRating || a.rating || 0);
          const rb = Number(b.grRating || b.rating || 0);
          if (ra > 0 && rb > 0 && rb !== ra) return rb - ra;
          if ((rb > 0) !== (ra > 0)) return rb > 0 ? 1 : -1;
          const rcDiff = Number(b.grRatingsCount || 0) - Number(a.grRatingsCount || 0);
          if (rcDiff !== 0) return rcDiff;
          return popularityScore(b) - popularityScore(a);
        });
      } else if (sortMode === 'newest') {
        arr.sort((a, b) => {
          const ya = parseYearNum(a);
          const yb = parseYearNum(b);
          if (ya > 0 && yb > 0 && yb !== ya) return yb - ya;
          if ((yb > 0) !== (ya > 0)) return yb > 0 ? 1 : -1;
          return popularityScore(b) - popularityScore(a);
        });
      } else if (sortMode === 'oldest') {
        arr.sort((a, b) => {
          const ya = parseYearNum(a);
          const yb = parseYearNum(b);
          if (ya > 0 && yb > 0 && ya !== yb) return ya - yb;
          if ((yb > 0) !== (ya > 0)) return ya > 0 ? -1 : 1;
          return popularityScore(b) - popularityScore(a);
        });
      } else if (sortMode === 'shortest') {
        arr.sort((a, b) => {
          const pa = realPagesNum(a);
          const pb = realPagesNum(b);
          if (pa !== pb) return pa - pb;
          return popularityScore(b) - popularityScore(a);
        });
      } else {
        arr.sort((a, b) => popularityScore(b) - popularityScore(a));
      }
      return arr;
    };

    body.innerHTML =
      '<div class="author-hero">'
      + '<div class="author-avatar" id="authAvatar">' + esc(initials) + '</div>'
      + '<div class="author-meta">'
      + '<h2>' + esc(displayAuthor) + '</h2>'
      + '<p id="authBioText">جاري جلب نبذة عن الكاتب وجمع كافة مؤلفاته وسلاسله بدون تكرار...</p>'
      + '<div id="authBadges" class="detail-badges">'
      + '<span class="d-badge" id="authWorksBadge">' + totalWorks() + ' عمل فريد</span>'
      + (registeredSeriesList.length ? ('<span class="d-badge">' + registeredSeriesList.length + ' سلسلة مرتبة</span>') : '')
      + '</div>'
      + '</div></div>'
      + '<div class="author-works-toolbar">'
      + '<div id="authorFilterStrip" class="author-filter-strip">'
      + '<button type="button" class="author-pill on" data-af="all">كل الأعمال (<span id="afAllCnt">' + totalWorks() + '</span>)</button>'
      + (registeredSeriesList.length
          ? ('<button type="button" class="author-pill" data-af="series_all">السلاسل (' + bundle.seriesBooks.length + ')</button>'
             + seriesPillsHtml
             + '<button type="button" class="author-pill" data-af="standalone">أعمال منفردة (<span id="afSoloCnt">' + standaloneList.length + '</span>)</button>')
          : '')
      + '</div>'
      + '<div id="authorSortStrip" class="author-sort-strip">'
      + '<span class="author-sort-label">تصنيف وترتيب:</span>'
      + '<button type="button" class="author-pill sort-pill on" data-asort="popular">الأشهر</button>'
      + '<button type="button" class="author-pill sort-pill" data-asort="rating">الأعلى تقييماً ★</button>'
      + '<button type="button" class="author-pill sort-pill" data-asort="newest">الزمن (الأحدث)</button>'
      + '<button type="button" class="author-pill sort-pill" data-asort="oldest">الأقدم زمناً</button>'
      + '<button type="button" class="author-pill sort-pill" data-asort="shortest">الأقصر صفحات</button>'
      + '</div>'
      + '<div class="author-inner-search-wrap">'
      + '<input type="search" id="authorInnerSearch" class="author-inner-search" placeholder="ابحث داخل أعمال ' + esc(displayAuthor) + '..." autocomplete="off">'
      + '</div>'
      + '</div>'
      + '<div id="authorSeriesSection"></div>'
      + '<div class="sec-head" id="authorSoloHead" style="margin-bottom:10px">'
      + '<div class="sec-title">' + SVG.bookOpen + '<span id="authorGridHeading">' + (registeredSeriesList.length ? 'الأعمال والروايات المنفردة — ' : 'كافة مؤلفات وأعمال ') + esc(displayAuthor) + '</span></div>'
      + '<span class="sec-sub" id="authCountTxt">' + totalWorks() + ' عمل</span>'
      + '</div>'
      + '<div id="authorGrid" class="book-grid"></div>';

    let activeAf = 'all';
    let activeSort = 'popular';
    let innerQuery = '';
    let _lastBio = null;

    const refreshAuthorBadges = () => {
      const bb = $('authBadges');
      if (!bb) return;
      const badges = [
        '<span class="d-badge" id="authWorksBadge">' + totalWorks() + ' عمل فريد</span>',
      ];
      if (registeredSeriesList.length) badges.push('<span class="d-badge">' + registeredSeriesList.length + ' سلسلة مرتبة</span>');
      if (_lastBio && _lastBio.birthDate) badges.push('<span class="d-badge">ميلاد: ' + esc(localizeBirthDateAr(_lastBio.birthDate)) + '</span>');
      if (_lastBio && _lastBio.workCount) badges.push('<span class="d-badge">المفهرسة عالمياً: ' + _lastBio.workCount + '</span>');
      const resolvedTop = resolveArabicTopWork(_lastBio && _lastBio.topWork, [...bundle.seriesBooks, ...standaloneList]);
      if (resolvedTop) badges.push('<span class="d-badge">أشهر عمل: ' + esc(resolvedTop) + '</span>');
      bb.innerHTML = badges.join('');
    };

    const updateCounts = () => {
      const allCntEl = $('afAllCnt');
      const soloCntEl = $('afSoloCnt');
      const badgeEl = $('authWorksBadge');
      const cntEl = $('authCountTxt');
      const t = totalWorks();
      if (allCntEl) allCntEl.textContent = String(t);
      if (soloCntEl) soloCntEl.textContent = String(standaloneList.length);
      if (badgeEl) badgeEl.textContent = t + ' عمل فريد';
      if (cntEl) cntEl.textContent = t + ' عمل';
    };

    const matchesInnerFilter = (b) => {
      if (!innerQuery) return true;
      const q = innerQuery.toLowerCase();
      return String(b.title || '').toLowerCase().includes(q)
        || String(b.seriesName || '').toLowerCase().includes(q)
        || String(b.subCat || '').toLowerCase().includes(q);
    };

    const renderAuthorView = () => {
      const seriesSec = $('authorSeriesSection');
      const soloHead = $('authorSoloHead');
      const grid = $('authorGrid');
      if (!seriesSec || !grid) return;

      const unifiedSortAll = (activeAf === 'all' && activeSort !== 'popular');
      const showSeries = !unifiedSortAll && (activeAf === 'all' || activeAf === 'series_all' || activeAf.startsWith('ser:'));
      const showSolo = unifiedSortAll || (activeAf === 'all' || activeAf === 'standalone');

      if (showSeries && registeredSeriesList.length) {
        const targetSerId = activeAf.startsWith('ser:') ? activeAf.slice(4) : '';
        const visibleSeries = targetSerId
          ? registeredSeriesList.filter(s => s.series.id === targetSerId)
          : registeredSeriesList;
        let serHtml = '';
        for (const sEntry of visibleSeries) {
          const rawParts = sEntry.books.filter(matchesInnerFilter);
          if (!rawParts.length && innerQuery) continue;
          const filteredParts = (activeSort !== 'popular') ? sortAuthorWorks(rawParts, activeSort) : rawParts;
          const pillTxt = (activeSort !== 'popular')
            ? (filteredParts.length + ' أجزاء · ' + sortModeLabelAr(activeSort))
            : (filteredParts.length + ' أجزاء بالترتيب');
          serHtml +=
            '<div class="author-series-block">'
            + '<div class="author-series-head">'
            + '<div class="author-series-title">' + SVG.columns + '<span>' + esc(sEntry.series.name) + '</span>'
            + '<span class="series-hub-pill">' + pillTxt + '</span></div>'
            + '<button type="button" class="pill-btn" data-open-series="' + esc(sEntry.series.id) + '">عرض في التصنيفات ←</button>'
            + '</div>'
            + '<div class="book-grid author-series-grid" data-ser-grid="' + esc(sEntry.series.id) + '"></div>'
            + '</div>';
        }
        seriesSec.innerHTML = serHtml;
        seriesSec.classList.toggle('hidden', !serHtml);
        for (const sEntry of visibleSeries) {
          const rawParts = sEntry.books.filter(matchesInnerFilter);
          const filteredParts = (activeSort !== 'popular') ? sortAuthorWorks(rawParts, activeSort) : rawParts;
          const sg = seriesSec.querySelector('[data-ser-grid="' + sEntry.series.id + '"]');
          if (sg && filteredParts.length) renderCards(sg, filteredParts);
        }
      } else {
        seriesSec.innerHTML = '';
        seriesSec.classList.add('hidden');
      }

      if (showSolo) {
        let baseList = standaloneList;
        if (unifiedSortAll && registeredSeriesList.length) {
          const combined = [];
          const seenIds = new Set();
          for (const sEntry of registeredSeriesList) {
            for (const sb of sEntry.books) {
              if (!sb || seenIds.has(sb.id)) continue;
              seenIds.add(sb.id);
              combined.push(sb);
            }
          }
          for (const sb of standaloneList) {
            if (!sb || seenIds.has(sb.id)) continue;
            seenIds.add(sb.id);
            combined.push(sb);
          }
          baseList = combined;
        }
        const filteredSolo = sortAuthorWorks(baseList.filter(matchesInnerFilter), activeSort);
        if (soloHead) {
          soloHead.classList.remove('hidden');
          const heading = $('authorGridHeading');
          if (heading) {
            if (activeSort !== 'popular') {
              heading.textContent = 'أعمال ' + displayAuthor + ' — مرتبة حسب: ' + sortModeLabelAr(activeSort);
            } else {
              heading.textContent = (registeredSeriesList.length && activeAf === 'all')
                ? ('أعمال منفردة أخرى لـ ' + displayAuthor)
                : ('كافة أعمال ' + displayAuthor);
            }
          }
        }
        renderCards(grid, filteredSolo);
        if (!filteredSolo.length && !seriesSec.innerHTML.trim()) {
          grid.innerHTML = '<div class="empty-state"><p>لا توجد أعمال مطابقة لبحثك داخل صفحة الكاتب.</p></div>';
        }
      } else {
        if (soloHead) soloHead.classList.add('hidden');
        grid.innerHTML = '';
      }
    };

    const filterStrip = $('authorFilterStrip');
    if (filterStrip) {
      filterStrip.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-af]');
        if (!btn) return;
        activeAf = btn.dataset.af || 'all';
        filterStrip.querySelectorAll('button[data-af]').forEach(p => p.classList.toggle('on', p === btn));
        renderAuthorView();
      });
    }
    const sortStrip = $('authorSortStrip');
    if (sortStrip) {
      sortStrip.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-asort]');
        if (!btn) return;
        activeSort = btn.dataset.asort || 'popular';
        sortStrip.querySelectorAll('button[data-asort]').forEach(p => p.classList.toggle('on', p === btn));
        renderAuthorView();
      });
    }
    const innerSearch = $('authorInnerSearch');
    if (innerSearch) {
      let _authorInnerTimer = null;
      innerSearch.oninput = () => {
        clearTimeout(_authorInnerTimer);
        _authorInnerTimer = setTimeout(() => {
          innerQuery = String(innerSearch.value || '').trim();
          renderAuthorView();
        }, 140);
      };
    }

    renderAuthorView();
    updateCounts();

    // Load Author Bio + Multi-Source Bibliography in parallel
    S.fetchAuthorBio(displayAuthor).then((bio) => {
      if (state.currentAuthor !== clean || !bio) return;
      _lastBio = bio;
      if (bio.image) {
        const av = $('authAvatar');
        if (av) {
          av.outerHTML = '<img id="authAvatar" class="author-avatar" src="' + esc(bio.image) + '" alt="" onerror="this.style.display=\'none\'">';
        }
      }
      const bioEl = $('authBioText');
      if (bioEl) bioEl.textContent = bio.extract || ('كاتب ومؤلف بارز — تصفح أعماله وسلاسله بالترتيب أدناه بدون تكرار.');
      refreshAuthorBadges();
    });

    const querySet = Array.from(new Set([displayAuthor, ...aliases.slice(0, 2)]));
    for (const qName of querySet) {
      if (state.currentAuthor !== clean) break;
      await S.searchAuthorBooks(qName, (chunk) => {
        if (state.currentAuthor !== clean) return;
        let addedAny = false;
        for (const b of (chunk || [])) {
          if (!b || !b.title || b.cat === 'comics_manga') continue;
          const cleanedT = cleanWorkTitle(b.title);
          const candidate = Object.assign({}, b, {
            title: cleanedT || b.title,
            author: (!b.author || /^(?:author|مؤلف غير محدد|مؤلف عربي|غير معروف)$/i.test(String(b.author).trim()))
              ? displayAuthor
              : b.author,
          });
          if (CATS && typeof CATS.detectBookSeries === 'function') {
            const serInfo = CATS.detectBookSeries(candidate);
            if (serInfo && registeredSeriesList.some(s => s.series.id === serInfo.seriesKey)) {
              const serGroup = registeredSeriesList.find(s => s.series.id === serInfo.seriesKey);
              if (serGroup && serInfo.seriesPart) {
                const matchPart = serGroup.books.find(x => x.seriesPart === serInfo.seriesPart);
                if (matchPart) mergeBookMeta(matchPart, candidate);
              }
              continue;
            }
          }
          if (pushStandalone(candidate)) addedAny = true;
        }
        if (addedAny || (chunk && chunk.length)) {
          if (addedAny) updateCounts();
          if (_lastBio) refreshAuthorBadges();
          renderAuthorView();
        }
      });
    }

    if (state.currentAuthor === clean && totalWorks() === 0) {
      const grid = $('authorGrid');
      if (grid) {
        grid.innerHTML = '<div class="empty-state"><p>لم نجد كتباً مباشرة بهذا الاسم — اضغط "بحث شامل باسم الكاتب" أعلاه لتجربة المحركات الإضافية.</p></div>';
      }
    }
  }

  // ------------------------------------------------------------------ Downloads & Device Library (Grouped + Multi-Edition)
  let _confirmAction = null;
  function showConfirmDialog(title, msg, okLabel, onConfirm) {
    const modal = $('confirmModal');
    if (!modal) { if (onConfirm) onConfirm(); return; }
    $('confirmTitle').textContent = title || 'تأكيد الإجراء';
    $('confirmMsg').textContent = msg || '';
    $('confirmOk').textContent = okLabel || 'تأكيد';
    _confirmAction = onConfirm || null;
    modal.classList.remove('hidden');
  }

  let _ownedCacheVer = 1;
  let _ownedBuiltVer = -1;
  let _ownedVersionsCache = [];
  let _ownedMatchCache = new Map();
  let _lastAutoScanAt = 0;

  function invalidateOwnedCache() {
    _ownedCacheVer++;
    _ownedMatchCache.clear();
  }

  function syncDownloadsFromNative(rescanDevice) {
    if (!KTB.isAndroid() && !KTB.hasWebLibrary) return;
    state.downloads = KTB.getDownloads();
    for (const j of state.downloads) {
      if (j.status === 'done') {
        state.seenDoneIds.add(j.id);
        if (j.source) {
          recordCopySource(j.localUri || j.uri || j.id, j.title, j.source, j.url || '');
          if (j.fileName) recordCopySource(j.fileName, j.title, j.source, j.url || '');
        }
      }
      if (j.status === 'error') state.seenErrIds.add(j.id);
      if (j.status === 'downloading' || j.status === 'queued') {
        const jNorm = typeof normBookText === 'function' ? normBookText(j.title || '') : '';
        if (jNorm) _inFlightDlLocks.delete('bk:' + jNorm);
        if (j.bookId) _inFlightDlLocks.delete('bk:' + j.bookId);
      }
    }
    state.localBooks = KTB.getLocalBooks();
    invalidateOwnedCache();
    if (rescanDevice && KTB.scanDeviceBooks) {
      _lastAutoScanAt = Date.now();
      KTB.scanDeviceBooks();
    }
    renderDownloads();
  }

  function formatBytes(b) {
    if (!b || b <= 0) return '';
    if (b < 1024 * 1024) return Math.round(b / 1024) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function compareOwnedCopies(a, b) {
    const ra = a.hasReadProgress ? 1 : 0;
    const rb = b.hasReadProgress ? 1 : 0;
    if (ra !== rb) return rb - ra;
    const la = Number(a.lastReadAt || 0);
    const lb = Number(b.lastReadAt || 0);
    if (la !== lb) return lb - la;
    const ca = a.isCloudOnly ? 0 : 1;
    const cb = b.isCloudOnly ? 0 : 1;
    if (ca !== cb) return cb - ca;
    const sa = a.sourceKind === 'midad' ? 2 : (a.sourceKind === 'picked' ? 1 : 0);
    const sb = b.sourceKind === 'midad' ? 2 : (b.sourceKind === 'picked' ? 1 : 0);
    if (sa !== sb) return sb - sa;
    const prefFmt = getPreferredFormat();
    const fmtRank = prefFmt === 'epub'
      ? { epub: 5, azw3: 4, pdf: 3, mobi: 2, fb2: 1 }
      : { pdf: 5, epub: 4, azw3: 3, mobi: 2, fb2: 1 };
    const fa = fmtRank[a.format] || 0;
    const fb = fmtRank[b.format] || 0;
    if (fa !== fb) return fb - fa;
    const qa = scoreEditionQuality(a.fileName || a.title, a.uri, a.sourceName || a.folder);
    const qb = scoreEditionQuality(b.fileName || b.title, b.uri, b.sourceName || b.folder);
    if (qa !== qb) return qb - qa;
    return (b.modifiedAt || 0) - (a.modifiedAt || 0);
  }

  function resolveCopyProgress(uri, title, nativeProgress, nativeLastReadAt) {
    const nt = typeof normBookText === 'function' ? normBookText(title || '') : '';
    const mapRec = (uri && state.readProgressMap[uri]) || (nt && state.readProgressMap['t:' + nt]) || null;
    const label = nativeProgress || (mapRec && mapRec.label) || '';
    const lastReadAt = Math.max(Number(nativeLastReadAt || 0), Number((mapRec && mapRec.lastReadAt) || 0));
    return {
      progressLabel: label,
      lastReadAt,
      hasReadProgress: Boolean(label || lastReadAt > 0),
    };
  }

  let _ownedBuiltSig = '';
  function computeOwnedSig() {
    const doneCnt = Array.isArray(state.downloads) ? state.downloads.reduce((c, j) => c + (j && j.status === 'done' ? 1 : 0), 0) : 0;
    return _ownedCacheVer + ':' + doneCnt + ':' + (state.deviceBooks ? state.deviceBooks.length : 0) + ':' + (state.localBooks ? state.localBooks.length : 0) + ':' + (state.cloudLibrary ? state.cloudLibrary.length : 0) + ':' + (state.hiddenWebUris ? state.hiddenWebUris.size : 0);
  }

  const AUDIO_EXT_RE = /^(mp3|m4b|m4a|ogg|opus|aac|wav|flac)$/i;
  const AUDIO_NAME_RE = /\.(mp3|m4b|m4a|ogg|opus|aac|wav|flac)(\?.*)?$/i;
  function isAudioFileItem(fmt, fileName, uri) {
    return AUDIO_EXT_RE.test(String(fmt || '').trim())
      || AUDIO_NAME_RE.test(String(fileName || '').trim())
      || AUDIO_NAME_RE.test(String(uri || '').trim());
  }

  function extractCanonicalFileKey(uri, localPath) {
    const lp = String(localPath || '').trim().replace(/\\/g, '/');
    if (lp) {
      return lp.replace(/^\/storage\/emulated\/\d+/i, '').replace(/^\/sdcard/i, '').toLowerCase();
    }
    const u = String(uri || '').trim();
    if (!u) return '';
    if (u.startsWith('file://')) {
      try {
        return decodeURIComponent(u.slice(7)).replace(/^\/storage\/emulated\/\d+/i, '').replace(/^\/sdcard/i, '').toLowerCase();
      } catch (_) {
        return u.slice(7).toLowerCase();
      }
    }
    const m = u.match(/^content:\/\/com\.kotob\.pro\.files\/external_storage(\/.*)$/i);
    if (m && m[1]) {
      try { return decodeURIComponent(m[1]).toLowerCase(); } catch (_) { return m[1].toLowerCase(); }
    }
    return '';
  }

  function collectAllOwnedVersions() {
    const sigNow = computeOwnedSig();
    if (_ownedBuiltVer === _ownedCacheVer && _ownedBuiltSig === sigNow) {
      return _ownedVersionsCache;
    }
    const out = [];
    const seenUri = new Set();
    const seenSig = new Set();
    const seenPath = new Set();
    const seenTitleSize = new Set();
    function pushVer(v) {
      const uri = String(v.uri || '').trim();
      if (!uri || seenUri.has(uri) || state.hiddenWebUris.has(uri)) return;
      if (isAudioFileItem(v.format, v.fileName, uri)) return;
      const fmtLow = String(v.format || 'pdf').toLowerCase();
      const isUserAdded = v.sourceKind === 'picked'
        || v.sourceKind === 'cloud'
        || v.sourceKind === 'midad'
        || !!getCustomBookTitle(uri, v.fileName, '');
      if (!isUserAdded) {
        if (!['pdf', 'epub', 'azw3', 'mobi', 'prc', 'fb2', 'djvu', 'cbz'].includes(fmtLow)) return;
        const pc = Number(v.pageCount || v.pages || 0);
        if (fmtLow === 'pdf' && pc > 0 && pc < 10) return;
        if (S && typeof S.isGenuineBookItem === 'function' && !S.isGenuineBookItem({ title: v.title || v.fileName, format: fmtLow, pages: pc })) {
          return;
        }
      }
      const canonPath = extractCanonicalFileKey(uri, v.localPath);
      if (canonPath && (seenPath.has(canonPath) || state.hiddenWebUris.has('path:' + canonPath))) return;
      const fnLow = String(v.fileName || '').toLowerCase().trim();
      const sz = Number(v.sizeBytes || 0);
      const sig = fnLow && sz > 0 ? (fnLow + '|' + sz) : '';
      if (sig && (seenSig.has(sig) || state.hiddenWebUris.has('sig:' + sig))) return;
      const tNorm = normBookText(v.title || v.fileName).replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
      const tSig = (sz > 10240 && tNorm.length >= 2) ? (tNorm + '|' + fmtLow + '|' + sz) : '';
      if (tSig && (seenTitleSize.has(tSig) || state.hiddenWebUris.has('tsig:' + tSig))) return;
      seenUri.add(uri);
      if (canonPath) seenPath.add(canonPath);
      if (sig) seenSig.add(sig);
      if (tSig) seenTitleSize.add(tSig);
      const pg = resolveCopyProgress(uri, v.title || v.fileName, v.progressLabel, v.lastReadAt);
      v.progressLabel = pg.progressLabel;
      v.lastReadAt = pg.lastReadAt;
      v.hasReadProgress = pg.hasReadProgress;
      v.isCloudOnly = uri.startsWith('scribd://') || uri.startsWith('webreader://');
      v.sourceName = resolveVersionSourceName(uri, v.fileName, v.title, v.sourceName, v.sourceKind, v.folder);
      out.push(v);
    }

    for (const j of (state.downloads || [])) {
      if (j.status !== 'done') continue;
      const uri = j.localUri || j.uri || '';
      if (!uri) continue;
      const fn = j.fileName || ((j.title || 'book') + '.' + (j.format || 'pdf'));
      pushVer({
        uri,
        localPath: j.localPath || '',
        fileName: fn,
        title: j.title || fn,
        format: String(j.format || fn.split('.').pop() || 'pdf').toLowerCase(),
        sizeBytes: Number(j.bytes || j.downloaded || 0),
        folder: (uri.startsWith('scribd://') || uri.startsWith('webreader://')) ? 'قراءة سحابية' : 'مجلد مداد',
        sourceKind: (uri.startsWith('scribd://') || uri.startsWith('webreader://')) ? 'cloud' : 'midad',
        sourceName: j.source || '',
        downloadId: j.id,
        modifiedAt: Number(j.createdAt || j.finishedAt || 0),
        progressLabel: '',
      });
    }
    for (const d of (state.deviceBooks || [])) {
      pushVer({
        uri: d.uri,
        fileName: d.fileName || d.title || 'book.pdf',
        title: d.title || d.fileName,
        format: String(d.format || 'pdf').toLowerCase(),
        sizeBytes: Number(d.size || 0),
        pageCount: Number(d.pageCount || d.pages || 0),
        folder: d.folder || 'الذاكرة',
        sourceKind: d.origin || 'device',
        sourceName: d.source || '',
        modifiedAt: Number(d.modifiedAt || 0),
        lastReadAt: Number(d.lastReadAt || 0),
        progressLabel: d.progressLabel || '',
      });
    }
    for (const lb of (state.localBooks || [])) {
      pushVer({
        uri: lb.uri,
        fileName: lb.fileName || lb.title || 'book.pdf',
        title: lb.title || lb.fileName,
        format: String(lb.format || 'pdf').toLowerCase(),
        sizeBytes: Number(lb.size || 0),
        folder: 'مضاف يدوياً',
        sourceKind: 'picked',
        sourceName: lb.source || '',
        modifiedAt: Number(lb.addedAt || 0),
        progressLabel: '',
      });
    }
    for (const cb of (state.cloudLibrary || [])) {
      pushVer({
        uri: cb.uri,
        fileName: cb.fileName || ((cb.title || 'book') + '.pdf'),
        title: cb.title || cb.fileName,
        format: String(cb.format || 'pdf').toLowerCase(),
        sizeBytes: 0,
        folder: 'قراءة سحابية • المكتبة',
        sourceKind: 'cloud',
        sourceName: cb.source || 'Scribd',
        downloadId: cb.downloadId || ('scribd_' + cb.docId),
        modifiedAt: Number(cb.addedAt || 0),
        lastReadAt: Number(cb.addedAt || 0),
        progressLabel: 'قيد القراءة • محفوظ للمكتبة',
      });
    }
    for (const v of out) {
      const cat = matchCatalogForFile(v.title || v.fileName);
      v._catId = cat ? cat.id : '';
      v._normTitle = normBookText(v.title || v.fileName);
      v._normStripped = v._normTitle.replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
    }
    _ownedVersionsCache = out;
    _ownedBuiltVer = _ownedCacheVer;
    _ownedBuiltSig = sigNow;
    _ownedMatchCache.clear();
    return out;
  }

  function findDownloadedMatches(book) {
    if (!book) return [];
    const ownedList = collectAllOwnedVersions();
    const cacheKey = (book.id || '') + '|' + (book.title || '');
    const hitCached = _ownedMatchCache.get(cacheKey);
    if (hitCached) return hitCached;

    const bookKeys = String(book.title || '').split('—').map(normBookText).filter(k => k.length >= 3);
    const fullNorm = normBookText(book.title || '');
    if (fullNorm.length >= 3 && !bookKeys.includes(fullNorm)) bookKeys.unshift(fullNorm);
    const strippedBookKeys = bookKeys.map(k => k.replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim()).filter(k => k.length >= 3);
    const allBookKeys = Array.from(new Set([...bookKeys, ...strippedBookKeys]));

    const matches = [];
    for (const v of ownedList) {
      const isDirectUri = !!(book.localUri && v.uri && v.uri === book.localUri);
      const isDirectId = isDirectUri || (v.downloadId && (v.downloadId === book.id || String(v.downloadId).startsWith(book.id + '_')));
      let isMatch = !!isDirectId;
      if (!isMatch) {
        if (v._catId && book.id && v._catId === book.id) {
          isMatch = true;
        } else {
          const vn = v._normTitle || normBookText(v.title || v.fileName);
          const vStripped = v._normStripped || vn.replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
          for (const k of allBookKeys) {
            if (k === vn || k === vStripped || (k.length >= 6 && vn.length >= 6 && (vn.includes(k) || k.includes(vn)))) {
              isMatch = true;
              break;
            }
          }
        }
      }
      if (isMatch) matches.push(v);
    }

    matches.sort(compareOwnedCopies);
    _ownedMatchCache.set(cacheKey, matches);
    return matches;
  }

  function findDownloadedMatch(book) {
    return findDownloadedMatches(book)[0] || null;
  }

  function stripExtAndCopyTags(raw) {
    if (S && typeof S.cleanDisplayBookTitle === 'function') {
      return S.cleanDisplayBookTitle(raw);
    }
    return String(raw || '')
      .replace(/\.(pdf|epub|azw3|mobi|prc|fb2|cbz|djvu|txt|md|html?|xhtml)$/i, '')
      .replace(/[_•|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normBookText(s) {
    return stripExtAndCopyTags(s)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .replace(/[^\u0600-\u06FF\u0750-\u077Fa-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  let _catAliasMap = null;
  function getCatalogAliasMap() {
    if (_catAliasMap) return _catAliasMap;
    _catAliasMap = [];
    for (const c of (CATS.CURATED || [])) {
      const parts = String(c.title || '').split('—').map(normBookText).filter(x => x.length >= 3);
      if (parts.length) _catAliasMap.push({ book: c, keys: parts });
    }
    return _catAliasMap;
  }

  function matchCatalogForFile(rawTitle) {
    const nt = normBookText(rawTitle);
    if (!nt || nt.length < 3) return null;
    const strippedPrefix = nt.replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
    for (const entry of getCatalogAliasMap()) {
      for (const k of entry.keys) {
        if (k === nt || k === strippedPrefix || (nt.length >= 6 && k.length >= 6 && (nt.includes(k) || k.includes(nt)))) {
          return entry.book;
        }
      }
    }
    return null;
  }

  function groupLibraryKeyAndMeta(item) {
    const raw = item.title || item.fileName || '';
    const customName = getCustomBookTitle(item.uri, item.fileName, '');
    const catMatch = matchCatalogForFile(customName || raw);
    const cleaned = customName || ((S && typeof S.cleanDisplayBookTitle === 'function')
      ? S.cleanDisplayBookTitle(raw)
      : (stripExtAndCopyTags(raw).replace(/\s*[-–—]\s*(pdf|epub|azw3)$/i, '').trim() || raw));
    const dlMeta = lookupDlBookMeta(item.downloadId || item.uri, item.fileName, cleaned || raw);
    const officialDlCov = (dlMeta && dlMeta.cover && !isLowPriorityScanCover(dlMeta.cover)) ? dlMeta.cover : '';
    const memCov = LOCAL_PDF_COVERS[item.uri] || '';
    if (catMatch) {
      const gKey = 'cat:' + catMatch.id;
      const keyCustom = customName || getCustomBookTitle(item.uri, item.fileName, gKey);
      const catDirectCov = safeBookCoverUrl(catMatch);
      const catCacheCov = (COVER_CACHE[gKey] && !isLowPriorityScanCover(COVER_CACHE[gKey])) ? COVER_CACHE[gKey] : '';
      return {
        key: gKey,
        displayTitle: keyCustom || catMatch.title,
        author: catMatch.author || (dlMeta && dlMeta.author) || '',
        cover: (catDirectCov && !isLowPriorityScanCover(catDirectCov) ? catDirectCov : '')
          || officialDlCov
          || catCacheCov
          || catDirectCov
          || memCov
          || '',
        cat: catMatch.cat || '',
        lang: catMatch.lang || 'ar',
      };
    }
    const base = normBookText(raw).replace(/^(كتاب|رواية)\s+/, '').trim();
    const isAr = /[\u0600-\u06FF]/.test(cleaned);
    const compact = base.replace(/\s+/g, '');
    const rawKey = 'raw:' + (compact || String(item.fileName || item.uri).toLowerCase());
    const keyCustom = customName || getCustomBookTitle(item.uri, item.fileName, rawKey);
    const officialCacheCov = [COVER_CACHE[rawKey], COVER_CACHE['lib_' + compact]].find(u => u && !isLowPriorityScanCover(u)) || '';
    const cachedCov = officialCacheCov || LOCAL_PDF_COVERS[rawKey] || '';
    return {
      key: rawKey,
      displayTitle: keyCustom || cleaned || raw,
      author: (dlMeta && dlMeta.author) || '',
      cover: officialDlCov || cachedCov || memCov || '',
      cat: (dlMeta && dlMeta.cat) || '',
      lang: isAr ? 'ar' : 'en',
    };
  }

  function resolveLibraryGroupBook(g) {
    if (!g) return null;
    const ver = (g.versions && g.versions[0]) || {};
    const catMatch = (typeof g.key === 'string' && g.key.startsWith('cat:'))
      ? ((CATS.CURATED || []).find(c => ('cat:' + c.id) === g.key) || matchCatalogForFile(g.title))
      : matchCatalogForFile(g.title);
    if (catMatch) return registerBook(catMatch);

    if (ver.downloadId) {
      const baseId = String(ver.downloadId).replace(/_(pdf|epub|azw3|mobi|cbz|fb2|djvu|txt)(?:_[a-z0-9_]+)?$/i, '');
      if (BOOK_MAP.has(baseId)) return BOOK_MAP.get(baseId);
      const likedById = state.liked.find(x => x && x.id === baseId);
      if (likedById) return registerBook(likedById);
    }

    const gUris = new Set((g.versions || []).map(v => v && v.uri).filter(Boolean));
    const likedByUri = state.liked.find(x => x && x.localUri && gUris.has(x.localUri));
    if (likedByUri) return registerBook(likedByUri);

    const cleanNorm = normBookText(g.title || ver.fileName || '');
    const likedByNorm = state.liked.find(x => {
      const xn = normBookText(x && x.title);
      return xn && cleanNorm && (xn === cleanNorm || (xn.length >= 6 && cleanNorm.length >= 6 && (xn.includes(cleanNorm) || cleanNorm.includes(xn))));
    });
    if (likedByNorm) return registerBook(likedByNorm);

    const safeSlug = String(g.key || cleanNorm || ver.uri || '').replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_').slice(0, 64);
    return registerBook({
      id: 'lib_' + (safeSlug || Date.now()),
      title: g.title || ver.title || ver.fileName || 'كتاب محمل',
      author: g.author || 'من مكتبتي المحملة',
      cover: g.cover || '',
      cat: g.cat || '',
      lang: g.lang || (/[\u0600-\u06FF]/.test(g.title || '') ? 'ar' : 'en'),
      format: ver.format || 'pdf',
      source: ver.sourceName || ver.folder || 'مكتبتي',
      localUri: ver.uri || '',
      fileName: ver.fileName || '',
      url: ver.uri || '',
    });
  }

  function isLibraryGroupLiked(g) {
    if (!g) return false;
    const bk = resolveLibraryGroupBook(g);
    if (bk && isLiked(bk.id)) return true;
    const gUris = new Set((g.versions || []).map(v => v && v.uri).filter(Boolean));
    return state.liked.some(x => x && x.localUri && gUris.has(x.localUri));
  }

  function buildGroupedLibrary() {
    const rawVersions = collectAllOwnedVersions();

    const groupsMap = new Map();
    for (const v of rawVersions) {
      const meta = groupLibraryKeyAndMeta(v);
      let g = groupsMap.get(meta.key);
      if (!g) {
        g = {
          key: meta.key,
          title: meta.displayTitle,
          author: meta.author,
          cover: meta.cover,
          cat: meta.cat,
          lang: meta.lang,
          versions: [],
        };
        groupsMap.set(meta.key, g);
      } else {
        if (!g.cover && meta.cover) g.cover = meta.cover;
        if (!g.author && meta.author) g.author = meta.author;
        if (meta.displayTitle.length > 3 && meta.displayTitle.length < g.title.length + 12 && !/\(\d+\)$/.test(meta.displayTitle)) {
          if (meta.key.startsWith('cat:')) g.title = meta.displayTitle;
        }
      }
      g.versions.push(v);
    }

    const groups = Array.from(groupsMap.values());
    for (const g of groups) {
      g.versions.sort(compareOwnedCopies);
      g.hasProgress = g.versions.some(v => !!v.hasReadProgress || !!v.progressLabel);
      g.maxReadAt = g.versions.reduce((m, v) => Math.max(m, Number(v.lastReadAt || 0)), 0);
      g.maxMod = g.versions.reduce((m, v) => Math.max(m, v.modifiedAt || 0), 0);
      g.maxSize = g.versions.reduce((m, v) => Math.max(m, v.sizeBytes || 0), 0);
    }

    const sortMode = state.libSort || 'smart';
    groups.sort((a, b) => {
      if (sortMode === 'title_asc') {
        return String(a.title || '').localeCompare(String(b.title || ''), 'ar');
      }
      if (sortMode === 'size_desc') {
        if (a.maxSize !== b.maxSize) return b.maxSize - a.maxSize;
        return (b.maxMod || 0) - (a.maxMod || 0);
      }
      if (sortMode === 'newest') {
        return (b.maxMod || 0) - (a.maxMod || 0);
      }
      if (sortMode === 'copies_desc') {
        if (a.versions.length !== b.versions.length) return b.versions.length - a.versions.length;
        return (b.maxMod || 0) - (a.maxMod || 0);
      }
      if (a.hasProgress !== b.hasProgress) return a.hasProgress ? -1 : 1;
      if (a.maxReadAt !== b.maxReadAt) return (b.maxReadAt || 0) - (a.maxReadAt || 0);
      if ((a.versions.length > 1) !== (b.versions.length > 1)) return a.versions.length > 1 ? -1 : 1;
      return (b.maxMod || 0) - (a.maxMod || 0);
    });
    return groups;
  }

  let _prepTicker = null;
  function getDisplayDownloadPct(job) {
    if (!job) return 0;
    if (job._isPrep) return Math.max(1, Math.min(45, Math.round(Number(job.percent || 1))));
    const raw = Math.max(0, Math.min(100, Number(job.percent >= 0 ? job.percent : 0)));
    const hadPrep = state.bookHadPrep.has(job.id)
      || Array.from(state.bookHadPrep.keys()).some(bid => job.id === bid || String(job.id || '').startsWith(bid + '_'));
    if (hadPrep) return Math.max(45, Math.min(100, 45 + Math.round(raw * 0.55)));
    return raw;
  }

  const _doneBarCleanTimers = new Map();

  function cancelDoneBarCleanup(bookId) {
    if (!bookId || !_doneBarCleanTimers.has(bookId)) return;
    clearTimeout(_doneBarCleanTimers.get(bookId));
    _doneBarCleanTimers.delete(bookId);
  }

  function resolveRowProgKey(o, link) {
    if (o && o.progKey) return String(o.progKey);
    const engId = (o && o.engId) || (link && link.engId) || '';
    if (engId) return 'eng:' + engId;
    return String((o && o.linkUrl) || (link && link.url) || '');
  }

  function doesRowMatchActiveJob(bookId, progKey, linkUrl, srcName, rowFmt, activeJob) {
    if (!activeJob) return false;
    if (activeJob.engId) return progKey === ('eng:' + activeJob.engId);
    if (activeJob.linkUrl) return (progKey && progKey === activeJob.linkUrl) || (linkUrl && linkUrl === activeJob.linkUrl);
    const trackedKey = bookId ? (state.activeRowKeyByBook.get(bookId) || '') : '';
    if (trackedKey) return (progKey && progKey === trackedKey) || (linkUrl && linkUrl === trackedKey);
    const jobSrc = activeJob.source || '';
    const jobFmt = String(activeJob.format || (activeJob.id && (activeJob.id.match(/_(pdf|epub|azw3|mobi|cbz|fb2|djvu)(?:_|$)/i) || [])[1]) || '').toLowerCase();
    const srcOk = !!(jobSrc && srcName && srcName.includes(jobSrc));
    if (!srcOk) return false;
    if (jobFmt && rowFmt) return rowFmt.toLowerCase().includes(jobFmt);
    return true;
  }

  function setRowProgressUi(row, text, pct) {
    let pBox = row.querySelector('.dl-row-progress-wrap');
    if (!pBox) {
      pBox = document.createElement('div');
      pBox.className = 'dl-row-progress-wrap';
      pBox.innerHTML = '<div class="dl-row-progress-meta"><span class="dl-prog-txt"></span><span class="dl-prog-pct"></span></div><div class="dl-row-progress-track"><div class="dl-row-progress-fill"></div></div>';
      row.appendChild(pBox);
    }
    const txtEl = pBox.querySelector('.dl-prog-txt');
    const pctEl = pBox.querySelector('.dl-prog-pct');
    const fillEl = pBox.querySelector('.dl-row-progress-fill');
    if (txtEl) txtEl.textContent = text;
    if (pctEl) pctEl.textContent = pct + '%';
    if (fillEl) fillEl.style.width = pct + '%';
  }

  function startPrepProgress(book, sourceName, initialText, opts) {
    if (!book || !book.id) return;
    cancelDoneBarCleanup(book.id);
    const o = opts || {};
    const job = {
      id: book.id,
      bookId: book.id,
      title: book.title || '',
      format: (book.format || 'pdf').toLowerCase(),
      source: sourceName || book.source || 'مكتبة نور',
      linkUrl: o.linkUrl || '',
      engId: o.engId || '',
      status: 'preparing',
      percent: 4,
      timerSec: 0,
      phaseText: initialText || ('جاري تجهيز الكتاب من ' + (sourceName || 'المصدر') + '...'),
      startedAt: Date.now(),
      _isPrep: true,
    };
    const rowKey = resolveRowProgKey(o, null);
    if (rowKey) state.activeRowKeyByBook.set(book.id, rowKey);
    state.prepJobs.set(book.id, job);
    state.bookHadPrep.set(book.id, { source: job.source });
    if (!_prepTicker) {
      _prepTicker = setInterval(() => {
        if (!state.prepJobs.size) {
          clearInterval(_prepTicker);
          _prepTicker = null;
          return;
        }
        const now = Date.now();
        for (const pj of state.prepJobs.values()) {
          if (pj.timerSec <= 0 && pj.percent < 41) {
            const target = Math.min(41, 4 + Math.floor((now - pj.startedAt) / 600));
            if (target > pj.percent) pj.percent = target;
          }
          updateLivePrepDom(pj.bookId);
        }
        refreshActiveDownloadCardsOnly();
      }, 420);
    }
    updateLivePrepDom(book.id);
    renderActiveDownloadQueue();
    refreshActiveDownloadCardsOnly();
  }

  function stopPrepProgress(bookId, keepHadPrepFlag) {
    if (!bookId) return;
    state.prepJobs.delete(bookId);
    if (!keepHadPrepFlag) {
      state.bookHadPrep.delete(bookId);
    }
    updateLivePrepDom(bookId);
    renderActiveDownloadQueue();
    refreshOwnedCardBadges();
  }

  function updateLivePrepDom(bookId, justFinishedJob) {
    const activeJob = findActiveDownloadJob({ id: bookId });
    const rawPct = activeJob ? getDisplayDownloadPct(activeJob) : -1;
    const pct = activeJob ? Math.min(99, Math.max(1, rawPct)) : -1;
    const modalOpen = state.currentModalBook && state.currentModalBook.id === bookId && $('bookModal') && !$('bookModal').classList.contains('hidden');
    if (modalOpen) {
      const qBtn = $('detailQuickDlBtn');
      if (qBtn) {
        if (activeJob) {
          qBtn.classList.add('has-prog');
          let fill = qBtn.querySelector('.btn-prog-bar');
          if (!fill) {
            fill = document.createElement('span');
            fill.className = 'btn-prog-bar';
            qBtn.prepend(fill);
          }
          fill.style.width = pct + '%';
          const sp = qBtn.querySelector('span:not(.btn-prog-bar):not(.spin)');
          if (sp) sp.textContent = (activeJob._isPrep ? 'تجهيز الكتاب ' : 'جاري التحميل ') + pct + '%';
        } else if (justFinishedJob && justFinishedJob.status === 'done') {
          if (state.currentModalBook) refreshModalActBar(state.currentModalBook);
        } else {
          qBtn.classList.remove('has-prog');
          const fill = qBtn.querySelector('.btn-prog-bar');
          if (fill) fill.remove();
        }
      }
      const listHost = $('detailLinksList');
      if (listHost) {
        const rows = Array.from(listHost.querySelectorAll('[data-prog-key]'));
        if (activeJob) {
          cancelDoneBarCleanup(bookId);
          let matchedOne = false;
          rows.forEach(row => {
            const pk = row.dataset.progKey || '';
            const rUrl = row.dataset.rowUrl || pk;
            const rSrc = row.dataset.rowSrc || row.textContent || '';
            const rFmt = row.dataset.rowFmt || '';
            const matchRow = !matchedOne && doesRowMatchActiveJob(bookId, pk, rUrl, rSrc, rFmt, activeJob);
            if (matchRow) {
              matchedOne = true;
              setRowProgressUi(row, activeJob.phaseText || ('جاري التحميل من ' + (activeJob.source || 'المصدر') + '...'), pct);
            } else {
              const oldBox = row.querySelector('.dl-row-progress-wrap');
              if (oldBox) oldBox.remove();
            }
          });
        } else if (justFinishedJob && justFinishedJob.status === 'done') {
          cancelDoneBarCleanup(bookId);
          state.activeRowKeyByBook.delete(bookId);
          rows.forEach(row => {
            const oldBox = row.querySelector('.dl-row-progress-wrap');
            if (oldBox) oldBox.remove();
          });
          if (state.currentModalBook) refreshModalActBar(state.currentModalBook);
        } else {
          cancelDoneBarCleanup(bookId);
          if (!state.prepJobs.has(bookId)) state.activeRowKeyByBook.delete(bookId);
          rows.forEach(row => {
            const oldBox = row.querySelector('.dl-row-progress-wrap');
            if (oldBox) oldBox.remove();
          });
        }
      }
    } else if (!activeJob && !state.prepJobs.has(bookId)) {
      state.activeRowKeyByBook.delete(bookId);
    }
    if (state.activeScribdBook && state.activeScribdBook.id === bookId) {
      updateScribdReaderDlPill(bookId);
    }
  }

  function renderActiveDownloadQueue() {
    const prepList = Array.from(state.prepJobs.values());
    const activeJobs = [
      ...prepList,
      ...state.downloads.filter(d => d.status === 'downloading' || d.status === 'queued'),
    ];
    const cleanableJobs = state.downloads.filter(d => d.status === 'done' || d.status === 'error' || d.status === 'canceled' || d.status === 'cancelled');
    const queuedOrErrJobs = [
      ...prepList,
      ...state.downloads.filter(d => d.status !== 'done'),
    ];
    const badge = $('dlBadge');
    if (badge) badge.classList.add('hidden');

    const clearBtn = $('btnClearDone');
    if (clearBtn) {
      clearBtn.disabled = cleanableJobs.length === 0;
      const lbl = clearBtn.querySelector('span');
      if (lbl) lbl.textContent = cleanableJobs.length ? ('تنظيف سجل المكتمل (' + cleanableJobs.length + ')') : 'تنظيف سجل التحميلات المكتملة';
    }

    const actWrap = $('dlActiveWrap');
    const actList = $('dlActiveList');
    if (actWrap && actList) {
      if (queuedOrErrJobs.length) {
        actWrap.classList.remove('hidden');
        actList.innerHTML = queuedOrErrJobs.map(j => {
          const isPrep = !!j._isPrep;
          const err = j.status === 'error';
          const can = j.status === 'canceled' || j.status === 'cancelled';
          const running = isPrep || j.status === 'downloading' || j.status === 'queued';
          const pct = getDisplayDownloadPct(j);
          const bytes = j.downloaded || j.bytes || 0;
          const srcTxt = j.source ? (' • ' + j.source) : '';
          const meta = err ? ('فشل التحميل: ' + esc(j.error || 'تعذر التحميل'))
            : can ? 'تم إيقاف التحميل'
              : isPrep ? (esc(j.phaseText || 'جاري تجهيز التحميل...') + ' (' + pct + '%)')
                : (pct + '%' + (bytes ? (' • ' + formatBytes(bytes)) : '') + srcTxt);
          return '<div class="dl-item"><div class="dl-info"><strong>' + esc(j.title) + '</strong><small>' + meta + '</small>'
            + (running ? '<div class="pbar"><span style="width:' + pct + '%"></span></div>' : '')
            + '</div><div style="display:flex;gap:6px">'
            + (isPrep
              ? '<button class="btn glass sm" data-cancel-prep="' + esc(j.bookId) + '">إيقاف</button>'
              : (running ? '<button class="btn glass sm" data-cancel-id="' + esc(j.id) + '">إيقاف</button>'
                : '<button class="btn glass sm" data-rm-id="' + esc(j.id) + '">إزالة</button>'))
            + '</div></div>';
        }).join('');
        actList.querySelectorAll('[data-cancel-prep]').forEach(b => {
          b.onclick = () => {
            if (KTB.cancelSolve) KTB.cancelSolve();
            stopPrepProgress(b.dataset.cancelPrep, false);
          };
        });
        actList.querySelectorAll('[data-cancel-id]').forEach(b => {
          b.onclick = () => KTB.cancelDownload(b.dataset.cancelId);
        });
        actList.querySelectorAll('[data-rm-id]').forEach(b => {
          b.onclick = () => { KTB.removeDownload(b.dataset.rmId); syncDownloadsFromNative(); };
        });
      } else {
        actWrap.classList.add('hidden');
        actList.innerHTML = '';
      }
    }
    return { activeJobs, queuedOrErrJobs };
  }

  function renderDownloads() {
    const { activeJobs, queuedOrErrJobs } = renderActiveDownloadQueue();

    // Unified Device + Midad Grouped Bookshelf
    const allGroups = buildGroupedLibrary();
    const multiCount = allGroups.filter(g => g.versions.length > 1).length;
    const readingCount = allGroups.filter(g => g.hasProgress).length;
    const favCount = allGroups.filter(isLibraryGroupLiked).length;
    const totalFiles = allGroups.reduce((s, g) => s + g.versions.length, 0);

    const hasAny = allGroups.length > 0 || queuedOrErrJobs.length > 0;
    const needPerm = KTB.isAndroid() && KTB.hasStorageAccess && !KTB.hasStorageAccess();
    const bannerDismissed = sessionStorage.getItem('wq_lib_banner_dismissed') === '1';

    const banner = $('libAccessBanner');
    if (banner) {
      banner.classList.toggle('hidden', !hasAny || !needPerm || bannerDismissed);
    }
    if ($('btnGrantStorage')) $('btnGrantStorage').classList.toggle('hidden', !needPerm);
    if ($('libEmptyImportWrap')) $('libEmptyImportWrap').classList.toggle('hidden', hasAny);
    if ($('btnLibToggleSearch')) $('btnLibToggleSearch').classList.toggle('hidden', allGroups.length === 0);
    if ($('btnPickLocal')) $('btnPickLocal').classList.toggle('hidden', !hasAny);

    const statsRow = $('libStatsRow');
    if (statsRow) {
      statsRow.innerHTML =
        '<span class="lib-stat-chip">' + allGroups.length + ' كتاب' + (totalFiles > allGroups.length ? (' · ' + totalFiles + ' ملف') : '') + '</span>'
        + (activeJobs.length ? '<span class="lib-stat-chip hi">' + activeJobs.length + ' تحميل</span>' : '');
    }

    const toolbar = $('libToolbar');
    const gridEl = $('libGroupedGrid');
    const emptyEl = $('dlEmpty');
    if (emptyEl) emptyEl.classList.toggle('hidden', hasAny);
    if (toolbar) toolbar.classList.toggle('hidden', allGroups.length === 0);

    if (!allGroups.length) {
      if (gridEl) gridEl.innerHTML = '';
      return;
    }

    const filterDefs = [
      { id: 'all', name: 'الكل (' + allGroups.length + ')' },
      ...(favCount ? [{ id: 'fav', name: 'المفضلة (' + favCount + ')' }] : []),
      ...(multiCount ? [{ id: 'multi', name: 'نسخ متعددة (' + multiCount + ')' }] : []),
      ...(readingCount ? [{ id: 'reading', name: 'قيد القراءة (' + readingCount + ')' }] : []),
      { id: 'midad', name: 'تحميلات مداد' },
      { id: 'pdf', name: 'PDF' },
      { id: 'epub', name: 'EPUB' },
      { id: 'ebook', name: 'AZW3 / MOBI' },
    ];
    if (!filterDefs.some(f => f.id === state.libFilter)) state.libFilter = 'all';

    const pillsEl = $('libFilterPills');
    if (pillsEl) {
      pillsEl.innerHTML = filterDefs.map(f =>
        '<button type="button" class="chip ' + (state.libFilter === f.id ? 'on' : '') + '" data-lib-flt="' + esc(f.id) + '">' + esc(f.name) + '</button>'
      ).join('');
      pillsEl.querySelectorAll('[data-lib-flt]').forEach(btn => {
        btn.onclick = () => {
          state.libFilter = btn.dataset.libFlt;
          renderDownloads();
        };
      });
    }

    function saveLibFolders() {
      saveJson('wq_lib_folders', state.libFolders || []);
    }

    function assignBookKeysToFolder(folderId, keys, exclusive) {
      if (!folderId || !Array.isArray(keys)) return;
      const keySet = new Set(keys.filter(Boolean));
      const next = (state.libFolders || []).map(f => {
        const cur = Array.isArray(f.bookKeys) ? f.bookKeys : [];
        if (f.id === folderId) {
          return Object.assign({}, f, { bookKeys: Array.from(new Set([...cur, ...keySet])) });
        }
        return exclusive
          ? Object.assign({}, f, { bookKeys: cur.filter(k => !keySet.has(k)) })
          : f;
      });
      state.libFolders = next;
      saveLibFolders();
    }

    function removeBookKeyFromFolder(folderId, bookKey) {
      state.libFolders = (state.libFolders || []).map(f =>
        f.id === folderId
          ? Object.assign({}, f, { bookKeys: (f.bookKeys || []).filter(k => k !== bookKey) })
          : f
      );
      saveLibFolders();
    }

    function deleteLibFolderOnly(folderId) {
      state.libFolders = (state.libFolders || []).filter(f => f.id !== folderId);
      if (state.libOpenFolderId === folderId) state.libOpenFolderId = '';
      saveLibFolders();
    }

    function bindCardTapAndLongPress(el, onTap, onLongPress) {
      if (!el) return;
      let timer = null;
      let startX = 0;
      let startY = 0;
      let firedLong = false;
      const clearT = () => { if (timer) { clearTimeout(timer); timer = null; } };
      el.addEventListener('pointerdown', (e) => {
        if (e.button === 2) return;
        firedLong = false;
        startX = e.clientX || 0;
        startY = e.clientY || 0;
        clearT();
        timer = setTimeout(() => {
          timer = null;
          firedLong = true;
          if (KTB.haptic) KTB.haptic('heavy');
          if (onLongPress) onLongPress(e);
        }, 460);
      });
      el.addEventListener('pointermove', (e) => {
        if (!timer) return;
        if (Math.abs((e.clientX || 0) - startX) > 10 || Math.abs((e.clientY || 0) - startY) > 10) clearT();
      });
      el.addEventListener('pointerup', clearT);
      el.addEventListener('pointercancel', clearT);
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        clearT();
        firedLong = true;
        if (onLongPress) onLongPress(e);
      });
      el.addEventListener('click', (e) => {
        if (firedLong) {
          firedLong = false;
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (e.target && e.target.closest('button, a, input, select')) return;
        if (onTap) onTap(e);
      });
    }

    function buildFolderMosaicHtml(containedBooks) {
      const books = (containedBooks || []).slice(0, 4);
      if (!books.length) {
        return '<div class="lib-folder-mosaic"><div class="lib-folder-empty-ic">' + SVG.folder + '<span>مجلد فارغ</span></div></div>';
      }
      return '<div class="lib-folder-mosaic">'
        + books.map(b => {
          const isAr = b.lang === 'ar' || /[\u0600-\u06FF]/.test(b.title);
          const [c1, c2] = coverColors(b.title, b.cat, isAr);
          return '<div class="lib-folder-mini" style="background:linear-gradient(155deg,' + c1 + ',' + c2 + ')">'
            + '<span>' + esc(String(b.title || '').slice(0, 14)) + '</span>'
            + (b.cover ? '<img src="' + esc(b.cover) + '" alt="" loading="lazy" decoding="async" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
            + '</div>';
        }).join('')
        + '</div>';
    }

    function renderFolderCardHtml(folder, containedBooks, compactMode) {
      const count = containedBooks.length;
      const mosaic = buildFolderMosaicHtml(containedBooks);
      if (compactMode) {
        return '<article class="lib-folder-card compact" data-lib-folder="' + esc(folder.id) + '" title="' + esc(folder.name + ' (' + count + ')') + '">'
          + '<div class="lib-compact-cover is-folder">' + mosaic + '</div>'
          + '<div class="lib-compact-title">' + esc(folder.name) + ' (' + count + ')</div>'
          + '</article>';
      }
      const previewTitles = containedBooks.slice(0, 3).map(b => b.title).join(' • ');
      return '<article class="lib-folder-card" data-lib-folder="' + esc(folder.id) + '">'
        + '<div class="lib-thumb">' + mosaic + '</div>'
        + '<div class="lib-body">'
        + '<div>'
        + '<div class="lib-top-row">'
        + '<div class="lib-title">' + esc(folder.name) + '</div>'
        + '<span class="lib-multi-badge">' + count + ' كتاب</span>'
        + '</div>'
        + '<div class="lib-meta-line" style="margin-top:4px">'
        + '<span class="source-origin-pill">مجلد مخصص</span>'
        + (previewTitles ? ('<span>' + esc(previewTitles) + '</span>') : '<span>مجلد فارغ</span>')
        + '</div></div>'
        + '<div class="lib-card-acts">'
        + '<button type="button" class="btn emerald sm" data-open-folder="' + esc(folder.id) + '">' + SVG.folder + '<span>فتح المجلد</span></button>'
        + '<button type="button" class="btn glass sm" data-edit-folder="' + esc(folder.id) + '">إدارة الكتب والاسم</button>'
        + '<button type="button" class="btn glass sm" data-ungroup-folder="' + esc(folder.id) + '">فك المجلد</button>'
        + '</div></div></article>';
    }

    function renderLibraryBookCardHtml(g, compactMode, extraFolderName) {
      const idxRaw = state.libSelectedVer[g.key];
      const selIdx = (typeof idxRaw === 'number' && idxRaw >= 0 && idxRaw < g.versions.length) ? idxRaw : 0;
      const activeVer = g.versions[selIdx];
      const isAr = g.lang === 'ar' || /[\u0600-\u06FF]/.test(g.title);
      const [c1, c2] = coverColors(g.title, g.cat, isAr);
      const liked = isLibraryGroupLiked(g);

      if (compactMode) {
        return '<article class="lib-card compact ' + (g.versions.length > 1 ? 'has-multi' : '') + '" data-lib-group="' + esc(g.key) + '">'
          + '<div class="lib-compact-cover">'
          + '<div class="lib-thumb-mono' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + '">' + coverInnerHtml({ title: g.title, author: g.author || '', cat: g.cat || '', lang: isAr ? 'ar' : 'en' }) + '</div>'
          + (g.cover ? '<img src="' + esc(g.cover) + '" alt="" loading="lazy" decoding="async" style="opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
          + (liked ? '<span class="lib-compact-fav" title="في المفضلة">' + SVG.heartFill + '</span>' : '')
          + '</div>'
          + '<div class="lib-compact-title">' + esc(g.title) + '</div>'
          + '</article>';
      }

      const thumbHtml =
        '<div class="lib-thumb">'
        + '<div class="lib-thumb-mono' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + '">' + coverInnerHtml({ title: g.title, author: g.author || '', cat: g.cat || '', lang: isAr ? 'ar' : 'en' }) + '</div>'
        + (g.cover ? '<img src="' + esc(g.cover) + '" alt="" loading="lazy" decoding="async" style="opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
        + '</div>';

      let editionsHtml = '';
      if (g.versions.length > 1) {
        editionsHtml = '<div class="lib-editions">'
          + g.versions.map((v, i) => {
            const sz = formatBytes(v.sizeBytes);
            const parts = [];
            if (v.sourceName) parts.push(v.sourceName);
            if (sz) parts.push(sz);
            return '<button type="button" class="lib-ed-btn ' + (i === selIdx ? 'on' : '') + '" data-pick-key="' + esc(g.key) + '" data-pick-idx="' + i + '">'
              + (v.hasReadProgress ? '<span class="lib-prog-pill" style="font-size:10px;padding:1px 6px">مقروء</span>' : '')
              + '<span class="lib-ed-fmt">' + esc(v.format) + '</span>'
              + (parts.length ? '<span>' + esc(parts.join(' • ')) + '</span>' : '')
              + '</button>';
          }).join('')
          + '</div>';
      }

      const szActive = formatBytes(activeVer.sizeBytes);
      const cleanProgLbl = String(activeVer.progressLabel || '').replace(/\s*•\s*فُتح مؤخراً\s*/g, '').trim();
      const metaBits = [
        activeVer.format.toUpperCase(),
        szActive || '',
        extraFolderName ? ('مجلد: ' + extraFolderName) : '',
        cleanProgLbl || '',
      ].filter(Boolean).join(' · ');

      const pctM = String(activeVer.progressLabel || '').match(/(\d{1,3})\s*%/);
      const pctNum = pctM ? Math.max(2, Math.min(100, parseInt(pctM[1], 10))) : 0;
      const readBarHtml = pctNum > 0
        ? '<div class="lib-read-track"><div class="lib-read-fill" style="width:' + pctNum + '%"></div></div>'
        : '';
      const readCtaLabel = pctNum >= 98 ? 'اقرأ تاني' : 'اقرأ الآن';

      return '<article class="lib-card ' + (g.versions.length > 1 ? 'has-multi' : '') + '" data-lib-group="' + esc(g.key) + '">'
        + thumbHtml
        + '<div class="lib-body">'
        + '<div class="lib-title">' + esc(g.title) + (g.versions.length > 1 ? ' <span class="lib-multi-badge">' + g.versions.length + ' نسخ</span>' : '') + '</div>'
        + (g.author ? '<div class="lib-author-sub">' + esc(g.author) + '</div>' : '')
        + '<div class="lib-meta-line">' + esc(metaBits) + '</div>'
        + readBarHtml
        + editionsHtml
        + '</div>'
        + '<div class="lib-row-trail">'
        + '<button type="button" class="btn emerald sm lib-read-cta" data-read-uri="' + esc(activeVer.uri) + '" data-read-name="' + esc(activeVer.fileName) + '" data-read-title="' + esc(g.title) + '">' + esc(readCtaLabel) + '</button>'
        + '<button type="button" class="icon-btn sm lib-row-more-btn" data-lib-opts="' + esc(g.key) + '" title="خيارات الكتاب" aria-label="خيارات الكتاب">⋯</button>'
        + '</div>'
        + '</article>';
    }

    function openLibFolderModal(editFolderId, preselectBookKeys) {
      const modal = $('libFolderModal');
      if (!modal) return;
      const existing = editFolderId ? (state.libFolders || []).find(f => f.id === editFolderId) : null;
      const allGroups = buildGroupedLibrary();
      const selected = new Set(existing ? (existing.bookKeys || []) : (preselectBookKeys || []));

      $('libFolderModalTitle').textContent = existing ? ('تعديل مجلد: ' + existing.name) : 'إنشاء مجلد جديد وتجميع الكتب';
      const nameInput = $('libFolderNameInput');
      const filterInput = $('libFolderBookFilter');
      nameInput.value = existing ? existing.name : '';
      filterInput.value = '';

      const renderPickList = () => {
        const q = (filterInput.value || '').trim().toLowerCase();
        const filtered = allGroups.filter(g => !q || (g.title + ' ' + (g.author || '')).toLowerCase().includes(q));
        $('libFolderPickCount').textContent = 'تم اختيار ' + selected.size + ' كتاب لهذا المجلد';
        const listEl = $('libFolderBookList');
        if (!filtered.length) {
          listEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px">لا توجد كتب مطابقة</div>';
          return;
        }
        listEl.innerHTML = filtered.map(g => {
          const on = selected.has(g.key);
          const activeV = g.versions[0];
          const sub = [activeV ? String(activeV.format || '').toUpperCase() : '', g.versions.length > 1 ? (g.versions.length + ' نسخ') : ''].filter(Boolean).join(' • ');
          return '<button type="button" class="lib-fld-pick-row ' + (on ? 'selected' : '') + '" data-fpick="' + esc(g.key) + '">'
            + '<span class="lib-fld-chk">' + (on ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : '') + '</span>'
            + '<div style="flex:1;min-width:0">'
            + '<div style="font-size:13.5px;font-weight:700;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(g.title) + '</div>'
            + (sub ? '<div style="font-size:11.5px;color:var(--muted)">' + esc(sub) + '</div>' : '')
            + '</div></button>';
        }).join('');
        listEl.querySelectorAll('[data-fpick]').forEach(row => {
          row.onclick = () => {
            const k = row.dataset.fpick;
            if (selected.has(k)) selected.delete(k);
            else selected.add(k);
            renderPickList();
          };
        });
      };

      let _pickFilterTimer = null;
      filterInput.oninput = () => {
        clearTimeout(_pickFilterTimer);
        _pickFilterTimer = setTimeout(renderPickList, 140);
      };
      renderPickList();
      modal.classList.remove('hidden');
      setTimeout(() => nameInput.focus(), 60);

      $('libFolderSave').onclick = () => {
        const name = (nameInput.value || '').trim();
        if (!name) {
          KTB.toast('اكتب اسماً للمجلد أولاً');
          nameInput.focus();
          return;
        }
        const chosenKeys = Array.from(selected);
        if (existing) {
          existing.name = name;
          existing.bookKeys = [];
          assignBookKeysToFolder(existing.id, chosenKeys, true);
          KTB.toast('تم تحديث مجلد «' + name + '» (' + chosenKeys.length + ' كتاب)');
        } else {
          const newId = window.MidadUtils ? window.MidadUtils.secureId('fld') : ('fld_' + Date.now().toString(36));
          state.libFolders = [{ id: newId, name, bookKeys: [], createdAt: Date.now() }, ...(state.libFolders || [])];
          assignBookKeysToFolder(newId, chosenKeys, true);
          KTB.toast('تم إنشاء مجلد «' + name + '» (' + chosenKeys.length + ' كتاب)');
        }
        modal.classList.add('hidden');
        renderDownloads();
      };
    }

    function openLibraryFolderActionsModal(folder, containedBooks) {
      const modal = $('libBookActionsModal');
      if (!modal || !folder) return;
      $('libBookActHead').textContent = 'خيارات المجلد';
      $('libBookActBody').innerHTML =
        '<div style="margin-bottom:14px">'
        + '<strong style="font-size:16px;display:block;margin-bottom:4px">' + esc(folder.name) + '</strong>'
        + '<small style="color:var(--muted)">يحتوي على ' + (containedBooks ? containedBooks.length : 0) + ' كتاب</small>'
        + '</div>'
        + '<div class="choice-stack">'
        + '<button type="button" id="actOpenFldBtn" class="choice-opt-btn"><div><strong>فتح المجلد</strong><small>عرض الكتب المجمّعة داخل «' + esc(folder.name) + '»</small></div></button>'
        + '<button type="button" id="actEditFldBtn" class="choice-opt-btn"><div><strong>تعديل الاسم وإضافة أو إزالة كتب</strong><small>تسمية المجلد واختيار الكتب بداخله</small></div></button>'
        + '<button type="button" id="actUngroupFldBtn" class="choice-opt-btn danger"><div><strong>فك المجلد وإخراج الكتب</strong><small>تعود جميع الكتب إلى مكتبتك الرئيسية دون حذف أي ملف</small></div></button>'
        + '</div>';
      modal.classList.remove('hidden');
      $('actOpenFldBtn').onclick = () => { modal.classList.add('hidden'); state.libOpenFolderId = folder.id; renderDownloads(); };
      $('actEditFldBtn').onclick = () => { modal.classList.add('hidden'); openLibFolderModal(folder.id); };
      $('actUngroupFldBtn').onclick = () => {
        modal.classList.add('hidden');
        deleteLibFolderOnly(folder.id);
        renderDownloads();
        KTB.toast('تم فك المجلد وعادت الكتب للرئيسية');
      };
    }

    function openLibraryBookOptions(g) {
      const modal = $('libBookActionsModal');
      if (!modal || !g || !g.versions || !g.versions.length) return;
      const idxRaw = state.libSelectedVer[g.key];
      const selIdx = (typeof idxRaw === 'number' && idxRaw >= 0 && idxRaw < g.versions.length) ? idxRaw : 0;
      const activeVer = g.versions[selIdx];
      const isAr = g.lang === 'ar' || /[\u0600-\u06FF]/.test(g.title);
      const [c1, c2] = coverColors(g.title, g.cat, isAr);
      const currentFolder = (state.libFolders || []).find(f => Array.isArray(f.bookKeys) && f.bookKeys.includes(g.key));
      const sz = formatBytes(activeVer.sizeBytes);
      const liked = isLibraryGroupLiked(g);

      $('libBookActHead').textContent = g.title;
      $('libBookActBody').innerHTML =
        '<div class="lib-act-hero">'
        + '<div class="lib-thumb" style="width:62px;height:84px;min-height:84px">'
        + '<div class="lib-thumb-mono" style="--c1:' + c1 + ';--c2:' + c2 + '"><span>' + esc(g.title.slice(0, 24)) + '</span></div>'
        + (g.cover ? '<img src="' + esc(g.cover) + '" alt="" style="opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="this.remove()">' : '')
        + '</div>'
        + '<div style="flex:1;min-width:0">'
        + '<strong style="display:block;font-size:15px;margin-bottom:3px">' + esc(g.title) + '</strong>'
        + (g.author ? '<div style="font-size:12px;color:var(--muted);margin-bottom:5px">' + esc(g.author) + '</div>' : '')
        + '<div class="lib-meta-line">'
        + '<span class="source-origin-pill">من: ' + esc(activeVer.sourceName || activeVer.folder || 'مداد') + '</span>'
        + '<span>' + esc(activeVer.format.toUpperCase()) + '</span>'
        + (sz ? '<span>' + esc(sz) + '</span>' : '')
        + '</div>'
        + (activeVer.progressLabel ? '<div style="margin-top:5px"><span class="read-prio-pill">' + esc(activeVer.progressLabel) + '</span></div>' : '')
        + '</div></div>'

        + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
        + '<button type="button" id="actReadBookNow" class="btn emerald" style="flex:1">' + SVG.bookOpen + '<span>اقرأ الآن</span></button>'
        + '<button type="button" id="actFavBookBtn" class="btn ' + (liked ? 'like' : 'glass') + '" aria-pressed="' + (liked ? 'true' : 'false') + '">' + (liked ? SVG.heartFill : SVG.heart) + '<span>' + (liked ? 'في المفضلة' : 'إضافة للمفضلة') + '</span></button>'
        + (!activeVer.isCloudOnly ? '<button type="button" id="actExtReadBook" class="btn glass">قارئ خارجي</button>' : '')
        + '</div>'

        + (g.versions.length > 1
          ? ('<div class="lib-act-section">'
            + '<div class="lib-act-sec-title">باقي النسخ المتوفرة (' + g.versions.length + ')</div>'
            + '<div class="lib-act-copies">'
            + g.versions.map((v, i) => {
              const vsz = formatBytes(v.sizeBytes);
              return '<button type="button" class="lib-act-copy-btn" data-act-copy="' + i + '">'
                + '<span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
                + '<strong class="lib-ed-fmt">' + esc(v.format) + '</strong>'
                + '<span>' + esc(v.sourceName || v.folder || 'مداد') + '</span>'
                + (vsz ? ('<small style="color:var(--muted)">• ' + esc(vsz) + '</small>') : '')
                + (v.hasReadProgress ? '<span class="lib-prog-pill" style="font-size:10px">مقروء</span>' : '')
                + '</span>'
                + '<span style="font-size:12px;color:var(--accent-hi);font-weight:700">' + (i === selIdx ? 'محددة • قراءة' : 'قراءة') + '</span>'
                + '</button>';
            }).join('')
            + '</div>'
            + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'
            + '<button type="button" id="actOpenPickModal" class="btn glass sm">عرض كل النسخ</button>'
            + '<button type="button" id="actDedupBookBtn" class="btn glass sm">حذف المكرر (' + (g.versions.length - 1) + ')</button>'
            + '</div></div>')
          : '')

        + '<div class="lib-act-section">'
        + '<div class="lib-act-sec-title">تجميع في مجلد' + (currentFolder ? (' (حالياً في: ' + esc(currentFolder.name) + ')') : '') + '</div>'
        + '<div class="lib-act-folder-chips">'
        + (currentFolder ? '<button type="button" id="actRemoveFromFld" class="btn glass sm">إخراج من المجلد للرئيسية</button>' : '')
        + (state.libFolders || []).filter(f => !currentFolder || f.id !== currentFolder.id).map(f =>
            '<button type="button" class="btn glass sm" data-act-movefld="' + esc(f.id) + '">' + SVG.folder + '<span>نقل إلى: ' + esc(f.name) + '</span></button>'
          ).join('')
        + '<button type="button" id="actNewFldForBook" class="btn emerald sm">' + SVG.folder + '<span>إنشاء مجلد جديد لهذا الكتاب...</span></button>'
        + '</div></div>'

        + '<div class="lib-act-section" style="padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">'
        + '<button type="button" id="actRenameBookBtn" class="btn glass sm">تعديل اسم الكتاب</button>'
        + '<button type="button" id="actDelBookBtn" class="btn danger sm">حذف الكتاب...</button>'
        + '</div>';

      modal.classList.remove('hidden');

      $('actReadBookNow').onclick = () => {
        modal.classList.add('hidden');
        openBookCopyInReader(activeVer.uri, activeVer.fileName, g.title);
      };
      if ($('actFavBookBtn')) {
        $('actFavBookBtn').onclick = () => {
          const bk = resolveLibraryGroupBook(g);
          if (!bk) return;
          toggleLike(bk);
          const nowFav = isLibraryGroupLiked(g);
          const fb = $('actFavBookBtn');
          if (fb) {
            fb.className = 'btn ' + (nowFav ? 'like' : 'glass');
            fb.setAttribute('aria-pressed', nowFav ? 'true' : 'false');
            fb.innerHTML = (nowFav ? SVG.heartFill : SVG.heart) + '<span>' + (nowFav ? 'في المفضلة' : 'إضافة للمفضلة') + '</span>';
          }
          renderDownloads();
        };
      }
      if ($('actRenameBookBtn')) {
        $('actRenameBookBtn').onclick = () => {
          modal.classList.add('hidden');
          openRenameBookModal(g);
        };
      }
      if ($('actExtReadBook')) {
        $('actExtReadBook').onclick = () => {
          modal.classList.add('hidden');
          KTB.openExternalReader(activeVer.uri, activeVer.fileName);
        };
      }
      modal.querySelectorAll('[data-act-copy]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.actCopy || 0);
          state.libSelectedVer[g.key] = i;
          const ver = g.versions[i] || activeVer;
          modal.classList.add('hidden');
          openBookCopyInReader(ver.uri, ver.fileName, g.title);
        };
      });
      if ($('actOpenPickModal')) {
        $('actOpenPickModal').onclick = () => {
          modal.classList.add('hidden');
          openPickCopyModal(g, g.versions);
        };
      }
      if ($('actDedupBookBtn')) {
        $('actDedupBookBtn').onclick = () => {
          modal.classList.add('hidden');
          deleteDuplicateCopiesForGroup(g.versions, g.title);
        };
      }
      if ($('actRemoveFromFld') && currentFolder) {
        $('actRemoveFromFld').onclick = () => {
          modal.classList.add('hidden');
          removeBookKeyFromFolder(currentFolder.id, g.key);
          renderDownloads();
          KTB.toast('تم إخراج الكتاب من مجلد «' + currentFolder.name + '»');
        };
      }
      modal.querySelectorAll('[data-act-movefld]').forEach(btn => {
        btn.onclick = () => {
          const fid = btn.dataset.actMovefld;
          const fld = (state.libFolders || []).find(f => f.id === fid);
          assignBookKeysToFolder(fid, [g.key], true);
          modal.classList.add('hidden');
          renderDownloads();
          if (fld) KTB.toast('تم نقل «' + g.title + '» إلى مجلد «' + fld.name + '»');
        };
      });
      $('actNewFldForBook').onclick = () => {
        modal.classList.add('hidden');
        openLibFolderModal(null, [g.key]);
      };
      $('actDelBookBtn').onclick = () => {
        modal.classList.add('hidden');
        openBookDeleteModal(activeVer, g.title);
      };
    }

    function syncLibToolbarUi() {
      const viewSeg = $('libViewSeg');
      if (viewSeg) {
        viewSeg.querySelectorAll('[data-lview]').forEach(b => {
          b.classList.toggle('on', b.dataset.lview === state.libViewMode);
        });
      }
      if ($('libSortSelect')) $('libSortSelect').value = state.libSort || 'smart';
    }

    const q = (state.libQuery || '').trim().toLowerCase();
    const matchesLibFilterAndQuery = (g) => {
      if (state.libFilter === 'fav' && !isLibraryGroupLiked(g)) return false;
      if (state.libFilter === 'multi' && g.versions.length < 2) return false;
      if (state.libFilter === 'reading' && !g.hasProgress) return false;
      if (state.libFilter === 'midad' && !g.versions.some(v => v.sourceKind === 'midad')) return false;
      if (state.libFilter === 'pdf' && !g.versions.some(v => v.format === 'pdf')) return false;
      if (state.libFilter === 'epub' && !g.versions.some(v => v.format === 'epub')) return false;
      if (state.libFilter === 'ebook' && !g.versions.some(v => v.format === 'azw3' || v.format === 'mobi' || v.format === 'prc' || v.format === 'fb2')) return false;
      if (q) {
        const hay = (g.title + ' ' + g.author + ' ' + g.versions.map(v => v.fileName + ' ' + v.folder + ' ' + v.format).join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const compactMode = state.libViewMode === 'compact';
    gridEl.classList.toggle('compact', compactMode);
    syncLibToolbarUi();

    const groupByKey = new Map(allGroups.map(g => [g.key, g]));
    const bookToFolderMap = new Map();
    const validFolders = (state.libFolders || []).filter(f => f && f.id && f.name);
    for (const f of validFolders) {
      for (const k of (f.bookKeys || [])) {
        if (!bookToFolderMap.has(k)) bookToFolderMap.set(k, f);
      }
    }

    const openFolder = state.libOpenFolderId ? validFolders.find(f => f.id === state.libOpenFolderId) : null;
    if (state.libOpenFolderId && !openFolder) state.libOpenFolderId = '';

    const folderBar = $('libFolderBar');
    if (folderBar) {
      folderBar.classList.toggle('hidden', !openFolder);
      if (openFolder) {
        const containedAll = (openFolder.bookKeys || []).map(k => groupByKey.get(k)).filter(Boolean);
        $('libFolderCrumbName').textContent = openFolder.name;
        $('libFolderCrumbCount').textContent = containedAll.length + ' كتاب';
      }
    }

    const htmlParts = [];
    const folderBooksMap = new Map();
    const visibleGroups = [];

    if (openFolder) {
      const contained = (openFolder.bookKeys || []).map(k => groupByKey.get(k)).filter(Boolean).filter(matchesLibFilterAndQuery);
      for (const g of contained) {
        visibleGroups.push(g);
        htmlParts.push(renderLibraryBookCardHtml(g, compactMode, ''));
      }
    } else if (q) {
      for (const f of validFolders) {
        const containedAll = (f.bookKeys || []).map(k => groupByKey.get(k)).filter(Boolean);
        const nameMatch = String(f.name || '').toLowerCase().includes(q);
        const itemMatch = containedAll.some(matchesLibFilterAndQuery);
        if (nameMatch || itemMatch) {
          folderBooksMap.set(f.id, containedAll);
          htmlParts.push(renderFolderCardHtml(f, containedAll, compactMode));
        }
      }
      for (const g of allGroups) {
        if (!matchesLibFilterAndQuery(g)) continue;
        visibleGroups.push(g);
        const ownerFld = bookToFolderMap.get(g.key);
        htmlParts.push(renderLibraryBookCardHtml(g, compactMode, ownerFld ? ownerFld.name : ''));
      }
    } else {
      for (const f of validFolders) {
        const containedAll = (f.bookKeys || []).map(k => groupByKey.get(k)).filter(Boolean);
        const containedMatched = containedAll.filter(matchesLibFilterAndQuery);
        if (state.libFilter !== 'all' && !containedMatched.length) continue;
        folderBooksMap.set(f.id, containedAll);
        htmlParts.push(renderFolderCardHtml(f, state.libFilter === 'all' ? containedAll : containedMatched, compactMode));
      }
      for (const g of allGroups) {
        if (bookToFolderMap.has(g.key)) continue;
        if (!matchesLibFilterAndQuery(g)) continue;
        visibleGroups.push(g);
        htmlParts.push(renderLibraryBookCardHtml(g, compactMode, ''));
      }
    }

    if (!htmlParts.length) {
      gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--muted)">'
        + (openFolder ? 'هذا المجلد فارغ حالياً — اضغط «إدارة وتسمية المجلد» لإضافة كتب إليه' : 'لا توجد كتب مطابقة لهذا الفلتر أو البحث')
        + '</div>';
      return;
    }

    gridEl.innerHTML = htmlParts.join('');
    hydrateLibraryCovers(visibleGroups, gridEl);

    const visibleVerByUri = new Map();
    const visibleGroupByKey = new Map();
    for (const g of visibleGroups) {
      visibleGroupByKey.set(g.key, g);
      for (const v of g.versions) visibleVerByUri.set(v.uri, v);
    }

    gridEl.querySelectorAll('[data-lib-folder]').forEach(el => {
      const fid = el.dataset.libFolder;
      const fld = validFolders.find(f => f.id === fid);
      if (!fld) return;
      const contained = folderBooksMap.get(fid) || [];
      bindCardTapAndLongPress(
        el,
        () => { state.libOpenFolderId = fid; renderDownloads(); },
        () => openLibraryFolderActionsModal(fld, contained)
      );
    });

    gridEl.querySelectorAll('[data-lib-group]').forEach(el => {
      const g = visibleGroupByKey.get(el.dataset.libGroup);
      if (!g) return;
      const idxRaw = state.libSelectedVer[g.key];
      const selIdx = (typeof idxRaw === 'number' && idxRaw >= 0 && idxRaw < g.versions.length) ? idxRaw : 0;
      const activeVer = g.versions[selIdx];
      bindCardTapAndLongPress(
        el,
        () => {
          if (compactMode && activeVer) {
            openBookCopyInReader(activeVer.uri, activeVer.fileName, g.title);
          }
        },
        () => openLibraryBookOptions(g)
      );
    });

    gridEl.querySelectorAll('[data-open-folder]').forEach(btn => {
      btn.onclick = () => { state.libOpenFolderId = btn.dataset.openFolder; renderDownloads(); };
    });
    gridEl.querySelectorAll('[data-edit-folder]').forEach(btn => {
      btn.onclick = () => openLibFolderModal(btn.dataset.editFolder);
    });
    gridEl.querySelectorAll('[data-ungroup-folder]').forEach(btn => {
      btn.onclick = () => {
        deleteLibFolderOnly(btn.dataset.ungroupFolder);
        renderDownloads();
        KTB.toast('تم فك المجلد وإعادة الكتب للرئيسية');
      };
    });
    gridEl.querySelectorAll('[data-lib-fav]').forEach(btn => {
      btn.onclick = (e) => {
        if (e) e.stopPropagation();
        const g = visibleGroupByKey.get(btn.dataset.libFav);
        const bk = resolveLibraryGroupBook(g);
        if (!bk) return;
        toggleLike(bk);
        renderDownloads();
      };
    });
    gridEl.querySelectorAll('[data-folder-book]').forEach(btn => {
      btn.onclick = () => {
        const g = visibleGroupByKey.get(btn.dataset.folderBook);
        if (g) openLibraryBookOptions(g);
      };
    });
    gridEl.querySelectorAll('[data-pick-key]').forEach(btn => {
      btn.onclick = () => {
        state.libSelectedVer[btn.dataset.pickKey] = Number(btn.dataset.pickIdx || 0);
        renderDownloads();
      };
    });
    gridEl.querySelectorAll('[data-read-uri]').forEach(btn => {
      btn.onclick = () => openBookCopyInReader(btn.dataset.readUri, btn.dataset.readName, btn.dataset.readTitle);
    });
    gridEl.querySelectorAll('[data-lib-opts]').forEach(btn => {
      btn.onclick = (e) => {
        if (e) e.stopPropagation();
        const g = visibleGroupByKey.get(btn.dataset.libOpts);
        if (g) openLibraryBookOptions(g);
      };
    });
    gridEl.querySelectorAll('[data-ext-uri]').forEach(btn => {
      btn.onclick = () => KTB.openExternalReader(btn.dataset.extUri, btn.dataset.extName);
    });
    gridEl.querySelectorAll('[data-dedup-group]').forEach(btn => {
      btn.onclick = () => {
        const g = visibleGroupByKey.get(btn.dataset.dedupGroup);
        if (g) deleteDuplicateCopiesForGroup(g.versions, g.title);
      };
    });
    gridEl.querySelectorAll('[data-rename-group]').forEach(btn => {
      btn.onclick = (e) => {
        if (e) e.stopPropagation();
        const g = visibleGroupByKey.get(btn.dataset.renameGroup);
        if (g) openRenameBookModal(g);
      };
    });
    gridEl.querySelectorAll('[data-del-ver]').forEach(btn => {
      btn.onclick = () => {
        const ver = visibleVerByUri.get(btn.dataset.delVer);
        if (ver) openBookDeleteModal(ver, btn.dataset.delGroup || ver.title);
      };
    });
    window.__midadOpenLibFolderModal = openLibFolderModal;
    window.__midadOpenRenameBookModal = openRenameBookModal;
  }

  let _renameTargetGroup = null;
  function openRenameBookModal(g) {
    const modal = $('renameBookModal');
    const inp = $('renameBookInput');
    if (!modal || !inp || !g) return;
    _renameTargetGroup = g;
    inp.value = g.title || '';
    openModalSmooth(modal);
    setTimeout(() => { inp.focus(); inp.select(); }, 30);
  }
  function closeRenameBookModal() {
    closeModalSmooth('renameBookModal');
    _renameTargetGroup = null;
  }

  let _delTarget = null;
  function performDeleteSingle(ver, fromDevice) {
    if (!ver) return false;
    if (ver.isCloudOnly) {
      state.cloudLibrary = state.cloudLibrary.filter(c => String(c.uri) !== String(ver.uri));
      saveJson('wq_cloud_library', state.cloudLibrary);
    }
    if ((KTB.isAndroid() || KTB.hasWebLibrary) && KTB.deleteBook && !ver.isCloudOnly) {
      const ok = !!KTB.deleteBook({
        uri: ver.uri,
        downloadId: ver.downloadId || '',
        fileName: ver.fileName || '',
        sizeBytes: Number(ver.sizeBytes || 0),
        fromDevice: !!fromDevice,
      });
      if (!ok) return false;
    } else if (ver.isCloudOnly && KTB.removeDownload && ver.downloadId) {
      KTB.removeDownload(ver.downloadId);
    }
    const verUri = String(ver.uri || '').trim();
    const verCanon = extractCanonicalFileKey(verUri, ver.localPath);
    const verFnLow = String(ver.fileName || '').toLowerCase().trim();
    const verSz = Number(ver.sizeBytes || 0);
    const verTitleNorm = normBookText(ver.title || ver.fileName).replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
    const verFmt = String(ver.format || 'pdf').toLowerCase();
    const isSamePhysicalCopy = (itemUri, itemPath, itemFn, itemSz, itemTitle, itemFmt) => {
      const iu = String(itemUri || '').trim();
      if (iu && verUri && iu === verUri) return true;
      const ic = extractCanonicalFileKey(iu, itemPath);
      if (verCanon && ic && ic === verCanon) return true;
      const ifn = String(itemFn || '').toLowerCase().trim();
      const isz = Number(itemSz || 0);
      if (verFnLow && verSz > 0 && ifn === verFnLow && isz === verSz) return true;
      if (fromDevice && verTitleNorm.length >= 2 && verSz > 10240 && isz === verSz
          && (!itemFmt || String(itemFmt).toLowerCase() === verFmt)
          && normBookText(itemTitle || itemFn).replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim() === verTitleNorm
          && (iu.startsWith('content://media/') !== verUri.startsWith('content://media/'))) {
        return true;
      }
      return false;
    };
    if (fromDevice) {
      state.downloads = state.downloads.filter(d => {
        const du = d && (d.localUri || d.uri);
        if (ver.downloadId && d && d.id === ver.downloadId) return false;
        return !isSamePhysicalCopy(du, d && d.localPath, d && d.fileName, d && (d.bytes || d.downloaded), d && d.title, d && d.format);
      });
      state.deviceBooks = state.deviceBooks.filter(d => !isSamePhysicalCopy(d && d.uri, '', d && d.fileName, d && d.size, d && d.title, d && d.format));
      state.localBooks = state.localBooks.filter(d => !isSamePhysicalCopy(d && d.uri, '', d && d.fileName, d && d.size, d && d.title, d && d.format));
    } else {
      state.downloads = state.downloads.filter(d => {
        const du = d && (d.localUri || d.uri);
        if (ver.downloadId && d && d.id === ver.downloadId) return false;
        return !isSamePhysicalCopy(du, d && d.localPath, d && d.fileName, d && (d.bytes || d.downloaded), d && d.title, d && d.format);
      });
      state.hiddenWebUris.add(verUri);
      if (verCanon) state.hiddenWebUris.add('path:' + verCanon);
      if (verFnLow && verSz > 0) state.hiddenWebUris.add('sig:' + verFnLow + '|' + verSz);
      saveJson('wq_hidden_web', Array.from(state.hiddenWebUris));
    }
    invalidateOwnedCache();
    return true;
  }

  function performDeleteBook(ver, fromDevice, silent) {
    if (!ver) return;
    const ok = performDeleteSingle(ver, fromDevice);
    if (!ok) return;
    renderDownloads();
    refreshOwnedCardBadges();
    if (!silent) KTB.toast(fromDevice ? 'تم حذف الكتاب نهائياً من الجهاز' : 'تمت إزالة الكتاب من البرنامج مع بقائه على الجهاز');
  }

  function deleteDuplicateCopiesForGroup(versions, bookTitle) {
    if (!Array.isArray(versions) || versions.length < 2) return 0;
    const sorted = versions.slice().sort(compareOwnedCopies);
    const keep = sorted[0];
    const dupes = sorted.slice(1);
    let removed = 0;
    for (const d of dupes) {
      if (performDeleteSingle(d, true)) removed++;
    }
    renderDownloads();
    refreshOwnedCardBadges();
    if (removed > 0) {
      KTB.toast('تم حذف ' + removed + ' نسخة مكررة والإبقاء على: ' + (keep.sourceName || keep.format) + (keep.hasReadProgress ? ' (المقروءة)' : ''));
    }
    return removed;
  }

  function deleteAllDuplicateCopiesInLibrary() {
    const groups = buildGroupedLibrary().filter(g => g.versions.length > 1);
    if (!groups.length) {
      KTB.toast('لا توجد نسخ مكررة في مكتبتك حالياً');
      return 0;
    }
    let totalRemoved = 0;
    for (const g of groups) {
      const sorted = g.versions.slice().sort(compareOwnedCopies);
      for (const d of sorted.slice(1)) {
        if (performDeleteSingle(d, true)) totalRemoved++;
      }
    }
    renderDownloads();
    refreshOwnedCardBadges();
    KTB.toast('تم تنظيف المكتبة: حذف ' + totalRemoved + ' نسخة مكررة والإبقاء على أفضل نسخة مقروءة');
    return totalRemoved;
  }

  const _inFlightDlLocks = new Map();
  let _lastBusyToastAt = 0;

  function getBookDlLockKey(book, link) {
    if (link && link.chapterSlug && book) {
      return 'ch:' + String(book.id || '') + ':' + String(link.chapterSlug);
    }
    const nt = book && book.title && typeof normBookText === 'function' ? normBookText(book.title) : '';
    return 'bk:' + (nt && nt.length >= 2 ? nt : String((book && book.id) || ''));
  }

  function findActiveDownloadJob(book) {
    if (!book) return null;
    const nt = typeof normBookText === 'function' ? normBookText(book.title || '') : '';
    const prep = state.prepJobs.get(book.id) || (nt.length >= 3
      ? Array.from(state.prepJobs.values()).find(pj => pj && normBookText(pj.title || '') === nt)
      : null);
    if (prep) return prep;
    if (!Array.isArray(state.downloads)) return null;
    const prefix = book.id + '_';
    return state.downloads.find(j =>
      j && (j.status === 'downloading' || j.status === 'queued')
      && (j.id === book.id
        || j.bookId === book.id
        || String(j.id || '').startsWith(prefix)
        || (nt.length >= 3 && normBookText(j.title || '') === nt))
    ) || null;
  }

  function isBookDownloadBusy(book, link) {
    if (!book) return false;
    const k = getBookDlLockKey(book, link);
    const lockTs = _inFlightDlLocks.get(k) || 0;
    if (lockTs && (Date.now() - lockTs) < 45000) return true;
    if (lockTs) _inFlightDlLocks.delete(k);
    if (!(link && link.chapterSlug) && findActiveDownloadJob(book)) return true;
    return false;
  }

  function acquireBookDlLock(book, link) {
    if (!book) return '';
    cancelBgWebSearch();
    const k = getBookDlLockKey(book, link);
    _inFlightDlLocks.set(k, Date.now());
    return k;
  }

  function releaseBookDlLock(book, link) {
    if (!book) return;
    _inFlightDlLocks.delete(getBookDlLockKey(book, link));
  }

  function toastAlreadyDownloading() {
    const now = Date.now();
    if (now - _lastBusyToastAt < 1800) return;
    _lastBusyToastAt = now;
    KTB.toast('جاري تحميل هذا الكتاب بالفعل — انتظر اكتمال النسخة الحالية');
  }

  function refreshActiveDownloadCardsOnly() {
    const activeMap = new Map();
    for (const [bid, pj] of state.prepJobs.entries()) activeMap.set(bid, pj);
    for (const j of (state.downloads || [])) {
      if (!j || (j.status !== 'downloading' && j.status !== 'queued')) continue;
      const bid = j.bookId || (j.id && j.id.includes('_') ? j.id.slice(0, j.id.lastIndexOf('_')) : j.id);
      if (bid && !activeMap.has(bid)) activeMap.set(bid, j);
    }
    if (!activeMap.size) return;
    document.querySelectorAll('.bcard[data-book-id]').forEach(card => {
      const job = activeMap.get(card.dataset.bookId);
      if (!job) return;
      const foot = card.querySelector('.bfoot');
      if (!foot || foot.children.length < 2) return;
      const last = foot.children[1];
      if (last.classList.contains('bfoot-owned')) return;
      const pct = getDisplayDownloadPct(job);
      if (!last.classList.contains('downloading')) {
        last.className = 'bcard-dl-btn downloading';
        last.removeAttribute('data-quick-read');
        last.setAttribute('data-quick-dl', card.dataset.bookId);
      }
      const sp = last.querySelector('span:not(.spin)');
      if (sp) {
        if (sp.textContent !== pct + '%') sp.textContent = pct + '%';
      } else {
        last.innerHTML = '<span class="spin sm"></span><span>' + pct + '%</span>';
      }
    });
  }

  function refreshOwnedCardBadges() {
    document.querySelectorAll('.bcard[data-book-id]').forEach(card => {
      const b = BOOK_MAP.get(card.dataset.bookId);
      const foot = card.querySelector('.bfoot');
      if (!b || !foot || foot.children.length < 2) return;
      const n = findDownloadedMatches(b).length;
      const last = foot.children[1];
      if (n > 1) {
        last.className = 'bfoot-owned';
        last.removeAttribute('data-quick-dl');
        last.setAttribute('data-quick-read', b.id);
        last.textContent = n + ' نسخ محملة';
      } else if (n === 1) {
        last.className = 'bfoot-owned';
        last.removeAttribute('data-quick-dl');
        last.setAttribute('data-quick-read', b.id);
        last.textContent = 'قراءة الآن';
      } else {
        const activeJob = findActiveDownloadJob(b);
        if (activeJob) {
          const pct = getDisplayDownloadPct(activeJob);
          last.className = 'bcard-dl-btn downloading';
          last.removeAttribute('data-quick-read');
          last.setAttribute('data-quick-dl', b.id);
          last.title = activeJob.phaseText || 'جاري التحميل المباشر';
          last.innerHTML = '<span class="spin sm"></span><span>' + pct + '%</span>';
        } else {
          last.className = 'bcard-dl-btn';
          last.removeAttribute('data-quick-read');
          last.setAttribute('data-quick-dl', b.id);
          last.title = 'تحميل مباشر بضغطة واحدة';
          last.innerHTML = SVG.download + '<span>تحميل</span>';
        }
      }
    });
  }

  function openBookDeleteModal(ver, groupTitle) {
    if (!$('bookDeleteModal')) return;
    _delTarget = ver;
    if ($('delBookTitle')) $('delBookTitle').textContent = groupTitle || ver.title || ver.fileName;
    const sz = formatBytes(ver.sizeBytes);
    const meta = [ver.sourceName ? ('من: ' + ver.sourceName) : '', ver.format ? ver.format.toUpperCase() : '', sz, ver.folder || ''].filter(Boolean).join(' • ');
    if ($('delBookMeta')) $('delBookMeta').textContent = meta + (ver.fileName ? (' — ' + ver.fileName) : '');
    $('bookDeleteModal').classList.remove('hidden');
  }

  function openPickCopyModal(book, initialMatches) {
    if (!$('pickCopyModal')) return;
    let matches = (initialMatches || findDownloadedMatches(book)).slice().sort(compareOwnedCopies);
    if ($('pickCopySub')) {
      $('pickCopySub').textContent = 'الكتاب «' + (book.title || '') + '» متوفر في ' + matches.length + ' نسخ محملة (النسخة المقروءة والأفضل مرتبة أولاً):';
    }
    const dedupBar = $('pickCopyDedupBar');
    const dedupInfo = $('pickCopyDedupInfo');
    const dedupBtn = $('btnPickCopyDedup');
    if (dedupBar) {
      dedupBar.classList.toggle('hidden', matches.length < 2);
      if (dedupInfo && matches.length >= 2) {
        dedupInfo.textContent = 'يوجد ' + (matches.length - 1) + ' نسخ زائدة — سيتم الإبقاء على «' + (matches[0].sourceName || matches[0].format) + '»';
      }
      if (dedupBtn) {
        dedupBtn.onclick = () => {
          deleteDuplicateCopiesForGroup(matches, book.title);
          const remaining = findDownloadedMatches(book);
          if (remaining.length <= 1) $('pickCopyModal').classList.add('hidden');
          else openPickCopyModal(book, remaining);
        };
      }
    }
    const listEl = $('pickCopyList');
    if (listEl) {
      listEl.innerHTML = matches.map((v, idx) => {
        const sz = formatBytes(v.sizeBytes);
        const metaBits = [
          v.hasReadProgress ? '<span class="read-prio-pill">' + esc(v.progressLabel || 'قيد القراءة • الأفضل') + '</span>' : (idx === 0 ? '<span class="read-prio-pill">الأفضل جودة</span>' : ''),
          '<span class="source-origin-pill">من: ' + esc(v.sourceName || v.folder || 'مداد') + '</span>',
          '<span class="lib-ed-fmt">' + esc((v.format || 'pdf').toUpperCase()) + '</span>',
          sz ? ('<span>' + esc(sz) + '</span>') : '',
          v.folder ? ('<span>' + esc(v.folder) + '</span>') : '',
        ].filter(Boolean).join('');
        return '<div class="copy-pick-row">'
          + '<div class="copy-pick-info">'
          + '<div class="copy-pick-name">' + esc(v.fileName || v.title) + '</div>'
          + '<div class="copy-pick-meta">' + metaBits + '</div>'
          + '</div>'
          + '<div class="copy-pick-acts">'
          + '<button type="button" class="btn emerald sm" data-pick-read="' + idx + '">' + SVG.bookOpen + '<span>اقرأ هنا</span></button>'
          + (!v.isCloudOnly ? '<button type="button" class="btn glass sm" data-pick-ext="' + idx + '">خارجي</button>' : '')
          + '<button type="button" class="btn glass sm pick-copy-del-btn" data-pick-del="' + idx + '" title="حذف هذه النسخة">حذف</button>'
          + '</div></div>';
      }).join('');
      listEl.querySelectorAll('[data-pick-read]').forEach(b => {
        b.onclick = () => {
          const v = matches[Number(b.dataset.pickRead)];
          if (v) {
            $('pickCopyModal').classList.add('hidden');
            openBookCopyInReader(v.uri, v.fileName, book.title, book);
          }
        };
      });
      listEl.querySelectorAll('[data-pick-ext]').forEach(b => {
        b.onclick = () => {
          const v = matches[Number(b.dataset.pickExt)];
          if (v) KTB.openExternalReader(v.uri, v.fileName);
        };
      });
      listEl.querySelectorAll('[data-pick-del]').forEach(b => {
        b.onclick = () => {
          const v = matches[Number(b.dataset.pickDel)];
          if (!v) return;
          performDeleteBook(v, true);
          const next = findDownloadedMatches(book);
          if (!next.length) $('pickCopyModal').classList.add('hidden');
          else openPickCopyModal(book, next);
        };
      });
    }
    $('pickCopyModal').classList.remove('hidden');
  }

  function openReadOrPickCopy(book) {
    const matches = findDownloadedMatches(book);
    if (!matches.length) return;
    if (matches.length === 1) {
      openBookCopyInReader(matches[0].uri, matches[0].fileName, book.title, book);
      return;
    }
    openPickCopyModal(book, matches);
  }

  function isDirectDownloadLink(l) {
    if (!l || !l.url) return false;
    if (l.kind === 'external' || l.kind === 'tg_direct' || l.kind === 'inapp_resolve'
      || l.kind === 'webview_dl' || l.kind === 'web_search_dl'
      || l.kind === 'scribd_reader' || l.kind === 'web_reader' || l.kind === 'comic_stream') {
      return false;
    }
    if (/^(?:tg:\/\/|https?:\/\/(?:t\.me|telegram\.me)\/)/i.test(String(l.url))) return false;
    return true;
  }

  function scoreDownloadLink(l, bk) {
    if (!l) return -9999;
    const src = String(l.source || '').toLowerCase();
    let sc = l.kind === 'external' ? 0
      : (l.kind === 'comic_stream' ? 980
        : (l.kind === 'webview_dl' ? (l.requiresAccount ? 190 : 250)
          : (l.kind === 'web_search_dl' ? (src.includes('نور') ? 275 : (l.requiresAccount ? 185 : 230)) : 1000)));
    const fmt = String(l.format || '').toLowerCase();
    const url = String(l.url || '').toLowerCase();
    const prefFmt = getPreferredFormat();
    const isComicBk = Boolean(bk && (bk.isComic || bk.cat === 'comics_manga'));
    if (isComicBk) {
      if (fmt === 'cbz') sc += 110;
      else if (fmt === 'cbr') sc += 104;
      else if (fmt === 'pdf') sc += 88;
      else if (fmt === 'epub') sc += 40;
    } else if (prefFmt === 'pdf') {
      if (fmt === 'pdf') sc += 95;
      else if (fmt === 'epub') sc += 45;
      else if (fmt === 'azw3') sc += 38;
      else if (fmt === 'mobi' || fmt === 'fb2') sc += 28;
      else if (fmt === 'cbz') sc += 20;
      else if (fmt === 'txt') sc += 12;
    } else {
      if (fmt === 'epub') sc += 95;
      else if (fmt === 'azw3') sc += 55;
      else if (fmt === 'pdf') sc += 45;
      else if (fmt === 'mobi' || fmt === 'fb2') sc += 30;
      else if (fmt === 'cbz') sc += 20;
      else if (fmt === 'txt') sc += 12;
    }
    if (src.includes('8 غرب') || src.includes('8ghrb') || url.includes('book-shadow.com') || url.includes('8ghrb.com')) sc += 600;
    else if (src.includes('mangadex') || src.includes('azoramoon') || src.includes('olympustaff') || src.includes('mangapill')) sc += 65;
    else if (src.includes('ysk comics') || src.includes('getcomics') || src.includes('azcomics') || src.includes('عرب كوميكس')) sc += 52;
    else if (src.includes('webtoon') || src.includes('tapas') || src.includes('comicverse') || src.includes('comicsgate') || src.includes('globalcomix')) sc += 46;
    else if (src.includes('هنداوي') || url.includes('hindawi.org')) sc += 52;
    else if (src.includes('تيليجرام') || src.includes('telegram')) sc += 49;
    else if (src.includes('الألوكة') || url.includes('alukah.net')) sc += 50;
    else if (src.includes('ويكي مصدر') || url.includes('wikisource.org/api/rest_v1/page/pdf')) sc += 46;
    else if (src.includes('المكتبة العامة') || url.includes('maktaba-amma.com')) sc += 41;
    else if (src.includes('pdf room') || url.includes('openpdfs.org') || src.includes('sci-hub')) sc += 45;
    else if (url.includes('standardebooks.org') || url.includes('gutenberg.org') || url.includes('gutendex.com') || url.includes('openstax.org') || url.includes('doabooks.org') || url.includes('oapen.org') || url.includes('arxiv.org/pdf/')) sc += 46;
    else if (src.includes('فولة') || url.includes('foulabook.com')) sc += 44;
    else if (src.includes('نور') || url.includes('noor-book.com')) sc += 40;
    else if (src.includes('كتبي') || url.includes('kotobati.com')) sc += 39;
    else if (src.includes('مجلة العرب') || url.includes('alarabimag.com')) sc += 38;
    else if (url.includes('drive.usercontent.google.com') || url.includes('dropbox.com')) sc += 36;
    else if (url.includes('archive.org/download/')) sc += 36;
    else if (src.includes('الوقفية')) sc += 34;
    else if (src.includes('ebook-hunter') || src.includes('downmagaz') || src.includes('free magazines') || src.includes('pdfmagazines')) sc += 28;
    else if (src.includes('scribd') && sc >= 1000) sc += 28;
    else if (url.includes('mediafire.com') || src.includes('ketabpedia')) sc += 26;
    else if (src.includes('anna') || src.includes('أرشيف آنا') || src.includes('welib') || src.includes('z-library') || src.includes('forcoder') || src.includes('oceanofpdf')) sc += 24;
    else if (src.includes('libgen') || url.includes('get.php')) sc += 24;
    if (l.kind === 'mediafire_page') sc -= 4;
    sc += scoreEditionQuality(l.label, url, l.source);
    return sc;
  }

  function is8GharbDownloadLink(l) {
    if (!l) return false;
    const tag = (String(l.source || '') + ' ' + String(l.url || '')).toLowerCase();
    return tag.includes('8 غرب') || tag.includes('8ghrb') || tag.includes('book-shadow.com');
  }

  function isScribdDownloadLink(l) {
    if (!l) return false;
    if (l.kind === 'scribd_reader' || l.engId === 'scribd') return true;
    const tag = (String(l.source || '') + ' ' + String(l.url || '')).toLowerCase();
    return tag.includes('scribd');
  }

  function orderDownloadLinks(links, bk) {
    const arr = Array.isArray(links) ? links.filter(Boolean) : [];
    if (!arr.length) return [];
    const scribdLinks = [];
    const nonScribd = [];
    for (const l of arr) {
      if (isScribdDownloadLink(l)) scribdLinks.push(l);
      else nonScribd.push(l);
    }
    const cmp = (a, b) => {
      const a8 = is8GharbDownloadLink(a) ? 1 : 0;
      const b8 = is8GharbDownloadLink(b) ? 1 : 0;
      if (a8 !== b8) return b8 - a8;
      return scoreDownloadLink(b, bk) - scoreDownloadLink(a, bk);
    };
    nonScribd.sort(cmp);
    scribdLinks.sort((a, b) => scoreDownloadLink(b, bk) - scoreDownloadLink(a, bk));
    if (!scribdLinks.length) return nonScribd;
    const beforeScribd = nonScribd.slice(0, 4);
    const afterScribd = nonScribd.slice(4);
    return [...beforeScribd, ...scribdLinks, ...afterScribd];
  }

  function refreshModalActBar(book) {
    if (!state.currentModalBook || !book || state.currentModalBook.id !== book.id) return;
    if ($('bookModal').classList.contains('hidden')) return;
    const matches = findDownloadedMatches(book);
    const primaryWrap = document.querySelector('#bookModal .gr-split-pill.primary')
      || document.querySelector('#bookModal .detail-act-bar');
    if (!primaryWrap) return;
    const isSplitPill = primaryWrap.classList.contains('gr-split-pill');
    if (!matches.length) {
      const qBtn = $('detailQuickDlBtn');
      const activeJob = findActiveDownloadJob(book);
      if (qBtn && activeJob) {
        const pct = Math.min(99, Math.max(1, getDisplayDownloadPct(activeJob)));
        qBtn.classList.add('has-prog');
        const lbl = (activeJob._isPrep ? 'تجهيز الكتاب ' : 'جاري التحميل ') + pct + '%';
        let fill = qBtn.querySelector('.btn-prog-bar');
        let txtSp = qBtn.querySelector('span:not(.btn-prog-bar):not(.spin)');
        if (!fill || !txtSp) {
          qBtn.innerHTML = '<span class="btn-prog-bar" style="width:' + pct + '%"></span><span class="spin sm"></span><span>' + esc(lbl) + '</span>';
        } else {
          fill.style.width = pct + '%';
          txtSp.textContent = lbl;
        }
      }
      return;
    }
    cancelDoneBarCleanup(book.id);
    state.prepJobs.delete(book.id);
    state.bookHadPrep.delete(book.id);
    state.activeRowKeyByBook.delete(book.id);
    const qBtn = $('detailQuickDlBtn');
    if (qBtn) qBtn.remove();
    let btn = $('detailReadNowBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'detailReadNowBtn';
      btn.className = isSplitPill ? 'gr-split-main' : 'btn emerald';
      primaryWrap.prepend(btn);
    }
    const bProg = typeof getBookReadingProgressInfo === 'function' ? getBookReadingProgressInfo(book, matches) : null;
    const lbl = (bProg && bProg.page > 0)
      ? ('قراءة الآن (ص ' + bProg.page + ')')
      : (matches.length > 1 ? ('قراءة الآن (' + matches.length + ' نسخ)') : 'قراءة الآن');
    btn.disabled = false;
    btn.classList.remove('has-prog');
    btn.innerHTML = SVG.bookOpen + '<span>' + esc(lbl) + '</span>';
    btn.onclick = () => openReadOrPickCopy(book);

    const listHost = $('detailLinksList');
    if (listHost) {
      listHost.querySelectorAll('.dl-row-progress-wrap').forEach(el => el.remove());
      listHost.querySelectorAll('[data-prog-key]').forEach(row => {
        const rSrc = row.dataset.rowSrc || '';
        const rUrl = row.dataset.rowUrl || '';
        const actBtn = row.querySelector('[data-dl-idx], [data-tgdl-idx], [data-wsdl-idx], [data-wv-idx]');
        if (!actBtn) return;
        const ownedSame = findOwnedCopyFromSameSource(book, rSrc, rUrl);
        if (ownedSame) {
          actBtn.disabled = false;
          actBtn.className = 'btn glass sm';
          actBtn.innerHTML = SVG.bookOpen + '<span>محمّل • قراءة الآن</span>';
          actBtn.onclick = (e) => {
            e.preventDefault();
            openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
          };
        }
      });
    }
  }

  function cleanupCloudAfterLocalDownload(title, localUri) {
    if (!title || !localUri || String(localUri).startsWith('scribd://') || String(localUri).startsWith('webreader://')) return;
    const nt = typeof normBookText === 'function' ? normBookText(title) : '';
    if (!nt) return;
    const before = state.cloudLibrary.length;
    state.cloudLibrary = state.cloudLibrary.filter(c => normBookText(c.title) !== nt);
    if (state.cloudLibrary.length !== before) {
      saveJson('wq_cloud_library', state.cloudLibrary);
    }
  }

  function saveCloudBookToLibrary(book, uri, docId) {
    if (!book) return '';
    const rawUriStr = String(uri || '');
    const isWebRdr = rawUriStr.startsWith('webreader://');
    const dId = isWebRdr ? '' : String(docId || (S.extractScribdDocId && S.extractScribdDocId(rawUriStr || book.url || (book.extra && book.extra.scribdId) || '')) || '').trim();
    const cloudUri = (rawUriStr.startsWith('scribd://') || isWebRdr)
      ? rawUriStr
      : (dId ? ('scribd://' + dId) : String(book.url || ''));
    if (!cloudUri) return '';
    const srcLabel = isWebRdr ? (book.source || 'قراءة أونلاين') : 'Scribd';
    const existingLocal = findDownloadedMatches(book).find(v => !v.isCloudOnly);
    if (!existingLocal) {
      const idx = state.cloudLibrary.findIndex(c => c.uri === cloudUri || (dId && c.docId === dId));
      const entry = {
        uri: cloudUri,
        docId: dId,
        downloadId: dId ? ('scribd_' + dId) : ('cloud_' + book.id),
        title: book.title || '',
        author: book.author || '',
        cover: safeBookCoverUrl(book) || book.cover || '',
        format: isWebRdr ? 'cbz' : 'pdf',
        source: srcLabel,
        url: book.url || (dId ? ('https://www.scribd.com/document/' + dId) : ''),
        addedAt: Date.now(),
      };
      if (idx >= 0) state.cloudLibrary[idx] = entry;
      else state.cloudLibrary.unshift(entry);
      saveJson('wq_cloud_library', state.cloudLibrary);
    }
    recordCopySource(cloudUri, book.title, srcLabel);
    recordReadingActivity(cloudUri, book.title, 'قيد القراءة • ' + srcLabel);
    renderDownloads();
    refreshOwnedCardBadges();
    refreshModalActBar(book);
    return cloudUri;
  }

  function updateScribdReaderDlPill(bookId) {
    const pill = $('scribdReaderDlPill');
    if (!pill || !state.activeScribdBook) return;
    if (bookId && state.activeScribdBook.id !== bookId) return;
    const nativeBtn = $('scribdReaderNativeBtn');
    const localHit = findDownloadedMatches(state.activeScribdBook).find(v => !v.isCloudOnly);
    if (localHit) {
      pill.textContent = 'متاح كاملاً أوفلاين في المكتبة';
      pill.className = 'sreader-dl-pill ready';
      if (nativeBtn && state.activeComicStream) {
        nativeBtn.classList.remove('hidden');
        nativeBtn.textContent = 'قراءة النسخة المحملة';
      }
      return;
    }
    const activeJob = findActiveDownloadJob(state.activeScribdBook);
    if (activeJob) {
      const pct = getDisplayDownloadPct(activeJob);
      pill.textContent = 'تم الحفظ في المكتبة • التحميل في الخلفية ' + pct + '%';
      pill.className = 'sreader-dl-pill downloading';
      return;
    }
    pill.textContent = state.activeComicStream ? 'قراءة فورية داخل مداد' : 'محفوظ في المكتبة للمتابعة لاحقاً';
    pill.className = 'sreader-dl-pill';
  }

  async function downloadScribdInBackground(book, scribdUrl, docId) {
    if (!book) return;
    if (findDownloadedMatches(book).some(v => !v.isCloudOnly)) {
      updateScribdReaderDlPill(book.id);
      return;
    }
    if (findActiveDownloadJob(book)) {
      updateScribdReaderDlPill(book.id);
      return;
    }
    recordCopySource(book.id, book.title, 'Scribd');
    try {
      const ex = book.extra || {};
      if (ex.isUnlocked && ex.downloadUrl) {
        triggerDownload(book, {
          url: ex.downloadUrl,
          format: 'pdf',
          source: 'Scribd',
          referer: scribdUrl || book.url || '',
        }, [], { quietToast: true });
        updateScribdReaderDlPill(book.id);
        return;
      }
      if (typeof S.findDirectMirrorsForBook === 'function') {
        const mirrors = await S.findDirectMirrorsForBook(book.title, book.author, book.lang).catch(() => []);
        if (Array.isArray(mirrors) && mirrors.length) {
          const directSorted = mirrors.filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
          if (directSorted.length) {
            const best = directSorted[0];
            triggerDownload(book, Object.assign({}, best, {
              source: best.source || 'Scribd',
            }), directSorted.slice(1, 3), { quietToast: true });
            updateScribdReaderDlPill(book.id);
            return;
          }
        }
      }
    } catch (_) {}
    updateScribdReaderDlPill(book.id);
  }

  function applyScribdZoom(pct) {
    const z = Math.max(70, Math.min(180, Number(pct) || 100));
    state.scribdZoom = z;
    const body = $('scribdReaderBody');
    const frame = $('scribdReaderFrame');
    if (body) body.style.setProperty('--sreader-zoom', String(z / 100));
    if (frame) frame.style.setProperty('--sreader-zoom', String(z / 100));
    const rst = $('sreaderZoomReset');
    if (rst) rst.textContent = z + '%';
  }

  async function openScribdInAppReader(book, linkOrUri) {
    if (!book) return;
    const rawStr = typeof linkOrUri === 'string' ? linkOrUri : '';
    let linkUrl = (typeof linkOrUri === 'object' && linkOrUri && linkOrUri.url) ? linkOrUri.url : (/^https?:/i.test(rawStr) ? rawStr : (book.url || ''));
    let docId = String(
      (typeof linkOrUri === 'object' && linkOrUri && linkOrUri.scribdId)
      || (S.extractScribdDocId && S.extractScribdDocId(rawStr || linkUrl || (book.extra && book.extra.scribdId) || ''))
      || ''
    ).trim();

    if (!docId && S && typeof S.searchScribd === 'function') {
      KTB.toast('جاري البحث عن نفس الكتاب في Scribd...');
      const cleanTitle = (S.cleanBookFileTags ? S.cleanBookFileTags(book.title || '') : (book.title || '')).trim();
      const engAlt = (book.extra && (book.extra.enTitle || book.extra.engTitle)) || (book.titleEn || '');
      const hits = await S.searchScribd(cleanTitle, book.author || '').catch(() => []);
      const strictHit = (hits || []).find(h => {
        const hid = String((h && (h.scribdId || (S.extractScribdDocId && S.extractScribdDocId(h.url || '')))) || '').trim();
        if (!hid) return false;
        if (typeof S.isStrictSameBook === 'function') {
          return S.isStrictSameBook(cleanTitle, h.title || '', book.author || '', h.author || '', engAlt);
        }
        return S.titleMatchesCandidate ? S.titleMatchesCandidate(cleanTitle, h.title || '', book.author || '') : true;
      });
      if (strictHit) {
        docId = String(strictHit.scribdId || (S.extractScribdDocId && S.extractScribdDocId(strictHit.url || '')) || '').trim();
        if (strictHit.url) linkUrl = strictHit.url;
      }
    }

    if (!docId) {
      if (S && typeof S.aggregateBookLinks === 'function') {
        KTB.toast('لم يُعثر على نسخة مطابقة في Scribd؛ جاري التحقق من المصادر المباشرة...');
        const resolved = await S.aggregateBookLinks(book).catch(() => []);
        const directMirror = (resolved || []).find(r => r && r.kind === 'direct' && r.url);
        if (directMirror) {
          triggerDownload(book, directMirror, resolved.filter(x => x && x.kind === 'direct'));
          return;
        }
      }
      KTB.toast('لم يُعثر على الكتاب المطلوب بدقة في Scribd');
      return;
    }

    saveCloudBookToLibrary(book, 'scribd://' + docId, docId);
    saveDlBookMeta(book, 'scribd://' + docId);
    state.activeScribdBook = book;
    state.activeScribdDocId = docId;

    if (KTB.isAndroid() && docId) {
      KTB.openInternalReader('scribd://' + docId, (book.title || 'Scribd') + '.pdf', book.title || '');
      downloadScribdInBackground(book, linkUrl, docId);
      return;
    }

    const modal = $('scribdReaderModal');
    const frame = $('scribdReaderFrame');
    const loading = $('scribdReaderLoading');
    const titleEl = $('scribdReaderTitle');
    if (docId && modal && frame) {
      state.activeComicStream = null;
      modal.classList.remove('is-comic-mode', 'hud-hidden');
      if ($('sreaderOptsPopover')) $('sreaderOptsPopover').classList.add('hidden');
      if ($('sreaderOptsBtn')) $('sreaderOptsBtn').setAttribute('aria-expanded', 'false');
      if ($('csMiniHudPill')) $('csMiniHudPill').classList.add('hidden');
      const frameClip = modal.querySelector('.sreader-frame-clip');
      if (frameClip) frameClip.classList.remove('hidden');
      if ($('comicStreamStage')) { $('comicStreamStage').innerHTML = ''; $('comicStreamStage').classList.add('hidden'); }
      if ($('sreaderComicFoot')) $('sreaderComicFoot').classList.add('hidden');
      if ($('sreaderChapSelect')) $('sreaderChapSelect').classList.add('hidden');
      if ($('sreaderSaveCbzBtn')) $('sreaderSaveCbzBtn').classList.add('hidden');
      if ($('scribdReaderNativeBtn')) { $('scribdReaderNativeBtn').classList.remove('hidden'); $('scribdReaderNativeBtn').textContent = 'القارئ الكامل'; }
      if (titleEl) titleEl.textContent = book.title || 'وضع القراءة';
      updateScribdReaderDlPill(book.id);
      applyScribdZoom(state.scribdZoom || 100);
      const bmBtn = $('sreaderBookmarkBtn');
      if (bmBtn) {
        const bm = typeof isBookmarked === 'function' && isBookmarked(book.id);
        bmBtn.classList.toggle('active', !!bm);
        bmBtn.setAttribute('aria-pressed', bm ? 'true' : 'false');
      }
      if (loading) loading.classList.remove('hidden');
      frame.onload = () => { if (loading) loading.classList.add('hidden'); };
      setTimeout(() => { if (loading) loading.classList.add('hidden'); }, 2200);
      frame.src = 'https://www.scribd.com/embeds/' + docId + '/content?view_mode=scroll';
      modal.classList.remove('hidden');
      KTB.toast('تم فتح الكتاب في وضع القراءة وحفظه في مكتبتك مع التحميل في الخلفية');
      downloadScribdInBackground(book, linkUrl, docId);
      return;
    }
    if (linkUrl && !/scribd\.com\/search/i.test(linkUrl)) {
      KTB.openUrl(linkUrl);
    }
  }

  let _comicStreamGen = 0;
  const _epPrefetchCache = new Map();

  function episodeCacheKey(ep) {
    if (!ep) return '';
    return String(ep.mangadexChapterId || ep.episodeViewerUrl || ep.readUrl || ep.url || ep.chapterSlug || '');
  }

  function applySreaderTheme(th) {
    const theme = th || 'dark';
    const body = $('scribdReaderBody');
    if (body) {
      body.classList.remove('theme-dark', 'theme-sepia', 'theme-sage', 'theme-light');
      body.classList.add('theme-' + theme);
    }
    document.querySelectorAll('[data-sreader-theme]').forEach(b => b.classList.toggle('active', (b.dataset.sreaderTheme || '') === theme));
  }

  function setReaderOptsOpen(open) {
    const pop = $('sreaderOptsPopover');
    const btn = $('sreaderOptsBtn');
    if (pop) pop.classList.toggle('hidden', !open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function setReaderHudHidden(hidden) {
    const modal = $('scribdReaderModal');
    if (!modal) return;
    if (hidden) setReaderOptsOpen(false);
    modal.classList.toggle('hud-hidden', !!hidden);
  }

  function shortChapLabel(ep, idx) {
    const raw = String((ep && ep.label) || ('الفصل ' + (idx + 1))).replace(/—\s*تحميل أوفلاين.*$/i, '').trim();
    const m = raw.match(/(?:الفصل|الحلقة|Chapter|Ep\.?)\s*#?(\d+(?:\.\d+)?)/i);
    if (m) return 'فصل ' + m[1];
    return raw.slice(0, 14) || ('فصل ' + (idx + 1));
  }

  function prefetchComicEpisode(ep, book) {
    const k = episodeCacheKey(ep);
    if (!ep || !k || !S || typeof S.extractComicEpisodeImages !== 'function') return Promise.resolve(null);
    const cached = _epPrefetchCache.get(k);
    if (cached && cached.res) return Promise.resolve(cached.res);
    if (cached && cached.promise) return cached.promise;
    const promise = S.extractComicEpisodeImages(ep, book).then((res) => {
      if (res && Array.isArray(res.images) && res.images.length) {
        if (!ep.imageUrls || !ep.imageUrls.length) ep.imageUrls = res.images;
        if (_epPrefetchCache.size >= 14) _epPrefetchCache.delete(_epPrefetchCache.keys().next().value);
        _epPrefetchCache.set(k, { res, ready: true, at: Date.now() });
        const ref = res.referer || ep.referer || (book && book.url) || '';
        res.images.slice(0, 3).forEach((rawImg) => {
          const im = new Image();
          im.referrerPolicy = 'no-referrer';
          im.src = (S && typeof S.proxyWebImageIfNeeded === 'function') ? S.proxyWebImageIfNeeded(rawImg, ref) : rawImg;
        });
        const tag = $('csNextPrefetchTag');
        if (tag && tag.dataset && tag.dataset.epKey === k) {
          tag.textContent = '⚡ الفصل جاهز للفتح الفوري (' + res.images.length + ' صفحة)';
        }
      } else {
        _epPrefetchCache.delete(k);
      }
      return res;
    }).catch(() => {
      _epPrefetchCache.delete(k);
      return null;
    });
    _epPrefetchCache.set(k, { promise, ready: false, at: Date.now() });
    return promise;
  }

  function isComicStreamTarget(book, linkOrUrl) {
    if (book && (book.isComic || book.cat === 'comics_manga')) return true;
    if (linkOrUrl && typeof linkOrUrl === 'object' && (linkOrUrl.kind === 'comic_stream' || linkOrUrl.kind === 'cbz_images')) return true;
    const rawU = (linkOrUrl && typeof linkOrUrl === 'object' ? linkOrUrl.url : String(linkOrUrl || '')) || '';
    return /ysk-comics\.com|comicsgate\.net|arabcomics\.net|arcomixverse\.blogspot\.com|azcomics|webtoons\.com|globalcomix\.com|tapas\.io|mangadex\.org|azoramoon\.com|olympustaff\.com|mangapill\.com/i.test(rawU);
  }

  async function openComicInAppReader(book, initialLink, allLinks) {
    if (!book) return;
    const streamGen = ++_comicStreamGen;
    const modal = $('scribdReaderModal');
    const stage = $('comicStreamStage');
    const loading = $('scribdReaderLoading');
    const titleEl = $('scribdReaderTitle');
    const frame = $('scribdReaderFrame');
    if (!modal || !stage) return;

    const initObj = (initialLink && typeof initialLink === 'object') ? initialLink : (initialLink ? { url: String(initialLink) } : null);
    const rawEntryUrl = (initObj && (initObj.episodeViewerUrl || initObj.readUrl || initObj.url)) || book.url || ('https://midad-comic/' + (book.id || 'item'));
    const csUri = 'comicstream://' + rawEntryUrl;
    const csKey = book.id ? ('cs_' + book.id) : (window.MidadUtils ? window.MidadUtils.secureId('cs') : ('cs_' + Date.now().toString(36)));
    saveCloudBookToLibrary(book, csUri, csKey);
    saveDlBookMeta(book, csUri);

    state.activeScribdBook = book;
    state.activeScribdDocId = '';
    modal.classList.add('is-comic-mode');
    setReaderHudHidden(false);
    setReaderOptsOpen(false);
    let savedReaderTheme = '';
    try { savedReaderTheme = localStorage.getItem('wq_sreader_theme') || ''; } catch (_) {}
    applySreaderTheme(savedReaderTheme || 'dark');

    const frameClip = modal.querySelector('.sreader-frame-clip');
    if (frameClip) frameClip.classList.add('hidden');
    if (frame) frame.src = 'about:blank';
    stage.innerHTML = '';
    stage.classList.remove('hidden');
    stage.classList.toggle('seamless', state.comicSeamless !== false);

    if (titleEl) titleEl.textContent = book.title || 'قارئ المانجا والكوميكس';
    applyScribdZoom(state.scribdZoom || 100);
    const bmBtn = $('sreaderBookmarkBtn');
    if (bmBtn) {
      const bm = typeof isBookmarked === 'function' && isBookmarked(book.id);
      bmBtn.classList.toggle('active', !!bm);
      bmBtn.setAttribute('aria-pressed', bm ? 'true' : 'false');
    }
    const nativeBtn = $('scribdReaderNativeBtn');
    const localHit = findDownloadedMatches(book).find(v => !v.isCloudOnly);
    if (nativeBtn) {
      nativeBtn.classList.toggle('hidden', !localHit);
      if (localHit) nativeBtn.textContent = 'قراءة النسخة المحملة';
    }
    if (loading) {
      const sp = loading.querySelector('span');
      if (sp) sp.textContent = 'جاري تجهيز صفحات الفصل من المصدر...';
      loading.classList.remove('hidden');
    }
    if ($('sreaderChapSelect')) $('sreaderChapSelect').classList.add('hidden');
    if ($('sreaderSaveCbzBtn')) $('sreaderSaveCbzBtn').classList.add('hidden');
    if ($('sreaderComicFoot')) $('sreaderComicFoot').classList.remove('hidden');
    if ($('csMiniHudPill')) $('csMiniHudPill').classList.remove('hidden');
    modal.classList.remove('hidden');

    let linksPool = Array.isArray(allLinks) && allLinks.length
      ? allLinks.slice()
      : (Array.isArray(state.currentModalLinks) && state.currentModalBook && state.currentModalBook.id === book.id ? state.currentModalLinks.slice() : []);

    if ((!linksPool.length || !linksPool.some(l => l && (l.kind === 'cbz_images' || l.kind === 'direct' || l.kind === 'comic_stream')))
        && S && typeof S.resolveBookDownloads === 'function') {
      const resolved = await S.resolveBookDownloads(book).catch(() => ({ links: [] }));
      if (_comicStreamGen !== streamGen || !$('scribdReaderModal') || $('scribdReaderModal').classList.contains('hidden')) return;
      if (resolved && Array.isArray(resolved.links) && resolved.links.length) {
        linksPool = resolved.links;
        if (state.currentModalBook && state.currentModalBook.id === book.id && !state.currentModalLinks.length) {
          state.currentModalLinks = linksPool;
        }
      }
      if (resolved && resolved.summary && !book.summary) book.summary = resolved.summary;
      if (resolved && resolved.cover && !book.cover) book.cover = resolved.cover;
    }

    const cbzEps = linksPool.filter(l => l && l.kind === 'cbz_images');
    const fallbackEp = initObj || linksPool.find(l => l && l.kind === 'comic_stream') || {
      label: book.title || 'القراءة الآن',
      url: book.url || rawEntryUrl,
      source: book.source || 'كوميكس',
      episodeResolver: book.resolverType || '',
    };
    const episodes = cbzEps.length ? cbzEps : [fallbackEp];
    let activeIdx = 0;
    if (initObj && episodes.length > 1) {
      const targetU = initObj.episodeViewerUrl || initObj.readUrl || initObj.url || '';
      const hitIdx = episodes.findIndex(ep => ep && ((ep.episodeViewerUrl && ep.episodeViewerUrl === targetU) || (ep.url && ep.url === targetU)));
      if (hitIdx >= 0) activeIdx = hitIdx;
    }

    const directPool = linksPool.filter(l => l && l.kind !== 'cbz_images' && l.kind !== 'comic_stream' && isDirectDownloadLink(l));
    const extPool = linksPool.filter(l => l && l.kind === 'external' && l.url);
    state.activeComicStream = { book, episodes, idx: activeIdx, directLinks: directPool, extLinks: extPool, loadChapter: null };
    updateScribdReaderDlPill(book.id);

    const chapSelect = $('sreaderChapSelect');
    const prevBtn = $('csPrevChap');
    const nextBtn = $('csNextChap');
    const seamlessBtn = $('csSeamlessBtn');
    const pageSlider = $('csPageSlider');
    const miniPill = $('csMiniHudPill');
    const subPill = $('scribdReaderDlPill');

    if (chapSelect) {
      if (episodes.length > 1) {
        chapSelect.innerHTML = episodes.map((ep, idx) =>
          '<option value="' + idx + '">' + esc(String(ep.label || ('الفصل ' + (idx + 1))).replace(/—\s*تحميل أوفلاين.*$/i, '').trim().slice(0, 44)) + '</option>'
        ).join('');
        chapSelect.classList.remove('hidden');
        chapSelect.onchange = () => loadComicStreamChapter(Number(chapSelect.value) || 0);
      } else {
        chapSelect.innerHTML = '';
        chapSelect.classList.add('hidden');
      }
    }
    if (seamlessBtn) {
      seamlessBtn.classList.toggle('active', state.comicSeamless !== false);
      seamlessBtn.onclick = () => {
        state.comicSeamless = !(state.comicSeamless !== false);
        try { localStorage.setItem('wq_comic_seamless', state.comicSeamless ? '1' : '0'); } catch (_) {}
        stage.classList.toggle('seamless', state.comicSeamless);
        seamlessBtn.classList.toggle('active', state.comicSeamless);
      };
    }
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (state.activeComicStream && state.activeComicStream.idx > 0) {
          loadComicStreamChapter(state.activeComicStream.idx - 1);
        }
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (state.activeComicStream && state.activeComicStream.idx < state.activeComicStream.episodes.length - 1) {
          loadComicStreamChapter(state.activeComicStream.idx + 1);
        }
      };
    }

    // Tap to toggle HUD cleanly (distinguishing scrolls/drags and button clicks)
    let _tapStart = null;
    stage.onpointerdown = (ev) => {
      _tapStart = { x: ev.clientX, y: ev.clientY, t: Date.now() };
    };
    stage.onclick = (ev) => {
      if (ev.target && ev.target.closest('button, a, select, input, .cs-next-ep-card, .cs-issue-showcase')) return;
      if (_tapStart) {
        const dx = Math.abs(ev.clientX - _tapStart.x);
        const dy = Math.abs(ev.clientY - _tapStart.y);
        if (dx > 12 || dy > 12 || (Date.now() - _tapStart.t) > 450) return;
      }
      setReaderHudHidden(!modal.classList.contains('hud-hidden'));
    };

    async function loadComicStreamChapter(idx) {
      const cs = state.activeComicStream;
      if (!cs) return;
      const safeIdx = Math.max(0, Math.min(cs.episodes.length - 1, idx));
      cs.idx = safeIdx;
      const epGen = ++_comicStreamGen;
      const ep = cs.episodes[safeIdx];
      const hasPrev = safeIdx > 0;
      const hasNext = safeIdx < cs.episodes.length - 1;
      const nextEp = hasNext ? cs.episodes[safeIdx + 1] : null;
      const prevEp = hasPrev ? cs.episodes[safeIdx - 1] : null;

      setReaderHudHidden(false);
      if (chapSelect && cs.episodes.length > 1) chapSelect.value = String(safeIdx);
      if (prevBtn) {
        prevBtn.disabled = !hasPrev;
        prevBtn.textContent = hasPrev ? ('← ' + shortChapLabel(prevEp, safeIdx - 1)) : '← السابق';
      }
      if (nextBtn) {
        nextBtn.disabled = !hasNext;
        nextBtn.textContent = hasNext ? (shortChapLabel(nextEp, safeIdx + 1) + ' →') : 'الأخير';
      }
      if (subPill) subPill.textContent = shortChapLabel(ep, safeIdx) + ' • جاري التحميل...';

      const kCur = episodeCacheKey(ep);
      const cachedCur = kCur ? _epPrefetchCache.get(kCur) : null;
      if (!(cachedCur && cachedCur.res) && loading) loading.classList.remove('hidden');

      stage.innerHTML = '';
      stage.scrollTop = 0;
      stage.onscroll = null;

      let epRes = (cachedCur && cachedCur.res) ? cachedCur.res : null;
      if (!epRes && cachedCur && cachedCur.promise) {
        epRes = await cachedCur.promise.catch(() => null);
      }
      if (!epRes && S && typeof S.extractComicEpisodeImages === 'function') {
        epRes = await S.extractComicEpisodeImages(ep, book).catch(() => null);
        if (epRes && Array.isArray(epRes.images) && epRes.images.length && kCur) {
          _epPrefetchCache.set(kCur, { res: epRes, ready: true, at: Date.now() });
        }
      }
      if (epGen !== _comicStreamGen || !state.activeComicStream) return;
      if (loading) loading.classList.add('hidden');

      const imgs = (epRes && Array.isArray(epRes.images)) ? epRes.images.filter(Boolean) : [];
      const ref = (epRes && epRes.referer) || ep.referer || book.url || '';
      const saveBtn = $('sreaderSaveCbzBtn');
      const pageStat = $('csPageStat');

      if (imgs.length) {
        if (ep.kind === 'cbz_images' && (!ep.imageUrls || !ep.imageUrls.length)) ep.imageUrls = imgs;
        if (subPill) {
          subPill.textContent = (cs.episodes.length > 1 ? (shortChapLabel(ep, safeIdx) + ' / ' + cs.episodes.length + ' • ') : '') + imgs.length + ' صفحة';
        }
        if (saveBtn) {
          saveBtn.classList.remove('hidden');
          saveBtn.innerHTML = '⬇ CBZ';
          saveBtn.onclick = () => triggerDownload(book, Object.assign({}, ep, {
            kind: 'cbz_images',
            format: 'cbz',
            imageUrls: imgs,
            referer: ref,
            dlTitle: ep.dlTitle || ((book.title || 'Comic') + (ep.label ? ' - ' + ep.label.replace(/—.*$/, '').trim() : '')),
          }), []);
        }
        if (pageStat) pageStat.textContent = '1 / ' + imgs.length;
        if (miniPill) miniPill.textContent = '1 / ' + imgs.length + (cs.episodes.length > 1 ? (' • ' + shortChapLabel(ep, safeIdx)) : '');
        if (pageSlider) {
          pageSlider.min = '1';
          pageSlider.max = String(imgs.length);
          pageSlider.value = '1';
          pageSlider.disabled = imgs.length <= 1;
        }

        const wrap = document.createElement('div');
        wrap.className = 'cs-panels-wrap';
        const panelEls = [];
        imgs.forEach((rawImg, pIdx) => {
          const im = document.createElement('img');
          im.className = 'cs-panel';
          im.alt = 'Page ' + (pIdx + 1);
          im.decoding = 'async';
          im.loading = pIdx < 4 ? 'eager' : 'lazy';
          im.referrerPolicy = 'no-referrer';
          im.src = (S && typeof S.proxyWebImageIfNeeded === 'function') ? S.proxyWebImageIfNeeded(rawImg, ref) : rawImg;
          im.onerror = function () {
            if (!this._retriedDirect && this.src !== rawImg) {
              this._retriedDirect = true;
              this.src = rawImg;
            } else {
              this.style.opacity = '0.35';
            }
          };
          panelEls.push(im);
          wrap.appendChild(im);
        });

        // End-of-chapter instant transition card
        const endCard = document.createElement('div');
        endCard.id = 'csNextEpBanner';
        endCard.className = 'cs-next-ep-card';
        const nextKey = nextEp ? episodeCacheKey(nextEp) : '';
        const nextCached = nextKey ? _epPrefetchCache.get(nextKey) : null;
        if (hasNext && nextEp) {
          const cleanNextTitle = String(nextEp.label || ('الفصل ' + (safeIdx + 2))).replace(/—\s*تحميل أوفلاين.*$/i, '').trim();
          const prefetchTxt = (nextCached && nextCached.res && nextCached.res.images)
            ? ('⚡ الفصل جاهز للفتح الفوري (' + nextCached.res.images.length + ' صفحة)')
            : '⚡ جاري تجهيز صفحات الفصل القادم في الخلفية...';
          endCard.innerHTML =
            '<span class="cs-next-ep-kicker">انتهى ' + esc(shortChapLabel(ep, safeIdx)) + ' من أصل ' + cs.episodes.length + '</span>'
            + '<div class="cs-next-ep-title">الفصل التالي: ' + esc(cleanNextTitle) + '</div>'
            + '<div id="csNextPrefetchTag" class="cs-next-ep-sub" data-ep-key="' + esc(nextKey) + '">' + esc(prefetchTxt) + '</div>'
            + '<div class="cs-next-ep-btns">'
            + '  <button type="button" id="csCardGoNext" class="btn emerald go-next"><span>انتقل إلى الفصل التالي فوراً</span> ←</button>'
            + '  <button type="button" id="csCardDlNext" class="btn glass sm">⬇ تحميل التالي CBZ</button>'
            + '</div>';
          wrap.appendChild(endCard);
          const goBtn = endCard.querySelector('#csCardGoNext');
          if (goBtn) goBtn.onclick = () => loadComicStreamChapter(safeIdx + 1);
          const dlNextBtn = endCard.querySelector('#csCardDlNext');
          if (dlNextBtn) dlNextBtn.onclick = () => triggerDownload(book, nextEp, []);
        } else {
          endCard.innerHTML =
            '<span class="cs-next-ep-kicker">نهاية الفصول المتاحة حالياً</span>'
            + '<div class="cs-next-ep-title">' + esc(book.title || 'تمت قراءة الفصل') + '</div>'
            + '<div class="cs-next-ep-sub">يمكنك حفظ هذا الفصل أوفلاين أو استكشاف أعمال مشابهة داخل مداد</div>'
            + '<div class="cs-next-ep-btns">'
            + (hasPrev ? '  <button type="button" id="csCardGoPrev" class="btn glass sm">→ الفصل السابق</button>' : '')
            + '  <button type="button" id="csCardDlCur" class="btn emerald sm">⬇ حفظ هذا الفصل CBZ</button>'
            + '  <button type="button" id="csCardDoneClose" class="btn glass sm">عودة لتفاصيل السلسلة</button>'
            + '</div>';
          wrap.appendChild(endCard);
          const prevCBtn = endCard.querySelector('#csCardGoPrev');
          if (prevCBtn) prevCBtn.onclick = () => loadComicStreamChapter(safeIdx - 1);
          const dlCurBtn = endCard.querySelector('#csCardDlCur');
          if (dlCurBtn && saveBtn) dlCurBtn.onclick = () => saveBtn.click();
          const doneBtn = endCard.querySelector('#csCardDoneClose');
          if (doneBtn) doneBtn.onclick = () => closeScribdReaderModal();
        }
        stage.appendChild(wrap);

        // Background-prefetch the next episode after initial panels mount
        if (hasNext && nextEp) {
          setTimeout(() => {
            if (epGen === _comicStreamGen && state.activeComicStream) {
              prefetchComicEpisode(nextEp, book);
            }
          }, 420);
        }

        let isScrubbing = false;
        if (pageSlider) {
          pageSlider.oninput = () => {
            isScrubbing = true;
            const targetIdx = Math.max(0, Math.min(panelEls.length - 1, (Number(pageSlider.value) || 1) - 1));
            if (panelEls[targetIdx]) panelEls[targetIdx].scrollIntoView({ behavior: 'auto', block: 'start' });
            if (pageStat) pageStat.textContent = (targetIdx + 1) + ' / ' + imgs.length;
            setTimeout(() => { isScrubbing = false; }, 140);
          };
        }

        let scrollTicking = false;
        let lastScrollY = 0;
        let prefetchedEarly = false;
        stage.onscroll = () => {
          if (scrollTicking) return;
          scrollTicking = true;
          requestAnimationFrame(() => {
            scrollTicking = false;
            const curY = stage.scrollTop;
            const dy = curY - lastScrollY;
            lastScrollY = curY;

            const probeY = curY + stage.clientHeight * 0.35;
            let curPage = 1;
            for (let pi = 0; pi < panelEls.length; pi++) {
              if (panelEls[pi].offsetTop <= probeY) curPage = pi + 1;
              else break;
            }
            if (pageStat) pageStat.textContent = curPage + ' / ' + imgs.length;
            if (miniPill) miniPill.textContent = curPage + ' / ' + imgs.length + (cs.episodes.length > 1 ? (' • ' + shortChapLabel(ep, safeIdx)) : '');
            if (pageSlider && !isScrubbing) pageSlider.value = String(curPage);

            if (!prefetchedEarly && hasNext && nextEp && curPage >= Math.ceil(imgs.length * 0.4)) {
              prefetchedEarly = true;
              prefetchComicEpisode(nextEp, book);
            }

            if (!isScrubbing) {
              const nearBottom = (stage.scrollHeight - curY - stage.clientHeight) < 95;
              if (curY < 20 || nearBottom) {
                setReaderHudHidden(false);
              } else if (dy > 9 && curY > 48) {
                setReaderHudHidden(true);
              } else if (dy < -18) {
                setReaderHudHidden(false);
              }
            }
          });
        };
        return;
      }

      // Case 2: Archive-hosted comic (e.g. AZComics MediaFire .cbr/.cbz, ArabComics, ComicsGate forum posts)
      if (subPill) subPill.textContent = book.source || 'عرض الإصدار';
      if (pageSlider) pageSlider.disabled = true;
      const combinedDirect = [];
      const seenDlU = new Set();
      [...((epRes && epRes.directLinks) || []), ...cs.directLinks].forEach(d => {
        if (d && d.url && !seenDlU.has(d.url)) {
          seenDlU.add(d.url);
          combinedDirect.push(d);
        }
      });
      const dlReady = combinedDirect.filter(isDirectDownloadLink);
      const extFallback = combinedDirect.find(d => d && d.kind === 'external' && d.url) || cs.extLinks[0] || null;
      const rawCov = (epRes && epRes.cover) || safeBookCoverUrl(book) || '';
      const covSrc = (S && typeof S.proxyWebImageIfNeeded === 'function') ? S.proxyWebImageIfNeeded(rawCov, ref) : rawCov;
      const summaryTxt = (epRes && (epRes.htmlText || epRes.summary)) || book.summary || 'اضغط للتحميل المباشر أو القراءة داخل مداد.';

      if (pageStat) pageStat.textContent = dlReady.length ? (dlReady.length + ' ملفات') : 'عرض الإصدار';
      if (saveBtn) {
        if (dlReady.length) {
          saveBtn.classList.remove('hidden');
          saveBtn.innerHTML = '⬇ ' + esc(String(dlReady[0].format || 'cbr').toUpperCase());
          saveBtn.onclick = () => triggerDownload(book, dlReady[0], dlReady.slice(1, 3));
        } else {
          saveBtn.classList.add('hidden');
        }
      }

      const card = document.createElement('div');
      card.className = 'cs-issue-showcase';
      card.innerHTML =
        '<div class="cs-issue-hero">'
        + (covSrc ? '<img class="cs-issue-cov" src="' + esc(covSrc) + '" alt="" referrerpolicy="no-referrer">' : '')
        + '<div class="cs-issue-meta">'
        + '<span class="cs-issue-badge">' + esc(book.source || ep.source || 'كوميكس') + '</span>'
        + '<h3>' + esc(book.title) + '</h3>'
        + '<p>' + esc(summaryTxt.slice(0, 420)) + '</p>'
        + '</div></div>'
        + '<div class="cs-issue-actions">'
        + (dlReady.length
          ? ('<button type="button" id="csShowcaseReadBtn" class="btn emerald lg-dl">' + SVG.bookOpen + '<span>📖 قراءة العدد فوراً داخل مداد (' + esc(String(dlReady[0].format || 'CBR').toUpperCase()) + ')</span></button>'
            + '<button type="button" id="csShowcaseMainDl" class="btn glass lg-dl">' + SVG.download + '<span>⬇ تحميل العدد (' + esc(String(dlReady[0].format || 'CBR').toUpperCase()) + ') بضغطة واحدة</span></button>')
          : '')
        + (dlReady.length > 1
          ? '<div class="cs-issue-alt-row" style="flex-direction:column;gap:8px;width:100%">' + dlReady.slice(1, 10).map((dl, di) =>
            '<div class="cs-issue-alt-item" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:space-between;background:rgba(255,255,255,0.06);padding:6px 10px;border-radius:10px;width:100%">'
            + '<span style="font-size:13px;font-weight:600;flex:1;min-width:140px;text-align:start">' + esc(String(dl.dlTitle || dl.label || ('عدد #' + (di + 2))).slice(0, 48)) + '</span>'
            + '<div style="display:flex;gap:6px">'
            + '<button type="button" class="btn emerald sm" data-cs-read="' + (di + 1) + '">' + SVG.bookOpen + '<span>قراءة</span></button>'
            + '<button type="button" class="btn glass sm" data-cs-dl="' + (di + 1) + '">' + SVG.download + '<span>تحميل</span></button>'
            + '</div></div>'
          ).join('') + '</div>'
          : '')
        + (extFallback || book.url
          ? '<button type="button" id="csShowcaseExtBtn" class="btn glass sm">' + SVG.globe + '<span>فتح الصفحة الأصلية للمصدر</span></button>'
          : '')
        + '</div>';
      stage.appendChild(card);

      const mainReadBtn = card.querySelector('#csShowcaseReadBtn');
      if (mainReadBtn && dlReady.length) {
        mainReadBtn.onclick = () => openComicArchiveDirect(book, dlReady[0], dlReady.slice(1, 3));
      }
      const mainDlBtn = card.querySelector('#csShowcaseMainDl');
      if (mainDlBtn && dlReady.length) {
        mainDlBtn.onclick = () => triggerDownload(book, dlReady[0], dlReady.slice(1, 3));
      }
      card.querySelectorAll('[data-cs-read]').forEach(b => {
        b.onclick = () => {
          const item = dlReady[Number(b.dataset.csRead)];
          if (item) openComicArchiveDirect(book, item, []);
        };
      });
      card.querySelectorAll('[data-cs-dl]').forEach(b => {
        b.onclick = () => {
          const item = dlReady[Number(b.dataset.csDl)];
          if (item) triggerDownload(book, item, []);
        };
      });
      const extBtn = card.querySelector('#csShowcaseExtBtn');
      if (extBtn) {
        extBtn.onclick = () => KTB.openUrl((extFallback && extFallback.url) || book.url);
      }
    }

    state.activeComicStream.loadChapter = loadComicStreamChapter;
    loadComicStreamChapter(activeIdx);
  }

  function openWebBookInAppReader(book, linkOrUrl) {
    if (!book) return;
    const rawUrl = (typeof linkOrUrl === 'object' && linkOrUrl && linkOrUrl.url)
      ? linkOrUrl.url
      : (typeof linkOrUrl === 'string' ? linkOrUrl : (book.url || ''));
    if (!rawUrl || !/^https?:/i.test(rawUrl)) {
      KTB.toast('لا يوجد رابط قراءة مباشر متاح');
      return;
    }
    if (isComicStreamTarget(book, linkOrUrl)) {
      const initArg = (typeof linkOrUrl === 'object' && linkOrUrl) ? linkOrUrl : { url: rawUrl, episodeResolver: book.resolverType || '' };
      openComicInAppReader(book, initArg, state.currentModalLinks);
      return;
    }
    const fakeKey = book.id ? ('web_' + book.id) : (window.MidadUtils ? window.MidadUtils.secureId('web') : ('web_' + Date.now().toString(36)));
    const isWtUrl = /webtoons\.com/i.test(rawUrl);
    const webUri = (isWtUrl ? 'webtoon://' : 'webreader://') + rawUrl;
    saveCloudBookToLibrary(book, webUri, fakeKey);
    saveDlBookMeta(book, webUri);

    if (KTB.isAndroid()) {
      KTB.openInternalReader(webUri, (book.title || 'Comic') + '.cbz', book.title || '');
      return;
    }

    const modal = $('scribdReaderModal');
    const frame = $('scribdReaderFrame');
    const loading = $('scribdReaderLoading');
    const titleEl = $('scribdReaderTitle');
    if (modal && frame) {
      state.activeScribdBook = book;
      state.activeComicStream = null;
      modal.classList.remove('is-comic-mode', 'hud-hidden');
      setReaderOptsOpen(false);
      if ($('csMiniHudPill')) $('csMiniHudPill').classList.add('hidden');
      const frameClip = modal.querySelector('.sreader-frame-clip');
      if (frameClip) frameClip.classList.remove('hidden');
      if ($('comicStreamStage')) { $('comicStreamStage').innerHTML = ''; $('comicStreamStage').classList.add('hidden'); }
      if ($('sreaderComicFoot')) $('sreaderComicFoot').classList.add('hidden');
      if ($('sreaderChapSelect')) $('sreaderChapSelect').classList.add('hidden');
      if ($('sreaderSaveCbzBtn')) $('sreaderSaveCbzBtn').classList.add('hidden');
      if (titleEl) titleEl.textContent = book.title || 'قراءة داخل مداد';
      applyScribdZoom(state.scribdZoom || 100);
      if (loading) loading.classList.remove('hidden');
      frame.onload = () => { if (loading) loading.classList.add('hidden'); };
      setTimeout(() => { if (loading) loading.classList.add('hidden'); }, 2200);
      frame.src = rawUrl;
      modal.classList.remove('hidden');
      KTB.toast('تم فتح الكتاب في القارئ الداخلي وحفظه في مكتبتك');
      return;
    }
    KTB.openUrl(rawUrl);
  }

  function closeScribdReaderModal() {
    _comicStreamGen++;
    const modal = $('scribdReaderModal');
    const frame = $('scribdReaderFrame');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('is-comic-mode', 'hud-hidden');
      const frameClip = modal.querySelector('.sreader-frame-clip');
      if (frameClip) frameClip.classList.remove('hidden');
    }
    setReaderOptsOpen(false);
    if ($('csMiniHudPill')) $('csMiniHudPill').classList.add('hidden');
    if (frame) frame.src = 'about:blank';
    if ($('comicStreamStage')) {
      $('comicStreamStage').innerHTML = '';
      $('comicStreamStage').onscroll = null;
      $('comicStreamStage').onclick = null;
      $('comicStreamStage').onpointerdown = null;
      $('comicStreamStage').classList.add('hidden');
    }
    if ($('sreaderComicFoot')) $('sreaderComicFoot').classList.add('hidden');
    if ($('sreaderChapSelect')) { $('sreaderChapSelect').innerHTML = ''; $('sreaderChapSelect').classList.add('hidden'); }
    if ($('sreaderSaveCbzBtn')) $('sreaderSaveCbzBtn').classList.add('hidden');
    if ($('scribdReaderNativeBtn')) {
      $('scribdReaderNativeBtn').classList.remove('hidden');
      $('scribdReaderNativeBtn').textContent = 'القارئ الكامل';
    }
    const prevClosedBook = state.activeScribdBook || null;
    const prevClosedDocId = state.activeScribdDocId || '';
    state.activeScribdBook = null;
    state.activeScribdDocId = '';
    state.activeComicStream = null;
    if (prevClosedBook && prevClosedBook.title && window.KTB && window.KTB.ev) {
      window.KTB.ev('readerClosed', {
        title: prevClosedBook.title,
        uri: prevClosedDocId ? ('scribd://' + prevClosedDocId) : (prevClosedBook.localUri || ''),
        book: prevClosedBook,
      });
    }
  }

  function applyWebSolveOutcome(book, meta, r, directFallbacks, opts) {
    const srcName = (meta && meta.source) || (r && r.source) || book.source || 'مداد';
    const srcUrl = (r && (r.dlUrl || r.url)) || (meta && meta.url) || '';
    if (r && r.ok && r.savedLocal && r.uri) {
      const fn = String(r.fileName || '');
      const fmt = fn.toLowerCase().endsWith('.epub') ? 'epub' : ((meta && meta.format) || book.format || 'pdf');
      const srcSlug = canonicalSourceKey(srcName, srcUrl) || 'midad';
      const dlId = book.id + '_' + fmt + '_' + srcSlug;
      stopPrepProgress(book.id, false);
      recordCopySource(r.uri, book.title, srcName, srcUrl);
      if (fn) recordCopySource(fn, book.title, srcName, srcUrl);
      saveDlBookMeta(book, r.uri || dlId);
      if (fn) saveDlBookMeta(book, fn);
      cleanupCloudAfterLocalDownload(book.title, r.uri);
      if (KTB.registerSavedDownload) {
        KTB.registerSavedDownload({
          id: dlId,
          bookId: book.id,
          title: book.title,
          format: fmt,
          uri: r.uri,
          fileName: fn,
          bytes: Number(r.bytes || 0),
          source: srcName,
        });
      }
      if (!(opts && opts.quietToast)) {
        KTB.toast('اكتمل الحفظ في مجلد Midad: ' + (fn || book.title) + ' — جاهز للقراءة');
      }
      syncDownloadsFromNative();
      refreshModalActBar(book);
      updateScribdReaderDlPill(book.id);
      return true;
    }
    const hitUrl = (r && r.ok && (r.dlUrl || r.url)) || '';
    if (r && r.ok && hitUrl) {
      triggerDownload(book, Object.assign({}, meta || {}, {
        source: srcName,
        kind: 'direct',
        url: hitUrl,
        referer: r.referer || (meta && meta.referer) || (meta && meta.url) || book.url || (srcName.includes('نور') ? 'https://www.noor-book.com/' : ''),
        cookie: r.cookie || '',
        mime: r.mime || '',
        disposition: r.disposition || '',
      }), directFallbacks, opts);
      return true;
    }
    return false;
  }

  function resolveAndLaunchWebHit(book, chosenRowSrc, hits, opts) {
    const o = opts || {};
    const list = Array.isArray(hits) ? hits.filter(h => h && h.url) : [];
    if (!list.length) return false;
    const fromFallback = !!o.fromFallback;
    if (fromFallback) {
      const freshHit = list.find(h => !findOwnedCopyFromSameSource(book, h.source, h.url)) || list[0];
      const ownedFb = findOwnedCopyFromSameSource(book, freshHit.source, freshHit.url);
      if (ownedFb) {
        stopPrepProgress(book.id, false);
        const fbSrcName = ownedFb.sourceName || freshHit.source || 'مصدر بديل';
        KTB.toast('تعذر التحميل المباشر من «' + chosenRowSrc + '» — لديك بالفعل نسخة محمّلة من أسرع مصدر بديل («' + fbSrcName + '»)، جاري الفتح');
        openBookCopyInReader(ownedFb.uri, ownedFb.fileName, book.title, book);
        return true;
      }
      const actualSrc = freshHit.source || 'مصدر بديل مباشر';
      const refUrl = freshHit.referer || o.refererFallback || '';
      const remainingMirrors = list.filter(h => h !== freshHit).concat(Array.isArray(o.extraMirrors) ? o.extraMirrors : []);
      KTB.toast('تعذر الجلب من «' + chosenRowSrc + '» — تم التحويل لأسرع مصدر بديل («' + actualSrc + '»)');
      return applyWebSolveOutcome(book, Object.assign({}, freshHit, {
        referer: refUrl,
        source: actualSrc,
      }), Object.assign({ ok: true, referer: refUrl }, freshHit), remainingMirrors, { _fromLockedCaller: true, quietToast: true });
    }
    const primaryHit = list[0];
    const refUrl = primaryHit.referer || o.refererFallback || '';
    const remainingMirrors = list.slice(1).concat(Array.isArray(o.extraMirrors) ? o.extraMirrors : []);
    return applyWebSolveOutcome(book, Object.assign({}, primaryHit, {
      referer: refUrl,
      source: chosenRowSrc || primaryHit.source || 'مداد',
    }), Object.assign({ ok: true, referer: refUrl }, primaryHit), remainingMirrors, { _fromLockedCaller: true, quietToast: !!o.quietToast });
  }

  function resolveBestDirectQuick(book) {
    return new Promise((resolve) => {
      let settled = false;
      let graceTimer = null;
      let latestLinks = [];
      const finish = () => {
        if (settled) return;
        settled = true;
        if (graceTimer) clearTimeout(graceTimer);
        const sorted = latestLinks.slice().sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
        const directList = sorted.filter(isDirectDownloadLink);
        resolve({ best: directList[0] || null, fallbacks: directList.slice(1, 3), all: sorted });
      };
      S.aggregateBookLinks(book, (prog) => {
        if (settled || !prog) return;
        if (Array.isArray(prog.links)) latestLinks = prog.links;
        if (prog.done) { finish(); return; }
        if (!graceTimer && latestLinks.some(isDirectDownloadLink)) {
          const hasHighScore = latestLinks.some(l => isDirectDownloadLink(l) && scoreDownloadLink(l, book) >= 1115);
          graceTimer = setTimeout(finish, hasHighScore ? 90 : 320);
        }
      }).then((finalSnap) => {
        if (finalSnap && Array.isArray(finalSnap.links)) latestLinks = finalSnap.links;
        finish();
      }).catch(() => finish());
    });
  }

  async function resolveFallbackDirectForModal(book, directFallbacks) {
    const liveModalDirect = (state.currentModalBook && state.currentModalBook.id === book.id && Array.isArray(state.currentModalLinks))
      ? state.currentModalLinks.filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book))
      : [];
    if (liveModalDirect.length) return liveModalDirect;
    if (Array.isArray(directFallbacks) && directFallbacks.length) return directFallbacks;
    const snap = await resolveBestDirectQuick(book).catch(() => ({ best: null, fallbacks: [] }));
    if (snap && snap.best) return [snap.best, ...(snap.fallbacks || [])];
    if (typeof S.findDirectMirrorsForBook === 'function') {
      const m = await S.findDirectMirrorsForBook(book.title, book.author, book.lang).catch(() => []);
      if (Array.isArray(m) && m.length) {
        return m.filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
      }
    }
    return [];
  }

  async function resolveAndDownloadTelegramBook(book, tgMeta, directFallbacks, opts) {
    if (!book) return false;
    const o = opts || {};
    const postUrl = (tgMeta && (tgMeta.postUrl || tgMeta.url)) || (book.extra && book.extra.postUrl) || book.url || '';
    const ch = (tgMeta && tgMeta.channel) || (book.extra && book.extra.channel) || '';
    const docName = (tgMeta && tgMeta.docName) || (book.extra && book.extra.docName) || '';
    const srcLabel = (tgMeta && tgMeta.source) || book.source || 'تيليجرام';
    const prefFmt = (tgMeta && tgMeta.format) || book.format || getPreferredFormat();

    const ownedSame = findOwnedCopyFromSameSource(book, srcLabel, postUrl);
    if (ownedSame) {
      KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || srcLabel) + '» — جاري الفتح للقراءة');
      openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
      return true;
    }

    const dfList = Array.isArray(directFallbacks)
      ? directFallbacks.filter(m => isDirectDownloadLink(m) && !findOwnedCopyFromSameSource(book, m.source, m.url))
      : [];

    startPrepProgress(book, srcLabel, 'جاري استخراج وتحميل الكتاب من ' + srcLabel + '...', {
      linkUrl: postUrl || ('tg://' + ch),
    });

    // 1) Try the user's chosen Telegram source directly first
    if (postUrl && /^https?:\/\/t\.me\//i.test(postUrl) && S && typeof S.resolveTelegramPost === 'function') {
      const postStub = Object.assign({}, book, {
        extra: Object.assign({}, book.extra || {}, { postUrl, channel: ch, docName }),
      });
      const rPost = await Promise.race([
        S.resolveTelegramPost(postStub, { skipFallbackMirrors: true }).catch(() => ({ links: [] })),
        new Promise((resolve) => setTimeout(() => resolve({ links: [], timedOut: true }), 12000)),
      ]);
      const pLinks = Array.isArray(rPost && rPost.links) ? rPost.links : [];
      const pDirect = pLinks.filter(isDirectDownloadLink);
      if (pDirect.length) {
        triggerDownload(book, Object.assign({}, pDirect[0], { source: pDirect[0].source || srcLabel }), pDirect.slice(1), { _fromLockedCaller: true, quietToast: !!o.quietToast });
        return true;
      }
      const pWv = pLinks.find(l => l && l.kind === 'webview_dl' && l.url);
      if (pWv && KTB.isAndroid()) {
        const sr = await Promise.race([
          KTB.solveWeb(pWv.url, 'sniff_dl_ui', pWv.dlScript || '').catch(() => ({ ok: false })),
          new Promise((resolve) => setTimeout(() => { if (KTB.cancelSolve) try { KTB.cancelSolve(); } catch (_) {} resolve({ ok: false, error: 'timeout' }); }, 24000)),
        ]);
        if (sr && sr.error === 'cancelled') {
          stopPrepProgress(book.id, false);
          return false;
        }
        if (applyWebSolveOutcome(book, Object.assign({}, pWv, { source: srcLabel }), sr, dfList, { _fromLockedCaller: true })) return true;
      }
    }

    // 2) Fallback to fastest available direct mirror ONLY after chosen Telegram post failed/timed out
    const useFallbackMirror = (fbList) => {
      const cleanList = (Array.isArray(fbList) ? fbList : []).filter(m => m && !findOwnedCopyFromSameSource(book, m.source, m.url));
      if (!cleanList.length) return false;
      const best = cleanList[0];
      const fbSrc = best.source || 'أسرع مسار مباشر';
      triggerDownload(book, Object.assign({}, best, { source: fbSrc }), cleanList.slice(1), { _fromLockedCaller: true, quietToast: true });
      KTB.toast('تعذر التحميل المباشر من «' + srcLabel + '» — تم التحويل تلقائياً لأسرع مسار (' + fbSrc + ')');
      return true;
    };

    if (dfList.length && useFallbackMirror(dfList)) {
      return true;
    }

    if (S && typeof S.findDirectMirrorsForBook === 'function') {
      const mirrors = await S.findDirectMirrorsForBook(docName || book.title, book.author || '', book.lang || 'ar').catch(() => []);
      if (Array.isArray(mirrors) && mirrors.length) {
        const mDirect = mirrors.filter(isDirectDownloadLink);
        if (useFallbackMirror(mDirect)) return true;
        const mWv = mirrors.find(l => l && l.kind === 'webview_dl' && l.url && !findOwnedCopyFromSameSource(book, l.source, l.url));
        if (mWv && KTB.isAndroid()) {
          const sr = await KTB.solveWeb(mWv.url, 'sniff_dl_ui', mWv.dlScript || '').catch(() => ({ ok: false }));
          if (applyWebSolveOutcome(book, mWv, sr, dfList, { _fromLockedCaller: true })) return true;
        }
      }
    }

    if (KTB.isAndroid() && S && typeof S.webSearchAndDownload === 'function') {
      const isArBk = book.lang === 'ar' || /[\u0600-\u06FF]/.test(book.title || '');
      const engOrder = isArBk ? ['kotobati', 'noorbook'] : ['oceanofpdf', 'annas'];
      const cleanT = S.cleanSearchTitle ? S.cleanSearchTitle(book.title, book.author) : book.title;
      for (const engId of engOrder) {
        const res = await S.webSearchAndDownload(engId, cleanT || book.title, {
          author: book.author || '',
          lang: book.lang,
          format: prefFmt,
        }).catch(() => ({ ok: false }));
        if (res && res.ok && Array.isArray(res.links) && res.links.length) {
          const hit = res.links.find(h => !findOwnedCopyFromSameSource(book, h.source, h.url)) || res.links[0];
          const hitSrc = hit.source || 'أسرع مسار مباشر';
          if (applyWebSolveOutcome(book, Object.assign({}, hit, { source: hitSrc }), Object.assign({ ok: true }, hit), dfList, { _fromLockedCaller: true, quietToast: true })) {
            KTB.toast('تعذر التحميل المباشر من «' + srcLabel + '» — تم التحويل تلقائياً لأسرع مسار (' + hitSrc + ')');
            return true;
          }
        }
      }
    }

    stopPrepProgress(book.id, false);
    return false;
  }

  async function quickDownloadBook(book, btnEl) {
    if (!book) return;
    if (findDownloadedMatches(book).some(v => v && !v.isCloudOnly)) {
      openReadOrPickCopy(book);
      return;
    }
    if (isBookDownloadBusy(book, null)) {
      toastAlreadyDownloading();
      return;
    }
    if (book.sourceId === 'scribd' || book.resolverType === 'scribd' || /scribd\.com\//i.test(book.url || '')) {
      openScribdInAppReader(book, book.url);
      return;
    }
    acquireBookDlLock(book, null);
    const origHtml = btnEl ? btnEl.innerHTML : '';
    const origDisabled = btnEl ? btnEl.disabled : false;
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.innerHTML = SVG.download + '<span>جاري التجهيز...</span>';
    }
    try {
      const prefFmt = getPreferredFormat();
      const prefExtraUrl = book.extra && book.extra.formats && book.extra.formats[prefFmt] ? String(book.extra.formats[prefFmt]) : '';
      const rawDl = prefExtraUrl || String(book.dlUrl || '');
      const rawFmt = (prefExtraUrl ? prefFmt : String(book.format || 'pdf')).toLowerCase();
      const isVerifiedDirectDl = rawDl
        && !/t\.me\/|scribd\.com\/search|mediafire\.com|drive\.google\.com\/file/i.test(rawDl)
        && /(?:archive\.org\/download\/|downloads\.hindawi\.org|drive\.usercontent\.google\.com|dl=1|bookleaks\.com\/files\/|book-shadow\.com\/files\/|foulabook\.com\/book\/downloading|alarabimag\.com\/books|academy\.hsoub\.com\/files|gutenberg\.org\/|get\.php\?md5=|arxiv\.org\/pdf\/|\.(?:pdf|epub|azw3|mobi|fb2|cbz)(?:\?|#|$))/i.test(rawDl);
      const matchesPrefAndClean = rawFmt === prefFmt
        && scoreEditionQuality('', rawDl, book.source) >= 0;
      if (isVerifiedDirectDl && matchesPrefAndClean) {
        await triggerDownload(book, {
          url: rawDl,
          format: rawFmt,
          source: book.source,
          referer: book.referer || book.url || '',
        }, [], { _fromLockedCaller: true });
        return;
      }

      if ($('bookModal') && !$('bookModal').classList.contains('hidden')
        && state.currentModalBook && state.currentModalBook.id === book.id
        && Array.isArray(state.currentModalLinks) && state.currentModalLinks.some(isDirectDownloadLink)) {
        const directList = state.currentModalLinks.filter(isDirectDownloadLink)
          .sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
        if (directList.length) {
          await triggerDownload(book, directList[0], directList.slice(1, 3), { _fromLockedCaller: true });
          return;
        }
      }

      KTB.toast('جاري تجهيز أفضل نسخة مباشرة للكتاب...');

      const isForeignOrArch = book.resolverType === 'archive' || book.lang === 'en' || !/[\u0600-\u06FF]/.test(book.title || '');
      const quickPromise = resolveBestDirectQuick(book);
      const mirrorPromise = (isForeignOrArch && S && typeof S.findDirectMirrorsForBook === 'function')
        ? S.findDirectMirrorsForBook(book.title, book.author, book.lang).catch(() => [])
        : Promise.resolve([]);
      const snap = await Promise.race([
        quickPromise,
        mirrorPromise.then((m) => {
          const sortedM = (Array.isArray(m) ? m : []).filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
          return sortedM.length ? { best: sortedM[0], fallbacks: sortedM.slice(1, 3), all: sortedM } : quickPromise;
        }),
      ]);
      if (snap && snap.best) {
        await triggerDownload(book, snap.best, snap.fallbacks, { _fromLockedCaller: true });
        return;
      }
      if ((book.resolverType === 'telegram' || (snap.all || []).some(l => l && l.kind === 'tg_direct'))
        && await resolveAndDownloadTelegramBook(book, { source: book.source, docName: (book.extra && book.extra.docName) || '', postUrl: book.url }, snap.fallbacks || [], { _fromLockedCaller: true })) {
        return;
      }
      const webRdrLink = (snap.all || []).find(l => l && (l.kind === 'comic_stream' || l.kind === 'web_reader') && l.url);
      if (webRdrLink) {
        openComicInAppReader(book, webRdrLink, snap.all);
        return;
      }
      const rt = book.resolverType || '';
      if (KTB.isAndroid() && book.url && rt.startsWith('web_') && S && typeof S.webSearchAndDownload === 'function') {
        const engId = rt.slice(4);
        startPrepProgress(book, book.source || 'مكتبة نور', 'جاري الاتصال بـ ' + (book.source || 'المصدر') + ' وتجهيز رابط التحميل...', {
          engId,
          linkUrl: book.url,
        });
        const solveRes = await S.webSearchAndDownload(engId, book.title, {
          bookUrl: book.url,
          author: book.author || '',
          altTitle: (book.extra && (book.extra.enTitle || book.extra.engTitle)) || book.titleEn || book.altTitle || '',
          lang: book.lang,
          format: getPreferredFormat(),
        }).catch(() => ({ ok: false }));
        if (solveRes && solveRes.ok && Array.isArray(solveRes.links) && solveRes.links.length) {
          if (resolveAndLaunchWebHit(book, book.source || 'المصدر', solveRes.links, {
            fromFallback: !!solveRes.fromMirrorFallback,
            refererFallback: book.url,
          })) return;
        }
        stopPrepProgress(book.id, false);
        if (solveRes && solveRes.error === 'cancelled') { KTB.toast('تم إلغاء الجلب'); return; }
      }
      if (typeof S.findDirectMirrorsForBook === 'function') {
        const directMirrors = await S.findDirectMirrorsForBook(book.title, book.author, book.lang).catch(() => []);
        if (Array.isArray(directMirrors) && directMirrors.length) {
          const sortedM = directMirrors.filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, book) - scoreDownloadLink(a, book));
          if (sortedM.length) {
            await triggerDownload(book, sortedM[0], sortedM.slice(1, 3), { _fromLockedCaller: true });
            return;
          }
        }
      }
      if (KTB.isAndroid() && (book.lang === 'ar' || /[\u0600-\u06FF]/.test(book.title || ''))) {
        startPrepProgress(book, 'مكتبة نور', 'جاري البحث والتجهيز التلقائي من مكتبة نور...', { engId: 'noorbook' });
        const wsRes = await S.webSearchAndDownload('noorbook', book.title, {
          author: book.author || '',
          altTitle: (book.extra && (book.extra.enTitle || book.extra.engTitle)) || book.titleEn || book.altTitle || '',
          lang: book.lang,
          format: getPreferredFormat(),
        }).catch(() => ({ ok: false }));
        if (wsRes && wsRes.ok && wsRes.links && wsRes.links.length) {
          if (resolveAndLaunchWebHit(book, 'مكتبة نور', wsRes.links, {
            fromFallback: !!wsRes.fromMirrorFallback,
            refererFallback: (wsRes.picked && wsRes.picked.url) || book.url || 'https://www.noor-book.com/',
          })) return;
        }
        stopPrepProgress(book.id, false);
        if (wsRes && wsRes.error === 'cancelled') { KTB.toast('تم إلغاء الجلب'); return; }
      }
      KTB.toast('افتح تفاصيل الكتاب لاختيار من القنوات والمصادر المتاحة');
      if ($('bookModal').classList.contains('hidden')) openBookDetail(book);
    } finally {
      releaseBookDlLock(book, null);
      if (btnEl && btnEl.isConnected) {
        if (findDownloadedMatches(book).some(v => v && !v.isCloudOnly) || findActiveDownloadJob(book)) {
          refreshModalActBar(book);
        } else {
          btnEl.disabled = origDisabled;
          btnEl.innerHTML = origHtml;
        }
      }
    }
  }

  /** Open a direct or MediaFire-hosted CBR/CBZ comic archive inside MidadWebReader, resolving MediaFire first when needed. */
  async function openComicArchiveDirect(book, item, fallbackMirrors) {
    if (!item || !item.url) return;
    let directUrl = item.url;
    if ((item.kind === 'mediafire_page' || /https?:\/\/(?:www\.)?mediafire\.com\/file\//i.test(directUrl)) && S && typeof S.resolveMediaFireDirect === 'function') {
      KTB.toast('جاري استخراج الرابط المباشر وتجهيز العدد للقراءة...');
      const mfUrl = await S.resolveMediaFireDirect(directUrl).catch(() => null);
      if (!mfUrl) {
        if (!KTB.isAndroid()) {
          KTB.openUrl(directUrl);
          KTB.toast('تم فتح صفحة MediaFire لتحميل العدد — يمكنك فتح ملف CBR مباشرة داخل قارئ مداد بعد تحميله');
          return;
        }
        KTB.toast('تعذر استخراج رابط MediaFire تلقائياً — جرّب التحميل أو مصدراً آخر');
        return;
      }
      directUrl = mfUrl;
    }
    const fmtExt = String(item.format || (directUrl.match(/\.(cbr|cbz|pdf|epub)(?:$|\?)/i) || [, 'cbr'])[1] || 'cbr').toLowerCase();
    const safeName = String(item.dlTitle || (book && book.title) || 'comic').replace(/[\\/:*?"<>|]/g, '_') + '.' + fmtExt;
    const wr = await ensureWebReaderLoaded();
    if (wr && typeof wr.open === 'function') {
      wr.open(directUrl, safeName, item.dlTitle || (book && book.title) || '', { referer: item.referer || (book && book.url) || '' });
    } else {
      triggerDownload(book, Object.assign({}, item, { url: directUrl, kind: 'direct', format: fmtExt }), fallbackMirrors || []);
    }
  }

  async function triggerDownload(book, link, fallbackMirrors, opts) {
    const o = opts || {};
    if (!book || !link) return;
    const isChapter = Boolean(link.chapterSlug || link.kind === 'cbz_images');
    const initSrcName = link.source || book.source || '';
    if (!isChapter) {
      const ownedSame = findOwnedCopyFromSameSource(book, initSrcName, link.url);
      if (ownedSame) {
        releaseBookDlLock(book, link);
        if (state.prepJobs.has(book.id)) stopPrepProgress(book.id, false);
        refreshModalActBar(book);
        KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || initSrcName || 'هذا المصدر') + '» — جاري الفتح للقراءة');
        openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
        return;
      }
    }
    const nt = typeof normBookText === 'function' ? normBookText(book.title || '') : '';
    const hasNativeActive = !isChapter && Array.isArray(state.downloads) && state.downloads.some(j =>
      j && (j.status === 'downloading' || j.status === 'queued')
      && (j.id === book.id || j.bookId === book.id || String(j.id || '').startsWith(book.id + '_') || (nt.length >= 3 && normBookText(j.title || '') === nt))
    );
    if (hasNativeActive || (!o._fromLockedCaller && isBookDownloadBusy(book, link))) {
      toastAlreadyDownloading();
      return;
    }
    if (!o._fromLockedCaller) acquireBookDlLock(book, link);
    try {
      if (link && (link.kind === 'mediafire_page' || /https?:\/\/(?:www\.)?mediafire\.com\/file\//i.test(link.url || '')) && S && typeof S.resolveMediaFireDirect === 'function') {
        if (!o.quietToast) KTB.toast('جاري استخراج رابط التحميل المباشر من MediaFire...');
        const resolvedMf = await S.resolveMediaFireDirect(link.url).catch(() => null);
        if (!resolvedMf) {
          if (!KTB.isAndroid()) {
            KTB.openUrl(link.url);
            KTB.toast('تم فتح صفحة MediaFire للتحميل المباشر في المتصفح');
            return;
          }
          KTB.toast('تعذر استخراج رابط MediaFire المباشر حالياً — جرّب نسخة أخرى أو أعد المحاولة');
          return;
        }
        const mfExt = (resolvedMf.match(/\.(cbr|cbz|pdf|epub|zip|rar)(?:$|\?)/i) || [, ''])[1].toLowerCase();
        link = Object.assign({}, link, {
          url: resolvedMf,
          kind: 'direct',
          format: mfExt || link.format || 'cbr',
          referer: link.url || link.referer || '',
        });
      }
      const canAndroidNativeWebtoon = KTB.isAndroid() && link && link.episodeResolver === 'webtoon' && link.episodeViewerUrl;
      if (link && link.kind === 'cbz_images' && (!Array.isArray(link.imageUrls) || !link.imageUrls.length) && !(o.fastAndroidExtract && canAndroidNativeWebtoon)) {
        if (!o.quietToast) KTB.toast('جاري تجميع صفحات الفصل لتحويلها إلى CBZ أوفلاين...');
        let epImgs = [];
        let epRef = link.referer || book.url || '';
        try {
          if (S && typeof S.extractComicEpisodeImages === 'function') {
            const ex = await S.extractComicEpisodeImages(link, book);
            if (ex && Array.isArray(ex.images)) epImgs = ex.images;
            if (ex && ex.referer) epRef = ex.referer;
          } else if (link.episodeResolver === 'webtoon' && S && typeof S.extractWebtoonEpisodeImages === 'function') {
            epImgs = await S.extractWebtoonEpisodeImages(link.episodeViewerUrl || link.url);
          } else if (link.episodeResolver === 'tapas' && S && typeof S.extractTapasEpisodeImages === 'function') {
            epImgs = await S.extractTapasEpisodeImages(link.episodeViewerUrl || link.url);
          }
        } catch (_) { }
        if (Array.isArray(epImgs) && epImgs.length) {
          link = Object.assign({}, link, { imageUrls: epImgs, referer: epRef });
        } else if (!canAndroidNativeWebtoon && !(KTB.isAndroid() && link.imagesApiUrl)) {
          KTB.toast('الحلقة متاحة للقراءة الفورية داخل مداد');
          openComicInAppReader(book, link);
          return;
        }
      }
      const fmt = (link.format || book.format || 'pdf').split(/[\/,|]/)[0].trim();
      const chapSuffix = link && link.chapterSlug ? ('_' + String(link.chapterSlug).replace(/[^a-z0-9_-]/gi, '').slice(0, 22)) : '';
      const dlTitle = (link && link.dlTitle) || book.title;
      const srcName = (link && link.source) || book.source || '';
      const srcSlug = canonicalSourceKey(srcName, link && link.url) || 'midad';
      const dlId = chapSuffix
        ? (book.id + '_' + fmt + chapSuffix)
        : (book.id + '_' + fmt + '_' + srcSlug);
      state.seenDoneIds.delete(dlId);
      state.seenErrIds.delete(dlId);
      if (srcName) recordCopySource(dlId, dlTitle, srcName, link && link.url);
      saveDlBookMeta(Object.assign({}, book, { title: dlTitle, format: fmt }), dlId);
      cancelDoneBarCleanup(book.id);
      const rowKey = resolveRowProgKey(o, link);
      if (rowKey && book && book.id) state.activeRowKeyByBook.set(book.id, rowKey);
      if (state.prepJobs.has(book.id)) stopPrepProgress(book.id, true);
      const refUrl = link.referer || book.url || '';
      const headers = {};
      if (refUrl) headers.Referer = refUrl;
      if (link.cookie) headers.Cookie = link.cookie;
      const mirrors = Array.isArray(fallbackMirrors)
        ? fallbackMirrors
          .filter(m => m && m.url && m.url !== link.url
            && m.kind !== 'external' && m.kind !== 'webview_dl' && m.kind !== 'web_search_dl'
            && m.kind !== 'scribd_reader' && m.kind !== 'web_reader' && m.kind !== 'cbz_images')
          .slice(0, 3)
          .map(m => ({ url: m.url, referer: m.referer || book.url || '', source: m.source || '' }))
        : [];
      KTB.downloadBook({
        id: dlId,
        bookId: book.id,
        isChapter,
        title: dlTitle,
        url: link.url,
        kind: link.kind || '',
        imagesApiUrl: link.imagesApiUrl || (link.episodeResolver === 'webtoon' ? (link.episodeViewerUrl || '') : ''),
        imageUrls: Array.isArray(link.imageUrls) ? link.imageUrls : undefined,
        format: fmt,
        source: srcName,
        referer: refUrl,
        headers,
        mirrors,
      });
      recordTaste(book, 3);
      if (REC) REC.recordSignal(book, 'download');
      state._lastHomeAlloc = null;
      renderPersonalShelf();
      refreshHeroSafe();
      if (!o.quietToast) {
        KTB.toast('بدأ التحميل السريع في مجلد Midad — سيظهر زر «اقرأ الآن» فور اكتماله (+5 لإشارات الذوق)');
      }
      syncDownloadsFromNative();
    } finally {
      if (!o._fromLockedCaller) releaseBookDlLock(book, link);
    }
  }

  async function downloadWebtoonBatch(book, epLinks, maxCount) {
    if (!book || !Array.isArray(epLinks) || !epLinks.length) return;
    const batch = epLinks.slice(0, Math.max(1, maxCount || 5));
    KTB.toast('جاري جدولة تحميل ' + batch.length + ' حلقات متتالية بصيغة CBZ...');
    for (let i = 0; i < batch.length; i++) {
      await triggerDownload(book, batch[i], [], { fastAndroidExtract: true, quietToast: true });
      if (i < batch.length - 1) await new Promise(r => setTimeout(r, 120));
    }
  }

  function refreshHeroSafe() {
    if (state.homeCat === 'all') {
      renderHero();
      renderHorizonShelf();
      renderTrendingShelf();
    }
  }

  // ------------------------------------------------------------------ Book Detail Modal (+ Like + Similar + Instant Read)
  function renderDetailGenresStrip(book) {
    const strip = $('detailGenresStrip');
    if (!strip || !book) return;
    const catId = inferEffectiveBookCat(book);
    const dir = Array.isArray(CATS.GENRE_DIRECTORY) ? CATS.GENRE_DIRECTORY : [];
    const matching = dir.filter(g => g.catId === catId && g.id !== 'book_series').slice(0, 4);
    const chips = matching.length ? matching : dir.filter(g => g.id !== 'book_series').slice(0, 3);
    const seriesChipHtml = book.seriesName
      ? ('<button type="button" class="gr-genre-link series-chip" data-dseries="' + esc(book.seriesKey || book.seriesName) + '">' + SVG.bookOpen + '<span>' + esc(book.seriesName) + (book.seriesTotal ? (' (' + book.seriesTotal + ' أجزاء بالترتيب)') : ' (كل الأجزاء بالترتيب)') + '</span></button>')
      : '';
    strip.innerHTML = seriesChipHtml + chips.map(g =>
      '<button type="button" class="gr-genre-link" data-dgenre="' + esc(g.id) + '">' + esc(g.name) + '</button>'
    ).join('');
    strip.querySelectorAll('[data-dseries]').forEach(btn => {
      btn.onclick = () => openSeriesInDiscover(btn.dataset.dseries);
    });
    strip.querySelectorAll('[data-dgenre]').forEach(btn => {
      btn.onclick = () => {
        $('bookModal').classList.add('hidden');
        state.currentModalBook = null;
        openGenreInDiscover(btn.dataset.dgenre, 'all');
      };
    });
  }

  async function openBookDetail(rawBook) {
    cancelBgWebSearch();
    if (state._modalAbortCtrl) {
      try { state._modalAbortCtrl.abort(); } catch (_) {}
    }
    const modalAbortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    state._modalAbortCtrl = modalAbortCtrl;
    if (KTB.pushNavGuard) KTB.pushNavGuard('book');
    const book = registerBook(rawBook);
    if (REC) REC.enrichBook(book);
    if (state._detailDwellTimer) {
      clearTimeout(state._detailDwellTimer);
      state._detailDwellTimer = null;
    }
    if (state._linksRenderTimer) {
      clearTimeout(state._linksRenderTimer);
      state._linksRenderTimer = null;
    }
    state._linksRenderSig = '';
    if (KTB.haptic) KTB.haptic('tick');
    const modalGen = ++state.modalGen;
    state.currentModalBook = book;
    state.currentModalLinks = [];
    const mbEl = $('modalBody');
    if (mbEl) mbEl.scrollTop = 0;
    // Defer heavy synchronous localStorage/SQLite writes slightly off initial frame paint
    setTimeout(() => {
      pushHistory(book);
      if (REC && REC.markBookClicked) REC.markBookClicked(book);
      if (REC && REC.recordSequentialView) {
        REC.recordSequentialView(book);
        state._lastHomeAlloc = null;
        _sameCatSimCache.clear();
      }
    }, 60);
    state._detailDwellTimer = setTimeout(() => {
      state._detailDwellTimer = null;
      if (state.modalGen === modalGen && !$('bookModal').classList.contains('hidden') && REC) {
        REC.recordSignal(book, 'browse30s');
        state._lastHomeAlloc = null;
      }
    }, 30000);

    // If opened from Author modal, hide author modal cleanly so detail sits front and crisp
    closeModalSmooth('authorModal', true);
    openModalSmooth('bookModal');
    $('modalTopTitle').textContent = book.title;
    $('modalSave').classList.toggle('on', isBookmarked(book.id));
    $('modalLike').classList.toggle('like-on', isLiked(book.id));
    $('modalSave').onclick = () => {
      toggleBookmark(book);
      $('modalSave').classList.toggle('on', isBookmarked(book.id));
    };
    $('modalLike').onclick = () => {
      toggleLike(book);
      $('modalLike').classList.toggle('like-on', isLiked(book.id));
      renderDetailSimilar(book);
    };
    $('modalCopy').onclick = () => {
      const ca = S && S.cleanAuthorName ? S.cleanAuthorName(book.author) : (book.author || '');
      KTB.copy(book.title + (ca && ca !== 'مؤلف غير محدد' ? (' — ' + ca) : ''));
      KTB.toast('تم نسخ اسم الكتاب والمؤلف');
    };

    const cachedDet = (S && typeof S.peekCachedBookDetails === 'function') ? S.peekCachedBookDetails(book) : null;
    if (cachedDet) {
      if (cachedDet.cover && !book.cover && isSafeCoverForBook(book, cachedDet.cover) && !isLowPriorityScanCover(cachedDet.cover)) {
        book.cover = cachedDet.cover;
        setBookCoverCache(book, cachedDet.cover);
      }
      if (cachedDet.pages && !book.pages) book.pages = cachedDet.pages;
      if (cachedDet.summary && (!book.summary || cachedDet.summary.length > String(book.summary).length + 10)) {
        book.summary = cachedDet.summary;
      }
    }

    const isAr = book.lang === 'ar' || /[\u0600-\u06FF]/.test(book.title || '');
    const [c1, c2] = coverColors(book.title, book.cat, isAr);
    const covUrl = safeBookCoverUrl(book);
    const covEl =
      '<div id="detailCovFallback" class="detail-cover' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:14px;text-align:center;font-weight:800;font-size:13px;background:linear-gradient(150deg,' + c1 + ',' + c2 + ')">'
      + (isAr ? coverInnerHtml(book) : ('<span>' + esc(book.title) + '</span>'))
      + (covUrl
        ? '<img id="detailCovImg" src="' + esc(covUrl) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s" onload="window.__midadImgLoad(this)" onerror="window.__midadImgErr(this)">'
        : '')
      + '</div>';

    const dlMatches = findDownloadedMatches(book);
    const bProg = typeof getBookReadingProgressInfo === 'function' ? getBookReadingProgressInfo(book, dlMatches) : null;
    const readNowLabel = (bProg && bProg.page > 0)
      ? ('قراءة الآن (ص ' + bProg.page + ')')
      : (dlMatches.length > 1
        ? ('قراءة الآن (' + dlMatches.length + ' نسخ)')
        : 'قراءة الآن');
    const cleanAuthor = S.cleanAuthorName(book.author);
    const hasAuthor = cleanAuthor && cleanAuthor !== 'مؤلف غير محدد';
    const liked = isLiked(book.id);
    state._linksExpanded = false;
    state._descExpanded = false;

    let hasExactPdfPages = false;
    let initialPages = String(book.pages || '').replace(/[^\d]/g, '');
    if (dlMatches.length && KTB.getPdfPageCount) {
      setTimeout(() => {
        if (state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id) return;
        for (const dm of dlMatches) {
          if (String(dm.format || '').toLowerCase() === 'pdf' && dm.uri) {
            const pc = KTB.getPdfPageCount(dm.uri);
            if (pc > 0) {
              hasExactPdfPages = true;
              book.pages = String(pc);
              const pgStat = $('detailStatPagesVal');
              const pgBadge = $('detailPagesBadge');
              if (pgStat) pgStat.textContent = book.pages + ' صفحة';
              if (pgBadge) pgBadge.textContent = book.pages + ' صفحة';
              break;
            }
          }
        }
      }, 150);
    }
    if (initialPages) book.pages = initialPages;
    const pagesShort = initialPages ? (initialPages + ' صفحة') : '—';
    const storedGr = (S && typeof S.getStoredGoodreadsQuickMeta === 'function') ? S.getStoredGoodreadsQuickMeta(book) : null;
    const firstPubInfo = getBookFirstEditionInfo(book);
    const initAvg = Number(book.grRating || (storedGr && storedGr.avgRating) || 0);
    const initRatingsCnt = Number(book.grRatingsCount || (storedGr && storedGr.ratingsCount) || 0);
    const curRating = REC && REC.getBookRating ? REC.getBookRating(book) : 0;
    const effCatId = inferEffectiveBookCat(book);
    const effCatObj = CATS.CATEGORIES && CATS.CATEGORIES.find(c => c.id === effCatId);
    const effCatName = (book.subCat || (effCatObj && effCatObj.name) || 'عام');

    const initSummaryTxt = (S && typeof S.ensureArabicSummary === 'function')
      ? S.ensureArabicSummary(book, book.desc || book.summary || '')
      : (book.summary || book.desc || '');
    const starsHtml = [1, 2, 3, 4, 5].map(st => {
      const on = st <= curRating;
      return '<button type="button" class="star-btn ' + (on ? 'on' : '') + '" data-rate="' + st + '" title="تقييم ' + st + ' من 5">' + (on ? SVG.starFill : SVG.starOutline) + '</button>';
    }).join('');
    const rateStatusTxt = curRating >= 4
      ? ('تقييمك: ' + curRating + '/5 (+8 للذوق)')
      : (curRating > 0 && curRating <= 2 ? ('تقييمك: ' + curRating + '/5 (تم تعديل الذوق)') : (curRating ? ('تقييمك: ' + curRating + '/5') : 'قيّم الكتاب'));
    const curShelf = getBookShelfStatus(book);

    const resumeBannerHtml = (bProg && bProg.pct > 0)
      ? ('<div class="detail-resume-banner">'
        + '<div class="detail-resume-txt">توقفت عند ص ' + bProg.page + ' من ' + bProg.totalPages + ' (' + bProg.pct + '%) · متبقي ' + bProg.remainingPages + ' ص</div>'
        + '<div class="detail-resume-bar"><span style="width:' + bProg.pct + '%"></span></div>'
        + '</div>')
      : '';

    $('modalBody').innerHTML =
      '<div class="gr-detail-hero luxury-detail-hero" style="--hero-c1:' + c1 + ';--hero-c2:' + c2 + '">'
      + '<div class="detail-showcase-grid single-col">'
      + covEl
      + '</div>'
      + '<button type="button" class="gr-series-line' + (book.seriesName || book.series ? ' clickable' : ' hidden') + '" id="detailSeriesLine">'
      + esc(book.seriesName ? (book.seriesName + (book.seriesPart ? (' • الجزء ' + book.seriesPart + (book.seriesTotal ? (' من ' + book.seriesTotal) : '')) : '') + ' — عرض السلسلة كاملة ‹') : (book.series || ''))
      + '</button>'
      + '<h2 class="gr-book-title">' + esc(book.title) + '</h2>'
      + '<div class="gr-author-row">'
      + (hasAuthor
        ? ('<button type="button" id="detailAuthorChip" class="gr-author-btn"><span>' + esc(cleanAuthor) + '</span>'
          + '<span class="gr-verified-seal' + (book.isGoodreadsAuthor ? '' : ' hidden') + '" id="detailVerifiedBadge" title="مؤلف موثق">' + SVG.verifiedAuthor + '</span></button>')
        : ('<span style="font-size:13.5px;color:var(--muted)">' + esc(book.author || '') + '</span>'))
      + '</div>'
      + '<div class="detail-stat-strip">'
      + '<div class="detail-stat-cell"><strong id="detailStatPagesVal">' + esc(pagesShort) + '</strong><span>الصفحات</span></div>'
      + '<div class="detail-stat-sep" aria-hidden="true"></div>'
      + '<button type="button" id="detailJumpRateBtn" class="detail-stat-cell detail-stat-btn"><strong id="detailHeroAvg">' + (initAvg > 0 ? ('★ ' + initAvg.toFixed(2)) : '★ قيّم') + '</strong><span id="detailHeroCounts">' + esc(initRatingsCnt > 0 ? (formatCompactCount(initRatingsCnt) + ' تقييم') : 'التقييم العام') + '</span></button>'
      + '<div class="detail-stat-sep" aria-hidden="true"></div>'
      + '<div class="detail-stat-cell"><strong id="detailStatFirstPubVal">' + esc(firstPubInfo.shortLabel || '—') + '</strong><span>أول طبعة</span></div>'
      + '<div class="detail-stat-sep" aria-hidden="true"></div>'
      + '<div class="detail-stat-cell"><strong>' + esc(effCatName) + '</strong><span>' + esc((book.format || 'pdf').toUpperCase()) + '</span></div>'
      + '</div>'
      + resumeBannerHtml
      + '<div class="gr-cta-stack">'
      + '<div class="gr-split-pill primary">'
      + (dlMatches.length
        ? '<button type="button" id="detailReadNowBtn" class="gr-split-main">' + SVG.bookOpen + '<span>' + esc(readNowLabel) + '</span></button>'
        : '<button type="button" id="detailQuickDlBtn" class="gr-split-main">' + SVG.download + '<span>تحميل الآن</span></button>')
      + '<button type="button" id="detailLinksDropBtn" class="gr-split-drop" title="عرض كل المصادر">' + SVG.chevronDown + '</button>'
      + '</div>'
      + '<div class="detail-quick-pills-row">'
      + '<div class="gr-split-pill outline compact-shelf-pill">'
      + '<button type="button" id="detailShelfMainBtn" class="gr-split-main"><span id="detailShelfLabel">' + esc(shelfLabelAr(curShelf)) + '</span></button>'
      + '<button type="button" id="detailShelfDropBtn" class="gr-split-drop">' + SVG.chevronDown + '</button>'
      + '</div>'
      + '<button type="button" id="detailLikeBtn" class="btn ' + (liked ? 'like' : 'glass') + ' sm">' + (liked ? SVG.heartFill : SVG.heart) + '<span>' + (liked ? 'أعجبني' : 'إعجاب') + '</span></button>'
      + '<button type="button" id="detailSearchAll" class="btn glass sm">' + SVG.sparkle + '<span>نسخ أخرى</span></button>'
      + '</div>'
      + '<div class="gr-shelf-menu hidden" id="detailShelfMenu">'
      + '<button type="button" class="gr-shelf-opt' + (curShelf === 'want' ? ' on' : '') + '" data-shelf="want"><span>أرغب في قراءته</span><span>' + (curShelf === 'want' ? '✓' : '') + '</span></button>'
      + '<button type="button" class="gr-shelf-opt' + (curShelf === 'reading' ? ' on' : '') + '" data-shelf="reading"><span>قيد القراءة حالياً</span><span>' + (curShelf === 'reading' ? '✓' : '') + '</span></button>'
      + '<button type="button" class="gr-shelf-opt' + (curShelf === 'read' ? ' on' : '') + '" data-shelf="read"><span>أتممت قراءته</span><span>' + (curShelf === 'read' ? '✓' : '') + '</span></button>'
      + (curShelf ? '<button type="button" class="gr-shelf-opt" data-shelf=""><span>إزالة من رفوفي</span><span>×</span></button>' : '')
      + '</div>'
      + '</div></div>'
      + '<div class="gr-rate-strip" id="detailRateBox">'
      + '<div class="star-rating-row" id="detailStarRow">' + starsHtml + '</div>'
      + '<span class="gr-rate-caption" id="detailRateStatus">' + esc(rateStatusTxt) + '</span>'
      + '<button type="button" id="detailDismissBtn" class="link-btn" style="margin-inline-start:auto">غير مناسب لي</button>'
      + '</div>'
      + '<div class="gr-synopsis-sec editorial-excerpt">'
      + '<div class="gr-synopsis-head"><h3 class="gr-synopsis-title">مقتطف ونبذة</h3><span class="gr-synopsis-meta" id="detailPagesBadge">' + esc(pagesShort) + '</span></div>'
      + '<p id="detailDesc" class="detail-desc clamped">' + esc(initSummaryTxt || 'جاري جلب الوصف وروابط التحميل...') + '</p>'
      + '<button type="button" id="detailDescToggle" class="detail-desc-more hidden"><span>عرض المزيد</span>' + SVG.chevronDown + '</button>'
      + '<div id="detailGenresStrip" class="gr-genres-strip"></div>'
      + '</div>'
      + '<div class="dl-links-box" id="detailLinksBox"><div class="m-skel m-skel-dl-row"></div><div class="m-skel m-skel-dl-row"></div><div style="font-size:12px;color:var(--muted);margin-top:4px">جاري تجهيز روابط التحميل المباشرة...</div></div>'
      + '<div id="detailSimilarBox"><div class="m-skel-hub" style="margin-top:16px"><div class="m-skel m-skel-title"></div><div class="m-skel-pockets"><div class="m-skel m-skel-pocket"></div><div class="m-skel m-skel-pocket"></div><div class="m-skel m-skel-pocket"></div></div></div></div>';

    renderDetailGenresStrip(book);
    if ($('modalBody')) {
      $('modalBody').scrollTop = 0;
      requestAnimationFrame(() => { if ($('modalBody')) $('modalBody').scrollTop = 0; });
    }

    if ($('detailSeriesLine') && (book.seriesKey || book.seriesName || book.series)) {
      $('detailSeriesLine').onclick = () => openSeriesInDiscover(book.seriesKey || book.seriesName || book.series);
    }

    if ($('detailLinksDropBtn') && $('detailLinksBox')) {
      $('detailLinksDropBtn').onclick = () => $('detailLinksBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if ($('detailShelfMainBtn') && $('detailShelfMenu')) {
      const toggleShelfMenu = () => $('detailShelfMenu').classList.toggle('hidden');
      $('detailShelfMainBtn').onclick = toggleShelfMenu;
      if ($('detailShelfDropBtn')) $('detailShelfDropBtn').onclick = toggleShelfMenu;
      $('detailShelfMenu').querySelectorAll('[data-shelf]').forEach(opt => {
        opt.onclick = () => {
          const nextShelf = opt.dataset.shelf || '';
          setBookShelfStatus(book, nextShelf);
          if ($('detailShelfLabel')) $('detailShelfLabel').textContent = shelfLabelAr(nextShelf);
          $('detailShelfMenu').querySelectorAll('[data-shelf]').forEach(x => {
            const on = (x.dataset.shelf || '') === nextShelf && nextShelf !== '';
            x.classList.toggle('on', on);
            const marks = x.querySelectorAll('span');
            if (marks.length >= 2 && x.dataset.shelf) marks[1].textContent = on ? '✓' : '';
          });
          $('detailShelfMenu').classList.add('hidden');
          KTB.toast(nextShelf ? ('تم الحفظ في: ' + shelfLabelAr(nextShelf)) : 'تمت الإزالة من رفوفك');
        };
      });
    }
    if ($('detailJumpRateBtn') && $('detailRateBox')) {
      $('detailJumpRateBtn').onclick = () => $('detailRateBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if ($('detailStarRow')) {
      $('detailStarRow').querySelectorAll('.star-btn').forEach(sb => {
        sb.onclick = () => {
          const stars = Number(sb.dataset.rate) || 0;
          if (REC && REC.setBookRating) REC.setBookRating(book, stars, isLiked(book.id));
          if (stars >= 4) recordTaste(book, 4);
          $('detailStarRow').querySelectorAll('.star-btn').forEach(btn => {
            const on = Number(btn.dataset.rate) <= stars;
            btn.classList.toggle('on', on);
            btn.innerHTML = on ? SVG.starFill : SVG.starOutline;
          });
          if ($('detailRateStatus')) {
            $('detailRateStatus').textContent = stars >= 4
              ? ('تقييمك: ' + stars + '/5 (+8 للذوق)')
              : (stars <= 2 ? ('تقييمك: ' + stars + '/5 (تم تعديل الذوق)') : ('تقييمك: ' + stars + '/5'));
          }
          refreshRecommendationShelves();
          KTB.toast(stars >= 4 ? 'شكراً لتقييمك (' + stars + '/5) — تم تعزيز الترشيحات المشابهة' : 'تم حفظ تقييمك');
        };
      });
    }
    if (!initAvg && S && typeof S.resolveGoodreadsQuickMeta === 'function') {
      setTimeout(() => {
        if (state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id || book.grRating > 0) return;
        S.resolveGoodreadsQuickMeta(book, { priority: 'high' }).then(meta => {
          if (!meta || state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id) return;
          if (meta.avgRating > 0) {
            book.grRating = meta.avgRating;
            book.grRatingsCount = meta.ratingsCount || book.grRatingsCount || 0;
            if ($('detailHeroAvg')) $('detailHeroAvg').textContent = '★ ' + Number(meta.avgRating).toFixed(2);
            if ($('detailHeroCounts') && meta.ratingsCount) {
              $('detailHeroCounts').textContent = formatCompactCount(meta.ratingsCount) + ' تقييم Goodreads';
            }
            if ($('detailSeriesLine') && meta.series) {
              $('detailSeriesLine').textContent = meta.series;
              $('detailSeriesLine').classList.remove('hidden');
            }
            applyGrMetaToCardDom(book);
          }
        }).catch(() => {});
      }, 240);
    }
    if (!firstPubInfo.year && S && typeof S.resolveFirstEditionDate === 'function') {
      setTimeout(() => {
        if (state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id) return;
        S.resolveFirstEditionDate(book, { priority: 'high' }).then(info => {
          if (state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id) return;
          if (info && info.year) {
            if ($('detailStatFirstPubVal')) $('detailStatFirstPubVal').textContent = info.shortAr || (info.year + ' م');
            applyGrMetaToCardDom(book);
          }
        }).catch(() => {});
      }, 180);
    }

    if ($('detailDismissBtn')) {
      $('detailDismissBtn').onclick = () => {
        if (REC && REC.dismissRecommendation) REC.dismissRecommendation(book);
        $('bookModal').classList.add('hidden');
        if (state._detailDwellTimer) { clearTimeout(state._detailDwellTimer); state._detailDwellTimer = null; }
        state.modalGen = (state.modalGen || 0) + 1;
        state.currentModalBook = null;
        refreshRecommendationShelves();
        KTB.toast('تم إخفاء الكتاب وتقليل ترشيحاته المشابهة');
      };
    }

    if ($('detailReadNowBtn')) $('detailReadNowBtn').onclick = () => openReadOrPickCopy(book);
    if ($('detailQuickDlBtn')) $('detailQuickDlBtn').onclick = () => quickDownloadBook(book, $('detailQuickDlBtn'));
    if ($('detailComicReadBtn')) $('detailComicReadBtn').onclick = () => openComicInAppReader(book, null, state.currentModalLinks);
    if ($('detailAuthorChip')) $('detailAuthorChip').onclick = () => openAuthorHub(book.author);
    $('detailLikeBtn').onclick = () => {
      toggleLike(book);
      const now = isLiked(book.id);
      $('modalLike').classList.toggle('like-on', now);
      $('detailLikeBtn').className = 'btn ' + (now ? 'like' : 'glass') + ' sm';
      $('detailLikeBtn').innerHTML = (now ? SVG.heartFill : SVG.heart) + '<span>' + (now ? 'أعجبني' : 'إعجاب') + '</span>';
      renderDetailSimilar(book);
    };
    $('detailSearchAll').onclick = () => {
      $('bookModal').classList.add('hidden');
      const sq = book.query || (book.title + ' ' + (hasAuthor ? cleanAuthor : ''));
      $('q').value = sq;
      runSearch(sq);
    };

    // Defer bottom Similar shelf past open animation frame for 60fps open
    setTimeout(() => {
      if (state.modalGen === modalGen && state.currentModalBook && state.currentModalBook.id === book.id) {
        renderDetailSimilar(book);
      }
    }, 240);

    const boxEl = $('detailLinksBox');
    if (boxEl) {
      boxEl.innerHTML =
        '<div id="detailLinksList">'
        + '<div class="midad-live-loader">'
        + '<div class="midad-live-head"><span class="midad-live-dot" aria-hidden="true"></span>'
        + '<div class="midad-live-copy"><strong>جاري فحص المكتبات وتجهيز أسرع النسخ...</strong>'
        + '<span id="detailLivePhaseTxt">جاري البحث المتوازي في المكتبات العربية والأرشيف العالمي</span></div></div>'
        + '<div class="m-skel m-skel-dl-row"></div><div class="m-skel m-skel-dl-row"></div>'
        + '</div></div>';
    }

    function applyDetailCover(url) {
      if (!isSafeCoverForBook(book, url)) return;
      if (isLowPriorityScanCover(url) && book.cover && !isLowPriorityScanCover(book.cover)) return;
      if (state.modalGen !== modalGen) return;
      book.cover = url;
      if (!isLowPriorityScanCover(url)) setBookCoverCache(book, url);
      applyCoverToCardDom(book.id, url);
      const wrap = $('detailCovFallback');
      if (!wrap) return;
      let img = $('detailCovImg');
      if (!img) {
        img = document.createElement('img');
        img.id = 'detailCovImg';
        img.alt = '';
        img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s';
        img.onload = function () { window.__midadImgLoad(this); };
        img.onerror = function () { window.__midadImgErr(this); };
        wrap.appendChild(img);
      }
      if (img.src !== url) img.src = url;
    }

    if ((!covUrl || isLowPriorityScanCover(covUrl)) && S && typeof S.resolveBookCover === 'function') {
      COVER_MISS.delete(book.id);
      S.resolveBookCover(book, { force: true, priority: 'high' }).then(applyDetailCover).catch(() => {});
    }

    function updateDetailDesc(text) {
      const descEl = $('detailDesc');
      const togBtn = $('detailDescToggle');
      if (!descEl) return;
      const finalTxt = (S && typeof S.ensureArabicSummary === 'function')
        ? S.ensureArabicSummary(book, text)
        : (text || '');
      if (descEl.textContent === finalTxt) return;
      descEl.textContent = finalTxt;
      descEl.classList.toggle('clamped', !state._descExpanded);
      if (!togBtn) return;
      togBtn.onclick = () => {
        state._descExpanded = !state._descExpanded;
        descEl.classList.toggle('clamped', !state._descExpanded);
        togBtn.classList.toggle('open', state._descExpanded);
        togBtn.querySelector('span').textContent = state._descExpanded ? 'عرض أقل' : 'عرض المزيد';
      };
      requestAnimationFrame(() => {
        if (state.modalGen !== modalGen) return;
        const wasExpanded = !descEl.classList.contains('clamped');
        if (wasExpanded) descEl.classList.add('clamped');
        const overflows = descEl.scrollHeight > descEl.clientHeight + 4;
        if (wasExpanded) descEl.classList.remove('clamped');
        togBtn.classList.toggle('hidden', !overflows);
        togBtn.classList.toggle('open', state._descExpanded);
        togBtn.querySelector('span').textContent = state._descExpanded ? 'عرض أقل' : 'عرض المزيد';
      });
    }
    requestAnimationFrame(() => {
      if (state.modalGen === modalGen) updateDetailDesc(initSummaryTxt || 'جاري جلب الوصف وروابط التحميل...');
    });

    const renderDebounceMs = 65;
    function scheduleRenderLinks(links, stillLoading, phase) {
      const arr = Array.isArray(links) ? links : [];
      const hasRenderedRows = Boolean($('detailLinksList') && $('detailLinksList').querySelector('.dl-link-row'));
      if (!stillLoading || !arr.length || !hasRenderedRows) {
        if (state._linksRenderTimer) {
          clearTimeout(state._linksRenderTimer);
          state._linksRenderTimer = null;
        }
        renderResolvedLinksBox(book, arr, stillLoading, phase);
        return;
      }
      if (state._linksRenderTimer) clearTimeout(state._linksRenderTimer);
      state._linksRenderTimer = setTimeout(() => {
        state._linksRenderTimer = null;
        if (state.modalGen !== modalGen) return;
        renderResolvedLinksBox(book, state.currentModalLinks || arr, true, phase);
      }, renderDebounceMs);
    }

    if (cachedDet && Array.isArray(cachedDet.links) && cachedDet.links.length) {
      state.currentModalLinks = cachedDet.links.slice();
      renderResolvedLinksBox(book, state.currentModalLinks, false, 'cache');
      const qBtn = $('detailQuickDlBtn');
      if (qBtn && !qBtn.disabled && !isBookDownloadBusy(book, null)) {
        const bestDirect = orderDownloadLinks(state.currentModalLinks.filter(isDirectDownloadLink), book)[0];
        if (bestDirect) {
          const sp = qBtn.querySelector('span');
          if (sp) sp.textContent = 'تحميل الآن (' + (bestDirect.source || 'مباشر') + ' · ' + String(bestDirect.format || 'pdf').toUpperCase() + ')';
        }
      }
    } else {
      requestAnimationFrame(() => {
        if (state.modalGen !== modalGen) return;
        S.aggregateBookLinks(book, (prog) => {
          if (state.modalGen !== modalGen) return;
          if (Array.isArray(prog.links)) state.currentModalLinks = prog.links.slice();
          if (prog.summary) updateDetailDesc(prog.summary);
          if (prog.pages && !hasExactPdfPages) {
            book.pages = prog.pages;
            if (REC && REC.enrichBook) REC.enrichBook(book);
          }
          const pgStat = $('detailStatPagesVal');
          const pgBadge = $('detailPagesBadge');
          if (book.pages) {
            if (pgStat) pgStat.textContent = book.pages + ' صفحة';
            if (pgBadge) pgBadge.textContent = book.pages + ' صفحة';
          }
          if (prog.cover) applyDetailCover(prog.cover);
          const qBtn = $('detailQuickDlBtn');
          if (qBtn && !qBtn.disabled && !qBtn.classList.contains('has-prog') && !isBookDownloadBusy(book, null) && Array.isArray(prog.links)) {
            const bestDirect = orderDownloadLinks(prog.links.filter(isDirectDownloadLink), book)[0];
            if (bestDirect) {
              const sp = qBtn.querySelector('span');
              if (sp) sp.textContent = 'تحميل الآن (' + (bestDirect.source || 'مباشر') + ' · ' + String(bestDirect.format || 'pdf').toUpperCase() + ')';
            }
          }
          scheduleRenderLinks(prog.links, !prog.done, prog.phase);
        }, modalAbortCtrl ? { signal: modalAbortCtrl.signal } : undefined);
      });
    }
  }

  function sourcePillClass(src) {
    const s = String(src || '').toLowerCase();
    if (s.includes('تيليجرام') || s.includes('telegram')) return 'tg';
    if (s.includes('أرشيف') || s.includes('archive') || s.includes('وقفي') || s.includes('hal') || s.includes('ألوكة')) return 'arch';
    if (s.includes('هنداوي') || s.includes('ويكي') || s.includes('libgen') || s.includes('eric') || s.includes('doaj') || s.includes('المكتبة العامة')) return 'hind';
    return '';
  }

  async function searchTelegramChipInApp(handle, queryText, book, isBot) {
    const cleanH = S.sanitizeTelegramHandle(handle);
    if (!cleanH || !book) return;
    const modalGen = state.modalGen;
    const cleanQ = S.cleanSearchTitle(queryText || book.title || '');
    const listHost = $('detailLinksList') || $('detailLinksBox');
    if (listHost) {
      listHost.innerHTML = '<span class="spin"></span><span>جاري البحث والتحميل المباشر من @' + esc(cleanH) + ' داخل مداد...</span>';
    }
    const collected = [];
    const seen = new Set();
    const pushUnique = (arr) => {
      (arr || []).forEach((l) => {
        if (!l || !l.url || l.kind === 'external' || seen.has(l.url)) return;
        seen.add(l.url);
        collected.push(Object.assign({}, l, { source: 'تيليجرام @' + cleanH }));
      });
    };

    let hits = [];
    try {
      if (isBot && S.getMtprotoConfig && S.getMtprotoConfig().url && typeof S.fetchViaTelegramBot === 'function') {
        const botRes = await S.fetchViaTelegramBot(book, { bot: cleanH, format: getPreferredFormat() }).catch(() => ({ ok: false }));
        if (botRes && botRes.ok && Array.isArray(botRes.links)) pushUnique(botRes.links);
      }
      if (!collected.some(l => isDirectDownloadLink(l))) {
        const targetChannels = isBot ? undefined : [cleanH];
        hits = await S.searchTelegramChannels(cleanQ, targetChannels
          ? { channels: targetChannels, maxChannels: 1, limitPerCh: 6 }
          : { lang: /[\u0600-\u06FF]/.test(book.title || '') ? 'ar' : 'en', maxChannels: 12, limitPerCh: 3 }).catch(() => []);
        const firstBatch = await Promise.allSettled(
          hits.slice(0, 4).map(h => S.withTimeout(S.resolveTelegramPost(h, { skipFallbackMirrors: false }), 4500, { links: [] }))
        );
        firstBatch.forEach(s => { if (s.status === 'fulfilled' && s.value) pushUnique(s.value.links); });
      }
      if (!collected.some(l => isDirectDownloadLink(l))) {
        const mirrors = S.findDirectMirrorsForBook
          ? await S.findDirectMirrorsForBook(cleanQ, book.author || '', book.lang || 'ar').catch(() => [])
          : [];
        pushUnique(mirrors);
      }
    } catch (_) {}

    if (state.modalGen !== modalGen || !state.currentModalBook || state.currentModalBook.id !== book.id) return;
    const directHits = collected.filter(isDirectDownloadLink);
    const prev = Array.isArray(state.currentModalLinks) ? state.currentModalLinks : [];
    const merged = [...directHits, ...prev.filter(x => x && !directHits.some(d => d.url === x.url))];
    state.currentModalLinks = merged;
    renderResolvedLinksBox(book, merged.length ? merged : prev, false, 'تيليجرام');

    if (await resolveAndDownloadTelegramBook(book, {
      source: 'تيليجرام @' + cleanH,
      channel: cleanH,
      docName: cleanQ,
      postUrl: (hits && hits[0] && hits[0].url) || '',
    }, directHits)) {
      return;
    }
    KTB.toast('لم يتوفر رابط تحميل مباشر في @' + cleanH + ' — جرّب قناة أو مصدراً آخر من القائمة');
  }

  function renderModalTelegramStrip(book) {
    const host = $('detailTgStrip');
    if (!host) return;
    const cleanQ = S.cleanSearchTitle(book.title);
    const preset = Array.isArray(CATS.TELEGRAM_HUB) ? CATS.TELEGRAM_HUB : [];
    const custom = getCustomTelegramList().map(c => {
      const h = typeof c === 'string' ? c : (c && c.handle ? c.handle : '');
      return {
        handle: h,
        name: (c && c.name) || ('@' + h),
        kind: String(h).toLowerCase().includes('bot') ? 'bot' : 'custom',
        cat: (c && c.cat) || 'all',
        webSearch: typeof (c && c.webSearch) === 'boolean' ? c.webSearch : true,
      };
    }).filter(x => x.handle);
    const bookIsEn = book.lang === 'en' || (!/[\u0600-\u06FF]/.test(book.title || '') && /[a-zA-Z]{3,}/.test(book.title || ''));
    const isEnCh = (x) => Boolean(x && /^[a-zA-Z0-9_]+$/.test(x.handle || '') && /books|ebook|history|python|usmle|resident|medical|ai_/i.test(x.handle || ''));
    const orderedPreset = preset.filter(x => x.kind !== 'bot' && x.webSearch);
    const picks = [
      ...custom.filter(x => x.cat === book.cat),
      ...custom.filter(x => x.cat !== book.cat),
      ...orderedPreset.filter(x => x.cat === book.cat && isEnCh(x) === bookIsEn),
      ...orderedPreset.filter(x => x.cat === book.cat && isEnCh(x) !== bookIsEn),
      ...orderedPreset.filter(x => x.cat !== book.cat && isEnCh(x) === bookIsEn),
      ...orderedPreset.filter(x => x.cat !== book.cat && isEnCh(x) !== bookIsEn),
      ...preset.filter(x => x.kind === 'bot'),
    ];
    const seenH = new Set();
    const uniquePicks = picks.filter(x => {
      if (!x.handle || seenH.has(x.handle)) return false;
      seenH.add(x.handle);
      return true;
    }).slice(0, 12);

    host.innerHTML =
      '<div class="tg-modal-box">'
      + '<div class="tg-modal-head">'
      + '<span style="display:inline-flex;align-items:center;gap:6px">' + SVG.telegram + '<span>بحث وتحميل مباشر من قنوات تيليجرام داخل مداد</span></span>'
      + '<button type="button" class="btn glass sm" id="tgSearchAllBtn">بحث داخل كل القنوات</button>'
      + '</div>'
      + '<div class="tg-chip-row">'
      + uniquePicks.map(p =>
        '<button type="button" class="tg-chip-btn" data-tg-book="' + esc(p.handle) + '" data-tg-bot="' + (p.kind === 'bot' ? '1' : '0') + '">'
        + SVG.telegram + '<span>' + esc(p.name) + ' (@' + esc(p.handle) + ')</span></button>'
      ).join('')
      + '</div></div>';

    host.querySelectorAll('[data-tg-book]').forEach(btn => {
      btn.onclick = () => searchTelegramChipInApp(btn.dataset.tgBook, cleanQ, book, btn.dataset.tgBot === '1');
    });
    const scanAll = $('tgSearchAllBtn');
    if (scanAll) {
      scanAll.onclick = () => {
        $('bookModal').classList.add('hidden');
        switchTab('search');
        $('sourceScope').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.scope === 'telegram'));
        state.searchScope = 'telegram';
        $('q').value = cleanQ;
        runSearch(cleanQ);
      };
    }
  }

  function renderResolvedLinksBox(book, links, stillLoading, activePhase) {
    const listHost = $('detailLinksList') || $('detailLinksBox');
    if (!listHost) return;
    links = Array.isArray(links) ? links.filter(l => l && l.kind !== 'web_search_dl') : [];
    if ((!links || !links.length) && stillLoading) {
      const phaseEl = $('detailLivePhaseTxt');
      if (phaseEl && activePhase) {
        phaseEl.textContent = 'تم فحص ' + activePhase + ' — جاري مطابقة النسخ المباشرة...';
      }
      return;
    }
    const canTgBot = Boolean(S && S.getMtprotoConfig && S.getMtprotoConfig().url);
    const mtBotHandle = (S && S.getMtprotoConfig && S.getMtprotoConfig().bot) || 'GedoLibrary_bot';
    const tgBotBtnHtml = canTgBot
      ? ('<button type="button" id="btnFetchTgBot" class="btn glass sm">' + SVG.telegram + '<span>جلب مباشر من @' + esc(mtBotHandle) + '</span></button>')
      : '';
    const bindTgBotBtn = () => {
      const b = $('btnFetchTgBot');
      if (!b || !canTgBot) return;
      b.onclick = async () => {
        b.disabled = true;
        b.textContent = 'جاري الطلب من البوت...';
        startPrepProgress(book, 'تيليجرام @' + mtBotHandle, 'جاري إرسال طلب الكتاب إلى @' + mtBotHandle + ' واستلام الملف داخل مداد...', {
          engId: 'tg_bot',
          linkUrl: 'tg_bot://' + mtBotHandle,
        });
        const res = await S.fetchViaTelegramBot(book, { bot: mtBotHandle, format: getPreferredFormat() }).catch(() => ({ ok: false }));
        b.disabled = false;
        if (b.isConnected) b.innerHTML = SVG.telegram + '<span>جلب مباشر من @' + esc(mtBotHandle) + '</span>';
        if (res && res.ok && res.links && res.links.length) {
          const hit = res.links[0];
          applyWebSolveOutcome(book, Object.assign({}, hit, { source: hit.source || ('تيليجرام @' + mtBotHandle) }), Object.assign({ ok: true }, hit), []);
          return;
        }
        stopPrepProgress(book.id, false);
        if (res && res.error === 'cancelled') KTB.toast('تم إلغاء الطلب من تيليجرام');
        else if (res && res.error === 'TG_AUTH') KTB.toast('سجّل دخولك لتيليجرام داخل النافذة أولاً ثم أعد المحاولة');
        else KTB.toast('لم يرسل البوت ملفاً لهذا العنوان أو تعذر الوصول — جرب اسماً أوضح أو فعّل خادم MTProto من الإعدادات');
      };
    };

    if (!links || !links.length) {
      listHost.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">'
        + '<span style="font-size:13px;color:var(--muted)">لم تتوفر مصادر تحميل مباشرة لهذا الكتاب حالياً.</span>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tgBotBtnHtml + '<button id="btnFallbackSearch" class="btn emerald sm">بحث في كل المصادر</button></div></div>';
      $('btnFallbackSearch').onclick = () => $('detailSearchAll').click();
      bindTgBotBtn();
      return;
    }

    let sortedLinks = orderDownloadLinks(links, book);

    function selectTopLinks(allSorted, limit) {
      if (allSorted.length <= limit) return allSorted;
      const picked = [];
      const seen = new Set();
      const srcCounts = {};
      const addItem = (item) => {
        if (!item || !item.url) return false;
        const dk = (item.kind || 'direct') + '|' + (item.chapterSlug || '') + '|' + item.url;
        if (seen.has(dk)) return false;
        seen.add(dk);
        picked.push(item);
        const key = String(item.source || '').toLowerCase();
        srcCounts[key] = (srcCounts[key] || 0) + 1;
        return true;
      };

      const bestDirect = allSorted.find(isDirectDownloadLink);
      if (bestDirect) addItem(bestDirect);

      const comicStreamItem = allSorted.find(l => l && (l.kind === 'comic_stream' || l.kind === 'web_reader'));
      if (comicStreamItem) addItem(comicStreamItem);

      // Keep diverse sources in Top 5: up to 2 Telegram links when non-Telegram sources exist
      const hasNonTgLinks = allSorted.some(l => l && !/تيليجرام|telegram/i.test(l.source || ''));
      allSorted.filter(l => l && /تيليجرام|telegram/i.test(l.source || '')).slice(0, hasNonTgLinks ? 2 : 6).forEach(addItem);

      const scribdItem = allSorted.find(isScribdDownloadLink);
      const nonScribdPool = allSorted.filter(l => !isScribdDownloadLink(l) && !(l && (l.kind === 'web_reader' || l.kind === 'comic_stream')));
      const targetNonScribd = scribdItem ? (limit - 1) : limit;

      // Prioritize unique sources (1 best link per source) before allowing duplicates
      for (const l of nonScribdPool) {
        if (picked.length >= targetNonScribd) break;
        const dk = (l.kind || 'direct') + '|' + (l.chapterSlug || '') + '|' + l.url;
        if (seen.has(dk)) continue;
        const k = String(l.source || '').toLowerCase();
        if ((srcCounts[k] || 0) >= 1) continue;
        addItem(l);
      }
      for (const l of nonScribdPool) {
        if (picked.length >= targetNonScribd) break;
        const dk = (l.kind || 'direct') + '|' + (l.chapterSlug || '') + '|' + l.url;
        if (seen.has(dk)) continue;
        const k = String(l.source || '').toLowerCase();
        if ((srcCounts[k] || 0) >= 2) continue;
        addItem(l);
      }
      for (const l of nonScribdPool) {
        if (picked.length >= targetNonScribd) break;
        addItem(l);
      }
      if (scribdItem && picked.length < limit) addItem(scribdItem);
      return orderDownloadLinks(picked, book);
    }

    const nonExtLinks = sortedLinks.filter(l => l && l.kind !== 'external');
    if (nonExtLinks.length) {
      sortedLinks = nonExtLinks;
    } else if (sortedLinks.length) {
      sortedLinks = [{
        source: sortedLinks[0].source || book.source || 'مداد',
        label: 'بحث وجلب نسخة للتحميل داخل مداد',
        format: book.format || 'pdf',
        kind: 'inapp_resolve',
      }];
    }
    const TOP_LINKS_LIMIT = 5;
    const hasMore = sortedLinks.length > TOP_LINKS_LIMIT;
    const expanded = !!state._linksExpanded;
    const shownLinks = (hasMore && !expanded) ? selectTopLinks(sortedLinks, TOP_LINKS_LIMIT) : sortedLinks;
    const directFallbacks = sortedLinks.filter(isDirectDownloadLink);
    const activeJob = findActiveDownloadJob(book);
    const ownedNow = findDownloadedMatches(book).filter(v => v && !v.isCloudOnly);
    const ownedSig = ownedNow.map(m => (m.uri || '') + ':' + (m.sourceName || '')).join('|');
    const renderSig = [
      book.id,
      stillLoading ? '1' : '0',
      expanded ? '1' : '0',
      sortedLinks.length,
      shownLinks.map(l => (l.url || '') + '|' + (l.kind || '') + '|' + (l.chapterSlug || '')).join(','),
      activeJob ? (activeJob.phaseText || '') + ':' + getDisplayDownloadPct(activeJob) : '',
      ownedSig,
      (isAndroid && isNoorAccountConnected()) ? 'n1' : 'n0',
    ].join('::');
    if (renderSig === state._linksRenderSig && listHost.querySelector('.dl-link-row')) return;
    state._linksRenderSig = renderSig;
    const friendlyPhase = (activePhase && !/^(seed|merged|primary|cache|pages)$/i.test(String(activePhase)))
      ? (' (' + esc(activePhase) + ')')
      : '';
    const headStatus = stillLoading
      ? (' <span class="dl-live-scan-pill"><span class="spin sm"></span><span>جاري فحص باقي المكتبات' + friendlyPhase + '...</span></span>')
      : '';

    const cbzEps = sortedLinks.filter(l => l && l.kind === 'cbz_images');
    const batchBtnHtml = cbzEps.length >= 2
      ? ('<button type="button" id="btnWtBatchDl" class="btn emerald sm" style="margin-inline-start:auto">' + SVG.download + '<span>تحميل أول ' + Math.min(5, cbzEps.length) + ' فصول CBZ</span></button>')
      : '';

    listHost.innerHTML = '<div class="dl-links-head" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span>النسخ والروابط المتوفرة (' + sortedLinks.length + ')</span>' + headStatus + batchBtnHtml + '</div>'
      + shownLinks.map((l, idx) => {
        const srcName = l.source || book.source || 'مكتبة';
        const pillCls = sourcePillClass(srcName);
        const isExt = l.kind === 'external';
        const isWv = l.kind === 'webview_dl';
        const isWsDl = l.kind === 'web_search_dl';
        const isTgDirect = l.kind === 'tg_direct';
        const isScribdReader = l.kind === 'scribd_reader';
        const isComicStream = l.kind === 'comic_stream' || l.kind === 'web_reader';
        const isCbzEp = l.kind === 'cbz_images';
        const isInAppResolve = l.kind === 'inapp_resolve';
        const isBest = idx === 0 && !isExt && !isWv && !isWsDl && !isTgDirect && !isScribdReader && !isComicStream && !isInAppResolve;
        const ownedSameSrc = (!isCbzEp && !isScribdReader && !isComicStream && !isInAppResolve && !isExt)
          ? findOwnedCopyFromSameSource(book, srcName, l.url)
          : null;
        const isNoorRow = l.engId === 'noorbook' || /مكتبة نور/i.test(srcName);
        const noorNeedsLogin = isNoorRow && isAndroid && !isNoorAccountConnected();
        const wsLabel = isNoorRow
          ? (noorNeedsLogin ? 'تسجيل' : 'تحميل مباشر')
          : (l.requiresAccount ? ('حساب ' + (l.engId === 'scribd' ? 'Scribd' : srcName)) : 'تحميل مباشر');
        const wvLabel = isNoorRow
          ? (noorNeedsLogin ? 'تسجيل' : 'تحميل مباشر')
          : (l.requiresAccount ? ('حساب ' + (srcName.includes('Scribd') ? 'Scribd' : srcName)) : 'تحميل مباشر');
        let actionHtml;
        if (ownedSameSrc) {
          actionHtml = '<button class="btn glass sm" data-read-owned-uri="' + esc(ownedSameSrc.uri) + '" data-read-owned-fn="' + esc(ownedSameSrc.fileName || '') + '">' + SVG.bookOpen + '<span>محمّل • قراءة الآن</span></button>';
        } else if (noorNeedsLogin && (isWsDl || isWv)) {
          actionHtml = '<button class="btn glass sm" data-noor-quick-login="1">' + SVG.globe + '<span>تسجيل</span></button>';
        } else if (isInAppResolve) {
          actionHtml = '<button class="btn emerald sm" data-inapp-res-idx="' + idx + '">' + SVG.download + '<span>بحث وتحميل داخل مداد</span></button>';
        } else if (isScribdReader) {
          actionHtml = '<button class="btn emerald sm" data-scribd-idx="' + idx + '">' + SVG.bookOpen + '<span>قراءة فورية</span></button>';
        } else if (isComicStream) {
          actionHtml = '<button class="btn emerald sm" data-webrdr-idx="' + idx + '">' + SVG.bookOpen + '<span>قراءة فورية داخل مداد</span></button>';
        } else if (isCbzEp) {
          actionHtml = '<div style="display:flex;gap:5px;flex-wrap:wrap">'
            + '<button class="btn glass sm" data-wt-read-idx="' + idx + '">' + SVG.bookOpen + '<span>قراءة</span></button>'
            + '<button class="btn emerald sm" data-dl-idx="' + idx + '">' + SVG.download + '<span>CBZ</span></button>'
            + '</div>';
        } else if (isTgDirect) {
          actionHtml = '<button class="btn emerald sm" data-tgdl-idx="' + idx + '">' + SVG.download + '<span>تحميل مباشر</span></button>';
        } else if (isWsDl) {
          actionHtml = '<button class="btn ' + (l.requiresAccount ? 'glass' : 'emerald') + ' sm" data-wsdl-idx="' + idx + '">' + (l.requiresAccount ? SVG.globe : SVG.download) + '<span>' + wsLabel + '</span></button>';
        } else if (isWv) {
          actionHtml = '<button class="btn ' + (l.requiresAccount ? 'glass' : 'emerald') + ' sm" data-wv-idx="' + idx + '">' + (l.requiresAccount ? SVG.globe : SVG.download) + '<span>' + wvLabel + '</span></button>';
        } else if (isExt) {
          actionHtml = '<button class="btn emerald sm" data-inapp-res-idx="' + idx + '">' + SVG.download + '<span>بحث وتحميل داخل مداد</span></button>';
        } else if (l.kind === 'mediafire_page' || /^(cbr|cbz)$/i.test(String(l.format || '')) || /\.(cbr|cbz)(?:$|\?)/i.test(l.url || '') || /mediafire\.com/i.test(l.url || '')) {
          actionHtml = '<div style="display:flex;gap:5px;flex-wrap:wrap">'
            + '<button class="btn glass sm" data-archive-read-idx="' + idx + '">' + SVG.bookOpen + '<span>قراءة</span></button>'
            + '<button class="btn emerald sm" data-dl-idx="' + idx + '">' + SVG.download + '<span>تحميل مباشر</span></button>'
            + '</div>';
        } else {
          actionHtml = '<button class="btn emerald sm" data-dl-idx="' + idx + '">' + SVG.download + '<span>تحميل مباشر</span></button>';
        }
        const progKey = l.engId ? ('eng:' + l.engId) : (l.url || '');
        const rowFmt = String(l.format || '').toLowerCase();
        const matchesJob = activeJob && doesRowMatchActiveJob(book.id, progKey, l.url || '', srcName, rowFmt, activeJob);
        const rowPct = matchesJob ? getDisplayDownloadPct(activeJob) : -1;
        const rowProgHtml = matchesJob
          ? ('<div class="dl-row-progress-wrap"><div class="dl-row-progress-meta"><span class="dl-prog-txt">' + esc(activeJob.phaseText || ('جاري التحميل من ' + srcName + '...')) + '</span><span class="dl-prog-pct">' + rowPct + '%</span></div><div class="dl-row-progress-track"><div class="dl-row-progress-fill" style="width:' + rowPct + '%"></div></div></div>')
          : '';
        const extraAnimCls = (expanded && idx >= TOP_LINKS_LIMIT) ? ' dl-row-enter' : '';
        const extraAnimStyle = (expanded && idx >= TOP_LINKS_LIMIT) ? (' style="--dl-idx:' + Math.min(idx - TOP_LINKS_LIMIT, 10) + '"') : '';
        return '<div class="dl-link-row' + extraAnimCls + '"' + extraAnimStyle + ' data-prog-key="' + esc(progKey) + '" data-row-url="' + esc(l.url || '') + '" data-row-src="' + esc(srcName) + '" data-row-fmt="' + esc(rowFmt) + '">'
          + '<div class="dl-link-main">'
          + '<div class="dl-link-meta">'
          + '<div class="dl-link-title-line">'
          + (isBest ? '<span class="dl-best-pill">الأفضل</span>' : '')
          + '<span class="dl-src-pill ' + pillCls + '">' + esc(srcName) + '</span>'
          + '<strong class="dl-link-lbl">' + esc(l.label) + '</strong></div>'
          + '<div class="dl-link-sub">' + esc((l.format || 'pdf').toUpperCase()) + (l.size ? ' • ' + esc(l.size) : '') + '</div>'
          + '</div>'
          + '<div class="dl-link-act">' + actionHtml + '</div>'
          + '</div>'
          + rowProgHtml
          + '</div>';
      }).join('')
      + (hasMore
        ? ('<button type="button" id="btnToggleMoreLinks" class="dl-more-btn' + (expanded ? ' open' : '') + '">'
          + '<span>' + (expanded ? 'عرض أقل' : 'تحميل المزيد') + '</span>'
          + SVG.chevronDown + '</button>')
        : '');
    bindTgBotBtn();

    listHost.querySelectorAll('[data-read-owned-uri]').forEach(btn => {
      btn.onclick = () => {
        openBookCopyInReader(btn.dataset.readOwnedUri, btn.dataset.readOwnedFn || '', book.title, book);
      };
    });
    listHost.querySelectorAll('[data-noor-quick-login]').forEach(btn => {
      btn.onclick = (e) => {
        if (e) e.stopPropagation();
        connectNoorAccountWithGoogle({ fromDetail: true });
      };
    });
    listHost.querySelectorAll('[data-dl-idx]').forEach(btn => {
      btn.onclick = () => {
        const l = shownLinks[Number(btn.dataset.dlIdx)];
        if (!l) return;
        const ownedSame = !(l.chapterSlug || l.kind === 'cbz_images') ? findOwnedCopyFromSameSource(book, l.source || book.source, l.url) : null;
        if (ownedSame) {
          KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || l.source || 'هذا المصدر') + '» — جاري الفتح للقراءة');
          openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
          return;
        }
        if (isBookDownloadBusy(book, l)) {
          toastAlreadyDownloading();
          return;
        }
        btn.disabled = true;
        triggerDownload(book, l, directFallbacks);
      };
    });
    listHost.querySelectorAll('[data-tgdl-idx]').forEach(btn => {
      btn.onclick = async () => {
        const l = shownLinks[Number(btn.dataset.tgdlIdx)];
        if (!l) return;
        const ownedSame = findOwnedCopyFromSameSource(book, l.source || book.source, l.postUrl || l.url);
        if (ownedSame) {
          KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || l.source || 'هذا المصدر') + '» — جاري الفتح للقراءة');
          openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
          return;
        }
        if (isBookDownloadBusy(book, l)) {
          toastAlreadyDownloading();
          return;
        }
        acquireBookDlLock(book, l);
        btn.disabled = true;
        btn.textContent = 'جاري التحميل...';
        try {
          const ok = await resolveAndDownloadTelegramBook(book, l, directFallbacks, { _fromLockedCaller: true });
          if (!ok) KTB.toast('تعذر إيجاد نسخة PDF مباشرة لهذا العنوان حالياً — جرّب «نسخ أخرى»');
        } finally {
          releaseBookDlLock(book, l);
          btn.disabled = false;
          if (btn.isConnected) {
            const nowOwned = findOwnedCopyFromSameSource(book, l.source || book.source, l.postUrl || l.url);
            if (nowOwned) refreshModalActBar(book);
            else btn.innerHTML = SVG.download + '<span>تحميل مباشر</span>';
          }
        }
      };
    });
    listHost.querySelectorAll('[data-scribd-idx]').forEach(btn => {
      btn.onclick = () => {
        const l = shownLinks[Number(btn.dataset.scribdIdx)];
        if (l) openScribdInAppReader(book, l);
      };
    });
    listHost.querySelectorAll('[data-webrdr-idx]').forEach(btn => {
      btn.onclick = () => {
        const l = shownLinks[Number(btn.dataset.webrdrIdx)];
        if (l) openComicInAppReader(book, l, sortedLinks);
      };
    });
    listHost.querySelectorAll('[data-archive-read-idx]').forEach(btn => {
      btn.onclick = () => {
        const l = shownLinks[Number(btn.dataset.archiveReadIdx)];
        if (l) openComicArchiveDirect(book, l, directFallbacks);
      };
    });
    listHost.querySelectorAll('[data-wt-read-idx]').forEach(btn => {
      btn.onclick = () => {
        const l = shownLinks[Number(btn.dataset.wtReadIdx)];
        if (l) openComicInAppReader(book, l, sortedLinks);
      };
    });
    const wtBatchBtn = listHost.querySelector('#btnWtBatchDl');
    if (wtBatchBtn) {
      wtBatchBtn.onclick = () => {
        wtBatchBtn.disabled = true;
        downloadWebtoonBatch(book, cbzEps, 5);
      };
    }
    listHost.querySelectorAll('[data-wsdl-idx]').forEach(btn => {
      btn.onclick = async () => {
        const l = shownLinks[Number(btn.dataset.wsdlIdx)];
        if (!l || !l.engId) return;
        if (l.engId === 'scribd') {
          openScribdInAppReader(book, l);
          return;
        }
        const ownedSame = findOwnedCopyFromSameSource(book, l.source || book.source, l.url);
        if (ownedSame) {
          KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || l.source || 'هذا المصدر') + '» — جاري الفتح للقراءة');
          openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
          return;
        }
        if (isBookDownloadBusy(book, l)) {
          toastAlreadyDownloading();
          return;
        }
        if (typeof S.webSearchAndDownload !== 'function') return;
        const isNoorWs = l.engId === 'noorbook';
        const resetLbl = isNoorWs ? 'تحميل مباشر' : (l.requiresAccount ? ('حساب ' + (l.source || '')) : 'تحميل مباشر');
        acquireBookDlLock(book, l);
        btn.disabled = true;
        btn.textContent = 'جاري الجلب...';
        startPrepProgress(book, l.source || 'مكتبة نور', 'جاري الاتصال التلقائي بمكتبة ' + (l.source || 'المصدر') + ' وتجهيز الكتاب...', {
          engId: l.engId,
          linkUrl: 'eng:' + l.engId,
        });
        KTB.toast('جاري تجهيز الكتاب من ' + (l.source || 'المصدر') + '...');
        try {
          const bookUrl = (() => {
            if (!isNoorWs) return undefined;
            const isDirectNoor = (u) => Boolean(u && /noor-book\.com/i.test(u) && !/search_for=|\/book\/review\//i.test(u));
            if (isDirectNoor(book.url)) return book.url;
            if (Array.isArray(book._mergedVariants)) {
              const mvHit = book._mergedVariants.find(mv => mv && isDirectNoor(mv.url));
              if (mvHit) return mvHit.url;
            }
            return undefined;
          })();
          const res = await S.webSearchAndDownload(l.engId, book.title, {
            author: book.author || '',
            altTitle: (book.extra && (book.extra.enTitle || book.extra.engTitle)) || book.titleEn || book.altTitle || '',
            lang: book.lang,
            format: l.format || book.format,
            bookUrl,
            onlyOwnDomain: true,
            skipMirrorFallback: isNoorWs,
          }).catch(() => ({ ok: false }));
          if (res && res.ok && res.links && res.links.length) {
            const chosenRowSrc = l.source || book.source || 'المصدر';
            const refFallback = (res.picked && res.picked.url) || bookUrl || (isNoorWs ? 'https://www.noor-book.com/' : '');
            resolveAndLaunchWebHit(book, chosenRowSrc, res.links, {
              fromFallback: !!res.fromMirrorFallback,
              refererFallback: refFallback,
              extraMirrors: isNoorWs ? [] : directFallbacks,
            });
            return;
          }
          stopPrepProgress(book.id, false);
          if (res && res.error === 'cancelled') {
            KTB.toast('تم إلغاء الجلب');
            return;
          }
          const chosenRowSrc = l.source || book.source || 'المصدر';
          const fbList = isNoorWs ? [] : await resolveFallbackDirectForModal(book, directFallbacks);
          if (fbList.length > 0) {
            resolveAndLaunchWebHit(book, chosenRowSrc, fbList, { fromFallback: true });
          } else if (res && res.error === 'web_mode' && !KTB.isAndroid()) {
            const openU = res.pageUrl || l.url || '';
            if (openU && /^https?:/i.test(openU)) {
              KTB.openUrl(openU);
              KTB.toast('تم فتح صفحة الكتاب في المتصفح لعدم توفر نسخة PDF مفتوحة');
            } else {
              KTB.toast('لم يُعثر على رابط PDF مباشر لهذا الكتاب — جرّب مصدراً آخر');
            }
          } else if (isNoorWs) {
            const errMsg = String((res && res.error) || '');
            if (/حقوق النشر|NOOR_LOCKED|NOOR_SUB|مدفوع/i.test(errMsg)) {
              KTB.toast('هذا الكتاب محمي بحقوق النشر في مكتبة نور');
            } else if (/NOOR_AUTH/i.test(errMsg)) {
              saveNoorAuthState({ connected: false, verified: false, verifiedAt: Date.now(), name: '' });
              syncAuthModalNoorUi();
              KTB.toast('مكتبة نور تطلب تسجيل الدخول لهذا الكتاب — جاري فتح صفحة تسجيل الدخول...');
              connectNoorAccountWithGoogle({ fromDownload: true });
            } else if (/CF_BLOCKED|NOOR_VERIFY/i.test(errMsg)) {
              KTB.toast('مكتبة نور تطلب التحقق الأمني — أعد المحاولة وأكمل التحقق في الصفحة عند ظهوره');
            } else {
              KTB.toast('تعذر إتمام التحميل من مكتبة نور حالياً — تأكد من تسجيل الدخول أو جرّب لاحقاً');
            }
          } else {
            KTB.toast('لم يُعثر على نسخة قابلة للتحميل المباشر لهذا الكتاب حالياً');
          }
        } finally {
          releaseBookDlLock(book, l);
          btn.disabled = false;
          if (btn.isConnected) btn.innerHTML = (l.requiresAccount ? SVG.globe : SVG.download) + '<span>' + resetLbl + '</span>';
        }
      };
    });
    listHost.querySelectorAll('[data-wv-idx]').forEach(btn => {
      btn.onclick = async () => {
        const l = shownLinks[Number(btn.dataset.wvIdx)];
        if (!l || !l.url) return;
        const ownedSame = findOwnedCopyFromSameSource(book, l.source || book.source, l.url);
        if (ownedSame) {
          KTB.toast('الكتاب محمّل مسبقاً من «' + (ownedSame.sourceName || l.source || 'هذا المصدر') + '» — جاري الفتح للقراءة');
          openBookCopyInReader(ownedSame.uri, ownedSame.fileName, book.title, book);
          return;
        }
        if (isBookDownloadBusy(book, l)) {
          toastAlreadyDownloading();
          return;
        }
        const srcLowerPre = String(l.source || '').toLowerCase();
        const isNoorWv = l.engId === 'noorbook' || srcLowerPre.includes('نور') || /noor-book\.com/i.test(l.url || '');
        const resetLbl = isNoorWv
          ? 'تحميل مباشر'
          : (l.requiresAccount ? ('حساب ' + (String(l.source || '').includes('Scribd') ? 'Scribd' : (l.source || ''))) : 'تحميل مباشر');
        acquireBookDlLock(book, l);
        btn.disabled = true;
        btn.textContent = 'جاري الجلب...';
        startPrepProgress(book, l.source || book.source || 'المصدر', 'جاري تجهيز الرابط المباشر من ' + (l.source || 'المصدر') + '...', {
          linkUrl: l.url,
        });
        KTB.toast('جاري جلب الكتاب من ' + (l.source || 'المصدر') + '...');
        try {
          const srcLower = srcLowerPre;
          const inferredEng = l.engId || (srcLower.includes('نور') || /noor-book/i.test(l.url || '') ? 'noorbook'
            : (srcLower.includes('كتبي') || srcLower.includes('kotobati') || /kotobati\.com/i.test(l.url || '') ? 'kotobati'
              : (srcLower.includes('هنداوي') || /hindawi\.org/i.test(l.url || '') ? 'hindawi'
                : (srcLower.includes('welib') ? 'welib'
                  : (srcLower.includes('anna') ? 'annas'
                    : (srcLower.includes('z-lib') || srcLower.includes('zlib') ? 'zlib'
                      : (srcLower.includes('oceanofpdf') ? 'oceanofpdf'
                        : (srcLower.includes('manybooks') ? 'manybooks'
                          : (srcLower.includes('forcoder') ? 'forcoder'
                            : (srcLower.includes('kupdf') ? 'kupdf'
                              : (srcLower.includes('liber3') ? 'liber3' : '')))))))))));
          const isFastResolvedEng = ['noorbook', 'kotobati', 'hindawi', 'annas', 'welib', 'oceanofpdf', 'manybooks', 'forcoder', 'kupdf', 'zlib', 'liber3'].includes(inferredEng);
          let wsHandledErr = '';
          if (inferredEng && (isFastResolvedEng || !KTB.isAndroid()) && S && typeof S.webSearchAndDownload === 'function') {
            const fastWs = await S.webSearchAndDownload(inferredEng, book.title, {
              author: book.author || '',
              altTitle: (book.extra && (book.extra.enTitle || book.extra.engTitle)) || book.titleEn || book.altTitle || '',
              lang: book.lang,
              format: l.format || book.format || 'pdf',
              bookUrl: l.url,
              onlyOwnDomain: true,
              skipMirrorFallback: isNoorWv,
            }).catch(() => ({ ok: false }));
            if (fastWs && fastWs.ok && Array.isArray(fastWs.links) && fastWs.links.length) {
              const chosenRowSrc = l.source || book.source || 'المصدر';
              resolveAndLaunchWebHit(book, chosenRowSrc, fastWs.links, {
                fromFallback: !!fastWs.fromMirrorFallback,
                refererFallback: l.url || '',
                extraMirrors: isNoorWv ? [] : directFallbacks,
              });
              return;
            }
            if (fastWs && fastWs.error) wsHandledErr = String(fastWs.error);
            if (wsHandledErr === 'cancelled') {
              stopPrepProgress(book.id, false);
              KTB.toast('تم إلغاء الجلب');
              return;
            }
          }
          let r = { ok: false, error: wsHandledErr };
          if (!inferredEng || !isFastResolvedEng) {
            r = await Promise.race([
              KTB.solveWeb(l.url, 'sniff_dl_ui', l.dlScript || '').catch(() => ({ ok: false })),
              new Promise((resolve) => setTimeout(() => { if (KTB.cancelSolve) try { KTB.cancelSolve(); } catch (_) {} resolve({ ok: false, error: 'timeout' }); }, 28000)),
            ]);
            if (applyWebSolveOutcome(book, l, r, directFallbacks, { _fromLockedCaller: true })) return;
          }
          stopPrepProgress(book.id, false);
          if (r && r.error === 'cancelled') {
            KTB.toast('تم إلغاء الجلب');
            return;
          }
          const chosenRowSrc = l.source || book.source || 'المصدر';
          const fbList = isNoorWv ? [] : await resolveFallbackDirectForModal(book, directFallbacks);
          if (fbList.length > 0) {
            resolveAndLaunchWebHit(book, chosenRowSrc, fbList, { fromFallback: true });
          } else if (isNoorWv) {
            const errMsg = String((r && r.error) || '');
            if (/حقوق النشر|NOOR_LOCKED|NOOR_SUB|مدفوع/i.test(errMsg)) {
              KTB.toast('هذا الكتاب محمي بحقوق النشر في مكتبة نور');
            } else if (/NOOR_AUTH/i.test(errMsg)) {
              saveNoorAuthState({ connected: false, verified: false, verifiedAt: Date.now(), name: '' });
              syncAuthModalNoorUi();
              KTB.toast('مكتبة نور تطلب تسجيل الدخول لهذا الكتاب — جاري فتح صفحة تسجيل الدخول...');
              connectNoorAccountWithGoogle({ fromDownload: true });
            } else if (/CF_BLOCKED|NOOR_VERIFY/i.test(errMsg)) {
              KTB.toast('مكتبة نور تطلب التحقق الأمني — أعد المحاولة وأكمل التحقق في الصفحة عند ظهوره');
            } else {
              KTB.toast('تعذر إتمام التحميل من مكتبة نور حالياً — تأكد من تسجيل الدخول أو جرّب لاحقاً');
            }
          } else {
            KTB.toast('لم يُعثر على نسخة قابلة للتحميل المباشر لهذا الكتاب حالياً');
          }
        } finally {
          releaseBookDlLock(book, l);
          btn.disabled = false;
          if (btn.isConnected) btn.innerHTML = (l.requiresAccount ? SVG.globe : SVG.download) + '<span>' + resetLbl + '</span>';
        }
      };
    });
    listHost.querySelectorAll('[data-inapp-res-idx]').forEach(btn => {
      btn.onclick = () => quickDownloadBook(book, btn);
    });
    const moreBtn = $('btnToggleMoreLinks');
    if (moreBtn) {
      moreBtn.onclick = () => {
        state._linksExpanded = !state._linksExpanded;
        renderResolvedLinksBox(book, sortedLinks, stillLoading, activePhase);
      };
    }
  }

  function onlineReviewCacheKey(book) {
    if (!book) return '';
    const title = S && S.cleanDisplayBookTitle ? S.cleanDisplayBookTitle(book.title || '', book.author || '') : String(book.title || '');
    return title.toLowerCase().replace(/\s+/g, ' ').trim() + '|' + String(book.author || '').toLowerCase().trim();
  }

  function renderDetailReviews(book, _fromAsyncFetch) {
    const box = $('detailReviewsBox');
    if (!box || !book || !HABIT) return;
    const prevDraft = (_fromAsyncFetch && $('reviewCommentInput') && $('reviewCommentInput').value) || '';
    const rKey = onlineReviewCacheKey(book);
    const cachedExt = (rKey && state.onlineReviewsCache[rKey]) || { reviews: [], externalStats: null };
    const extReviews = Array.isArray(cachedExt.reviews) ? cachedExt.reviews : [];
    const extStats = cachedExt.externalStats || null;

    if (!_fromAsyncFetch && rKey && !state.onlineReviewsCache[rKey] && !state.onlineReviewsLoading[rKey] && S && S.fetchRealOnlineReviews) {
      state.onlineReviewsLoading[rKey] = true;
      const openGen = state.modalGen;
      setTimeout(() => {
        if (state.modalGen !== openGen || !state.currentModalBook) {
          state.onlineReviewsLoading[rKey] = false;
          return;
        }
        S.fetchRealOnlineReviews(book).then((res) => {
          state.onlineReviewsLoading[rKey] = false;
          state.onlineReviewsCache[rKey] = res || { reviews: [], externalStats: null };
          if (state.modalGen === openGen && state.currentModalBook && $('bookModal') && !$('bookModal').classList.contains('hidden')) {
            renderDetailReviews(state.currentModalBook, true);
          }
        }).catch(() => {
          state.onlineReviewsLoading[rKey] = false;
          state.onlineReviewsCache[rKey] = { reviews: [], externalStats: null };
          if (state.modalGen === openGen && state.currentModalBook && $('bookModal') && !$('bookModal').classList.contains('hidden')) {
            renderDetailReviews(state.currentModalBook, true);
          }
        });
      }, 650);
    }

    const isLoadingExt = !!(rKey && state.onlineReviewsLoading[rKey]);
    const summary = HABIT.getRatingSummary(book, extReviews, extStats);
    const list = HABIT.getReviewsForBook(book, state.reviewSort || 'positive', extReviews);
    const hasWrittenReviews = list.length > 0;
    const hasAnyRating = summary.count > 0 && summary.average > 0;

    const badgeEl = $('detailCommunityBadge');
    if (badgeEl) {
      if (hasAnyRating) {
        badgeEl.classList.remove('hidden');
        badgeEl.innerHTML = SVG.starFill + '<span>' + esc(summary.average.toFixed(1)) + ' (' + summary.count + ' تقييم)</span>';
      } else {
        badgeEl.classList.add('hidden');
        badgeEl.innerHTML = '';
      }
    }

    const activeStars = (summary.userReview && summary.userReview.rating)
      || (REC && REC.getBookRating && REC.getBookRating(book))
      || 5;
    const tagChoices = ['أنصح بإكماله', 'ملهم وعميق', 'أسلوب سلس', 'مشوّق للغاية', 'مفيد عملياً'];
    let selectedTag = (summary.userReview && summary.userReview.tag) || tagChoices[0];
    let selectedRating = activeStars;

    const barsHtml = [5, 4, 3, 2, 1].map(star => {
      const cnt = (summary.distribution && summary.distribution[star]) || 0;
      const pct = hasWrittenReviews ? Math.round((cnt / list.length) * 100) : 0;
      return '<div class="rbar-row">'
        + '<span class="rbar-lbl">' + star + '</span>'
        + '<div class="rbar-track"><div class="rbar-fill" style="width:' + pct + '%"></div></div>'
        + '<span class="rbar-cnt">' + cnt + '</span>'
        + '</div>';
    }).join('');

    const composerStarsHtml = [1, 2, 3, 4, 5].map(n =>
      '<button type="button" class="star-btn' + (n <= selectedRating ? ' on' : '') + '" data-cstar="' + n + '" aria-label="' + n + ' نجوم">' + SVG.starFill + '</button>'
    ).join('');

    const tagPillsHtml = tagChoices.map(t =>
      '<button type="button" class="chip' + (selectedTag === t ? ' on' : '') + '" data-rtag="' + esc(t) + '">' + esc(t) + '</button>'
    ).join('');

    const sortPills = [
      { id: 'positive', label: 'الأكثر تحفيزاً' },
      { id: 'helpful', label: 'الأكثر فائدة' },
      { id: 'recent', label: 'الأحدث' },
    ].map(s =>
      '<button type="button" class="chip' + ((state.reviewSort || 'positive') === s.id ? ' on' : '') + '" data-rev-sort="' + s.id + '">' + s.label + '</button>'
    ).join('');

    const overviewHtml = hasAnyRating
      ? ('<div class="reviews-overview">'
        + '<div class="reviews-score-col">'
        + '<div class="reviews-avg-num" id="detailReviewsAvg">' + summary.average.toFixed(1) + '</div>'
        + '<div class="reviews-avg-stars">' + [1, 2, 3, 4, 5].map(n => '<span class="rev-star' + (n <= Math.round(summary.average) ? ' on' : '') + '">' + SVG.starFill + '</span>').join('') + '</div>'
        + '<div class="reviews-avg-cnt" id="detailReviewsCount">'
        + (summary.externalOnly
          ? ('تقييم عالمي حقيقي (' + summary.count + ' مصوّت • ' + esc(summary.externalSource || 'مصادر عالمية') + ')')
          : ('بناءً على ' + summary.count + ' تقييم حقيقي'))
        + '</div>'
        + '</div>'
        + (hasWrittenReviews ? '<div class="reviews-bars-col">' + barsHtml + '</div>' : '<div style="font-size:12px;color:var(--muted)">متوسط تقييم القرّاء الفعلي للكتاب عالمياً</div>')
        + '</div>')
      : '';

    const cardsHtml = hasWrittenReviews ? list.map(r => {
      const stars = Array.from({ length: 5 }, (_, idx) =>
        '<span class="rev-star' + ((idx + 1) <= r.rating ? ' on' : '') + '">' + SVG.starFill + '</span>'
      ).join('');
      const initial = esc(String(r.authorName || 'ق').trim().charAt(0) || 'ق');
      const pill = r.isUser
        ? '<span class="review-mine-pill">تقييمك</span>'
        : (r.isExternal
          ? '<span class="reviews-ext-pill">' + esc(r.translated ? 'قارئ عالمي • مترجم' : (r.sourceName || 'مراجعة حقيقية')) + '</span>'
          : '');
      return '<article class="review-card' + (r.isUser ? ' mine' : '') + '">'
        + '<div class="review-head">'
        + '<div class="review-author-row">'
        + '<span class="review-avatar">' + initial + '</span>'
        + '<div><div class="review-author-name">' + esc(r.authorName || 'قارئ') + pill + '</div>'
        + '<div class="review-stars-mini" aria-label="تقييم ' + r.rating + ' من 5">' + stars + '</div></div>'
        + '</div>'
        + (r.tag && !r.isExternal ? '<span class="review-tag-badge">' + esc(r.tag) + '</span>' : '')
        + '</div>'
        + (r.text ? '<p class="review-body-txt">' + esc(r.text) + '</p>' : '')
        + '<div class="review-foot">'
        + '<button type="button" class="review-helpful-btn' + (r.helpfulByMe ? ' on' : '') + '" data-helpful-id="' + esc(r.id) + '">' + SVG.thumbsUp + '<span>مفيد (' + Number(r.helpfulCount || 0) + ')</span></button>'
        + (r.isUser ? '<button type="button" class="review-del-btn" data-del-rev-id="' + esc(r.id) + '">' + SVG.trash + '<span>حذف</span></button>' : '')
        + '</div></article>';
    }).join('') : '';

    if (!hasAnyRating && !hasWrittenReviews) {
      box.innerHTML = isLoadingExt
        ? '<div class="reviews-loading-note">جاري التحقق من آراء القرّاء الحقيقية...</div>'
        : '';
      return;
    }

    box.innerHTML = ''
      + '<div class="sec-head" style="margin-bottom:10px">'
      + '<div class="sec-title">' + SVG.messageSquare + '<span>آراء القرّاء الحقيقية</span></div>'
      + '<span class="sec-sub">' + summary.count + ' تقييم • متوسط ' + summary.average.toFixed(1) + ' / 5</span>'
      + '</div>'
      + overviewHtml
      + (hasWrittenReviews ? '<div class="reviews-sort-bar"><span class="reviews-sort-lbl">آراء القرّاء (' + list.length + ')</span><div class="chips-row sm">' + sortPills + '</div></div>' : '')
      + '<div class="reviews-list" id="detailReviewsList">' + cardsHtml + '</div>';
    box.querySelectorAll('[data-rev-sort]').forEach(btn => {
      btn.onclick = () => {
        state.reviewSort = btn.dataset.revSort || 'positive';
        renderDetailReviews(book, true);
      };
    });
    box.querySelectorAll('[data-helpful-id]').forEach(btn => {
      btn.onclick = () => {
        const rid = btn.dataset.helpfulId;
        const on = HABIT.toggleHelpfulReview(book, rid);
        renderDetailReviews(book, true);
        KTB.toast(on ? 'شكراً لتصويتك: مراجعة مفيدة' : 'تم إلغاء التصويت');
      };
    });
    box.querySelectorAll('[data-del-rev-id]').forEach(btn => {
      btn.onclick = () => {
        const rid = btn.dataset.delRevId;
        HABIT.deleteUserReview(book, rid);
        if ($('reviewCommentInput')) $('reviewCommentInput').value = '';
        renderDetailReviews(book, false);
        renderHero();
        KTB.toast('تم حذف تعليقك');
      };
    });
  }

  async function renderDetailSimilar(book) {
    const box = $('detailSimilarBox');
    if (!box) return;
    let seriesBlockHtml = '';
    let orderedSeries = [];
    if ((book.seriesKey || book.seriesName) && CATS && typeof CATS.getSeriesBooksOrdered === 'function') {
      orderedSeries = CATS.getSeriesBooksOrdered(book.seriesKey || book.seriesName);
      if (orderedSeries.length) {
        seriesBlockHtml = '<div class="detail-series-box">'
          + '<div class="sec-head" style="margin-bottom:8px">'
          + '<div class="sec-title editorial-sec-title">' + SVG.bookOpen + '<span>أجزاء «' + esc(book.seriesName || orderedSeries[0].seriesName) + '» بالترتيب (أفضل نسخة بدون تكرار)</span></div>'
          + '<button type="button" class="link-btn" id="btnOpenFullSeriesInCats">عرض السلسلة في التصنيفات ‹</button>'
          + '</div>'
          + '<div class="shelf" id="detailSeriesShelf"></div>'
          + '</div>';
      }
    }
    const effCat = inferEffectiveBookCat(book);
    const catMeta = CATS.CATEGORIES && CATS.CATEGORIES.find(c => c.id === effCat);
    const catName = (catMeta && catMeta.name) || 'نفس المجال';
    const localSim = getAccurateSameCategoryBooks(book, 8);
    if (localSim.length) {
      box.innerHTML = seriesBlockHtml
        + '<div class="sec-head" style="margin-bottom:8px"><div class="sec-title editorial-sec-title">' + SVG.sparkle + '<span>كتب شبيهة في تصنيف «' + esc(catName) + '»</span></div></div>'
        + '<div class="shelf" id="detailSimShelf"></div>';
      if (orderedSeries.length && $('detailSeriesShelf')) renderCards($('detailSeriesShelf'), orderedSeries);
      if ($('btnOpenFullSeriesInCats')) $('btnOpenFullSeriesInCats').onclick = () => openSeriesInDiscover(book.seriesKey || book.seriesName);
      renderCards($('detailSimShelf'), localSim);
    } else {
      box.innerHTML = seriesBlockHtml;
      if (orderedSeries.length && $('detailSeriesShelf')) renderCards($('detailSeriesShelf'), orderedSeries);
      if ($('btnOpenFullSeriesInCats')) $('btnOpenFullSeriesInCats').onclick = () => openSeriesInDiscover(book.seriesKey || book.seriesName);
      const online = await S.fetchSimilarOnline(book);
      if (state.currentModalBook && state.currentModalBook.id === book.id && online.length) {
        box.innerHTML = seriesBlockHtml
          + '<div class="sec-head" style="margin-bottom:8px"><div class="sec-title editorial-sec-title">' + SVG.sparkle + '<span>كتب شبيهة في تصنيف «' + esc(catName) + '»</span></div></div>'
          + '<div class="shelf" id="detailSimShelf"></div>';
        if (orderedSeries.length && $('detailSeriesShelf')) renderCards($('detailSeriesShelf'), orderedSeries);
        if ($('btnOpenFullSeriesInCats')) $('btnOpenFullSeriesInCats').onclick = () => openSeriesInDiscover(book.seriesKey || book.seriesName);
        renderCards($('detailSimShelf'), online);
      }
    }
  }

  // ------------------------------------------------------------------ Settings & Reading Preferences
  function applyLangPreference(lang) {
    state.prefLang = lang;
    localStorage.setItem('wq_pref_lang', lang);
    state.searchLang = lang === 'ar' ? 'ar' : (lang === 'en' ? 'en' : '');
    if ($('langFilter')) {
      $('langFilter').querySelectorAll('button').forEach(b => {
        b.classList.toggle('on', b.dataset.lang === state.searchLang);
      });
    }
    _bootUsedHomeSnap = false;
    state.liveCache.homeGrid = [];
    renderHero();
    renderPersonalShelf();
    renderTrendingShelf();
    renderHomeGrid();
    hydrateHomeLive({ forceRender: true });
  }

  function applyFormatPreference(fmt) {
    const normalized = fmt === 'epub' ? 'epub' : 'pdf';
    state.prefFormat = normalized;
    window.__midadPrefFormat = normalized;
    localStorage.setItem('wq_pref_format', normalized);
    invalidateOwnedCache();
    renderHero();
    renderPersonalShelf();
    renderTrendingShelf();
    renderHomeGrid();
    if ($('tab-downloads') && $('tab-downloads').classList.contains('active')) renderDownloads();
    if (state.currentModalBook && $('bookModal') && !$('bookModal').classList.contains('hidden')) {
      if (Array.isArray(state.currentModalLinks) && state.currentModalLinks.length) {
        renderResolvedLinksBox(state.currentModalBook, state.currentModalLinks, false, '');
        const bestDirect = state.currentModalLinks.filter(isDirectDownloadLink).sort((a, b) => scoreDownloadLink(b, state.currentModalBook) - scoreDownloadLink(a, state.currentModalBook))[0];
        const qBtn = $('detailQuickDlBtn');
        if (qBtn && bestDirect && !qBtn.disabled) {
          const sp = qBtn.querySelector('span');
          if (sp) sp.textContent = 'تحميل الآن (' + (bestDirect.source || 'مباشر') + ' • ' + String(bestDirect.format || normalized).toUpperCase() + ')';
        }
      }
      refreshModalActBar(state.currentModalBook);
    }
  }

  function applyLengthPreference(len) {
    const normalized = (len === 'short' || len === 'long') ? len : 'all';
    state.prefLength = normalized;
    try { localStorage.setItem('wq_pref_length', normalized); } catch (_) { }
    _bootUsedHomeSnap = false;
    state._lastHomeAlloc = null;
    refreshRecommendationShelves();
  }

  function applyComicsVisibility(show) {
    state.showComics = show !== false;
    try { localStorage.setItem('wq_show_comics', state.showComics ? '1' : '0'); } catch (_) { }
    if (!state.showComics) {
      if (state.homeCat === 'comics_manga') state.homeCat = 'all';
      if (state.discCat === 'comics_manga') state.discCat = 'mystery_classics';
      if (Array.isArray(state.trendingCats) && state.trendingCats[0] === 'comics_manga') {
        state.trendingCats = ['all'];
        saveJson('wq_trending_cats', state.trendingCats);
      }
    }
    syncComicsSearchScopeVisibility();
    state._lastHomeAlloc = null;
    renderHomePills();
    renderTrendingPills();
    refreshRecommendationShelves();
    if ($('tab-discover') && $('tab-discover').classList.contains('active')) renderDiscover();
  }

  let _activeSettingsTab = 'reading';

  function openSettings() {
    const modal = $('settingsModal');
    const wasOpen = modal && !modal.classList.contains('hidden');
    const prevScroll = wasOpen && $('setBody') ? $('setBody').scrollTop : 0;
    if (!wasOpen) openModalSmooth('settingsModal');
    const prefFmt = getPreferredFormat();
    const prefCats = Array.isArray(state.prefCats) ? state.prefCats : [];
    const focusMode = state.heroFocusMode || (state.showContinueHero !== false ? 'continue_only' : 'discovery');
    const catChips = getVisibleCategories(false).map(c => {
      const on = prefCats.includes(c.id);
      return '<button type="button" class="chip ' + (on ? 'on' : '') + '" data-pref-cat="' + c.id + '">'
        + catIcon(c.iconKey) + '<span>' + esc(c.name) + '</span></button>';
    }).join('');

    const hEv = HABIT ? HABIT.evaluateState() : {
      dailyGoalPages: 15,
      reminderTimeStr: '21:00',
      morningTimeStr: '09:30',
      afternoonTimeStr: '15:30',
      notifStyle: 'smart',
      notifFrequency: 3,
      notificationsEnabled: true,
    };
    const activeHeroCtx = getContinueReadingContext(getHomeFeedAllocations(false));
    if (activeHeroCtx && activeHeroCtx.hasActiveRead && activeHeroCtx.currentBook && HABIT && HABIT.setCurrentBookContext) {
      HABIT.setCurrentBookContext({
        title: activeHeroCtx.currentBook.title,
        page: activeHeroCtx.page || 0,
        totalPages: activeHeroCtx.totalPages || activeHeroCtx.currentBook.pages || 1,
        uri: activeHeroCtx.chosenTelUri || activeHeroCtx.currentBook.localUri || '',
        fileName: activeHeroCtx.chosenTelFileName || activeHeroCtx.currentBook.fileName || '',
      });
    }
    const notifStylesList = (HABIT && HABIT.NOTIF_STYLES) || [
      { id: 'smart', label: 'تلقائي حسب الوقت', desc: 'أسلوب هادئ صباحاً، ودّي ظهراً، وحازم مساءً حسب تقدمك' },
      { id: 'friendly', label: 'صديق واقعي', desc: 'نبرة طبيعية دافئة وبسيطة بعيدة عن الرسائل الآلية' },
      { id: 'literary', label: 'أدبي هادئ', desc: 'صياغة متزنة وهادئة تشجع على التركيز والاستغراق' },
      { id: 'firm', label: 'حازم ومُحاسِب', desc: 'تنبيهات صريحة تمنع التأجيل وتحمي سلسلتك قبل نهاية اليوم' },
      { id: 'metrics', label: 'أرقام وتقدّم', desc: 'يعرض رقم صفحتك الحالية ونسبة الإنجاز والمتبقي بدقة' },
    ];
    const activeStyleObj = notifStylesList.find(s => s.id === (hEv.notifStyle || 'smart')) || notifStylesList[0];
    const notifTonesList = [
      { id: 'chime', label: 'نغمة مداد ♪' },
      { id: 'oud', label: 'وتر هادئ' },
      { id: 'crystal', label: 'جرس كريستال' },
      { id: 'breeze', label: 'نسيم الصباح' },
      { id: 'pulse', label: 'نبضة تركيز' },
    ];
    let curNotifTone = (KTB.getNotificationTone && KTB.isAndroid())
      ? KTB.getNotificationTone()
      : (localStorage.getItem('wq_notif_tone') || 'chime');
    if (!notifTonesList.some(t => t.id === curNotifTone)) curNotifTone = 'chime';
    const toneChipsHtml = notifTonesList.map(t =>
      '<button type="button" class="chip' + (curNotifTone === t.id ? ' on' : '') + '" data-ntone="' + t.id + '">' + esc(t.label) + '</button>'
    ).join('');
    const styleChipsHtml = notifStylesList.map(s =>
      '<button type="button" class="chip' + ((hEv.notifStyle || 'smart') === s.id ? ' on' : '') + '" data-nstyle="' + s.id + '">' + esc(s.label) + '</button>'
    ).join('');
    const previewInit = (HABIT && HABIT.buildNotificationSample)
      ? HABIT.buildNotificationSample({ ignoreCompleted: true })
      : { title: 'تذكير القراءة', body: 'افتح كتابك وأكمل صفحات اليوم.', slot: 'evening', slotLabel: 'مساءً', styleLabel: activeStyleObj.label };
    const setGoalPills = [10, 20, 30, 50, 75, 100].map(g =>
      '<button type="button" class="chip' + (hEv.dailyGoalPages === g ? ' on' : '') + '" data-set-goal="' + g + '">' + g + ' ص</button>'
    ).join('');
    const authSt = SOCIAL ? SOCIAL.getAuthState() : { signedIn: false, displayName: 'قارئ مداد' };
    const sr = Number(localStorage.getItem('wq_app_user_rating') || 0);
    const verName = (KTB.getAppVersionInfo ? KTB.getAppVersionInfo().versionName : '4.5');

    const themeHeaderHtml =
      '<div class="set-theme-header">'
      + '<div class="set-theme-row">'
      + '<span class="set-theme-lbl">المظهر</span>'
      + '<div class="seg-row" id="setThemeSeg">'
      + '<button type="button" data-ptheme="dark" class="' + (state.theme === 'dark' ? 'on' : '') + '">داكن</button>'
      + '<button type="button" data-ptheme="sepia" class="' + (state.theme === 'sepia' ? 'on' : '') + '">ورق دافئ</button>'
      + '<button type="button" data-ptheme="light" class="' + (state.theme === 'light' ? 'on' : '') + '">نهاري</button>'
      + '</div></div>'
      + '<div class="set-theme-row">'
      + '<span class="set-theme-lbl">لون التمييز</span>'
      + '<div class="set-accent-swatches" id="setAccentSeg">'
      + '<button type="button" class="set-accent-swatch' + (state.prefAccent === 'emerald' ? ' on' : '') + '" data-paccent="emerald" style="--sw:#10b981" title="زمردي" aria-label="زمردي"></button>'
      + '<button type="button" class="set-accent-swatch' + (state.prefAccent === 'amber' ? ' on' : '') + '" data-paccent="amber" style="--sw:#d97706" title="كهرماني" aria-label="كهرماني"></button>'
      + '<button type="button" class="set-accent-swatch' + (state.prefAccent === 'sapphire' ? ' on' : '') + '" data-paccent="sapphire" style="--sw:#2563eb" title="ياقوتي" aria-label="ياقوتي"></button>'
      + '<button type="button" class="set-accent-swatch' + (state.prefAccent === 'violet' ? ' on' : '') + '" data-paccent="violet" style="--sw:#7c3aed" title="بنفسجي" aria-label="بنفسجي"></button>'
      + '</div></div></div>';

    const tabsNavHtml =
      '<div class="set-nav-tabs" role="tablist">'
      + '<button type="button" class="set-nav-btn' + (_activeSettingsTab === 'reading' ? ' on' : '') + '" data-settab="reading">الورد والإشعارات</button>'
      + '<button type="button" class="set-nav-btn' + (_activeSettingsTab === 'appearance' ? ' on' : '') + '" data-settab="appearance">العرض والواجهة</button>'
      + '<button type="button" class="set-nav-btn' + (_activeSettingsTab === 'library' ? ' on' : '') + '" data-settab="library">الكتب والمكتبة</button>'
      + '<button type="button" class="set-nav-btn' + (_activeSettingsTab === 'account' ? ' on' : '') + '" data-settab="account">الحساب والتطبيق</button>'
      + '</div>';

    let panelHtml = '';
    if (_activeSettingsTab === 'reading') {
      panelHtml =
        '<div class="set-clean-panel">'
        + '<div class="set-clean-card">'
        + '<div class="set-clean-card-head"><strong>هدف الورد اليومي للقراءة</strong><small>حدّد أي عدد صفحات يناسبك (حتى 1000 ص)</small></div>'
        + '<div class="chips-row sm set-cats-wrap" id="setHabitGoalPills">' + setGoalPills + '</div>'
        + '<div class="set-goal-stepper">'
        + '<span class="set-hint">عدد مخصص:</span>'
        + '<button type="button" id="setGoalDecBtn" class="set-goal-step-btn" aria-label="تقليل">−</button>'
        + '<input type="number" id="setGoalCustomInput" class="set-goal-num-inp" min="1" max="1000" value="' + hEv.dailyGoalPages + '" aria-label="عدد صفحات الورد اليومي"/>'
        + '<button type="button" id="setGoalIncBtn" class="set-goal-step-btn" aria-label="زيادة">+</button>'
        + '<span class="set-hint">صفحة/يوم</span>'
        + '<button type="button" id="setGoalSaveBtn" class="btn emerald sm" style="margin-inline-start:auto">تطبيق</button>'
        + '</div></div>'

        + '<div class="set-clean-card">'
        + '<div class="set-clean-card-head"><strong>الإشعارات الذكية ونغمة التنبيه</strong><small>تشجيع مخصّص باسم كتابك ونغمتك</small></div>'
        + '<div class="set-clean-row">'
        + '<div class="seg-row" id="setHabitNotifSeg">'
        + '<button type="button" data-hnotif="1" class="' + (hEv.notificationsEnabled ? 'on' : '') + '">مفعّلة</button>'
        + '<button type="button" data-hnotif="0" class="' + (!hEv.notificationsEnabled ? 'on' : '') + '">صامت</button>'
        + '</div>'
        + '<div class="seg-row" id="setNotifFreqSeg">'
        + '<button type="button" data-nfreq="1" class="' + (hEv.notifFrequency === 1 ? 'on' : '') + '">مرة</button>'
        + '<button type="button" data-nfreq="2" class="' + (hEv.notifFrequency === 2 ? 'on' : '') + '">مرتين</button>'
        + '<button type="button" data-nfreq="3" class="' + (hEv.notifFrequency === 3 ? 'on' : '') + '">3 مرات يومياً</button>'
        + '</div></div>'
        + '<div class="set-notif-times-grid" id="setNotifTimesGrid">'
        + '<label class="set-notif-time-chip' + (hEv.notifFrequency >= 2 ? '' : ' hidden') + '" id="setMorningTimeWrap"><span>صباحاً</span><input type="time" id="setHabitMorningTime" class="comp-time-inp" value="' + esc(hEv.morningTimeStr || '09:30') + '"/></label>'
        + '<label class="set-notif-time-chip' + (hEv.notifFrequency >= 3 ? '' : ' hidden') + '" id="setAfternoonTimeWrap"><span>عصراً</span><input type="time" id="setHabitAfternoonTime" class="comp-time-inp" value="' + esc(hEv.afternoonTimeStr || '15:30') + '"/></label>'
        + '<label class="set-notif-time-chip" id="setEveningTimeWrap"><span>مساءً</span><input type="time" id="setHabitTimeInput" class="comp-time-inp" value="' + esc(hEv.reminderTimeStr || '21:00') + '"/></label>'
        + '</div>'
        + '<div class="set-clean-row">'
        + '<span class="set-hint">أسلوب التشجيع:</span>'
        + '<div class="chips-row sm set-cats-wrap" id="setNotifStyleChips">' + styleChipsHtml + '</div>'
        + '</div>'
        + '<div class="set-style-desc" id="setNotifStyleDesc">' + esc(activeStyleObj.desc) + '</div>'
        + '<div class="set-clean-row">'
        + '<span class="set-hint">نغمة التنبيه:</span>'
        + '<div class="chips-row sm set-cats-wrap" id="setNotifToneChips">' + toneChipsHtml + '</div>'
        + '</div>'
        + '<details class="set-clean-details">'
        + '<summary><span>🔔 معاينة الإشعار وتجربة الصوت</span><span>عرض ‹</span></summary>'
        + '<div class="set-notif-preview" id="setNotifPreviewCard">'
        + '<div class="set-notif-preview-head">'
        + '<span class="set-notif-preview-badge" id="setPreviewMeta">معاينة • ' + esc(previewInit.slotLabel) + ' (' + esc(previewInit.styleLabel) + ')</span>'
        + '<div class="set-notif-slot-pills" id="setNotifSlotPills">'
        + '<button type="button" class="set-notif-slot-pill' + (previewInit.slot === 'morning' ? ' on' : '') + '" data-pslot="morning">صباحاً</button>'
        + '<button type="button" class="set-notif-slot-pill' + (previewInit.slot === 'afternoon' ? ' on' : '') + '" data-pslot="afternoon">عصراً</button>'
        + '<button type="button" class="set-notif-slot-pill' + (previewInit.slot === 'evening' ? ' on' : '') + '" data-pslot="evening">مساءً</button>'
        + '</div></div>'
        + '<div class="set-notif-preview-title" id="setNotifPreviewTitle">' + esc(previewInit.title) + '</div>'
        + '<div class="set-notif-preview-body" id="setNotifPreviewBody">' + esc(previewInit.body) + '</div>'
        + '<div class="set-notif-preview-foot">'
        + '<button type="button" id="setPlayChimeBtn" class="btn glass sm">🔊 سماع النغمة</button>'
        + '<button type="button" id="setRotateNotifPreviewBtn" class="btn glass sm">صياغة أخرى</button>'
        + '<button type="button" id="setTestHabitNotifBtn" class="btn emerald sm">إرسال إشعار تجريبي</button>'
        + '</div></div></details>'
        + '</div></div>';
    } else if (_activeSettingsTab === 'appearance') {
      panelHtml =
        '<div class="set-clean-panel">'
        + '<div class="set-clean-card">'
        + '<div class="set-clean-card-head"><strong>الواجهة البداية والكثافة</strong><small>تخصيص البطاقات والحركة</small></div>'
        + '<div class="set-clean-row"><span class="set-hint">مقدمة الرئيسية:</span>'
        + '<div class="seg-row" id="setContinueHeroSeg">'
        + '<button type="button" data-conthero="2" class="' + (focusMode === 'continue_only' ? 'on' : '') + '">متابعة فقط</button>'
        + '<button type="button" data-conthero="1" class="' + (focusMode === 'continue_next' ? 'on' : '') + '">متابعة + شبيه</button>'
        + '<button type="button" data-conthero="0" class="' + (focusMode === 'discovery' ? 'on' : '') + '">اكتشاف عام</button>'
        + '</div></div>'
        + '<div class="set-clean-row"><span class="set-hint">عند فتح مداد:</span>'
        + '<div class="seg-row" id="setAutoOpenLastSeg">'
        + '<button type="button" data-autoopen="0" class="' + (!state.autoOpenLastBook ? 'on' : '') + '">الواجهة الرئيسية</button>'
        + '<button type="button" data-autoopen="1" class="' + (state.autoOpenLastBook ? 'on' : '') + '">فتح آخر كتاب</button>'
        + '</div></div>'
        + '<div class="set-clean-row"><span class="set-hint">العرض والحركة:</span>'
        + '<div class="seg-row" id="setDensitySeg">'
        + '<button type="button" data-pdensity="normal" class="' + (state.gridDensity === 'normal' ? 'on' : '') + '">مريح</button>'
        + '<button type="button" data-pdensity="dense" class="' + (state.gridDensity === 'dense' ? 'on' : '') + '">مكثف</button>'
        + '</div>'
        + '<div class="seg-row" id="setMotionSeg">'
        + '<button type="button" data-pmotion="premium" class="' + (state.motionMode === 'premium' ? 'on' : '') + '">سلسة</button>'
        + '<button type="button" data-pmotion="reduced" class="' + (state.motionMode === 'reduced' ? 'on' : '') + '">مخففة</button>'
        + '</div></div>'
        + '<div class="set-clean-row"><span class="set-hint">تأثير التغبيش (Blur):</span>'
        + '<div class="seg-row" id="setBlurSeg">'
        + '<button type="button" data-pblur="1" class="' + (state.glassBlur !== false ? 'on' : '') + '">مفعّل (افتراضي)</button>'
        + '<button type="button" data-pblur="0" class="' + (state.glassBlur === false ? 'on' : '') + '">إيقاف لأقصى خفة</button>'
        + '</div></div>'
        + (isAndroid
          ? ('<div class="set-clean-row"><span class="set-hint">الاهتزاز اللمسي:</span>'
            + '<div class="seg-row" id="setHapticSeg">'
            + '<button type="button" data-phaptic="1" class="' + (state.hapticsEnabled !== false ? 'on' : '') + '">مفعّل</button>'
            + '<button type="button" data-phaptic="0" class="' + (state.hapticsEnabled === false ? 'on' : '') + '">معطّل</button>'
            + '</div></div>')
          : '')
        + '</div></div>';
    } else if (_activeSettingsTab === 'library') {
      panelHtml =
        '<div class="set-clean-panel">'
        + '<div class="set-clean-card">'
        + '<div class="set-clean-card-head"><strong>تفضيلات اللغة والصيغة والطول</strong><small>توجّه البحث والترشيحات الذكية</small></div>'
        + '<div class="set-clean-row"><span class="set-hint">لغة الكتب:</span>'
        + '<div class="seg-row" id="setLangSeg">'
        + '<button type="button" data-plang="both" class="' + (state.prefLang === 'both' ? 'on' : '') + '">الاثنان</button>'
        + '<button type="button" data-plang="ar" class="' + (state.prefLang === 'ar' ? 'on' : '') + '">العربية</button>'
        + '<button type="button" data-plang="en" class="' + (state.prefLang === 'en' ? 'on' : '') + '">الأجنبية</button>'
        + '</div></div>'
        + '<div class="set-clean-row"><span class="set-hint">صيغة التحميل:</span>'
        + '<div class="seg-row" id="setFmtSeg">'
        + '<button type="button" data-pfmt="pdf" class="' + (prefFmt === 'pdf' ? 'on' : '') + '">PDF أولاً</button>'
        + '<button type="button" data-pfmt="epub" class="' + (prefFmt === 'epub' ? 'on' : '') + '">EPUB أولاً</button>'
        + '</div></div>'
        + '<div class="set-clean-row"><span class="set-hint">طول الكتب (80%):</span>'
        + '<div class="seg-row" id="setLengthSeg">'
        + '<button type="button" data-plen="short" class="' + (state.prefLength === 'short' ? 'on' : '') + '">قصيرة (&lt;250 ص)</button>'
        + '<button type="button" data-plen="long" class="' + (state.prefLength === 'long' ? 'on' : '') + '">طويلة (250+ ص)</button>'
        + '<button type="button" data-plen="all" class="' + (state.prefLength === 'all' ? 'on' : '') + '">الاثنان</button>'
        + '</div></div></div>'

        + '<div class="set-clean-card">'
        + '<details class="set-clean-details">'
        + '<summary><span>🏷️ التصنيفات المفضلة للترشيحات (' + prefCats.length + ' محدد)</span><span>اختيار ‹</span></summary>'
        + '<div id="setCatChips" class="chips-row sm set-cats-wrap">' + catChips + '</div>'
        + '</details>'
        + '<div class="set-clean-row">'
        + '<span class="set-hint">الملفات والمرايا (+24 مصدراً):</span>'
        + '<div class="set-inline-row">'
        + '<button id="setPickBook" class="btn emerald sm">افتح كتابك</button>'
        + '<button id="setRefreshMirrors" class="btn glass sm">تحديث المرايا</button>'
        + '<button id="setClearCache" class="btn glass sm">مسح الكاش</button>'
        + '</div></div></div></div>';
    } else {
      panelHtml =
        '<div class="set-clean-panel">'
        + '<div class="set-clean-card" id="setCloudSocialCard">'
        + '<div class="set-clean-card-head"><strong>الحساب السحابي ونادي الأصدقاء</strong><small>' + (authSt.signedIn ? ('متصل: ' + esc(authSt.displayName)) : 'ربط Google للمزامنة ومنافسة الأصدقاء') + '</small></div>'
        + '<div class="set-inline-row">'
        + (authSt.signedIn
          ? ('<button type="button" id="setBtnBackupNow" class="btn emerald sm">نسخ احتياطي الآن</button>'
             + '<button type="button" id="setBtnRestoreNow" class="btn glass sm">استعادة السحابة</button>'
             + '<button type="button" id="setBtnOpenClub" class="btn glass sm">نادي الأصدقاء</button>'
             + '<button type="button" id="setBtnSignOut" class="btn glass sm">تسجيل الخروج</button>')
          : ('<button type="button" id="setBtnSignInGoogle" class="btn emerald sm">تسجيل بحساب Google</button>'
             + '<button type="button" id="setBtnOpenClub" class="btn glass sm">نادي الأصدقاء والمنافسة</button>'))
        + '</div></div>'

        + (isAndroid
          ? (() => {
              const noorSt = getNoorAuthState();
              const noorConn = isNoorAccountConnected();
              const verTxt = noorSt.verifiedAt ? (' • آخر فحص: ' + esc(formatNoorVerifiedAgo(noorSt.verifiedAt))) : '';
              return '<div class="set-clean-card" id="setNoorAccountCard">'
                + '<div class="set-clean-card-head"><strong>حساب مكتبة نور (التحميل المباشر ⚡)</strong><small style="color:' + (noorConn ? '#10b981' : '#f59e0b') + ';font-weight:700">'
                + (noorConn
                  ? ('● متصل ومُتحقّق منه ✓' + (noorSt.name ? (' (' + esc(noorSt.name) + ')') : '') + verTxt)
                  : ('● غير مسجّل الدخول — سجّل بالبريد أو Google لحفظ الجلسة' + verTxt))
                + '</small></div>'
                + '<div class="set-inline-row" style="gap:6px;flex-wrap:wrap">'
                + (noorConn
                  ? ('<button type="button" id="setBtnNoorVerify" class="btn emerald sm">فحص الحالة الآن</button>'
                     + '<button type="button" id="setBtnNoorConnect" class="btn glass sm">فتح / تبديل الحساب</button>'
                     + '<button type="button" id="setBtnNoorDisconnect" class="btn glass sm">تسجيل الخروج</button>')
                  : ('<button type="button" id="setBtnNoorConnect" class="btn emerald sm">تسجيل الدخول لمكتبة نور ⚡</button>'
                     + '<button type="button" id="setBtnNoorVerify" class="btn glass sm">فحص الجلسة</button>'))
                + '</div></div>';
            })()
          : '')

        + '<div class="set-clean-card" id="setFeedbackCard">'
        + '<div class="set-clean-card-head"><strong>تقييم مداد والتواصل مع المطور</strong><small>'
        + (sr > 0 ? ('تقييمك الحالي: ' + '★'.repeat(sr) + '☆'.repeat(5 - sr)) : 'رسائلك واقتراحاتك تصل للمطور مباشرة وبخصوصية')
        + '</small></div>'
        + '<div class="set-fb-quick-row">'
        + '<span class="set-hint">قيّم بنقرة:</span>'
        + '<div class="set-fb-stars" id="setQuickStars">'
        + [1, 2, 3, 4, 5].map(n =>
          '<button type="button" class="set-fb-qstar' + (n <= sr ? ' on' : '') + '" data-fb-qstar="' + n + '" aria-label="تقييم ' + n + ' نجوم">'
          + '<svg viewBox="0 0 24 24"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.51L12 17.3l-5.84 3.08 1.11-6.51-4.72-4.6 6.53-.95L12 2.4z"/></svg>'
          + '</button>'
        ).join('')
        + '</div></div>'
        + '<div class="set-inline-row">'
        + '<button type="button" id="setOpenFeedbackBtn" class="btn emerald sm">قيّم أو أرسل رسالة</button>'
        + '<button type="button" class="btn glass sm" data-fb-qcat="suggestion">💡 اقتراح</button>'
        + '<button type="button" class="btn glass sm" data-fb-qcat="bug">🐛 مشكلة</button>'
        + '</div></div>'

        + '<div class="set-clean-card">'
        + '<div class="set-clean-card-head"><strong>التحديث التلقائي وإصدار التطبيق</strong><small>الإصدار الحالي: v' + esc(verName) + '</small></div>'
        + '<div class="seg-row" id="setAutoUpdateSeg">'
        + '<button type="button" data-updmode="auto_download" class="' + (state.autoUpdateMode === 'auto_download' ? 'on' : '') + '">تلقائي بالكامل</button>'
        + '<button type="button" data-updmode="notify" class="' + (state.autoUpdateMode === 'notify' ? 'on' : '') + '">تنبيه فقط</button>'
        + '<button type="button" data-updmode="manual" class="' + (state.autoUpdateMode === 'manual' ? 'on' : '') + '">يدوي</button>'
        + '</div>'
        + '<div class="set-inline-row">'
        + '<button type="button" id="setCheckUpdateBtn" class="btn emerald sm">فحص التحديثات الآن</button>'
        + '<span class="set-hint" id="setUpdateStatusTxt">' + (_latestUpdateCache && _latestUpdateCache.hasUpdate ? ('يتوفر إصدار جديد v' + esc(_latestUpdateCache.versionName)) : 'متزامن مع أحدث إصدار') + '</span>'
        + '</div></div></div>';
    }

    $('setBody').innerHTML = themeHeaderHtml + tabsNavHtml + panelHtml;
    if (prevScroll > 0) $('setBody').scrollTop = prevScroll;

    $('setBody').querySelectorAll('[data-settab]').forEach(btn => {
      btn.onclick = () => {
        _activeSettingsTab = btn.dataset.settab || 'reading';
        $('setBody').scrollTop = 0;
        openSettings();
      };
    });

    if ($('setLangSeg')) {
      $('setLangSeg').querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          applyLangPreference(btn.dataset.plang);
          openSettings();
          KTB.toast('تم تحديث لغة الكتب المفضلة');
        };
      });
    }
    if ($('setFmtSeg')) {
      $('setFmtSeg').querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          if (KTB.haptic) KTB.haptic('light');
          applyFormatPreference(btn.dataset.pfmt);
          openSettings();
          KTB.toast('تم تعيين صيغة ' + String(btn.dataset.pfmt || 'pdf').toUpperCase() + ' كأولوية أولى للتحميل');
        };
      });
    }
    if ($('setLengthSeg')) {
      $('setLengthSeg').querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          if (KTB.haptic) KTB.haptic('light');
          const pl = btn.dataset.plen || 'all';
          applyLengthPreference(pl);
          openSettings();
        };
      });
    }
    if ($('setThemeSeg')) {
      $('setThemeSeg').querySelectorAll('[data-ptheme]').forEach(btn => {
        btn.onclick = () => {
          if (KTB.haptic) KTB.haptic('light');
          applyTheme(btn.dataset.ptheme || 'dark', btn);
          openSettings();
        };
      });
    }
    if ($('setAccentSeg')) {
      $('setAccentSeg').querySelectorAll('[data-paccent]').forEach(btn => {
        btn.onclick = () => {
          state.prefAccent = btn.dataset.paccent || 'emerald';
          localStorage.setItem('wq_accent', state.prefAccent);
          applyVisualPrefs();
          if (KTB.haptic) KTB.haptic('light');
          openSettings();
        };
      });
    }
    if ($('setMotionSeg')) {
      $('setMotionSeg').querySelectorAll('[data-pmotion]').forEach(btn => {
        btn.onclick = () => {
          state.motionMode = btn.dataset.pmotion === 'reduced' ? 'reduced' : 'premium';
          localStorage.setItem('wq_motion', state.motionMode);
          applyVisualPrefs();
          if (KTB.haptic) KTB.haptic('light');
          openSettings();
        };
      });
    }
    if ($('setDensitySeg')) {
      $('setDensitySeg').querySelectorAll('[data-pdensity]').forEach(btn => {
        btn.onclick = () => {
          state.gridDensity = btn.dataset.pdensity === 'dense' ? 'dense' : 'normal';
          localStorage.setItem('wq_density', state.gridDensity);
          applyVisualPrefs();
          if (KTB.haptic) KTB.haptic('light');
          openSettings();
        };
      });
    }
    if ($('setBlurSeg')) {
      $('setBlurSeg').querySelectorAll('[data-pblur]').forEach(btn => {
        btn.onclick = () => {
          state.glassBlur = btn.dataset.pblur !== '0';
          localStorage.setItem('wq_glass_blur', state.glassBlur ? '1' : '0');
          applyVisualPrefs();
          if (KTB.haptic) KTB.haptic('light');
          openSettings();
        };
      });
    }
    if ($('setHapticSeg')) {
      $('setHapticSeg').querySelectorAll('[data-phaptic]').forEach(btn => {
        btn.onclick = () => {
          state.hapticsEnabled = btn.dataset.phaptic !== '0';
          localStorage.setItem('wq_haptics', state.hapticsEnabled ? '1' : '0');
          applyVisualPrefs();
          if (state.hapticsEnabled && KTB.haptic) KTB.haptic('medium');
          openSettings();
        };
      });
    }
    if ($('setCatChips')) {
      $('setCatChips').querySelectorAll('[data-pref-cat]').forEach(btn => {
        btn.onclick = () => {
          const cid = btn.dataset.prefCat;
          const curr = Array.isArray(state.prefCats) ? state.prefCats.slice() : [];
          const idx = curr.indexOf(cid);
          if (idx >= 0) curr.splice(idx, 1);
          else curr.push(cid);
          state.prefCats = curr;
          saveJson('wq_pref_cats', curr);
          btn.classList.toggle('on', idx < 0);
          const sumSpan = btn.closest('details') && btn.closest('details').querySelector('summary span');
          if (sumSpan) sumSpan.textContent = '🏷️ التصنيفات المفضلة للترشيحات (' + curr.length + ' محدد)';
          _bootUsedHomeSnap = false;
          state._lastHomeAlloc = null;
          refreshRecommendationShelves();
        };
      });
    }
    if ($('setAutoOpenLastSeg')) {
      $('setAutoOpenLastSeg').querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          state.autoOpenLastBook = btn.dataset.autoopen === '1';
          localStorage.setItem('wq_auto_open_last', state.autoOpenLastBook ? '1' : '0');
          $('setAutoOpenLastSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === btn));
          if (KTB.haptic) KTB.haptic('light');
        };
      });
    }

    if (HABIT && $('setBody')) {
      $('setBody').querySelectorAll('#setContinueHeroSeg button').forEach(btn => {
        btn.onclick = () => {
          const val = btn.dataset.conthero;
          const nextMode = val === '2' ? 'continue_only' : (val === '0' ? 'discovery' : 'continue_next');
          setHeroFocusMode(nextMode);
          $('setBody').querySelectorAll('#setContinueHeroSeg button').forEach(x => x.classList.toggle('on', x === btn));
          renderHero();
          const msg = nextMode === 'continue_only'
            ? 'المقدمة تعرض متابعة آخر كتاب فقط'
            : (nextMode === 'discovery' ? 'المقدمة في وضع الاكتشاف العام' : 'المقدمة تعرض متابعة آخر كتاب مع الترشيح التالي');
          KTB.toast(msg);
        };
      });
      let previewSlot = previewInit.slot || 'evening';
      const refreshNotifPreview = (rotateCopy) => {
        if (!HABIT || !HABIT.buildNotificationSample) return previewInit;
        const samp = HABIT.buildNotificationSample({ slot: previewSlot, rotate: !!rotateCopy, ignoreCompleted: true });
        if ($('setPreviewMeta')) $('setPreviewMeta').textContent = 'معاينة • ' + samp.slotLabel + ' (' + samp.styleLabel + ')';
        if ($('setNotifPreviewTitle')) $('setNotifPreviewTitle').textContent = samp.title;
        if ($('setNotifPreviewBody')) $('setNotifPreviewBody').textContent = samp.body;
        $('setBody').querySelectorAll('#setNotifSlotPills [data-pslot]').forEach(p => {
          p.classList.toggle('on', p.dataset.pslot === samp.slot);
        });
        return samp;
      };
      const applyDailyGoalPages = (rawVal) => {
        const pages = Math.max(1, Math.min(1000, Math.round(Number(rawVal) || 15)));
        HABIT.updateConfig({ dailyGoalPages: pages });
        if ($('setGoalCustomInput')) $('setGoalCustomInput').value = String(pages);
        $('setBody').querySelectorAll('#setHabitGoalPills [data-set-goal]').forEach(x => {
          x.classList.toggle('on', Number(x.dataset.setGoal) === pages);
        });
        renderHero();
        renderCompanionWidget();
        refreshNotifPreview(false);
        KTB.toast('تم تحديد الورد اليومي: ' + pages + ' صفحة');
      };
      $('setBody').querySelectorAll('#setHabitGoalPills [data-set-goal]').forEach(btn => {
        btn.onclick = () => applyDailyGoalPages(Number(btn.dataset.setGoal));
      });
      if ($('setGoalDecBtn') && $('setGoalCustomInput')) {
        $('setGoalDecBtn').onclick = () => {
          const cur = Math.max(1, Number($('setGoalCustomInput').value) || 15);
          const step = cur > 100 ? 10 : 5;
          $('setGoalCustomInput').value = String(Math.max(1, cur - step));
        };
      }
      if ($('setGoalIncBtn') && $('setGoalCustomInput')) {
        $('setGoalIncBtn').onclick = () => {
          const cur = Math.max(1, Number($('setGoalCustomInput').value) || 15);
          const step = cur >= 100 ? 10 : 5;
          $('setGoalCustomInput').value = String(Math.min(1000, cur + step));
        };
      }
      if ($('setGoalSaveBtn') && $('setGoalCustomInput')) {
        $('setGoalSaveBtn').onclick = () => applyDailyGoalPages($('setGoalCustomInput').value);
      }
      if ($('setGoalCustomInput')) {
        $('setGoalCustomInput').onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            applyDailyGoalPages($('setGoalCustomInput').value);
          }
        };
      }
      if ($('setHabitTimeInput')) {
        $('setHabitTimeInput').onchange = (e) => {
          HABIT.updateConfig({ reminderTime: e.target.value || '21:00' });
          renderCompanionWidget();
          KTB.toast('تم تحديث وقت تذكير المساء: ' + (e.target.value || '21:00'));
        };
      }
      if ($('setHabitMorningTime')) {
        $('setHabitMorningTime').onchange = (e) => {
          HABIT.updateConfig({ morningTime: e.target.value || '09:30' });
          KTB.toast('تم تحديث وقت تذكير الصباح: ' + (e.target.value || '09:30'));
        };
      }
      if ($('setHabitAfternoonTime')) {
        $('setHabitAfternoonTime').onchange = (e) => {
          HABIT.updateConfig({ afternoonTime: e.target.value || '15:30' });
          KTB.toast('تم تحديث وقت تذكير العصر: ' + (e.target.value || '15:30'));
        };
      }
      $('setBody').querySelectorAll('#setNotifStyleChips [data-nstyle]').forEach(btn => {
        btn.onclick = () => {
          const stId = btn.dataset.nstyle || 'smart';
          HABIT.updateConfig({ notifStyle: stId });
          $('setBody').querySelectorAll('#setNotifStyleChips [data-nstyle]').forEach(x => x.classList.toggle('on', x === btn));
          const stMeta = notifStylesList.find(s => s.id === stId);
          if ($('setNotifStyleDesc') && stMeta) $('setNotifStyleDesc').textContent = stMeta.desc;
          refreshNotifPreview(true);
          KTB.toast('تم اعتماد أسلوب الإشعارات: ' + (stMeta ? stMeta.label : stId));
        };
      });
      $('setBody').querySelectorAll('#setNotifFreqSeg [data-nfreq]').forEach(btn => {
        btn.onclick = () => {
          const freq = Number(btn.dataset.nfreq) || 3;
          HABIT.updateConfig({ notifFrequency: freq });
          $('setBody').querySelectorAll('#setNotifFreqSeg [data-nfreq]').forEach(x => x.classList.toggle('on', x === btn));
          if ($('setMorningTimeWrap')) $('setMorningTimeWrap').classList.toggle('hidden', freq < 2);
          if ($('setAfternoonTimeWrap')) $('setAfternoonTimeWrap').classList.toggle('hidden', freq < 3);
          renderCompanionWidget();
          KTB.toast('سيصلك التذكير ' + (freq === 1 ? 'مرة واحدة' : (freq === 2 ? 'مرتين' : '3 مرات')) + ' في اليوم عند عدم إتمام وردك');
        };
      });
      $('setBody').querySelectorAll('#setNotifSlotPills [data-pslot]').forEach(btn => {
        btn.onclick = () => {
          previewSlot = btn.dataset.pslot || 'evening';
          refreshNotifPreview(false);
        };
      });
      if ($('setRotateNotifPreviewBtn')) {
        $('setRotateNotifPreviewBtn').onclick = () => refreshNotifPreview(true);
      }
      if ($('setPlayChimeBtn')) {
        $('setPlayChimeBtn').onclick = () => {
          if (KTB.haptic) KTB.haptic('light');
          const played = KTB.playNotificationTone
            ? KTB.playNotificationTone(curNotifTone)
            : (KTB.playNotificationChime && KTB.playNotificationChime());
          if (played) {
            const metaT = notifTonesList.find(t => t.id === curNotifTone);
            KTB.toast('سماع: ' + (metaT ? metaT.label : 'نغمة الإشعارات'));
          } else {
            KTB.toast('تعمل النغمات المخصصة داخل تطبيق الأندرويد');
          }
        };
      }
      $('setBody').querySelectorAll('#setNotifToneChips [data-ntone]').forEach(btn => {
        btn.onclick = () => {
          const tid = btn.dataset.ntone || 'chime';
          curNotifTone = tid;
          try { localStorage.setItem('wq_notif_tone', tid); } catch (_) { }
          if (KTB.setNotificationTone) KTB.setNotificationTone(tid);
          if (KTB.playNotificationTone) KTB.playNotificationTone(tid);
          if (KTB.haptic) KTB.haptic('light');
          $('setBody').querySelectorAll('#setNotifToneChips [data-ntone]').forEach(x => x.classList.toggle('on', x === btn));
          const metaT = notifTonesList.find(t => t.id === tid);
          KTB.toast('تم اختيار نغمة الإشعار: ' + (metaT ? metaT.label : tid));
        };
      });
      $('setBody').querySelectorAll('#setHabitNotifSeg button').forEach(btn => {
        btn.onclick = () => {
          const on = btn.dataset.hnotif === '1';
          HABIT.updateConfig({ notificationsEnabled: on });
          if (on && KTB.requestNotificationPermission) KTB.requestNotificationPermission();
          $('setBody').querySelectorAll('#setHabitNotifSeg button').forEach(x => x.classList.toggle('on', x === btn));
          renderCompanionWidget();
          KTB.toast(on ? 'تم تفعيل تذكيرات القراءة الذكية' : 'تم كتم التذكير اليومي');
        };
      });
      if ($('setTestHabitNotifBtn')) {
        $('setTestHabitNotifBtn').onclick = () => {
          if (KTB.requestNotificationPermission) KTB.requestNotificationPermission();
          const samp = refreshNotifPreview(true);
          if (KTB.testReadingNotification) KTB.testReadingNotification(previewSlot, samp);
          KTB.toast(samp.title + ' — ' + samp.body);
        };
      }
    }
    if ($('setBtnOpenClub')) {
      $('setBtnOpenClub').onclick = () => {
        $('settingsModal').classList.add('hidden');
        openSocialClub('today');
      };
    }
    if ($('setBtnSignInGoogle')) {
      $('setBtnSignInGoogle').onclick = () => {
        $('settingsModal').classList.add('hidden');
        triggerGoogleSignInFlow();
      };
    }
    if ($('setBtnBackupNow')) {
      $('setBtnBackupNow').onclick = async () => {
        if (!SOCIAL) return;
        KTB.toast('جاري رفع النسخة الاحتياطية...');
        try {
          const res = await SOCIAL.backupToCloud(buildCloudSyncExtra());
          KTB.toast(res && res.ok ? 'تم حفظ نسختك السحابية بنجاح' : ((res && res.message) || 'تعذر الحفظ'));
        } catch (e) { KTB.toast('تعذر الرفع: ' + ((e && e.message) || 'خطأ')); }
      };
    }
    if ($('setBtnRestoreNow')) {
      $('setBtnRestoreNow').onclick = async () => {
        if (!SOCIAL) return;
        KTB.toast('جاري الاستعادة من السحابة...');
        try {
          const res = await SOCIAL.restoreFromCloud();
          if (res && res.ok) {
            reloadAppAfterRestore();
            KTB.toast('تمت استعادة مكتبتك ورفوفك وتقدمك بنجاح!');
          } else {
            KTB.toast((res && res.message) || 'لا توجد نسخة محفوظة');
          }
        } catch (e) { KTB.toast('تعذر الاستعادة: ' + ((e && e.message) || 'خطأ')); }
      };
    }
    if ($('setBtnSignOut')) {
      $('setBtnSignOut').onclick = () => {
        if (SOCIAL) SOCIAL.signOut();
        openSettings();
        KTB.toast('تم تسجيل الخروج من الحساب');
      };
    }
    if ($('setBtnNoorVerify')) {
      $('setBtnNoorVerify').onclick = () => verifyNoorAccountLive({ fromSettings: true });
    }
    if ($('setBtnNoorConnect')) {
      $('setBtnNoorConnect').onclick = () => connectNoorAccountWithGoogle({ fromSettings: true });
    }
    if ($('setBtnNoorDisconnect')) {
      $('setBtnNoorDisconnect').onclick = () => disconnectNoorAccount();
    }

    if ($('setPickBook')) $('setPickBook').onclick = () => { $('settingsModal').classList.add('hidden'); KTB.pickLocalBook(); };
    if ($('setRefreshMirrors')) {
      $('setRefreshMirrors').onclick = async () => {
        KTB.toast('جاري فحص أفضل المرايا...');
        await S.refreshMirrors();
        KTB.toast('المكتبات جاهزة ومتصلة');
      };
    }
    if ($('setClearCache')) $('setClearCache').onclick = () => { KTB.clearCache(); KTB.toast('تم مسح ذاكرة التخزين المؤقت'); };
    if ($('setAutoUpdateSeg')) {
      $('setAutoUpdateSeg').querySelectorAll('[data-updmode]').forEach(btn => {
        btn.onclick = () => {
          state.autoUpdateMode = btn.dataset.updmode || 'auto_download';
          localStorage.setItem('wq_auto_update_mode', state.autoUpdateMode);
          $('setAutoUpdateSeg').querySelectorAll('[data-updmode]').forEach(x => x.classList.toggle('on', x === btn));
          if (KTB.haptic) KTB.haptic('light');
          const msg = state.autoUpdateMode === 'auto_download'
            ? 'تم تفعيل التحميل والتثبيت التلقائي للتحديثات الجديدة'
            : (state.autoUpdateMode === 'notify' ? 'سيتم تنبيهك تلقائياً فور توفر تحديث جديد' : 'تم ضبط فحص التحديثات على الوضع اليدوي');
          KTB.toast(msg);
        };
      });
    }
    if ($('setCheckUpdateBtn')) {
      $('setCheckUpdateBtn').onclick = () => checkAppUpdate({ silent: false });
    }
    if ($('setFeedbackCard')) {
      $('setFeedbackCard').querySelectorAll('[data-fb-qstar]').forEach(btn => {
        btn.onclick = () => {
          const r = Number(btn.dataset.fbQstar || 5);
          if (KTB.haptic) KTB.haptic('light');
          closeModalSmooth('settingsModal');
          openFeedbackModal({ rating: r, category: r <= 2 ? 'bug' : 'comment' });
        };
      });
      if ($('setOpenFeedbackBtn')) {
        $('setOpenFeedbackBtn').onclick = () => {
          closeModalSmooth('settingsModal');
          openFeedbackModal({ category: 'suggestion' });
        };
      }
      $('setFeedbackCard').querySelectorAll('[data-fb-qcat]').forEach(btn => {
        btn.onclick = () => {
          const cat = btn.dataset.fbQcat || 'suggestion';
          closeModalSmooth('settingsModal');
          openFeedbackModal({ category: cat });
        };
      });
    }
  }

  // ------------------------------------------------------------------ Audiobooks Module (Streaming, Offline Download, Player & Home Widget Sync)
  const AB_REG = new Map();
  let _abSeeking = false;
  let _abBarDismissed = false;
  let _abLastSavedPosAt = 0;
  let _abLastAudioErr = '';
  const AB_SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
  const AB_SLEEP_STEPS = [0, 15, 30, 45, 60, -1];

  function registerAudiobook(ab) {
    if (!ab || !ab.id) return ab;
    AB_REG.set(ab.id, ab);
    return ab;
  }

  function getCuratedAudiobooks() {
    const list = (CATS && Array.isArray(CATS.AUDIOBOOKS_CURATED)) ? CATS.AUDIOBOOKS_CURATED : [];
    list.forEach(registerAudiobook);
    return list;
  }

  function cleanAbId(raw) {
    return String(raw || 'book').replace(/[^a-zA-Z0-9-]/g, '_');
  }

  function abTrackJobPrefix(ab, idx) {
    return 'ab_' + cleanAbId(ab.id) + '__ch' + idx + '_';
  }

  function abTrackJobId(ab, idx, fmt) {
    return abTrackJobPrefix(ab, idx) + String(fmt || 'mp3').toLowerCase();
  }

  function parseAbJobId(jobId) {
    const m = /^ab_(.+?)__ch(\d+)_/i.exec(String(jobId || ''));
    if (!m) return null;
    return { cleanId: m[1], chapterIdx: Number(m[2]) };
  }

  function formatAudioMs(ms) {
    const tot = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const h = Math.floor(tot / 3600);
    const m = Math.floor((tot % 3600) / 60);
    const s = tot % 60;
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    return h > 0 ? (pad(h) + ':' + pad(m) + ':' + pad(s)) : (pad(m) + ':' + pad(s));
  }

  function findAudioJobForTrack(ab, track, idx) {
    const prefix = abTrackJobPrefix(ab, idx);
    const tUrl = track && track.url ? String(track.url) : '';
    let best = null;
    for (const j of (state.downloads || [])) {
      if (!j) continue;
      if (j.id && String(j.id).startsWith(prefix)) {
        if (j.status === 'done') return j;
        best = best || j;
      } else if (tUrl && j.url === tUrl && isAudioFileItem(j.format, j.fileName, j.localUri || j.uri)) {
        if (j.status === 'done') return j;
        best = best || j;
      }
    }
    return best;
  }

  function findOfflineAudioForBook(ab) {
    const curatedPrefix = 'ab_' + cleanAbId(ab.id) + '__ch';
    const matches = [];
    for (const item of getOfflineAudioTracks()) {
      if (item.bookId === ab.id || (item.downloadId && String(item.downloadId).startsWith(curatedPrefix))) {
        matches.push(item);
      }
    }
    return matches;
  }

  function getOfflineAudioTracks() {
    getCuratedAudiobooks();
    const out = [];
    const seen = new Set();
    for (const j of (state.downloads || [])) {
      if (!j || j.status !== 'done') continue;
      if (!isAudioFileItem(j.format, j.fileName, j.localUri || j.uri)) continue;
      const uri = String(j.localUri || j.uri || '').trim();
      if (!uri || seen.has(uri)) continue;
      seen.add(uri);
      const parsed = parseAbJobId(j.id);
      let bookRef = null;
      if (parsed) {
        for (const candidate of AB_REG.values()) {
          if (cleanAbId(candidate.id) === parsed.cleanId) { bookRef = candidate; break; }
        }
      }
      out.push({
        id: j.id || uri,
        bookId: bookRef ? bookRef.id : (parsed ? parsed.cleanId : (j.bookId || ('dl_' + cleanAbId(j.title || uri)))),
        chapterIdx: parsed ? parsed.chapterIdx : 0,
        title: j.title || (bookRef && bookRef.title) || j.fileName || 'كتاب صوتي',
        author: (bookRef && bookRef.author) || j.source || 'محمل على الجهاز',
        cover: (bookRef && bookRef.cover) || '',
        uri,
        fileName: j.fileName || '',
        format: String(j.format || 'mp3').toLowerCase(),
        sizeBytes: Number(j.bytes || j.downloaded || 0),
        downloadId: j.id,
        jobUrl: j.url || '',
        sourceKind: 'download',
        modifiedAt: Number(j.finishedAt || j.createdAt || 0),
      });
    }
    for (const p of (state.pickedAudioBooks || [])) {
      const uri = String(p && p.uri || '').trim();
      if (!uri || seen.has(uri)) continue;
      seen.add(uri);
      out.push({
        id: p.id || ('picked_' + cleanAbId(uri)),
        bookId: p.bookId || ('picked_' + cleanAbId(uri)),
        chapterIdx: Number(p.chapterIdx || 0),
        title: p.title || p.fileName || 'ملف صوتي محلي',
        author: p.author || 'ملف من جهازك',
        cover: p.cover || '',
        uri,
        fileName: p.fileName || '',
        format: String((p.fileName || uri).split('.').pop() || 'mp3').toLowerCase(),
        sizeBytes: Number(p.sizeBytes || 0),
        downloadId: '',
        jobUrl: '',
        sourceKind: 'picked',
        modifiedAt: Number(p.addedAt || 0),
      });
    }
    out.sort((a, b) => (b.modifiedAt || 0) - (a.modifiedAt || 0));
    return out;
  }

  function getChapterOrigIdx(tr, fallbackIdx) {
    return (tr && Number.isFinite(Number(tr._origIdx))) ? Number(tr._origIdx) : Number(fallbackIdx || 0);
  }

  function stampTracksOrigIdx(list) {
    if (!Array.isArray(list)) return list;
    list.forEach((t, idx) => {
      if (t && !Number.isFinite(Number(t._origIdx))) t._origIdx = idx;
    });
    return list;
  }

  async function resolveTracksForBook(ab) {
    if (!ab) return [];
    registerAudiobook(ab);
    const cached = state.abTracksCache[ab.id];
    if (Array.isArray(cached) && cached.length) return stampTracksOrigIdx(cached);
    if (Array.isArray(ab.preloadedTracks) && ab.preloadedTracks.length) {
      const mapped = ab.preloadedTracks.map((t, idx) => ({
        _origIdx: idx,
        idx: Number.isFinite(t.idx) ? t.idx : idx,
        title: t.title || ('الفصل ' + (idx + 1)),
        ytVideoId: t.ytVideoId || '',
        url: t.url || '',
        durationSec: Number(t.durationSec || 0),
        durationLabel: t.durationLabel || (t.durationSec && S && S.formatDurationLabel ? S.formatDurationLabel(t.durationSec) : ''),
        format: String(t.format || 'mp3').toLowerCase(),
        sizeBytes: Number(t.sizeBytes || 0),
      }));
      state.abTracksCache[ab.id] = mapped;
      return mapped;
    }
    if (S && typeof S.resolveAudiobookTracks === 'function') {
      const resolved = await S.resolveAudiobookTracks(ab);
      if (Array.isArray(resolved) && resolved.length) {
        stampTracksOrigIdx(resolved);
        state.abTracksCache[ab.id] = resolved;
        return resolved;
      }
    }
    return [];
  }

  async function downloadAudioTrack(ab, track, idx) {
    if (!track) {
      KTB.toast('لا يوجد رابط مباشر لتحميل هذا الفصل');
      return;
    }
    const origIdx = getChapterOrigIdx(track, idx);
    if (track.ytVideoId && S && typeof S.resolveSingleAudioTrackUrl === 'function') {
      KTB.toast('جاري تجهيز رابط التحميل الصوتي...');
      await S.resolveSingleAudioTrackUrl(track);
    }
    if (!track.url) {
      KTB.toast('لا يوجد رابط مباشر لتحميل هذا الفصل');
      return;
    }
    const fmt = String(track.format || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
    const dlId = abTrackJobId(ab, origIdx, fmt);
    const titleStr = (ab.title || 'كتاب مسموع') + (track.title ? (' - ' + track.title) : '');
    KTB.downloadBook({
      id: dlId,
      title: titleStr,
      url: track.url,
      format: fmt,
      source: ab.source || 'كتب مسموعة',
      referer: ab.url || '',
    });
    KTB.toast('بدأ تحميل الفصل للاستماع بدون إنترنت: ' + titleStr);
    syncDownloadsFromNative();
    refreshAudiobookLiveUi();
  }

  async function downloadAllAudioChapters(ab, customTracks) {
    if (!ab) return;
    KTB.toast('جاري تجهيز ملفات الكتاب للتحميل...');
    const baseTracks = await resolveTracksForBook(ab);
    const tracks = Array.isArray(customTracks) && customTracks.length ? customTracks : baseTracks;
    if (!tracks.length) {
      KTB.toast('تعذر العثور على ملفات صوتية لهذا الكتاب');
      return;
    }
    if (S && typeof S.resolveSingleAudioTrackUrl === 'function') {
      const ytNeed = tracks.filter(t => t && t.ytVideoId);
      for (let i = 0; i < ytNeed.length; i += 4) {
        await Promise.allSettled(ytNeed.slice(i, i + 4).map(t => S.resolveSingleAudioTrackUrl(t)));
      }
    }
    let started = 0;
    for (let i = 0; i < tracks.length; i++) {
      const tr = tracks[i];
      if (!tr || !tr.url) continue;
      const origIdx = getChapterOrigIdx(tr, i);
      const existing = findAudioJobForTrack(ab, tr, origIdx);
      if (existing && (existing.status === 'done' || existing.status === 'downloading' || existing.status === 'queued')) continue;
      const fmt = String(tr.format || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
      KTB.downloadBook({
        id: abTrackJobId(ab, origIdx, fmt),
        title: (ab.title || 'كتاب مسموع') + (baseTracks.length > 1 && tr.title ? (' - ' + tr.title) : ''),
        url: tr.url,
        format: fmt,
        source: ab.source || 'كتب مسموعة',
        referer: ab.url || '',
      });
      started++;
    }
    if (started > 0) {
      KTB.toast('تمت إضافة ' + started + ' مقطع صوتي لقائمة التحميل');
      syncDownloadsFromNative();
      refreshAudiobookLiveUi();
    } else {
      KTB.toast('جميع المقاطع المحددة محملة أو قيد التحميل بالفعل');
    }
  }

  async function playAudioBook(ab, trackIdx, forceMode, customTracks) {
    if (!ab) return;
    registerAudiobook(ab);
    let baseTracks = state.abTracksCache[ab.id];
    if (!baseTracks || !baseTracks.length) {
      KTB.toast('جاري تجهيز المشغل الصوتي...');
      baseTracks = await resolveTracksForBook(ab);
    } else {
      stampTracksOrigIdx(baseTracks);
    }
    if (!baseTracks || !baseTracks.length) {
      KTB.toast('تعذر تحميل مقاطع الصوت لهذا الكتاب حالياً');
      return;
    }
    let tracks = Array.isArray(customTracks) && customTracks.length ? customTracks : baseTracks;
    const saved = state.abProgressMap[ab.id] || null;
    let idx = Number.isFinite(trackIdx) ? Number(trackIdx) : ((!customTracks && saved) ? Number(saved.chapterIdx || 0) : 0);
    if (idx < 0 || idx >= tracks.length) idx = 0;
    const track = tracks[idx];
    const trackOrigIdx = getChapterOrigIdx(track, idx);
    const dlJob = findAudioJobForTrack(ab, track, trackOrigIdx);
    const localUri = (dlJob && dlJob.status === 'done') ? (dlJob.localUri || dlJob.uri || '') : '';
    const useOffline = forceMode === 'offline' ? !!localUri : (forceMode === 'online' ? false : !!localUri);
    if (!useOffline && track && track.ytVideoId && S && typeof S.resolveSingleAudioTrackUrl === 'function') {
      if (!track.url) {
        _abBarDismissed = false;
        syncAudioPlayerUi({
          bookId: ab.id,
          title: ab.title || 'كتاب مسموع',
          author: ab.author || '',
          chapterTitle: track.title || ('الفصل ' + (idx + 1)),
          chapterIdx: idx,
          coverUrl: ab.cover || '',
          isOffline: false,
          durationMs: Math.round(Number(track.durationSec || 0) * 1000),
          positionMs: 0,
          isPlaying: true,
          isPreparing: true,
          stopped: false,
          speed: (state.abAudioState && Number(state.abAudioState.speed)) || 1.0,
        });
      }
      await S.resolveSingleAudioTrackUrl(track);
      const restYt = tracks.filter(t => t && t !== track && t.ytVideoId).slice(0, 15);
      if (restYt.length) {
        Promise.allSettled(restYt.map(t => S.resolveSingleAudioTrackUrl(t))).catch(() => {});
      }
    }
    if (!useOffline && (!track || !track.url)) {
      KTB.toast('تعذر استخراج رابط البث الصوتي لهذا المقطع حالياً');
      return;
    }
    if (forceMode === 'offline' && !localUri) {
      if (track && track.url) {
        downloadAudioTrack(ab, track, trackOrigIdx);
        return;
      }
      KTB.toast('هذا الفصل غير محمل على جهازك بعد');
      return;
    }
    const seekMs = (!customTracks && saved && Number(saved.chapterIdx) === trackOrigIdx && Number(saved.positionMs) > 2000)
      ? Number(saved.positionMs)
      : 0;
    const chaptersPayload = tracks.map((t, i) => {
      const oIdx = getChapterOrigIdx(t, i);
      const j = findAudioJobForTrack(ab, t, oIdx);
      const lUri = (j && j.status === 'done') ? (j.localUri || j.uri || '') : '';
      return {
        idx: i,
        origIdx: oIdx,
        title: t.title || ('الفصل ' + (i + 1)),
        url: t.url || '',
        localUri: lUri,
        format: t.format || 'mp3',
        durationMs: Math.round(Number(t.durationSec || 0) * 1000),
      };
    });
    const speed = (state.abAudioState && Number(state.abAudioState.speed)) || 1.0;
    const payload = {
      bookId: ab.id,
      title: ab.title || 'كتاب مسموع',
      author: ab.author || '',
      chapterTitle: track.title || ('الفصل ' + (idx + 1)),
      chapterIdx: idx,
      chapters: chaptersPayload,
      srcUrl: useOffline ? '' : (track.url || ''),
      localUri: useOffline ? localUri : '',
      coverUrl: ab.cover || '',
      isOffline: useOffline,
      durationMs: Math.round(Number(track.durationSec || 0) * 1000),
      seekMs,
      speed,
    };
    state.abCurrentBook = { id: ab.id, title: ab.title, author: ab.author, cover: ab.cover || '' };
    saveJson('wq_ab_current', state.abCurrentBook);
    _abLastAudioErr = '';
    _abBarDismissed = false;
    if (KTB.audioPlay) KTB.audioPlay(payload);
    syncAudioPlayerUi({
      ...payload,
      isPlaying: true,
      isPreparing: true,
      stopped: false,
      positionMs: seekMs,
    });
  }

  function playOfflineAudioItem(item) {
    if (!item || !item.uri) return;
    _abBarDismissed = false;
    const bookRef = item.bookId && AB_REG.get(item.bookId);
    if (bookRef && (state.abTracksCache[bookRef.id] || bookRef.preloadedTracks)) {
      playAudioBook(bookRef, item.chapterIdx || 0, 'offline');
      return;
    }
    const fakeAb = {
      id: item.bookId || item.id,
      title: item.title || 'ملف صوتي محلي',
      author: item.author || 'محمل على الجهاز',
      cover: item.cover || '',
      preloadedTracks: [{
        idx: 0,
        title: item.fileName || item.title || 'ملف صوتي',
        url: '',
        durationSec: 0,
        format: item.format || 'mp3',
      }],
    };
    const saved = state.abProgressMap[fakeAb.id] || null;
    const seekMs = (saved && Number(saved.positionMs) > 2000) ? Number(saved.positionMs) : 0;
    const speed = (state.abAudioState && Number(state.abAudioState.speed)) || 1.0;
    const payload = {
      bookId: fakeAb.id,
      title: fakeAb.title,
      author: fakeAb.author,
      chapterTitle: item.fileName || fakeAb.title,
      chapterIdx: 0,
      chapters: [{ idx: 0, title: fakeAb.title, url: '', localUri: item.uri, format: item.format || 'mp3', durationMs: 0 }],
      srcUrl: '',
      localUri: item.uri,
      coverUrl: fakeAb.cover,
      isOffline: true,
      durationMs: 0,
      seekMs,
      speed,
    };
    state.abCurrentBook = { id: fakeAb.id, title: fakeAb.title, author: fakeAb.author, cover: fakeAb.cover };
    saveJson('wq_ab_current', state.abCurrentBook);
    _abLastAudioErr = '';
    _abBarDismissed = false;
    if (KTB.audioPlay) KTB.audioPlay(payload);
    syncAudioPlayerUi({ ...payload, isPlaying: true, isPreparing: true, stopped: false, positionMs: seekMs });
  }

  function deleteOfflineAudioItem(item) {
    if (!item) return;
    if (item.sourceKind === 'picked') {
      state.pickedAudioBooks = (state.pickedAudioBooks || []).filter(p => p && p.uri !== item.uri);
      saveJson('wq_picked_audio_v1', state.pickedAudioBooks);
    } else {
      if (item.uri && KTB.deleteLocalBook) KTB.deleteLocalBook(item.uri);
      if (item.downloadId && KTB.removeDownload) KTB.removeDownload(item.downloadId);
      state.downloads = (state.downloads || []).filter(d => d && d.id !== item.downloadId && (d.localUri || d.uri) !== item.uri);
    }
    invalidateOwnedCache();
    renderAudiobooks();
    refreshAudiobookModalChapters();
    KTB.toast('تمت إزالة الملف الصوتي من الجهاز');
  }

  let _lastAbPlayingKey = '';
  let _lastAbModalChKey = '';
  let _lastAbCardTrackKey = '';
  let _lastAbMediaKey = '';

  function getAudiobooksRenderSig() {
    const abTotal = (CATS && typeof CATS.getAudiobooksTotalCount === 'function')
      ? CATS.getAudiobooksTotalCount(state.abCat, state.abMode)
      : 0;
    return [
      state.abMode,
      state.abCat,
      state.abQuery,
      state.abSearching ? '1' : '0',
      state.abLimit || 48,
      state.downloads ? state.downloads.length : 0,
      state.abLatestBooks ? state.abLatestBooks.length : 0,
      state.abYtHighlights ? state.abYtHighlights.length : 0,
      abTotal,
    ].join('|');
  }

  function updateBrowserMediaSession(st, posMs, durMs) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      const ms = navigator.mediaSession;
      ms.playbackState = st.isPlaying ? 'playing' : (st.stopped ? 'none' : 'paused');
      const rawT = String(st.title || 'كتاب مسموع').trim();
      const rawA = String(st.author || '').trim();
      const rawC = String(st.chapterTitle || '').trim();
      const subArtist = rawA || (rawC && rawC !== rawT ? rawC : 'مكتبة مداد الصوتية');
      const cov = st.coverUrl || (state.abCurrentBook && state.abCurrentBook.cover) || '';
      const mKey = rawT + '|' + subArtist + '|' + cov;
      if (_lastAbMediaKey !== mKey && typeof MediaMetadata !== 'undefined') {
        _lastAbMediaKey = mKey;
        const artwork = cov ? [{ src: cov, sizes: '512x512', type: 'image/jpeg' }] : [];
        ms.metadata = new MediaMetadata({ title: rawT, artist: subArtist, album: 'مداد — كتب مسموعة', artwork });
      }
      if (ms.setPositionState && durMs > 0 && posMs <= durMs) {
        ms.setPositionState({ duration: durMs / 1000, playbackRate: Number(st.speed || 1.0) || 1.0, position: posMs / 1000 });
      }
      if (!ms._midadWired) {
        ms._midadWired = true;
        const bind = (act, fn) => { try { ms.setActionHandler(act, fn); } catch (_) {} };
        bind('play', () => KTB.audioCommand && KTB.audioCommand('toggle', ''));
        bind('pause', () => KTB.audioCommand && KTB.audioCommand('pause', ''));
        bind('stop', () => KTB.audioCommand && KTB.audioCommand('stop', ''));
        bind('previoustrack', () => KTB.audioCommand && KTB.audioCommand('prev', ''));
        bind('nexttrack', () => KTB.audioCommand && KTB.audioCommand('next', ''));
        bind('seekbackward', () => KTB.audioCommand && KTB.audioCommand('delta', '-15000'));
        bind('seekforward', () => KTB.audioCommand && KTB.audioCommand('delta', '15000'));
        bind('seekto', (d) => { if (d && Number.isFinite(d.seekTime) && KTB.audioCommand) KTB.audioCommand('seek', String(Math.round(d.seekTime * 1000))); });
      }
    } catch (_) {}
  }

  function syncAudioPlayerUi(st) {
    if (!st || typeof st !== 'object') return;
    state.abAudioState = st;
    if (st.isPlaying || st.isPreparing) {
      _abBarDismissed = false;
    }
    const hasTrack = Boolean(st.title || st.bookId || st.srcUrl || st.localUri);
    const shouldHide = !hasTrack || !!st.stopped || (_abBarDismissed && !st.isPlaying && !st.isPreparing);
    const isSpinning = Boolean(st.isPlaying && !st.isPreparing && !st.stopped);
    const card = $('abPlayerCard');
    const mini = $('abMiniBar');
    if (card) {
      card.classList.toggle('hidden', shouldHide);
      card.classList.toggle('is-playing', isSpinning);
      card.classList.toggle('collapsed', !!state.abPlayerCollapsed);
    }
    if (mini) {
      mini.classList.toggle('hidden', shouldHide);
      mini.classList.toggle('is-playing', isSpinning);
    }
    if (shouldHide) return;

    const rawTitle = String(st.title || '').trim();
    const rawChap = String(st.chapterTitle || '').trim();
    const rawAuth = String(st.author || '').trim();
    const cleanChap = (rawChap && rawChap !== rawTitle) ? rawChap : '';
    const covUrl = st.coverUrl || (state.abCurrentBook && state.abCurrentBook.cover) || '';
    const durMs = Math.max(0, Number(st.durationMs || 0));
    const posMs = Math.max(0, Number(st.positionMs || 0));
    const spd = Number(st.speed || 1.0);

    const cardTrackKey = (st.bookId || '') + '|' + rawTitle + '|' + cleanChap + '|' + rawAuth + '|' + (st.isOffline ? '1' : '0') + '|' + (st.isPreparing ? '1' : '0') + '|' + covUrl + '|' + spd + '|' + (st.sleepMode || '') + '|' + (st.sleepRemainingSec || 0);
    const syncFullCard = (state.tab === 'audiobooks') || (_lastAbCardTrackKey !== cardTrackKey);
    if (syncFullCard) {
      _lastAbCardTrackKey = cardTrackKey;
      const badge = $('abPlayerModeBadge');
      if (badge) {
        badge.textContent = st.isOffline ? 'محمل على الجهاز • أوفلاين' : 'بث عبر الإنترنت';
        badge.classList.toggle('offline', !!st.isOffline);
      }
      if ($('abPlayerChapterLbl')) {
        $('abPlayerChapterLbl').textContent = cleanChap || (st.isPreparing ? 'جاري التحميل...' : '');
      }
      if ($('abPlayerTitle')) $('abPlayerTitle').textContent = rawTitle || 'كتاب مسموع';
      if ($('abPlayerAuthor')) $('abPlayerAuthor').textContent = rawAuth || (st.isOffline ? 'استماع محلي بدون نت' : 'بث مباشر');

      const covEl = $('abPlayerCov');
      if (covEl) {
        const curSrc = covEl.getAttribute('data-cov') || '';
        if (covUrl !== curSrc) {
          covEl.setAttribute('data-cov', covUrl);
          covEl.innerHTML = covUrl
            ? '<img src="' + esc(covUrl) + '" alt="" onerror="this.remove()">'
            : SVG.headphones;
        } else if (!covEl.innerHTML.trim()) {
          covEl.innerHTML = SVG.headphones;
        }
      }
    }

    const miniCov = $('abMiniCov');
    if (miniCov) {
      const curMiniSrc = miniCov.getAttribute('data-cov') || '';
      if (covUrl !== curMiniSrc) {
        miniCov.setAttribute('data-cov', covUrl);
        miniCov.innerHTML = covUrl
          ? '<img src="' + esc(covUrl) + '" alt="" onerror="this.remove()">'
          : SVG.headphones;
      } else if (!miniCov.innerHTML.trim()) {
        miniCov.innerHTML = SVG.headphones;
      }
    }

    if (!_abSeeking) {
      const posTxt = formatAudioMs(posMs);
      const durTxt = durMs > 0
        ? (posMs > 0 ? ('-' + formatAudioMs(Math.max(0, durMs - posMs))) : formatAudioMs(durMs))
        : '--:--';
      const pctNum = durMs > 0 ? Math.min(1000, Math.max(0, Math.round((posMs / durMs) * 1000))) : 0;
      const pctStr = String(pctNum);
      const pctCss = (pctNum / 10).toFixed(1) + '%';
      if (state.tab === 'audiobooks') {
        if ($('abCurTime')) $('abCurTime').textContent = posTxt;
        if ($('abDurTime')) $('abDurTime').textContent = durTxt;
        if ($('abSeekRange')) {
          $('abSeekRange').value = pctStr;
          $('abSeekRange').style.setProperty('--seek-pct', pctCss);
        }
      }
      if ($('abMiniCurTime')) $('abMiniCurTime').textContent = posTxt;
      if ($('abMiniDurTime')) $('abMiniDurTime').textContent = durTxt;
      if ($('abMiniSeekRange')) {
        $('abMiniSeekRange').value = pctStr;
        $('abMiniSeekRange').style.setProperty('--seek-pct', pctCss);
      }
    }

    if (syncFullCard) {
      if ($('abSpeedBtn')) $('abSpeedBtn').textContent = (Number.isInteger(spd) ? spd.toFixed(1) : String(spd)) + 'x';
      const sleepBtn = $('abSleepBtn');
      const sleepLbl = $('abSleepLbl');
      if (sleepBtn) {
        const remSec = Number(st.sleepRemainingSec || 0);
        if (st.sleepMode === 'chapter') {
          if (sleepLbl) sleepLbl.textContent = 'نوم: الفصل';
          else sleepBtn.textContent = 'نوم: الفصل';
          sleepBtn.classList.add('on');
        } else if (remSec > 0) {
          const lbl = 'نوم: ' + Math.max(1, Math.ceil(remSec / 60)) + 'د';
          if (sleepLbl) sleepLbl.textContent = lbl;
          else sleepBtn.textContent = lbl;
          sleepBtn.classList.add('on');
        } else {
          if (sleepLbl) sleepLbl.textContent = 'نوم';
          else sleepBtn.textContent = 'نوم';
          sleepBtn.classList.remove('on');
        }
      }
    }

    const playSvgInner = st.isPlaying
      ? '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>'
      : '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/>';
    if (syncFullCard && $('abPlayMainIc')) $('abPlayMainIc').innerHTML = playSvgInner;
    if ($('abMiniPlayBtn')) $('abMiniPlayBtn').innerHTML = '<svg class="ic sm" viewBox="0 0 24 24">' + playSvgInner + '</svg>';

    if ($('abMiniTitle')) $('abMiniTitle').textContent = rawTitle || 'كتاب مسموع';
    if ($('abMiniSub')) {
      let subTxt = '';
      if (st.isPreparing) subTxt = 'جاري التجهيز...';
      else if (cleanChap) subTxt = cleanChap + (rawAuth ? ' • ' + rawAuth : '');
      else subTxt = rawAuth || (st.isOffline ? 'استماع بدون إنترنت' : 'بث صوتي مباشر');
      $('abMiniSub').textContent = subTxt;
    }

    updateBrowserMediaSession(st, posMs, durMs);

    if (st.bookId && (posMs > 0 || !st.isPlaying)) {
      const now = Date.now();
      if (!st.isPlaying || (now - _abLastSavedPosAt > 4500)) {
        _abLastSavedPosAt = now;
        state.abProgressMap[st.bookId] = {
          chapterIdx: Number(st.chapterIdx || 0),
          positionMs: posMs,
          durationMs: durMs,
          updatedAt: now,
        };
        saveJson('wq_ab_progress_v1', state.abProgressMap);
      }
    }

    if (st.error && st.error !== _abLastAudioErr) {
      _abLastAudioErr = String(st.error);
      KTB.toast(st.error);
    }

    const playingBid = (st.isPlaying && !st.stopped) ? String(st.bookId || '') : '';
    const nextPlayKey = playingBid + '|' + (isSpinning ? '1' : '0');
    if (_lastAbPlayingKey !== nextPlayKey) {
      _lastAbPlayingKey = nextPlayKey;
      const abGrid = $('abGrid');
      if (abGrid) {
        abGrid.querySelectorAll('.ab-card.is-playing').forEach(el => {
          if (el.dataset.abid !== playingBid) {
            el.classList.remove('is-playing');
            const pb = el.querySelector('[data-ab-play]');
            if (pb) pb.innerHTML = SVG.play;
          }
        });
        if (playingBid) {
          const targetEl = abGrid.querySelector('.ab-card[data-abid="' + CSS.escape(playingBid) + '"]');
          if (targetEl) {
            targetEl.classList.add('is-playing');
            const pb = targetEl.querySelector('[data-ab-play]');
            if (pb) pb.innerHTML = SVG.pause;
          }
        }
      }
    }

    const modalChKey = (st.bookId || '') + '|' + (st.chapterIdx || 0) + '|' + rawChap;
    if (_lastAbModalChKey !== modalChKey) {
      _lastAbModalChKey = modalChKey;
      highlightPlayingModalChapter(st);
    }
  }

  function highlightPlayingModalChapter(st) {
    const modal = $('audiobookModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const bid = state.abModalBookId || '';
    if (!bid || st.bookId !== bid) return;
    const curCh = Number(st.chapterIdx || 0);
    const curTitle = String(st.chapterTitle || '').trim();
    modal.querySelectorAll('.ab-chapter-row').forEach(row => {
      const posAttr = row.getAttribute('data-ch-pos');
      const strongEl = row.querySelector('.ab-chapter-main strong');
      const rowTitle = strongEl ? strongEl.textContent.replace(/^\d+\.\s*/, '').trim() : '';
      const isMatch = curTitle && rowTitle
        ? (rowTitle === curTitle)
        : (Number(posAttr != null ? posAttr : row.getAttribute('data-ch-idx')) === curCh);
      row.classList.toggle('playing', isMatch);
    });
  }

  function renderOfflineAudiobooks() {
    const wrap = $('abOfflineWrap');
    const listEl = $('abOfflineList');
    const badge = $('abOfflineCountBadge');
    if (!wrap || !listEl) return 0;

    const items = getOfflineAudioTracks();
    if (badge) badge.textContent = String(items.length) + ' ملف';

    const showWrap = state.abMode === 'offline' || (state.abMode === 'all' && items.length > 0);
    wrap.classList.toggle('hidden', !showWrap);
    if (!showWrap) return items.length;

    if (!items.length) {
      listEl.innerHTML = '<div class="empty-msg" style="padding:14px 8px">لا توجد ملفات صوتية محملة على جهازك بعد. اختر أي كتاب مسموع واضغط «تحميل للاستماع بدون نت» أو أضف ملفاً صوتياً من جهازك.</div>';
      return 0;
    }

    listEl.innerHTML = items.map((it, i) => {
      const meta = [
        it.author || '',
        (it.format || 'mp3').toUpperCase(),
        it.sizeBytes ? formatBytes(it.sizeBytes) : '',
      ].filter(Boolean).join(' • ');
      return '<div class="ab-offline-row">'
        + '<div class="ab-offline-row-main">'
        + '<strong>' + esc(it.title) + '</strong>'
        + '<span>' + esc(meta) + '</span>'
        + '</div>'
        + '<div class="ab-offline-row-acts">'
        + '<button type="button" class="btn emerald sm" data-ab-off-play="' + i + '">' + SVG.play + '<span>تشغيل</span></button>'
        + '<button type="button" class="icon-btn sm" data-ab-off-del="' + i + '" title="حذف الملف الصوتي" aria-label="حذف">' + SVG.trash + '</button>'
        + '</div>'
        + '</div>';
    }).join('');

    listEl.querySelectorAll('[data-ab-off-play]').forEach(btn => {
      btn.onclick = () => {
        const it = items[Number(btn.dataset.abOffPlay)];
        if (it) playOfflineAudioItem(it);
      };
    });
    listEl.querySelectorAll('[data-ab-off-del]').forEach(btn => {
      btn.onclick = () => {
        const it = items[Number(btn.dataset.abOffDel)];
        if (it) deleteOfflineAudioItem(it);
      };
    });
    return items.length;
  }

  function isWideAudioCover(ab) {
    if (!ab) return false;
    return ab.audioType === 'youtube' || /ytimg\.com/i.test(ab.cover || '') || !!(ab.ytVideoId);
  }

  const _abRatingCache = new Map();
  function getAudiobookRatingMeta(ab) {
    if (!ab) return null;
    const ck = String(ab.id || ab.title || '');
    if (ck && _abRatingCache.has(ck)) return _abRatingCache.get(ck);
    const PAREN_RE = /\([^)]*\)/g;
    const WS_RE = /\s+/g;
    const cleanTitle = String(ab.title || '').replace(PAREN_RE, ' ').replace(WS_RE, ' ').trim();
    const matched = typeof findBookInPoolByTitleOrKey === 'function'
      ? findBookInPoolByTitleOrKey({ title: cleanTitle, bookKey: ab.id })
      : null;
    const rating = Number((matched && (matched.grRating || matched.rating)) || ab.grRating || ab.rating || 0);
    const out = (Number.isFinite(rating) && rating > 0)
      ? { rating: Math.min(5, rating), count: Number((matched && (matched.grRatingsCount || matched.ratingsCount)) || ab.grRatingsCount || 0) }
      : null;
    if (ck) {
      if (_abRatingCache.size >= 300) _abRatingCache.delete(_abRatingCache.keys().next().value);
      _abRatingCache.set(ck, out);
    }
    return out;
  }

  function renderAbStarsHtml(rating) {
    const filledCount = Math.max(1, Math.min(5, Math.round(Number(rating) || 0)));
    let out = '<span class="ab-stars-inline" aria-label="تقييم ' + Number(rating).toFixed(1) + ' من 5">';
    for (let i = 0; i < 5; i++) {
      out += (i < filledCount ? SVG.starFill : SVG.starOutline);
    }
    return out + '</span>';
  }

  function renderAudiobooksFeaturedShelf(sourceList) {
    const wrap = $('abFeaturedWrap');
    const shelf = $('abFeaturedShelf');
    if (!wrap || !shelf) return;
    if (state.abQuery || state.abMode === 'offline' || !Array.isArray(sourceList) || !sourceList.length) {
      wrap.classList.add('hidden');
      return;
    }
    const candidates = sourceList
      .filter(b => b && b.id && !isWideAudioCover(b))
      .sort((a, b) => (b.cover ? 1 : 0) - (a.cover ? 1 : 0));
    const picks = (candidates.length ? candidates : sourceList).slice(0, 8);
    if (!picks.length) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    shelf.innerHTML = picks.map(ab => {
      registerAudiobook(ab);
      const isAr = ab.lang === 'ar' || /[\u0600-\u06FF]/.test(ab.title || '');
      const [c1, c2] = coverColors(ab.title, ab.cat || 'literature', isAr);
      const covHtml = '<div class="bcover-fallback' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:absolute;inset:0;padding:7px">'
        + coverInnerHtml({ title: ab.title, author: ab.author, lang: ab.lang }) + '</div>'
        + (ab.cover ? '<img src="' + esc(ab.cover) + '" alt="' + esc(ab.title) + '" loading="lazy" decoding="async" onerror="this.remove()">' : '');
      return '<div class="ab-shelf-book" data-abid="' + esc(ab.id) + '" role="button" tabindex="0" title="' + esc(ab.title) + '">'
        + '<div class="ab-shelf-cov">' + covHtml
        + '<button type="button" class="ab-shelf-quick-play" data-ab-shelf-play="' + esc(ab.id) + '" title="استماع سريع" aria-label="تشغيل">' + SVG.play + '</button>'
        + '</div></div>';
    }).join('');

    shelf.querySelectorAll('.ab-shelf-book').forEach(el => {
      el.onclick = () => {
        const ab = AB_REG.get(el.dataset.abid);
        if (ab) openAudiobookModal(ab);
      };
    });
    shelf.querySelectorAll('[data-ab-shelf-play]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const ab = AB_REG.get(btn.dataset.abShelfPlay);
        if (ab) playAudioBook(ab, undefined, state.abMode === 'online' ? 'online' : 'auto');
      };
    });
    if ($('abFeaturedMoreBtn')) {
      $('abFeaturedMoreBtn').onclick = () => {
        state.abCat = 'popular';
        renderAudiobooks();
      };
    }
  }

  function renderAudiobookCardHtml(ab) {
    registerAudiobook(ab);
    const isLicensed = ab.licenseType === 'licensed_store';
    const offlineMatches = isLicensed ? [] : findOfflineAudioForBook(ab);
    const hasOffline = offlineMatches.length > 0;
    const isAr = ab.lang === 'ar' || /[\u0600-\u06FF]/.test(ab.title || '');
    const [c1, c2] = coverColors(ab.title, ab.cat || 'literature', isAr);
    const tracksTxt = typeof ab.tracksHint === 'number'
      ? (ab.tracksHint + (ab.tracksHint > 1 ? ' فصول' : ' فصل'))
      : (ab.tracksHint || 'كتاب مسموع');
    const st = state.abAudioState;
    const isPlayingNow = Boolean(st && st.isPlaying && !st.stopped && st.bookId === ab.id);
    const covHtml = '<div class="bcover-fallback' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:absolute;inset:0;padding:8px">'
      + coverInnerHtml({ title: ab.title, author: ab.author, lang: ab.lang }) + '</div>'
      + (ab.cover ? '<img src="' + esc(ab.cover) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '');
    const subParts = [ab.author || ab.source || 'كتاب مسموع', tracksTxt];
    if (hasOffline) subParts.push('أوفلاين');
    else if (isLicensed) subParts.push('منصة رسمية');
    else if (ab.audioKind === 'summary') subParts.push('ملخص');
    const playBtnHtml = (!isLicensed || ab.previewUrl)
      ? '<button type="button" class="ab-row-play-btn" data-ab-play="' + esc(ab.id) + '" title="' + (hasOffline ? 'استماع أوفلاين' : 'استماع الآن') + '" aria-label="تشغيل">' + (isPlayingNow ? SVG.pause : SVG.play) + '</button>'
      : '<button type="button" class="ab-row-more-btn" data-ab-open="' + esc(ab.id) + '" title="التفاصيل" aria-label="التفاصيل">' + SVG.chevronLeft + '</button>';

    return '<article class="ab-card' + (isPlayingNow ? ' is-playing' : '') + '" data-abid="' + esc(ab.id) + '">'
      + '<div class="ab-disc-cov">' + covHtml + '</div>'
      + '<div class="ab-card-body">'
      + '<div class="ab-card-title">' + esc(ab.title) + '</div>'
      + '<div class="ab-card-author">' + esc(subParts.filter(Boolean).join(' · ')) + '</div>'
      + '</div>'
      + '<div class="ab-card-trail">' + playBtnHtml + '</div>'
      + '</article>';
  }

  function filterAudiobooksByCategory(list, cat) {
    const arFirstSort = (arr) => arr.slice().sort((a, b) => ((b && b.lang === 'ar') ? 1 : 0) - ((a && a.lang === 'ar') ? 1 : 0));
    if (!cat || cat === 'all') return arFirstSort(list);
    if (cat === 'free') return arFirstSort(list.filter(b => b.licenseType !== 'licensed_store'));
    if (cat === 'summaries') {
      return arFirstSort(list.filter(b => b.audioKind === 'summary' || b.audioType === 'youtube' || /ملخص|تلخيص|خلاصة|بودكاست|summary|podcast/i.test((b.title || '') + ' ' + (b.source || ''))));
    }
    if (cat === 'ar') return list.filter(b => b.lang === 'ar' || (!b.lang && /[\u0600-\u06FF]/.test(b.title || '')));
    if (cat === 'en') return list.filter(b => b.lang === 'en' || (b.lang !== 'ar' && !/[\u0600-\u06FF]/.test(b.title || '')));
    if (cat === 'fiction') return arFirstSort(list.filter(b => b.cat === 'arabic_novels' || b.cat === 'mystery_classics'));
    if (cat === 'self_dev') return arFirstSort(list.filter(b => b.cat === 'psychology_habits' || b.cat === 'marketing_strategy' || b.cat === 'history_thought'));
    if (cat === 'science_med') return arFirstSort(list.filter(b => b.cat === 'science_med'));
    if (cat === 'latest') {
      const lat = list.filter(b => b.isLatest || b.isHighlight);
      return arFirstSort(lat.length ? lat : list.slice().reverse());
    }
    if (cat === 'popular') {
      const popIds = ['ab_enjoy_life_ar', 'ab_tashani_books_ar', 'ab_ar_books_podcast', 'ab_asharq_books', 'ab_riyadh_salihin_ar', 'ab_mijobooks_ar'];
      return list.slice().sort((a, b) => {
        const ai = popIds.indexOf(a.id);
        const bi = popIds.indexOf(b.id);
        if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        return ((b && b.lang === 'ar') ? 1 : 0) - ((a && a.lang === 'ar') ? 1 : 0);
      });
    }
    return list;
  }

  const _abCovRequested = new Set();
  async function upgradeAudiobookCardsCovers(list) {
    if (!S || typeof S.resolveBookCover !== 'function' || !Array.isArray(list)) return;
    const todo = list.filter(ab => ab && ab.id && !isWideAudioCover(ab) && (!ab.cover || /archive\.org/i.test(ab.cover)) && !_abCovRequested.has(ab.id)).slice(0, 8);
    if (!todo.length) return;
    todo.forEach(ab => _abCovRequested.add(ab.id));
    for (let i = 0; i < todo.length; i += 3) {
      await Promise.allSettled(todo.slice(i, i + 3).map(async (ab) => {
        const cleanAb = Object.assign({}, ab, { title: String(ab.title || '').replace(/\([^)]*\)/g, '').trim() });
        const url = await S.resolveBookCover(cleanAb, { priority: 'low' }).catch(() => '');
        if (!isSafeCoverForBook(ab, url)) return;
        ab.cover = url;
        document.querySelectorAll('[data-abid="' + CSS.escape(ab.id) + '"] .ab-disc-cov, [data-abid="' + CSS.escape(ab.id) + '"] .ab-shelf-cov').forEach(slot => {
          let img = slot.querySelector('img');
          if (!img) {
            img = document.createElement('img');
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.style.cssText = 'position:relative;z-index:1';
            img.onerror = function () { this.remove(); };
            slot.appendChild(img);
          }
          img.src = url;
        });
      }));
    }
  }

  function renderAudiobooks() {
    const grid = $('abGrid');
    if (!grid) return;

    if (!grid._abDelegated) {
      grid._abDelegated = true;
      grid.addEventListener('click', (e) => {
        const playBtn = e.target.closest('[data-ab-play]');
        if (playBtn) {
          e.stopPropagation();
          const ab = AB_REG.get(playBtn.dataset.abPlay);
          if (!ab) return;
          const st = state.abAudioState;
          if (st && !st.stopped && st.bookId === ab.id && KTB.audioCommand) {
            KTB.audioCommand('toggle', '');
            return;
          }
          playAudioBook(ab, undefined, state.abMode === 'online' ? 'online' : 'auto');
          return;
        }
        const openBtn = e.target.closest('[data-ab-open]');
        if (openBtn) {
          e.stopPropagation();
          const ab = AB_REG.get(openBtn.dataset.abOpen);
          if (ab) openAudiobookModal(ab);
          return;
        }
        const extBtn = e.target.closest('[data-ab-ext]');
        if (extBtn) {
          e.stopPropagation();
          const ab = AB_REG.get(extBtn.dataset.abExt);
          if (ab && ab.externalUrl && KTB.openUrl) KTB.openUrl(ab.externalUrl);
          return;
        }
        const card = e.target.closest('.ab-card');
        if (card) {
          const ab = AB_REG.get(card.dataset.abid);
          if (ab) openAudiobookModal(ab);
        }
      });
    }

    renderOfflineAudiobooks();
    document.querySelectorAll('#abModeSeg button').forEach(b => b.classList.toggle('on', b.dataset.abmode === state.abMode));
    document.querySelectorAll('#abCatPills button').forEach(b => b.classList.toggle('on', b.dataset.abcat === state.abCat));

    const curated = getCuratedAudiobooks();
    const ytExtra = Array.isArray(state.abYtHighlights) ? state.abYtHighlights : [];
    const featuredSource = (state.abCat === 'en')
      ? [...curated, ...state.abLatestBooks]
      : [...curated, ...state.abLatestBooks].filter(b => b && b.lang === 'ar');
    renderAudiobooksFeaturedShelf(featuredSource);

    const abLimit = state.abLimit || 48;
    let totalCount = 0;
    let list = [];
    if (state.abQuery) {
      list = (state.abSearchResults || []).map(registerAudiobook);
      list = filterAudiobooksByCategory(list, state.abCat === 'offline_quick' ? 'all' : state.abCat);
      if (state.abMode === 'offline') {
        list = list.filter(b => b.licenseType !== 'licensed_store' && findOfflineAudioForBook(b).length > 0);
      }
      totalCount = list.length;
    } else if (state.abMode === 'offline') {
      list = filterAudiobooksByCategory([...curated, ...ytExtra].map(registerAudiobook), state.abCat === 'offline_quick' ? 'all' : state.abCat)
        .filter(b => b.licenseType !== 'licensed_store' && findOfflineAudioForBook(b).length > 0);
      totalCount = list.length;
    } else {
      const baseCurated = filterAudiobooksByCategory([...curated, ...ytExtra, ...(state.abCat === 'latest' ? state.abLatestBooks : [])].map(registerAudiobook), state.abCat);
      const seenAb = new Set(baseCurated.map(x => x && x.id).filter(Boolean));
      const vNeed = Math.max(0, abLimit - baseCurated.length);
      const vPage = (vNeed > 0 && CATS && typeof CATS.getAudiobooksPage === 'function')
        ? CATS.getAudiobooksPage({ cat: state.abCat, limit: vNeed + 8, offset: 0 })
        : [];
      const merged = [...baseCurated];
      for (let k = 0; k < vPage.length && merged.length < abLimit; k++) {
        const it = registerAudiobook(vPage[k]);
        if (!it || seenAb.has(it.id)) continue;
        seenAb.add(it.id);
        merged.push(it);
      }
      list = merged;
      const catTotal = (CATS && typeof CATS.getAudiobooksTotalCount === 'function')
        ? CATS.getAudiobooksTotalCount(state.abCat, state.abMode)
        : list.length;
      totalCount = Math.max(list.length, catTotal);
    }

    const shownList = list.slice(0, abLimit);

    const titleEl = $('abCatalogTitle');
    const hintEl = $('abStatusHint');
    if (titleEl) {
      titleEl.textContent = state.abQuery
        ? ('نتائج البحث الصوتي: «' + state.abQuery + '»')
        : (state.abMode === 'offline' ? 'الكتب الصوتية المحملة' : 'مكتبة الكتب الصوتية');
    }
    if (hintEl) {
      if (state.abSearching && !shownList.length) {
        hintEl.textContent = 'جاري البحث...';
      } else {
        hintEl.textContent = totalCount.toLocaleString('en-US') + ' كتاب صوتي';
      }
    }

    const moreWrap = $('abMoreWrap');
    const moreBtn = $('btnLoadMoreAb');
    if (moreWrap && moreBtn) {
      const rem = totalCount - shownList.length;
      moreWrap.classList.toggle('hidden', rem <= 0);
      if (rem > 0) {
        moreBtn.textContent = 'تحميل المزيد';
        moreBtn.onclick = () => {
          state.abLimit = (state.abLimit || 48) + 48;
          renderAudiobooks();
        };
      }
    }

    _lastTabRenderedSig.audiobooks = getAudiobooksRenderSig();

    const abGen = (grid._abGen = (grid._abGen || 0) + 1);
    if (!shownList.length) {
      grid.innerHTML = state.abSearching
        ? '<div class="empty-msg">جاري البحث عن الكتاب الصوتي والملخصات الصوتية المرتبة...</div>'
        : (state.abMode === 'offline'
          ? '<div class="empty-msg">لتحميل كتب كاملة للاستماع بدون إنترنت، اختر تبويب «أونلاين» أو «الكل» واضغط «الفصول والتحميل».</div>'
          : '<div class="empty-msg">لا توجد نتائج مطابقة لهذا التصنيف. جرّب اختيار «كتب عربية» أو البحث عن كتاب أو ملخص.</div>');
      return;
    }

    const FIRST_AB = 8;
    const CHUNK_AB = 12;
    const firstSlice = shownList.slice(0, FIRST_AB);
    grid.innerHTML = firstSlice.map((ab, idx) =>
      renderAudiobookCardHtml(ab).replace('<article class="ab-card', '<article class="ab-card ab-card-in" style="animation-delay:' + (idx * 22) + 'ms')
    ).join('');

    if (shownList.length > FIRST_AB) {
      let abIdx = FIRST_AB;
      const stepAb = () => {
        if (grid._abGen !== abGen || !grid.isConnected || state.tab !== 'audiobooks') return;
        const nextSlice = shownList.slice(abIdx, abIdx + CHUNK_AB);
        if (nextSlice.length) {
          const tpl = document.createElement('template');
          tpl.innerHTML = nextSlice.map(renderAudiobookCardHtml).join('');
          grid.appendChild(tpl.content);
          abIdx += CHUNK_AB;
          if (abIdx < shownList.length) requestAnimationFrame(stepAb);
        }
      };
      requestAnimationFrame(stepAb);
    }

    // Defer background audio prewarming, YT stream prefetch & cover enrichment off frame 1
    setTimeout(() => {
      if (grid._abGen !== abGen || state.tab !== 'audiobooks') return;
      if (S && typeof S.prewarmAudiobooksEngine === 'function') S.prewarmAudiobooksEngine();
      if (state.abMode !== 'offline' && S && typeof S.prefetchYouTubeAudioStreams === 'function') {
        S.prefetchYouTubeAudioStreams(shownList.filter(x => x && (x.ytVideoId || (x.preloadedTracks && x.preloadedTracks[0] && x.preloadedTracks[0].ytVideoId))), 4).catch(() => {});
      }
      upgradeAudiobookCardsCovers(shownList);
      if (state.abCat === 'latest' && !state.abLatestBooks.length && !state.abQuery && S && S.fetchLibriVoxLatest && !state._fetchingLatestAb) {
        state._fetchingLatestAb = true;
        S.fetchLibriVoxLatest({}).then(items => {
          if (Array.isArray(items) && items.length) {
            state.abLatestBooks = items;
            renderAudiobooks();
          }
        }).finally(() => { state._fetchingLatestAb = false; });
      }
      if ((state.abCat === 'summaries' || state.abCat === 'all') && !(state.abYtHighlights && state.abYtHighlights.length) && !state.abQuery && S && S.fetchYouTubeSummaryHighlights && !state._fetchingYtAb) {
        state._fetchingYtAb = true;
        S.fetchYouTubeSummaryHighlights({}).then(items => {
          if (Array.isArray(items) && items.length) {
            state.abYtHighlights = items;
            renderAudiobooks();
          }
        }).finally(() => { state._fetchingYtAb = false; });
      }
    }, 320);
  }

  function ensureAbChapterPlan(ab, tracks) {
    stampTracksOrigIdx(tracks);
    const n = tracks.length;
    const validOrig = new Set(tracks.map((t, i) => getChapterOrigIdx(t, i)));
    let plan = ab && state.abChapterPlanMap[ab.id];
    if (!plan) {
      plan = {
        sortMode: 'asc',
        startPos: 1,
        pickCount: n,
        order: Array.from(validOrig),
        selectedSet: new Set(validOrig),
      };
      if (ab) state.abChapterPlanMap[ab.id] = plan;
    } else {
      const seen = new Set();
      const nextOrder = [];
      for (const oid of (plan.order || [])) {
        if (validOrig.has(oid) && !seen.has(oid)) {
          seen.add(oid);
          nextOrder.push(oid);
        }
      }
      for (const oid of validOrig) {
        if (!seen.has(oid)) {
          seen.add(oid);
          nextOrder.push(oid);
        }
      }
      plan.order = nextOrder;
      const nextSel = new Set();
      for (const oid of (plan.selectedSet || [])) {
        if (validOrig.has(oid)) nextSel.add(oid);
      }
      if (!nextSel.size && n > 0 && plan.pickCount !== 0) {
        for (const oid of nextOrder) nextSel.add(oid);
      }
      plan.selectedSet = nextSel;
      plan.startPos = Math.max(1, Math.min(Math.max(1, n), Number(plan.startPos) || 1));
      if (!Number.isFinite(plan.pickCount) || plan.pickCount < 0) plan.pickCount = n;
      if (plan.pickCount > n) plan.pickCount = n;
    }
    return plan;
  }

  function applyAbChapterSlice(plan, startPos, pickCount) {
    const n = plan.order.length;
    const s = Math.max(1, Math.min(Math.max(1, n), Number(startPos) || 1));
    const c = Math.max(0, Math.min(n - s + 1, Number.isFinite(Number(pickCount)) ? Number(pickCount) : n));
    plan.startPos = s;
    plan.pickCount = c;
    plan.selectedSet = new Set(plan.order.slice(s - 1, s - 1 + c));
  }

  function applyAbChapterSort(ab, tracks, mode) {
    const plan = ensureAbChapterPlan(ab, tracks);
    plan.sortMode = mode || 'asc';
    const items = tracks.map((tr, i) => ({ tr, oid: getChapterOrigIdx(tr, i) }));
    if (plan.sortMode === 'desc') {
      items.sort((a, b) => b.oid - a.oid);
    } else if (plan.sortMode === 'title') {
      items.sort((a, b) => String(a.tr.title || '').localeCompare(String(b.tr.title || ''), 'ar', { numeric: true }));
    } else {
      items.sort((a, b) => a.oid - b.oid);
    }
    plan.order = items.map(x => x.oid);
    applyAbChapterSlice(plan, plan.startPos, plan.pickCount);
    return plan;
  }

  function moveAbChapterOrder(ab, tracks, orderPos, delta) {
    const plan = ensureAbChapterPlan(ab, tracks);
    const target = orderPos + delta;
    if (orderPos < 0 || orderPos >= plan.order.length || target < 0 || target >= plan.order.length) return plan;
    plan.sortMode = 'custom';
    const tmp = plan.order[orderPos];
    plan.order[orderPos] = plan.order[target];
    plan.order[target] = tmp;
    return plan;
  }

  function getAbOrderedTracks(ab, tracks, selectedOnly) {
    if (!Array.isArray(tracks) || !tracks.length) return [];
    const plan = ensureAbChapterPlan(ab, tracks);
    const byOrig = new Map();
    tracks.forEach((t, i) => byOrig.set(getChapterOrigIdx(t, i), t));
    const ordered = plan.order.map(oid => byOrig.get(oid)).filter(Boolean);
    if (!selectedOnly) return ordered;
    const picked = ordered.filter((t, i) => plan.selectedSet.has(getChapterOrigIdx(t, i)));
    return picked.length ? picked : ordered;
  }

  function renderAbChapterToolsHtml(ab, tracks) {
    if (!ab || !Array.isArray(tracks) || tracks.length <= 1 || ab.licenseType === 'licensed_store') return '';
    const plan = ensureAbChapterPlan(ab, tracks);
    const n = tracks.length;
    const selCount = plan.selectedSet.size;
    const presets = [n, 3, 5, 10].filter((v, idx, arr) => v <= n && arr.indexOf(v) === idx);
    const presetHtml = presets.map(v => {
      const label = v === n ? ('الكل (' + n + ')') : String(v);
      const active = selCount === v && plan.startPos === 1;
      return '<button type="button" class="ab-ch-pill' + (active ? ' active' : '') + '" data-ch-preset="' + v + '">' + esc(label) + '</button>';
    }).join('');
    return '<div class="ab-ch-tools" id="abChTools">'
      + '<div class="ab-ch-tools-row">'
      + '<span class="ab-ch-lbl">ترتيب:</span>'
      + '<button type="button" class="ab-ch-pill' + (plan.sortMode === 'asc' ? ' active' : '') + '" data-ch-sort="asc">تصاعدي ١→' + n + '</button>'
      + '<button type="button" class="ab-ch-pill' + (plan.sortMode === 'desc' ? ' active' : '') + '" data-ch-sort="desc">تنازلي ' + n + '→١</button>'
      + '<button type="button" class="ab-ch-pill' + (plan.sortMode === 'title' ? ' active' : '') + '" data-ch-sort="title">بالاسم</button>'
      + (plan.sortMode === 'custom' ? '<span class="ab-tag accent">ترتيب يدوي</span>' : '')
      + '</div>'
      + '<div class="ab-ch-tools-row">'
      + '<label class="ab-ch-lbl" for="abChFromInput">من:</label>'
      + '<input type="number" id="abChFromInput" class="ab-ch-num" min="1" max="' + n + '" value="' + plan.startPos + '" inputmode="numeric">'
      + '<label class="ab-ch-lbl" for="abChCountInput">العدد:</label>'
      + '<input type="number" id="abChCountInput" class="ab-ch-num" min="1" max="' + n + '" value="' + (selCount || plan.pickCount || n) + '" inputmode="numeric">'
      + '<span class="ab-ch-total">من ' + n + '</span>'
      + '<div class="ab-ch-presets">' + presetHtml + '</div>'
      + '</div>'
      + '<div class="ab-ch-tools-row ab-ch-tools-acts">'
      + '<span class="ab-ch-summary" id="abChSelSummary">المحدد: ' + selCount + ' من ' + n + '</span>'
      + '<div class="ab-ch-acts-pair">'
      + '<button type="button" class="btn emerald sm" id="abChPlaySelectedBtn"' + (selCount ? '' : ' disabled') + '>' + SVG.play + '<span>تشغيل (' + selCount + ')</span></button>'
      + '<button type="button" class="btn glass sm" id="abChDlSelectedBtn"' + (selCount ? '' : ' disabled') + '>' + SVG.download + '<span>تحميل (' + selCount + ')</span></button>'
      + '</div>'
      + '</div>'
      + '</div>';
  }

  function renderAudiobookModalChaptersHtml(ab, tracks) {
    if (!tracks || !tracks.length) {
      return '<div class="empty-msg">' + (ab.licenseType === 'licensed_store'
        ? 'هذا الكتاب متوفر عبر المنصة الرسمية فقط — استخدم زر «فتح في المصدر الرسمي».'
        : 'تعذر جلب الفصول الصوتية حالياً — تحقق من الاتصال وحاول مجدداً.') + '</div>';
    }
    const isLicensed = ab.licenseType === 'licensed_store';
    const plan = ensureAbChapterPlan(ab, tracks);
    const orderedTracks = isLicensed ? tracks : getAbOrderedTracks(ab, tracks, false);
    const multi = !isLicensed && orderedTracks.length > 1;
    const curPlayingBook = state.abAudioState && state.abAudioState.bookId;
    const curPlayingIdx = state.abAudioState ? Number(state.abAudioState.chapterIdx || 0) : -1;
    const curPlayingTitle = state.abAudioState ? String(state.abAudioState.chapterTitle || '') : '';
    return orderedTracks.map((tr, pos) => {
      const origIdx = getChapterOrigIdx(tr, pos);
      const job = isLicensed ? null : findAudioJobForTrack(ab, tr, origIdx);
      const isDone = !!(job && job.status === 'done');
      const isActive = !!(job && (job.status === 'downloading' || job.status === 'queued'));
      const pct = isActive ? getDisplayDownloadPct(job) : 0;
      const isSelected = !multi || plan.selectedSet.has(origIdx);
      const isPlayingThis = curPlayingBook === ab.id && ((curPlayingTitle && tr.title && curPlayingTitle === tr.title) || (!multi && curPlayingIdx === origIdx));
      const metaParts = [
        tr.durationLabel || (tr.durationSec ? formatAudioMs(tr.durationSec * 1000) : ''),
        (tr.format || 'mp3').toUpperCase(),
        isLicensed ? 'معاينة رسمية (غير قابل للتحميل)' : (isDone ? 'محمل على الجهاز (أوفلاين)' : (isActive ? ('جاري التحميل ' + pct + '%') : 'بث مباشر')),
      ].filter(Boolean).join(' • ');
      return '<div class="ab-chapter-row' + (isPlayingThis ? ' playing' : '') + (isDone ? ' offline' : '') + (multi && !isSelected ? ' unselected' : '') + '" data-ch-pos="' + pos + '" data-ch-orig="' + origIdx + '">'
        + '<div class="ab-ch-top">'
        + (multi ? '<label class="ab-ch-chk-wrap"><input type="checkbox" class="ab-ch-chk" data-ch-chk="' + origIdx + '"' + (isSelected ? ' checked' : '') + '></label>' : '')
        + '<strong class="ab-ch-title">' + (pos + 1) + '. ' + esc(tr.title || ('الفصل ' + (origIdx + 1))) + '</strong>'
        + (multi
          ? ('<div class="ab-ch-mv-pair"><button type="button" class="icon-btn sm ab-ch-mv" data-ch-up="' + pos + '" title="أعلى" aria-label="تحريك لأعلى"' + (pos === 0 ? ' disabled' : '') + '>↑</button>'
            + '<button type="button" class="icon-btn sm ab-ch-mv" data-ch-dn="' + pos + '" title="أسفل" aria-label="تحريك لأسفل"' + (pos === orderedTracks.length - 1 ? ' disabled' : '') + '>↓</button></div>')
          : '')
        + '</div>'
        + '<div class="ab-ch-foot">'
        + '<span class="ab-ch-meta">' + esc(metaParts) + '</span>'
        + '<div class="ab-chapter-acts">'
        + '<button type="button" class="btn emerald sm" data-ch-play-pos="' + pos + '">' + SVG.play + '<span>' + (isLicensed ? 'معاينة' : (isDone ? 'أوفلاين' : 'تشغيل')) + '</span></button>'
        + (isLicensed ? '' : (isDone
          ? '<button type="button" class="icon-btn sm" data-ch-del="' + origIdx + '" title="حذف من الجهاز" aria-label="حذف">' + SVG.trash + '</button>'
          : (isActive
            ? '<span class="ab-tag accent">' + pct + '%</span>'
            : '<button type="button" class="btn glass sm" data-ch-dl="' + origIdx + '">' + SVG.download + '<span>تحميل</span></button>')))
        + '</div>'
        + '</div>'
        + '</div>';
    }).join('');
  }

  function updateAbChapterSelectionDom(ab, tracks, listEl) {
    const plan = ensureAbChapterPlan(ab, tracks);
    const n = tracks.length;
    const selCount = plan.selectedSet.size;
    if (listEl) {
      listEl.querySelectorAll('.ab-chapter-row[data-ch-orig]').forEach(row => {
        const oid = Number(row.dataset.chOrig);
        const on = plan.selectedSet.has(oid);
        row.classList.toggle('unselected', !on);
        const cb = row.querySelector('.ab-ch-chk');
        if (cb && cb.checked !== on) cb.checked = on;
      });
    }
    const sumEl = $('abChSelSummary');
    if (sumEl) sumEl.textContent = 'المحدد: ' + selCount + ' من ' + n;
    const playSel = $('abChPlaySelectedBtn');
    if (playSel) {
      playSel.disabled = selCount === 0;
      const sp = playSel.querySelector('span');
      if (sp) sp.textContent = 'تشغيل المحددة (' + selCount + ')';
    }
    const dlSel = $('abChDlSelectedBtn');
    if (dlSel) {
      dlSel.disabled = selCount === 0;
      const sp = dlSel.querySelector('span');
      if (sp) sp.textContent = 'تحميل المحددة (' + selCount + ')';
    }
    document.querySelectorAll('#abChTools [data-ch-preset]').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.chPreset) === selCount && plan.startPos === 1);
    });
  }

  function wireAbChapterTools(ab, tracks, listEl) {
    const toolsEl = $('abModalChapterTools');
    if (!toolsEl) return;
    toolsEl.innerHTML = renderAbChapterToolsHtml(ab, tracks);
    const tools = $('abChTools');
    if (!tools) return;
    tools.querySelectorAll('[data-ch-sort]').forEach(btn => {
      btn.onclick = () => {
        applyAbChapterSort(ab, tracks, btn.dataset.chSort);
        refreshAudiobookModalChapters();
      };
    });
    tools.querySelectorAll('[data-ch-preset]').forEach(btn => {
      btn.onclick = () => {
        const plan = ensureAbChapterPlan(ab, tracks);
        applyAbChapterSlice(plan, 1, Number(btn.dataset.chPreset));
        refreshAudiobookModalChapters();
      };
    });
    const fromIn = $('abChFromInput');
    const cntIn = $('abChCountInput');
    const applyLiveInputs = () => {
      const plan = ensureAbChapterPlan(ab, tracks);
      const sVal = fromIn ? Number(fromIn.value) : plan.startPos;
      const cVal = cntIn ? Number(cntIn.value) : plan.pickCount;
      if (!Number.isFinite(sVal) || !Number.isFinite(cVal)) return;
      applyAbChapterSlice(plan, Math.max(1, Math.min(tracks.length, Math.trunc(sVal))), Math.max(0, Math.min(tracks.length, Math.trunc(cVal))));
      updateAbChapterSelectionDom(ab, tracks, listEl);
    };
    if (fromIn) {
      fromIn.oninput = applyLiveInputs;
      fromIn.onblur = () => refreshAudiobookModalChapters();
    }
    if (cntIn) {
      cntIn.oninput = applyLiveInputs;
      cntIn.onblur = () => refreshAudiobookModalChapters();
    }
    const playSelBtn = $('abChPlaySelectedBtn');
    if (playSelBtn) {
      playSelBtn.onclick = () => {
        const chosen = getAbOrderedTracks(ab, tracks, true);
        if (chosen.length) playAudioBook(ab, 0, 'online', chosen);
      };
    }
    const dlSelBtn = $('abChDlSelectedBtn');
    if (dlSelBtn) {
      dlSelBtn.onclick = () => {
        const chosen = getAbOrderedTracks(ab, tracks, true);
        if (chosen.length) downloadAllAudioChapters(ab, chosen);
      };
    }
  }

  function refreshAudiobookModalChapters() {
    const modal = $('audiobookModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const ab = state.abModalBookId && AB_REG.get(state.abModalBookId);
    const listEl = $('abModalChapters');
    if (!ab || !listEl) return;
    const tracks = state.abTracksCache[ab.id];
    if (!Array.isArray(tracks)) return;
    wireAbChapterTools(ab, tracks, listEl);
    listEl.innerHTML = renderAudiobookModalChaptersHtml(ab, tracks);
    wireAudiobookModalChapterClicks(ab, tracks, listEl);
  }

  function wireAudiobookModalChapterClicks(ab, tracks, listEl) {
    const isLicensed = ab.licenseType === 'licensed_store';
    const ordered = isLicensed ? tracks : getAbOrderedTracks(ab, tracks, false);
    listEl.querySelectorAll('[data-ch-chk]').forEach(cb => {
      cb.onchange = () => {
        const plan = ensureAbChapterPlan(ab, tracks);
        const oid = Number(cb.dataset.chChk);
        if (cb.checked) plan.selectedSet.add(oid);
        else plan.selectedSet.delete(oid);
        plan.pickCount = plan.selectedSet.size;
        const cntIn = $('abChCountInput');
        if (cntIn) cntIn.value = String(plan.selectedSet.size);
        updateAbChapterSelectionDom(ab, tracks, listEl);
      };
    });
    listEl.querySelectorAll('[data-ch-up]').forEach(btn => {
      btn.onclick = () => {
        moveAbChapterOrder(ab, tracks, Number(btn.dataset.chUp), -1);
        refreshAudiobookModalChapters();
      };
    });
    listEl.querySelectorAll('[data-ch-dn]').forEach(btn => {
      btn.onclick = () => {
        moveAbChapterOrder(ab, tracks, Number(btn.dataset.chDn), 1);
        refreshAudiobookModalChapters();
      };
    });
    listEl.querySelectorAll('[data-ch-play-pos]').forEach(btn => {
      btn.onclick = () => {
        const pos = Number(btn.dataset.chPlayPos);
        if (isLicensed || ordered.length <= 1) {
          playAudioBook(ab, pos, 'auto');
          return;
        }
        const clicked = ordered[pos];
        const plan = ensureAbChapterPlan(ab, tracks);
        const clickedOid = getChapterOrigIdx(clicked, pos);
        if (plan.selectedSet.size > 0 && plan.selectedSet.size < ordered.length && plan.selectedSet.has(clickedOid)) {
          const subset = getAbOrderedTracks(ab, tracks, true);
          const subIdx = subset.indexOf(clicked);
          playAudioBook(ab, Math.max(0, subIdx), 'auto', subset);
        } else {
          playAudioBook(ab, pos, 'auto', ordered);
        }
      };
    });
    listEl.querySelectorAll('[data-ch-dl]').forEach(btn => {
      btn.onclick = () => {
        const origIdx = Number(btn.dataset.chDl);
        const tr = tracks.find((t, k) => getChapterOrigIdx(t, k) === origIdx);
        if (tr) downloadAudioTrack(ab, tr, origIdx);
      };
    });
    listEl.querySelectorAll('[data-ch-del]').forEach(btn => {
      btn.onclick = () => {
        const origIdx = Number(btn.dataset.chDel);
        const tr = tracks.find((t, k) => getChapterOrigIdx(t, k) === origIdx);
        const j = findAudioJobForTrack(ab, tr, origIdx);
        if (j) {
          deleteOfflineAudioItem({
            sourceKind: 'download',
            uri: j.localUri || j.uri || '',
            downloadId: j.id,
          });
        }
      };
    });
  }

  async function openAudiobookModal(ab) {
    if (!ab) return;
    registerAudiobook(ab);
    state.abModalBookId = ab.id;
    const modal = $('audiobookModal');
    const body = $('abModalBody');
    const topTitle = $('abModalTopTitle');
    if (!modal || !body) return;
    if (topTitle) topTitle.textContent = ab.title || 'تفاصيل الكتاب المسموع';

    const isAr = ab.lang === 'ar' || /[\u0600-\u06FF]/.test(ab.title || '');
    const [c1, c2] = coverColors(ab.title, 'literature', isAr);
    const covHtml = '<div class="bcover-fallback' + (isAr ? ' ar-cover' : '') + '" style="--c1:' + c1 + ';--c2:' + c2 + ';position:absolute;inset:0;padding:8px">'
      + coverInnerHtml({ title: ab.title, author: ab.author, lang: ab.lang }) + '</div>'
      + (ab.cover ? '<img src="' + esc(ab.cover) + '" alt="" style="position:relative;z-index:1" onerror="this.remove()">' : '');

    const isLicensed = ab.licenseType === 'licensed_store';
    const rMeta = getAudiobookRatingMeta(ab);
    const badgeTxt = isLicensed ? 'منصة رسمية' : (ab.tracksHint || (ab.audioKind === 'summary' ? 'ملخص صوتي' : 'مجاني كامل'));
    const modeBtnsHtml = isLicensed
      ? ('<div class="ab-mode-acts">'
        + '<button type="button" id="abModalExtBtn" class="btn ab-dock-cta-secondary"><span>المصدر الرسمي</span></button>'
        + (ab.previewUrl ? '<button type="button" id="abModalStreamBtn" class="btn ab-dock-cta-primary">' + SVG.play + '<span>استماع للعينة</span></button>' : '')
        + '</div>')
      : ('<div class="ab-mode-acts">'
        + '<button type="button" id="abModalDlAllBtn" class="btn ab-dock-cta-secondary">' + SVG.download + '<span>تحميل بدون نت</span></button>'
        + '<button type="button" id="abModalStreamBtn" class="btn ab-dock-cta-primary">' + SVG.play + '<span>استماع الآن</span></button>'
        + '</div>');
    const dockMetaHtml = '<div class="ab-modal-dock-meta">'
      + (rMeta ? (renderAbStarsHtml(rMeta.rating) + '<span>' + rMeta.rating.toFixed(1) + (rMeta.count ? ' (' + formatCompactCount(rMeta.count) + ' تقييم)' : '') + '</span>') : '')
      + '<span>' + esc(ab.source || 'مكتبة مداد الصوتية') + '</span>'
      + '</div>';

    body.innerHTML =
      '<div class="ab-modal-stage">'
      + '<div class="ab-modal-cov' + (isWideAudioCover(ab) ? ' wide' : '') + '">' + covHtml + '</div>'
      + '<div class="ab-modal-shelf-plank" aria-hidden="true"></div>'
      + '<span class="ab-modal-badge-pill">' + esc(badgeTxt) + '</span>'
      + '</div>'
      + '<div class="ab-modal-center-head">'
      + '<h3>' + esc(ab.title) + '</h3>'
      + '<div class="ab-card-author">' + esc(ab.author || ab.source || 'كتاب مسموع') + '</div>'
      + '</div>'
      + (ab.summary ? '<p class="ab-modal-summary">' + esc(ab.summary) + '</p>' : '')
      + '<div class="ab-modal-warm-dock">'
      + dockMetaHtml
      + modeBtnsHtml
      + '</div>'
      + '<div class="sec-head" style="margin-bottom:8px"><div class="sec-title">' + (isLicensed ? 'معاينة رسمية متوفرة' : 'فصول ومقاطع الكتاب الصوتي') + '</div></div>'
      + '<div id="abModalChapterTools"></div>'
      + '<div id="abModalChapters" class="ab-chapters-list"><div class="empty-msg">جاري تحميل قائمة الفصول الصوتية...</div></div>'
      + (isLicensed
        ? '<div id="abModalFreeAltWrap" style="margin-top:14px">'
          + '<div class="sec-head" style="margin-bottom:8px"><div class="sec-title">بدائل صوتية مجانية مفتوحة (LibriVox / Archive / بودكاست)</div></div>'
          + '<div id="abModalFreeAltList" class="ab-chapters-list"><div class="empty-msg">جاري البحث في المصادر المجانية المفتوحة عن نفس الكتاب...</div></div>'
          + '</div>'
        : '');

    openModalSmooth(modal);
    if ($('abModalStreamBtn')) {
      $('abModalStreamBtn').onclick = () => {
        const cached = state.abTracksCache[ab.id];
        if (Array.isArray(cached) && cached.length > 1 && !isLicensed) {
          const orderedSel = getAbOrderedTracks(ab, cached, true);
          playAudioBook(ab, 0, 'online', orderedSel);
        } else {
          playAudioBook(ab, undefined, 'online');
        }
      };
    }
    if ($('abModalDlAllBtn')) {
      $('abModalDlAllBtn').onclick = () => {
        const cached = state.abTracksCache[ab.id];
        if (Array.isArray(cached) && cached.length > 1) {
          const orderedSel = getAbOrderedTracks(ab, cached, true);
          downloadAllAudioChapters(ab, orderedSel);
        } else {
          downloadAllAudioChapters(ab);
        }
      };
    }
    if ($('abModalExtBtn')) $('abModalExtBtn').onclick = () => ab.externalUrl && KTB.openUrl && KTB.openUrl(ab.externalUrl);

    const tracksPromise = resolveTracksForBook(ab);
    const freeAltPromise = (isLicensed && S && typeof S.findFreeOpenAudiobookAlternatives === 'function')
      ? S.findFreeOpenAudiobookAlternatives(ab.title, ab.author, { lang: ab.lang }).catch(() => [])
      : Promise.resolve(null);

    const tracks = await tracksPromise;
    if (state.abModalBookId === ab.id) {
      const chHost = $('abModalChapters');
      if (chHost) {
        wireAbChapterTools(ab, tracks, chHost);
        chHost.innerHTML = renderAudiobookModalChaptersHtml(ab, tracks);
        wireAudiobookModalChapterClicks(ab, tracks, chHost);
      }
    }

    if (isLicensed) {
      const alts = await freeAltPromise;
      if (state.abModalBookId !== ab.id) return;
      const altHost = $('abModalFreeAltList');
      if (!altHost) return;
      if (!Array.isArray(alts) || !alts.length) {
        altHost.innerHTML = '<div class="empty-msg">لا توجد نسخة صوتية مجانية مفتوحة مسجلة لهذا العنوان — يمكنك سماع العينة الرسمية أو الاستماع عبر اشتراكك في المنصة الرسمية.</div>';
      } else {
        alts.forEach(registerAudiobook);
        altHost.innerHTML = alts.map((alt, i) => {
          const meta = [alt.source || 'مصدر مجاني مفتوح', alt.tracksHint || ''].filter(Boolean).join(' • ');
          return '<div class="ab-chapter-row">'
            + '<div class="ab-chapter-main">'
            + '<strong>' + esc(alt.title) + '</strong>'
            + '<span>' + esc(meta) + '</span>'
            + '</div>'
            + '<div class="ab-chapter-acts">'
            + '<button type="button" class="btn emerald sm" data-alt-play="' + i + '">' + SVG.play + '<span>استماع مجاني</span></button>'
            + '<button type="button" class="btn glass sm" data-alt-open="' + i + '">الفصول</button>'
            + '</div>'
            + '</div>';
        }).join('');
        altHost.querySelectorAll('[data-alt-play]').forEach(btn => {
          btn.onclick = () => {
            const alt = alts[Number(btn.dataset.altPlay)];
            if (alt) playAudioBook(alt, 0, 'online');
          };
        });
        altHost.querySelectorAll('[data-alt-open]').forEach(btn => {
          btn.onclick = () => {
            const alt = alts[Number(btn.dataset.altOpen)];
            if (alt) openAudiobookModal(alt);
          };
        });
      }
    }
  }

  function refreshAudiobookLiveUi() {
    if (state.tab === 'audiobooks') renderAudiobooks();
    refreshAudiobookModalChapters();
  }

  async function runAudiobookSearch(rawQ) {
    const q = String(rawQ || '').trim();
    state.abQuery = q;
    state.abLimit = 48;
    if (state.tab === 'audiobooks' && $('q') && $('q').value.trim() !== q) $('q').value = q;
    if ($('abSearchInput') && $('abSearchInput').value.trim() !== q) $('abSearchInput').value = q;
    if ($('abSearchClear')) $('abSearchClear').classList.toggle('hidden', !q);
    if (!q) {
      state.abSearchResults = [];
      state.abSearching = false;
      renderAudiobooks();
      return;
    }
    const qIsAr = /[\u0600-\u06FF]/.test(q);
    if ((!qIsAr && state.abCat === 'ar') || ['fiction', 'self_dev', 'science_med', 'latest', 'popular', 'offline_quick'].includes(state.abCat)) {
      state.abCat = 'all';
    }
    const langOpt = qIsAr ? (state.abLang === 'all' ? '' : state.abLang) : '';
    const localHits = (CATS && typeof CATS.searchAudiobooksCatalog === 'function')
      ? CATS.searchAudiobooksCatalog(q, { limit: 60, lang: langOpt })
      : [];
    state.abSearchResults = localHits;
    state.abSearching = true;
    renderAudiobooks();
    try {
      const onlineRes = (S && typeof S.searchAudiobooks === 'function')
        ? await S.searchAudiobooks(q, { lang: langOpt })
        : [];
      if (state.abQuery !== q) return;
      const seenT = new Set();
      const merged = [];
      for (const item of [...(Array.isArray(onlineRes) ? onlineRes : []), ...localHits]) {
        if (!item || !item.title) continue;
        const k = (typeof normBookText === 'function' ? normBookText(item.title) : item.title.toLowerCase().trim());
        if (!k || seenT.has(k)) continue;
        seenT.add(k);
        merged.push(item);
      }
      state.abSearchResults = merged;
    } catch (_) {
      if (state.abQuery !== q) return;
      state.abSearchResults = localHits;
    } finally {
      if (state.abQuery === q) {
        state.abSearching = false;
        renderAudiobooks();
      }
    }
  }

  function wireAudiobooksUi() {
    if ($('btnPickLocalAudio')) {
      $('btnPickLocalAudio').onclick = () => {
        if (KTB.pickAudioFile) KTB.pickAudioFile();
      };
    }
    if ($('btnAbToggleSearch') && $('abSearchWrap')) {
      $('btnAbToggleSearch').onclick = () => {
        const wrap = $('abSearchWrap');
        const opening = wrap.classList.contains('hidden');
        wrap.classList.toggle('hidden', !opening);
        $('btnAbToggleSearch').classList.toggle('on', opening);
        if (opening && $('abSearchInput')) setTimeout(() => $('abSearchInput').focus(), 40);
      };
    }
    if ($('btnAbToggleFilter') && $('abModeWrap')) {
      $('btnAbToggleFilter').onclick = () => {
        const wrap = $('abModeWrap');
        const opening = wrap.classList.contains('hidden');
        wrap.classList.toggle('hidden', !opening);
        $('btnAbToggleFilter').classList.toggle('on', opening);
      };
    }
    const closeAbModal = () => {
      state.abModalBookId = '';
      closeModalSmooth('audiobookModal');
    };
    if ($('abModalClose')) $('abModalClose').onclick = closeAbModal;
    if ($('abModalBackdrop')) $('abModalBackdrop').onclick = closeAbModal;

    document.querySelectorAll('#abModeSeg button').forEach(btn => {
      btn.onclick = () => {
        state.abMode = btn.dataset.abmode || 'all';
        if (state.abMode !== 'offline' && state.abCat === 'offline_quick') state.abCat = 'ar';
        state.abLimit = 48;
        renderAudiobooks();
      };
    });
    document.querySelectorAll('#abCatPills button').forEach(btn => {
      btn.onclick = () => {
        const cat = btn.dataset.abcat || 'all';
        if (cat === 'offline_quick') {
          state.abMode = 'offline';
          state.abCat = 'offline_quick';
        } else {
          if (state.abMode === 'offline') state.abMode = 'all';
          state.abCat = cat;
        }
        state.abLimit = 48;
        renderAudiobooks();
      };
    });
    if ($('abSearchForm')) {
      $('abSearchForm').onsubmit = (e) => {
        e.preventDefault();
        runAudiobookSearch($('abSearchInput') ? $('abSearchInput').value : '');
      };
    }
    if ($('abSearchInput')) {
      $('abSearchInput').oninput = () => {
        const val = $('abSearchInput').value.trim();
        if (state.tab === 'audiobooks' && $('q')) $('q').value = $('abSearchInput').value;
        if ($('abSearchClear')) $('abSearchClear').classList.toggle('hidden', !val);
        if (!val && state.abQuery) runAudiobookSearch('');
      };
    }
    if ($('abSearchClear')) {
      $('abSearchClear').onclick = () => {
        if ($('abSearchInput')) $('abSearchInput').value = '';
        if (state.tab === 'audiobooks' && $('q')) $('q').value = '';
        runAudiobookSearch('');
      };
    }

    if ($('abPlayToggle')) $('abPlayToggle').onclick = () => KTB.audioCommand && KTB.audioCommand('toggle', '');
    if ($('abMiniPlayBtn')) $('abMiniPlayBtn').onclick = () => KTB.audioCommand && KTB.audioCommand('toggle', '');
    if ($('abMiniOpen')) $('abMiniOpen').onclick = () => switchTab('audiobooks');
    const stopAndHidePlayer = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      _abBarDismissed = true;
      if ($('abPlayerCard')) $('abPlayerCard').classList.add('hidden');
      if ($('abMiniBar')) $('abMiniBar').classList.add('hidden');
      if (KTB.audioCommand) KTB.audioCommand('stop', '');
    };
    if ($('abMiniClose')) $('abMiniClose').onclick = stopAndHidePlayer;
    if ($('abPlayerStopBtn')) $('abPlayerStopBtn').onclick = stopAndHidePlayer;
    if ($('abPlayerCollapseBtn')) {
      $('abPlayerCollapseBtn').onclick = () => {
        state.abPlayerCollapsed = !state.abPlayerCollapsed;
        if ($('abPlayerCard')) $('abPlayerCard').classList.toggle('collapsed', state.abPlayerCollapsed);
      };
    }
    const openCurrentAudioInModal = () => {
      const bid = (state.abAudioState && state.abAudioState.bookId) || (state.abCurrentBook && state.abCurrentBook.id) || '';
      const ab = (bid && AB_REG.get(bid)) || state.abCurrentBook;
      if (ab) openAudiobookModal(ab);
    };
    if ($('abOpenChaptersBtn')) $('abOpenChaptersBtn').onclick = openCurrentAudioInModal;
    if ($('abSaveCurrentBtn')) $('abSaveCurrentBtn').onclick = openCurrentAudioInModal;
    if ($('abRew15')) $('abRew15').onclick = () => KTB.audioCommand && KTB.audioCommand('delta', '-15000');
    if ($('abFwd15')) $('abFwd15').onclick = () => KTB.audioCommand && KTB.audioCommand('delta', '15000');
    if ($('abMiniRew15')) $('abMiniRew15').onclick = () => KTB.audioCommand && KTB.audioCommand('delta', '-15000');
    if ($('abMiniFwd15')) $('abMiniFwd15').onclick = () => KTB.audioCommand && KTB.audioCommand('delta', '15000');
    if ($('abPrevCh')) $('abPrevCh').onclick = () => KTB.audioCommand && KTB.audioCommand('prev', '');
    if ($('abNextCh')) $('abNextCh').onclick = () => KTB.audioCommand && KTB.audioCommand('next', '');
    if ($('abSpeedBtn')) {
      $('abSpeedBtn').onclick = () => {
        const cur = (state.abAudioState && Number(state.abAudioState.speed)) || 1.0;
        const idx = AB_SPEEDS.findIndex(x => Math.abs(x - cur) < 0.05);
        const next = AB_SPEEDS[(idx + 1) % AB_SPEEDS.length];
        if (KTB.audioCommand) KTB.audioCommand('speed', String(next));
      };
    }
    if ($('abSleepBtn')) {
      $('abSleepBtn').onclick = () => {
        const st = state.abAudioState || {};
        let curStep = 0;
        if (st.sleepMode === 'chapter') curStep = -1;
        else if (Number(st.sleepRemainingSec || 0) > 0) {
          const curMin = Math.ceil(Number(st.sleepRemainingSec) / 60);
          curStep = AB_SLEEP_STEPS.find(m => m > 0 && Math.abs(m - curMin) <= 15) || 15;
        }
        const idx = AB_SLEEP_STEPS.indexOf(curStep);
        const next = AB_SLEEP_STEPS[(idx + 1) % AB_SLEEP_STEPS.length];
        if (KTB.audioCommand) KTB.audioCommand('sleep', String(next));
        if (next === -1) KTB.toast('سيتم إيقاف التشغيل عند نهاية الفصل الحالي');
        else if (next > 0) KTB.toast('مؤقت النوم: إيقاف تلقائي بعد ' + next + ' دقيقة');
        else KTB.toast('تم إيقاف مؤقت النوم');
      };
    }
    const wireAudioSeekSlider = (seek) => {
      if (!seek) return;
      const startSeek = () => { _abSeeking = true; };
      const previewSeek = () => {
        _abSeeking = true;
        const durMs = (state.abAudioState && Number(state.abAudioState.durationMs)) || 0;
        if (durMs > 0) {
          const txt = formatAudioMs((Number(seek.value) / 1000) * durMs);
          if ($('abCurTime')) $('abCurTime').textContent = txt;
          if ($('abMiniCurTime')) $('abMiniCurTime').textContent = txt;
        }
        const other = seek.id === 'abMiniSeekRange' ? $('abSeekRange') : $('abMiniSeekRange');
        if (other && other.value !== seek.value) other.value = seek.value;
      };
      const commitSeek = () => {
        _abSeeking = false;
        const durMs = (state.abAudioState && Number(state.abAudioState.durationMs)) || 0;
        if (durMs > 0 && KTB.audioCommand) {
          const targetMs = Math.round((Number(seek.value) / 1000) * durMs);
          KTB.audioCommand('seek', String(targetMs));
        }
      };
      seek.addEventListener('pointerdown', startSeek);
      seek.addEventListener('touchstart', startSeek, { passive: true });
      seek.addEventListener('input', previewSeek);
      seek.addEventListener('change', commitSeek);
      seek.addEventListener('pointerup', () => { _abSeeking = false; });
      seek.addEventListener('touchend', () => { _abSeeking = false; });
    };
    wireAudioSeekSlider($('abSeekRange'));
    wireAudioSeekSlider($('abMiniSeekRange'));
  }

  // ------------------------------------------------------------------ Wire Events & Boot
  function wireUi() {
    applyTheme(state.theme, false);
    applyVisualPrefs();
    applySidebar();
    wireAudiobooksUi();
    if (S && typeof S.prewarmAudiobooksEngine === 'function') {
      setTimeout(() => S.prewarmAudiobooksEngine(), 500);
    }

    if ($('btnToggleSidebar')) $('btnToggleSidebar').onclick = toggleSidebar;
    if ($('btnCollapseRail')) $('btnCollapseRail').onclick = toggleSidebar;
    if ($('btnOpenLocalTop')) $('btnOpenLocalTop').onclick = () => KTB.pickLocalBook();
    if ($('btnPickLocal')) $('btnPickLocal').onclick = () => KTB.pickLocalBook();
    if ($('btnLibImportHero')) {
      $('btnLibImportHero').onclick = () => {
        if (KTB.isAndroid && KTB.isAndroid() && KTB.pickBookFolder) KTB.pickBookFolder();
        else KTB.pickLocalBook();
      };
    }
    if ($('btnLibPickFileSub')) $('btnLibPickFileSub').onclick = () => KTB.pickLocalBook();
    if ($('btnDismissAccessBanner') && $('libAccessBanner')) {
      $('btnDismissAccessBanner').onclick = () => {
        try { sessionStorage.setItem('wq_lib_banner_dismissed', '1'); } catch (_) {}
        $('libAccessBanner').classList.add('hidden');
      };
    }
    if ($('btnLibToggleSearch') && $('libSearchWrap')) {
      $('btnLibToggleSearch').onclick = () => {
        const wrap = $('libSearchWrap');
        const opening = wrap.classList.contains('hidden');
        wrap.classList.toggle('hidden', !opening);
        $('btnLibToggleSearch').classList.toggle('on', opening);
        if (opening && $('libSearchInput')) setTimeout(() => $('libSearchInput').focus(), 40);
      };
    }

    document.querySelectorAll('.nav-btn').forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });
    document.querySelectorAll('[data-jump]').forEach(b => { b.onclick = () => switchTab(b.dataset.jump); });

    if ($('btnFullscreen')) $('btnFullscreen').onclick = () => KTB.toggleFullscreen && KTB.toggleFullscreen();
    if ($('btnTheme')) $('btnTheme').onclick = (e) => cycleTheme(e);
    if ($('btnMobileTheme')) $('btnMobileTheme').onclick = (e) => cycleTheme(e);
    if ($('btnSettings')) $('btnSettings').onclick = openSettings;
    if ($('btnMobileSettings')) $('btnMobileSettings').onclick = openSettings;
    if ($('btnMirrors')) {
      $('btnMirrors').onclick = async () => {
        if ($('mirrorTxt')) $('mirrorTxt').textContent = 'فحص...';
        await S.refreshMirrors();
        if ($('mirrorTxt')) $('mirrorTxt').textContent = 'متصل';
        KTB.toast('كل المكتبات والمرايا محدثة');
      };
    }

    const revealTopBar = () => {
      const tb = document.querySelector('.top-bar');
      if (tb) tb.classList.remove('top-bar-hidden');
    };
    $('searchForm').onsubmit = (e) => {
      e.preventDefault();
      revealTopBar();
      hideRecentBar();
      hideSearchSuggest();
      if (state.tab === 'audiobooks') {
        const qv = $('q') ? $('q').value.trim() : '';
        if ($('abSearchInput')) $('abSearchInput').value = qv;
        runAudiobookSearch(qv);
        return;
      }
      runSearch();
    };
    $('q').onfocus = () => {
      revealTopBar();
      if (state.tab === 'audiobooks') {
        hideRecentBar();
        hideSearchSuggest();
        return;
      }
      const v = $('q').value.trim();
      if (v.length >= 2) triggerLiveSuggest(v);
      else showRecentBar();
    };
    $('q').onclick = () => {
      revealTopBar();
      if (state.tab === 'audiobooks') {
        hideRecentBar();
        hideSearchSuggest();
        return;
      }
      const v = $('q').value.trim();
      if (v.length >= 2) triggerLiveSuggest(v);
      else showRecentBar();
    };
    $('q').onkeydown = (e) => {
      const box = $('searchSuggestBox');
      if (e.key === 'Escape') { hideRecentBar(); hideSearchSuggest(); return; }
      if (!box || box.classList.contains('hidden')) return;
      const items = Array.from(box.querySelectorAll('.suggest-item, .suggest-didyoumean'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        _suggestSelIdx = (_suggestSelIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === _suggestSelIdx));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        _suggestSelIdx = (_suggestSelIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === _suggestSelIdx));
      } else if (e.key === 'Enter' && _suggestSelIdx >= 0 && items[_suggestSelIdx]) {
        e.preventDefault();
        items[_suggestSelIdx].click();
      }
    };
    let _qInputTimer = null;
    $('q').oninput = () => {
      revealTopBar();
      const val = $('q').value;
      if ($('qClear')) $('qClear').classList.toggle('hidden', !val);
      if (state.tab === 'audiobooks') {
        if ($('abSearchInput')) $('abSearchInput').value = val;
        if ($('abSearchClear')) $('abSearchClear').classList.toggle('hidden', !val.trim());
        hideRecentBar();
        hideSearchSuggest();
        if (!val.trim() && state.abQuery) runAudiobookSearch('');
        return;
      }
      if (!val.trim() && state.searchQuery) {
        hideSearchSuggest();
        state.searchQuery = '';
        state.searchResults = [];
        $('searchGrid').innerHTML = '';
        $('searchStatusBar').classList.add('hidden');
        $('searchEmpty').classList.remove('hidden');
        if (typeof renderOpenLibrariesStrip === 'function') renderOpenLibrariesStrip();
        renderQuickPrompts();
      }
      if (_qInputTimer) clearTimeout(_qInputTimer);
      _qInputTimer = setTimeout(() => triggerLiveSuggest(val), 150);
    };
    document.addEventListener('pointerdown', (e) => {
      const bar = $('recentSearches');
      const box = $('searchSuggestBox');
      if ((!bar || bar.classList.contains('hidden')) && (!box || box.classList.contains('hidden'))) return;
      if (e.target && (e.target.closest('.omni-wrap') || e.target.closest('.omni-search') || e.target.closest('#searchForm') || e.target.closest('#recentSearches') || e.target.closest('#searchSuggestBox'))) return;
      hideRecentBar();
      hideSearchSuggest();
    });
    window.addEventListener('kotob:localCover', (e) => {
      const d = (e && e.detail) || {};
      const url = d.dataUrl || '';
      if (!url) return;
      if (d.key) LOCAL_PDF_COVERS[d.key] = url;
      if (d.uri) LOCAL_PDF_COVERS[d.uri] = url;
      saveLocalPdfCovCache();
      const cachedOfficial = d.key && COVER_CACHE[d.key] && !isLowPriorityScanCover(COVER_CACHE[d.key]);
      if (d.key && !cachedOfficial) applyCoverToLibGroupDom(d.key, url);
      document.querySelectorAll('[data-cover-book-id]').forEach(el => {
        if (d.key && el.dataset.coverBookId === d.key && !el.querySelector('img')) {
          const img = document.createElement('img');
          img.alt = '';
          img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .2s';
          img.onload = function () { window.__midadImgLoad(this); };
          img.onerror = function () { this.remove(); };
          img.src = url;
          el.appendChild(img);
        }
      });
    });
    if ($('qClear')) {
      $('qClear').onclick = () => {
        $('q').value = '';
        $('qClear').classList.add('hidden');
        hideSearchSuggest();
        state.searchQuery = '';
        state.searchResults = [];
        $('searchGrid').innerHTML = '';
        $('searchStatusBar').classList.add('hidden');
        $('searchEmpty').classList.remove('hidden');
        if (typeof renderOpenLibrariesStrip === 'function') renderOpenLibrariesStrip();
        renderQuickPrompts();
      };
    }

    const syncSearchAdvDot = () => {
      const hasCustom = (state.searchScope && state.searchScope !== 'all') || Boolean(state.searchLang) || Boolean(state.searchFmt);
      if ($('searchAdvDot')) $('searchAdvDot').classList.toggle('hidden', !hasCustom);
      if ($('searchQuickCats')) {
        $('searchQuickCats').querySelectorAll('[data-sqcat]').forEach(btn => {
          btn.classList.toggle('on', btn.dataset.sqtype === 'scope' && btn.dataset.sqcat === (state.searchScope || 'all'));
        });
      }
    };
    if ($('btnSearchAdvToggle') && $('searchAdvPanel')) {
      $('btnSearchAdvToggle').onclick = () => {
        const p = $('searchAdvPanel');
        const opening = p.classList.contains('hidden');
        p.classList.toggle('hidden', !opening);
        $('btnSearchAdvToggle').setAttribute('aria-expanded', opening ? 'true' : 'false');
        $('btnSearchAdvToggle').classList.toggle('on', opening);
      };
    }
    if ($('searchQuickCats')) {
      $('searchQuickCats').querySelectorAll('[data-sqcat]').forEach(btn => {
        btn.onclick = () => {
          const val = btn.dataset.sqcat || 'all';
          const tp = btn.dataset.sqtype || 'scope';
          if (tp === 'genre') {
            ensureVaultLoaded();
            openGenreInDiscover(val);
            if (typeof renderDiscover === 'function') renderDiscover(true);
            return;
          }
          state.searchScope = val;
          if ($('sourceScope')) {
            $('sourceScope').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.scope === val));
          }
          syncSearchAdvDot();
          if (state.searchQuery) runSearch(state.searchQuery);
        };
      });
    }

    $('sourceScope').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        $('sourceScope').querySelectorAll('button').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        state.searchScope = b.dataset.scope;
        syncSearchAdvDot();
        renderComicPlatformStrip('search');
        if (typeof renderOpenLibrariesStrip === 'function') renderOpenLibrariesStrip();
        if (state.searchQuery) runSearch(state.searchQuery);
        else if (state.searchScope === 'open') {
          browseOpenLibrary(state.searchOpenLib || 'all');
        } else if (state.searchScope === 'comics') {
          $('q').value = 'كوميكس';
          runSearch('كوميكس');
        }
      };
    });
    $('langFilter').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        const nextLang = b.dataset.lang || '';
        const prevLang = state.searchLang || '';
        $('langFilter').querySelectorAll('button').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        state.searchLang = nextLang;
        syncSearchAdvDot();
        if (state.searchQuery && nextLang !== prevLang) {
          const isComicQNow = state.searchScope === 'comics'
            || (S && typeof S.isComicQuery === 'function' && S.isComicQuery(state.searchQuery));
          const qIsArNow = /[\u0600-\u06FF]/.test(state.searchQuery);
          const needsCrossLangFetch = isComicQNow
            || (nextLang === 'ar' && !qIsArNow)
            || (nextLang === 'en' && qIsArNow)
            || (nextLang === '' && prevLang !== '');
          if (needsCrossLangFetch) {
            runSearch(state.searchQuery);
            return;
          }
        }
        refilterSearchGrid();
      };
    });
    $('fmtFilter').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        $('fmtFilter').querySelectorAll('button').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        state.searchFmt = b.dataset.fmt;
        syncSearchAdvDot();
        refilterSearchGrid();
      };
    });
    syncSearchAdvDot();

    if ($('btnResetHomeCat')) {
      $('btnResetHomeCat').onclick = () => {
        state.homeCat = 'all';
        renderHomePills();
        renderHomeGrid();
      };
    }
    $('btnRefreshHome').onclick = () => {
      state.tasteRotation = (state.tasteRotation || 0) + 1;
      try { localStorage.setItem('wq_rot_seq', String(state.tasteRotation)); } catch (_) {}
      state.homeCatLimit = 60;
      if (state.homeCat !== 'all') {
        renderHomeGrid();
        fetchCategoryLiveBooks(state.homeCat, true);
      } else {
        state.liveCache.homeGrid = [];
        refreshRecommendationShelves({ recordImpressions: true, forceImpressions: true });
        hydrateHomeLive();
      }
      KTB.toast('تم تجديد الترشيحات الذكية حسب ذوقك');
    };
    if ($('btnTasteProfileModal')) {
      $('btnTasteProfileModal').onclick = openTasteProfileModal;
    }
    if ($('tasteProfileClose')) {
      $('tasteProfileClose').onclick = () => closeModalSmooth('tasteProfileModal');
    }
    if ($('tasteProfileBackdrop')) {
      $('tasteProfileBackdrop').onclick = () => closeModalSmooth('tasteProfileModal');
    }
    if ($('btnOpenColdStart')) {
      $('btnOpenColdStart').onclick = () => {
        closeModalSmooth('tasteProfileModal', true);
        openColdStartWizard();
      };
    }
    $('btnLoadMoreCat').onclick = loadMoreCategory;
    $('btnClearTaste').onclick = () => {
      state.taste = { cats: {}, tags: {}, authors: {} };
      saveJson('wq_taste', state.taste);
      try { localStorage.removeItem('wq_hidden_taste_cats'); } catch (_) {}
      if (REC && REC.resetAll) REC.resetAll();
      else {
        localStorage.removeItem('wq_signal_log');
        localStorage.removeItem('wq_ratings');
        localStorage.removeItem('wq_impressions');
        localStorage.removeItem('wq_dismissed_books');
        localStorage.removeItem('wq_rec_rel_v1');
      }
      state._lastHomeAlloc = null;
      refreshRecommendationShelves();
      renderDiscover();
      renderTasteProfileContent();
      KTB.toast('تم إعادة ضبط خريطة اهتماماتك وإشارات الذوق');
    };

    $('savedSeg').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        $('savedSeg').querySelectorAll('button').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        state.savedSub = b.dataset.saved;
        renderSaved();
      };
    });

    $('btnLibMore').onclick = (e) => {
      e.stopPropagation();
      $('libMoreMenu').classList.toggle('hidden');
    };
    document.addEventListener('click', (e) => {
      const m = $('libMoreMenu');
      if (m && !m.classList.contains('hidden') && !e.target.closest('.lib-more-wrap')) {
        m.classList.add('hidden');
      }
    });

    if ($('btnScanDevice')) {
      $('btnScanDevice').onclick = () => {
        if ($('libMoreMenu')) $('libMoreMenu').classList.add('hidden');
        if (KTB.isAndroid() && KTB.scanDeviceBooks) {
          KTB.scanDeviceBooks();
          KTB.toast('جاري فحص جميع مجلدات الكتب على الجهاز...');
        } else {
          renderDownloads();
          KTB.toast('تم تحديث قائمة الكتب');
        }
      };
    }
    if ($('btnGrantStorage')) {
      $('btnGrantStorage').onclick = () => {
        if ($('libMoreMenu')) $('libMoreMenu').classList.add('hidden');
        if (KTB.requestStorageAccess) KTB.requestStorageAccess();
      };
    }
    if ($('btnPickFolderBanner')) $('btnPickFolderBanner').onclick = () => KTB.pickBookFolder && KTB.pickBookFolder();
    if ($('btnAddFolderMenu')) {
      $('btnAddFolderMenu').onclick = () => {
        $('libMoreMenu').classList.add('hidden');
        if (KTB.pickBookFolder) KTB.pickBookFolder();
      };
    }

    if ($('libSearchInput')) {
      let _libSearchTimer = null;
      $('libSearchInput').addEventListener('input', (e) => {
        const nextVal = e.target.value || '';
        clearTimeout(_libSearchTimer);
        _libSearchTimer = setTimeout(() => {
          state.libQuery = nextVal;
          renderDownloads();
        }, 140);
      });
    }
    if ($('libSortSelect')) {
      $('libSortSelect').value = state.libSort || 'smart';
      $('libSortSelect').addEventListener('change', (e) => {
        state.libSort = e.target.value || 'smart';
        localStorage.setItem('wq_lib_sort', state.libSort);
        renderDownloads();
      });
    }
    if ($('libViewSeg')) {
      $('libViewSeg').querySelectorAll('[data-lview]').forEach(btn => {
        btn.onclick = () => {
          state.libViewMode = btn.dataset.lview === 'compact' ? 'compact' : 'detailed';
          localStorage.setItem('wq_lib_view', state.libViewMode);
          renderDownloads();
        };
      });
    }
    if ($('btnNewLibFolder')) {
      $('btnNewLibFolder').onclick = () => {
        if ($('libMoreMenu')) $('libMoreMenu').classList.add('hidden');
        if (typeof window.__midadOpenLibFolderModal === 'function') window.__midadOpenLibFolderModal(null, []);
      };
    }
    if ($('btnLibBackRoot')) {
      $('btnLibBackRoot').onclick = () => {
        state.libOpenFolderId = '';
        renderDownloads();
      };
    }
    if ($('btnLibEditFolder')) {
      $('btnLibEditFolder').onclick = () => {
        if (state.libOpenFolderId && typeof window.__midadOpenLibFolderModal === 'function') {
          window.__midadOpenLibFolderModal(state.libOpenFolderId);
        }
      };
    }
    if ($('btnLibUngroupFolder')) {
      $('btnLibUngroupFolder').onclick = () => {
        if (!state.libOpenFolderId) return;
        state.libFolders = (state.libFolders || []).filter(f => f.id !== state.libOpenFolderId);
        state.libOpenFolderId = '';
        saveJson('wq_lib_folders', state.libFolders);
        renderDownloads();
        KTB.toast('تم فك المجلد وإعادة الكتب للرئيسية');
      };
    }
    const closeFolderModal = () => { if ($('libFolderModal')) $('libFolderModal').classList.add('hidden'); };
    if ($('libFolderClose')) $('libFolderClose').onclick = closeFolderModal;
    if ($('libFolderCancel')) $('libFolderCancel').onclick = closeFolderModal;
    if ($('libFolderBackdrop')) $('libFolderBackdrop').onclick = closeFolderModal;
    const closeBookActModal = () => { if ($('libBookActionsModal')) $('libBookActionsModal').classList.add('hidden'); };
    if ($('libBookActClose')) $('libBookActClose').onclick = closeBookActModal;
    if ($('libBookActBackdrop')) $('libBookActBackdrop').onclick = closeBookActModal;
    if ($('btnUnhideBooks')) {
      $('btnUnhideBooks').onclick = () => {
        $('libMoreMenu').classList.add('hidden');
        state.hiddenWebUris.clear();
        saveJson('wq_hidden_web', []);
        if (KTB.restoreHiddenBooks) KTB.restoreHiddenBooks();
        renderDownloads();
        KTB.toast('تم إظهار الكتب المخفية من البرنامج');
      };
    }
    if ($('btnDedupAll')) {
      $('btnDedupAll').onclick = () => {
        $('libMoreMenu').classList.add('hidden');
        const groups = buildGroupedLibrary().filter(g => g.versions.length > 1);
        if (!groups.length) {
          KTB.toast('لا توجد نسخ مكررة في مكتبتك حالياً');
          return;
        }
        const extraCount = groups.reduce((acc, g) => acc + (g.versions.length - 1), 0);
        showConfirmDialog(
          'حذف جميع النسخ المكررة في المكتبة',
          'سيتم الإبقاء على النسخة التي تقرأ فيها أو الأفضل جودة لكل كتاب وحذف ' + extraCount + ' نسخة مكررة عبر ' + groups.length + ' كتب.',
          'تأكيد حذف المكررات',
          () => deleteAllDuplicateCopiesInLibrary()
        );
      };
    }

    if ($('closeScribdReader')) $('closeScribdReader').onclick = closeScribdReaderModal;
    if ($('scribdReaderBackdrop')) $('scribdReaderBackdrop').onclick = closeScribdReaderModal;
    if ($('sreaderOptsBtn')) {
      $('sreaderOptsBtn').onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const pop = $('sreaderOptsPopover');
        setReaderOptsOpen(Boolean(pop && pop.classList.contains('hidden')));
      };
    }
    if ($('csMiniHudPill')) {
      $('csMiniHudPill').onclick = () => setReaderHudHidden(false);
    }
    document.addEventListener('click', (e) => {
      const pop = $('sreaderOptsPopover');
      const btn = $('sreaderOptsBtn');
      if (!pop || pop.classList.contains('hidden')) return;
      if (pop.contains(e.target) || (btn && btn.contains(e.target))) return;
      setReaderOptsOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      const m = $('scribdReaderModal');
      if (!m || m.classList.contains('hidden')) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.key === 'Escape') {
        const pop = $('sreaderOptsPopover');
        if (pop && !pop.classList.contains('hidden')) { setReaderOptsOpen(false); return; }
        closeScribdReaderModal();
      } else if ((e.key === 'h' || e.key === 'H') && state.activeComicStream) {
        setReaderHudHidden(!m.classList.contains('hud-hidden'));
      } else if (e.key === 'ArrowLeft' && state.activeComicStream && state.activeComicStream.loadChapter) {
        if (state.activeComicStream.idx < state.activeComicStream.episodes.length - 1) {
          state.activeComicStream.loadChapter(state.activeComicStream.idx + 1);
        }
      } else if (e.key === 'ArrowRight' && state.activeComicStream && state.activeComicStream.loadChapter) {
        if (state.activeComicStream.idx > 0) {
          state.activeComicStream.loadChapter(state.activeComicStream.idx - 1);
        }
      }
    });
    if ($('sreaderZoomOut')) $('sreaderZoomOut').onclick = () => applyScribdZoom((state.scribdZoom || 100) - 15);
    if ($('sreaderZoomReset')) $('sreaderZoomReset').onclick = () => applyScribdZoom(100);
    if ($('sreaderZoomIn')) $('sreaderZoomIn').onclick = () => applyScribdZoom((state.scribdZoom || 100) + 15);
    if ($('sreaderBookmarkBtn')) {
      $('sreaderBookmarkBtn').onclick = () => {
        const bk = state.activeScribdBook;
        if (!bk || typeof toggleBookmark !== 'function') return;
        toggleBookmark(bk);
        const bm = typeof isBookmarked === 'function' && isBookmarked(bk.id);
        $('sreaderBookmarkBtn').classList.toggle('active', !!bm);
        $('sreaderBookmarkBtn').setAttribute('aria-pressed', bm ? 'true' : 'false');
      };
    }
    document.querySelectorAll('[data-sreader-theme]').forEach(btn => {
      btn.onclick = () => {
        const th = btn.dataset.sreaderTheme || 'sepia';
        try { localStorage.setItem('wq_sreader_theme', th); } catch (_) {}
        applySreaderTheme(th);
      };
    });
    if ($('scribdReaderNativeBtn')) {
      $('scribdReaderNativeBtn').onclick = () => {
        if (!state.activeScribdBook) return;
        const bk = state.activeScribdBook;
        const docId = state.activeScribdDocId;
        const localCopy = findDownloadedMatches(bk).find(v => !v.isCloudOnly);
        if (localCopy) {
          closeScribdReaderModal();
          openBookCopyInReader(localCopy.uri, localCopy.fileName, bk.title, bk);
          return;
        }
        if (KTB.isAndroid() && docId) {
          const uri = 'scribd://' + docId;
          recordReadingActivity(uri, bk.title, 'قيد القراءة • Scribd');
          KTB.openInternalReader(uri, (bk.title || 'Scribd') + '.pdf', bk.title || '');
          return;
        }
        KTB.toast('الكتاب محفوظ في مكتبتك وتستطيع قراءته هنا مباشرة');
      };
    }

    const closeDelModal = () => { if ($('bookDeleteModal')) $('bookDeleteModal').classList.add('hidden'); _delTarget = null; };
    if ($('delBookClose')) $('delBookClose').onclick = closeDelModal;
    if ($('delBookCancel')) $('delBookCancel').onclick = closeDelModal;
    if ($('delBookBackdrop')) $('delBookBackdrop').onclick = closeDelModal;
    if ($('btnDelFromApp')) {
      $('btnDelFromApp').onclick = () => {
        const tgt = _delTarget;
        closeDelModal();
        performDeleteBook(tgt, false);
      };
    }
    if ($('btnDelFromDevice')) {
      $('btnDelFromDevice').onclick = () => {
        const tgt = _delTarget;
        closeDelModal();
        performDeleteBook(tgt, true);
      };
    }

    const closePickCopy = () => { if ($('pickCopyModal')) $('pickCopyModal').classList.add('hidden'); };
    if ($('pickCopyClose')) $('pickCopyClose').onclick = closePickCopy;
    if ($('pickCopyBackdrop')) $('pickCopyBackdrop').onclick = closePickCopy;

    const closeConfirm = () => { if ($('confirmModal')) $('confirmModal').classList.add('hidden'); _confirmAction = null; };
    if ($('confirmClose')) $('confirmClose').onclick = closeConfirm;
    if ($('confirmCancel')) $('confirmCancel').onclick = closeConfirm;
    if ($('confirmBackdrop')) $('confirmBackdrop').onclick = closeConfirm;
    if ($('confirmOk')) {
      $('confirmOk').onclick = () => {
        const fn = _confirmAction;
        closeConfirm();
        if (typeof fn === 'function') fn();
      };
    }

    $('btnClearDone').onclick = () => {
      $('libMoreMenu').classList.add('hidden');
      const doneList = state.downloads.filter(d => d.status === 'done' || d.status === 'error' || d.status === 'canceled' || d.status === 'cancelled');
      if (!doneList.length) {
        KTB.toast('لا توجد تحميلات مكتملة لتنظيفها');
        return;
      }
      showConfirmDialog(
        'تنظيف سجل التحميلات المكتملة',
        'سيتم إزالة سجل التحميلات المكتملة والملغاة (' + doneList.length + ') من القائمة فقط، ولن يتم حذف ملفات الكتب من جهازك.',
        'تأكيد التنظيف',
        () => {
          doneList.forEach(d => KTB.removeDownload(d.id));
          if (KTB.isAndroid() || KTB.hasWebLibrary) syncDownloadsFromNative();
          else {
            state.downloads = state.downloads.filter(d => d.status === 'downloading' || d.status === 'queued');
            renderDownloads();
          }
          KTB.toast('تم تنظيف سجل التحميلات المكتملة');
        }
      );
    };

    function closeBookModal() {
      state.modalGen = (state.modalGen || 0) + 1;
      if (state._modalAbortCtrl) {
        try { state._modalAbortCtrl.abort(); } catch (_) {}
        state._modalAbortCtrl = null;
      }
      if (state._detailDwellTimer) {
        clearTimeout(state._detailDwellTimer);
        state._detailDwellTimer = null;
      }
      state.currentModalBook = null;
      state.currentModalLinks = [];
      if (KTB.abortHttp) KTB.abortHttp('modal');
      closeModalSmooth('bookModal');
      if (_myLibDirty && state.tab === 'home' && typeof renderMyLibraryShelf === 'function') {
        _myLibDirty = false;
        requestAnimationFrame(() => renderMyLibraryShelf());
      } else if (!state._lastHomeAlloc && state.tab === 'home') {
        requestAnimationFrame(() => {
          if (!state.currentModalBook && state.tab === 'home') {
            renderHero();
            renderHomeGrid();
          }
        });
      }
      setTimeout(() => {
        if (!state.currentModalBook && !_isMainScrolling) {
          pumpCovQueue();
          pumpGrQueue();
        }
      }, 120);
    }
    $('modalClose').onclick = closeBookModal;
    $('modalBackdrop').onclick = closeBookModal;
    $('authorClose').onclick = () => closeModalSmooth('authorModal');
    $('authorBackdrop').onclick = () => closeModalSmooth('authorModal');
    $('setClose').onclick = () => closeModalSmooth('settingsModal');
    $('setBackdrop').onclick = () => closeModalSmooth('settingsModal');
    function openHabitModal() {
      openSocialClub('habit');
      if (KTB.haptic) KTB.haptic('tick');
    }
    function closeHabitModal() {
      closeModalSmooth('socialModal');
    }
    if ($('btnTopStreak')) $('btnTopStreak').onclick = () => openSocialClub('today');
    if ($('btnTopClub')) $('btnTopClub').onclick = () => openSocialClub('today');
    if ($('habitClose')) $('habitClose').onclick = closeHabitModal;
    if ($('habitBackdrop')) $('habitBackdrop').onclick = closeHabitModal;
    if ($('socialClose')) $('socialClose').onclick = () => closeModalSmooth('socialModal');
    if ($('socialBackdrop')) $('socialBackdrop').onclick = () => closeModalSmooth('socialModal');
    if ($('btnAuthGoogle')) $('btnAuthGoogle').onclick = () => triggerGoogleSignInFlow();
    if ($('btnAuthNoorGoogle')) $('btnAuthNoorGoogle').onclick = () => connectNoorAccountWithGoogle({ fromModal: true });
    if ($('btnAuthSkip')) $('btnAuthSkip').onclick = () => skipWelcomeAuth();
    if ($('authBackdrop')) $('authBackdrop').onclick = () => skipWelcomeAuth();
    function openAboutModal() {
      openModalSmooth('aboutModal');
      if (KTB.haptic) KTB.haptic('tick');
    }
    function closeAboutModal() {
      closeModalSmooth('aboutModal');
    }
    if ($('btnBrandAbout')) {
      $('btnBrandAbout').onclick = (e) => {
        if (e && e.target && e.target.closest('#btnCollapseRail')) return;
        openAboutModal();
      };
      $('btnBrandAbout').onkeydown = (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && (!e.target || !e.target.closest('#btnCollapseRail'))) {
          e.preventDefault();
          openAboutModal();
        }
      };
    }
    if ($('btnMobileBrandAbout')) {
      $('btnMobileBrandAbout').onclick = openAboutModal;
      $('btnMobileBrandAbout').onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAboutModal();
        }
      };
    }
    if ($('aboutClose')) $('aboutClose').onclick = closeAboutModal;
    if ($('aboutBackdrop')) $('aboutBackdrop').onclick = closeAboutModal;
    if ($('aboutWhatsappBtn')) {
      $('aboutWhatsappBtn').onclick = () => KTB.openUrl('https://wa.me/201027608911');
    }
    if ($('aboutInstagramBtn')) {
      $('aboutInstagramBtn').onclick = () => KTB.openUrl('https://www.instagram.com/m.o.s.9.a.f.a?obrf=MTBlbHgzdWIyc214ag==');
    }
    if ($('aboutDonateBtn')) {
      $('aboutDonateBtn').onclick = () => {
        KTB.haptic('light');
        if (KTB.openInstaPay) KTB.openInstaPay('01027608911', '');
        else {
          KTB.copy('01027608911');
          KTB.toast('تم نسخ رقم InstaPay: 01027608911');
        }
      };
    }

    let _lastJobsSig = '';
    window.addEventListener('kotob:solverStatus', (e) => {
      let d = e && e.detail;
      if (typeof d === 'string') {
        try { d = JSON.parse(d); } catch (_) { d = {}; }
      }
      if (!d || !state.prepJobs.size) return;
      const evUrl = String(d.url || '');
      const pct = Number(d.prepPct);
      const sec = Number(d.timerSec || 0);
      const txt = String(d.text || '').trim();
      let touched = false;
      for (const pj of state.prepJobs.values()) {
        if (evUrl && pj.linkUrl && pj.linkUrl !== evUrl && pj.engId && !evUrl.includes('noor-book')) continue;
        if (pct > 0) pj.percent = Math.max(pj.percent || 1, Math.min(99, pct));
        if (sec >= 0) pj.timerSec = sec;
        if (txt) pj.phaseText = (sec > 0 && !txt.includes('ث)')) ? (txt + ' (' + sec + 'ث)') : txt;
        updateLivePrepDom(pj.bookId);
        touched = true;
      }
      if (touched) {
        renderActiveDownloadQueue();
        refreshOwnedCardBadges();
      }
    });

    window.addEventListener('kotob:jobs', (e) => {
      if (Array.isArray(e.detail)) {
        state.downloads = e.detail;
        for (const j of e.detail) {
          for (const bid of Array.from(state.prepJobs.keys())) {
            if (j.id === bid || String(j.id || '').startsWith(bid + '_')) {
              if (j.status === 'downloading' || j.status === 'queued') {
                state.prepJobs.delete(bid);
              } else {
                state.prepJobs.delete(bid);
                state.bookHadPrep.delete(bid);
              }
            }
          }
          if (j.status === 'downloading' || j.status === 'queued') {
            const jNt = normBookText(j.title || '');
            if (jNt) _inFlightDlLocks.delete('bk:' + jNt);
            if (j.bookId) _inFlightDlLocks.delete('bk:' + j.bookId);
          }
          if (j.status === 'done' || j.status === 'error' || j.status === 'canceled' || j.status === 'cancelled') {
            const jNt = normBookText(j.title || '');
            if (jNt) _inFlightDlLocks.delete('bk:' + jNt);
            if (j.bookId) _inFlightDlLocks.delete('bk:' + j.bookId);
            for (const bid of Array.from(state.bookHadPrep.keys())) {
              if (j.id === bid || String(j.id || '').startsWith(bid + '_')) {
                state.bookHadPrep.delete(bid);
              }
            }
          }
          if (j.status === 'done') {
            if (j.source) {
              recordCopySource(j.localUri || j.uri || j.id, j.title, j.source, j.url || '');
              if (j.fileName) recordCopySource(j.fileName, j.title, j.source, j.url || '');
            }
            cleanupCloudAfterLocalDownload(j.title, j.localUri || j.uri);
            if (!state.seenDoneIds.has(j.id)) {
              state.seenDoneIds.add(j.id);
              if (REC) {
                const rawBid = String(j.id || '').replace(/_(pdf|epub|azw3|mobi|cbz|fb2|djvu)(?:_[a-z0-9_-]+)?$/i, '');
                const matched = (j.bookId && BOOK_MAP.get(j.bookId))
                  || BOOK_MAP.get(rawBid)
                  || CATS.CURATED.find(x => normBookText(x.title) === normBookText(j.title));
                REC.recordSignal(matched || { id: rawBid || j.id, title: j.title, source: j.source }, 'download');
                state._lastHomeAlloc = null;
              }
              const fbNote = j.switchedFallback ? (' (عبر أسرع مسار: ' + (j.fallbackSource || j.source || 'بديل') + ')') : '';
              KTB.toast(isAudioFileItem(j.format, j.fileName, j.localUri || j.uri)
                ? ('اكتمل تحميل الكتاب الصوتي: ' + (j.title || '') + ' — جاهز للاستماع بدون نت')
                : ('اكتمل التحميل في مجلد Midad: ' + (j.title || '') + fbNote + ' — جاهز للقراءة'));
            }
          } else if (j.status === 'error' && !state.seenErrIds.has(j.id)) {
            state.seenErrIds.add(j.id);
            KTB.toast('تعذر التحميل (' + (j.title || 'الكتاب') + '): ' + (j.error || 'فشل الاتصال بالمصدر'));
          }
        }
        const sig = e.detail.map(j => j.id + ':' + j.status).join('|');
        const modalOpen = state.currentModalBook && !$('bookModal').classList.contains('hidden');
        const modalBid = modalOpen ? state.currentModalBook.id : '';
        const justFinishedForModal = modalBid
          ? e.detail.find(j => j && j.status === 'done' && (j.bookId === modalBid || (j.id && j.id.startsWith(modalBid + '_'))))
          : null;
        if (sig === _lastJobsSig) {
          // Only download progress percentage changed: update active queue & matching active card badges cleanly
          renderActiveDownloadQueue();
          refreshActiveDownloadCardsOnly();
          refreshAudiobookModalChapters();
          if (modalOpen) {
            updateLivePrepDom(modalBid, justFinishedForModal);
          }
        } else {
          _lastJobsSig = sig;
          invalidateOwnedCache();
          renderDownloads();
          refreshOwnedCardBadges();
          refreshAudiobookLiveUi();
          if (modalOpen) {
            const hasTrackedOrBar = !!(state.activeRowKeyByBook.has(modalBid) || ($('detailLinksList') && $('detailLinksList').querySelector('.dl-row-progress-wrap')));
            updateLivePrepDom(modalBid, (justFinishedForModal && hasTrackedOrBar) ? justFinishedForModal : null);
          }
        }
        if (modalOpen) {
          refreshModalActBar(state.currentModalBook);
        }
        if (state.activeScribdBook) {
          updateScribdReaderDlPill(state.activeScribdBook.id);
        }
      }
    });
    window.addEventListener('kotob:audioState', (e) => {
      let st = e && e.detail;
      if (typeof st === 'string') {
        try { st = JSON.parse(st); } catch (_) { st = null; }
      }
      if (st) syncAudioPlayerUi(st);
    });
    window.addEventListener('kotob:pickedAudio', (e) => {
      const d = e && e.detail;
      if (!d || !d.uri) return;
      const item = {
        id: 'picked_' + cleanAbId(d.uri),
        bookId: 'picked_' + cleanAbId(d.uri),
        uri: d.uri,
        fileName: d.fileName || d.title || 'audio.mp3',
        title: d.title || d.fileName || 'ملف صوتي محلي',
        author: 'ملف من جهازك',
        addedAt: Number(d.addedAt || Date.now()),
        sourceKind: 'picked',
      };
      state.pickedAudioBooks = [item, ...(state.pickedAudioBooks || []).filter(x => x && x.uri !== item.uri)];
      saveJson('wq_picked_audio_v1', state.pickedAudioBooks);
      if (state.tab !== 'audiobooks') switchTab('audiobooks');
      else renderAudiobooks();
      playOfflineAudioItem(item);
      KTB.toast('تمت إضافة وتشغيل الملف الصوتي: ' + item.title);
    });
    window.addEventListener('kotob:localBook', () => {
      state.localBooks = KTB.getLocalBooks();
      invalidateOwnedCache();
      renderDownloads();
      refreshOwnedCardBadges();
    });
    window.addEventListener('kotob:deviceBooks', (e) => {
      if (Array.isArray(e.detail)) {
        state.deviceBooks = e.detail;
        invalidateOwnedCache();
        if (state.tab === 'downloads') {
          _downloadsDirty = false;
          renderDownloads();
        } else {
          _downloadsDirty = true;
          const badge = $('dlBadge');
          if (badge) badge.classList.add('hidden');
        }
        refreshOwnedCardBadges();
        if (KTB.isAndroid() && !_splashDismissed) dismissLaunchSplash(false);
        if (_awaitingAutoOpenDevice && !_autoOpenedOnBoot) {
          setTimeout(() => tryAutoOpenLastBookOnBoot(true), 40);
        }
      }
    });
    let _telRafPending = false;
    window.addEventListener('kotob:readerTelemetry', (e) => {
      let tel = e && e.detail;
      const rawSig = typeof tel === 'string' ? tel : JSON.stringify(tel || {});
      if (rawSig === _lastTelemetrySig) return;
      _lastTelemetrySig = rawSig;
      if (typeof tel === 'string') {
        try { tel = JSON.parse(tel); } catch (_) { tel = null; }
      }
      if (tel && typeof tel === 'object') {
        state.readerTelemetry = tel;
        syncTelemetryAndSignals();
        if (Object.keys(tel).length > 0 && !_telRafPending) {
          _telRafPending = true;
          requestAnimationFrame(() => {
            _telRafPending = false;
            renderHero();
            if (state.tab === 'home' && typeof renderMyLibraryShelf === 'function') renderMyLibraryShelf();
            renderCompanionWidget();
            if (state.tab === 'downloads') renderDownloads();
            else _downloadsDirty = true;
            if (state.currentModalBook && $('bookModal') && !$('bookModal').classList.contains('hidden')) {
              refreshModalActBar(state.currentModalBook);
            }
          });
        }
      }
    });

    const mainEl = $('mainScroll');
    const topBarEl = document.querySelector('.top-bar');
    let _savedScrollRatio = 0;
    let _lastOrientW = window.innerWidth;
    let _lastOrientH = window.innerHeight;
    let _lastOrientIsLand = _lastOrientW > _lastOrientH;
    let _restoringOrient = false;
    let _topBarScrolled = false;
    window.addEventListener('kotob:openContinueReading', () => {
      try { window.__kotobPendingContinue = false; } catch (_) {}
      switchTab('home');
      if (!openContinueTargetBook()) {
        renderHero();
      }
    });
    if ($('renameBookClose')) $('renameBookClose').onclick = closeRenameBookModal;
    if ($('renameBookBackdrop')) $('renameBookBackdrop').onclick = closeRenameBookModal;
    if ($('renameBookCancel')) $('renameBookCancel').onclick = closeRenameBookModal;
    if ($('renameBookSave')) {
      $('renameBookSave').onclick = () => {
        const inp = $('renameBookInput');
        const nextName = inp ? inp.value.trim() : '';
        if (!nextName || !_renameTargetGroup) return;
        setCustomBookTitle(_renameTargetGroup, nextName);
        invalidateOwnedCache();
        closeRenameBookModal();
        renderDownloads();
        renderHero();
        KTB.toast('تم تحديث اسم الكتاب إلى: ' + nextName);
      };
    }
    if ($('renameBookReset')) {
      $('renameBookReset').onclick = () => {
        if (!_renameTargetGroup) return;
        setCustomBookTitle(_renameTargetGroup, '');
        invalidateOwnedCache();
        closeRenameBookModal();
        renderDownloads();
        renderHero();
        KTB.toast('تمت استعادة الاسم الأصلي');
      };
    }
    if ($('renameBookInput')) {
      $('renameBookInput').onkeydown = (e) => {
        if (e.key === 'Enter' && $('renameBookSave')) {
          e.preventDefault();
          $('renameBookSave').click();
        }
      };
    }

    let _cachedTopBarH = 0;
    let _lastHomeAutoLoadAt = 0;
    let _isLoadingMoreHome = false;
    function triggerHomeAutoLoadIfNearBottom() {
      if (state.tab !== 'home' || _isLoadingMoreHome) return;
      const wrap = $('homeMoreWrap');
      const btn = $('btnLoadMoreHome');
      if (!wrap || !btn || wrap.classList.contains('hidden') || typeof btn.onclick !== 'function') return;
      const now = Date.now();
      if (now - _lastHomeAutoLoadAt < 320) return;
      _lastHomeAutoLoadAt = now;
      _isLoadingMoreHome = true;
      try { btn.click(); } catch (_) {}
      setTimeout(() => { _isLoadingMoreHome = false; }, 220);
    }
    if (mainEl && $('homeMoreWrap') && typeof IntersectionObserver !== 'undefined') {
      const homeAutoObs = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting)) {
          triggerHomeAutoLoadIfNearBottom();
        }
      }, { root: mainEl, rootMargin: '260px 0px', threshold: 0.01 });
      homeAutoObs.observe($('homeMoreWrap'));
    }
    const syncTopBarHeight = () => {
      if (!topBarEl) return;
      const h = topBarEl.offsetHeight || 60;
      if (h !== _cachedTopBarH) {
        _cachedTopBarH = h;
        document.documentElement.style.setProperty('--topbar-h', h + 'px');
      }
    };
    syncTopBarHeight();
    requestAnimationFrame(syncTopBarHeight);
    window.addEventListener('resize', syncTopBarHeight, { passive: true });
    if (topBarEl && typeof ResizeObserver !== 'undefined') {
      try { new ResizeObserver(syncTopBarHeight).observe(topBarEl); } catch (_) {}
    }

    if (mainEl) {
      mainEl.addEventListener('scroll', () => {
        _isMainScrolling = true;
        window.__midadScrolling = true;
        if (_mainScrollIdleTimer) clearTimeout(_mainScrollIdleTimer);
        _mainScrollIdleTimer = setTimeout(() => {
          _isMainScrolling = false;
          window.__midadScrolling = false;
          if (!state.currentModalBook) { pumpCovQueue(); pumpGrQueue(); }
        }, 180);
        const st = mainEl.scrollTop;
        if (state.tab === 'home' && (st + mainEl.clientHeight >= mainEl.scrollHeight - 280)) {
          triggerHomeAutoLoadIfNearBottom();
        }
        const dy = st - _topBarLastScrollY;
        _topBarLastScrollY = st;
        if (topBarEl) {
          const isSc = st > 8;
          if (isSc !== _topBarScrolled) {
            _topBarScrolled = isSc;
            topBarEl.classList.toggle('scrolled', isSc);
          }
          if (!_cachedTopBarH) syncTopBarHeight();
          const isHidden = topBarEl.classList.contains('top-bar-hidden');
          if (st <= 16) {
            _topBarAnchorY = st;
            _topBarScrollDir = 0;
            if (isHidden) topBarEl.classList.remove('top-bar-hidden');
          } else if (dy > 0) {
            if (_topBarScrollDir !== 1) {
              _topBarScrollDir = 1;
              _topBarAnchorY = Math.max(0, st - dy);
            }
            if (!isHidden && (st - _topBarAnchorY) >= 24 && st > 44) {
              if (document.activeElement === $('q')) {
                try { $('q').blur(); } catch (_) {}
              }
              hideRecentBar();
              hideSearchSuggest();
              topBarEl.classList.add('top-bar-hidden');
            }
          } else if (dy < 0) {
            if (_topBarScrollDir !== -1) {
              _topBarScrollDir = -1;
              _topBarAnchorY = st - dy;
            }
            if (isHidden && ((_topBarAnchorY - st) >= 16 || st <= 20)) {
              topBarEl.classList.remove('top-bar-hidden');
            }
          }
        }
        if (_restoringOrient) return;
        if (window.innerWidth !== _lastOrientW || window.innerHeight !== _lastOrientH) return;
        const maxS = Math.max(1, mainEl.scrollHeight - mainEl.clientHeight);
        _savedScrollRatio = st / maxS;
      }, { passive: true });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (KTB.back && KTB.back()) e.preventDefault();
      } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && $('q')) {
          e.preventDefault();
          $('q').focus();
        }
      }
    });
    let _orientSwitchTimer = null;
    const triggerOrientFastPath = () => {
      const root = document.documentElement;
      if (!root) return;
      root.classList.add('orient-switching');
      if (_orientSwitchTimer) clearTimeout(_orientSwitchTimer);
      _orientSwitchTimer = setTimeout(() => {
        root.classList.remove('orient-switching');
        _orientSwitchTimer = null;
      }, 180);
    };
    const restoreScrollAfterOrient = () => {
      triggerOrientFastPath();
      if (!mainEl) return;
      const r = _savedScrollRatio;
      _restoringOrient = true;
      requestAnimationFrame(() => {
        const maxS = Math.max(0, mainEl.scrollHeight - mainEl.clientHeight);
        if (maxS > 0 && r > 0) mainEl.scrollTop = Math.round(r * maxS);
        _lastOrientW = window.innerWidth;
        _lastOrientH = window.innerHeight;
        _restoringOrient = false;
      });
    };
    window.addEventListener('orientationchange', restoreScrollAfterOrient);
    window.addEventListener('kotob:orientationChanged', restoreScrollAfterOrient);
    window.addEventListener('resize', () => {
      _cachedTopBarH = 0;
      const isLand = window.innerWidth > window.innerHeight;
      if (isLand !== _lastOrientIsLand) {
        _lastOrientIsLand = isLand;
        restoreScrollAfterOrient();
      } else {
        _lastOrientW = window.innerWidth;
        _lastOrientH = window.innerHeight;
      }
    });
  }

  function openColdStartWizard() {
    const modal = $('coldStartModal');
    if (!modal || !CATS) return;
    const returning = localStorage.getItem('wq_cold_start_v2') === '1';
    const selectedCats = new Set(returning && Array.isArray(state.prefCats) ? state.prefCats : []);
    const selectedBookIds = new Set(returning ? state.liked.map(b => b && b.id).filter(Boolean) : []);
    let chosenLang = (state.prefLang === 'ar' || state.prefLang === 'en') ? state.prefLang : 'both';
    let chosenLen = (state.prefLength === 'short' || state.prefLength === 'long') ? state.prefLength : 'all';
    const landmarkIds = Array.isArray(CATS.COLD_START_BOOK_IDS) ? CATS.COLD_START_BOOK_IDS : [];
    const csBase = (CATS.CURATED || []).slice(0, 450);
    const byId = new Map(csBase.map(b => [b.id, b]));
    const orderedBooks = [
      ...landmarkIds.map(id => byId.get(id)).filter(Boolean),
      ...csBase.filter(b => !landmarkIds.includes(b.id)),
    ];

    function syncCsLangUi() {
      const grid = $('csLangGrid');
      const badge = $('csLangBadge');
      if (grid) {
        grid.querySelectorAll('.cs-lang-card').forEach(btn => {
          btn.classList.toggle('on', (btn.dataset.cslang || 'both') === chosenLang);
        });
      }
      if (badge) {
        badge.textContent = chosenLang === 'ar' ? 'الكتب العربية' : (chosenLang === 'en' ? 'الكتب الأجنبية' : 'الاثنان معاً');
        badge.classList.add('ready');
      }
    }
    if ($('csLangGrid')) {
      $('csLangGrid').querySelectorAll('.cs-lang-card').forEach(btn => {
        btn.onclick = () => {
          chosenLang = btn.dataset.cslang || 'both';
          applyLangPreference(chosenLang);
          syncCsLangUi();
          renderCsBooks();
        };
      });
    }
    syncCsLangUi();

    function syncCsLengthUi() {
      const grid = $('csLenGrid');
      const badge = $('csLenBadge');
      if (grid) {
        grid.querySelectorAll('.cs-len-card').forEach(btn => {
          btn.classList.toggle('on', (btn.dataset.cslen || 'all') === chosenLen);
        });
      }
      if (badge) {
        badge.textContent = chosenLen === 'short' ? 'أقل من 250 صفحة' : (chosenLen === 'long' ? '250+ صفحة' : 'الاثنان');
        badge.classList.add('ready');
      }
    }
    if ($('csLenGrid')) {
      $('csLenGrid').querySelectorAll('.cs-len-card').forEach(btn => {
        btn.onclick = () => {
          chosenLen = btn.dataset.cslen || 'all';
          applyLengthPreference(chosenLen);
          syncCsLengthUi();
          renderCsBooks();
        };
      });
    }
    syncCsLengthUi();

    let catsCollapsed = false;
    function setCatsCollapsed(flag) {
      catsCollapsed = !!flag;
      const sec = $('csCatSection');
      const tog = $('csCatToggleBtn');
      const sheetBody = modal.querySelector('.cs-modal-body');
      if (sec) sec.classList.toggle('collapsed', catsCollapsed);
      if (sheetBody) sheetBody.classList.toggle('cats-collapsed', catsCollapsed);
      if (tog) tog.textContent = catsCollapsed ? ('تعديل (' + selectedCats.size + ') ↓') : 'إخفاء ↑';
      if (catsCollapsed && sheetBody) sheetBody.scrollTop = 0;
    }

    function syncCounters() {
      if ($('csCatCounter')) {
        $('csCatCounter').textContent = selectedCats.size >= 3
          ? (selectedCats.size + ' محدد ✓')
          : (selectedCats.size + ' / 3');
        $('csCatCounter').classList.toggle('ready', selectedCats.size >= 3);
      }
      if ($('csBookCounter')) {
        $('csBookCounter').textContent = selectedBookIds.size + ' / 3';
        $('csBookCounter').classList.toggle('ready', selectedBookIds.size >= 3);
      }
      if ($('csCatToggleBtn')) {
        $('csCatToggleBtn').textContent = catsCollapsed ? ('تعديل (' + selectedCats.size + ') ↓') : 'إخفاء ↑';
      }
    }

    function renderCsCats() {
      const grid = $('csCatGrid');
      if (!grid) return;
      grid.innerHTML = getVisibleCategories(false).map(c => {
        const on = selectedCats.has(c.id);
        return '<button type="button" class="cs-cat-card ' + (on ? 'on' : '') + '" data-cscat="' + esc(c.id) + '">'
          + catIcon(c.iconKey)
          + '<span>' + esc(c.name) + '</span>'
          + '</button>';
      }).join('');
      grid.querySelectorAll('.cs-cat-card').forEach(btn => {
        btn.onclick = () => {
          const cid = btn.dataset.cscat;
          if (!cid) return;
          if (selectedCats.has(cid)) selectedCats.delete(cid);
          else selectedCats.add(cid);
          btn.classList.toggle('on', selectedCats.has(cid));
          syncCounters();
          renderCsBooks();
        };
      });
    }

    function renderCsBooks() {
      const grid = $('csBookGrid');
      if (!grid) return;
      const q = normBookText(($('csBookSearch') && $('csBookSearch').value) || '');
      let list = orderedBooks.filter(matchesPrefLang);
      if (q) {
        list = list.filter(b => {
          const hay = normBookText([b.title, b.author, b.subCat, ...(b.microTags || [])].join(' '));
          return hay.includes(q);
        });
      } else if (selectedCats.size > 0 || chosenLen !== 'all') {
        const lenMatch = b => chosenLen === 'short' ? (getBookPagesNum(b) < 250) : (chosenLen === 'long' ? (getBookPagesNum(b) >= 250) : true);
        list = [...list].sort((a, b) => {
          const sa = (selectedCats.has(a.cat) ? 4 : 0) + (lenMatch(a) ? 3 : 0);
          const sb = (selectedCats.has(b.cat) ? 4 : 0) + (lenMatch(b) ? 3 : 0);
          return sb - sa;
        });
      }
      grid.innerHTML = list.slice(0, 36).map(b => {
        const on = selectedBookIds.has(b.id) || state.liked.some(x => x && x.id === b.id && returning);
        const subMeta = [b.author || '', b.subCat || ''].filter(Boolean).join(' • ');
        return '<button type="button" class="cs-book-card ' + (on ? 'on' : '') + '" data-csbook="' + esc(b.id) + '">'
          + '<strong>' + esc(b.title) + '</strong>'
          + '<small>' + esc(subMeta) + '</small>'
          + '</button>';
      }).join('');
      grid.querySelectorAll('.cs-book-card').forEach(btn => {
        btn.onclick = () => {
          const bid = btn.dataset.csbook;
          if (!bid) return;
          if (selectedBookIds.has(bid)) selectedBookIds.delete(bid);
          else selectedBookIds.add(bid);
          btn.classList.toggle('on', selectedBookIds.has(bid));
          syncCounters();
          if (!catsCollapsed) setCatsCollapsed(true);
        };
      });
    }

    function skipColdStart() {
      if (localStorage.getItem('wq_cold_start_v2') !== '1') {
        localStorage.setItem('wq_cold_start_v2', 'skipped');
      }
      closeModalSmooth(modal);
    }

    function applyColdStart() {
      if (selectedCats.size < 3 || selectedBookIds.size < 3) {
        KTB.toast('اختر 3 تصنيفات و3 كتب أعجبتك على الأقل');
        return;
      }
      state.prefLang = chosenLang;
      try { localStorage.setItem('wq_pref_lang', chosenLang); } catch (_) { }
      state.prefLength = chosenLen;
      try { localStorage.setItem('wq_pref_length', chosenLen); } catch (_) { }
      state.prefCats = Array.from(selectedCats);
      saveJson('wq_pref_cats', state.prefCats);
      state.taste.cats = state.taste.cats || {};
      state.prefCats.forEach(cid => {
        state.taste.cats[cid] = (state.taste.cats[cid] || 0) + 6;
      });
      selectedBookIds.forEach(bid => {
        const raw = byId.get(bid);
        if (!raw) return;
        const reg = registerBook(raw);
        if (!state.liked.some(x => x && x.id === reg.id)) {
          state.liked.unshift(reg);
        }
        recordTaste(reg, 4);
        if (REC) REC.syncFavoriteSignal(reg, true);
      });
      state.liked = state.liked.slice(0, 120);
      saveJson('wq_liked', state.liked);
      saveJson('wq_taste', state.taste);
      localStorage.setItem('wq_cold_start_v2', '1');
      state.homeCat = 'all';
      state.trendingCats = ['all'];
      saveJson('wq_trending_cats', state.trendingCats);
      closeModalSmooth(modal);
      state._lastHomeAlloc = null;
      renderHomePills();
      renderTrendingPills();
      refreshRecommendationShelves({ recordImpressions: true, forceImpressions: true });
      renderSaved();
      KTB.toast('تم بناء ترشيحات 70 / 20 / 10 المخصصة لك');
    }

    if ($('csCatToggleBtn')) {
      $('csCatToggleBtn').onclick = () => setCatsCollapsed(!catsCollapsed);
    }
    if ($('csBookSearch')) {
      let _csSearchTimer = null;
      $('csBookSearch').value = '';
      $('csBookSearch').onfocus = () => { if (!catsCollapsed) setCatsCollapsed(true); };
      $('csBookSearch').oninput = () => {
        clearTimeout(_csSearchTimer);
        _csSearchTimer = setTimeout(renderCsBooks, 140);
      };
    }
    if ($('csBookGrid')) {
      $('csBookGrid').onscroll = () => {
        if (!catsCollapsed && $('csBookGrid').scrollTop > 18) setCatsCollapsed(true);
      };
    }
    if ($('coldStartClose')) $('coldStartClose').onclick = skipColdStart;
    if ($('coldStartSkipTop')) $('coldStartSkipTop').onclick = skipColdStart;
    if ($('btnColdStartSkip')) $('btnColdStartSkip').onclick = skipColdStart;
    if ($('coldStartBackdrop')) $('coldStartBackdrop').onclick = skipColdStart;
    if ($('btnColdStartApply')) $('btnColdStartApply').onclick = applyColdStart;

    renderCsCats();
    renderCsBooks();
    setCatsCollapsed(false);
    syncCounters();
    openModalSmooth(modal);
  }

  const LITERARY_WISDOM = [
    { quote: 'خير جليس في الزمان كتاب، تحيا به العقول وتتسع به الآفاق.', author: 'المتنبي', tag: 'تراث عربي' },
    { quote: 'أحببتُ الكتب لأن حياةً واحدة لا تكفي، وفي كل كتاب حياةٌ كاملة تُضاف إلى عمرك.', author: 'عباس محمود العقاد', tag: 'فكر وأدب' },
    { quote: 'القراءة ليست ترفاً فكرياً، بل هي النور الذي يبقي العقل متقداً يقظاً عبر السنين.', author: 'طه حسين', tag: 'فكر وأدب' },
    { quote: 'كل كتاب تفتحه بصدق يفتح لك نافذة على عالم لم تكن لتراه بعينك وحدك.', author: 'نجيب محفوظ', tag: 'حكمة أدبية' },
    { quote: 'الكتب التي تقرؤها في شبابك تبني أثاث عقلك الذي تعيش فيه بقية عمرك.', author: 'مصطفى صادق الرافعي', tag: 'نثر عربي' },
    { quote: 'الكتاب هو الجار الذي لا يملك وقتاً للعتاب، والصديق الذي لا يخونك في الوحدة.', author: 'الجاحظ', tag: 'التراث العربي' },
    { quote: 'أنت لا تدفع ثمن الكتاب لتقرأ كلماته، بل لتشتري بصيرة كاتبه وتجربة أعوام من حياته.', author: 'جبران خليل جبران', tag: 'رؤية أدبية' },
    { quote: 'القارئ الجيد يقرأ بعينين: عين على السطر، وعين على ما وراء المعنى.', author: 'أحمد خالد توفيق', tag: 'أدب حديث' },
    { quote: 'إن الفهم العميق يبدأ من التوقف عند الفكرة وتدوينها بقلمك في هامش الصفحة.', author: 'توفيق الحكيم', tag: 'منهج قراءة' },
    { quote: 'المرء قليل بنفسه، كثير بإخوانه، وأوفى إخوانه على مرّ الزمان كتاب نافع.', author: 'ابن المقفع', tag: 'أدب وحكمة' },
    { quote: 'ما ندمتُ على قراءة كتاب متأنٍ قط، لأن أسوأ كتاب يعلمك على الأقل كيف لا تكتب.', author: 'المنفلوطي', tag: 'أدب عربي' },
    { quote: 'إن القراءة تمنحك حرية أن تسافر عبر القرون وأنت جالس في غرفتك الهادئة.', author: 'ابن خلدون', tag: 'تاريخ وفكر' },
    { quote: 'لا تقرأ لتصدق كل ما تجده، ولا لتكذّبه قبل التمحيص، بل اقرأ لتفكر وتستبصر.', author: 'علي الوردي', tag: 'علم اجتماع' },
    { quote: 'القراءة تحوّل الساعات الصامتة في يومك إلى حوار عميق مع أعظم عقول البشرية.', author: 'مصطفى محمود', tag: 'تأملات' },
    { quote: 'لا يشيخُ من يواظب على القراءة؛ لأن عقله يولد من جديد مع كل صفحة يتأملها.', author: 'غازي القصيبي', tag: 'ثقافة وحياة' },
    { quote: 'في داخل كل إنسان أسئلة لا يملك مفتاحها إلا كتاب صادق يعثر عليه في وقته المناسب.', author: 'غسان كنفاني', tag: 'أدب وفكر' },
    { quote: 'اقرأ كأنك تحاور صديقاً حكيماً: توقف، اسأل، اعترض، ولا تعبر السطور على عجل.', author: 'سيد قطب', tag: 'نقد أدبي' },
    { quote: 'من ذاق لذة المعرفة في كتاب، هان عليه تعب السهر وبُعد الطريق.', author: 'الإمام الشافعي', tag: 'طلب العلم' },
    { quote: 'الكلمات التي تقرؤها اليوم بهدوء قد تكون السبب في إنقاذك من خطأ كبير بعد سنوات.', author: 'رضوى عاشور', tag: 'أدب حديث' },
    { quote: 'ثقافة المرء لا تُقاس بعدد الكتب التي يمتلكها، بل بعدد الكتب التي استقرت في وعيه.', author: 'زكي نجيب محمود', tag: 'فلسفة' },
    { quote: 'الكتاب الجيد هو الذي يتركك بعد الصفحة الأخيرة شخصاً أهدأ قلباً وأوسع أفقاً مما كنت.', author: 'محمود درويش', tag: 'شعر وأدب' },
    { quote: 'إذا وجدتَ في يومك فوضى، فأعد ترتيب عقلك بعشرين دقيقة من القراءة الهادئة.', author: 'بكار عبد الكريم', tag: 'بناء الذات' },
    { quote: 'من يقرأ يعيش ألف حياة قبل أن يموت، أما الذي لا يقرأ فلا يعيش سوى حياة واحدة.', author: 'جورج مارتن', tag: 'قول مشهور' },
    { quote: 'الكتاب فأسٌ تحطم البحار المتجمدة في داخلنا عندما تقسو علينا الأيام.', author: 'فرانس كافكا', tag: 'أدب عالمي' },
    { quote: 'كل الكتابات الجيدة تذكّرك بأنك لست وحدك في شعورك وحيرتك وأملك.', author: 'فيودور دوستويفسكي', tag: 'أدب روسي' },
    { quote: 'تحدثني الكتب العظيمة دائماً عن أشياء كنت أعرفها في قلبي ولم أجد لها اسماً.', author: 'ليو تولستوي', tag: 'أدب روسي' },
    { quote: 'إن الكتابة تمنح الإنسان الخلود، أما القراءة فتمنحه أن يختبر خلود الآخرين.', author: 'ألبير كامو', tag: 'فلسفة وأدب' },
    { quote: 'لا تقرأ مئات الكتب بعجلة؛ اختر أصدقها وعش معها حتى تغدو جزءاً من عقلك.', author: 'سينيكا', tag: 'فلسفة رواقية' },
    { quote: 'درّب عقلك على التلقي الهادئ لكل فكرة، فكما تكون قراءاتك المعتادة يصبح مزاجك الدائم.', author: 'ماركوس أوريليوس', tag: 'تأملات رواقية' },
    { quote: 'لا تقرأ لتتناقض أو تفحم الآخرين، بل اقرأ لتزن الأفكار وتتفكر في معانيها.', author: 'فرانسيس بيكون', tag: 'مقالات فكرية' },
    { quote: 'الغرفة التي تخلو من الكتب مثل جسدٍ بلا روح ومصباحٍ بلا زيت.', author: 'شيشرون', tag: 'كلاسيكيات' },
    { quote: 'القراءة تصنع إنساناً مكتملاً، والمناقشة تصنع إنساناً حاضراً، والكتابة تصنع إنساناً دقيقاً.', author: 'فرانسيس بيكون', tag: 'بناء العقل' },
    { quote: 'الشخص الذي لا يقرأ كتب جيدة لا يملك أي ميزة حقيقية على الشخص الذي لا يجيد القراءة.', author: 'مارك توين', tag: 'حكمة عالمية' },
    { quote: 'لطالما تخيلتُ الجنة على هيئة مكتبة واسعة لا تغلق أبوابها أبداً.', author: 'خورخي لويس بورخيس', tag: 'عشاق الكتب' },
    { quote: 'تُشعل القراءة عشرين دقيقة يومياً روابط عصبية جديدة وتحسن الذاكرة والتركيز بنسبة ملحوظة.', author: 'معلومة علمية', tag: 'حقيقة معرفية' },
    { quote: 'تترك القراءة قبل النوم بـ15 دقيقة أثراً مهدئاً يقلل التوتر بنحو 68% أكثر من الموسيقى.', author: 'دراسة جامعة ساسكس', tag: 'صحة النفس' },
    { quote: 'معدل قراءة 20 صفحة يومياً يتيح لك إتمام أكثر من 24 كتاباً في عام واحد دون عناء.', author: 'إحصائية معرفية', tag: 'عادة القراءة' },
    { quote: 'الكتاب العظيم ينمو معك؛ تقرؤه في العشرين فتراه كتاباً، ثم تعود إليه في الأربعين فتكتشف كتاباً آخر.', author: 'أومبرتو إيكو', tag: 'فكر معاصر' },
    { quote: 'لا تسرق متعة القراءة بالبحث عن النهاية؛ الجمال الحقيقي يكمن في التحول الذي يحدث داخلك أثناء الرحلة.', author: 'غابرييل غارسيا ماركيز', tag: 'أدب عالمي' },
    { quote: 'الكتب هي الصامتون الذين يتكلمون بصوتٍ أوضح من ضجيج العالم كله.', author: 'فريدريك نيتشه', tag: 'فلسفة' },
    { quote: 'إن أفضل الكتب هي تلك التي تقول لك ما كنت تحاول قوله لنفسك دون أن تملك الكلمات.', author: 'جورج أورويل', tag: 'أدب وفكر' },
    { quote: 'ما أروع الكتاب! إنه اختراع بشري صغير يجمع في صفحاته السحر والذاكرة عبر آلاف السنين.', author: 'كارل ساغان', tag: 'علوم وإلهام' },
    { quote: 'أن تتعلم القراءة يعني أن تشعل ناراً لن تنطفئ ما حييت.', author: 'فيكتور هوغو', tag: 'أدب فرنسي' },
    { quote: 'بين المثير والاستجابة توجد مساحة يختار فيها الإنسان وعيه، والكتب الجيدة هي التي توسّع تلك المساحة.', author: 'فيكتور فرانكل', tag: 'علم النفس' },
    { quote: 'القراءة هي أن تفكر بعقل شخص آخر بدلاً من عقلك، فتخرج بعقلين في رأس واحد.', author: 'أرتور شوبنهاور', tag: 'فلسفة' },
    { quote: 'جذور التعليم قد تبدو مرّة أحياناً، لكن ثمار القراءة والمعرفة دائماً حلوة لا تنفد.', author: 'أرسطو', tag: 'حكمة قديمة' },
    { quote: 'وظّف وقتك في القراءة مما كافح الآخرون طويلاً ليكتبوه، فتنال خلاصة أعمارهم بيسر.', author: 'سقراط', tag: 'فلسفة' },
    { quote: 'من الخسارة أن تشتري كتباً تظل صامتة؛ ضع قلبك في صفحة واحدة كل ليلة وستتغير نظرتك للحياة.', author: 'أوسكار وايلد', tag: 'أدب' },
    { quote: 'عشر دقائق من المطالعة الواعية كل يوم تصنع في عامٍ كامل ما لا تصنعه أعوام من العشوائية.', author: 'مداد — عادة القراءة', tag: 'إلهام يومي' },
    { quote: 'لا تنتظر الفراغ الكامل لتقرأ، بل اصنع خمس دقائق هادئة وسط الزحام؛ فيها تُولد العادات الكبيرة.', author: 'جيمس كلير', tag: 'العادات الذرية' },
    { quote: 'القراءة ليست هروباً من الواقع، بل هي العودة إلى الواقع بعينين أكثر هدوءاً وعدلاً وفهماً.', author: 'فرجينيا وولف', tag: 'أدب إنجليزي' },
    { quote: 'في عالم يزداد ضجيجاً كل ساعة، تصبح قراءة فصل واحد بهدوء عملاً شجاعاً لحماية عقلك.', author: 'كال نيوبورت', tag: 'العمل العميق' },
    { quote: 'كل شيء حولنا قد يتبدل أو يفنى، غير أن الفكرة الجميلة التي تغرسها القراءة في نفسك تبقى معك.', author: 'ميخائيل نعيمة', tag: 'أدب المهجر' },
    { quote: 'اعرف نفسك من الكتب التي تعود إليها كلما ضاق صدرك أو التبس عليك الطريق.', author: 'أحلام مستغانمي', tag: 'أدب عربي' },
    { quote: 'الكتاب مثل الحديقة الصغيرة التي تحملها في جيبك أينما ذهبت.', author: 'مثل صيني قديم', tag: 'حكمة شعبية' },
    { quote: 'الإنسان لا ينهض بمفرده؛ إنه ينهض بأفكار العظماء الذين خطّوا له تجاربهم على الورق.', author: 'روبرت غرين', tag: 'استراتيجية' },
    { quote: 'لا تخشَ تباطؤك في قراءة كتاب دسم؛ الخطر الحقيقي أن تتوقف عن فتح الكتب التي تتحدى عقلك.', author: 'هاروكي موراكامي', tag: 'رواية عالمية' },
    { quote: 'من يعرف كيف يملأ وقت فراغه بكتابٍ ممتع، لا يعرف للضجر ولا للوحدة طريقاً.', author: 'أنيس منصور', tag: 'فكر وأدب' },
    { quote: 'الكتاب الذي لا يحرك فيك سؤالاً جديداً بعد إغلاقه، مرّ بعينيك ولم يبلغ عقلك بعد.', author: 'إلياس خوري', tag: 'نقد وأدب' },
    { quote: 'عندما تبدأ يوماً مزدحماً بصفحتين من كتاب تحبه، تستعيد توازنك قبل أن تبتلعك التفاصيل.', author: 'مداد — طقس الصباح', tag: 'إلهام يومي' },
    { quote: 'ليس هناك صديق مخلص صادق الكتمان مثل كتاب يواسيك عند التعب ولا يطلب منك تفسيراً.', author: 'إرنست همنغواي', tag: 'أدب أمريكي' },
    { quote: 'كل صفحة جديدة تقرؤها تضيف مفردة دقيقة تعينك على التعبير عن أعمق ما في قلبك.', author: 'جورج إليوت', tag: 'لغة وفكر' },
    { quote: 'مَن صبر على فهم الفصول الأولى الصعبة في أي مجال، انفتحت له كنوز الفهم دون استئذان.', author: 'ابن سينا', tag: 'العلوم والمعرفة' },
    { quote: 'الفارق بين عام مضى وعام مقبل قد يكون في خمسة كتب ممتازة تقرر قراءتها بعمق هذا العام.', author: 'مقولة تطويرية', tag: 'نمو شخصي' },
    { quote: 'القارئ المحترف لا يتباهى بعدد الصفحات، بل بالصفحة التي توقف عندها طويلاً ليغيّر بسببها قراراً.', author: 'أوليفر هولمز', tag: 'تأملات' },
    { quote: 'الكلمة الصادقة في كتاب متقن تقطع آلاف الأميال والأزمان لتصل إلى قلبك كأنها كُتبت لك اليوم.', author: 'إليف شافاق', tag: 'أدب معاصر' },
    { quote: 'تذكر أن كل خبير أو عالم كنتَ معجباً بفصاحته، بدأ رحلته بكتاب بسيط وجلسة هادئة.', author: 'مالكوم غلادويل', tag: 'نجاح وتعلم' },
    { quote: 'إن أجمل اللحظات هي حين تجد فكرة كانت تدور في خلدك قد صاغها كاتب قبلك بأبدع عبارة.', author: 'رالف والدو إمرسون', tag: 'فلسفة وأدب' },
    { quote: 'حافظ على كتابٍ واحد بجانب سريرك دائماً؛ فالنوم بعد فكرة جميلة أرحم لعقلك من ساعات التصفح.', author: 'أندرو هوبرمان', tag: 'صحة العقل' },
    { quote: 'في كل مكتبة حية قلبٌ ينبض بالتجارب الإنسانية، ينتظر فقط أن تمدّ يدك وتفتحه.', author: 'باولو كويلو', tag: 'رواية عالمية' },
  ];

  function nextWisdomDeckIdx(forceNext) {
    const n = LITERARY_WISDOM.length;
    if (!n) return 0;
    try {
      let raw = JSON.parse(localStorage.getItem('wq_quote_deck_v2') || 'null');
      if (!raw || !Array.isArray(raw.order) || raw.order.length !== n) {
        const order = Array.from({ length: n }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = order[i];
          order[i] = order[j];
          order[j] = tmp;
        }
        raw = { order, pos: 0 };
      } else {
        raw.pos = (Number(raw.pos || 0) + 1);
        if (raw.pos >= n) {
          const prevLast = raw.order[n - 1];
          const order = Array.from({ length: n }, (_, i) => i);
          for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = order[i];
            order[i] = order[j];
            order[j] = tmp;
          }
          if (order[0] === prevLast && n > 1) {
            const tmp = order[0];
            order[0] = order[1];
            order[1] = tmp;
          }
          raw = { order, pos: 0 };
        }
      }
      localStorage.setItem('wq_quote_deck_v2', JSON.stringify(raw));
      return raw.order[raw.pos] || 0;
    } catch (_) {
      return forceNext ? Math.floor(Math.random() * n) : 0;
    }
  }

  function initDailyQuoteStrip(forceNext) {
    const host = $('dailyQuoteStrip');
    if (!host || !LITERARY_WISDOM.length) return;
    const idx = nextWisdomDeckIdx(!!forceNext);
    const item = LITERARY_WISDOM[idx] || LITERARY_WISDOM[0];
    host.dataset.quoteIdx = String(idx);
    host.setAttribute('role', 'button');
    host.setAttribute('tabindex', '0');
    if (forceNext) {
      host.classList.add('dq-swap');
      setTimeout(() => host.classList.remove('dq-swap'), 170);
    }
    const expanded = host.classList.contains('dq-expanded');
    host.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    host.innerHTML =
      '<div class="dq-inner">'
      + '<span class="dq-mark" aria-hidden="true">' + SVG.quote + '</span>'
      + '<div class="dq-body">'
      + '<p class="dq-text">«' + esc(item.quote) + '»</p>'
      + '<div class="dq-meta-row">'
      + '<span class="dq-author">— ' + esc(item.author) + '</span>'
      + (item.tag ? ('<span class="dq-tag">' + esc(item.tag) + '</span>') : '')
      + '</div>'
      + '</div>'
      + '<div class="dq-actions">'
      + '<span class="dq-expand-hint" aria-hidden="true">' + SVG.chevronDown + '</span>'
      + '<button type="button" class="icon-btn sm dq-next-btn" id="btnNextDailyQuote" title="مقولة أخرى" aria-label="عرض مقولة أخرى">' + SVG.refresh + '</button>'
      + '</div>'
      + '</div>';
    const toggleExpand = () => {
      const nextExp = !host.classList.contains('dq-expanded');
      host.classList.toggle('dq-expanded', nextExp);
      host.setAttribute('aria-expanded', nextExp ? 'true' : 'false');
      if (KTB.haptic) KTB.haptic('tick');
    };
    host.onclick = (e) => {
      if (e && e.target && e.target.closest('#btnNextDailyQuote')) return;
      toggleExpand();
    };
    host.onkeydown = (e) => {
      if (e && (e.key === 'Enter' || e.key === ' ') && e.target === host) {
        e.preventDefault();
        toggleExpand();
      }
    };
    const nextBtn = $('btnNextDailyQuote');
    if (nextBtn) {
      nextBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        initDailyQuoteStrip(true);
        const freshBtn = $('btnNextDailyQuote');
        if (freshBtn) {
          freshBtn.classList.add('spinning');
          setTimeout(() => freshBtn.classList.remove('spinning'), 380);
        }
      };
    }
  }

  // ------------------------------------------------------------------ Automatic App Updater
  let _latestUpdateCache = null;
  let _updateCheckInFlight = false;
  let _updateProgressState = { status: 'idle', percent: 0, downloadedBytes: 0, totalBytes: 0, error: '' };

  function compareSemver(aStr, bStr) {
    const cleanA = String(aStr || '').replace(/^[^0-9]*/, '').split('.').map(n => parseInt(n, 10) || 0);
    const cleanB = String(bStr || '').replace(/^[^0-9]*/, '').split('.').map(n => parseInt(n, 10) || 0);
    const len = Math.max(cleanA.length, cleanB.length, 3);
    for (let i = 0; i < len; i++) {
      const av = cleanA[i] || 0;
      const bv = cleanB[i] || 0;
      if (av > bv) return 1;
      if (av < bv) return -1;
    }
    return 0;
  }

  function closeUpdateModal() {
    closeModalSmooth('updateModal');
  }

  function formatMbSize(bytes) {
    const b = Number(bytes || 0);
    if (!b) return '';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function renderUpdateProgressUi() {
    const wrap = $('updateProgWrap');
    const fill = $('updateProgFill');
    const txt = $('updateProgTxt');
    const pctEl = $('updateProgPct');
    const btn = $('btnUpdateInstallNow');
    if (!wrap || !fill || !txt) return;
    const st = _updateProgressState;
    if (st.status === 'downloading') {
      wrap.classList.remove('hidden');
      const pct = st.percent >= 0 ? Math.min(100, st.percent) : 35;
      fill.style.width = pct + '%';
      const sizeStr = st.totalBytes > 0
        ? (formatMbSize(st.downloadedBytes) + ' / ' + formatMbSize(st.totalBytes))
        : (st.downloadedBytes > 0 ? formatMbSize(st.downloadedBytes) : 'جاري التحميل...');
      txt.textContent = 'جاري تحميل التحديث داخل التطبيق... ' + sizeStr;
      if (pctEl) pctEl.textContent = st.percent >= 0 ? (pct + '%') : '...';
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'جاري تحميل الحزمة...';
      }
    } else if (st.status === 'ready') {
      wrap.classList.remove('hidden');
      fill.style.width = '100%';
      txt.textContent = 'اكتمل التحميل — جاري فتح مثبّت الأندرويد التلقائي...';
      if (pctEl) pctEl.textContent = '100%';
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'تثبيت التحديث الآن';
        btn.onclick = () => {
          if (!(KTB.installPendingUpdate && KTB.installPendingUpdate()) && _latestUpdateCache && _latestUpdateCache.apkUrl) {
            KTB.downloadAndInstallUpdate(_latestUpdateCache.apkUrl, _latestUpdateCache.versionName);
          }
        };
      }
    } else if (st.status === 'error') {
      wrap.classList.remove('hidden');
      fill.style.width = '0%';
      txt.textContent = 'تعذر التحميل المباشر: ' + (st.error || 'تأكد من اتصال الإنترنت');
      if (pctEl) pctEl.textContent = '!';
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'إعادة محاولة التحديث';
      }
    } else {
      wrap.classList.add('hidden');
    }
  }

  function openUpdateModal(info) {
    const modal = $('updateModal');
    const body = $('updateBody');
    const topTitle = $('updateTopTitle');
    if (!modal || !body) return;
    const localInfo = KTB.getAppVersionInfo ? KTB.getAppVersionInfo() : { versionName: '4.5', versionCode: 16, packageName: 'com.kotob.pro' };
    const hasUpdate = !!(info && info.hasUpdate);
    if (topTitle) topTitle.textContent = hasUpdate ? 'يتوفر تحديث جديد لمداد' : 'تحديثات تطبيق مداد';
    const notes = (info && Array.isArray(info.changelog) && info.changelog.length)
      ? info.changelog
      : ['تحسينات في الأداء وسرعة الفهرس والقراءة الداخلية واستقرار التحميل.'];
    const verLabel = (info && info.versionName) ? info.versionName : localInfo.versionName;
    const relUrl = (info && info.releaseUrl) || 'https://github.com/drmvstafa/Midad-Releases/releases/latest';
    const apkUrl = (info && info.apkUrl) || 'https://github.com/drmvstafa/Midad-Releases/releases/latest/download/Midad.apk';

    body.innerHTML =
      '<div class="update-card">'
      + '<div class="update-hero-row">'
      + '<div class="update-hero-ic">' + SVG.sparkle + '</div>'
      + '<div style="min-width:0;flex:1">'
      + '<strong style="font-size:14.5px;display:block">'
      + (hasUpdate ? ('إصدار جديد متاح: v' + esc(verLabel)) : ('أنت على أحدث إصدار: v' + esc(localInfo.versionName)))
      + '</strong>'
      + '<div class="update-ver-badges">'
      + '<span class="d-badge">المثبت: v' + esc(localInfo.versionName) + ' (#' + esc(String(localInfo.versionCode || 7)) + ')</span>'
      + (hasUpdate ? ('<span class="d-badge" style="color:var(--accent-hi);border-color:var(--accent-border)">الجديد: v' + esc(verLabel) + '</span>') : '')
      + (info && info.releasedAt ? ('<span class="d-badge">' + esc(info.releasedAt) + '</span>') : '')
      + '</div></div></div>'
      + '<div style="font-size:12.5px;font-weight:800;color:var(--muted)">أبرز التحديثات في هذا الإصدار:</div>'
      + '<ul class="update-changelog">' + notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>'
      + '<div id="updateProgWrap" class="update-prog-box hidden">'
      + '<div class="update-prog-meta"><span id="updateProgTxt">جاري تجهيز التحديث...</span><span id="updateProgPct">0%</span></div>'
      + '<div class="pbar"><span id="updateProgFill" style="width:0%"></span></div>'
      + '</div>'
      + '<div class="update-actions">'
      + '<button type="button" id="btnUpdateInstallNow" class="btn emerald sm">'
      + (hasUpdate
        ? (isAndroid ? 'تحديث وتثبيت تلقائياً الآن' : 'تحميل أحدث نسخة APK')
        : (isAndroid ? 'إعادة تثبيت / تحديث APK' : 'فحص مرة أخرى'))
      + '</button>'
      + '<button type="button" id="btnUpdateOpenRelease" class="btn glass sm">صفحة الإصدارات</button>'
      + '<button type="button" id="btnUpdateLater" class="btn glass sm">إغلاق</button>'
      + '</div></div>';

    openModalSmooth(modal);
    renderUpdateProgressUi();

    if ($('btnUpdateInstallNow')) {
      $('btnUpdateInstallNow').onclick = () => {
        if (!hasUpdate && !isAndroid) {
          checkAppUpdate({ silent: false });
          return;
        }
        if (isAndroid && KTB.downloadAndInstallUpdate) {
          _updateProgressState = { status: 'downloading', percent: 0, downloadedBytes: 0, totalBytes: 0, error: '' };
          renderUpdateProgressUi();
          KTB.downloadAndInstallUpdate(apkUrl, verLabel);
        } else {
          KTB.openUrl(apkUrl || relUrl);
        }
      };
    }
    if ($('btnUpdateOpenRelease')) {
      $('btnUpdateOpenRelease').onclick = () => KTB.openUrl(relUrl);
    }
    if ($('btnUpdateLater')) {
      $('btnUpdateLater').onclick = closeUpdateModal;
    }
  }

  async function fetchJsonRemote(url) {
    if (KTB.http) {
      const r = await KTB.http(url, { timeoutMs: 7000, tag: 'update' });
      if (r && r.code >= 200 && r.code < 300 && r.body) {
        try { return JSON.parse(r.body); } catch (_) { }
      }
    }
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res && res.ok) return await res.json();
    } catch (_) { }
    return null;
  }

  async function fetchLatestUpdateInfo() {
    const localInfo = KTB.getAppVersionInfo ? KTB.getAppVersionInfo() : { versionCode: 16, versionName: '4.5', packageName: 'com.kotob.pro' };
    const localCode = Number(localInfo.versionCode || 16);
    const localName = String(localInfo.versionName || '4.5');

    let [ghRel, rawVer, localVer] = await Promise.all([
      fetchJsonRemote('https://api.github.com/repos/drmvstafa/Midad-Releases/releases/latest?t=' + Date.now()),
      fetchJsonRemote('https://raw.githubusercontent.com/drmvstafa/Midad-Releases/main/version.json?t=' + Date.now()),
      fetchJsonRemote('./version.json?t=' + Date.now()),
    ]);
    if (!ghRel && !rawVer) {
      const [fbRel, fbVer] = await Promise.all([
        fetchJsonRemote('https://api.github.com/repos/drmvstafa/Midad/releases/latest?t=' + Date.now()),
        fetchJsonRemote('https://raw.githubusercontent.com/drmvstafa/Midad/main/version.json?t=' + Date.now()),
      ]);
      ghRel = fbRel;
      rawVer = fbVer;
    }

    let remote = null;
    if (ghRel && (ghRel.tag_name || ghRel.name)) {
      const rawTag = String(ghRel.tag_name || ghRel.name || '');
      const tagMatch = rawTag.match(/(\d+(?:\.\d+)+)/);
      const tagVer = tagMatch ? tagMatch[1] : rawTag.replace(/^v/i, '').trim();
      const assets = Array.isArray(ghRel.assets) ? ghRel.assets : [];
      const apkAsset = assets.find(a => /\.apk$/i.test(String(a && a.name || '')));
      const lines = String(ghRel.body || '')
        .split(/\r?\n/)
        .map(l => l.replace(/^[-*•\s]+/, '').trim())
        .filter(l => l.length >= 4)
        .slice(0, 6);
      remote = {
        versionCode: Number((rawVer && rawVer.versionCode) || 0),
        versionName: tagVer || (rawVer && rawVer.versionName) || localName,
        releasedAt: (ghRel.published_at || '').slice(0, 10) || (rawVer && rawVer.releasedAt) || '',
        apkUrl: (apkAsset && apkAsset.browser_download_url)
          || (rawVer && rawVer.apkUrl)
          || 'https://github.com/drmvstafa/Midad-Releases/releases/latest/download/Midad.apk',
        releaseUrl: ghRel.html_url || 'https://github.com/drmvstafa/Midad-Releases/releases/latest',
        changelog: lines.length ? lines : ((rawVer && rawVer.changelog) || (localVer && localVer.changelog) || []),
      };
    } else if (rawVer && (rawVer.versionName || rawVer.versionCode)) {
      remote = Object.assign({
        apkUrl: 'https://github.com/drmvstafa/Midad-Releases/releases/latest/download/Midad.apk',
        releaseUrl: 'https://github.com/drmvstafa/Midad-Releases/releases/latest',
      }, rawVer);
    } else if (localVer) {
      remote = Object.assign({
        apkUrl: 'https://github.com/drmvstafa/Midad-Releases/releases/latest/download/Midad.apk',
        releaseUrl: 'https://github.com/drmvstafa/Midad-Releases/releases/latest',
      }, localVer);
    }

    if (!remote) return { ok: false, hasUpdate: false, versionName: localName, versionCode: localCode, changelog: (localVer && localVer.changelog) || [] };
    const codeNewer = Number(remote.versionCode || 0) > localCode;
    const semNewer = compareSemver(remote.versionName, localName) > 0;
    return Object.assign({ ok: true, hasUpdate: codeNewer || semNewer }, remote);
  }

  async function checkAppUpdate(opts) {
    const o = opts || {};
    const silent = o.silent !== false;
    const localInfo = KTB.getAppVersionInfo ? KTB.getAppVersionInfo() : { versionCode: 16, versionName: '4.5', packageName: 'com.kotob.pro' };
    if (localInfo.packageName === 'com.kotob.pro.beta' || String(localInfo.versionName || '').indexOf('beta') !== -1) {
      const statusTxt = $('setUpdateStatusTxt');
      if (statusTxt) statusTxt.textContent = 'النسخة التجريبية v' + (localInfo.versionName || '4.5');
      if (!silent) KTB.toast('أنت تستخدم النسخة التجريبية v' + (localInfo.versionName || '4.5') + ' لتجربة التصميم الجديد');
      return { ok: true, hasUpdate: false, isBeta: true, versionName: localInfo.versionName || '4.5' };
    }
    if (_updateCheckInFlight) return _latestUpdateCache;
    _updateCheckInFlight = true;
    if (!silent) KTB.toast('جاري التحقق من التحديثات...');
    try {
      const info = await fetchLatestUpdateInfo();
      _latestUpdateCache = info;
      if ($('btnSettings')) $('btnSettings').classList.toggle('has-update', !!(info && info.hasUpdate));
      const statusTxt = $('setUpdateStatusTxt');
      if (statusTxt) {
        statusTxt.textContent = info.hasUpdate
          ? ('يتوفر إصدار جديد v' + info.versionName)
          : ('أنت على أحدث إصدار v' + (KTB.getAppVersionInfo ? KTB.getAppVersionInfo().versionName : '4.5'));
      }
      if (info && info.hasUpdate) {
        const skippedVer = localStorage.getItem('wq_update_prompted_ver') || '';
        if (!silent || skippedVer !== String(info.versionName)) {
          localStorage.setItem('wq_update_prompted_ver', String(info.versionName || ''));
          openUpdateModal(info);
          if (state.autoUpdateMode === 'auto_download' && KTB.isAndroid && KTB.isAndroid() && KTB.downloadAndInstallUpdate) {
            _updateProgressState = { status: 'downloading', percent: 0, downloadedBytes: 0, totalBytes: 0, error: '' };
            renderUpdateProgressUi();
            KTB.downloadAndInstallUpdate(info.apkUrl, info.versionName);
          }
        }
      } else if (!silent) {
        openUpdateModal(info);
      }
      return info;
    } finally {
      _updateCheckInFlight = false;
    }
  }

  let _lastFeedbackSentAt = 0;

  function closeFeedbackModal() {
    closeModalSmooth('feedbackModal');
  }

  function openFeedbackModal(preset) {
    const modal = $('feedbackModal');
    const body = $('feedbackBody');
    if (!modal || !body) return;
    const p = preset || {};
    const cats = [
      { id: 'suggestion', label: '💡 اقتراح', ph: 'اكتب فكرتك أو الميزة التي تتمنى إضافتها في مداد...' },
      { id: 'bug', label: '🐛 مشكلة', ph: 'صف المشكلة التي واجهتك ومتى ظهرت لنصلحها فوراً...' },
      { id: 'comment', label: '💬 تعليق', ph: 'شاركنا رأيك الصريح في تجربة القراءة والتصفح...' },
      { id: 'book_request', label: '📚 طلب كتاب', ph: 'اكتب اسم الكتاب والمؤلف وسنعمل على توفيره...' },
    ];
    const rateLabels = {
      0: 'اختر تقييمك بالنجوم (اختياري)',
      1: 'سيئ جداً — نعتذر ونعدك بالتحسين',
      2: 'يحتاج تحسين — أخبرنا ما أزعجك',
      3: 'جيد — كيف نجعله أفضل؟',
      4: 'رائع جداً — سعيدون برأيك',
      5: 'ممتاز! ❤️ شكراً لدعمك الكبير',
    };
    const authSt = SOCIAL && SOCIAL.getAuthState ? SOCIAL.getAuthState() : null;
    const initName = (authSt && (authSt.signedIn || authSt.customDisplayName) && authSt.displayName && authSt.displayName !== 'قارئ مداد')
      ? String(authSt.displayName)
      : '';
    let curRating = Math.max(0, Math.min(5, Number(p.rating || 0)));
    let curCat = cats.some(c => c.id === p.category) ? p.category : 'suggestion';
    let sending = false;

    const starSvg = '<svg viewBox="0 0 24 24"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.51L12 17.3l-5.84 3.08 1.11-6.51-4.72-4.6 6.53-.95L12 2.4z"/></svg>';
    const activeCatObj = cats.find(c => c.id === curCat) || cats[0];

    body.innerHTML =
      '<div class="fb-card">'
      + '<div class="fb-stars-box">'
      + '<div class="fb-stars-title">ما تقييمك لتطبيق مداد؟</div>'
      + '<div class="fb-stars-row" id="fbStarsRow">'
      + [1, 2, 3, 4, 5].map(n =>
        '<button type="button" class="fb-star-btn' + (n <= curRating ? ' on' : '') + '" data-fbstar="' + n + '" aria-label="تقييم ' + n + ' نجوم">' + starSvg + '</button>'
      ).join('')
      + '</div>'
      + '<div class="fb-star-lbl' + (curRating > 0 ? ' on' : '') + '" id="fbStarLbl">' + esc(rateLabels[curRating]) + '</div>'
      + '</div>'
      + '<div>'
      + '<span class="fb-field-lbl">نوع الرسالة</span>'
      + '<div class="fb-cats-row" id="fbCatsRow">'
      + cats.map(c =>
        '<button type="button" class="fb-cat-chip' + (c.id === curCat ? ' on' : '') + '" data-fbcat="' + c.id + '">' + esc(c.label) + '</button>'
      ).join('')
      + '</div></div>'
      + '<div>'
      + '<label class="fb-field-lbl" for="fbMsgInput">رسالتك للمطور</label>'
      + '<textarea id="fbMsgInput" class="fb-textarea" maxlength="2000" placeholder="' + esc(activeCatObj.ph) + '"></textarea>'
      + '<div class="fb-char-meta"><span>تُرسل تلقائياً بدون مغادرة التطبيق</span><span id="fbCharCount">0 / 2000</span></div>'
      + '</div>'
      + '<div class="fb-opt-grid">'
      + '<div><label class="fb-field-lbl" for="fbNameInput">الاسم (اختياري)</label><input id="fbNameInput" type="text" class="fb-input" maxlength="80" placeholder="اسمك أو لقبك" value="' + esc(initName) + '"></div>'
      + '<div><label class="fb-field-lbl" for="fbContactInput">وسيلة تواصل للرد (اختياري)</label><input id="fbContactInput" type="text" class="fb-input" maxlength="120" placeholder="تليجرام، واتساب أو بريد"></div>'
      + '</div>'
      + '<div class="fb-privacy-note">🔒 رسالتك وتقييمك يصلان مباشرةً وخاصاً للمطور فقط ولا يُنشران لأي مستخدم آخر.</div>'
      + '<div id="fbErrBox" class="fb-err-box hidden"></div>'
      + '<div class="update-actions">'
      + '<button type="button" id="fbSubmitBtn" class="btn emerald sm">إرسال للمطور الآن</button>'
      + '<button type="button" id="fbCancelBtn" class="btn glass sm">إغلاق</button>'
      + '</div></div>';

    openModalSmooth(modal);

    const refreshStars = () => {
      body.querySelectorAll('[data-fbstar]').forEach(btn => {
        const n = Number(btn.dataset.fbstar || 0);
        btn.classList.toggle('on', n <= curRating);
      });
      const lbl = $('fbStarLbl');
      if (lbl) {
        lbl.textContent = rateLabels[curRating] || rateLabels[0];
        lbl.classList.toggle('on', curRating > 0);
      }
    };

    body.querySelectorAll('[data-fbstar]').forEach(btn => {
      btn.onclick = () => {
        if (sending) return;
        const picked = Number(btn.dataset.fbstar || 0);
        curRating = (curRating === picked) ? 0 : picked;
        if (KTB.haptic) KTB.haptic('light');
        refreshStars();
        if ($('fbErrBox')) $('fbErrBox').classList.add('hidden');
      };
    });

    body.querySelectorAll('[data-fbcat]').forEach(btn => {
      btn.onclick = () => {
        if (sending) return;
        curCat = btn.dataset.fbcat || 'suggestion';
        body.querySelectorAll('[data-fbcat]').forEach(x => x.classList.toggle('on', x === btn));
        const found = cats.find(c => c.id === curCat);
        if ($('fbMsgInput') && found) $('fbMsgInput').placeholder = found.ph;
        if (KTB.haptic) KTB.haptic('light');
      };
    });

    if ($('fbMsgInput')) {
      $('fbMsgInput').oninput = () => {
        const len = $('fbMsgInput').value.length;
        if ($('fbCharCount')) $('fbCharCount').textContent = len + ' / 2000';
        if ($('fbErrBox')) $('fbErrBox').classList.add('hidden');
      };
    }

    if ($('fbCancelBtn')) $('fbCancelBtn').onclick = closeFeedbackModal;

    if ($('fbSubmitBtn')) {
      $('fbSubmitBtn').onclick = async () => {
        if (sending) return;
        const errEl = $('fbErrBox');
        const showErr = (msg) => {
          if (errEl) {
            errEl.textContent = msg;
            errEl.classList.remove('hidden');
          } else {
            KTB.toast(msg);
          }
        };
        const msg = ($('fbMsgInput') ? $('fbMsgInput').value : '').trim();
        const senderName = ($('fbNameInput') ? $('fbNameInput').value : '').trim();
        const contact = ($('fbContactInput') ? $('fbContactInput').value : '').trim();

        if (curRating <= 0 && !msg) {
          showErr('اختر تقييماً بالنجوم أو اكتب اقتراحك أو ملاحظتك أولاً.');
          return;
        }
        const now = Date.now();
        if (_lastFeedbackSentAt && now - _lastFeedbackSentAt < 15000) {
          const waitSec = Math.ceil((15000 - (now - _lastFeedbackSentAt)) / 1000);
          showErr('تم إرسال رسالتك للتو، يمكنك إرسال رسالة أخرى بعد ' + waitSec + ' ثوانٍ.');
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        sending = true;
        const submitBtn = $('fbSubmitBtn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'جاري الإرسال للمطور...';
        }

        const res = await KTB.sendFeedback({
          rating: curRating,
          category: curCat,
          message: msg,
          senderName,
          contact,
          tab: String(state.tab || 'home'),
        });

        sending = false;
        if (res && res.ok) {
          _lastFeedbackSentAt = Date.now();
          if (curRating > 0) {
            try { localStorage.setItem('wq_app_user_rating', String(curRating)); } catch (_) { }
          }
          if (KTB.haptic) KTB.haptic('medium');
          body.innerHTML =
            '<div class="fb-success-box">'
            + '<div class="fb-success-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></div>'
            + '<strong>وصلت رسالتك للمطور بنجاح!</strong>'
            + '<p>' + (curRating > 0 ? ('شكراً لتقييمك (' + '★'.repeat(curRating) + ')! ') : '') + 'نقدّر وقتك وملاحظاتك وسنراجعها مباشرةً لتطوير مداد.</p>'
            + '<div class="update-actions" style="width:100%;margin-top:8px">'
            + '<button type="button" id="fbDoneCloseBtn" class="btn emerald sm">العودة للتطبيق</button>'
            + '<button type="button" id="fbSendAnotherBtn" class="btn glass sm">إرسال رسالة أخرى</button>'
            + '</div></div>';
          if ($('fbDoneCloseBtn')) $('fbDoneCloseBtn').onclick = closeFeedbackModal;
          if ($('fbSendAnotherBtn')) $('fbSendAnotherBtn').onclick = () => openFeedbackModal({ category: curCat });
        } else {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'إرسال للمطور الآن';
          }
          showErr((res && res.error) || 'تعذر الإرسال الآن، تأكد من اتصال الإنترنت وحاول مرة أخرى.');
        }
      };
    }
  }

    // ------------------------------------------------------------------ Google Cloud Auth & Friends Social Reading Club
  function reloadAppAfterRestore() {
    state.bookShelfMap = loadJson('wq_book_shelf_v1', {});
    state.liked = loadJson('wq_liked', []);
    state.bookmarks = loadJson('wq_bookmarks', []);
    state.readProgressMap = loadJson('wq_read_progress', {});
    _myLibDirty = true;
    renderHero();
    renderMyLibraryShelf();
    renderSaved();
    renderCompanionWidget();
    refreshRecommendationShelves({ recordImpressions: false });
  }

  const NOOR_AUTH_KEY = 'wq_noor_auth_v1';

  function getNoorAuthState() {
    const raw = loadJson(NOOR_AUTH_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return { connected: false, verified: false, linkedAt: 0, verifiedAt: 0, name: '' };
    }
    if (raw.connected && !raw.verified) {
      return Object.assign({}, raw, { connected: false, verified: false });
    }
    return raw;
  }

  function saveNoorAuthState(patch) {
    const cur = getNoorAuthState();
    const next = Object.assign({}, cur, patch || {});
    try { localStorage.setItem(NOOR_AUTH_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function isNoorAccountConnected() {
    const st = getNoorAuthState();
    const hasCookies = (KTB && typeof KTB.hasNoorCookies === 'function') ? KTB.hasNoorCookies() : false;
    return !!(st.connected && st.verified && hasCookies);
  }

  function formatNoorVerifiedAgo(ts) {
    const t = Number(ts || 0);
    if (!t) return '';
    const diff = Math.max(0, Date.now() - t);
    if (diff < 60000) return 'الآن';
    if (diff < 3600000) return 'منذ ' + Math.round(diff / 60000) + ' د';
    if (diff < 86400000) return 'منذ ' + Math.round(diff / 3600000) + ' س';
    try { return new Date(t).toLocaleDateString('ar-EG'); } catch (_) { return ''; }
  }

  function refreshNoorUiEverywhere() {
    syncAuthModalNoorUi();
    if ($('settingsModal') && !$('settingsModal').classList.contains('hidden')) {
      openSettings();
    }
    if ($('bookModal') && !$('bookModal').classList.contains('hidden') && state.currentModalBook && Array.isArray(state.currentModalLinks)) {
      state._linksRenderSig = '';
      renderResolvedLinksBox(state.currentModalBook, state.currentModalLinks, false, 'noor_auth');
    }
  }

  function syncAuthModalNoorUi() {
    const box = $('authNoorBox');
    if (!box) return;
    box.classList.toggle('hidden', !isAndroid);
    if (!isAndroid) return;
    const st = getNoorAuthState();
    const connected = isNoorAccountConnected();
    const badge = $('authNoorStatusBadge');
    const btn = $('btnAuthNoorGoogle');
    const txt = $('btnAuthNoorGoogleTxt');
    if (badge) {
      badge.textContent = connected
        ? ('متصل ومُتحقّق ✓' + (st.name ? (' • ' + st.name) : ''))
        : 'غير متصل • تسجيل دخول لحسابك';
      badge.classList.toggle('connected', connected);
    }
    if (btn) btn.classList.toggle('connected', connected);
    if (txt) {
      txt.textContent = connected
        ? 'حساب مكتبة نور يعمل ✓ (فتح / تبديل الحساب)'
        : 'تسجيل الدخول لمكتبة نور (بالبريد أو Google) ⚡';
    }
  }

  async function connectNoorAccountWithGoogle(opts) {
    const o = opts || {};
    if (!isAndroid || !KTB || typeof KTB.solveWeb !== 'function') {
      KTB.toast('ميزة تسجيل الدخول لمكتبة نور متاحة داخل تطبيق مداد على أندرويد');
      return false;
    }
    const modalBtn = $('btnAuthNoorGoogle');
    const setBtn = $('setBtnNoorConnect');
    if (modalBtn) modalBtn.disabled = true;
    if (setBtn) setBtn.disabled = true;
    KTB.toast('جاري فتح صفحة تسجيل الدخول في مكتبة نور...');
    try {
      const res = await KTB.solveWeb('https://www.noor-book.com/user/login', 'noor_login', '');
      if (res && res.ok && res.loggedIn) {
        const userName = String(res.userName || '').trim();
        saveNoorAuthState({
          connected: true,
          verified: true,
          linkedAt: Date.now(),
          verifiedAt: Date.now(),
          name: userName,
        });
        refreshNoorUiEverywhere();
        KTB.toast('✓ تم تسجيل الدخول لمكتبة نور بنجاح' + (userName ? (' (' + userName + ')') : '') + ' — الجلسة محفوظة على جهازك ⚡');
        if (o.fromModal) {
          const authSt = SOCIAL ? SOCIAL.getAuthState() : { signedIn: false };
          if (authSt.signedIn) {
            skipWelcomeAuth();
          }
        }
        return true;
      }
      if (res && res.error === 'cancelled') {
        KTB.toast('تم إغلاق نافذة تسجيل دخول مكتبة نور');
      } else if (res && res.error === 'NOOR_LOGIN_TIMEOUT') {
        KTB.toast('انتهت مهلة تسجيل الدخول في مكتبة نور — حاول مرة أخرى');
      } else {
        KTB.toast('لم يكتمل تسجيل الدخول لمكتبة نور — افتح النافذة وأكمل الدخول بالبريد أو Google');
      }
      refreshNoorUiEverywhere();
      return false;
    } catch (_) {
      KTB.toast('تعذر فتح صفحة مكتبة نور حالياً');
      return false;
    } finally {
      if (modalBtn) modalBtn.disabled = false;
      if (setBtn) setBtn.disabled = false;
    }
  }

  async function verifyNoorAccountLive(opts) {
    const o = opts || {};
    if (!isAndroid || !KTB || typeof KTB.solveWeb !== 'function') return false;
    const vBtn = $('setBtnNoorVerify');
    const origTxt = vBtn ? vBtn.textContent : '';
    if (vBtn) {
      vBtn.disabled = true;
      vBtn.textContent = 'جاري الفحص...';
    }
    try {
      const res = await KTB.solveWeb('https://www.noor-book.com/my_lib', 'noor_check', '');
      if (res && res.ok && res.loggedIn === true) {
        const cur = getNoorAuthState();
        const userName = String(res.userName || cur.name || '').trim();
        saveNoorAuthState({
          connected: true,
          verified: true,
          linkedAt: cur.linkedAt || Date.now(),
          verifiedAt: Date.now(),
          name: userName,
        });
        refreshNoorUiEverywhere();
        if (!o.silent) {
          KTB.toast('✓ حساب مكتبة نور يعمل ومتصل فعلياً الآن' + (userName ? (' (' + userName + ')') : ''));
        }
        return true;
      }
      if (res && res.ok && res.loggedIn === false) {
        saveNoorAuthState({
          connected: false,
          verified: false,
          verifiedAt: Date.now(),
          name: '',
        });
        refreshNoorUiEverywhere();
        if (!o.silent) {
          KTB.toast('⚠️ جلسة مكتبة نور غير مسجّلة أو منتهية — اضغط «تسجيل الدخول لمكتبة نور»');
        }
        return false;
      }
      if (!o.silent) {
        KTB.toast('تعذر الفحص الصامت بسبب حماية Cloudflare — اضغط «فتح / تسجيل الدخول» للتأكد مباشرة');
      }
      return false;
    } catch (_) {
      if (!o.silent) KTB.toast('تعذر فحص حالة مكتبة نور حالياً');
      return false;
    } finally {
      if (vBtn && vBtn.isConnected) {
        vBtn.disabled = false;
        vBtn.textContent = origTxt;
      }
    }
  }

  function disconnectNoorAccount() {
    if (KTB && typeof KTB.clearNoorSession === 'function') KTB.clearNoorSession();
    try { localStorage.removeItem(NOOR_AUTH_KEY); } catch (_) {}
    refreshNoorUiEverywhere();
    KTB.toast('تم تسجيل الخروج من حساب مكتبة نور');
  }

  function openAuthModal() {
    const titleEl = $('authModalTitle');
    const descEl = $('authModalDesc');
    const gBtn = $('btnAuthGoogle');
    const skipBtn = $('btnAuthSkip');
    if (titleEl) titleEl.textContent = 'احتفظ بمكتبتك ورفوفك في أمان';
    if (descEl) descEl.textContent = 'سجّل الدخول بحساب Google لمزامنة الكتب التي قرأتها وتقدمك وسلسلتك بين أجهزتك ومنافسة أصدقائك — أو تخطّ هذه الخطوة وابدأ القراءة فوراً.';
    if (gBtn) gBtn.classList.remove('hidden');
    if (skipBtn) skipBtn.textContent = 'تخطي والاستخدام فوراً';
    const langSeg = $('authLangSeg');
    if (langSeg) {
      const curL = (state.prefLang === 'ar' || state.prefLang === 'en') ? state.prefLang : 'both';
      langSeg.querySelectorAll('[data-authlang]').forEach(btn => {
        btn.classList.toggle('on', (btn.dataset.authlang || 'both') === curL);
        btn.onclick = () => {
          const nextL = btn.dataset.authlang || 'both';
          langSeg.querySelectorAll('[data-authlang]').forEach(x => x.classList.toggle('on', x === btn));
          applyLangPreference(nextL);
        };
      });
    }
    openModalSmooth('authModal');
  }

  function skipWelcomeAuth() {
    if (SOCIAL) SOCIAL.markAuthSkipped();
    closeModalSmooth('authModal');
    if (_pendingColdStart) {
      _pendingColdStart = false;
      openColdStartWizard();
    }
  }

  async function triggerGoogleSignInFlow() {
    if (!SOCIAL) return;
    const res = await SOCIAL.signInWithGoogle();
    if (res && res.needsSetup) {
      const m = $('authModal');
      if (m) m.classList.add('hidden');
      openSocialClub('account');
      KTB.toast('أدخل رابط مشروع Supabase ومفتاح Anon Key أولاً لربط دخول Google');
    }
  }

  async function processIncomingOAuthUrl(rawUrl) {
    if (!SOCIAL || !rawUrl) return;
    try { window.__midadPendingAuthUrl = ''; } catch (_) {}
    try {
      const res = await SOCIAL.handleOAuthCallbackUrl(rawUrl);
      if (!res || !res.ok) return;
      const m = $('authModal');
      if (m) m.classList.add('hidden');
      if (SOCIAL.ensureMyProfileSynced) {
        await SOCIAL.ensureMyProfileSynced(buildCloudSyncExtra()).catch(() => {});
      }
      const localCount = Object.keys(state.bookShelfMap || {}).length + (state.liked || []).length;
      if (localCount === 0) {
        const rest = await SOCIAL.restoreFromCloud().catch(() => null);
        if (rest && rest.ok) {
          reloadAppAfterRestore();
          if (SOCIAL.syncProfileAndShelves) {
            SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
          }
          KTB.toast('مرحباً ' + ((res.user && res.user.name) || '') + ' — تمت استعادة مكتبتك بالكامل!');
          if ($('socialModal') && !$('socialModal').classList.contains('hidden')) openSocialClub(_activeSocialTab || 'today');
          return;
        }
      }
      await SOCIAL.backupToCloud(buildCloudSyncExtra()).catch(() => {});
      KTB.toast('تم تسجيل الدخول بحساب Google ومزامنة مكتبتك بنجاح');
      if ($('socialModal') && !$('socialModal').classList.contains('hidden')) openSocialClub(_activeSocialTab || 'today');
    } catch (e) {
      KTB.toast('تعذر إتمام تسجيل الدخول: ' + ((e && e.message) || 'خطأ'));
    }
  }

  function getMySocialLiveStats() {
    const ev = HABIT ? HABIT.evaluateState() : { pagesToday: 0, dailyGoalPages: 15, streak: 0, lastBookTitle: '' };
    const auth = SOCIAL ? SOCIAL.getAuthState() : { displayName: 'أنت', friendCode: '000000' };
    const habRaw = loadJson('wq_reading_habit_v1', null) || loadJson('wq_reading_habit_v2', {}) || {};
    const weekPages = SOCIAL ? SOCIAL.computeWeekPagesFromHabit(habRaw) : ev.pagesToday;
    const heroCtx = getContinueReadingContext(getHomeFeedAllocations(false));
    return {
      name: auth.displayName,
      friendCode: auth.friendCode,
      todayPages: Number(ev.pagesToday || 0),
      dailyGoal: Number(ev.dailyGoalPages || 15),
      weekPages,
      streak: Number(ev.streak || 0),
      currentBookTitle: (heroCtx && heroCtx.currentBook && heroCtx.currentBook.title) || ev.lastBookTitle || '',
      currentBookPct: (heroCtx && heroCtx.pct) || 0,
    };
  }

  function updateTopClubBadge(unreadCount) {
    const b = $('topClubBadge');
    if (!b) return;
    const n = Math.max(0, Number(unreadCount || 0));
    b.textContent = n > 9 ? '9+' : String(n);
    b.classList.toggle('hidden', n <= 0);
  }

  function getUnreadLibraryReminders(excludeBook, limit) {
    const maxOut = limit || 2;
    const exNt = excludeBook && excludeBook.title && typeof normBookText === 'function'
      ? normBookText(excludeBook.title) : '';
    const candidates = [];
    const seen = new Set();
    const pushCand = (bk, label, pct, uri, fileName) => {
      if (!bk || !bk.title) return;
      const nt = typeof normBookText === 'function' ? normBookText(bk.title) : String(bk.title).toLowerCase().trim();
      if (!nt || (exNt && nt === exNt) || seen.has(nt)) return;
      seen.add(nt);
      candidates.push({ book: registerBook(bk), label: label || '', pct: Number(pct || 0), uri: uri || bk.localUri || '', fileName: fileName || bk.fileName || '' });
    };

    try {
      const groups = typeof buildLibraryGroups === 'function' ? buildLibraryGroups() : [];
      for (const g of groups) {
        if (!g || !g.title || g.pct >= 90) continue;
        const ver = (g.versions && g.versions[0]) || {};
        pushCand(
          { id: g.key, title: g.title, author: g.author || '', cat: g.cat || 'selfdev', cover: g.cover || '', pages: g.pages || 220, localUri: ver.uri || '', fileName: ver.fileName || '' },
          g.pct > 0 ? ('متوقف عند ' + g.pct + '%') : 'محفوظ على جهازك • لم يبدأ بعد',
          g.pct,
          ver.uri || '',
          ver.fileName || ''
        );
      }
    } catch (_) {}

    for (const [bid, sh] of Object.entries(state.bookShelfMap || {})) {
      if (sh !== 'reading' && sh !== 'want') continue;
      const bk = BOOK_MAP.get(bid) || (state.shelfBooksMeta && state.shelfBooksMeta[bid]);
      if (bk) pushCand(bk, sh === 'want' ? 'في قائمة أرغب في قراءته' : 'قيد القراءة في مكتبتك', 0);
    }
    return candidates.slice(0, maxOut);
  }

  function closePostReadModal() {
    closeModalSmooth('postReadModal');
  }

  async function openPostReadCelebration(opts) {
    const o = opts || {};
    const modal = $('postReadModal');
    const body = $('postReadBody');
    if (!modal || !body) return;
    const ev = o.ev || (HABIT ? HABIT.evaluateState() : { pagesToday: 15, dailyGoalPages: 15, streak: 1, mood: 'completed' });
    const finBook = o.finishedBook || null;
    const curBook = finBook || o.currentBook || null;
    const topTitleEl = $('postReadTopTitle');
    if (topTitleEl) {
      topTitleEl.textContent = finBook ? 'مبارك إتمام الكتاب 🎉' : 'أنجزت ورد القراءة اليوم 🔥';
    }
    openModalSmooth(modal);
    body.innerHTML = '<div class="m-skel m-skel-hero"></div><div class="m-skel m-skel-row"></div>';

    let bundle = { friends: [] };
    if (SOCIAL && SOCIAL.loadFriendsBundle) {
      try { bundle = await SOCIAL.loadFriendsBundle(); } catch (_) {}
    }
    const friends = Array.isArray(bundle && bundle.friends) ? bundle.friends : [];
    const me = getMySocialLiveStats();

    const bothDoneFriends = [];
    const needPushFriends = [];
    for (const f of friends) {
      const duo = (SOCIAL && SOCIAL.evaluateDuoStreak) ? SOCIAL.evaluateDuoStreak(me, f) : {
        duoStreak: 1,
        bothDoneToday: Number(f.todayPages || 0) >= Math.max(1, Number(f.dailyGoal || 15)),
      };
      if (duo.bothDoneToday) bothDoneFriends.push({ friend: f, duo });
      else needPushFriends.push({ friend: f, duo });
    }

    const mascotHtml = HABIT && HABIT.getMascotSvg ? HABIT.getMascotSvg('completed') : '';
    const heroHeadline = finBook
      ? ('مبارك إتمام كتاب «' + esc(String(finBook.title).split('—')[0].trim()) + '»!')
      : ('أحسنت! أنجزت ورد القراءة اليوم (' + ev.pagesToday + ' / ' + ev.dailyGoalPages + ' ص)');
    const heroSub = finBook
      ? ('سلسلة قراءتك الآن ' + ev.streak + ' يوم متواصل — إليك تشجيع الأصدقاء وخطوتك التالية.')
      : ('حافظت على سلسلة ' + ev.streak + ' يوم 🔥 — شارك التقدّم مع أصدقائك ليكملوا وردهم اليومي.');

    let duoHtml = '';
    if (bothDoneFriends.length) {
      duoHtml += '<div class="post-read-section">'
        + '<div class="post-read-sec-head"><strong>🔥 إنجاز مشترك بينكما اليوم</strong><span class="duo-streak-pill">' + bothDoneFriends.length + ' أصدقاء أنجزوا</span></div>'
        + bothDoneFriends.map((item, idx) => {
          const sent = SOCIAL && SOCIAL.hasSentInteractionToday(item.friend.id, 'celebrate');
          return '<div class="post-read-friend-row duo-streak-banner">'
            + '<div><div class="friend-name">' + esc(item.friend.name) + ' <span class="duo-streak-pill">🤝🔥 ' + item.duo.duoStreak + ' يوم</span></div>'
            + '<div class="friend-sub">أنجزتما الورد معاً اليوم (' + item.friend.todayPages + '/' + item.friend.dailyGoal + ' ص)</div></div>'
            + '<button type="button" class="btn emerald sm" data-pr-cel="' + idx + '"' + (sent ? ' disabled' : '') + '>' + (sent ? 'تم الاحتفال ✓' : '🎉 احتفال مشترك') + '</button>'
            + '</div>';
        }).join('')
        + '</div>';
    }

    let pushHtml = '';
    if (needPushFriends.length) {
      pushHtml += '<div class="post-read-section">'
        + '<div class="post-read-sec-head"><strong>💪 شجّع أصدقاءك على إكمال وردهم اليوم</strong><small>يصلهم إشعار فوري باسمك</small></div>'
        + needPushFriends.slice(0, 4).map((item, idx) => {
          const sent = SOCIAL && SOCIAL.hasSentInteractionToday(item.friend.id, 'celebrate');
          return '<div class="post-read-friend-row">'
            + '<div><div class="friend-name">' + esc(item.friend.name) + '</div>'
            + '<div class="friend-sub">قرأ اليوم ' + item.friend.todayPages + ' / ' + item.friend.dailyGoal + ' ص'
            + (item.duo.duoStreak > 0 ? (' • بينكما سلسلة ' + item.duo.duoStreak + ' يوم') : '') + '</div></div>'
            + '<button type="button" class="btn glass sm" data-pr-cheer="' + idx + '"' + (sent ? ' disabled' : '') + '>' + (sent ? 'تم التشجيع ✓' : '💪 تشجيع للإكمال') + '</button>'
            + '</div>';
        }).join('')
        + '</div>';
    }

    const anchorForSim = finBook || curBook;
    const simList = anchorForSim ? getSimilarFromPool(anchorForSim).slice(0, 3) : [];
    const libRems = getUnreadLibraryReminders(finBook || curBook, 2);

    let nextBooksHtml = '';
    if (simList.length || finBook) {
      nextBooksHtml += '<div class="post-read-section">'
        + '<div class="post-read-sec-head"><strong>' + (finBook ? '✨ كتب مشابهة لتحميلها ومواصلة رحلتك' : '✨ ترشيحات مشابهة لقراءتك الحالية') + '</strong></div>'
        + (finBook && friends.length ? (
          '<div class="post-read-friend-row">'
          + '<div><div class="friend-name">هل أعجبك «' + esc(String(finBook.title).split('—')[0].trim()) + '»؟</div><div class="friend-sub">رشّحه لصديق لتحميله وقراءته أيضاً</div></div>'
          + '<button type="button" class="btn emerald sm" data-pr-sharefin="1">🎁 ترشيح لصديق</button>'
          + '<div class="post-read-rec-subrow hidden" id="prShareFinPickers">'
          + friends.slice(0, 5).map(f => {
            const rSent = SOCIAL && SOCIAL.hasSentInteractionToday(f.id, 'book_rec');
            return '<button type="button" class="chip" data-pr-sendfin-fid="' + esc(f.id) + '"' + (rSent ? ' disabled' : '') + '>' + esc(f.name) + (rSent ? ' ✓' : '') + '</button>';
          }).join('')
          + '</div></div>'
        ) : '')
        + simList.map((sb, sIdx) =>
          '<div class="post-read-book-row">'
          + '<div style="min-width:0;flex:1"><div class="friend-name">' + esc(sb.title) + '</div>'
          + '<div class="friend-sub">' + esc(sb.author || 'مؤلف مميز') + (sb._recReason ? (' • ' + esc(sb._recReason)) : '') + '</div></div>'
          + '<div class="friend-actions-row">'
          + '<button type="button" class="btn emerald sm" data-pr-open-sim="' + sIdx + '">📥 تحميل وقراءة</button>'
          + (friends.length ? '<button type="button" class="btn glass sm" data-pr-toggle-simrec="' + sIdx + '">🎁 ترشيح لصديق</button>' : '')
          + '</div>'
          + (friends.length ? (
            '<div class="post-read-rec-subrow hidden" id="prSimRecPick_' + sIdx + '">'
            + friends.slice(0, 5).map(f => {
              const rSent = SOCIAL && SOCIAL.hasSentInteractionToday(f.id, 'book_rec');
              return '<button type="button" class="chip" data-pr-sendsim-idx="' + sIdx + '" data-pr-sendsim-fid="' + esc(f.id) + '"' + (rSent ? ' disabled' : '') + '>' + esc(f.name) + (rSent ? ' ✓' : '') + '</button>';
            }).join('')
            + '</div>'
          ) : '')
          + '</div>'
        ).join('')
        + '</div>';
    }

    if (libRems.length) {
      nextBooksHtml += '<div class="post-read-section">'
        + '<div class="post-read-sec-head"><strong>📚 كتب في مكتبتك بانتظارك</strong><small>ابدأ أو استكمل قراءتها الآن</small></div>'
        + libRems.map((lr, lIdx) =>
          '<div class="post-read-book-row">'
          + '<div style="min-width:0;flex:1"><div class="friend-name">' + esc(lr.book.title) + '</div>'
          + '<div class="friend-sub">' + esc(lr.label) + '</div></div>'
          + '<button type="button" class="btn emerald sm" data-pr-open-lib="' + lIdx + '">📖 افتحه واقرأ</button>'
          + '</div>'
        ).join('')
        + '</div>';
    }

    body.innerHTML =
      '<div class="post-read-hero">'
      + (mascotHtml ? ('<div class="post-read-mascot">' + mascotHtml + '</div>') : '')
      + '<div class="post-read-hero-copy"><strong>' + heroHeadline + '</strong><p>' + esc(heroSub) + '</p></div>'
      + '</div>'
      + duoHtml
      + pushHtml
      + nextBooksHtml
      + '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px">'
      + '<button type="button" id="prOpenClubBtn" class="btn glass sm">فتح نادي الأصدقاء</button>'
      + '<button type="button" id="prDoneBtn" class="btn emerald sm">تم</button>'
      + '</div>';

    if ($('prDoneBtn')) $('prDoneBtn').onclick = closePostReadModal;
    if ($('prOpenClubBtn')) {
      $('prOpenClubBtn').onclick = () => {
        closePostReadModal();
        openSocialClub('today');
      };
    }

    body.querySelectorAll('[data-pr-cel]').forEach(btn => {
      btn.onclick = async () => {
        if (btn.disabled) return;
        const entry = bothDoneFriends[Number(btn.dataset.prCel)];
        if (!entry || !SOCIAL) return;
        btn.disabled = true;
        const r = await SOCIAL.sendInteraction(entry.friend, 'duo_celebrate');
        if (r && r.ok === false) {
          if (!r.alreadySent) btn.disabled = false;
          KTB.toast(r.error || 'تعذر إرسال الاحتفال');
          return;
        }
        btn.textContent = 'تم الاحتفال ✓';
        KTB.toast('تم إرسال احتفال الإنجاز المشترك إلى ' + entry.friend.name + ' 🎉');
      };
    });

    body.querySelectorAll('[data-pr-cheer]').forEach(btn => {
      btn.onclick = async () => {
        if (btn.disabled) return;
        const entry = needPushFriends[Number(btn.dataset.prCheer)];
        if (!entry || !SOCIAL) return;
        btn.disabled = true;
        const r = await SOCIAL.sendInteraction(entry.friend, 'wird_cheer');
        if (r && r.ok === false) {
          if (!r.alreadySent) btn.disabled = false;
          KTB.toast(r.error || 'تعذر إرسال التشجيع');
          return;
        }
        btn.textContent = 'تم التشجيع ✓';
        KTB.toast('تم إرسال تشجيع إكمال الورد إلى ' + entry.friend.name + ' 💪');
      };
    });

    const shareFinBtn = body.querySelector('[data-pr-sharefin]');
    if (shareFinBtn && $('prShareFinPickers')) {
      shareFinBtn.onclick = () => $('prShareFinPickers').classList.toggle('hidden');
    }
    body.querySelectorAll('[data-pr-sendfin-fid]').forEach(btn => {
      btn.onclick = async () => {
        if (btn.disabled) return;
        const f = friends.find(x => String(x.id) === String(btn.dataset.prSendfinFid));
        if (!f || !finBook || !SOCIAL) return;
        btn.disabled = true;
        const r = await SOCIAL.sendInteraction(f, 'book_rec', { title: finBook.title, author: finBook.author || '' });
        if (r && r.ok === false) {
          if (!r.alreadySent) btn.disabled = false;
          KTB.toast(r.error || 'تعذر الإرسال');
          return;
        }
        body.querySelectorAll('[data-pr-sendfin-fid="' + f.id + '"],[data-pr-sendsim-fid="' + f.id + '"]').forEach(c => {
          c.disabled = true;
          if (!c.textContent.includes('✓')) c.textContent = c.textContent + ' ✓';
        });
        KTB.toast('تم إرسال ترشيح «' + String(finBook.title).split('—')[0].trim() + '» إلى ' + f.name + ' 🎁');
        if ($('prShareFinPickers')) $('prShareFinPickers').classList.add('hidden');
      };
    });

    body.querySelectorAll('[data-pr-open-sim]').forEach(btn => {
      btn.onclick = () => {
        const sb = simList[Number(btn.dataset.prOpenSim)];
        if (!sb) return;
        closePostReadModal();
        openBookDetail(registerBook(sb));
      };
    });
    body.querySelectorAll('[data-pr-toggle-simrec]').forEach(btn => {
      btn.onclick = () => {
        const el = $('prSimRecPick_' + btn.dataset.prToggleSimrec);
        if (el) el.classList.toggle('hidden');
      };
    });
    body.querySelectorAll('[data-pr-sendsim-idx]').forEach(btn => {
      btn.onclick = async () => {
        if (btn.disabled) return;
        const sb = simList[Number(btn.dataset.prSendsimIdx)];
        const f = friends.find(x => String(x.id) === String(btn.dataset.prSendsimFid));
        if (!sb || !f || !SOCIAL) return;
        btn.disabled = true;
        const r = await SOCIAL.sendInteraction(f, 'book_rec', { title: sb.title, author: sb.author || '' });
        if (r && r.ok === false) {
          if (!r.alreadySent) btn.disabled = false;
          KTB.toast(r.error || 'تعذر الإرسال');
          return;
        }
        body.querySelectorAll('[data-pr-sendfin-fid="' + f.id + '"],[data-pr-sendsim-fid="' + f.id + '"]').forEach(c => {
          c.disabled = true;
          if (!c.textContent.includes('✓')) c.textContent = c.textContent + ' ✓';
        });
        KTB.toast('تم ترشيح «' + String(sb.title).split('—')[0].trim() + '» إلى ' + f.name + ' 🎁');
        const wrap = $('prSimRecPick_' + btn.dataset.prSendsimIdx);
        if (wrap) wrap.classList.add('hidden');
      };
    });

    body.querySelectorAll('[data-pr-open-lib]').forEach(btn => {
      btn.onclick = () => {
        const lr = libRems[Number(btn.dataset.prOpenLib)];
        if (!lr) return;
        closePostReadModal();
        if (lr.uri) openBookCopyInReader(lr.uri, lr.fileName, lr.book.title, lr.book);
        else openBookDetail(lr.book);
      };
    });
  }

  let _lastCheerCheckAt = 0;
  let _askedSocialNotifPerm = false;
  async function checkIncomingFriendNotifications(force) {
    if (!SOCIAL || !SOCIAL.pollIncomingCheers) return;
    const now = Date.now();
    if (!force && (now - _lastCheerCheckAt) < 6000) return;
    _lastCheerCheckAt = now;
    try {
      const auth = SOCIAL.getAuthState();
      if (!auth || !auth.signedIn) return;
      const res = await SOCIAL.pollIncomingCheers({ notifyNative: true });
      updateTopClubBadge((res && res.unreadCount) || 0);
      if (res && Array.isArray(res.newlyArrived) && res.newlyArrived.length) {
        const first = res.newlyArrived[0];
        if (!document.hidden) {
          KTB.toast((first.fromName || 'صديقك') + ': ' + (first.message || 'رسالة جديدة في نادي الأصدقاء'));
          if (!res.nativePosted && KTB.playNotificationChime) {
            try { KTB.playNotificationChime(); } catch (_) {}
          }
          if ($('socialModal') && !$('socialModal').classList.contains('hidden') && _activeSocialTab === 'today') {
            try {
              const freshBundle = await SOCIAL.loadFriendsBundle();
              renderSocialClubBody(freshBundle);
            } catch (_) {}
          }
        }
      }
    } catch (_) {}
  }

  function handleReaderExitFlow(detail) {
    try { window._midadReaderClosedHandled = true; } catch (_) {}
    syncTelemetryAndSignals();
    if (typeof renderHero === 'function') renderHero();
    if (typeof renderCompanionWidget === 'function') renderCompanionWidget();
    if (SOCIAL && SOCIAL.getAuthState && SOCIAL.getAuthState().signedIn && SOCIAL.getAuthState().autoSync !== false) {
      SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
    }

    const ev = HABIT ? HABIT.evaluateState() : null;
    if (!ev) return;
    const pre = state._preReadSnapshot || null;
    state._preReadSnapshot = null;

    const d = (detail && typeof detail === 'object') ? detail : {};
    const closedUri = String(d.uri || (pre && pre.uri) || '');
    const closedTitle = String(d.title || (pre && pre.title) || ev.lastBookTitle || '').trim();
    const heroCtx = getContinueReadingContext(getHomeFeedAllocations(false));
    let closedBook = (pre && pre.book) || (d.book) || (closedTitle ? findBookInPoolByTitleOrKey({ title: closedTitle, _k: closedUri }) : null) || (heroCtx && heroCtx.currentBook) || null;
    if (!closedBook && closedTitle) {
      closedBook = registerBook({ id: 'read_' + normKey(closedTitle), title: closedTitle, author: 'مكتبتك', pages: ev.lastBookTotal || 200 });
    }

    let pctNow = 0;
    if (closedUri && state.readerTelemetry && state.readerTelemetry[closedUri]) {
      const rp = Number(state.readerTelemetry[closedUri].maxPct != null ? state.readerTelemetry[closedUri].maxPct : state.readerTelemetry[closedUri].pct) || 0;
      pctNow = rp > 1 ? Math.round(rp) : Math.round(rp * 100);
    } else if (d.page && d.totalPages > 1) {
      pctNow = Math.round((Number(d.page) * 100) / Number(d.totalPages));
    } else if (ev.lastBookPage > 0 && ev.lastBookTotal > 1) {
      pctNow = Math.round((ev.lastBookPage * 100) / ev.lastBookTotal);
    }

    const finKey = closedBook && closedBook.title ? ('wq_fin_cel_' + normKey(closedBook.title)) : '';
    const justFinishedBook = Boolean(closedBook && pctNow >= 96 && finKey && !localStorage.getItem(finKey));
    if (justFinishedBook) {
      try { localStorage.setItem(finKey, '1'); } catch (_) {}
      if (typeof setBookShelfStatus === 'function') setBookShelfStatus(closedBook, 'read');
    }

    const wirdKey = 'wq_wird_cel_' + ev.today;
    const justFinishedWird = Boolean(ev.pagesToday >= ev.dailyGoalPages && !localStorage.getItem(wirdKey));
    if (justFinishedWird) {
      try { localStorage.setItem(wirdKey, '1'); } catch (_) {}
    }

    if (justFinishedWird || justFinishedBook) {
      setTimeout(() => {
        openPostReadCelebration({
          ev,
          finishedBook: justFinishedBook ? closedBook : null,
          currentBook: closedBook,
          justFinishedWird,
          justFinishedBook,
        });
      }, 240);
    }
  }

  let _activeSocialTab = 'today';
  let _activeFriendLib = null;
  let _activeFriendShelf = 'reading';
  let _activeFriendLibFilter = 'all';
  let _openRecFriendId = '';
  let _openMoodFriendId = '';
  let _openMsgFriendId = '';
  let _selectedRecBookIdx = new Set();

  function getMyAllUserBooks() {
    const out = [];
    const seen = new Set();
    const pushB = (b) => {
      if (!b || !b.title) return;
      const k = String(b.id || b.title).toLowerCase().trim();
      if (!k || seen.has(k)) return;
      seen.add(k);
      out.push(b);
    };
    (state.liked || []).forEach(pushB);
    (state.bookmarks || []).forEach(pushB);
    for (const [bid, sh] of Object.entries(state.bookShelfMap || {})) {
      const b = BOOK_MAP.get(bid) || (state.shelfBooksMeta && state.shelfBooksMeta[bid]);
      if (b) pushB(b);
    }
    return out;
  }

  function openFriendBookInMidad(fb) {
    if (!fb || !fb.title) return;
    if ($('socialModal')) $('socialModal').classList.add('hidden');
    const cleanQ = String(fb.title).trim();
    const match = [...BOOK_MAP.values(), ...((CATS && CATS.CURATED) || [])].find(b =>
      b && String(b.title || '').trim().toLowerCase() === cleanQ.toLowerCase()
    );
    if (match) {
      openBookDetail(match);
    } else {
      const stub = registerBook({
        id: fb.id || ('fr_' + normKey(cleanQ)),
        title: fb.title,
        author: fb.author || 'مؤلف عربي',
        pages: fb.pages || 280,
        cover: fb.cover || '',
        needsResolve: true,
        source: 'مكتبة صديق',
      });
      openBookDetail(stub);
    }
  }

  function addFriendBookToWantShelf(fb) {
    if (!fb || !fb.title) return;
    const stub = registerBook({
      id: fb.id || ('fr_' + normKey(fb.title)),
      title: fb.title,
      author: fb.author || 'مؤلف عربي',
      pages: fb.pages || 280,
      cover: fb.cover || '',
      needsResolve: true,
    });
    setBookShelfStatus(stub, 'want');
    KTB.toast('تمت إضافة «' + fb.title + '» إلى رف أرغب في قراءته');
  }

  async function openSocialClub(initialTab) {
    const modal = $('socialModal');
    const body = $('socialBody');
    if (!modal || !body || !SOCIAL) return;
    if (initialTab && initialTab !== 'library') {
      _activeSocialTab = initialTab;
      _activeFriendLib = null;
    }
    if (initialTab === 'library' && _activeFriendLib) {
      _activeSocialTab = 'library';
    }
    openModalSmooth(modal);
    body.innerHTML = '<div class="m-skel-hub" style="padding:8px 0">'
      + '<div class="m-skel m-skel-hero"></div>'
      + '<div class="m-skel m-skel-row"></div>'
      + '<div class="m-skel m-skel-row"></div>'
      + '<div class="m-skel m-skel-row"></div>'
      + '</div>';

    const st = SOCIAL.getAuthState ? SOCIAL.getAuthState() : {};
    if (st.signedIn && !_askedSocialNotifPerm && KTB.requestNotificationPermission) {
      _askedSocialNotifPerm = true;
      try { KTB.requestNotificationPermission(); } catch (_) {}
    }
    if (st.signedIn && SOCIAL.ensureMyProfileSynced) {
      await SOCIAL.ensureMyProfileSynced(buildCloudSyncExtra()).catch(() => {});
    }
    const bundle = await SOCIAL.loadFriendsBundle();
    if (st.signedIn && SOCIAL.syncProfileAndShelves) {
      SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
    }
    renderSocialClubBody(bundle);
  }

  function renderSocialClubBody(bundle) {
    const body = $('socialBody');
    if (!body || !SOCIAL) return;
    const auth = SOCIAL.getAuthState();
    const me = getMySocialLiveStats();
    const friends = (bundle && bundle.friends) || [];
    const cfg = SOCIAL.getSupabaseConfig();
    const myDone = me.todayPages >= me.dailyGoal;

    const tabsHtml =
      '<div class="social-tabs">'
      + '<button type="button" class="social-tab-btn' + (_activeSocialTab === 'today' ? ' on' : '') + '" data-stab="today">الأصدقاء والمنافسة</button>'
      + '<button type="button" class="social-tab-btn' + (_activeSocialTab === 'habit' ? ' on' : '') + '" data-stab="habit">سلسلة القراءة</button>'
      + '<button type="button" class="social-tab-btn' + (_activeSocialTab === 'league' ? ' on' : '') + '" data-stab="league">الدوري الأسبوعي</button>'
      + (_activeFriendLib ? ('<button type="button" class="social-tab-btn' + (_activeSocialTab === 'library' ? ' on' : '') + '" data-stab="library">مكتبة: ' + esc(_activeFriendLib.name) + '</button>') : '')
      + '<button type="button" class="social-tab-btn' + (_activeSocialTab === 'account' ? ' on' : '') + '" data-stab="account">الحساب والسحابة</button>'
      + '</div>';

    const myUserBooks = getMyAllUserBooks();
    const myBadges = SOCIAL.computeReaderBadges ? SOCIAL.computeReaderBadges(me, myUserBooks.length) : [];
    const incomingCheers = (bundle && Array.isArray(bundle.incomingCheers)) ? bundle.incomingCheers : [];
    if (_activeSocialTab === 'today' && SOCIAL.markAllCheersRead && incomingCheers.length) {
      SOCIAL.markAllCheersRead(incomingCheers.map(c => c && c.id).filter(Boolean));
      updateTopClubBadge(0);
    }

    let contentHtml = '';
    if (_activeSocialTab === 'today') {
      const inboxHtml = incomingCheers.length
        ? ('<div class="social-inbox-card">'
          + '<div class="set-card-head"><strong>صندوق الرسائل وترشيحات الأصدقاء</strong><small>' + incomingCheers.length + ' رسائل</small></div>'
          + incomingCheers.slice(0, 4).map((ch, cIdx) => {
            const msgStr = String(ch.message || '');
            const recTitles = (SOCIAL.extractBookTitlesFromCheer && SOCIAL.extractBookTitlesFromCheer(msgStr))
              || (msgStr.startsWith('✉️') ? [] : (msgStr.match(/«([^»]+)»/) ? [msgStr.match(/«([^»]+)»/)[1]] : []));
            return '<div class="social-inbox-row">'
              + '<div style="min-width:0;flex:1"><strong>' + esc(ch.fromName || 'صديق') + ':</strong> ' + esc(msgStr) + '</div>'
              + (recTitles.length
                ? ('<div class="friend-actions-row">' + recTitles.slice(0, 3).map(rt =>
                  '<button type="button" class="btn emerald sm" data-inbox-title="' + esc(rt) + '">' + (recTitles.length > 1 ? esc(String(rt).split('—')[0].trim().slice(0, 16)) : 'تصفّح') + '</button>'
                ).join('') + '</div>')
                : '')
              + '</div>';
          }).join('')
          + '</div>')
        : '';

      const recPickCandidates = myUserBooks.slice(0, 8);
      const moodsList = SOCIAL.FRIEND_MOODS || [
        { id: 'warm', label: 'ودي وداعم', icon: '🌿' },
        { id: 'competitive', label: 'تنافسي وحماسي', icon: '🔥' },
        { id: 'calm', label: 'هادئ وأدبي', icon: '📖' },
        { id: 'direct', label: 'مباشر ومختصر', icon: '⚡' },
      ];
      const cardsHtml = friends.map(f => {
        const goal = Math.max(1, Number(f.dailyGoal || 15));
        const done = Number(f.todayPages || 0) >= goal;
        const badgeCls = done ? 'done' : (f.todayPages > 0 ? 'reading' : 'idle');
        const badgeTxt = done ? ('✓ أنهى الورد (' + f.todayPages + ' من ' + goal + ' صفحة)') : (f.todayPages > 0 ? ('يقرأ الآن (' + f.todayPages + ' من ' + goal + ' صفحة)') : 'لم يبدأ القراءة اليوم');
        const duo = SOCIAL.evaluateDuoStreak ? SOCIAL.evaluateDuoStreak(me, f) : { duoStreak: 0, bothDoneToday: myDone && done };
        const celebratedToday = SOCIAL.hasSentInteractionToday(f.id, 'celebrate');
        const nudgeSent = SOCIAL.hasSentInteractionToday(f.id, 'nudge');
        const recSent = SOCIAL.hasSentInteractionToday(f.id, 'book_rec');
        const libRemSent = SOCIAL.hasSentInteractionToday(f.id, 'lib_remind');
        const dailyMsgSent = SOCIAL.hasSentInteractionToday(f.id, 'daily_msg');
        const totalBooksCount = ((f.shelves && f.shelves.reading && f.shelves.reading.length) || 0)
          + ((f.shelves && f.shelves.read && f.shelves.read.length) || 0)
          + ((f.shelves && f.shelves.want && f.shelves.want.length) || 0);
        const compat = SOCIAL.computeFriendCompatibility ? SOCIAL.computeFriendCompatibility(myUserBooks, f) : { matchPct: 0, commonBooks: [] };
        const fBadges = SOCIAL.computeReaderBadges ? SOCIAL.computeReaderBadges(f, totalBooksCount) : [];
        const recOpen = String(_openRecFriendId) === String(f.id);
        const moodOpen = String(_openMoodFriendId) === String(f.id);
        const msgOpen = String(_openMsgFriendId) === String(f.id) && !dailyMsgSent;
        const curMoodId = SOCIAL.getFriendMood ? SOCIAL.getFriendMood(f.id) : 'warm';
        const curMoodObj = moodsList.find(m => m.id === curMoodId) || moodsList[0];
        const fLibBooks = [...((f.shelves && f.shelves.reading) || []), ...((f.shelves && f.shelves.want) || [])].slice(0, 4);
        const allRecSectionDone = recSent && (libRemSent || !fLibBooks.length);
        return '<div class="friend-radar-card">'
          + '<div class="friend-card-head">'
          + '<div class="friend-ident">'
          + '<div class="friend-avatar">' + (f.avatarUrl ? ('<img src="' + esc(f.avatarUrl) + '" alt="">') : esc(f.avatarText || f.name.slice(0, 2))) + '</div>'
          + '<div><div class="friend-name">' + esc(f.name) + '</div>'
          + '<div class="friend-sub">سلسلة ' + (f.streak || 0) + ' يوم • هذا الأسبوع ' + (f.weekPages || 0) + ' ص</div></div>'
          + '</div>'
          + '<span class="friend-status-badge ' + badgeCls + '">' + esc(badgeTxt) + '</span>'
          + '</div>'
          + '<div class="social-badges-row">'
          + (duo.duoStreak > 0
            ? ('<span class="duo-streak-pill' + (duo.bothDoneToday ? '' : ' waiting') + '">🤝🔥 سلسلة مشتركة: ' + duo.duoStreak + ' يوم' + (duo.bothDoneToday ? ' ✓' : '') + '</span>')
            : (myDone && !done ? '<span class="duo-streak-pill waiting">⏳ أنهيت وردك — شجّعه لتبدآ سلسلة مشتركة اليوم</span>' : ''))
          + '<button type="button" class="social-mood-pill" data-mood-toggle="' + esc(f.id) + '">' + curMoodObj.icon + ' أسلوب الإشعارات: ' + esc(curMoodObj.label) + ' ▾</button>'
          + '<span class="social-match-pill">توافق الذوق ' + compat.matchPct + '%' + (compat.commonBooks.length ? (' • ' + compat.commonBooks.length + ' مشترك') : '') + '</span>'
          + fBadges.map(b => '<span class="social-badge-pill">' + esc(b) + '</span>').join('')
          + '</div>'
          + (moodOpen
            ? ('<div class="social-rec-picker">'
              + '<div class="friend-sub" style="font-weight:800">اختر أسلوب الإشعارات والرسائل بينك وبين ' + esc(f.name) + ':</div>'
              + '<div class="social-rec-pick-list">' + moodsList.map(m =>
                '<button type="button" class="chip' + (m.id === curMoodId ? ' on' : '') + '" data-set-fmood-fid="' + esc(f.id) + '" data-set-fmood-id="' + esc(m.id) + '">' + m.icon + ' ' + esc(m.label) + '</button>'
              ).join('') + '</div></div>')
            : '')
          + (f.currentBookTitle
            ? ('<button type="button" class="friend-book-pill clickable" data-friend-curbook="' + esc(f.currentBookTitle) + '"><span>يقرأ حالياً: <strong>' + esc(f.currentBookTitle) + '</strong></span><span>' + (f.currentBookPct ? (f.currentBookPct + '%') : 'تصفّح ‹') + '</span></button>')
            : '')
          + '<div class="friend-actions-row">'
          + '<button type="button" class="btn glass sm" data-friend-lib="' + esc(f.id) + '">مكتبته (' + totalBooksCount + ')</button>'
          + (duo.bothDoneToday
            ? ('<button type="button" class="btn emerald sm" data-f-act="duo_celebrate" data-fid="' + esc(f.id) + '"' + (celebratedToday ? ' disabled' : '') + '>' + (celebratedToday ? 'تم الاحتفال ✓' : '🎉 احتفال مشترك') + '</button>')
            : (myDone && !done
              ? ('<button type="button" class="btn emerald sm" data-f-act="wird_cheer" data-fid="' + esc(f.id) + '"' + (celebratedToday ? ' disabled' : '') + '>' + (celebratedToday ? 'تم التشجيع ✓' : '💪 تشجيع للإكمال') + '</button>')
              : ('<button type="button" class="btn emerald sm" data-f-act="cheer" data-fid="' + esc(f.id) + '"' + (celebratedToday ? ' disabled' : '') + '>' + (celebratedToday ? 'تم التشجيع ✓' : '👏 تشجيع') + '</button>')))
          + (!done ? ('<button type="button" class="btn glass sm" data-f-act="nudge" data-fid="' + esc(f.id) + '"' + (nudgeSent ? ' disabled' : '') + '>' + (nudgeSent ? 'تم التذكير ✓' : '⏰ تذكير') + '</button>') : '')
          + '<button type="button" class="btn glass sm" data-rec-friend="' + esc(f.id) + '"' + (allRecSectionDone ? ' disabled' : '') + '>' + (recSent ? 'تم الترشيح ✓' : '🎁 ترشيح كتاب') + '</button>'
          + '<button type="button" class="btn glass sm" data-msg-friend="' + esc(f.id) + '"' + (dailyMsgSent ? ' disabled' : '') + '>' + (dailyMsgSent ? 'أرسلت رسالة اليوم ✓' : '✉️ رسالة اليوم') + '</button>'
          + '</div>'
          + (recOpen
            ? ('<div class="social-rec-picker">'
              + '<div class="friend-sub" style="font-weight:800">1) ترشيح كتب للتحميل والقراءة إلى ' + esc(f.name) + ' (مرة واحدة يومياً):</div>'
              + (recSent
                ? '<div class="friend-sub">تم إرسال ترشيح الكتب لهذا الصديق اليوم ✓ — يُتاح مجدداً غداً.</div>'
                : (recPickCandidates.length
                  ? ('<div class="friend-sub">يمكنك تحديد أكثر من كتاب ثم الضغط على إرسال (بحد أقصى 4 كتب):</div>'
                    + '<div class="social-rec-pick-list">' + recPickCandidates.map((bk, rIdx) =>
                      '<button type="button" class="chip' + (_selectedRecBookIdx.has(rIdx) ? ' on' : '') + '" data-toggle-rec-idx="' + rIdx + '">' + esc(String(bk.title).split('—')[0].trim().slice(0, 26)) + '</button>'
                    ).join('') + '</div>'
                    + '<div class="friend-actions-row" style="margin-top:4px">'
                    + '<button type="button" class="btn emerald sm" data-send-multirec-fid="' + esc(f.id) + '"' + (_selectedRecBookIdx.size ? '' : ' disabled') + '>إرسال الترشيح (' + _selectedRecBookIdx.size + ')</button>'
                    + '</div>')
                  : '<div class="friend-sub">أعجب بكتاب أو أضفه إلى رفوفك أولاً لترشيحه لأصدقائك.</div>'))
              + (fLibBooks.length
                ? ('<div class="friend-sub" style="font-weight:800;margin-top:6px">2) أو تذكير بكتاب موجود في مكتبته لقراءته اليوم:</div>'
                  + (libRemSent
                    ? '<div class="friend-sub">تم إرسال تذكير بكتاب من مكتبته اليوم ✓</div>'
                    : ('<div class="social-rec-pick-list">' + fLibBooks.map(fb =>
                      '<button type="button" class="chip" data-send-librem-fid="' + esc(f.id) + '" data-send-librem-title="' + esc(fb.title) + '">📖 ' + esc(String(fb.title).split('—')[0].trim().slice(0, 26)) + '</button>'
                    ).join('') + '</div>')))
                : '')
              + '</div>')
            : '')
          + (msgOpen
            ? ('<div class="social-rec-picker">'
              + '<div class="friend-sub" style="font-weight:800">رسالة يومية خاصة إلى ' + esc(f.name) + ' (رسالة واحدة فقط يومياً بأسلوب «' + esc(curMoodObj.label) + '»):</div>'
              + '<div class="social-msg-row">'
              + '<input type="text" maxlength="120" class="social-msg-inp" id="socialDailyMsgInp" placeholder="اكتب رسالة قصيرة وواضحة لصديقك..." autocomplete="off"/>'
              + '<button type="button" class="btn emerald sm" data-send-dailymsg-fid="' + esc(f.id) + '">إرسال</button>'
              + '</div></div>')
            : '')
          + '</div>';
      }).join('');

      const myWirdGoal = Math.max(1, Number(me.dailyGoal || 15));
      const myWirdPct = Math.min(100, Math.round((Number(me.todayPages || 0) / myWirdGoal) * 100));
      const myInitial = esc(String(me.name || 'ق').trim().slice(0, 1));
      contentHtml =
        '<div class="social-my-card">'
        + '<div class="social-my-top">'
        + '<div class="social-my-ident">'
        + '<span class="social-my-avatar">' + myInitial + '</span>'
        + '<div><strong>' + esc(me.name) + '</strong>'
        + '<div class="friend-sub">كودك الشخصي: <strong dir="ltr">' + esc(me.friendCode) + '</strong> · سلسلة ' + me.streak + ' يوم</div></div>'
        + '</div>'
        + '<button type="button" id="btnCopyMyFriendCode" class="btn glass sm">نسخ الكود</button>'
        + '</div>'
        + '<div class="social-wird-bar">'
        + '<div class="social-wird-head"><span>ورد اليوم</span><strong>' + me.todayPages + ' من ' + myWirdGoal + ' صفحة</strong></div>'
        + '<div class="social-wird-track"><span style="width:' + myWirdPct + '%"></span></div>'
        + '</div>'
        + '<div class="social-stat-trio">'
        + '<div class="social-stat-tile" data-stab="habit" role="button" tabindex="0"><strong>' + me.streak + '</strong><span>يوم في السلسلة</span></div>'
        + '<div class="social-stat-tile"><strong>' + friends.length + '</strong><span>أصدقاء</span></div>'
        + '<div class="social-stat-tile" data-stab="habit" role="button" tabindex="0"><strong>' + myWirdGoal + '</strong><span>هدفك اليومي</span></div>'
        + '</div>'
        + '<div class="friend-actions-row">'
        + '<button type="button" id="btnShareInvite" class="btn emerald sm">دعوة صديق عبر رابط</button>'
        + '<button type="button" class="btn glass sm" data-stab="habit">تسجيل صفحات اليوم</button>'
        + (auth.signedIn
          ? '<button type="button" id="btnRefreshFriends" class="btn glass sm">↻ تحديث</button>'
          : '<button type="button" id="btnRadarSignIn" class="btn glass sm">ربط Google</button>')
        + '</div></div>'
        + '<div class="social-add-row">'
        + '<input type="text" inputmode="text" maxlength="64" id="socialAddCodeInp" placeholder="كود صديقك (6 أرقام)" autocomplete="off"/>'
        + '<button type="button" id="btnAddFriendCode" class="btn emerald sm">إضافة صديق</button>'
        + '</div>'
        + inboxHtml
        + (!auth.signedIn
          ? ('<div class="empty-state">'
            + '<p>سجّل الدخول بحساب Google لتفعيل نادي الأصدقاء الحقيقي ومشاركة كودك وإضافة أصدقائك.</p>'
            + '<button type="button" id="btnEmptyGoogleSignIn" class="auth-google-btn" style="height:40px;font-size:13px;margin-top:10px">المتابعة بحساب Google</button>'
            + '</div>')
          : ((bundle && bundle.error)
            ? ('<div class="social-my-card" style="margin-bottom:10px">'
              + '<div class="set-style-desc">' + esc(bundle.error) + '</div>'
              + '<button type="button" id="btnRetryFriends" class="btn emerald sm" style="margin-top:8px">إعادة المحاولة ↻</button>'
              + '</div>'
              + (friends.length ? ('<div class="friend-radar-list">' + cardsHtml + '</div>') : ''))
            : (friends.length
              ? ('<div class="friend-radar-list">' + cardsHtml + '</div>')
              : ('<div class="empty-state">'
                + '<p>لسه مفيش أصدقاء. ابعت كودك لصديق أو اكتب كوده فوق وابدأوا المنافسة.</p>'
                + '</div>'))));
    } else if (_activeSocialTab === 'habit') {
      contentHtml = '<aside id="socialHabitHost" class="companion-host"></aside>';
    } else if (_activeSocialTab === 'league') {
      const ranked = SOCIAL.computeWeeklyLeague(me, friends);
      const challenge = SOCIAL.computeClubChallenge ? SOCIAL.computeClubChallenge(me, friends) : null;
      const myRankRow = ranked.find(r => r.isMe);
      const aboveRow = myRankRow && myRankRow.rank > 1 ? ranked[myRankRow.rank - 2] : null;
      const gapPts = aboveRow ? Math.max(1, aboveRow.score - myRankRow.score) : 0;
      const leagueHiddenNotice = (auth.privacy && auth.privacy.showInLeague === false)
        ? ('<div class="social-my-card" style="padding:10px 12px;margin-bottom:10px">'
          + '<div class="social-my-top" style="gap:8px"><span class="friend-sub">حسابك مخفي حالياً من الظهور في المنافسة الأسبوعية لدى الأصدقاء.</span>'
          + '<button type="button" id="btnLeagueOpenPrivacy" class="btn glass sm">تعديل الخصوصية</button></div></div>')
        : '';
      const challengeHtml = challenge
        ? ('<div class="social-challenge-card">'
          + '<div class="social-my-top"><strong>تحدي النادي المشترك هذا الأسبوع 🤝</strong><span class="social-match-pill">' + challenge.pct + '% مكتمل</span></div>'
          + '<div class="social-challenge-bar"><span style="width:' + challenge.pct + '%"></span></div>'
          + '<div class="friend-sub">أنجزتم معاً <strong>' + challenge.totalPages + '</strong> من أصل <strong>' + challenge.targetPages + '</strong> صفحة (' + challenge.membersCount + ' أعضاء) • متصدر القراءة: ' + esc((challenge.topReader && challenge.topReader.name) || me.name) + '</div>'
          + '</div>')
        : '';
      contentHtml =
        leagueHiddenNotice
        + challengeHtml
        + '<div class="social-my-card">'
        + '<div class="social-my-top"><strong>ترتيب المنافسة الأسبوعية (نقاط عادلة)</strong><span class="friend-status-badge done">مركزك #' + (myRankRow ? myRankRow.rank : 1) + '</span></div>'
        + '<div class="friend-sub">' + (aboveRow ? ('تحتاج ' + gapPts + ' نقطة فقط لتسبق ' + esc(aboveRow.name) + ' • كل صفحة = 1 نقطة، إتمام الورد اليومي = +35 نقطة، السلسلة = +15 لكل يوم') : 'أنت في صدارة النادي هذا الأسبوع! حافظ على وردك اليومي.') + '</div>'
        + '</div>'
        + '<div class="friend-radar-list">'
        + ranked.map(r => {
          const rBadges = SOCIAL.computeReaderBadges ? SOCIAL.computeReaderBadges(r, r.isMe ? myUserBooks.length : 5) : [];
          return '<div class="league-row' + (r.isMe ? ' me' : '') + '">'
            + '<div class="friend-ident">'
            + '<span class="league-rank">#' + r.rank + '</span>'
            + '<div><div class="friend-name">' + esc(r.name) + (r.isMe ? ' (أنت)' : '') + '</div>'
            + '<div class="friend-sub">' + r.weekPages + ' ص هذا الأسبوع • سلسلة ' + r.streak + ' يوم' + (r.doneToday ? ' • أنهى ورد اليوم ✓' : '') + '</div>'
            + (rBadges.length ? ('<div class="social-badges-row">' + rBadges.slice(0, 2).map(b => '<span class="social-badge-pill">' + esc(b) + '</span>').join('') + '</div>') : '')
            + '</div></div>'
            + '<span class="league-score">' + r.score + ' نقطة</span>'
            + '</div>';
        }).join('')
        + '</div>'
        + (!friends.length ? '<div class="set-style-desc" style="text-align:center;margin-top:10px">أضف أصدقاءك من تبويب «رادار اليوم» لتبدأ المنافسة الأسبوعية وتحدي النادي معهم.</div>' : '');
    } else if (_activeSocialTab === 'library' && _activeFriendLib) {
      const f = _activeFriendLib;
      const sh = f.shelves || { reading: [], read: [], want: [] };
      const rCnt = (sh.reading || []).length;
      const dCnt = (sh.read || []).length;
      const wCnt = (sh.want || []).length;
      const compat = SOCIAL.computeFriendCompatibility ? SOCIAL.computeFriendCompatibility(myUserBooks, f) : { matchPct: 0, commonBooks: [] };
      const commonTitleSet = new Set((compat.commonBooks || []).map(x => String(x.title || '').split('—')[0].trim().toLowerCase()));
      const rawList = sh[_activeFriendShelf] || [];
      const list = _activeFriendLibFilter === 'common'
        ? rawList.filter(bk => commonTitleSet.has(String(bk.title || '').split('—')[0].trim().toLowerCase()))
        : (_activeFriendLibFilter === 'new'
          ? rawList.filter(bk => !commonTitleSet.has(String(bk.title || '').split('—')[0].trim().toLowerCase()))
          : rawList);
      contentHtml =
        '<div class="social-my-card">'
        + '<div class="social-my-top">'
        + '<div><strong>مكتبة ' + esc(f.name) + '</strong> <span class="friend-sub">• ' + (f.shareLibrary === false ? 'المكتبة خاصة حالياً' : ((rCnt + dCnt + wCnt) + ' كتاب مشارك')) + '</span></div>'
        + '<div class="friend-actions-row">'
        + '<button type="button" id="btnRemoveFriend" class="btn glass sm">إزالة الصديق</button>'
        + '<button type="button" id="btnBackFriendRadar" class="btn glass sm">عودة للأصدقاء →</button>'
        + '</div></div>'
        + '<div class="social-badges-row"><span class="social-match-pill">توافق الذوق ' + compat.matchPct + '%</span><span class="social-badge-pill">كتب مشتركة: ' + compat.commonBooks.length + '</span></div>'
        + '</div>'
        + '<div class="social-tabs">'
        + '<button type="button" class="social-tab-btn' + (_activeFriendShelf === 'reading' ? ' on' : '') + '" data-fshelf="reading">يقرأها حالياً (' + rCnt + ')</button>'
        + '<button type="button" class="social-tab-btn' + (_activeFriendShelf === 'read' ? ' on' : '') + '" data-fshelf="read">أتمّ قراءتها (' + dCnt + ')</button>'
        + '<button type="button" class="social-tab-btn' + (_activeFriendShelf === 'want' ? ' on' : '') + '" data-fshelf="want">يرغب في قراءتها (' + wCnt + ')</button>'
        + '</div>'
        + '<div class="chips-row sm" style="margin-bottom:8px">'
        + '<button type="button" class="chip' + (_activeFriendLibFilter === 'all' ? ' on' : '') + '" data-flibfilter="all">الكل (' + rawList.length + ')</button>'
        + '<button type="button" class="chip' + (_activeFriendLibFilter === 'common' ? ' on' : '') + '" data-flibfilter="common">مشتركة بيننا</button>'
        + '<button type="button" class="chip' + (_activeFriendLibFilter === 'new' ? ' on' : '') + '" data-flibfilter="new">جديدة عليّ</button>'
        + '</div>'
        + (f.shareLibrary === false
          ? '<div class="empty-state"><p>اختار هذا الصديق إخفاء رفوف مكتبته مؤقتاً.</p></div>'
          : (list.length
            ? '<div class="friend-radar-list">' + list.map((bk, idx) =>
              '<div class="friend-book-row">'
              + '<div><div class="friend-name">' + esc(bk.title) + '</div>'
              + '<div class="friend-sub">' + esc(bk.author || 'مؤلف عربي')
              + (bk.pct > 0 && _activeFriendShelf === 'reading' ? (' • التقدم ' + bk.pct + '%') : '')
              + (bk.rating > 0 ? (' • ★ ' + Number(bk.rating).toFixed(1)) : '')
              + (bk.pages > 0 ? (' • ' + bk.pages + ' ص') : '')
              + '</div></div>'
              + '<div class="friend-actions-row">'
              + '<button type="button" class="btn glass sm" data-fb-open="' + idx + '">تصفّح الكتاب</button>'
              + '<button type="button" class="btn emerald sm" data-fb-want="' + idx + '">+ أرغب في قراءته</button>'
              + '</div></div>'
            ).join('') + '</div>'
            : '<div class="empty-state"><p>لا توجد كتب مطابقة في هذا الرف حالياً.</p></div>'));
    } else {
      const priv = (auth.privacy && typeof auth.privacy === 'object')
        ? auth.privacy
        : (SOCIAL.getPrivacySettings ? SOCIAL.getPrivacySettings() : {});
      const isFullPreset = priv.showCurrentBook && priv.showDailyProgress && priv.showStreak && priv.showInLeague && priv.showShelfReading && priv.showShelfRead && priv.showShelfWant && priv.showAvatar && priv.allowInteractions;
      const isPrivatePreset = !priv.showCurrentBook && !priv.showDailyProgress && !priv.showStreak && !priv.showInLeague && !priv.showShelfReading && !priv.showShelfRead && !priv.showShelfWant;
      const isBalancedPreset = !isFullPreset && !isPrivatePreset;
      const privToggleHtml = (key, title, desc) =>
        '<label class="privacy-toggle-row">'
        + '<div class="privacy-toggle-copy"><strong>' + esc(title) + '</strong>' + (desc ? ('<small>' + esc(desc) + '</small>') : '') + '</div>'
        + '<input type="checkbox" data-priv-key="' + esc(key) + '"' + (priv[key] !== false ? ' checked' : '') + '/>'
        + '</label>';
      const shelfCnt = Object.keys(state.bookShelfMap || {}).length;
      const likedCnt = (state.liked || []).length;
      const progCnt = Object.keys(state.readProgressMap || {}).length;
      const habDaysCnt = Object.keys((loadJson('wq_reading_habit_v1', null) || loadJson('wq_reading_habit_v2', {}) || {}).dailyHistory || {}).length;

      contentHtml =
        '<div class="social-my-card">'
        + '<div class="social-my-top">'
        + '<div><strong>' + esc(auth.displayName || 'قارئ مداد') + '</strong>'
        + '<div class="friend-sub">' + (auth.signedIn && auth.user ? esc(auth.user.email || 'متصل بحساب Google') : 'يمكنك التصفح بحرية أو ربط Google للمزامنة السحابية بين أجهزتك') + '</div></div>'
        + '<span class="social-code-pill">' + esc(auth.friendCode) + '</span>'
        + '</div>'
        + '<div class="cloud-vault-stats">'
        + '<div class="cloud-stat-box"><strong>' + shelfCnt + '</strong><span>الرفوف</span></div>'
        + '<div class="cloud-stat-box"><strong>' + likedCnt + '</strong><span>المفضلة</span></div>'
        + '<div class="cloud-stat-box"><strong>' + progCnt + '</strong><span>تقدم القراءة</span></div>'
        + '<div class="cloud-stat-box"><strong>' + habDaysCnt + '</strong><span>أيام القراءة</span></div>'
        + '</div>'
        + '<div class="privacy-group-title" style="margin-top:2px">الاسم الظاهر للأصدقاء</div>'
        + '<div class="set-inline-row">'
        + '<input type="text" id="socialDisplayNameInp" class="social-add-row" style="flex:1;height:36px;padding:0 10px;border-radius:9px;border:1px solid var(--line2);background:var(--surface);color:var(--fg)" value="' + esc(auth.displayName) + '" placeholder="اكتب اسمك الذي يظهر للأصدقاء..." maxlength="32"/>'
        + '<button type="button" id="btnSaveSocialName" class="btn emerald sm">حفظ الاسم</button>'
        + '</div>'
        + '<div class="privacy-group-title" style="margin-top:6px">نبذتك وحالتك القرائية (اختياري)</div>'
        + '<div class="set-inline-row">'
        + '<input type="text" id="socialStatusBioInp" class="social-add-row" style="flex:1;height:36px;padding:0 10px;border-radius:9px;border:1px solid var(--line2);background:var(--surface);color:var(--fg)" value="' + esc(auth.statusBio || '') + '" placeholder="مثال: أقرأ الروايات الكلاسيكية كل مساء ☕" maxlength="60"/>'
        + '<button type="button" id="btnSaveStatusBio" class="btn glass sm">حفظ الحالة</button>'
        + '</div>'
        + '<label class="privacy-toggle-row" style="margin-top:6px">'
        + '<div class="privacy-toggle-copy"><strong>مزامنة تلقائية في الخلفية</strong><small>رفع تقدم القراءة والرفوف تلقائياً عند الاتصال بالإنترنت</small></div>'
        + '<input type="checkbox" id="chkAutoCloudSync"' + (auth.autoSync !== false ? ' checked' : '') + '/>'
        + '</label>'
        + '<div class="friend-actions-row">'
        + (auth.signedIn
          ? ('<button type="button" id="btnClubBackup" class="btn emerald sm">رفع نسخة سحابية الآن</button>'
             + '<button type="button" id="btnClubRestore" class="btn glass sm">دمج واستعادة من السحابة</button>'
             + '<button type="button" id="btnClubSignOut" class="btn glass sm">تسجيل الخروج</button>')
          : '<button type="button" id="btnClubGoogleSignIn" class="auth-google-btn" style="height:40px;font-size:13px">المتابعة بحساب Google</button>')
        + '</div>'
        + (auth.lastBackupAt ? ('<div class="set-style-desc">آخر حفظ سحابي: ' + new Date(auth.lastBackupAt).toLocaleString('ar-EG') + '</div>') : '')
        + '<div class="privacy-group-title" style="margin-top:8px">نسخ احتياطي محلي فوري (يعمل بين الأجهزة حتى بدون إنترنت)</div>'
        + '<div class="friend-actions-row">'
        + '<button type="button" id="btnExportOfflineBackup" class="btn glass sm">نسخ كود النسخة الاحتياطية</button>'
        + '<button type="button" id="btnToggleImportBackup" class="btn glass sm">استيراد نسخة احتياطية</button>'
        + '</div>'
        + '<div id="offlineImportBox" class="hidden" style="margin-top:8px">'
        + '<textarea id="offlineImportInp" class="fb-textarea" style="min-height:76px;font-size:11.5px" dir="ltr" placeholder="الصق كود النسخة الاحتياطية JSON هنا لدمجه مع مكتبتك..."></textarea>'
        + '<button type="button" id="btnDoImportBackup" class="btn emerald sm" style="margin-top:6px">دمج واستعادة المكتبة الآن</button>'
        + '</div>'
        + (!auth.cloudConfigured
          ? ('</div>'
            + '<div class="cloud-cfg-box">'
            + '<div class="set-card-head"><strong>إعداد خادم Supabase السحابي</strong><small>للتشغيل الفعلي المشترك</small></div>'
            + '<div class="set-style-desc">أدخل Supabase Project URL ومفتاح Anon Public Key (مع تنفيذ ملف supabase_schema.sql وتفعيل Google Auth على الرابط midad://auth/callback).</div>'
            + '<input type="url" id="sbUrlInput" dir="ltr" placeholder="https://your-project.supabase.co" value="' + esc(cfg.url || '') + '"/>'
            + '<input type="text" id="sbKeyInput" dir="ltr" placeholder="eyJhbGciOi..." value="' + esc(cfg.anonKey || '') + '"/>'
            + '<div class="friend-actions-row">'
            + '<button type="button" id="btnSaveSbConfig" class="btn emerald sm">حفظ إعدادات Supabase</button>'
            + '</div></div>')
          : '<div class="set-style-desc" style="margin-top:6px">المزامنة السحابية الآمنة ونادي الأصدقاء مفعّلان وجاهزان فور تسجيل الدخول بحساب Google ✓</div></div>')
        + '<div class="social-privacy-card">'
        + '<div class="set-card-head"><strong>إعدادات الخصوصية والظهور</strong><small>اختر ما يظهر للأصدقاء</small></div>'
        + '<div class="privacy-presets-row">'
        + '<button type="button" class="chip' + (isFullPreset ? ' on' : '') + '" data-priv-preset="full">مشاركة كاملة</button>'
        + '<button type="button" class="chip' + (isBalancedPreset ? ' on' : '') + '" data-priv-preset="balanced">متوازن</button>'
        + '<button type="button" class="chip' + (isPrivatePreset ? ' on' : '') + '" data-priv-preset="private">وضع خاص</button>'
        + '</div>'
        + '<div class="privacy-group-title">النشاط والتقدم</div>'
        + privToggleHtml('showCurrentBook', 'إظهار الكتاب الذي أقرأه حالياً ونسبة تقدمه', 'يظهر في بطاقتك داخل رادار اليوم')
        + privToggleHtml('showDailyProgress', 'إظهار صفحات الورد اليومي للأصدقاء', 'يوضح للأصدقاء إنجاز وردك اليوم')
        + privToggleHtml('showStreak', 'إظهار سلسلة الأيام المتواصلة (Streak)', 'عدد أيام الالتزام المتواصل')
        + privToggleHtml('showInLeague', 'الظهور في لوحة المنافسة الأسبوعية', 'إظهار نقاطك وترتيبك أمام أصدقائك')
        + '<div class="privacy-group-title">رفوف مكتبتي للأصدقاء</div>'
        + privToggleHtml('showShelfReading', 'مشاركة رف «أقرأها حالياً»', '')
        + privToggleHtml('showShelfRead', 'مشاركة رف «أتممت قراءتها» وتقييماتي', '')
        + privToggleHtml('showShelfWant', 'مشاركة رف «أرغب في قراءتها»', '')
        + '<div class="privacy-group-title">الحساب والتفاعل</div>'
        + privToggleHtml('showAvatar', 'إظهار صورة حساب Google الشخصية', 'عند الإخفاء تظهر الأحرف الأولى من اسمك فقط')
        + privToggleHtml('allowInteractions', 'السماح بإرسال رسائل التحية والتذكير الودّي', '')
        + '</div>';
    }

    body.innerHTML = tabsHtml + contentHtml;
    if (_activeSocialTab === 'habit' && typeof renderCompanionWidget === 'function') {
      renderCompanionWidget('socialHabitHost');
    }

    body.querySelectorAll('[data-stab]').forEach(b => {
      b.onclick = () => {
        _activeSocialTab = b.dataset.stab || 'today';
        renderSocialClubBody(bundle);
      };
    });
    if ($('btnCopyMyFriendCode')) {
      $('btnCopyMyFriendCode').onclick = () => {
        KTB.copy(me.friendCode);
        KTB.toast('تم نسخ كود الصداقة: ' + me.friendCode);
      };
    }
    if ($('btnShareInvite')) {
      $('btnShareInvite').onclick = async () => {
        const txt = SOCIAL.buildShareInviteText();
        if (navigator.share) {
          try { await navigator.share({ title: 'دعوة لنادي القراءة في مداد', text: txt }); return; } catch (_) {}
        }
        KTB.copy(txt);
        KTB.toast('تم نسخ رسالة الدعوة والرابط — أرسلها لصديقك الآن');
      };
    }
    if ($('btnRadarSignIn')) $('btnRadarSignIn').onclick = () => triggerGoogleSignInFlow();
    if ($('btnEmptyGoogleSignIn')) $('btnEmptyGoogleSignIn').onclick = () => triggerGoogleSignInFlow();
    if ($('btnRefreshFriends')) $('btnRefreshFriends').onclick = () => openSocialClub('today');
    if ($('btnRetryFriends')) $('btnRetryFriends').onclick = () => openSocialClub('today');
    const doAddFriendCode = async () => {
      const btn = $('btnAddFriendCode');
      const inp = $('socialAddCodeInp');
      const code = inp ? inp.value : '';
      if (!btn || btn.disabled) return;
      btn.disabled = true;
      btn.textContent = 'جاري الإضافة...';
      try {
        const res = await SOCIAL.addFriendByCode(code);
        if (res && res.alreadyFriends) {
          KTB.toast('أنتما أصدقاء بالفعل: ' + res.name);
        } else if (res && res.ok) {
          KTB.toast('تمت إضافة ' + res.name + ' إلى قائمة الأصدقاء ✓');
          if (inp) inp.value = '';
          openSocialClub('today');
        } else {
          KTB.toast((res && res.message) || 'تعذر الإضافة');
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'إضافة صديق';
        }
      }
    };
    if ($('btnAddFriendCode')) $('btnAddFriendCode').onclick = doAddFriendCode;
    if ($('socialAddCodeInp')) {
      $('socialAddCodeInp').onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doAddFriendCode();
        }
      };
    }
    body.querySelectorAll('[data-inbox-title]').forEach(b => {
      b.onclick = () => openFriendBookInMidad({ title: b.dataset.inboxTitle });
    });
    body.querySelectorAll('[data-friend-curbook]').forEach(b => {
      b.onclick = () => openFriendBookInMidad({ title: b.dataset.friendCurbook });
    });
    body.querySelectorAll('[data-friend-lib]').forEach(b => {
      b.onclick = () => {
        const f = friends.find(x => String(x.id) === String(b.dataset.friendLib));
        if (!f) return;
        _activeFriendLib = f;
        _activeFriendShelf = 'reading';
        _activeFriendLibFilter = 'all';
        _activeSocialTab = 'library';
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-mood-toggle]').forEach(b => {
      b.onclick = () => {
        const fid = String(b.dataset.moodToggle || '');
        _openMoodFriendId = _openMoodFriendId === fid ? '' : fid;
        if (_openMoodFriendId) {
          _openRecFriendId = '';
          _openMsgFriendId = '';
        }
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-set-fmood-fid]').forEach(b => {
      b.onclick = () => {
        const fid = String(b.dataset.setFmoodFid || '');
        const mid = String(b.dataset.setFmoodId || 'warm');
        if (!fid || !SOCIAL.setFriendMood) return;
        SOCIAL.setFriendMood(fid, mid);
        const mObj = (SOCIAL.FRIEND_MOODS || []).find(m => m.id === mid);
        _openMoodFriendId = '';
        KTB.toast('تم ضبط أسلوب الإشعارات مع الصديق على: ' + ((mObj && mObj.label) || mid));
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-rec-friend]').forEach(b => {
      b.onclick = () => {
        if (b.disabled) return;
        const fid = String(b.dataset.recFriend || '');
        const nextFid = _openRecFriendId === fid ? '' : fid;
        if (nextFid !== _openRecFriendId) _selectedRecBookIdx = new Set();
        _openRecFriendId = nextFid;
        if (_openRecFriendId) {
          _openMoodFriendId = '';
          _openMsgFriendId = '';
        }
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-toggle-rec-idx]').forEach(b => {
      b.onclick = () => {
        const idx = Number(b.dataset.toggleRecIdx);
        if (_selectedRecBookIdx.has(idx)) {
          _selectedRecBookIdx.delete(idx);
        } else {
          if (_selectedRecBookIdx.size >= 4) {
            KTB.toast('يمكنك اختيار حتى 4 كتب في الترشيح الواحد');
            return;
          }
          _selectedRecBookIdx.add(idx);
        }
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-send-multirec-fid]').forEach(b => {
      b.onclick = async () => {
        if (b.disabled) return;
        const f = friends.find(x => String(x.id) === String(b.dataset.sendMultirecFid));
        const pool = myUserBooks.slice(0, 8);
        const chosen = Array.from(_selectedRecBookIdx).sort((a, c) => a - c).map(i => pool[i]).filter(Boolean);
        if (!f || !chosen.length) {
          KTB.toast('اختر كتاباً واحداً على الأقل');
          return;
        }
        const prevTxt = b.textContent;
        b.disabled = true;
        b.textContent = 'جاري الإرسال...';
        try {
          const r = await SOCIAL.sendInteraction(f, 'book_rec', {
            books: chosen.map(bk => ({ title: bk.title, author: bk.author || '' })),
          });
          if (!r || r.ok === false) {
            KTB.toast((r && r.error) || 'تعذر إرسال الترشيح');
            b.disabled = false;
            b.textContent = prevTxt;
            return;
          }
          _openRecFriendId = '';
          _selectedRecBookIdx = new Set();
          KTB.toast(chosen.length > 1
            ? ('تم إرسال ترشيح ' + chosen.length + ' كتب إلى ' + f.name + ' 🎁')
            : ('تم ترشيح «' + String(chosen[0].title).split('—')[0].trim() + '» إلى ' + f.name + ' 🎁'));
          renderSocialClubBody(bundle);
        } catch (err) {
          b.disabled = false;
          b.textContent = prevTxt;
          KTB.toast('تعذر الإرسال، تأكد من الاتصال بالإنترنت');
        }
      };
    });
    body.querySelectorAll('[data-send-librem-fid]').forEach(b => {
      b.onclick = async () => {
        if (b.disabled) return;
        const f = friends.find(x => String(x.id) === String(b.dataset.sendLibremFid));
        const title = b.dataset.sendLibremTitle || '';
        if (!f || !title) return;
        b.disabled = true;
        try {
          const r = await SOCIAL.sendInteraction(f, 'lib_remind', { title });
          if (!r || r.ok === false) {
            b.disabled = false;
            KTB.toast((r && r.error) || 'تعذر إرسال التذكير');
            return;
          }
          _openRecFriendId = '';
          KTB.toast('تم إرسال تذكير بقراءة «' + String(title).split('—')[0].trim() + '» إلى ' + f.name + ' 📖');
          renderSocialClubBody(bundle);
        } catch (_) {
          b.disabled = false;
          KTB.toast('تعذر الإرسال، تأكد من الاتصال بالإنترنت');
        }
      };
    });
    body.querySelectorAll('[data-msg-friend]').forEach(b => {
      b.onclick = () => {
        if (b.disabled) return;
        const fid = String(b.dataset.msgFriend || '');
        _openMsgFriendId = _openMsgFriendId === fid ? '' : fid;
        if (_openMsgFriendId) {
          _openRecFriendId = '';
          _openMoodFriendId = '';
        }
        renderSocialClubBody(bundle);
        if (_openMsgFriendId && $('socialDailyMsgInp')) {
          setTimeout(() => { try { $('socialDailyMsgInp').focus(); } catch (_) {} }, 40);
        }
      };
    });
    const sendDailyMsgAction = async (fid, btnEl) => {
      if (btnEl && btnEl.disabled) return;
      const f = friends.find(x => String(x.id) === String(fid));
      const inp = $('socialDailyMsgInp');
      const txt = inp ? inp.value : '';
      if (!f) return;
      const prevTxt = btnEl ? btnEl.textContent : 'إرسال';
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = 'جاري الإرسال...';
      }
      try {
        const r = await SOCIAL.sendInteraction(f, 'daily_msg', { text: txt });
        if (!r || r.ok === false) {
          KTB.toast((r && r.error) || 'تعذر إرسال الرسالة');
          if (btnEl) {
            btnEl.disabled = false;
            btnEl.textContent = prevTxt;
          }
          return;
        }
        _openMsgFriendId = '';
        KTB.toast('تم إرسال رسالتك اليومية إلى ' + f.name + ' ✉️');
        renderSocialClubBody(bundle);
      } catch (_) {
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = prevTxt;
        }
        KTB.toast('تعذر الإرسال، تأكد من الاتصال بالإنترنت');
      }
    };
    body.querySelectorAll('[data-send-dailymsg-fid]').forEach(b => {
      b.onclick = () => sendDailyMsgAction(b.dataset.sendDailymsgFid, b);
    });
    if ($('socialDailyMsgInp')) {
      $('socialDailyMsgInp').onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const btn = body.querySelector('[data-send-dailymsg-fid]');
          if (btn) sendDailyMsgAction(btn.dataset.sendDailymsgFid, btn);
        }
      };
    }
    body.querySelectorAll('[data-f-act]').forEach(b => {
      b.onclick = async () => {
        if (b.disabled) return;
        const f = friends.find(x => String(x.id) === String(b.dataset.fid));
        if (!f) return;
        const act = b.dataset.fAct || 'cheer';
        const prevTxt = b.textContent;
        b.disabled = true;
        b.textContent = 'جاري الإرسال...';
        try {
          const r = await SOCIAL.sendInteraction(f, act);
          if (!r || r.ok === false) {
            KTB.toast((r && r.error) || 'تعذر إرسال الرسالة، تأكد من الاتصال بالإنترنت');
            b.disabled = false;
            b.textContent = prevTxt;
            return;
          }
          const toastMsg = act === 'duo_celebrate'
            ? ('تم إرسال احتفال الإنجاز المشترك إلى ' + f.name + ' 🎉')
            : (act === 'wird_cheer'
              ? ('تم إرسال تشجيع إكمال الورد إلى ' + f.name + ' 💪')
              : (act === 'nudge' ? ('تم إرسال التذكير اليومي إلى ' + f.name + ' ⏰') : ('تم إرسال التحية والتشجيع إلى ' + f.name + ' 👏')));
          KTB.toast(toastMsg);
          renderSocialClubBody(bundle);
        } catch (err) {
          b.disabled = false;
          b.textContent = prevTxt;
          KTB.toast('تعذر الإرسال، تأكد من الاتصال بالإنترنت');
        }
      };
    });
    if ($('btnBackFriendRadar')) {
      $('btnBackFriendRadar').onclick = () => {
        _activeSocialTab = 'today';
        renderSocialClubBody(bundle);
      };
    }
    if ($('btnRemoveFriend') && _activeFriendLib) {
      $('btnRemoveFriend').onclick = async () => {
        const f = _activeFriendLib;
        await SOCIAL.removeFriend(f.id);
        _activeFriendLib = null;
        _activeSocialTab = 'today';
        KTB.toast('تمت إزالة ' + f.name + ' من قائمة الأصدقاء');
        openSocialClub('today');
      };
    }
    body.querySelectorAll('[data-fshelf]').forEach(b => {
      b.onclick = () => {
        _activeFriendShelf = b.dataset.fshelf || 'reading';
        renderSocialClubBody(bundle);
      };
    });
    body.querySelectorAll('[data-flibfilter]').forEach(b => {
      b.onclick = () => {
        _activeFriendLibFilter = b.dataset.flibfilter || 'all';
        renderSocialClubBody(bundle);
      };
    });
    if (_activeSocialTab === 'library' && _activeFriendLib) {
      const fSh = _activeFriendLib.shelves || { reading: [], read: [], want: [] };
      const compat = SOCIAL.computeFriendCompatibility ? SOCIAL.computeFriendCompatibility(myUserBooks, _activeFriendLib) : { commonBooks: [] };
      const commonSet = new Set((compat.commonBooks || []).map(x => String(x.title || '').split('—')[0].trim().toLowerCase()));
      const rawL = fSh[_activeFriendShelf] || [];
      const currList = _activeFriendLibFilter === 'common'
        ? rawL.filter(bk => commonSet.has(String(bk.title || '').split('—')[0].trim().toLowerCase()))
        : (_activeFriendLibFilter === 'new'
          ? rawL.filter(bk => !commonSet.has(String(bk.title || '').split('—')[0].trim().toLowerCase()))
          : rawL);
      body.querySelectorAll('[data-fb-open]').forEach(b => {
        b.onclick = () => openFriendBookInMidad(currList[Number(b.dataset.fbOpen)]);
      });
      body.querySelectorAll('[data-fb-want]').forEach(b => {
        b.onclick = () => addFriendBookToWantShelf(currList[Number(b.dataset.fbWant)]);
      });
    }
    if ($('btnLeagueOpenPrivacy')) {
      $('btnLeagueOpenPrivacy').onclick = () => {
        _activeSocialTab = 'account';
        renderSocialClubBody(bundle);
      };
    }
    const saveDisplayNameHandler = () => {
      const nm = $('socialDisplayNameInp') ? $('socialDisplayNameInp').value : '';
      const clean = SOCIAL.setDisplayName(nm);
      SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
      renderSocialClubBody(bundle);
      KTB.toast('تم حفظ اسمك الجديد «' + clean + '» ✓');
    };
    if ($('btnSaveSocialName')) $('btnSaveSocialName').onclick = saveDisplayNameHandler;
    if ($('socialDisplayNameInp')) {
      $('socialDisplayNameInp').onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveDisplayNameHandler();
        }
      };
    }
    if ($('btnSaveStatusBio')) {
      $('btnSaveStatusBio').onclick = () => {
        const bv = $('socialStatusBioInp') ? $('socialStatusBioInp').value : '';
        SOCIAL.setStatusBio(bv);
        renderSocialClubBody(bundle);
        KTB.toast('تم حفظ حالتك القرائية ✓');
      };
    }
    if ($('chkAutoCloudSync')) {
      $('chkAutoCloudSync').onchange = () => {
        const on = $('chkAutoCloudSync').checked;
        SOCIAL.setAutoSync(on);
        KTB.toast(on ? 'تم تفعيل المزامنة السحابية التلقائية ✓' : 'تم إيقاف المزامنة التلقائية');
      };
    }
    if ($('btnExportOfflineBackup')) {
      $('btnExportOfflineBackup').onclick = () => {
        const code = SOCIAL.exportBackupJson(buildCloudSyncExtra());
        KTB.copy(code);
        KTB.toast('تم نسخ كود النسخة الاحتياطية الكامل — احتفظ به بأمان ✓');
      };
    }
    if ($('btnToggleImportBackup') && $('offlineImportBox')) {
      $('btnToggleImportBackup').onclick = () => $('offlineImportBox').classList.toggle('hidden');
    }
    if ($('btnDoImportBackup')) {
      $('btnDoImportBackup').onclick = () => {
        const rawTxt = $('offlineImportInp') ? $('offlineImportInp').value : '';
        const res = SOCIAL.importBackupJson(rawTxt, { merge: true });
        if (res && res.ok) {
          reloadAppAfterRestore();
          openSocialClub('account');
          KTB.toast('تمت استعادة ودمج نسختك الاحتياطية بنجاح ✓');
        } else {
          KTB.toast((res && res.message) || 'تعذر استيراد النسخة الاحتياطية');
        }
      };
    }
    body.querySelectorAll('[data-priv-key]').forEach(chk => {
      chk.onchange = () => {
        const key = chk.dataset.privKey;
        if (!key || !SOCIAL.updatePrivacy) return;
        const patch = {};
        patch[key] = chk.checked;
        SOCIAL.updatePrivacy(patch);
        SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
        renderSocialClubBody(bundle);
        KTB.toast(chk.checked ? 'تم تفعيل الإظهار للأصدقاء ✓' : 'تم الإخفاء عن الأصدقاء ✓');
      };
    });
    body.querySelectorAll('[data-priv-preset]').forEach(btn => {
      btn.onclick = () => {
        if (!SOCIAL.updatePrivacy) return;
        const mode = btn.dataset.privPreset;
        const presets = {
          full: { showCurrentBook: true, showDailyProgress: true, showStreak: true, showInLeague: true, showShelfReading: true, showShelfRead: true, showShelfWant: true, showAvatar: true, allowInteractions: true },
          balanced: { showCurrentBook: true, showDailyProgress: true, showStreak: true, showInLeague: true, showShelfReading: true, showShelfRead: true, showShelfWant: false, showAvatar: false, allowInteractions: true },
          private: { showCurrentBook: false, showDailyProgress: false, showStreak: false, showInLeague: false, showShelfReading: false, showShelfRead: false, showShelfWant: false, showAvatar: false, allowInteractions: false },
        };
        const patch = presets[mode];
        if (!patch) return;
        SOCIAL.updatePrivacy(patch);
        SOCIAL.syncProfileAndShelves(buildCloudSyncExtra()).catch(() => {});
        renderSocialClubBody(bundle);
        KTB.toast(mode === 'full' ? 'تم تفعيل المشاركة الكاملة' : (mode === 'private' ? 'تم تفعيل الوضع الخاص' : 'تم تفعيل وضع الخصوصية المتوازن'));
      };
    });
    if ($('btnClubGoogleSignIn')) $('btnClubGoogleSignIn').onclick = () => triggerGoogleSignInFlow();
    if ($('btnClubSignOut')) {
      $('btnClubSignOut').onclick = () => {
        SOCIAL.signOut();
        openSocialClub('account');
        KTB.toast('تم تسجيل الخروج');
      };
    }
    if ($('btnClubBackup')) {
      $('btnClubBackup').onclick = async () => {
        KTB.toast('جاري رفع النسخة الاحتياطية...');
        try {
          const r = await SOCIAL.backupToCloud(buildCloudSyncExtra());
          openSocialClub('account');
          KTB.toast(r && r.ok ? 'تمت المزامنة السحابية بنجاح' : ((r && r.message) || 'تعذر الحفظ'));
        } catch (e) { KTB.toast('تعذر الحفظ: ' + ((e && e.message) || 'خطأ')); }
      };
    }
    if ($('btnClubRestore')) {
      $('btnClubRestore').onclick = async () => {
        KTB.toast('جاري الاستعادة...');
        try {
          const r = await SOCIAL.restoreFromCloud();
          if (r && r.ok) {
            reloadAppAfterRestore();
            openSocialClub('account');
            KTB.toast('تمت استعادة مكتبتك بالكامل!');
          } else {
            KTB.toast((r && r.message) || 'لا توجد نسخة محفوظة');
          }
        } catch (e) { KTB.toast('تعذر الاستعادة: ' + ((e && e.message) || 'خطأ')); }
      };
    }
    if ($('btnSaveSbConfig')) {
      $('btnSaveSbConfig').onclick = () => {
        const u = $('sbUrlInput') ? $('sbUrlInput').value : '';
        const k = $('sbKeyInput') ? $('sbKeyInput').value : '';
        SOCIAL.saveSupabaseConfig(u, k);
        renderSocialClubBody(bundle);
        KTB.toast(SOCIAL.isCloudConfigured() ? 'تم حفظ إعدادات Supabase — يمكنك الآن تسجيل الدخول بحساب Google' : 'أدخل رابط HTTPS صحيح ومفتاح Anon Key');
      };
    }
  }

  function boot() {
    if (KTB && KTB.isAndroid && KTB.isAndroid()) {
      document.documentElement.classList.add('is-android');
    }
    const fillEl = $('splashBarFill');
    if (fillEl) fillEl.style.width = '50%';
    if (state.homeCat === 'comics_manga') state.homeCat = 'all';
    if (state.discCat === 'comics_manga') state.discCat = 'mystery_classics';
    if (state.searchScope === 'comics' || state.searchScope === 'open') state.searchScope = 'all';
    wireUi();
    syncComicsSearchScopeVisibility();
    syncTelemetryAndSignals();
    // Register all user-saved books into BOOK_MAP immediately so My Library & Saved work in 0ms offline
    try {
      for (const b of (state.liked || [])) if (b && b.title) registerBook(b);
      for (const b of (state.bookmarks || [])) if (b && b.title) registerBook(b);
      for (const b of (state.history || [])) if (b && b.title) registerBook(b);
      for (const b of Object.values(state.shelfBooksMeta || {})) if (b && b.title) registerBook(b);
    } catch (_) { }
    try {
      const savedAud = KTB.audioGetState && KTB.audioGetState();
      if (savedAud && (savedAud.bookId || savedAud.title || savedAud.srcUrl || savedAud.localUri)) {
        syncAudioPlayerUi(savedAud);
      }
    } catch (_) { }
    renderHomePills();
    renderQuickPrompts();
    initDailyQuoteStrip(false);
    renderCompanionWidget();
    if (fillEl) fillEl.style.width = '88%';
    const bootSnap = loadHomeSnapshot();
    if (bootSnap) {
      state._lastHomeAlloc = bootSnap;
      _bootUsedHomeSnap = true;
      _bootSnapSavedAt = bootSnap.savedAt || Date.now();
      refreshRecommendationShelves({ recordImpressions: true, keepAlloc: true });
    } else {
      refreshRecommendationShelves({ recordImpressions: true });
    }
    requestAnimationFrame(() => { _bootStaggerDone = true; });
    if (fillEl) fillEl.style.width = '100%';
    const needColdStart = !localStorage.getItem('wq_cold_start_v2') && !state.liked.length && !(REC && REC.getSignalLog && REC.getSignalLog().length);
    const needWelcomeAuth = Boolean(SOCIAL && SOCIAL.shouldShowWelcomeAuth && SOCIAL.shouldShowWelcomeAuth());
    // Show first frame immediately without holding the user on a splash wait
    if (state.autoOpenLastBook) {
      syncDownloadsFromNative(false);
      _pendingColdStart = false;
      requestAnimationFrame(() => dismissLaunchSplash(true));
      setTimeout(() => tryAutoOpenLastBookOnBoot(false), 60);
    } else {
      _pendingColdStart = needWelcomeAuth ? false : needColdStart;
      requestAnimationFrame(() => dismissLaunchSplash(false));
      if (needWelcomeAuth) {
        _pendingColdStart = needColdStart;
        setTimeout(() => openAuthModal(), 120);
      }
      // Defer heavy local scans & indexing smoothly in background
      setTimeout(() => syncDownloadsFromNative(false), 180);
    }
    window.addEventListener('kotob:oauthCallback', (e) => {
      const u = (e && e.detail && e.detail.url) || window.__midadPendingAuthUrl || '';
      if (u) processIncomingOAuthUrl(u);
    });
    window.addEventListener('kotob:friendInvite', async (e) => {
      const c = (e && e.detail && e.detail.code) || window.__midadPendingInvite || '';
      if (!c || !SOCIAL) return;
      try { window.__midadPendingInvite = ''; } catch (_) {}
      const res = await SOCIAL.addFriendByCode(c);
      KTB.toast(res && res.ok ? ('تم قبول دعوة الصداقة: ' + res.name) : ((res && res.message) || ''));
      openSocialClub('today');
    });
    if (window.__midadPendingAuthUrl) {
      setTimeout(() => processIncomingOAuthUrl(window.__midadPendingAuthUrl), 250);
    } else if (/[?&]code=|access_token=/.test(location.search + location.hash)) {
      processIncomingOAuthUrl(location.href).then(() => {
        try { history.replaceState(null, '', location.pathname); } catch (_) {}
      });
    }
    setTimeout(() => {
      _bootWarm = false;
      if (!_isMainScrolling && !state.currentModalBook) {
        pumpCovQueue();
        pumpGrQueue();
      }
    }, KTB.isAndroid() ? 1150 : 220);
    setTimeout(hydrateHomeLive, KTB.isAndroid() ? 1550 : 380);
    // Idle pre-warming for Discover Hub & Saved tabs so the first tap is instant (0ms)
    setTimeout(() => {
      if (_isMainScrolling || state.tab === 'discover') return;
      const fannedEl = $('genreFannedRows');
      if (fannedEl && (!fannedEl.children.length || fannedEl.querySelector('.m-skel-hub'))) {
        try { renderGenresHub(); } catch (_) { }
      }
    }, 700);
    setTimeout(() => {
      if (_isMainScrolling || state.tab === 'saved') return;
      const sg = $('savedGrid');
      const sig = state.liked.length + '|' + state.bookmarks.length + '|' + (state.savedSub || '');
      if (sg && !sg.children.length) {
        try {
          _lastTabRenderedSig.saved = sig;
          renderSaved();
        } catch (_) { }
      }
    }, 950);
    if (CATS && typeof CATS.loadVault === 'function') {
      setTimeout(() => {
        CATS.loadVault().then(() => {
          _suggestDictCache = { sig: '', list: [] };
          _similarCache.clear();
          const snapStale = !_bootUsedHomeSnap || (Date.now() - _bootSnapSavedAt) > 20 * 3600 * 1000;
          if (!_bootUsedHomeSnap) {
            state._lastHomeAlloc = null;
          }
          requestAnimationFrame(() => {
            if (!_bootUsedHomeSnap) {
              refreshRecommendationShelves({ recordImpressions: false });
              if (state._lastHomeAlloc) saveHomeSnapshot(state._lastHomeAlloc);
            } else if (snapStale && REC && REC.buildHomeAllocations) {
              // Refresh next-launch snapshot quietly without swapping visible Home cards
              try {
                const nextAlloc = REC.buildHomeAllocations({
                  pool: getHomeUniversePool(),
                  ownedKeys: buildOwnedKeysSet(),
                  telemetryMap: state.readerTelemetry || {},
                  likedBooks: state.liked || [],
                  bookmarks: state.bookmarks || [],
                  shelfMap: state.bookShelfMap || {},
                  readProgressMap: state.readProgressMap || {},
                  baseTasteSeed: state.taste || CATS.TABLET_TASTE_SEED,
                  prefCats: state.prefCats || [],
                  timeMode: state.recTimeMode || 'auto',
                  rotation: state.tasteRotation || 0,
                  prefLength: state.prefLength || 'all',
                  matchesPref: matchesPrefLang,
                  fameFn: scoreBookFame,
                });
                if (nextAlloc) saveHomeSnapshot(nextAlloc);
              } catch (_) { }
            }
            if (state.homeCat !== 'all') renderHomeGrid();
            if (state.tab === 'discover') {
              if (state.discView === 'noor') {
                renderNoorCatStrip();
              } else if (state.discView !== 'genre' && $('genreFannedRows') && $('genreFannedRows').children.length) {
                renderGenreDirectoryOnly();
              } else {
                renderDiscover();
              }
            }
            _lastTabRenderedSig.audiobooks = '';
            if (state.tab === 'audiobooks') renderAudiobooks();
            if ($('authorModal') && !$('authorModal').classList.contains('hidden') && state.currentAuthor) {
              openAuthorHub(state.currentAuthor);
            }
          });
        }).catch(() => {});
      }, KTB.isAndroid() ? 1800 : 700);
    }
    if (REC && REC.syncCatalogToNativeDb && CATS && CATS.CURATED) {
      setTimeout(() => REC.syncCatalogToNativeDb(CATS.CURATED), 2200);
    }
    if ($('updateClose')) $('updateClose').onclick = closeUpdateModal;
    if ($('updateBackdrop')) $('updateBackdrop').onclick = closeUpdateModal;
    if ($('feedbackClose')) $('feedbackClose').onclick = closeFeedbackModal;
    if ($('feedbackBackdrop')) $('feedbackBackdrop').onclick = closeFeedbackModal;
    if ($('postReadClose')) $('postReadClose').onclick = closePostReadModal;
    if ($('postReadBackdrop')) $('postReadBackdrop').onclick = closePostReadModal;
    window.addEventListener('kotob:readerClosed', (e) => {
      let d = e && e.detail;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { d = null; } }
      handleReaderExitFlow(d || {});
    });
    window.addEventListener('kotob:openSocialClub', () => {
      try { window.__midadPendingClub = false; } catch (_) {}
      openSocialClub('today');
    });
    window.addEventListener('kotob:openRecommendedBook', (e) => {
      try { window.__midadPendingRecBook = ''; } catch (_) {}
      const title = e && e.detail && e.detail.title;
      if (title) openFriendBookInMidad({ title });
    });
    setTimeout(() => checkIncomingFriendNotifications(true), 2500);
    setInterval(() => {
      if (!document.hidden) checkIncomingFriendNotifications(false);
    }, 12000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkIncomingFriendNotifications(true);
    });
    if ($('aboutVerPill') && KTB.getAppVersionInfo) {
      const vi = KTB.getAppVersionInfo();
      const isBeta = vi.packageName === 'com.kotob.pro.beta' || String(vi.versionName || '').indexOf('beta') !== -1;
      $('aboutVerPill').textContent = (isBeta ? 'الإصدار التجريبي: v' : 'الإصدار الحالي: v') + (vi.versionName || '4.0');
    }
    if ($('railBrandAbout')) {
      $('railBrandAbout').onclick = () => { if ($('btnBrandAbout')) $('btnBrandAbout').click(); };
      $('railBrandAbout').onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if ($('btnBrandAbout')) $('btnBrandAbout').click();
        }
      };
    }
    if ($('aboutCheckUpdateBtn')) {
      $('aboutCheckUpdateBtn').onclick = () => {
        if ($('aboutModal')) $('aboutModal').classList.add('hidden');
        checkAppUpdate({ silent: false });
      };
    }
    window.addEventListener('kotob:updateProgress', (e) => {
      let d = e && e.detail;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { d = null; } }
      if (!d || typeof d !== 'object') return;
      _updateProgressState = Object.assign({}, _updateProgressState, d);
      renderUpdateProgressUi();
      if (d.status === 'error' && d.error && d.error !== 'cancelled') {
        KTB.toast('تعذر تحميل التحديث: ' + d.error);
      }
    });
    if (state.autoUpdateMode !== 'manual') {
      setTimeout(() => { checkAppUpdate({ silent: true }); }, 3800);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
