(function () {
  const SB_CFG_KEY = 'midad_sb_cfg_v1';
  const SB_SESS_KEY = 'midad_sb_session_v1';
  const SB_PKCE_KEY = 'midad_sb_pkce_v1';
  const AUTH_META_KEY = 'midad_auth_meta_v1';
  const LOCAL_FRIENDS_KEY = 'midad_local_friends_v1';
  const CLOUD_FRIENDS_CACHE_KEY = 'midad_cloud_friends_cache_v1';
  const CHEERS_SENT_KEY = 'midad_cheers_sent_v1';
  const LOCAL_INBOX_KEY = 'midad_local_cheers_inbox_v1';
  const SEEN_CHEERS_KEY = 'midad_seen_cheers_v1';
  const NOTIFIED_CHEERS_KEY = 'midad_notified_cheers_v1';
  const DUO_STREAKS_KEY = 'midad_duo_streaks_v1';
  const FRIEND_MOODS_KEY = 'midad_friend_moods_v1';

  const FRIEND_MOODS = [
    { id: 'warm', label: 'ودي وداعم', icon: '🌿' },
    { id: 'competitive', label: 'تنافسي وحماسي', icon: '🔥' },
    { id: 'calm', label: 'هادئ وأدبي', icon: '📖' },
    { id: 'direct', label: 'مباشر ومختصر', icon: '⚡' },
  ];

  function KTB() { return window.KTB || null; }

  function loadJson(key, fallback) {
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.readPersistKv === 'function') {
        const nv = window.Native.readPersistKv('sc_' + key);
        if (nv && nv.length > 1) return JSON.parse(nv);
      }
    } catch (_) {}
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv('sc_' + key, raw);
          }
        } catch (_) {}
        return JSON.parse(raw);
      }
    } catch (_) {}
    return fallback;
  }

  function saveJson(key, val) {
    let raw = '';
    try { raw = JSON.stringify(val); } catch (_) { return; }
    try { localStorage.setItem(key, raw); } catch (_) {}
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv('sc_' + key, raw);
      }
    } catch (_) {}
  }

  function removeJson(key) {
    try { localStorage.removeItem(key); } catch (_) {}
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv('sc_' + key, '');
      }
    } catch (_) {}
  }

  function purgeLegacyDemoData() {
    try { removeJson(LOCAL_FRIENDS_KEY); } catch (_) {}
    try { removeJson(LOCAL_INBOX_KEY); } catch (_) {}
    try {
      const duo = loadJson(DUO_STREAKS_KEY, null);
      if (duo && typeof duo === 'object') {
        let changed = false;
        for (const k of Object.keys(duo)) {
          if (k.startsWith('sample_') || k.startsWith('loc_')) {
            delete duo[k];
            changed = true;
          }
        }
        if (changed) saveJson(DUO_STREAKS_KEY, duo);
      }
    } catch (_) {}
  }

  function todayDateKey(nowMs) {
    const d = new Date(Number(nowMs) || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function yesterdayDateKey(nowMs) {
    return todayDateKey((Number(nowMs) || Date.now()) - 86400000);
  }

  function loadHabitUnified() {
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.readPersistKv === 'function') {
        const nv = window.Native.readPersistKv('hb_wq_reading_habit_v1');
        if (nv && nv.length > 1) return JSON.parse(nv);
      }
    } catch (_) {}
    const v1 = loadJson('wq_reading_habit_v1', null);
    if (v1 && typeof v1 === 'object') return v1;
    const v2 = loadJson('wq_reading_habit_v2', null);
    if (v2 && typeof v2 === 'object') return v2;
    return {};
  }

  function saveHabitUnified(h) {
    if (!h || typeof h !== 'object') return;
    let raw = '';
    try { raw = JSON.stringify(h); } catch (_) { return; }
    try { localStorage.setItem('wq_reading_habit_v1', raw); } catch (_) {}
    try { localStorage.setItem('wq_reading_habit_v2', raw); } catch (_) {}
    try {
      if (typeof window.Native !== 'undefined' && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv('hb_wq_reading_habit_v1', raw);
      }
    } catch (_) {}
  }

  function normalizeSixDigitCode(raw) {
    const converted = String(raw || '')
      .replace(/[\u0660-\u0669]/g, ch => String(ch.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, ch => String(ch.charCodeAt(0) - 0x06F0))
      .trim();
    const urlMatch = converted.match(/[?&]code=(\d{6})\b/i);
    if (urlMatch && urlMatch[1]) return urlMatch[1];
    return converted.replace(/\D+/g, '');
  }

  function generateFriendCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  const DEFAULT_PRIVACY = {
    showCurrentBook: true,
    showDailyProgress: true,
    showStreak: true,
    showInLeague: true,
    showShelfReading: true,
    showShelfRead: true,
    showShelfWant: true,
    showAvatar: true,
    allowInteractions: true,
  };

  function getPrivacySettings(metaOverride) {
    const m = metaOverride || getAuthMeta();
    const raw = (m && m.privacy && typeof m.privacy === 'object') ? m.privacy : null;
    const legacyShare = !m || m.shareLibrary !== false;
    const out = Object.assign({}, DEFAULT_PRIVACY);
    if (!raw && !legacyShare) {
      out.showShelfReading = false;
      out.showShelfRead = false;
      out.showShelfWant = false;
    }
    if (raw) {
      for (const k of Object.keys(DEFAULT_PRIVACY)) {
        if (k in raw) out[k] = raw[k] !== false;
      }
    }
    return out;
  }

  function updatePrivacy(patch) {
    const cur = getPrivacySettings();
    const next = Object.assign({}, cur);
    if (patch && typeof patch === 'object') {
      for (const k of Object.keys(DEFAULT_PRIVACY)) {
        if (k in patch) next[k] = Boolean(patch[k]);
      }
    }
    const shareAny = Boolean(next.showShelfReading || next.showShelfRead || next.showShelfWant);
    saveAuthMeta({ privacy: next, shareLibrary: shareAny });
    syncProfileAndShelves().catch(() => {});
    return next;
  }

  function getAuthMeta() {
    const raw = loadJson(AUTH_META_KEY, null);
    if (raw && typeof raw === 'object') {
      if (!raw.friendCode || !/^\d{6}$/.test(String(raw.friendCode))) {
        raw.friendCode = generateFriendCode();
        saveJson(AUTH_META_KEY, raw);
      }
      return Object.assign({
        skipped: false,
        skippedAt: 0,
        friendCode: raw.friendCode,
        displayName: 'قارئ مداد',
        customDisplayName: false,
        statusBio: '',
        autoSync: true,
        shareLibrary: true,
        privacy: Object.assign({}, DEFAULT_PRIVACY),
        lastBackupAt: 0,
        lastRestoreAt: 0,
      }, raw);
    }
    const init = {
      skipped: false,
      skippedAt: 0,
      friendCode: generateFriendCode(),
      displayName: 'قارئ مداد',
      customDisplayName: false,
      statusBio: '',
      autoSync: true,
      shareLibrary: true,
      privacy: Object.assign({}, DEFAULT_PRIVACY),
      lastBackupAt: 0,
      lastRestoreAt: 0,
    };
    saveJson(AUTH_META_KEY, init);
    return init;
  }

  function saveAuthMeta(patch) {
    const next = Object.assign(getAuthMeta(), patch || {});
    saveJson(AUTH_META_KEY, next);
    return next;
  }

  const DEFAULT_SUPABASE_CONFIG = {
    url: 'https://qfatpgjvirsrnnoleaot.supabase.co',
    anonKey: 'sb_publishable_FwPY9kx4ym5NV0Wnw1KQGw_Eh5W3i6J',
  };

  function getSupabaseConfig() {
    const injected = (window.MIDAD_SUPABASE_CONFIG && typeof window.MIDAD_SUPABASE_CONFIG === 'object')
      ? window.MIDAD_SUPABASE_CONFIG
      : null;
    const saved = loadJson(SB_CFG_KEY, {}) || {};
    const url = String(saved.url || (injected && injected.url) || DEFAULT_SUPABASE_CONFIG.url || '').trim().replace(/\/+$/, '');
    const anonKey = String(saved.anonKey || (injected && injected.anonKey) || DEFAULT_SUPABASE_CONFIG.anonKey || '').trim();
    return { url, anonKey };
  }

  function saveSupabaseConfig(url, anonKey) {
    const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
    const cleanKey = String(anonKey || '').trim();
    saveJson(SB_CFG_KEY, { url: cleanUrl, anonKey: cleanKey });
    pushAuthToNative();
    return { url: cleanUrl, anonKey: cleanKey };
  }

  function pushAuthToNative(sessOverride) {
    const ktb = KTB();
    if (!ktb || !ktb.syncSocialAuth) return;
    const cfg = getSupabaseConfig();
    const sess = sessOverride !== undefined ? sessOverride : getSession();
    const meta = getAuthMeta();
    if (!sess || !sess.accessToken || !sess.user || !sess.user.id) {
      ktb.syncSocialAuth({
        sbUrl: cfg.url || '',
        sbAnonKey: cfg.anonKey || '',
        signedOut: true,
      });
      return;
    }
    const cached = loadJson(CLOUD_FRIENDS_CACHE_KEY, null);
    const friendsCount = (cached && String(cached.userId) === String(sess.user.id) && Array.isArray(cached.friends))
      ? cached.friends.length
      : -1;
    ktb.syncSocialAuth({
      sbUrl: cfg.url || '',
      sbAnonKey: cfg.anonKey || '',
      userId: sess.user.id,
      accessToken: sess.accessToken,
      refreshToken: sess.refreshToken || '',
      expiresAt: Number(sess.expiresAt || 0),
      displayName: meta.displayName || (sess.user && sess.user.name) || 'قارئ مداد',
      friendsCount,
      signedOut: false,
    });
  }

  function isCloudConfigured() {
    const c = getSupabaseConfig();
    return Boolean(c.url && /^https:\/\/[a-z0-9.-]+/i.test(c.url) && c.anonKey && c.anonKey.length > 16);
  }

  function getSession() {
    const s = loadJson(SB_SESS_KEY, null);
    if (!s || !s.accessToken || !s.user || !s.user.id) return null;
    try {
      const ktb = KTB();
      if (ktb && ktb.getNativeSocialTokens) {
        const nt = ktb.getNativeSocialTokens();
        if (nt && String(nt.userId || '') === String(s.user.id) && nt.accessToken
            && Number(nt.expiresAt || 0) > Number(s.expiresAt || 0)) {
          s.accessToken = String(nt.accessToken);
          if (nt.refreshToken) s.refreshToken = String(nt.refreshToken);
          s.expiresAt = Number(nt.expiresAt);
          saveJson(SB_SESS_KEY, s);
        }
      }
    } catch (_) {}
    return s;
  }

  function getAuthState() {
    const sess = getSession();
    const meta = getAuthMeta();
    const priv = getPrivacySettings(meta);
    const resolvedName = (meta.customDisplayName && meta.displayName)
      ? meta.displayName
      : ((meta.displayName && meta.displayName !== 'قارئ مداد')
        ? meta.displayName
        : ((sess && sess.user && sess.user.name) || 'قارئ مداد'));
    return {
      signedIn: Boolean(sess),
      skipped: Boolean(meta.skipped),
      cloudConfigured: isCloudConfigured(),
      user: sess ? sess.user : null,
      friendCode: meta.friendCode,
      displayName: resolvedName,
      customDisplayName: Boolean(meta.customDisplayName),
      statusBio: String(meta.statusBio || ''),
      autoSync: meta.autoSync !== false,
      avatarUrl: (sess && sess.user && sess.user.avatarUrl) || '',
      shareLibrary: Boolean(priv.showShelfReading || priv.showShelfRead || priv.showShelfWant),
      privacy: priv,
      lastBackupAt: Number(meta.lastBackupAt || 0),
      lastRestoreAt: Number(meta.lastRestoreAt || 0),
    };
  }

  function shouldShowWelcomeAuth() {
    if (getSession()) return false;
    const meta = getAuthMeta();
    return !meta.skipped;
  }

  function markAuthSkipped() {
    return saveAuthMeta({ skipped: true, skippedAt: Date.now() });
  }

  let _refreshPromise = null;
  let _serverProfileVerifiedForUid = '';

  async function sbFetch(path, opts) {
    const cfg = getSupabaseConfig();
    if (!cfg.url || !cfg.anonKey) {
      throw new Error('لم يتم ربط مشروع Supabase بعد');
    }
    const o = opts || {};
    const sess = o.skipAuth ? null : getSession();
    const headers = Object.assign({
      'apikey': cfg.anonKey,
      'Content-Type': 'application/json',
    }, o.headers || {});
    if (sess && sess.accessToken) {
      headers['Authorization'] = 'Bearer ' + sess.accessToken;
    } else if (!o.noAnonBearer && /^eyJ/i.test(cfg.anonKey)) {
      headers['Authorization'] = 'Bearer ' + cfg.anonKey;
    }
    const bodyStr = o.body != null ? (typeof o.body === 'string' ? o.body : JSON.stringify(o.body)) : undefined;
    const ktb = KTB();
    if (ktb && ktb.isAndroid && ktb.isAndroid() && ktb.http) {
      const res = await ktb.http(cfg.url + path, {
        method: o.method || 'GET',
        payload: bodyStr || '',
        headers,
        priority: 'high',
        timeoutMs: 12000,
      });
      const code = Number((res && res.code) || 0);
      const text = String((res && res.body) || '');
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch (_) {}
      if (code === 401 && !o.skipAuth && !o._retried401) {
        const refreshed = await refreshSessionForce();
        if (refreshed && refreshed.accessToken) {
          return sbFetch(path, Object.assign({}, o, { _retried401: true }));
        }
      }
      if (code < 200 || code >= 300) {
        const msg = (json && (json.error_description || json.message || json.msg || json.error))
          || (res && res.error)
          || (code > 0 ? ('HTTP ' + code) : 'تعذر الاتصال بالسحابة');
        const err = new Error(msg);
        err.status = code;
        throw err;
      }
      return json;
    }
    const res = await fetch(cfg.url + path, {
      method: o.method || 'GET',
      headers,
      body: bodyStr,
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (_) {}
    if (res.status === 401 && !o.skipAuth && !o._retried401) {
      const refreshed = await refreshSessionForce();
      if (refreshed && refreshed.accessToken) {
        return sbFetch(path, Object.assign({}, o, { _retried401: true }));
      }
    }
    if (!res.ok) {
      const msg = (json && (json.error_description || json.message || json.msg || json.error)) || ('HTTP ' + res.status);
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  function randomVerifier(len) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const arr = new Uint8Array(len || 56);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    let out = '';
    for (let i = 0; i < arr.length; i++) out += chars[arr[i] % chars.length];
    return out;
  }

  function base64UrlEncode(buf) {
    const bytes = new Uint8Array(buf);
    let str = '';
    for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function buildPkcePair() {
    const verifier = randomVerifier(56);
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const data = new TextEncoder().encode(verifier);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return { verifier, challenge: base64UrlEncode(digest), method: 'S256' };
    }
    return { verifier, challenge: verifier, method: 'plain' };
  }

  async function signInWithGoogle() {
    if (!isCloudConfigured()) {
      return { ok: false, needsSetup: true, message: 'أدخل رابط مشروع Supabase ومفتاح Anon Key أولاً لتفعيل دخول Google.' };
    }
    const cfg = getSupabaseConfig();
    const ktb = KTB();
    const isNative = Boolean(ktb && ktb.isAndroid && ktb.isAndroid());
    const redirectTo = isNative ? 'midad://auth/callback' : (location.origin + location.pathname);
    const pkce = await buildPkcePair();
    saveJson(SB_PKCE_KEY, { verifier: pkce.verifier, at: Date.now() });
    const authUrl = cfg.url + '/auth/v1/authorize?provider=google'
      + '&redirect_to=' + encodeURIComponent(redirectTo)
      + '&code_challenge=' + encodeURIComponent(pkce.challenge)
      + '&code_challenge_method=' + encodeURIComponent(pkce.method);
    if (ktb && ktb.openAuthBrowser) {
      ktb.openAuthBrowser(authUrl);
    } else {
      window.location.href = authUrl;
    }
    return { ok: true, redirected: true };
  }

  function normalizeUserFromAuth(u) {
    const meta = (u && u.user_metadata) || {};
    const name = meta.full_name || meta.name || (u && u.email ? String(u.email).split('@')[0] : 'قارئ مداد');
    return {
      id: u.id,
      email: u.email || '',
      name,
      avatarUrl: meta.avatar_url || meta.picture || '',
    };
  }

  async function handleOAuthCallbackUrl(rawUrl) {
    const raw = String(rawUrl || '');
    if (!raw || (!raw.includes('code=') && !raw.includes('access_token='))) return { ok: false };
    if (!isCloudConfigured()) return { ok: false, message: 'إعدادات Supabase غير مكتملة' };

    let code = '';
    let hashAccess = '';
    let hashRefresh = '';
    let hashExpires = 3600;
    try {
      const u = new URL(raw.startsWith('midad://') ? raw.replace('midad://', 'https://midad.local/') : raw);
      code = u.searchParams.get('code') || '';
      const hashStr = u.hash ? u.hash.replace(/^#/, '') : '';
      if (hashStr) {
        const hp = new URLSearchParams(hashStr);
        hashAccess = hp.get('access_token') || '';
        hashRefresh = hp.get('refresh_token') || '';
        hashExpires = Number(hp.get('expires_in') || 3600);
      }
    } catch (_) {
      return { ok: false };
    }

    let tok = null;
    if (code) {
      const pkce = loadJson(SB_PKCE_KEY, null);
      const verifier = (pkce && pkce.verifier) || '';
      tok = await sbFetch('/auth/v1/token?grant_type=pkce', {
        method: 'POST',
        skipAuth: true,
        body: { auth_code: code, code_verifier: verifier },
      });
      localStorage.removeItem(SB_PKCE_KEY);
    } else if (hashAccess) {
      tok = { access_token: hashAccess, refresh_token: hashRefresh, expires_in: hashExpires };
    }
    if (!tok || !tok.access_token) return { ok: false };

    let userObj = tok.user;
    if (!userObj || !userObj.id) {
      userObj = await sbFetch('/auth/v1/user', {
        headers: { 'Authorization': 'Bearer ' + tok.access_token },
      });
    }
    if (!userObj || !userObj.id) return { ok: false };

    const session = {
      accessToken: tok.access_token,
      refreshToken: tok.refresh_token || '',
      expiresAt: Date.now() + (Number(tok.expires_in || 3600) * 1000) - 60000,
      user: normalizeUserFromAuth(userObj),
    };
    saveJson(SB_SESS_KEY, session);
    const curMeta = getAuthMeta();
    const metaPatch = { skipped: true };
    if (!curMeta.customDisplayName && session.user.name) {
      metaPatch.displayName = session.user.name;
    }
    saveAuthMeta(metaPatch);
    pushAuthToNative(session);
    return { ok: true, user: session.user };
  }

  async function refreshSessionForce() {
    if (_refreshPromise) return _refreshPromise;
    _refreshPromise = (async () => {
      const sess = getSession();
      if (!sess || !sess.refreshToken) return null;
      try {
        const tok = await sbFetch('/auth/v1/token?grant_type=refresh_token', {
          method: 'POST',
          skipAuth: true,
          body: { refresh_token: sess.refreshToken },
        });
        if (tok && tok.access_token) {
          const updated = Object.assign({}, sess, {
            accessToken: tok.access_token,
            refreshToken: tok.refresh_token || sess.refreshToken,
            expiresAt: Date.now() + (Number(tok.expires_in || 3600) * 1000) - 60000,
            user: (tok.user && tok.user.id) ? normalizeUserFromAuth(tok.user) : sess.user,
          });
          saveJson(SB_SESS_KEY, updated);
          pushAuthToNative(updated);
          return updated;
        }
      } catch (e) {
        const st = Number((e && e.status) || 0);
        if (st === 400 || st === 401 || st === 403) {
          signOut();
          return null;
        }
      }
      return null;
    })();
    try {
      return await _refreshPromise;
    } finally {
      _refreshPromise = null;
    }
  }

  async function ensureValidSession() {
    const sess = getSession();
    if (!sess) return null;
    if (!sess.expiresAt || Date.now() < sess.expiresAt || !sess.refreshToken) return sess;
    const refreshed = await refreshSessionForce();
    if (refreshed) return refreshed;
    return getSession();
  }

  function signOut() {
    _serverProfileVerifiedForUid = '';
    removeJson(SB_SESS_KEY);
    removeJson(CLOUD_FRIENDS_CACHE_KEY);
    removeJson(NOTIFIED_CHEERS_KEY);
    removeJson(SEEN_CHEERS_KEY);
    pushAuthToNative(null);
    return getAuthState();
  }

  function computeWeekPagesFromHabit(habit) {
    const hist = (habit && habit.dailyHistory) || {};
    let total = 0;
    const now = Date.now();
    for (let i = 0; i < 7; i++) {
      const k = todayDateKey(now - (i * 86400000));
      total += Math.max(0, Number(hist[k] || 0));
    }
    return total;
  }

  function buildRichShelfItems(extra) {
    const shelfMap = (extra && extra.bookShelfMap) || loadJson('wq_book_shelf_v1', {}) || {};
    const bookMap = (extra && extra.bookMap) || null;
    const progMap = (extra && extra.readProgressMap) || loadJson('wq_read_progress', {}) || {};
    const ratingsMap = loadJson('wq_rec_ratings', {}) || {};
    const rows = [];
    for (const [bid, shelf] of Object.entries(shelfMap)) {
      if (!['reading', 'read', 'want'].includes(shelf)) continue;
      let bObj = bookMap && typeof bookMap.get === 'function' ? bookMap.get(bid) : null;
      if (!bObj && extra && Array.isArray(extra.knownBooks)) {
        bObj = extra.knownBooks.find(x => x && x.id === bid) || null;
      }
      const pEntry = progMap[bid] || (bObj && bObj.localUri && progMap[bObj.localUri]) || null;
      const pct = shelf === 'read' ? 100 : Math.min(99, Math.max(0, Number((pEntry && pEntry.pct) || 0)));
      const rObj = ratingsMap[bid] || null;
      rows.push({
        id: String(bid),
        shelf,
        title: (bObj && bObj.title) ? String(bObj.title) : String(bid).replace(/^[a-z]+_/, ''),
        author: (bObj && bObj.author) ? String(bObj.author) : '',
        cover: (bObj && bObj.cover) ? String(bObj.cover) : '',
        pages: Number((bObj && bObj.pages) || 0) || 0,
        pct,
        rating: Number((rObj && rObj.rating) || (bObj && bObj.grRating) || 0) || 0,
      });
    }
    return rows.slice(0, 120);
  }

  function collectUserSnapshot(extra) {
    const habit = loadHabitUnified();
    const shelfRows = buildRichShelfItems(extra);
    return {
      version: 2,
      capturedAt: Date.now(),
      authMeta: getAuthMeta(),
      habit,
      shelves: loadJson('wq_book_shelf_v1', {}) || {},
      shelfBooksMeta: loadJson('wq_shelf_books_meta_v1', {}) || {},
      shelfBooks: shelfRows,
      liked: loadJson('wq_liked', []) || [],
      bookmarks: loadJson('wq_bookmarks', []) || [],
      libFolders: loadJson('wq_lib_folders', []) || [],
      readProgress: loadJson('wq_read_progress', {}) || {},
      taste: loadJson('wq_taste', null),
      prefs: {
        theme: localStorage.getItem('wq_theme') || 'sepia',
        accent: localStorage.getItem('wq_accent') || 'emerald',
        prefLang: localStorage.getItem('wq_pref_lang') || 'both',
        prefFmt: localStorage.getItem('wq_pref_format') || localStorage.getItem('wq_pref_fmt') || 'pdf',
        prefCats: loadJson('wq_pref_cats', []) || [],
      },
    };
  }

  function mergeUniqueBookLists(localArr, remoteArr, maxLen) {
    const out = [];
    const seen = new Set();
    for (const src of [localArr, remoteArr]) {
      if (!Array.isArray(src)) continue;
      for (const item of src) {
        if (!item) continue;
        const k = String(item.id || item.title || '').trim().toLowerCase();
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(item);
        if (out.length >= (maxLen || 160)) return out;
      }
    }
    return out;
  }

  function applySnapshotToLocal(snap, opts) {
    if (!snap || typeof snap !== 'object') return false;
    const merge = !opts || opts.merge !== false;
    if (snap.habit && typeof snap.habit === 'object') {
      if (merge) {
        const curH = loadHabitUnified();
        const mergedHist = Object.assign({}, curH.dailyHistory || {});
        if (snap.habit.dailyHistory && typeof snap.habit.dailyHistory === 'object') {
          for (const [d, pg] of Object.entries(snap.habit.dailyHistory)) {
            mergedHist[d] = Math.max(Number(mergedHist[d] || 0), Number(pg || 0));
          }
        }
        const mergedH = Object.assign({}, snap.habit, curH, {
          dailyHistory: mergedHist,
          streak: Math.max(Number(curH.streak || 0), Number(snap.habit.streak || 0)),
          longestStreak: Math.max(Number(curH.longestStreak || 0), Number(snap.habit.longestStreak || 0)),
        });
        saveHabitUnified(mergedH);
      } else {
        saveHabitUnified(snap.habit);
      }
    }
    if (snap.shelves && typeof snap.shelves === 'object') {
      const nextSh = merge ? Object.assign({}, snap.shelves, loadJson('wq_book_shelf_v1', {}) || {}) : snap.shelves;
      saveJson('wq_book_shelf_v1', nextSh);
    }
    if (snap.shelfBooksMeta && typeof snap.shelfBooksMeta === 'object') {
      const nextMeta = merge ? Object.assign({}, snap.shelfBooksMeta, loadJson('wq_shelf_books_meta_v1', {}) || {}) : snap.shelfBooksMeta;
      saveJson('wq_shelf_books_meta_v1', nextMeta);
    }
    if (Array.isArray(snap.liked)) {
      const nextLiked = merge ? mergeUniqueBookLists(loadJson('wq_liked', []) || [], snap.liked, 160) : snap.liked;
      saveJson('wq_liked', nextLiked);
    }
    if (Array.isArray(snap.bookmarks)) {
      const nextBm = merge ? mergeUniqueBookLists(loadJson('wq_bookmarks', []) || [], snap.bookmarks, 160) : snap.bookmarks;
      saveJson('wq_bookmarks', nextBm);
    }
    if (Array.isArray(snap.libFolders)) {
      const nextF = merge ? mergeUniqueBookLists(loadJson('wq_lib_folders', []) || [], snap.libFolders, 80) : snap.libFolders;
      saveJson('wq_lib_folders', nextF);
    }
    if (snap.readProgress && typeof snap.readProgress === 'object') {
      if (merge) {
        const curP = loadJson('wq_read_progress', {}) || {};
        const mergedP = Object.assign({}, curP);
        for (const [k, rp] of Object.entries(snap.readProgress)) {
          if (!rp) continue;
          const prev = mergedP[k];
          if (!prev || Number(rp.pct || 0) > Number(prev.pct || 0) || Number(rp.page || 0) > Number(prev.page || 0)) {
            mergedP[k] = rp;
          }
        }
        saveJson('wq_read_progress', mergedP);
      } else {
        saveJson('wq_read_progress', snap.readProgress);
      }
    }
    if (snap.prefs && typeof snap.prefs === 'object') {
      if (snap.prefs.theme) localStorage.setItem('wq_theme', snap.prefs.theme);
      if (snap.prefs.accent) localStorage.setItem('wq_accent', snap.prefs.accent);
      if (snap.prefs.prefLang) localStorage.setItem('wq_pref_lang', snap.prefs.prefLang);
      if (snap.prefs.prefFmt) {
        localStorage.setItem('wq_pref_fmt', snap.prefs.prefFmt);
        localStorage.setItem('wq_pref_format', snap.prefs.prefFmt);
      }
      if (Array.isArray(snap.prefs.prefCats)) saveJson('wq_pref_cats', snap.prefs.prefCats);
    }
    if (snap.authMeta && typeof snap.authMeta === 'object') {
      const restoredCode = normalizeSixDigitCode(snap.authMeta.friendCode);
      const curMeta = getAuthMeta();
      const restoredPriv = snap.authMeta.privacy && typeof snap.authMeta.privacy === 'object'
        ? getPrivacySettings({ privacy: snap.authMeta.privacy, shareLibrary: snap.authMeta.shareLibrary })
        : getPrivacySettings({ shareLibrary: snap.authMeta.shareLibrary });
      saveAuthMeta({
        friendCode: /^\d{6}$/.test(restoredCode) ? restoredCode : curMeta.friendCode,
        displayName: snap.authMeta.displayName || curMeta.displayName,
        customDisplayName: typeof snap.authMeta.customDisplayName === 'boolean' ? snap.authMeta.customDisplayName : curMeta.customDisplayName,
        statusBio: snap.authMeta.statusBio != null ? String(snap.authMeta.statusBio).slice(0, 60) : (curMeta.statusBio || ''),
        autoSync: typeof snap.authMeta.autoSync === 'boolean' ? snap.authMeta.autoSync : (curMeta.autoSync !== false),
        shareLibrary: Boolean(restoredPriv.showShelfReading || restoredPriv.showShelfRead || restoredPriv.showShelfWant),
        privacy: restoredPriv,
        lastRestoreAt: Date.now(),
      });
    } else {
      saveAuthMeta({ lastRestoreAt: Date.now() });
    }
    return true;
  }

  function exportBackupJson(extra) {
    return JSON.stringify(collectUserSnapshot(extra), null, 2);
  }

  function importBackupJson(rawText, opts) {
    try {
      const parsed = JSON.parse(String(rawText || '').trim());
      if (!parsed || typeof parsed !== 'object' || (!parsed.shelves && !parsed.liked && !parsed.habit && !parsed.readProgress)) {
        return { ok: false, message: 'صيغة كود النسخة الاحتياطية غير صالحة' };
      }
      applySnapshotToLocal(parsed, opts);
      return { ok: true };
    } catch (_) {
      return { ok: false, message: 'تعذر قراءة كود النسخة الاحتياطية — تأكد من نسخه كاملاً' };
    }
  }

  let _profileSyncPromise = null;

  async function ensureMyProfileSynced(extra) {
    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) return { ok: false, offline: true, reason: 'not_signed_in' };
    if (_profileSyncPromise) return _profileSyncPromise;
    _profileSyncPromise = (async () => {
      let meta = getAuthMeta();
      if (_serverProfileVerifiedForUid !== sess.user.id) {
        try {
          const existing = await sbFetch('/rest/v1/midad_profiles?id=eq.' + encodeURIComponent(sess.user.id) + '&select=id,friend_code,display_name&limit=1');
          if (Array.isArray(existing) && existing.length && existing[0]) {
            const sc = String(existing[0].friend_code || '').trim();
            if (/^\d{6}$/.test(sc) && sc !== meta.friendCode) {
              meta = saveAuthMeta({ friendCode: sc });
            }
          }
          _serverProfileVerifiedForUid = sess.user.id;
        } catch (_) {}
      }

      const priv = getPrivacySettings(meta);
      const resolvedName = getAuthState().displayName;
      const habit = loadHabitUnified();
      const todayKey = todayDateKey();
      const todayPages = Math.max(0, Number((habit.dailyHistory || {})[todayKey] || 0));
      const weekPages = computeWeekPagesFromHabit(habit);
      const goal = Math.max(1, Number(habit.dailyGoalPages || 15));
      const bookTotal = Math.max(1, Number(habit.lastBookTotal || 1));
      const bookPage = Math.max(0, Math.min(bookTotal, Number(habit.lastBookPage || 0)));
      const bookPct = (bookPage > 0 && bookTotal > 1) ? Math.min(99, Math.round((bookPage * 100) / bookTotal)) : 0;
      const shareAnyShelf = Boolean(priv.showShelfReading || priv.showShelfRead || priv.showShelfWant);

      const buildPayload = (fCode) => ({
        id: sess.user.id,
        friend_code: fCode,
        display_name: resolvedName,
        avatar_url: priv.showAvatar ? (sess.user.avatarUrl || '') : '',
        daily_goal: goal,
        today_date: todayKey,
        today_pages: priv.showDailyProgress ? todayPages : 0,
        week_pages: (priv.showDailyProgress && priv.showInLeague) ? weekPages : 0,
        streak: priv.showStreak ? Number(habit.streak || 0) : 0,
        longest_streak: priv.showStreak ? Number(habit.longestStreak || 0) : 0,
        current_book_title: priv.showCurrentBook ? (habit.lastBookTitle || '') : '',
        current_book_page: priv.showCurrentBook ? bookPage : 0,
        current_book_total: priv.showCurrentBook ? bookTotal : 0,
        current_book_pct: priv.showCurrentBook ? bookPct : 0,
        share_library: shareAnyShelf,
        updated_at: new Date().toISOString(),
      });

      try {
        await sbFetch('/rest/v1/midad_profiles?on_conflict=id', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
          body: buildPayload(meta.friendCode),
        });
      } catch (e) {
        if (Number((e && e.status) || 0) === 409) {
          const freshCode = generateFriendCode();
          meta = saveAuthMeta({ friendCode: freshCode });
          await sbFetch('/rest/v1/midad_profiles?on_conflict=id', {
            method: 'POST',
            headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
            body: buildPayload(freshCode),
          });
        } else {
          throw e;
        }
      }
      _serverProfileVerifiedForUid = sess.user.id;
      return { ok: true, friendCode: getAuthMeta().friendCode };
    })();
    try {
      return await _profileSyncPromise;
    } finally {
      _profileSyncPromise = null;
    }
  }

  async function syncProfileAndShelves(extra) {
    const profRes = await ensureMyProfileSynced(extra);
    if (!profRes || !profRes.ok) return profRes || { ok: false, offline: true };
    const sess = await ensureValidSession();
    if (!sess) return profRes;
    const meta = getAuthMeta();
    const priv = getPrivacySettings(meta);
    try {
      const shelfItems = buildRichShelfItems(extra)
        .filter(item => (
          (item.shelf === 'reading' && priv.showShelfReading)
          || (item.shelf === 'read' && priv.showShelfRead)
          || (item.shelf === 'want' && priv.showShelfWant)
        ))
        .map(item => Object.assign({}, item, {
          user_id: sess.user.id,
          updated_at: new Date().toISOString(),
        }));
      await sbFetch('/rest/v1/midad_shelves?user_id=eq.' + encodeURIComponent(sess.user.id), { method: 'DELETE' });
      if (shelfItems.length) {
        await sbFetch('/rest/v1/midad_shelves?on_conflict=user_id,id', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: shelfItems,
        });
      }
    } catch (_) {}
    return { ok: true, friendCode: profRes.friendCode };
  }

  async function backupToCloud(extra) {
    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return { ok: false, message: 'سجّل بحساب Google أولاً لرفع النسخة الاحتياطية إلى السحابة' };
    }
    await ensureMyProfileSynced(extra).catch(() => {});
    const snap = collectUserSnapshot(extra);
    await sbFetch('/rest/v1/midad_user_backups?on_conflict=user_id', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates' },
      body: {
        user_id: sess.user.id,
        payload: snap,
        updated_at: new Date().toISOString(),
      },
    });
    await syncProfileAndShelves(extra);
    const now = Date.now();
    saveAuthMeta({ lastBackupAt: now });
    return { ok: true, at: now, count: (snap.shelfBooks || []).length };
  }

  async function restoreFromCloud() {
    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return { ok: false, message: 'سجّل بحساب Google أولاً للاستعادة من السحابة' };
    }
    const rows = await sbFetch('/rest/v1/midad_user_backups?user_id=eq.' + encodeURIComponent(sess.user.id) + '&select=payload,updated_at&limit=1');
    if (!Array.isArray(rows) || !rows.length || !rows[0].payload) {
      return { ok: false, empty: true, message: 'لا توجد نسخة احتياطية محفوظة لهذا الحساب بعد' };
    }
    applySnapshotToLocal(rows[0].payload);
    return { ok: true, payload: rows[0].payload, updatedAt: rows[0].updated_at };
  }

  function getCheerMapToday() {
    return loadJson(CHEERS_SENT_KEY, {}) || {};
  }

  function getFriendMood(friendId) {
    const id = String(friendId || '').trim();
    if (!id) return 'warm';
    const map = loadJson(FRIEND_MOODS_KEY, {}) || {};
    const m = String(map[id] || 'warm');
    return FRIEND_MOODS.some(x => x.id === m) ? m : 'warm';
  }

  function setFriendMood(friendId, moodId) {
    const id = String(friendId || '').trim();
    const valid = FRIEND_MOODS.some(x => x.id === moodId) ? moodId : 'warm';
    if (!id) return valid;
    const map = loadJson(FRIEND_MOODS_KEY, {}) || {};
    map[id] = valid;
    saveJson(FRIEND_MOODS_KEY, map);
    return valid;
  }

  function normalizeLimitSlot(kind) {
    const k = String(kind || 'cheer');
    if (k === 'celebrate' || k === 'cheer' || k === 'wird_cheer' || k === 'duo_celebrate' || k === 'fire' || k === 'coffee') {
      return 'celebrate';
    }
    if (k === 'nudge' || k === 'book_rec' || k === 'lib_remind' || k === 'daily_msg') {
      return k;
    }
    return k;
  }

  function hasSentInteractionToday(friendId, kind) {
    const map = getCheerMapToday();
    const fid = String(friendId || '');
    const today = todayDateKey();
    const slot = normalizeLimitSlot(kind);
    return Boolean(map[fid + '|' + today + '|' + slot] || map[fid + '|' + today + '|' + String(kind || '')]);
  }

  function joinArabicTitles(books) {
    const wrapped = (books || []).map(b => '«' + String(b.title || '').trim() + '»');
    if (!wrapped.length) return '';
    if (wrapped.length === 1) {
      const a = books[0] && books[0].author ? (' — ' + String(books[0].author).trim()) : '';
      return wrapped[0] + a;
    }
    if (wrapped.length === 2) return wrapped[0] + ' و' + wrapped[1];
    return wrapped.slice(0, -1).join('، ') + ' و' + wrapped[wrapped.length - 1];
  }

  function buildInteractionMessage(kKey, moodId, customPayload, booksList) {
    const m = FRIEND_MOODS.some(x => x.id === moodId) ? moodId : 'warm';
    if (kKey === 'duo_celebrate') {
      if (m === 'competitive') return '🔥 إنجاز مشترك رائع اليوم! حافظ على هذا الإيقاع القوي ولنواصل السلسلة غداً.';
      if (m === 'calm') return '✨ ما أجمل أن نختم ورد القراءة اليوم معاً — صفحات هادئة تبقى في الذاكرة.';
      if (m === 'direct') return '✓ تم إنجاز ورد اليوم لكلا الطرفين — السلسلة المشتركة مستمرة.';
      return '🎉 أحسنت! أنجزنا ورد القراءة اليوم معاً — استمرارنا المشترك يثمر يوماً بعد يوم.';
    }
    if (kKey === 'wird_cheer') {
      if (m === 'competitive') return '🔥 أتممت ورد اليوم بالفعل — حان دورك الآن لإكمال صفحاتك والحفاظ على التحدي!';
      if (m === 'calm') return '📖 فرغتُ للتو من قراءة وردي اليوم؛ أتمنى لك جلسة قراءة هادئة وممتعة.';
      if (m === 'direct') return '⚡ أنهيت وردي اليوم — بانتظار إكمالك لوردك اليومي.';
      return '🌿 أنهيت وردي اليوم وأشجّعك على إكمال وردك لتستمر سلسلتنا المشتركة معاً.';
    }
    if (kKey === 'nudge') {
      if (m === 'competitive') return '⏰ وقت التحدي! لم يكتمل وردك اليوم بعد — افتح كتابك وحافظ على السلسلة.';
      if (m === 'calm') return '📖 وقفة هادئة مع كتابك اليوم تمنحك صفاءً وتكمل وردك بسلاسة.';
      if (m === 'direct') return '⏰ تذكير بورد القراءة اليومي قبل نهاية اليوم.';
      return '⏰ تذكير لطيف: لا تنسَ ورد القراءة اليوم، فدقائق قليلة تصنع فرقاً كبيراً.';
    }
    if (kKey === 'book_rec') {
      const list = Array.isArray(booksList) ? booksList : [];
      const joined = joinArabicTitles(list);
      const plural = list.length > 1;
      if (m === 'competitive') {
        return (plural ? '🎁 تحدي القراءة القادم — أنصحك بتحميل وقراءة: ' : '🎁 تحدي القراءة القادم — أنصحك بتحميل وقراءة كتاب: ') + joined;
      }
      if (m === 'calm') {
        return (plural ? '📚 مجموعة قراءات هادئة أرشّحها لك: ' : '📚 قراءة ماتعة أرشّحها لك: ') + joined;
      }
      if (m === 'direct') {
        return (plural ? '📚 ترشيح كتب للقراءة: ' : '📚 ترشيح كتاب للقراءة: ') + joined;
      }
      return (plural ? '🎁 يرشّح لك تحميل وقراءة هذه الكتب: ' : '🎁 يرشّح لك تحميل وقراءة كتاب: ') + joined;
    }
    if (kKey === 'lib_remind' && customPayload && customPayload.title) {
      const bt = '«' + String(customPayload.title).trim() + '»';
      if (m === 'competitive') return '📖 لا تدع كتاب ' + bt + ' ينتظر في مكتبتك — افتحه الآن وتقدّم في التحدي!';
      if (m === 'calm') return '📖 يذكّرك بكتاب في مكتبتك: ' + bt + ' — صفحات هادئة بانتظارك اليوم.';
      if (m === 'direct') return '📖 تذكير بكتاب في مكتبتك: ' + bt;
      return '📖 يذكّرك بكتاب في مكتبتك: ' + bt + ' — استكمل قراءته اليوم!';
    }
    if (kKey === 'daily_msg' && customPayload && customPayload.text) {
      const cleanTxt = String(customPayload.text).trim().replace(/[«»]/g, '"').slice(0, 120);
      if (m === 'competitive') return '✉️ رسالة تحفيز: ' + cleanTxt;
      if (m === 'calm') return '✉️ كلمة هادئة: ' + cleanTxt;
      if (m === 'direct') return '✉️ رسالة: ' + cleanTxt;
      return '✉️ رسالة ودّية: ' + cleanTxt;
    }
    if (m === 'competitive') return '🔥 أداء رائع في القراءة اليوم! واصل التقدم نحو الصدارة.';
    if (m === 'calm') return '✨ خطوة طيبة بين السطور اليوم — قراءة مثمرة وهادئة.';
    if (m === 'direct') return '👏 تقدّم ممتاز في ورد القراءة اليوم، استمر.';
    return '👏 أحسنت الالتزام بالقراءة اليوم! استمر في هذا التقدم الجميل.';
  }

  async function sendInteraction(friend, kind, customPayload) {
    if (!friend || !friend.id) return { ok: false, error: 'بيانات الصديق غير مكتملة' };
    const kKey = String(kind || 'cheer');
    const slot = normalizeLimitSlot(kKey);
    const dbKind = (kKey === 'nudge' || kKey === 'lib_remind') ? 'nudge' : 'cheer';

    if (hasSentInteractionToday(friend.id, kKey)) {
      const alreadyMsg = slot === 'book_rec'
        ? 'أرسلت ترشيح كتب لهذا الصديق اليوم بالفعل (مرة واحدة يومياً)'
        : (slot === 'daily_msg'
          ? 'أرسلت رسالتك اليومية لهذا الصديق اليوم بالفعل (رسالة واحدة يومياً)'
          : (slot === 'nudge'
            ? 'أرسلت تذكيراً لهذا الصديق اليوم بالفعل'
            : (slot === 'lib_remind'
              ? 'أرسلت تذكيراً بكتاب من مكتبته اليوم بالفعل'
              : 'أرسلت احتفالاً أو تشجيعاً لهذا الصديق اليوم بالفعل (مرة واحدة يومياً)')));
      return { ok: false, alreadySent: true, kind: kKey, error: alreadyMsg };
    }

    let booksList = [];
    if (kKey === 'book_rec') {
      const rawBooks = (customPayload && Array.isArray(customPayload.books) && customPayload.books.length)
        ? customPayload.books
        : ((customPayload && customPayload.title) ? [{ title: customPayload.title, author: customPayload.author || '' }] : []);
      const seenT = new Set();
      for (const b of rawBooks) {
        const t = String((b && b.title) || '').trim();
        if (!t) continue;
        const k = t.toLowerCase();
        if (seenT.has(k)) continue;
        seenT.add(k);
        booksList.push({ title: t, author: String((b && b.author) || '').trim() });
        if (booksList.length >= 4) break;
      }
      if (!booksList.length) {
        return { ok: false, kind: kKey, error: 'اختر كتاباً واحداً على الأقل للترشيح' };
      }
    }

    if (kKey === 'daily_msg') {
      const txt = String((customPayload && customPayload.text) || '').trim();
      if (txt.length < 2) {
        return { ok: false, kind: kKey, error: 'اكتب رسالة قصيرة واضحة قبل الإرسال' };
      }
    }

    const moodId = getFriendMood(friend.id);
    const msg = buildInteractionMessage(kKey, moodId, customPayload, booksList);

    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return { ok: false, kind: kKey, error: 'سجّل الدخول بحساب Google أولاً للتفاعل مع أصدقائك' };
    }
    let inserted = null;
    try {
      const res = await sbFetch('/rest/v1/midad_cheers', {
        method: 'POST',
        headers: { 'Prefer': 'return=representation' },
        body: {
          from_user_id: sess.user.id,
          to_user_id: friend.id,
          kind: dbKind,
          message: msg,
        },
      });
      inserted = Array.isArray(res) ? res[0] : res;
      if (!inserted || !inserted.id) {
        throw new Error('لم يتم تأكيد حفظ الرسالة على الخادم');
      }
      pushAuthToNative(sess);
    } catch (e) {
      return { ok: false, kind: kKey, error: (e && e.message) || 'تعذر إرسال الإشعار لصديقك عبر السحابة' };
    }
    const map = getCheerMapToday();
    map[String(friend.id) + '|' + todayDateKey() + '|' + slot] = true;
    saveJson(CHEERS_SENT_KEY, map);
    return { ok: true, id: inserted.id, kind: kKey, slot, message: msg };
  }

  function evaluateDuoStreak(meStats, friend) {
    const today = todayDateKey();
    const yesterday = yesterdayDateKey();
    const myGoal = Math.max(1, Number((meStats && meStats.dailyGoal) || 15));
    const meDone = Number((meStats && meStats.todayPages) || 0) >= myGoal;
    const fGoal = Math.max(1, Number((friend && friend.dailyGoal) || 15));
    const friendDone = Number((friend && friend.todayPages) || 0) >= fGoal;
    const fid = String((friend && friend.id) || '');
    const store = loadJson(DUO_STREAKS_KEY, {}) || {};
    const prev = (fid && store[fid]) ? store[fid] : { streak: 0, longest: 0, lastBothDate: '' };
    let next = Object.assign({ streak: 0, longest: 0, lastBothDate: '' }, prev);

    if (meDone && friendDone) {
      if (prev.lastBothDate === today) {
        next.streak = Math.max(1, Number(prev.streak || 1));
      } else if (prev.lastBothDate === yesterday) {
        next.streak = Math.max(1, Number(prev.streak || 0)) + 1;
        next.lastBothDate = today;
      } else {
        next.streak = 1;
        next.lastBothDate = today;
      }
      next.longest = Math.max(Number(next.longest || 0), next.streak);
      if (fid && (next.streak !== prev.streak || next.lastBothDate !== prev.lastBothDate)) {
        store[fid] = next;
        saveJson(DUO_STREAKS_KEY, store);
      }
    } else if (prev.lastBothDate !== today && prev.lastBothDate !== yesterday) {
      next.streak = 0;
    }

    return {
      duoStreak: Math.max(0, Number(next.streak || 0)),
      longestDuoStreak: Math.max(Number(next.longest || 0), Number(next.streak || 0)),
      meDone,
      friendDone,
      bothDoneToday: meDone && friendDone,
      waitingOnFriend: meDone && !friendDone,
      waitingOnMe: !meDone && friendDone,
    };
  }

  function normalizeFriendRow(p, shelvesArr) {
    const today = todayDateKey();
    const sameDay = p.today_date === today;
    const todayPages = sameDay ? Math.max(0, Number(p.today_pages || 0)) : 0;
    const name = p.display_name || 'قارئ مداد';
    const byShelf = { reading: [], read: [], want: [] };
    for (const s of (shelvesArr || [])) {
      if (s && byShelf[s.shelf]) byShelf[s.shelf].push(s);
    }
    return {
      id: p.id,
      friendCode: p.friend_code || '',
      name,
      avatarUrl: p.avatar_url || '',
      avatarText: name.slice(0, 2),
      dailyGoal: Math.max(1, Number(p.daily_goal || 15)),
      todayDate: today,
      todayPages,
      weekPages: Math.max(todayPages, Number(p.week_pages || 0)),
      streak: Math.max(0, Number(p.streak || 0)),
      currentBookTitle: p.current_book_title || '',
      currentBookPct: Number(p.current_book_pct || 0),
      shareLibrary: p.share_library !== false,
      shelves: byShelf,
      isSample: false,
    };
  }

  function getNotifiedCheersState() {
    const raw = loadJson(NOTIFIED_CHEERS_KEY, null);
    if (raw && typeof raw === 'object' && Array.isArray(raw.ids)) {
      return { initialized: Boolean(raw.initialized), ids: raw.ids };
    }
    return { initialized: false, ids: [] };
  }

  function markCheersNotified(ids) {
    const cur = getNotifiedCheersState();
    const next = Array.from(new Set([...(Array.isArray(ids) ? ids : []), ...(cur.ids || [])].filter(Boolean))).slice(0, 100);
    saveJson(NOTIFIED_CHEERS_KEY, { initialized: true, ids: next });
    const ktb = KTB();
    if (ktb && ktb.markCheerIdsSeenNative && next.length) {
      ktb.markCheerIdsSeenNative(next);
    }
    return next;
  }

  function getSeenCheersState() {
    const raw = loadJson(SEEN_CHEERS_KEY, null);
    if (raw && typeof raw === 'object' && Array.isArray(raw.ids)) {
      return { initialized: Boolean(raw.initialized), ids: raw.ids };
    }
    return { initialized: false, ids: [] };
  }

  function markAllCheersRead(ids) {
    const cur = getSeenCheersState();
    const next = Array.from(new Set([...(Array.isArray(ids) ? ids : []), ...(cur.ids || [])].filter(Boolean))).slice(0, 80);
    saveJson(SEEN_CHEERS_KEY, { initialized: true, ids: next });
    const ktb = KTB();
    if (ktb && ktb.markCheerIdsSeenNative && next.length) {
      ktb.markCheerIdsSeenNative(next);
    }
    return next;
  }

  function getUnreadCheersCount(incomingArr) {
    const arr = Array.isArray(incomingArr) ? incomingArr : [];
    const seen = new Set((getSeenCheersState().ids || []).map(String));
    return arr.filter(ch => ch && ch.id && String(ch.from_user_id || '') !== 'me' && !seen.has(String(ch.id))).length;
  }

  function extractBookTitlesFromCheer(msg) {
    const s = String(msg || '');
    if (s.startsWith('✉️')) return [];
    const titles = [];
    const seen = new Set();
    const re = /«([^»]+)»/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      const t = String(m[1] || '').trim();
      const k = t.toLowerCase();
      if (t && !seen.has(k)) {
        seen.add(k);
        titles.push(t);
      }
    }
    return titles;
  }

  function extractBookTitleFromCheer(msg) {
    const arr = extractBookTitlesFromCheer(msg);
    return arr[0] || '';
  }

  function buildCheerNotificationTitle(ch) {
    const sender = (ch && ch.fromName) || 'صديق في مداد';
    const msg = String((ch && ch.message) || '');
    if (msg.startsWith('✉️')) {
      return '✉️ رسالة من ' + sender;
    }
    const book = extractBookTitleFromCheer(msg);
    if (book) {
      return (msg.includes('يذكّرك') || msg.includes('يفكّرك'))
        ? ('📖 تذكير بكتاب في مكتبتك من ' + sender)
        : ('🎁 ترشيح قراءة من ' + sender);
    }
    if ((ch && ch.kind === 'nudge') || msg.includes('تذكير')) {
      return '⏰ تذكير قراءة من ' + sender;
    }
    if (msg.includes('مشترك') || msg.includes('معاً') || msg.includes('استريك') || msg.includes('أنجزنا')) {
      return '🎉 إنجاز مشترك مع ' + sender;
    }
    return '👏 تشجيع من ' + sender + ' في مداد';
  }

  async function loadFriendsBundle() {
    const sess = await ensureValidSession();
    const cheersToday = getCheerMapToday();

    if (!sess || !isCloudConfigured()) {
      return {
        mode: 'guest',
        friends: [],
        incomingCheers: [],
        unreadCount: 0,
        cheersToday,
        error: null,
      };
    }

    try {
      await ensureMyProfileSynced().catch(() => {});
      const uid = sess.user.id;
      const [fRows, rawCheers] = await Promise.all([
        sbFetch('/rest/v1/midad_friendships?or=(requester_id.eq.' + encodeURIComponent(uid) + ',addressee_id.eq.' + encodeURIComponent(uid) + ')&status=eq.accepted&select=id,requester_id,addressee_id,status'),
        sbFetch('/rest/v1/midad_cheers?to_user_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc&limit=15&select=id,from_user_id,to_user_id,kind,message,created_at').catch(() => []),
      ]);
      const friendIds = Array.from(new Set(
        (fRows || [])
          .map(f => (String(f.requester_id) === String(uid) ? f.addressee_id : f.requester_id))
          .filter(fid => fid && String(fid) !== String(uid))
      ));
      let friends = [];
      if (friendIds.length) {
        const inList = friendIds.map(x => encodeURIComponent(x)).join(',');
        const [profiles, shelves] = await Promise.all([
          sbFetch('/rest/v1/midad_profiles?id=in.(' + inList + ')&select=id,friend_code,display_name,avatar_url,daily_goal,today_date,today_pages,week_pages,streak,current_book_title,current_book_pct,share_library'),
          sbFetch('/rest/v1/midad_shelves?user_id=in.(' + inList + ')').catch(() => []),
        ]);
        const shelvesByUser = new Map();
        for (const sh of (shelves || [])) {
          if (!shelvesByUser.has(sh.user_id)) shelvesByUser.set(sh.user_id, []);
          shelvesByUser.get(sh.user_id).push(sh);
        }
        friends = (profiles || []).map(p => normalizeFriendRow(p, shelvesByUser.get(p.id)));
      }
      saveJson(CLOUD_FRIENDS_CACHE_KEY, { userId: uid, friends, updatedAt: Date.now() });
      pushAuthToNative(sess);

      const cheersArr = Array.isArray(rawCheers) ? rawCheers : [];
      const unknownSenderIds = Array.from(new Set(
        cheersArr
          .map(ch => ch && ch.from_user_id)
          .filter(fid => fid && !friends.some(fr => String(fr.id) === String(fid)))
      ));
      const extraSenders = new Map();
      if (unknownSenderIds.length) {
        try {
          const pExtra = await sbFetch('/rest/v1/midad_profiles?id=in.(' + unknownSenderIds.map(x => encodeURIComponent(x)).join(',') + ')&select=id,display_name');
          for (const pr of (pExtra || [])) {
            if (pr && pr.id && pr.display_name) extraSenders.set(String(pr.id), pr.display_name);
          }
        } catch (_) {}
      }
      const incomingCheers = cheersArr.map(ch => {
        const sender = friends.find(fr => String(fr.id) === String(ch.from_user_id));
        const extraName = extraSenders.get(String(ch.from_user_id));
        return Object.assign({}, ch, { fromName: (sender && sender.name) || extraName || 'صديق في مداد' });
      });
      const ktb = KTB();
      if (incomingCheers.length) {
        markCheersNotified(incomingCheers.map(c => c.id).filter(Boolean));
      } else if (ktb && ktb.markCheerIdsSeenNative) {
        ktb.markCheerIdsSeenNative([]);
      }
      return {
        mode: 'cloud',
        friends,
        incomingCheers,
        unreadCount: getUnreadCheersCount(incomingCheers),
        cheersToday,
        error: null,
      };
    } catch (e) {
      const cached = loadJson(CLOUD_FRIENDS_CACHE_KEY, null);
      const cachedFriends = (cached && String(cached.userId) === String(sess.user.id) && Array.isArray(cached.friends))
        ? cached.friends
        : [];
      return {
        mode: 'error',
        friends: cachedFriends,
        incomingCheers: [],
        unreadCount: 0,
        cheersToday,
        error: (e && e.message) || 'تعذر تحميل قائمة الأصدقاء من السحابة',
      };
    }
  }

  async function pollIncomingCheers(opts) {
    const o = opts || {};
    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return { unreadCount: 0, newlyArrived: [], allCheers: [] };
    }
    const uid = sess.user.id;
    const rawCheers = await sbFetch('/rest/v1/midad_cheers?to_user_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc&limit=12&select=id,from_user_id,to_user_id,kind,message,created_at').catch(() => null);
    if (!Array.isArray(rawCheers)) return { unreadCount: 0, newlyArrived: [], allCheers: [] };

    const senderIds = Array.from(new Set(rawCheers.map(c => c && c.from_user_id).filter(Boolean)));
    const names = new Map();
    if (senderIds.length) {
      try {
        const profs = await sbFetch('/rest/v1/midad_profiles?id=in.(' + senderIds.map(x => encodeURIComponent(x)).join(',') + ')&select=id,display_name');
        for (const pr of (profs || [])) {
          if (pr && pr.id && pr.display_name) names.set(String(pr.id), pr.display_name);
        }
      } catch (_) {}
    }

    const enriched = rawCheers.map(c => Object.assign({}, c, {
      fromName: names.get(String(c.from_user_id)) || 'صديق في مداد',
    }));

    const notifiedState = getNotifiedCheersState();
    const notifiedSet = new Set((notifiedState.ids || []).map(String));
    const recentCutoff = Date.now() - (30 * 60 * 1000);
    const newlyArrived = [];
    const oldSkipIds = [];
    for (const ch of enriched) {
      const id = String((ch && ch.id) || '');
      if (!id || notifiedSet.has(id)) continue;
      if (!notifiedState.initialized) {
        const createdMs = ch.created_at ? Date.parse(ch.created_at) : 0;
        if (createdMs && createdMs >= recentCutoff) newlyArrived.push(ch);
        else oldSkipIds.push(id);
      } else {
        newlyArrived.push(ch);
      }
    }

    if (!notifiedState.initialized) {
      markCheersNotified(oldSkipIds);
    }

    const ktb = KTB();
    let nativePosted = false;
    const deliveredIds = [];
    if (newlyArrived.length) {
      if (o.notifyNative !== false && ktb && ktb.postSocialNotification) {
        for (let i = newlyArrived.length - 1; i >= 0; i--) {
          const ch = newlyArrived[i];
          const bt = extractBookTitleFromCheer(ch.message);
          const okPost = ktb.postSocialNotification(
            ch.id,
            buildCheerNotificationTitle(ch),
            ch.message || '',
            bt ? 'book' : 'club',
            bt
          );
          if (okPost) nativePosted = true;
          deliveredIds.push(String(ch.id));
        }
      } else {
        for (const ch of newlyArrived) deliveredIds.push(String(ch.id));
      }
      if (deliveredIds.length) {
        markCheersNotified(deliveredIds);
      }
    }

    return {
      unreadCount: getUnreadCheersCount(enriched),
      newlyArrived,
      allCheers: enriched,
      nativePosted,
    };
  }

  async function addFriendByCode(rawCode) {
    const code = normalizeSixDigitCode(rawCode);
    if (!/^\d{6}$/.test(code)) {
      return { ok: false, message: 'أدخل كود صديق مكوّن من 6 أرقام فقط' };
    }

    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return {
        ok: false,
        needsSignIn: true,
        message: 'سجّل الدخول بحساب Google أولاً لإضافة أصدقائك الحقيقيين',
      };
    }

    await ensureMyProfileSynced().catch(() => {});
    const meta = getAuthMeta();
    if (code === meta.friendCode) {
      return { ok: false, message: 'هذا كودك الشخصي! شاركه مع صديقك ليضيفك' };
    }

    try {
      const rows = await sbFetch('/rest/v1/midad_profiles?friend_code=eq.' + encodeURIComponent(code) + '&limit=1&select=id,friend_code,display_name,avatar_url');
      if (!Array.isArray(rows) || !rows.length || !rows[0]) {
        return {
          ok: false,
          message: 'لم نجد حساباً بهذا الكود — تأكد من الرقم وأن صديقك سجّل الدخول بحساب Google وفتح نادي الأصدقاء',
        };
      }
      const target = rows[0];
      if (String(target.id) === String(sess.user.id)) {
        return { ok: false, message: 'هذا كودك الشخصي! شاركه مع صديقك ليضيفك' };
      }

      const uid = encodeURIComponent(sess.user.id);
      const tid = encodeURIComponent(target.id);
      const existing = await sbFetch(
        '/rest/v1/midad_friendships?or=(and(requester_id.eq.' + uid + ',addressee_id.eq.' + tid + '),and(requester_id.eq.' + tid + ',addressee_id.eq.' + uid + '))&select=id,status&limit=1'
      ).catch(() => []);

      if (Array.isArray(existing) && existing.length && existing[0] && existing[0].status === 'accepted') {
        return {
          ok: true,
          alreadyFriends: true,
          cloud: true,
          name: target.display_name || code,
        };
      }

      await sbFetch('/rest/v1/midad_friendships?on_conflict=requester_id,addressee_id', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
        body: {
          requester_id: sess.user.id,
          addressee_id: target.id,
          status: 'accepted',
        },
      });

      const cached = loadJson(CLOUD_FRIENDS_CACHE_KEY, null);
      const cachedList = (cached && String(cached.userId) === String(sess.user.id) && Array.isArray(cached.friends))
        ? cached.friends.slice()
        : [];
      if (!cachedList.some(f => String(f && f.id) === String(target.id))) {
        cachedList.unshift(normalizeFriendRow(target, []));
        saveJson(CLOUD_FRIENDS_CACHE_KEY, {
          userId: sess.user.id,
          friends: cachedList,
          updatedAt: Date.now(),
        });
        pushAuthToNative(sess);
      }

      return { ok: true, cloud: true, name: target.display_name || code };
    } catch (e) {
      return { ok: false, message: 'تعذر إضافة الصديق: ' + ((e && e.message) || 'خطأ في الاتصال') };
    }
  }

  async function removeFriend(friendId) {
    if (!friendId) return { ok: false };
    const idStr = String(friendId);
    const sess = await ensureValidSession();
    if (!sess || !isCloudConfigured()) {
      return { ok: false, message: 'سجّل الدخول بحساب Google أولاً' };
    }
    try {
      const uid = encodeURIComponent(sess.user.id);
      const fid = encodeURIComponent(idStr);
      await sbFetch('/rest/v1/midad_friendships?or=(and(requester_id.eq.' + uid + ',addressee_id.eq.' + fid + '),and(requester_id.eq.' + fid + ',addressee_id.eq.' + uid + '))', {
        method: 'DELETE',
      });
      const cached = loadJson(CLOUD_FRIENDS_CACHE_KEY, null);
      if (cached && String(cached.userId) === String(sess.user.id) && Array.isArray(cached.friends)) {
        cached.friends = cached.friends.filter(f => String(f && f.id) !== idStr);
        saveJson(CLOUD_FRIENDS_CACHE_KEY, cached);
        pushAuthToNative(sess);
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, message: (e && e.message) || 'تعذر إزالة الصديق' };
    }
  }

  function normBookCmp(s) {
    return String(s || '')
      .split('—')[0]
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .trim();
  }

  function computeFriendCompatibility(myBooks, friend) {
    const myArr = Array.isArray(myBooks) ? myBooks : [];
    const myTitles = new Set();
    const myAuthors = new Set();
    for (const b of myArr) {
      if (!b) continue;
      const tk = normBookCmp(b.title);
      if (tk && tk.length >= 2) myTitles.add(tk);
      const ak = normBookCmp(b.author);
      if (ak && ak.length >= 3 && ak !== 'مؤلف غير محدد') myAuthors.add(ak);
    }
    const sh = (friend && friend.shelves) || {};
    const fBooks = [...(sh.reading || []), ...(sh.read || []), ...(sh.want || [])];
    const commonBooks = [];
    const unreadPicks = [];
    const seenF = new Set();
    let authorHits = 0;
    for (const fb of fBooks) {
      if (!fb || !fb.title) continue;
      const tk = normBookCmp(fb.title);
      if (!tk || seenF.has(tk)) continue;
      seenF.add(tk);
      if (myTitles.has(tk)) {
        commonBooks.push(fb);
      } else {
        unreadPicks.push(fb);
        const ak = normBookCmp(fb.author);
        if (ak && myAuthors.has(ak)) authorHits++;
      }
    }
    const base = fBooks.length ? 38 : 30;
    const matchPct = Math.min(98, base + (commonBooks.length * 16) + (authorHits * 9));
    return { matchPct, commonBooks, unreadPicks };
  }

  function computeReaderBadges(stats, booksCount) {
    const out = [];
    const todayPages = Number((stats && stats.todayPages) || 0);
    const goal = Math.max(1, Number((stats && stats.dailyGoal) || 15));
    const weekPages = Number((stats && stats.weekPages) || 0);
    const streak = Number((stats && stats.streak) || 0);
    if (streak >= 7) out.push('🔥 سلسلة ' + streak + ' يوم');
    if (weekPages >= 100) out.push('⚡ قارئ نهم');
    if (todayPages >= goal) out.push('✓ أنجز ورد اليوم');
    if (Number(booksCount || 0) >= 5) out.push('📚 مكتبة ثرية');
    return out.slice(0, 3);
  }

  function computeClubChallenge(me, friends) {
    const list = [me, ...(Array.isArray(friends) ? friends : [])];
    const totalPages = list.reduce((s, r) => s + Math.max(0, Number((r && r.weekPages) || 0)), 0);
    const targetPages = Math.max(300, list.length * 100);
    const pct = Math.min(100, Math.round((totalPages * 100) / targetPages));
    const sorted = list.slice().sort((a, b) => Number((b && b.weekPages) || 0) - Number((a && a.weekPages) || 0));
    return {
      totalPages,
      targetPages,
      pct,
      topReader: sorted[0] || me,
      membersCount: list.length,
    };
  }

  function computeFairScore(weekPages, streak, doneToday) {
    return Math.round(Number(weekPages || 0) + (Number(streak || 0) * 15) + (doneToday ? 35 : 0));
  }

  function computeWeeklyLeague(myStats, friends) {
    const me = {
      id: 'me',
      isMe: true,
      name: (myStats && myStats.name) || getAuthState().displayName,
      todayPages: Number((myStats && myStats.todayPages) || 0),
      dailyGoal: Math.max(1, Number((myStats && myStats.dailyGoal) || 15)),
      weekPages: Number((myStats && myStats.weekPages) || 0),
      streak: Number((myStats && myStats.streak) || 0),
      currentBookTitle: (myStats && myStats.currentBookTitle) || '',
    };
    me.doneToday = me.todayPages >= me.dailyGoal;
    me.score = computeFairScore(me.weekPages, me.streak, me.doneToday);

    const rows = [me];
    for (const f of (friends || [])) {
      const done = Number(f.todayPages || 0) >= Math.max(1, Number(f.dailyGoal || 15));
      rows.push(Object.assign({}, f, {
        isMe: false,
        doneToday: done,
        score: computeFairScore(f.weekPages, f.streak, done),
      }));
    }
    rows.sort((a, b) => b.score - a.score || b.weekPages - a.weekPages || b.streak - a.streak);
    rows.forEach((r, idx) => { r.rank = idx + 1; });
    return rows;
  }

  function setDisplayName(name) {
    const clean = String(name || '').trim().slice(0, 32) || 'قارئ مداد';
    saveAuthMeta({ displayName: clean, customDisplayName: true });
    const sess = getSession();
    if (sess && sess.user) {
      sess.user.name = clean;
      saveJson(SB_SESS_KEY, sess);
    }
    syncProfileAndShelves().catch(() => {});
    return clean;
  }

  function setStatusBio(bio) {
    const clean = String(bio || '').trim().slice(0, 60);
    saveAuthMeta({ statusBio: clean });
    return clean;
  }

  function setAutoSync(enabled) {
    const on = enabled !== false;
    saveAuthMeta({ autoSync: on });
    return on;
  }

  function setShareLibrary(enabled) {
    const on = !!enabled;
    updatePrivacy({ showShelfReading: on, showShelfRead: on, showShelfWant: on });
    return on;
  }

  function buildShareInviteText() {
    const st = getAuthState();
    return 'انضم معي إلى نادي القراءة في تطبيق مداد (Midad) لنتابع الورد اليومي ونتنافس معاً!\n'
      + 'كود الصداقة الخاص بي: ' + st.friendCode + '\n'
      + 'رابط الدعوة المباشر: midad://invite?code=' + encodeURIComponent(st.friendCode);
  }

  window.MIDAD_SOCIAL = {
    getSupabaseConfig,
    saveSupabaseConfig,
    isCloudConfigured,
    getAuthState,
    getAuthMeta,
    shouldShowWelcomeAuth,
    markAuthSkipped,
    signInWithGoogle,
    handleOAuthCallbackUrl,
    signOut,
    collectUserSnapshot,
    applySnapshotToLocal,
    exportBackupJson,
    importBackupJson,
    ensureMyProfileSynced,
    syncProfileAndShelves,
    backupToCloud,
    restoreFromCloud,
    loadFriendsBundle,
    pollIncomingCheers,
    getUnreadCheersCount,
    markAllCheersRead,
    addFriendByCode,
    removeFriend,
    FRIEND_MOODS,
    getFriendMood,
    setFriendMood,
    extractBookTitlesFromCheer,
    sendInteraction,
    hasSentInteractionToday,
    evaluateDuoStreak,
    computeWeeklyLeague,
    computeWeekPagesFromHabit,
    computeFriendCompatibility,
    computeReaderBadges,
    computeClubChallenge,
    setDisplayName,
    setStatusBio,
    setAutoSync,
    setShareLibrary,
    DEFAULT_PRIVACY,
    getPrivacySettings,
    updatePrivacy,
    buildShareInviteText,
  };
  purgeLegacyDemoData();
  setTimeout(() => { try { pushAuthToNative(); } catch (_) {} }, 300);
})();
