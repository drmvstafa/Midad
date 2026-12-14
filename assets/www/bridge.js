/**
 * Unified Native Android <-> Web Preview Bridge.
 * In Android APK: dispatches via window.Native (Java Bridge) + async cbId polling.
 * In PC Browser (tools/devserver.py): routes via POST /api/http and /api/download.
 */
(function () {
  const N = typeof window.Native !== 'undefined' ? window.Native : null;
  const pending = {};
  const activeHttp = new Map();
  const webQueue = [];
  const MAX_WEB_CONCURRENT = 20;
  let webInFlight = 0;
  const nativeQueue = [];
  const MAX_NATIVE_CONCURRENT = 18;
  let nativeInFlight = 0;
  const cbQueue = [];
  let cbDraining = false;
  let seq = 1;

  function drainCbQueue() {
    cbDraining = false;
    const item = cbQueue.shift();
    if (!item) return;
    const fn = item.fn;
    const raw = item.raw;
    try { fn(JSON.parse(raw)); } catch (_) { fn({ code: 0, body: raw }); }
    if (cbQueue.length) {
      cbDraining = true;
      setTimeout(drainCbQueue, 8);
    }
  }

  function pumpNativeQueue() {
    while (nativeInFlight < MAX_NATIVE_CONCURRENT && nativeQueue.length) {
      let bestIdx = 0;
      for (let i = 1; i < nativeQueue.length; i++) {
        if (nativeQueue[i].prio < nativeQueue[bestIdx].prio) bestIdx = i;
      }
      const task = nativeQueue.splice(bestIdx, 1)[0];
      if (task && !task.aborted) {
        task.start();
      }
    }
  }

  function abortHttp(tag) {
    for (let i = webQueue.length - 1; i >= 0; i--) {
      const qEntry = webQueue[i];
      if (!tag || qEntry.tag === tag) {
        webQueue.splice(i, 1);
        qEntry.cancel();
      }
    }
    for (let i = nativeQueue.length - 1; i >= 0; i--) {
      const qEntry = nativeQueue[i];
      if (!tag || qEntry.tag === tag) {
        nativeQueue.splice(i, 1);
        qEntry.cancel();
      }
    }
    for (const [reqId, cancelFn] of Array.from(activeHttp.entries())) {
      if (!tag || cancelFn.tag === tag) {
        activeHttp.delete(reqId);
        try { cancelFn(); } catch (_) { }
      }
    }
    if (!tag && N && N.abortHttpNative) {
      try { N.abortHttpNative(); } catch (_) { }
    }
  }

  function pumpWebQueue() {
    while (webInFlight < MAX_WEB_CONCURRENT && webQueue.length) {
      let bestIdx = 0;
      for (let i = 1; i < webQueue.length; i++) {
        if (webQueue[i].prio < webQueue[bestIdx].prio) bestIdx = i;
      }
      const task = webQueue.splice(bestIdx, 1)[0];
      if (task && !task.aborted) {
        webInFlight++;
        task.start();
      }
    }
  }

  function nextId() {
    return 'c_' + Date.now().toString(36) + '_' + (seq++);
  }

  function ev(type, data) {
    window.dispatchEvent(new CustomEvent('kotob:' + type, { detail: data }));
  }

  function cb(id) {
    const fn = pending[id];
    if (!fn) return;
    delete pending[id];
    let raw = '{}';
    try { raw = N ? N.takeResp(id) : '{}'; } catch (_) { }
    if (N) {
      cbQueue.push({ fn, raw });
      if (!cbDraining) drainCbQueue();
      return;
    }
    try { fn(JSON.parse(raw)); } catch (_) { fn({ code: 0, body: raw }); }
  }

  const httpInFlight = new Map();
  const httpGetCache = new Map();
  const HTTP_CACHE_MAX = 80;
  const HTTP_CACHE_TTL_MS = 45000;
  const HTTP_CACHE_MAX_BYTES = 350000;

  function httpCore(url, o, method, payload, headersJson, timeoutMs, tag) {
    if (N) {
      const prio = o.priority === 'urgent' ? -1 : ((o.priority === 'high' || tag === 'search' || tag === 'modal') ? 0 : ((o.priority === 'low' || tag === 'cover') ? 2 : 1));
      return new Promise((resolve) => {
        const id = nextId();
        let settled = false;
        let started = false;
        let timer = null;
        const finish = (res) => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          activeHttp.delete(id);
          delete pending[id];
          if (o.signal) try { o.signal.removeEventListener('abort', onAbort); } catch (_) { }
          if (started) {
            nativeInFlight = Math.max(0, nativeInFlight - 1);
            pumpNativeQueue();
          }
          resolve(res);
        };
        const onAbort = () => {
          qEntry.aborted = true;
          const qi = nativeQueue.indexOf(qEntry);
          if (qi >= 0) nativeQueue.splice(qi, 1);
          finish({ code: 0, error: 'aborted', body: '' });
        };
        onAbort.tag = tag;
        const qEntry = {
          prio,
          tag,
          aborted: false,
          cancel: onAbort,
          start: () => {
            if (settled || qEntry.aborted) return;
            started = true;
            nativeInFlight++;
            pending[id] = finish;
            if (timeoutMs > 0) {
              timer = setTimeout(() => finish({ code: 0, error: 'timeout', body: '' }), timeoutMs);
            }
            try {
              N.http(id, method, url, payload, headersJson);
            } catch (e) {
              finish({ code: 0, error: String(e), body: '' });
            }
          },
        };
        activeHttp.set(id, onAbort);
        if (o.signal) {
          if (o.signal.aborted) { onAbort(); return; }
          o.signal.addEventListener('abort', onAbort, { once: true });
        }
        nativeQueue.push(qEntry);
        pumpNativeQueue();
      });
    }

    const prio = o.priority === 'urgent' ? -1 : ((o.priority === 'high' || tag === 'search' || tag === 'modal') ? 0 : ((o.priority === 'low' || tag === 'cover') ? 2 : 1));
    const reqId = nextId();
    return new Promise((resolve) => {
      let finished = false;
      let timer = null;
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const done = (res) => {
        if (finished) return;
        finished = true;
        if (timer) clearTimeout(timer);
        activeHttp.delete(reqId);
        if (o.signal) try { o.signal.removeEventListener('abort', onCancel); } catch (_) { }
        resolve(res);
      };
      const onCancel = () => {
        qEntry.aborted = true;
        const qi = webQueue.indexOf(qEntry);
        if (qi >= 0) webQueue.splice(qi, 1);
        try { ctrl && ctrl.abort(); } catch (_) { }
        done({ code: 0, error: 'aborted', body: '' });
      };
      onCancel.tag = tag;
      const qEntry = {
        prio,
        tag,
        aborted: false,
        cancel: onCancel,
        start: async () => {
          activeHttp.set(reqId, onCancel);
          if (timeoutMs > 0) {
            timer = setTimeout(() => {
              try { ctrl && ctrl.abort(); } catch (_) { }
              done({ code: 0, error: 'timeout', body: '' });
            }, timeoutMs);
          }
          try {
            const isLocalPreview = typeof location !== 'undefined'
              && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')
              && location.port === '8787';
            if (isLocalPreview) {
              const r = await fetch('/api/http', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  method,
                  url,
                  payload: payload || null,
                  headers: o.headers || {},
                  timeoutMs,
                }),
                signal: ctrl ? ctrl.signal : undefined,
              });
              done(await r.json());
            } else if ((method === 'GET' || method === 'HEAD') && /^https?:\/\//i.test(String(url || ''))) {
              try {
                const r = await fetch(url, {
                  method,
                  mode: 'cors',
                  credentials: 'omit',
                  signal: ctrl ? ctrl.signal : undefined,
                });
                const txt = await r.text();
                done({ code: r.status || 200, url: r.url || url, body: txt });
              } catch (corsErr) {
                if (method === 'GET' && (!ctrl || !ctrl.signal || !ctrl.signal.aborted)) {
                  const proxyUrls = [
                    'https://api.allorigins.win/raw?url=' + encodeURIComponent(url),
                    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url),
                  ];
                  let proxied = null;
                  for (const pu of proxyUrls) {
                    if (ctrl && ctrl.signal && ctrl.signal.aborted) break;
                    try {
                      const pr = await fetch(pu, {
                        method: 'GET',
                        mode: 'cors',
                        credentials: 'omit',
                        signal: ctrl ? ctrl.signal : undefined,
                      });
                      if (pr && pr.ok) {
                        const ptxt = await pr.text();
                        if (ptxt) {
                          proxied = { code: pr.status || 200, url, body: ptxt };
                          break;
                        }
                      }
                    } catch (_) {}
                  }
                  if (proxied) done(proxied);
                  else throw corsErr;
                } else {
                  throw corsErr;
                }
              }
            } else {
              done({ code: 0, error: 'static_host_no_proxy', body: '' });
            }
          } catch (e) {
            done({ code: 0, error: (e && e.name === 'AbortError') ? 'aborted' : String(e), body: '' });
          } finally {
            webInFlight = Math.max(0, webInFlight - 1);
            pumpWebQueue();
          }
        },
      };
      if (o.signal) {
        if (o.signal.aborted) { done({ code: 0, error: 'aborted', body: '' }); return; }
        o.signal.addEventListener('abort', onCancel, { once: true });
      }
      webQueue.push(qEntry);
      pumpWebQueue();
    });
  }

  async function http(url, opts) {
    const o = opts || {};
    const method = (o.method || 'GET').toUpperCase();
    const payload = o.payload != null ? String(o.payload) : '';
    const headersJson = o.headers ? JSON.stringify(o.headers) : '';
    const timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : (N ? 0 : 4500);
    const tag = o.tag ? String(o.tag) : '';
    const hdrObj = o.headers || {};
    const hasAuthHdr = Boolean(hdrObj.Authorization || hdrObj.authorization || hdrObj.Cookie || hdrObj.cookie);
    const canDedupeGet = method === 'GET' && !o.noCache && !o.noDedupe && !payload && !hasAuthHdr && !String(url).includes('.supabase.co/');

    if (!canDedupeGet) {
      return httpCore(url, o, method, payload, headersJson, timeoutMs, tag);
    }

    const dedupeKey = url + '|' + headersJson;
    const cached = httpGetCache.get(dedupeKey);
    if (cached && (Date.now() - cached.at) < HTTP_CACHE_TTL_MS) {
      return Object.assign({}, cached.res);
    }
    if (cached) httpGetCache.delete(dedupeKey);

    const wrapWithSignal = (p) => {
      if (!o.signal) return p.then(r => Object.assign({}, r));
      if (o.signal.aborted) return Promise.resolve({ code: 0, error: 'aborted', body: '' });
      return new Promise((resolve) => {
        let doneFlag = false;
        const onAb = () => {
          if (doneFlag) return;
          doneFlag = true;
          resolve({ code: 0, error: 'aborted', body: '' });
        };
        o.signal.addEventListener('abort', onAb, { once: true });
        p.then((r) => {
          if (doneFlag) return;
          doneFlag = true;
          try { o.signal.removeEventListener('abort', onAb); } catch (_) {}
          resolve(Object.assign({}, r));
        }, () => {
          if (doneFlag) return;
          doneFlag = true;
          try { o.signal.removeEventListener('abort', onAb); } catch (_) {}
          resolve({ code: 0, error: 'failed', body: '' });
        });
      });
    };

    const existing = httpInFlight.get(dedupeKey);
    if (existing) {
      return wrapWithSignal(existing);
    }

    const sharedOpts = Object.assign({}, o, { signal: null });
    const reqPromise = httpCore(url, sharedOpts, method, payload, headersJson, timeoutMs, tag).then((res) => {
      if (res && res.code === 200 && typeof res.body === 'string' && res.body.length > 0 && res.body.length <= HTTP_CACHE_MAX_BYTES) {
        if (httpGetCache.size >= HTTP_CACHE_MAX) {
          const oldest = httpGetCache.keys().next().value;
          if (oldest !== undefined) httpGetCache.delete(oldest);
        }
        httpGetCache.set(dedupeKey, { at: Date.now(), res });
      }
      return res;
    }).finally(() => {
      if (httpInFlight.get(dedupeKey) === reqPromise) {
        httpInFlight.delete(dedupeKey);
      }
    });

    httpInFlight.set(dedupeKey, reqPromise);
    return wrapWithSignal(reqPromise);
  }

  async function solveWeb(url, mode, script) {
    if (!N) {
      return { ok: false, error: 'web_preview_no_cf_solver' };
    }
    return new Promise((resolve) => {
      const id = nextId();
      pending[id] = resolve;
      try {
        N.solveWeb(id, url, mode || 'html', script || '');
      } catch (e) {
        delete pending[id];
        resolve({ ok: false, error: String(e) });
      }
    });
  }

  function cancelSolve() {
    if (N && N.cancelSolve) {
      try { N.cancelSolve(); } catch (_) {}
    }
  }

  function hasNoorCookies() {
    if (N && N.hasNoorCookies) {
      try { return !!N.hasNoorCookies(); } catch (_) { return false; }
    }
    return false;
  }

  function clearNoorSession() {
    if (N && N.clearNoorCookies) {
      try { N.clearNoorCookies(); } catch (_) {}
    }
  }

  function isAndroid() { return !!N; }
  function isIOS() { return !!(N && N._ios) || (/iPad|iPhone|iPod/.test(navigator.userAgent || '') && !window.MSStream); }
  function has1DM() { return N ? (N.has1DM() || '') : ''; }
  function send1DM(url, title, referer) { return N ? !!N.send1DM(url, title, referer || '') : false; }

  function downloadBook(job) {
    if (N) {
      N.downloadNative(JSON.stringify(job));
      return true;
    }
    const isLocalPreview = typeof location !== 'undefined'
      && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')
      && location.port === '8787';
    const u = isLocalPreview
      ? ('/api/download?url=' + encodeURIComponent(job.url)
        + '&name=' + encodeURIComponent((job.title || 'book') + '.' + (job.format || 'pdf'))
        + (job.referer ? '&referer=' + encodeURIComponent(job.referer) : ''))
      : String(job.url || '');
    if (!u) return false;
    const a = document.createElement('a');
    a.href = u;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (!isLocalPreview && (job.title || job.format)) {
      a.download = (String(job.title || 'Midad_Book').replace(/[\\/:*?"<>|]+/g, '_') + '.' + (job.format || 'pdf'));
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  }

  function cancelDownload(id) { if (N) N.cancelDownload(id); }
  function registerSavedDownload(job) {
    if (N && N.registerSavedDownload) {
      N.registerSavedDownload(JSON.stringify(job));
      return true;
    }
    return false;
  }
  function removeDownload(id) { if (N) N.removeDownload(id); }
  function getDownloads() {
    if (!N) return [];
    try { return JSON.parse(N.getDownloads() || '[]'); } catch (_) { return []; }
  }
  function openBook(uri, fileName, title) {
    if (!N) return false;
    return !!N.openInternalReader(uri, fileName || 'book.pdf', title || fileName || '');
  }
  function openExternalReader(uri, fileName) { return N ? !!N.openExternalReader(uri, fileName || 'book.pdf') : false; }
  function pickLocalBook() {
    if (N) { N.pickLocalBook(); return true; }
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.pdf,.epub,.azw3,.mobi,.prc,.fb2,.cbz,.txt,.md,.html,.htm,application/pdf,application/epub+zip,application/vnd.amazon.ebook,text/plain,text/html';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      window.open(url, '_blank', 'noopener');
    };
    inp.click();
    return true;
  }
  function getLocalBooks() {
    if (!N) return [];
    try { return JSON.parse(N.getLocalBooks() || '[]'); } catch (_) { return []; }
  }
  function removeLocalBook(uri) { if (N) N.removeLocalBook(uri); }
  function deleteBook(opts) {
    const o = opts || {};
    if (N && N.deleteBook) {
      return !!N.deleteBook(o.uri || '', o.downloadId || '', o.fileName || '', Number(o.sizeBytes || 0), !!o.fromDevice);
    }
    return true;
  }
  function restoreHiddenBooks() {
    if (N && N.restoreHiddenBooks) N.restoreHiddenBooks();
  }
  function hasStorageAccess() { return N ? !!N.hasStorageAccess() : true; }
  function requestStorageAccess() { if (N) N.requestStorageAccess(); }
  function pickBookFolder() { if (N) N.pickBookFolder(); else pickLocalBook(); }
  function scanDeviceBooks() { if (N && N.scanDeviceBooks) N.scanDeviceBooks(); }
  function openUrl(url) {
    if (N) N.openUrl(url);
    else window.open(url, '_blank', 'noopener');
  }
  function openInstaPay(number, paymentUrl) {
    const clean = String(number || '01027608911').trim();
    const pUrl = String(paymentUrl || '').trim();
    if (N && N.openInstaPay) {
      N.openInstaPay(clean, pUrl);
      return;
    }
    copy(clean);
    toast('تم نسخ رقم InstaPay: ' + clean + ' — افتح تطبيق InstaPay للتحويل');
    if (pUrl) window.open(pUrl, '_blank', 'noopener');
  }
  function getPdfPageCount(uri) {
    if (N && N.getPdfPageCount && uri) {
      try { return N.getPdfPageCount(String(uri)) || 0; } catch (_) { return 0; }
    }
    return 0;
  }
  function extractPdfCoverAsync(bookKey, uri, fileName, title) {
    if (N && N.extractPdfCoverAsync && uri) {
      try { N.extractPdfCoverAsync(String(bookKey || ''), String(uri), String(fileName || ''), String(title || '')); } catch (_) { }
    }
  }
  function copy(txt) {
    if (N) N.copy(txt);
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  }
  function toast(msg) {
    const el = document.getElementById('toast');
    if (el) {
      el.textContent = msg;
      clearTimeout(el._t);
      clearTimeout(el._hideT);
      el.classList.remove('hidden', 'toast-pop', 'toast-out');
      void el.offsetWidth;
      el.classList.add('toast-pop');
      el._t = setTimeout(() => {
        el.classList.remove('toast-pop');
        el.classList.add('toast-out');
        el._hideT = setTimeout(() => {
          el.classList.add('hidden');
          el.classList.remove('toast-out');
        }, 160);
      }, 1700);
    } else if (N) {
      N.toast(msg);
    }
  }
  function haptic(style) {
    if (window.__midadHapticsEnabled === false) return;
    if (N && N.haptic) {
      try { N.haptic(style || 'light'); } catch (_) {}
    }
  }
  function setHapticsEnabled(on) {
    window.__midadHapticsEnabled = !!on;
    if (N && N.setHapticsEnabled) {
      try { N.setHapticsEnabled(!!on); } catch (_) {}
    }
  }
  function setSystemBars(bgHex, lightIcons) {
    if (N && N.setSystemBars) {
      try { N.setSystemBars(bgHex || '#0f1215', !!lightIcons); } catch (_) {}
    }
  }
  function clearCache() { if (N) N.clearCache(); }
  function getReaderTelemetry() {
    if (N && N.getReaderTelemetry) {
      try { return JSON.parse(N.getReaderTelemetry() || '{}') || {}; } catch (_) { return {}; }
    }
    try { return JSON.parse(localStorage.getItem('wq_reader_telemetry') || 'null') || {}; } catch (_) { return {}; }
  }
  function recDbSyncBooks(books) {
    if (N && N.recDbSyncBooks) {
      try { return N.recDbSyncBooks(JSON.stringify(books || [])); } catch (_) { return 0; }
    }
    return 0;
  }
  function recDbRecordInteraction(payload) {
    if (N && N.recDbRecordInteraction) {
      try { return !!N.recDbRecordInteraction(JSON.stringify(payload || {})); } catch (_) { return false; }
    }
    return false;
  }
  function recDbRemoveInteraction(userId, dedupeKey) {
    if (N && N.recDbRemoveInteraction) {
      try { return N.recDbRemoveInteraction(Number(userId) || 1, String(dedupeKey || '')); } catch (_) { return 0; }
    }
    return 0;
  }
  function recDbUpsertStatus(payload) {
    if (N && N.recDbUpsertStatus) {
      try { return !!N.recDbUpsertStatus(JSON.stringify(payload || {})); } catch (_) { return false; }
    }
    return false;
  }
  function recDbRecordImpressions(userId, items, nowMs, force) {
    if (N && N.recDbRecordImpressions) {
      try { return N.recDbRecordImpressions(Number(userId) || 1, JSON.stringify(items || []), Number(nowMs) || Date.now(), !!force); } catch (_) { return 0; }
    }
    return 0;
  }
  function recDbMarkClicked(userId, externalKey, nowMs) {
    if (N && N.recDbMarkClicked) {
      try { N.recDbMarkClicked(Number(userId) || 1, String(externalKey || ''), Number(nowMs) || Date.now()); } catch (_) {}
    }
  }
  function recDbQueryRecommendations(userId, limit, nowMs) {
    if (N && N.recDbQueryRecommendations) {
      try { return JSON.parse(N.recDbQueryRecommendations(Number(userId) || 1, Number(limit) || 20, Number(nowMs) || Date.now()) || '[]') || []; } catch (_) { return []; }
    }
    return null;
  }
  function recDbGetState(userId) {
    if (N && N.recDbGetState) {
      try { return JSON.parse(N.recDbGetState(Number(userId) || 1) || '{}') || {}; } catch (_) { return {}; }
    }
    return null;
  }
  function recDbResetUser(userId) {
    if (N && N.recDbResetUser) {
      try { N.recDbResetUser(Number(userId) || 1); } catch (_) {}
    }
  }
  function recDbSaveReview(payload) {
    if (N && N.recDbSaveReview) {
      try { return !!N.recDbSaveReview(JSON.stringify(payload || {})); } catch (_) { return false; }
    }
    return false;
  }
  function recDbGetReviews(externalKey) {
    if (N && N.recDbGetReviews) {
      try { return JSON.parse(N.recDbGetReviews(String(externalKey || '')) || '[]') || []; } catch (_) { return []; }
    }
    return [];
  }
  function recDbDeleteReview(externalKey, reviewId) {
    if (N && N.recDbDeleteReview) {
      try { return !!N.recDbDeleteReview(String(externalKey || ''), String(reviewId || '')); } catch (_) { return false; }
    }
    return false;
  }
  function recDbToggleReviewHelpful(externalKey, reviewId, delta) {
    if (N && N.recDbToggleReviewHelpful) {
      try { N.recDbToggleReviewHelpful(String(externalKey || ''), String(reviewId || ''), Number(delta) || 1); } catch (_) {}
    }
  }
  function syncHabitState(habitObj) {
    if (N && N.syncHabitState) {
      try { N.syncHabitState(JSON.stringify(habitObj || {})); } catch (_) {}
    }
  }
  function getNativeHabitToday() {
    if (N && N.getNativeHabitToday) {
      try { return JSON.parse(N.getNativeHabitToday() || '{}') || {}; } catch (_) { return {}; }
    }
    return {};
  }
  function testReadingNotification(slot, previewData) {
    if (N) {
      try {
        if (slot && N.testReadingNotificationSlot) return !!N.testReadingNotificationSlot(String(slot));
        if (N.testReadingNotification) return !!N.testReadingNotification();
      } catch (_) { return false; }
    }
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && previewData && previewData.title) {
        const n = new Notification(previewData.title, { body: previewData.body || '' });
        n.onclick = () => {
          try { window.focus(); window.dispatchEvent(new CustomEvent('kotob:openContinueReading')); } catch (_) {}
        };
        return true;
      }
    } catch (_) {}
    return false;
  }
  function requestNotificationPermission() {
    if (N && N.requestNotificationPermission) {
      try { return !!N.requestNotificationPermission(); } catch (_) { return true; }
    }
    return true;
  }

  // Browser Fallback Audio Player (mirrors Android AudioPlaybackService API when N == null)
  let _webAudioEl = null;
  let _webAudioState = (() => {
    try { return JSON.parse(localStorage.getItem('midad_web_audio_state') || '{}') || {}; } catch (_) { return {}; }
  })();
  let _webAudioPosMap = (() => {
    try { return JSON.parse(localStorage.getItem('midad_web_audio_pos') || '{}') || {}; } catch (_) { return {}; }
  })();

  let _lastWebAudioEmitAt = 0;
  let _lastWebAudioSaveAt = 0;

  function _saveWebAudioPos(force) {
    const now = Date.now();
    if (!force && (now - _lastWebAudioSaveAt) < 5000) return;
    _lastWebAudioSaveAt = now;
    if (_webAudioState && _webAudioState.bookId) {
      _webAudioPosMap[_webAudioState.bookId + ':' + (_webAudioState.chapterIdx || 0)] = Math.max(0, Number(_webAudioState.positionMs || 0));
      try { localStorage.setItem('midad_web_audio_pos', JSON.stringify(_webAudioPosMap)); } catch (_) { }
    }
    try { localStorage.setItem('midad_web_audio_state', JSON.stringify(_webAudioState)); } catch (_) { }
  }

  function _emitWebAudio(persistState) {
    if (persistState) {
      try { localStorage.setItem('midad_web_audio_state', JSON.stringify(_webAudioState)); } catch (_) { }
    }
    ev('audioState', Object.assign({}, _webAudioState));
  }

  function _ensureWebAudio() {
    if (_webAudioEl || typeof Audio === 'undefined') return _webAudioEl;
    _webAudioEl = new Audio();
    _webAudioEl.preload = 'metadata';
    _webAudioEl.addEventListener('loadedmetadata', () => {
      _webAudioState.isPreparing = false;
      if (Number.isFinite(_webAudioEl.duration) && _webAudioEl.duration > 0) {
        _webAudioState.durationMs = Math.round(_webAudioEl.duration * 1000);
      }
      if (_webAudioState._pendingSeekSec > 0 && (!_webAudioEl.duration || _webAudioState._pendingSeekSec < _webAudioEl.duration - 2)) {
        try { _webAudioEl.currentTime = _webAudioState._pendingSeekSec; } catch (_) { }
      }
      _webAudioState._pendingSeekSec = 0;
      _saveWebAudioPos(true);
      _emitWebAudio(true);
    });
    _webAudioEl.addEventListener('timeupdate', () => {
      _webAudioState.positionMs = Math.round((_webAudioEl.currentTime || 0) * 1000);
      if (Number.isFinite(_webAudioEl.duration) && _webAudioEl.duration > 0) {
        _webAudioState.durationMs = Math.round(_webAudioEl.duration * 1000);
      }
      const now = Date.now();
      if ((now - _lastWebAudioSaveAt) >= 5000) {
        _saveWebAudioPos(true);
      }
      if ((now - _lastWebAudioEmitAt) >= 900) {
        _lastWebAudioEmitAt = now;
        _emitWebAudio(false);
      }
    });
    _webAudioEl.addEventListener('play', () => { _webAudioState.isPlaying = true; _webAudioState.isPreparing = false; _emitWebAudio(true); });
    _webAudioEl.addEventListener('pause', () => { _webAudioState.isPlaying = false; _saveWebAudioPos(true); _emitWebAudio(true); });
    _webAudioEl.addEventListener('ended', () => {
      _webAudioState.isPlaying = false;
      _webAudioState.positionMs = 0;
      _saveWebAudioPos(true);
      if (_webAudioState.sleepMode === 'chapter') {
        _webAudioState.sleepMode = '';
        _webAudioState.sleepRemainingSec = 0;
        _emitWebAudio(true);
        return;
      }
      audioCommand('next', '1');
    });
    _webAudioEl.addEventListener('error', () => {
      _webAudioState.isPlaying = false;
      _webAudioState.isPreparing = false;
      _webAudioState.error = 'تعذر تشغيل البث الصوتي مباشرة';
      _saveWebAudioPos(true);
      _emitWebAudio(true);
    });
    return _webAudioEl;
  }

  function audioPlay(payloadJson) {
    if (N && N.audioPlay) {
      N.audioPlay(typeof payloadJson === 'string' ? payloadJson : JSON.stringify(payloadJson || {}));
      return;
    }
    let obj = {};
    try { obj = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : (payloadJson || {}); } catch (_) { }
    const posKey = (obj.bookId || '') + ':' + (obj.chapterIdx || 0);
    const savedMs = Number(_webAudioPosMap[posKey] || 0);
    const reqSeek = obj.seekMs != null && Number(obj.seekMs) >= 0 ? Number(obj.seekMs) : savedMs;
    _webAudioState = {
      bookId: obj.bookId || '',
      title: obj.title || 'كتاب مسموع',
      author: obj.author || '',
      chapterTitle: obj.chapterTitle || '',
      chapterIdx: Number(obj.chapterIdx || 0),
      chaptersJson: Array.isArray(obj.chapters) ? JSON.stringify(obj.chapters) : (obj.chaptersJson || '[]'),
      srcUrl: obj.srcUrl || '',
      localUri: obj.localUri || '',
      coverUrl: obj.coverUrl || '',
      isOffline: !!obj.isOffline,
      isPlaying: true,
      isPreparing: true,
      durationMs: Number(obj.durationMs || 0),
      positionMs: reqSeek,
      speed: Number(obj.speed || _webAudioState.speed || 1.0),
      stopped: false,
      error: '',
      _pendingSeekSec: reqSeek / 1000,
    };
    const au = _ensureWebAudio();
    const targetSrc = _webAudioState.localUri || _webAudioState.srcUrl;
    if (au && targetSrc) {
      au.src = targetSrc;
      au.playbackRate = _webAudioState.speed || 1.0;
      _emitWebAudio();
      const pr = au.play();
      if (pr && pr.catch) pr.catch(() => { _webAudioState.isPlaying = false; _webAudioState.isPreparing = false; _emitWebAudio(); });
    } else {
      _webAudioState.isPlaying = false;
      _webAudioState.isPreparing = false;
      _emitWebAudio();
    }
  }

  function audioCommand(cmd, arg) {
    if (N && N.audioCommand) {
      N.audioCommand(String(cmd || ''), arg != null ? String(arg) : '');
      return;
    }
    const au = _ensureWebAudio();
    if (cmd === 'toggle') {
      if (!au || !au.src) {
        if (_webAudioState.srcUrl || _webAudioState.localUri) audioPlay(_webAudioState);
        return;
      }
      if (au.paused) { _webAudioState.stopped = false; au.play().catch(() => {}); } else { au.pause(); }
    } else if (cmd === 'pause') {
      if (au && !au.paused) au.pause();
    } else if (cmd === 'stop') {
      if (au) { au.pause(); au.currentTime = 0; }
      _webAudioState.isPlaying = false;
      _webAudioState.isPreparing = false;
      _webAudioState.stopped = true;
      _webAudioState.positionMs = 0;
      _emitWebAudio();
    } else if (cmd === 'seek') {
      const ms = Math.max(0, Number(arg) || 0);
      _webAudioState.positionMs = ms;
      if (au && au.src) { try { au.currentTime = ms / 1000; } catch (_) { } }
      _saveWebAudioPos();
      _emitWebAudio();
    } else if (cmd === 'delta') {
      const curMs = au && au.src ? Math.round((au.currentTime || 0) * 1000) : Number(_webAudioState.positionMs || 0);
      audioCommand('seek', curMs + (Number(arg) || 0));
    } else if (cmd === 'speed') {
      const spd = Math.max(0.5, Math.min(2.5, Number(arg) || 1.0));
      _webAudioState.speed = spd;
      if (au) au.playbackRate = spd;
      _emitWebAudio();
    } else if (cmd === 'sleep') {
      const mins = parseInt(arg, 10) || 0;
      if (window.__ktbWebSleepTimer) { clearInterval(window.__ktbWebSleepTimer); window.__ktbWebSleepTimer = null; }
      if (mins === -1) {
        _webAudioState.sleepMode = 'chapter';
        _webAudioState.sleepEndAtMs = 0;
        _webAudioState.sleepRemainingSec = 0;
      } else if (mins > 0) {
        _webAudioState.sleepMode = 'timer';
        _webAudioState.sleepEndAtMs = Date.now() + mins * 60000;
        _webAudioState.sleepRemainingSec = mins * 60;
        window.__ktbWebSleepTimer = setInterval(() => {
          const rem = Math.max(0, Math.round(((_webAudioState.sleepEndAtMs || 0) - Date.now()) / 1000));
          _webAudioState.sleepRemainingSec = rem;
          if (rem <= 0) {
            clearInterval(window.__ktbWebSleepTimer);
            window.__ktbWebSleepTimer = null;
            _webAudioState.sleepMode = '';
            _webAudioState.sleepEndAtMs = 0;
            audioCommand('pause', '');
          } else {
            _emitWebAudio();
          }
        }, 1000);
      } else {
        _webAudioState.sleepMode = '';
        _webAudioState.sleepEndAtMs = 0;
        _webAudioState.sleepRemainingSec = 0;
      }
      _emitWebAudio();
    } else if (cmd === 'next' || cmd === 'prev') {
      try {
        const chs = JSON.parse(_webAudioState.chaptersJson || '[]');
        const nextIdx = Number(_webAudioState.chapterIdx || 0) + (cmd === 'next' ? 1 : -1);
        if (nextIdx >= 0 && nextIdx < chs.length) {
          const ch = chs[nextIdx];
          audioPlay(Object.assign({}, _webAudioState, {
            chapterIdx: nextIdx,
            chapterTitle: ch.title || ('الفصل ' + (nextIdx + 1)),
            srcUrl: ch.url || ch.srcUrl || _webAudioState.srcUrl,
            localUri: ch.localUri || '',
            isOffline: !!(ch.isOffline || ch.localUri),
            durationMs: Number(ch.durationMs || 0),
          }));
        }
      } catch (_) { }
    }
  }

  function audioGetState() {
    if (N && N.audioGetState) {
      try { return JSON.parse(N.audioGetState() || '{}') || {}; } catch (_) { return {}; }
    }
    return Object.assign({}, _webAudioState);
  }

  function pickAudioFile() {
    if (N && N.pickAudioFile) { N.pickAudioFile(); return true; }
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.mp3,.m4b,.m4a,.ogg,.opus,.aac,.wav,audio/*';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const u = URL.createObjectURL(f);
      ev('pickedAudio', {
        uri: u,
        fileName: f.name,
        title: f.name.replace(/\.[^.]+$/, '').replace(/[_•|]+/g, ' ').trim(),
        addedAt: Date.now(),
      });
    };
    inp.click();
    return true;
  }

  function getAppVersionInfo() {
    if (N && N.getAppVersionInfo) {
      try {
        const info = JSON.parse(N.getAppVersionInfo() || '{}');
        if (info && info.versionName) return info;
      } catch (_) { }
    }
    if (N && N.version) {
      try { return { versionCode: 16, versionName: String(N.version() || '4.5'), packageName: 'com.kotob.pro', canInstall: true }; } catch (_) { }
    }
    return { versionCode: 16, versionName: '4.5', packageName: 'web', canInstall: false };
  }

  function syncSocialAuth(payload) {
    if (N && N.syncSocialAuth) {
      try { N.syncSocialAuth(JSON.stringify(payload || {})); return true; } catch (_) {}
    }
    return false;
  }

  function getNativeSocialTokens() {
    if (N && N.getNativeSocialTokens) {
      try {
        const raw = N.getNativeSocialTokens();
        return raw ? JSON.parse(raw) : null;
      } catch (_) {}
    }
    return null;
  }

  function markCheerIdsSeenNative(ids) {
    if (N && N.markCheerIdsSeenNative && Array.isArray(ids)) {
      try { N.markCheerIdsSeenNative(JSON.stringify(ids)); return true; } catch (_) {}
    }
    return false;
  }

  function postSocialNotification(idKey, title, body, actionKind, bookTitle) {
    if (N && N.postSocialNotification) {
      try {
        return !!N.postSocialNotification(
          String(idKey || ''),
          String(title || ''),
          String(body || ''),
          String(actionKind || 'club'),
          String(bookTitle || '')
        );
      } catch (_) {}
    }
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && title) {
        const n = new Notification(title, { body: body || '' });
        n.onclick = () => {
          try {
            window.focus();
            if (bookTitle && actionKind === 'book') {
              window.dispatchEvent(new CustomEvent('kotob:openRecommendedBook', { detail: { title: bookTitle } }));
            } else {
              window.dispatchEvent(new CustomEvent('kotob:openSocialClub'));
            }
          } catch (_) {}
        };
        return true;
      }
    } catch (_) {}
    return false;
  }

  function playNotificationChime() {
    if (N && N.playNotificationChime) {
      try { N.playNotificationChime(); return true; } catch (_) {}
    }
    return false;
  }

  function getNotificationTone() {
    if (N && N.getNotificationTone) {
      try { return String(N.getNotificationTone() || 'chime'); } catch (_) {}
    }
    return 'chime';
  }

  function setNotificationTone(toneId) {
    if (N && N.setNotificationTone) {
      try { N.setNotificationTone(String(toneId || 'chime')); return true; } catch (_) {}
    }
    return false;
  }

  function playNotificationTone(toneId) {
    if (N && N.playNotificationTone) {
      try { N.playNotificationTone(String(toneId || 'chime')); return true; } catch (_) {}
    }
    return playNotificationChime();
  }

  function sendFeedback(payload) {
    if (!(N && N.sendFeedback)) {
      return Promise.resolve({ ok: false, error: 'ميزة الإرسال المباشر تعمل من داخل تطبيق الأندرويد' });
    }
    return new Promise((resolve) => {
      const reqId = nextId();
      let settled = false;
      const done = (res) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        window.removeEventListener('kotob:feedbackResult', onRes);
        resolve(res || { ok: false, error: 'تعذر الإرسال، حاول مرة أخرى' });
      };
      const onRes = (e) => {
        let d = e && e.detail;
        if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { d = null; } }
        if (!d || d.reqId !== reqId) return;
        done({ ok: Boolean(d.ok), error: d.error || '' });
      };
      const timer = setTimeout(() => {
        done({ ok: false, error: 'انتهت مهلة الاتصال، تأكد من الإنترنت وحاول مرة أخرى' });
      }, 20000);
      window.addEventListener('kotob:feedbackResult', onRes);
      try {
        N.sendFeedback(reqId, JSON.stringify(payload || {}));
      } catch (_) {
        done({ ok: false, error: 'تعذر استدعاء خدمة الإرسال، حاول مرة أخرى' });
      }
    });
  }

  function downloadAndInstallUpdate(apkUrl, verName) {
    if (N && N.downloadAndInstallUpdate) {
      N.downloadAndInstallUpdate(String(apkUrl || ''), String(verName || ''));
      return true;
    }
    if (apkUrl) {
      openUrl(apkUrl);
      return true;
    }
    return false;
  }

  function cancelUpdateDownload() {
    if (N && N.cancelUpdateDownload) N.cancelUpdateDownload();
  }

  function installPendingUpdate() {
    return !!(N && N.installPendingUpdate && N.installPendingUpdate());
  }

  function openAuthBrowser(url) {
    if (!url) return;
    if (N && N.openAuthBrowser) {
      try { N.openAuthBrowser(String(url)); return; } catch (_) {}
    }
    try { window.location.href = String(url); } catch (_) { openUrl(url); }
  }

  window.KTB = {
    isAndroid, isIOS, http, abortHttp, solveWeb, cancelSolve, cb, ev,
    has1DM, send1DM, downloadBook, registerSavedDownload, cancelDownload, removeDownload, getDownloads,
    openBook, openInternalReader: openBook, openExternalReader, pickLocalBook, getLocalBooks, removeLocalBook, deleteBook, restoreHiddenBooks,
    hasStorageAccess, requestStorageAccess, pickBookFolder, scanDeviceBooks, getPdfPageCount, extractPdfCoverAsync, getReaderTelemetry,
    audioPlay, audioCommand, audioGetState, pickAudioFile,
    recDbSyncBooks, recDbRecordInteraction, recDbRemoveInteraction, recDbUpsertStatus, recDbRecordImpressions, recDbMarkClicked, recDbQueryRecommendations, recDbGetState, recDbResetUser,
    recDbSaveReview, recDbGetReviews, recDbDeleteReview, recDbToggleReviewHelpful,
    syncHabitState, getNativeHabitToday, testReadingNotification, requestNotificationPermission, playNotificationChime, getNotificationTone, setNotificationTone, playNotificationTone,
    syncSocialAuth, getNativeSocialTokens, markCheerIdsSeenNative, postSocialNotification,
    getAppVersionInfo, downloadAndInstallUpdate, cancelUpdateDownload, installPendingUpdate, sendFeedback,
    openUrl, openAuthBrowser, openInstaPay, hasNoorCookies, clearNoorSession, copy, toast, haptic, setHapticsEnabled, setSystemBars, clearCache,
    openTab: () => {},
    back: () => false,
  };
})();
