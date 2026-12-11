/**
 * Midad Web Reader — Full-Screen Multi-Format Reader (PDF, EPUB, CBZ, FB2, TXT, HTML)
 * Includes: Per-Page Adaptive Auto-Crop Margins, 4 Reading Themes, Zoom, Dimmer, Chapters, Bookmarks & Search.
 */
window.MidadWebReader = (function () {
  const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';

  let _pdfLibPromise = null;
  let _zipLibPromise = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = Array.from(document.scripts || []).find(s => s.src === src);
      if (existing && existing.dataset.loaded === '1') return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = '1'; resolve(); };
      s.onerror = () => reject(new Error('فشل تحميل مكتبة القراءة: ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensurePdfJs() {
    if (window.pdfjsLib) return window.pdfjsLib;
    if (!_pdfLibPromise) {
      _pdfLibPromise = loadScript(PDFJS_URL).then(() => {
        if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        }
        return window.pdfjsLib;
      });
    }
    return _pdfLibPromise;
  }

  async function ensureJsZip() {
    if (window.JSZip) return window.JSZip;
    if (!_zipLibPromise) _zipLibPromise = loadScript(JSZIP_URL).then(() => window.JSZip);
    return _zipLibPromise;
  }

  let _unrarPromise = null;
  async function fetchUrlWithAndroidFallback(url) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch (_) {}
    if (window.KTB && window.KTB.isAndroid && window.KTB.isAndroid()) {
      const r2 = await fetch('https://midad-local.app/remote?url=' + encodeURIComponent(url));
      if (r2.ok) return r2;
    }
    throw new Error('تعذر تحميل محرك فك ضغط CBR');
  }

  async function ensureUnrar() {
    if (_unrarPromise) return _unrarPromise;
    _unrarPromise = (async () => {
      const esmUrl = 'https://cdn.jsdelivr.net/npm/node-unrar-js@2.0.2/+esm';
      const wasmUrl = 'https://cdn.jsdelivr.net/npm/node-unrar-js@2.0.2/dist/js/unrar.wasm';
      const modPromise = import(esmUrl).catch(async () => {
        const r = await fetchUrlWithAndroidFallback(esmUrl);
        const code = await r.text();
        const burl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        try { return await import(burl); } finally { URL.revokeObjectURL(burl); }
      });
      const wasmPromise = fetchUrlWithAndroidFallback(wasmUrl).then(r => r.arrayBuffer());
      const [mod, wasmBinary] = await Promise.all([modPromise, wasmPromise]);
      return { createExtractorFromData: mod.createExtractorFromData, wasmBinary };
    })().catch(e => {
      _unrarPromise = null;
      throw e;
    });
    return _unrarPromise;
  }

  const THEMES = ['dark', 'sepia', 'sage', 'light', 'eink'];
  const THEME_LABELS = { dark: 'داكن', sepia: 'دافئ', sage: 'حجري', light: 'نهاري', eink: 'حبر E-Ink' };
  const PREFS_KEY = 'midad_web_reader_prefs_v1';

  let overlay = null;
  let st = null;
  let observer = null;
  let openFlag = false;
  let sessionTimer = null;
  let scrollRafId = 0;

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function savePrefs(patch) {
    const cur = Object.assign(loadPrefs(), patch || {});
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(cur)); } catch (_) {}
    return cur;
  }

  function hashKey(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) | 0;
    return String(h);
  }

  // ------------------------------ Adaptive Auto-Crop Engine ------------------------------
  function detectCropRectFromCanvas(canvas) {
    const sw = canvas.width;
    const sh = canvas.height;
    const def = { left: 0, top: 0, right: 1, bottom: 1 };
    if (sw < 24 || sh < 24) return def;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, sw, sh).data;

    // 1. Estimate background paper luminance from outer margin pixels (supports tinted/scanned pages)
    const edgeHist = new Uint32Array(256);
    let edgeCount = 0;
    const rim = Math.max(4, Math.min(10, Math.floor(sw / 16)));
    for (let y = 2; y < sh - 2; y += 2) {
      const yEdge = (y < rim + 2 || y >= sh - rim - 2);
      const rowOff = y * sw;
      for (let x = 2; x < sw - 2; x += 2) {
        if (!yEdge && x >= rim + 2 && x < sw - rim - 2) continue;
        const p = (rowOff + x) * 4;
        const lum = Math.round((data[p] * 30 + data[p + 1] * 59 + data[p + 2] * 11) / 100);
        if (lum >= 135) {
          edgeHist[lum]++;
          edgeCount++;
        }
      }
    }
    let paperLum = 248;
    if (edgeCount >= 20) {
      const targetIdx = Math.floor((edgeCount * 65) / 100);
      let acc = 0;
      for (let l = 0; l < 256; l++) {
        acc += edgeHist[l];
        if (acc >= targetIdx) { paperLum = l; break; }
      }
    }
    const inkThresh = Math.max(115, Math.min(238, paperLum - 22));

    const colInk = new Uint16Array(sw);
    const rowInk = new Uint16Array(sh);
    for (let y = 2; y < sh - 2; y += 2) {
      const rowOff = y * sw;
      for (let x = 2; x < sw - 2; x += 2) {
        const p = (rowOff + x) * 4;
        const lum = (data[p] * 30 + data[p + 1] * 59 + data[p + 2] * 11) / 100;
        if (lum < inkThresh) {
          colInk[x] += 2;
          rowInk[y] += 2;
          if (x + 1 < sw) colInk[x + 1]++;
          if (y + 1 < sh) rowInk[y + 1]++;
        }
      }
    }

    const colHit = new Uint8Array(sw);
    const rowHit = new Uint8Array(sh);
    for (let x = 3; x < sw - 3; x++) {
      if (colInk[x] >= 2 || (colInk[x] === 1 && (colInk[x - 1] >= 2 || colInk[x + 1] >= 2))) colHit[x] = 1;
    }
    for (let y = 3; y < sh - 3; y++) {
      if (rowInk[y] >= 2 || (rowInk[y] === 1 && (rowInk[y - 1] >= 2 || rowInk[y + 1] >= 2))) rowHit[y] = 1;
    }

    let minX = sw, maxX = -1, minY = sh, maxY = -1;
    for (let x = 3; x < sw - 3; x++) { if (colHit[x]) { minX = x; break; } }
    for (let x = sw - 4; x >= 3; x--) { if (colHit[x]) { maxX = x; break; } }
    const gapX = Math.max(4, Math.floor(sw / 22));
    const edgeBandX = Math.max(6, Math.floor(sw / 16));
    if (minX < edgeBandX && maxX > minX) {
      let blankRun = 0, realStart = -1;
      for (let x = minX; x < Math.min(maxX, Math.floor(sw / 4)); x++) {
        if (!colHit[x]) blankRun++;
        else { if (blankRun >= gapX) { realStart = x; break; } blankRun = 0; }
      }
      if (realStart > minX) minX = realStart;
    }
    if (maxX > sw - edgeBandX && maxX > minX) {
      let blankRun = 0, realEnd = -1;
      for (let x = maxX; x > Math.max(minX, Math.floor((sw * 3) / 4)); x--) {
        if (!colHit[x]) blankRun++;
        else { if (blankRun >= gapX) { realEnd = x; break; } blankRun = 0; }
      }
      if (realEnd > minX && realEnd < maxX) maxX = realEnd;
    }
    for (let y = 3; y < sh - 3; y++) { if (rowHit[y]) { minY = y; break; } }
    for (let y = sh - 4; y >= 3; y--) { if (rowHit[y]) { maxY = y; break; } }

    if (maxX > minX && maxY > minY) {
      const l = Math.max(0, (minX / sw) - 0.015);
      const t = Math.max(0, (minY / sh) - 0.018);
      const r = Math.min(1, ((maxX + 1) / sw) + 0.015);
      const b = Math.min(1, ((maxY + 1) / sh) + 0.018);
      if ((r - l) >= 0.34 && (b - t) >= 0.30) return { left: l, top: t, right: r, bottom: b };
    }
    return def;
  }

  // ------------------------------ UI Shell Creation ------------------------------
  function ensureDom() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'midadWebReader';
    overlay.className = 'mwr-overlay hidden';
    overlay.setAttribute('data-rmode', 'sepia');
    overlay.innerHTML = [
      '<div class="mwr-dimmer" id="mwrDimmer"></div>',
      '<header class="mwr-topbar">',
      '  <button type="button" class="mwr-pill" id="mwrCloseBtn">رجوع</button>',
      '  <div class="mwr-title" id="mwrTitle">قارئ مداد</div>',
      '  <div class="mwr-actions">',
      '    <button type="button" class="mwr-pill" id="mwrFsBtn" title="ملء الشاشة وإخفاء الأشرطة">⛶ ملء</button>',
      '    <button type="button" class="mwr-pill" id="mwrReflowBtn" style="display:none">تنسيق النص</button>',
      '    <button type="button" class="mwr-pill" id="mwrSearchBtn">بحث</button>',
      '    <button type="button" class="mwr-pill" id="mwrCropBtn">قص الحواف</button>',
      '    <button type="button" class="mwr-pill accent" id="mwrModeBtn">دافئ</button>',
      '    <button type="button" class="mwr-pill" id="mwrBmBtn">☆ تعليم</button>',
      '    <button type="button" class="mwr-pill" id="mwrChapBtn">الفصول</button>',
      '    <button type="button" class="mwr-pill" id="mwrAaBtn">خصائص Aa</button>',
      '    <button type="button" class="mwr-pill" id="mwrExportBtn" title="حفظ نسخة على الجهاز">حفظ ⬇</button>',
      '  </div>',
      '</header>',
      '<main class="mwr-scroll" id="mwrScroll"><div class="mwr-loading" id="mwrLoading">جاري فتح الكتاب...</div></main>',
      '<div class="mwr-ministatus" id="mwrMiniStatus"></div>',
      '<div class="mwr-selbar hidden" id="mwrSelBar">',
      '  <button type="button" class="mwr-selbtn" data-hl="#fde047" style="background:#fde047">أصفر</button>',
      '  <button type="button" class="mwr-selbtn" data-hl="#86efac" style="background:#86efac">أخضر</button>',
      '  <button type="button" class="mwr-selbtn" data-hl="#93c5fd" style="background:#93c5fd">أزرق</button>',
      '  <button type="button" class="mwr-selbtn" data-hl="#f9a8d4" style="background:#f9a8d4">وردي</button>',
      '  <button type="button" class="mwr-selbtn" id="mwrSelNoteBtn" style="background:#10b981;color:#fff">+ ملاحظة</button>',
      '  <button type="button" class="mwr-selbtn" id="mwrSelDictBtn" style="background:#c084fc">قاموس</button>',
      '  <button type="button" class="mwr-selbtn" id="mwrSelTrBtn" style="background:#38bdf8">ترجمة</button>',
      '  <button type="button" class="mwr-selbtn" id="mwrSelCopyBtn" style="background:#334155;color:#f8fafc">نسخ</button>',
      '</div>',
      '<footer class="mwr-botbar">',
      '  <button type="button" class="mwr-pill" id="mwrPrevBtn">‹</button>',
      '  <input type="range" class="mwr-slider" id="mwrSlider" min="0" max="1" value="0">',
      '  <span class="mwr-page-lbl" id="mwrPageLbl">1 / 1</span>',
      '  <button type="button" class="mwr-pill" id="mwrNextBtn">›</button>',
      '</footer>',
      '<div class="mwr-drawer hidden" id="mwrDrawer"><div class="mwr-sheet" id="mwrSheet"></div></div>',
    ].join('');
    document.body.appendChild(overlay);

    overlay.querySelector('#mwrCloseBtn').onclick = close;
    const fsBtn = overlay.querySelector('#mwrFsBtn');
    const syncFsBtn = () => {
      if (!fsBtn) return;
      const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
      fsBtn.textContent = active ? '✓ ملء' : '⛶ ملء';
      fsBtn.classList.toggle('active', active);
    };
    if (fsBtn) {
      fsBtn.onclick = () => {
        if (window.KTB && window.KTB.toggleFullscreen) window.KTB.toggleFullscreen();
      };
    }
    document.addEventListener('fullscreenchange', syncFsBtn);
    document.addEventListener('webkitfullscreenchange', syncFsBtn);
    syncFsBtn();
    overlay.querySelector('#mwrReflowBtn').onclick = togglePdfReflow;
    overlay.querySelector('#mwrModeBtn').onclick = cycleTheme;
    overlay.querySelector('#mwrCropBtn').onclick = toggleCrop;
    overlay.querySelector('#mwrBmBtn').onclick = toggleBookmark;
    overlay.querySelector('#mwrChapBtn').onclick = openChaptersDrawer;
    overlay.querySelector('#mwrSearchBtn').onclick = openSearchDrawer;
    overlay.querySelector('#mwrAaBtn').onclick = openSettingsDrawer;
    overlay.querySelector('#mwrExportBtn').onclick = () => st && window.KTB && window.KTB.exportBookToDevice && window.KTB.exportBookToDevice(st.uri, st.fileName);
    overlay.querySelector('#mwrPrevBtn').onclick = () => stepPage(-1);
    overlay.querySelector('#mwrNextBtn').onclick = () => stepPage(1);
    overlay.querySelector('#mwrSlider').oninput = (e) => goToPage(Number(e.target.value), true);
    overlay.querySelector('#mwrDrawer').onclick = (e) => {
      if (e.target.id === 'mwrDrawer') e.target.classList.add('hidden');
    };
    const scrEl = overlay.querySelector('#mwrScroll');
    let tapPt = null;
    let tapMovedTooFar = false;
    scrEl.addEventListener('pointerdown', (e) => {
      tapPt = { x: e.clientX, y: e.clientY };
      tapMovedTooFar = false;
    }, { passive: true });
    scrEl.addEventListener('pointermove', (e) => {
      if (!tapPt || tapMovedTooFar) return;
      if (Math.hypot(e.clientX - tapPt.x, e.clientY - tapPt.y) >= 10) {
        tapMovedTooFar = true;
      }
    }, { passive: true });
    scrEl.onclick = (e) => {
      if (tapMovedTooFar) { tapMovedTooFar = false; tapPt = null; return; }
      tapPt = null;
      const mk = e.target.closest('mark.mwr-hl');
      if (mk) {
        e.stopPropagation();
        openHighlightActionSheet(mk.dataset.hlId);
        return;
      }
      if (e.target.closest('button, a, input, select, .mwr-selbar')) return;
      if (window.getSelection && String(window.getSelection()).trim().length > 0) return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const rx = e.clientX / vw;
      const ry = e.clientY / vh;
      if (rx < 0.22 || rx > 0.78 || ry < 0.22 || ry > 0.78) return;
      overlay.classList.toggle('bars-hidden');
    };
    scrEl.addEventListener('scroll', onScrollTrack, { passive: true });
    bindSelectionBarEvents(scrEl);
    return overlay;
  }

  function stepScreen(delta) {
    if (!overlay || !st) return;
    const scr = overlay.querySelector('#mwrScroll');
    if (!scr) return;
    const stepPx = Math.max(180, Math.round(scr.clientHeight * 0.88));
    if (st.kind === 'epub' || st.kind === 'text') {
      const atEnd = delta > 0 && (scr.scrollTop + scr.clientHeight >= scr.scrollHeight - 16);
      const atTop = delta < 0 && scr.scrollTop <= 16;
      if ((atEnd && st.curPage < st.totalPages - 1) || (atTop && st.curPage > 0)) {
        stepPage(delta);
        return;
      }
    }
    scr.scrollBy({ top: delta * stepPx, behavior: 'smooth' });
  }

  function applyThemeAndDimmer() {
    if (!overlay || !st) return;
    overlay.setAttribute('data-rmode', st.mode);
    overlay.setAttribute('data-contrast', String(st.contrast || 0));
    overlay.classList.toggle('show-ministatus', Boolean(st.miniStatus));
    const modeBtn = overlay.querySelector('#mwrModeBtn');
    if (modeBtn) modeBtn.textContent = st.mode === 'eink' ? 'حبر' : (THEME_LABELS[st.mode] || 'داكن');
    const dimEl = overlay.querySelector('#mwrDimmer');
    if (dimEl) dimEl.style.opacity = String((st.dimmer || 0) / 100);
    const cropBtn = overlay.querySelector('#mwrCropBtn');
    if (cropBtn) {
      cropBtn.textContent = st.crop ? '✓ قص الحواف' : 'قص الحواف';
      cropBtn.classList.toggle('active', !!st.crop);
    }
    const reflowBtn = overlay.querySelector('#mwrReflowBtn');
    if (reflowBtn) {
      const showRf = (st.kind === 'pdf' || st.isPdfReflow);
      reflowBtn.style.display = showRf ? '' : 'none';
      reflowBtn.textContent = st.isPdfReflow ? 'PDF أصلي' : 'تنسيق النص';
      reflowBtn.classList.toggle('active', !!st.isPdfReflow);
    }
    const scr = overlay.querySelector('#mwrScroll');
    if (scr) scr.classList.toggle('cropped', !!st.crop);
    updateMinimalStatus();
  }

  function cycleTheme() {
    if (!st) return;
    st.mode = THEMES[(THEMES.indexOf(st.mode) + 1) % THEMES.length];
    savePrefs({ mode: st.mode });
    applyThemeAndDimmer();
  }

  function toggleCrop() {
    if (!st) return;
    st.crop = !st.crop;
    try {
      localStorage.setItem('midad_web_crop_' + st.bookKey, st.crop ? '1' : '0');
      savePrefs({ crop: st.crop });
    } catch (_) {}
    applyThemeAndDimmer();
    if (st.kind === 'pdf') {
      st.renderedPages.clear();
      st.cropCache.clear();
      overlay.querySelectorAll('.mwr-page-slot').forEach(el => { el.dataset.rendered = '0'; });
      renderVisiblePdfSlots();
    } else if (st.kind === 'cbz') {
      renderCbzChapter();
    } else {
      const rw = overlay.querySelector('.mwr-reflow-wrap');
      if (rw) rw.classList.toggle('tight', !!st.crop);
    }
    window.KTB && window.KTB.toast(st.crop ? 'تم تفعيل القص التلقائي للحواف ✓' : 'تم استعادة الهوامش الكاملة');
  }

  function persistProgress(forceTelemetry) {
    if (!st) return;
    const total = Math.max(1, st.totalPages || 1);
    const cur = Math.max(0, Math.min(total - 1, st.curPage || 0));
    const pct = total > 1 ? Math.round((cur * 100) / (total - 1)) : 100;
    try {
      localStorage.setItem('midad_web_page_' + st.bookKey, String(cur));
      const rp = JSON.parse(localStorage.getItem('wq_read_progress') || '{}') || {};
      rp[st.uri] = { page: cur + 1, total, pct, label: `صفحة ${cur + 1} / ${total}`, at: Date.now() };
      localStorage.setItem('wq_read_progress', JSON.stringify(rp));

      if (forceTelemetry) {
        const tel = JSON.parse(localStorage.getItem('wq_reader_telemetry') || '{}') || {};
        const prev = tel[st.uri] || {};
        const prevMax = Number(prev.maxPage || 0);
        const now = Date.now();
        const addMin = Math.max(0, Math.round((now - st.lastTickAt) / 60000));
        st.lastTickAt = now;
        tel[st.uri] = {
          uri: st.uri,
          title: st.title,
          lastPage: cur + 1,
          maxPage: Math.max(prevMax, cur + 1),
          totalPages: total,
          pct,
          minutes: Number(prev.minutes || 0) + addMin,
          lastReadAt: now,
        };
        localStorage.setItem('wq_reader_telemetry', JSON.stringify(tel));
        window.KTB && window.KTB.ev('readerTelemetry', tel);
      }
    } catch (_) {}
  }

  function updateMinimalStatus() {
    if (!overlay || !st) return;
    const ms = overlay.querySelector('#mwrMiniStatus');
    if (!ms) return;
    const total = Math.max(1, st.totalPages || 1);
    const cur = Math.max(0, Math.min(total - 1, st.curPage || 0));
    const pct = total <= 1 ? 100 : Math.round(((cur + 1) * 100) / total);
    const label = (st.kind === 'epub' || st.kind === 'text') ? `فصل ${cur + 1}/${total}` : `${cur + 1}/${total}`;
    const txt = `${label} • ${pct}%`;
    if (ms.textContent !== txt) ms.textContent = txt;
  }

  function updatePageUi() {
    if (!overlay || !st) return;
    const total = Math.max(1, st.totalPages || 1);
    const cur = Math.max(0, Math.min(total - 1, st.curPage || 0));
    const lbl = overlay.querySelector('#mwrPageLbl');
    const sl = overlay.querySelector('#mwrSlider');
    if (lbl) lbl.textContent = (st.kind === 'epub' || st.kind === 'text') ? `فصل ${cur + 1} / ${total}` : `${cur + 1} / ${total}`;
    if (sl) {
      sl.max = String(Math.max(0, total - 1));
      sl.value = String(cur);
    }
    const bms = st.bookmarks || [];
    const bmBtn = overlay.querySelector('#mwrBmBtn');
    if (bmBtn) {
      const on = bms.some(x => x.idx === cur);
      bmBtn.textContent = on ? '★ مُعلّمة' : '☆ تعليم';
      bmBtn.classList.toggle('accent', on);
    }
    updateMinimalStatus();
  }

  function toggleBookmark() {
    if (!st) return;
    const cur = st.curPage || 0;
    const idx = st.bookmarks.findIndex(b => b.idx === cur);
    if (idx >= 0) {
      st.bookmarks.splice(idx, 1);
      window.KTB && window.KTB.toast && window.KTB.toast('تمت إزالة الإشارة');
    } else {
      st.bookmarks.push({ idx: cur, label: ((st.kind === 'epub' || st.kind === 'text') ? 'فصل ' : 'صفحة ') + (cur + 1), at: Date.now() });
      window.KTB && window.KTB.toast && window.KTB.toast('تم حفظ إشارة مرجعية ✓');
    }
    try { localStorage.setItem('midad_web_bm_' + st.bookKey, JSON.stringify(st.bookmarks)); } catch (_) {}
    updatePageUi();
  }

  function stepPage(delta) {
    if (!st) return;
    goToPage((st.curPage || 0) + delta, false);
  }

  function goToPage(idx, instant) {
    if (!st) return;
    const clamped = Math.max(0, Math.min(Math.max(0, (st.totalPages || 1) - 1), idx));
    st.curPage = clamped;
    updatePageUi();
    persistProgress(true);
    if (st.kind === 'epub' || st.kind === 'text') {
      renderCurrentEpubChapter();
      return;
    }
    const slot = overlay.querySelector(`.mwr-page-slot[data-page="${clamped}"]`);
    if (slot) slot.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
  }

  function onScrollTrack() {
    if (!st || (st.kind !== 'pdf' && st.kind !== 'cbz')) return;
    if (scrollRafId) return;
    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = 0;
      if (!st || !overlay || (st.kind !== 'pdf' && st.kind !== 'cbz')) return;
      const scr = overlay.querySelector('#mwrScroll');
      if (!scr) return;
      const midY = scr.getBoundingClientRect().top + scr.clientHeight * 0.35;
      let bestIdx = st.curPage || 0;
      let bestDist = Infinity;
      const slots = scr.querySelectorAll('.mwr-page-slot');
      for (const s of slots) {
        const rect = s.getBoundingClientRect();
        const dist = Math.abs(rect.top - midY);
        if (rect.top <= midY && rect.bottom >= midY) {
          bestIdx = Number(s.dataset.page || 0);
          break;
        }
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = Number(s.dataset.page || 0);
        }
      }
      if (bestIdx !== st.curPage) {
        st.curPage = bestIdx;
        updatePageUi();
        persistProgress(false);
        if (st.kind === 'pdf') reclaimDistantPdfCanvases(bestIdx);
      }
    });
  }

  // ------------------------------ Byte Loading & Format Detection ------------------------------
  async function loadBookBytes(uri, fileName, referer) {
    let u = String(uri || '');
    if (u.startsWith('idb://')) {
      const b = await window.KTB._getBlobByUri(u);
      if (!b) throw new Error('ملف الكتاب غير موجود في مكتبة المتصفح');
      return new Uint8Array(await b.arrayBuffer());
    }
    const isAndroid = Boolean(window.KTB && window.KTB.isAndroid && window.KTB.isAndroid());
    if (/^https?:/i.test(u) && !u.startsWith('https://midad-local.app/')) {
      if (/https?:\/\/(?:www\.)?mediafire\.com\/file\//i.test(u) && window.KOTOB_SOURCES && typeof window.KOTOB_SOURCES.resolveMediaFireDirect === 'function') {
        const direct = await window.KOTOB_SOURCES.resolveMediaFireDirect(u).catch(() => null);
        if (direct) u = direct;
        else throw new Error('تعذر استخراج الرابط المباشر للملف من MediaFire');
      }
      const extMatch = (String(fileName || '') + ' ' + u).match(/\.(cbr|cbz|epub|pdf|docx|rtf|fb2|html?|txt)(?:$|\?|\s)/i);
      const safeExt = extMatch ? extMatch[1].toLowerCase() : 'pdf';
      const reqUrl = isAndroid
        ? ('https://midad-local.app/remote?url=' + encodeURIComponent(u) + (referer ? '&referer=' + encodeURIComponent(referer) : ''))
        : ('/api/download?url=' + encodeURIComponent(u) + '&name=' + encodeURIComponent('book.' + safeExt) + (referer ? '&referer=' + encodeURIComponent(referer) : ''));
      const r = await fetch(reqUrl);
      if (!r.ok) throw new Error('تعذر جلب ملف الكتاب من السيرفر (' + r.status + ')');
      return new Uint8Array(await r.arrayBuffer());
    }
    if (isAndroid && (/^content:\/\//i.test(u) || /^file:\/\//i.test(u) || u.startsWith('/'))) {
      const r = await fetch('https://midad-local.app/file?uri=' + encodeURIComponent(u));
      if (!r.ok) throw new Error('تعذر فتح الملف المحفوظ على الجهاز (' + r.status + ')');
      return new Uint8Array(await r.arrayBuffer());
    }
    const r = await fetch(u);
    if (!r.ok) throw new Error('تعذر قراءة ملف الكتاب (' + r.status + ')');
    return new Uint8Array(await r.arrayBuffer());
  }

  async function detectBookFormat(bytes, fileName) {
    if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'pdf';
    if (bytes.length >= 4 && bytes[0] === 0x52 && bytes[1] === 0x61 && bytes[2] === 0x72 && bytes[3] === 0x21) return 'cbr';
    if (bytes.length >= 5 && bytes[0] === 0x7b && bytes[1] === 0x5c && bytes[2] === 0x72 && bytes[3] === 0x74 && bytes[4] === 0x66) return 'rtf';
    const low = String(fileName || '').toLowerCase();
    if (bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
      if (low.endsWith('.cbz')) return 'cbz';
      if (low.endsWith('.epub')) return 'epub';
      if (low.endsWith('.docx')) return 'docx';
      const JSZip = await ensureJsZip();
      const zip = await JSZip.loadAsync(bytes);
      if (zip.file('word/document.xml')) return 'docx';
      return zip.file('META-INF/container.xml') ? 'epub' : 'cbz';
    }
    if (low.endsWith('.cbr')) return 'cbr';
    if (low.endsWith('.docx')) return 'docx';
    if (low.endsWith('.rtf')) return 'rtf';
    if (low.endsWith('.fb2')) return 'fb2';
    if (low.endsWith('.html') || low.endsWith('.htm')) return 'html';
    return 'txt';
  }

  // ------------------------------ PDF Renderer ------------------------------
  async function setupPdf(bytes, savedPage) {
    const pdfjs = await ensurePdfJs();
    const doc = await pdfjs.getDocument({ data: bytes }).promise;
    st.kind = 'pdf';
    st.pdfDoc = doc;
    st.totalPages = doc.numPages;
    try {
      const pc = JSON.parse(localStorage.getItem('midad_web_pdf_pages_v1') || '{}');
      pc[st.uri] = doc.numPages;
      localStorage.setItem('midad_web_pdf_pages_v1', JSON.stringify(pc));
    } catch (_) {}

    const scr = overlay.querySelector('#mwrScroll');
    scr.innerHTML = '';
    const p1 = await doc.getPage(1);
    const vp1 = p1.getViewport({ scale: 1 });
    const aspect = vp1.height / Math.max(1, vp1.width);
    const estW = Math.min(860, scr.clientWidth || 720);

    for (let i = 0; i < doc.numPages; i++) {
      const slot = document.createElement('div');
      slot.className = 'mwr-page-slot';
      slot.dataset.page = String(i);
      slot.dataset.rendered = '0';
      slot.style.minHeight = Math.max(240, Math.round(estW * aspect)) + 'px';
      slot.innerHTML = `<canvas class="mwr-pdf-canvas"></canvas>`;
      scr.appendChild(slot);
    }

    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.isIntersecting) {
          const pIdx = Number(ent.target.dataset.page || 0);
          queuePdfRender(pIdx, 0);
          queuePdfRender(pIdx + 1, 1);
          queuePdfRender(pIdx - 1, 1);
          reclaimDistantPdfCanvases(pIdx);
        }
      }
    }, { root: scr, rootMargin: '600px 0px' });
    scr.querySelectorAll('.mwr-page-slot').forEach(el => observer.observe(el));

    // Read outline chapters if embedded in PDF
    try {
      const outline = await doc.getOutline();
      if (Array.isArray(outline) && outline.length) {
        for (const it of outline.slice(0, 60)) {
          let pageIdx = 0;
          if (typeof it.dest === 'string') {
            const dest = await doc.getDestination(it.dest);
            if (Array.isArray(dest) && dest[0]) pageIdx = await doc.getPageIndex(dest[0]);
          } else if (Array.isArray(it.dest) && it.dest[0]) {
            pageIdx = await doc.getPageIndex(it.dest[0]);
          }
          st.chapters.push({ title: it.title || ('فصل ' + (st.chapters.length + 1)), idx: pageIdx });
        }
      }
    } catch (_) {}

    st.curPage = Math.max(0, Math.min(doc.numPages - 1, savedPage || 0));
    updatePageUi();
    applyThemeAndDimmer();
    if (st.curPage > 0) {
      setTimeout(() => goToPage(st.curPage, true), 30);
    } else {
      queuePdfRender(0, 0);
      queuePdfRender(1, 1);
    }
  }

  function queuePdfRender(pageIdx, priority) {
    if (!st || st.kind !== 'pdf' || !st.pdfDoc || pageIdx < 0 || pageIdx >= st.totalPages) return;
    if (st.renderedPages.has(pageIdx)) return;
    if (!st.pdfQueue) st.pdfQueue = [];
    const existing = st.pdfQueue.find(x => x.idx === pageIdx);
    if (existing) {
      if (priority < existing.pri) existing.pri = priority;
      return;
    }
    st.pdfQueue.push({ idx: pageIdx, pri: priority });
    drainPdfQueue();
  }

  async function drainPdfQueue() {
    if (!st || st.pdfRenderingActive || !st.pdfQueue || !st.pdfQueue.length) return;
    st.pdfRenderingActive = true;
    try {
      while (st && st.kind === 'pdf' && st.pdfQueue && st.pdfQueue.length) {
        const cur = st.curPage || 0;
        st.pdfQueue.sort((a, b) => (a.pri - b.pri) || (Math.abs(a.idx - cur) - Math.abs(b.idx - cur)));
        const item = st.pdfQueue.shift();
        if (!item) continue;
        if (Math.abs(item.idx - cur) > 6) continue;
        await renderPdfSlot(item.idx);
      }
    } finally {
      if (st) st.pdfRenderingActive = false;
    }
  }

  function reclaimDistantPdfCanvases(centerIdx) {
    if (!st || st.kind !== 'pdf' || !overlay) return;
    const minKeep = centerIdx - 5;
    const maxKeep = centerIdx + 6;
    for (const pIdx of Array.from(st.renderedPages)) {
      if (pIdx < minKeep || pIdx > maxKeep) {
        const slot = overlay.querySelector(`.mwr-page-slot[data-page="${pIdx}"]`);
        if (slot) {
          const cv = slot.querySelector('canvas');
          if (cv) {
            cv.width = 0;
            cv.height = 0;
          }
          slot.dataset.rendered = '0';
        }
        st.renderedPages.delete(pIdx);
      }
    }
  }

  function renderVisiblePdfSlots() {
    if (!st || st.kind !== 'pdf' || !overlay) return;
    const cur = st.curPage || 0;
    reclaimDistantPdfCanvases(cur);
    for (let i = Math.max(0, cur - 2); i <= Math.min(st.totalPages - 1, cur + 3); i++) {
      queuePdfRender(i, i === cur ? 0 : 1);
    }
  }

  async function renderPdfSlot(pageIdx) {
    if (!st || st.kind !== 'pdf' || !st.pdfDoc || pageIdx < 0 || pageIdx >= st.totalPages) return;
    const slot = overlay.querySelector(`.mwr-page-slot[data-page="${pageIdx}"]`);
    if (!slot || slot.dataset.rendered === '1' || slot.dataset.rendering === '1') return;
    slot.dataset.rendering = '1';
    try {
      const page = await st.pdfDoc.getPage(pageIdx + 1);
      const scrW = Math.min(860, (overlay.querySelector('#mwrScroll').clientWidth || window.innerWidth) - (st.crop ? 0 : 16));
      const dpr = Math.min(2.2, window.devicePixelRatio || 1);
      const zoomMult = (st.zoom || 100) / 100;
      const baseVp = page.getViewport({ scale: 1 });

      let cropRect = st.cropCache.get(pageIdx);
      if (st.crop && !cropRect) {
        const probeW = 180;
        const probeScale = probeW / Math.max(1, baseVp.width);
        const probeVp = page.getViewport({ scale: probeScale });
        const pc = document.createElement('canvas');
        pc.width = Math.max(24, Math.round(probeVp.width));
        pc.height = Math.max(24, Math.round(probeVp.height));
        const pCtx = pc.getContext('2d', { willReadFrequently: true });
        pCtx.fillStyle = '#ffffff';
        pCtx.fillRect(0, 0, pc.width, pc.height);
        await page.render({ canvasContext: pCtx, viewport: probeVp }).promise;
        cropRect = detectCropRectFromCanvas(pc);
        st.cropCache.set(pageIdx, cropRect);
      }

      const doCrop = st.crop && cropRect && ((cropRect.right - cropRect.left) < 0.985 || (cropRect.bottom - cropRect.top) < 0.985);
      const cw = doCrop ? (cropRect.right - cropRect.left) : 1;
      const ch = doCrop ? (cropRect.bottom - cropRect.top) : 1;
      const fullRenderScale = (scrW / Math.max(1, baseVp.width * cw)) * dpr * zoomMult;
      const vp = page.getViewport({ scale: Math.min(3.5, Math.max(1.0, fullRenderScale)) });

      const canvas = slot.querySelector('canvas');
      if (doCrop) {
        const tmp = document.createElement('canvas');
        tmp.width = Math.round(vp.width);
        tmp.height = Math.round(vp.height);
        const tCtx = tmp.getContext('2d');
        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(0, 0, tmp.width, tmp.height);
        await page.render({ canvasContext: tCtx, viewport: vp }).promise;

        const sx = Math.max(0, Math.round(cropRect.left * tmp.width));
        const sy = Math.max(0, Math.round(cropRect.top * tmp.height));
        const sw = Math.min(tmp.width - sx, Math.max(20, Math.round(cw * tmp.width)));
        const sh = Math.min(tmp.height - sy, Math.max(20, Math.round(ch * tmp.height)));
        canvas.width = sw;
        canvas.height = sh;
        const cCtx = canvas.getContext('2d');
        cCtx.drawImage(tmp, sx, sy, sw, sh, 0, 0, sw, sh);
        slot.style.minHeight = Math.round((scrW * zoomMult) * (sh / Math.max(1, sw))) + 'px';
      } else {
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        const cCtx = canvas.getContext('2d');
        cCtx.fillStyle = '#ffffff';
        cCtx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: cCtx, viewport: vp }).promise;
        slot.style.minHeight = Math.round((scrW * zoomMult) * (vp.height / Math.max(1, vp.width))) + 'px';
      }
      slot.style.maxWidth = Math.round(Math.min(860, scrW) * zoomMult) + 'px';
      slot.dataset.rendered = '1';
      st.renderedPages.add(pageIdx);
    } catch (_) {
    } finally {
      slot.dataset.rendering = '0';
    }
  }

  // ------------------------------ EPUB / CBZ / TXT Readers ------------------------------
  async function setupEpub(bytes, savedChap) {
    const JSZip = await ensureJsZip();
    const zip = await JSZip.loadAsync(bytes);
    const contXml = await zip.file('META-INF/container.xml').async('string');
    const opfPathM = contXml.match(/full-path=["']([^"']+)["']/i);
    const opfPath = opfPathM ? opfPathM[1] : '';
    const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const opfXml = await zip.file(opfPath).async('string');
    const p = new DOMParser();
    const doc = p.parseFromString(opfXml, 'application/xml');

    const idToHref = new Map();
    doc.querySelectorAll('manifest > item').forEach(it => {
      idToHref.set(it.getAttribute('id'), it.getAttribute('href'));
    });

    const spineHrefs = [];
    doc.querySelectorAll('spine > itemref').forEach(ref => {
      const h = idToHref.get(ref.getAttribute('idref'));
      if (h) spineHrefs.push(decodeURIComponent(h.split('#')[0]));
    });

    // Map ZIP image files to Blob URLs for offline inline artwork
    const imgMap = new Map();
    const entries = Object.keys(zip.files);
    for (const k of entries) {
      if (/\.(png|jpe?g|gif|webp|svg)$/i.test(k) && !zip.files[k].dir) {
        const b = await zip.files[k].async('blob');
        imgMap.set(k, URL.createObjectURL(b));
      }
    }

    st.kind = 'epub';
    st.zip = zip;
    st.opfDir = opfDir;
    st.imgMap = imgMap;
    st.spineHrefs = spineHrefs;
    st.totalPages = Math.max(1, spineHrefs.length);
    st.chapters = spineHrefs.map((h, i) => ({ title: 'الفصل ' + (i + 1) + ' — ' + h.split('/').pop(), idx: i }));
    st.curPage = Math.max(0, Math.min(st.totalPages - 1, savedChap || 0));
    updatePageUi();
    await renderCurrentEpubChapter();
  }

  async function renderCurrentEpubChapter() {
    if (!st || !overlay) return;
    const scr = overlay.querySelector('#mwrScroll');
    const marginCls = st.marginIdx === 0 ? ' margin-0' : (st.marginIdx === 2 ? ' margin-2' : '');
    const justCls = st.justify ? ' justify' : '';
    const lhVal = st.lineHeightIdx === 0 ? '1.58' : (st.lineHeightIdx === 2 ? '2.22' : '1.90');
    const wrapCls = 'mwr-reflow-wrap' + (st.crop ? ' tight' : marginCls) + justCls;
    if (st.kind === 'text') {
      const wrap = document.createElement('div');
      wrap.className = wrapCls;
      wrap.style.fontSize = (st.fontPx || 19) + 'px';
      wrap.style.lineHeight = lhVal;
      wrap.style.fontFamily = st.serif ? "'Amiri', Georgia, serif" : "inherit";
      wrap.innerHTML = st.textChunks[st.curPage || 0] || '';
      scr.innerHTML = '';
      scr.appendChild(wrap);
      restoreChapterHighlights(wrap, st.curPage || 0);
      scr.scrollTop = 0;
      return;
    }

    const href = st.spineHrefs[st.curPage || 0];
    const fullPath = st.opfDir + href;
    const f = st.zip.file(fullPath) || st.zip.file(href);
    const html = f ? await f.async('string') : '<p>تعذر قراءة هذا الفصل.</p>';
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style').forEach(el => el.remove());
    doc.querySelectorAll('img, image').forEach(img => {
      const srcAttr = img.getAttribute('src') || img.getAttribute('xlink:href') || '';
      const clean = decodeURIComponent(srcAttr.replace(/^(\.\.\/)+/, '').replace(/^\.\//, ''));
      for (const [zk, burl] of st.imgMap.entries()) {
        if (zk.endsWith(clean)) { img.setAttribute('src', burl); break; }
      }
    });

    const wrap = document.createElement('div');
    wrap.className = wrapCls;
    wrap.style.fontSize = (st.fontPx || 19) + 'px';
    wrap.style.lineHeight = lhVal;
    wrap.style.fontFamily = st.serif ? "'Amiri', Georgia, serif" : "inherit";
    wrap.innerHTML = doc.body ? doc.body.innerHTML : html;
    scr.innerHTML = '';
    scr.appendChild(wrap);
    restoreChapterHighlights(wrap, st.curPage || 0);
    scr.scrollTop = 0;
  }

  async function setupCbr(bytes, savedPage) {
    const scr = overlay.querySelector('#mwrScroll');
    if (scr) scr.innerHTML = '<div class="mwr-loading">جاري فك ضغط العدد المصور (CBR)...</div>';
    const { createExtractorFromData, wasmBinary } = await ensureUnrar();
    const extractor = await createExtractorFromData({
      data: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      wasmBinary,
    });
    const extracted = extractor.extract();
    const imgs = [];
    for (const f of extracted.files) {
      if (!f || !f.fileHeader || (f.fileHeader.flags && f.fileHeader.flags.directory)) continue;
      const name = String(f.fileHeader.name || '');
      if (!/\.(jpe?g|png|webp|gif)$/i.test(name) || !f.extraction) continue;
      const lc = name.toLowerCase();
      const mime = lc.endsWith('.png') ? 'image/png' : (lc.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
      const u = URL.createObjectURL(new Blob([f.extraction], { type: mime }));
      st.blobUrls.push(u);
      imgs.push({ name, url: u });
    }
    imgs.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
    if (!imgs.length) throw new Error('لا توجد صور داخل ملف CBR');
    st.kind = 'cbz';
    st.cbrUrls = imgs;
    st.totalPages = imgs.length;
    st.curPage = Math.max(0, Math.min(imgs.length - 1, savedPage || 0));
    await renderCbzChapter();
    if (st.curPage > 0) setTimeout(() => goToPage(st.curPage, true), 40);
  }

  async function setupCbz(bytes, savedPage) {
    const JSZip = await ensureJsZip();
    const zip = await JSZip.loadAsync(bytes);
    const imgNames = Object.keys(zip.files)
      .filter(n => !zip.files[n].dir && /\.(jpe?g|png|webp|gif)$/i.test(n) && !n.startsWith('__MACOSX'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
    if (!imgNames.length) throw new Error('لا توجد صور داخل ملف CBZ');
    st.kind = 'cbz';
    st.zip = zip;
    st.cbzNames = imgNames;
    st.totalPages = imgNames.length;
    st.curPage = Math.max(0, Math.min(imgNames.length - 1, savedPage || 0));
    await renderCbzChapter();
    if (st.curPage > 0) setTimeout(() => goToPage(st.curPage, true), 40);
  }

  async function renderCbzChapter() {
    if (!st || st.kind !== 'cbz') return;
    const scr = overlay.querySelector('#mwrScroll');
    scr.innerHTML = '';
    if (Array.isArray(st.cbrUrls) && st.cbrUrls.length) {
      for (let i = 0; i < st.cbrUrls.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'mwr-page-slot';
        slot.dataset.page = String(i);
        const img = document.createElement('img');
        img.alt = 'صفحة ' + (i + 1);
        img.src = st.cbrUrls[i].url;
        slot.appendChild(img);
        scr.appendChild(slot);
      }
      updatePageUi();
      return;
    }
    if (observer) { try { observer.disconnect(); } catch (_) {} }
    for (let i = 0; i < st.cbzNames.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'mwr-page-slot';
      slot.dataset.page = String(i);
      slot.dataset.decoded = '0';
      slot.style.minHeight = '320px';
      const img = document.createElement('img');
      img.alt = 'صفحة ' + (i + 1);
      img.loading = 'lazy';
      slot.appendChild(img);
      scr.appendChild(slot);
    }
    const decodeSlot = async (slot) => {
      if (!slot || slot.dataset.decoded === '1' || !st || !st.zip) return;
      slot.dataset.decoded = '1';
      const idx = Number(slot.dataset.page || 0);
      const entry = st.zip.file(st.cbzNames[idx]);
      if (!entry) return;
      const blob = await entry.async('blob');
      const u = URL.createObjectURL(blob);
      st.blobUrls.push(u);
      const img = slot.querySelector('img');
      if (img) img.src = u;
      slot.style.minHeight = 'auto';
    };
    observer = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.isIntersecting) {
          decodeSlot(ent.target);
          if (ent.target.nextElementSibling) decodeSlot(ent.target.nextElementSibling);
        }
      }
    }, { root: scr, rootMargin: '650px 0px' });
    scr.querySelectorAll('.mwr-page-slot').forEach(el => observer.observe(el));
    updatePageUi();
  }

  async function setupDocx(bytes, savedPage) {
    const JSZip = await ensureJsZip();
    const zip = await JSZip.loadAsync(bytes);
    const docFile = zip.file('word/document.xml') || zip.file(/word\/document\.xml$/i)[0];
    if (!docFile) throw new Error('ملف DOCX لا يحتوي على نص مقروء');
    const xmlStr = await docFile.async('string');
    const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
    const pNodes = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const parts = [];
    for (const p of pNodes) {
      const styleEl = p.getElementsByTagNameNS('*', 'pStyle')[0];
      const styleVal = styleEl ? (styleEl.getAttribute('w:val') || styleEl.getAttribute('val') || '') : '';
      const isHeading = /heading/i.test(styleVal);
      const tNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
      const txt = tNodes.map(t => t.textContent || '').join('').trim();
      if (!txt) continue;
      parts.push(isHeading ? `<h3>${esc(txt)}</h3>` : `<p>${esc(txt)}</p>`);
    }
    if (!parts.length) throw new Error('ملف DOCX فارغ');
    await finalizeTextChunks(parts, savedPage);
  }

  function decodeRtfToHtmlParagraphs(bytes) {
    let raw = '';
    for (let i = 0; i < bytes.length; i++) raw += String.fromCharCode(bytes[i]);
    if (!raw.trim().startsWith('{\\rtf')) throw new Error('صيغة RTF غير صالحة');
    let out = '', hexBytes = [], depth = 0, skipDepth = -1, nextDest = false;
    const ucStack = [1];
    const dec1256 = (() => { try { return new TextDecoder('windows-1256'); } catch (_) { return new TextDecoder('utf-8'); } })();
    const flushHex = () => {
      if (!hexBytes.length) return;
      out += dec1256.decode(new Uint8Array(hexBytes));
      hexBytes = [];
    };
    const skipSet = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object', 'header', 'footer', 'fldinst', 'listtable', 'generator']);
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (c === '{') {
        flushHex(); depth++; ucStack[depth] = ucStack[depth - 1] ?? 1; nextDest = false;
      } else if (c === '}') {
        flushHex(); if (skipDepth === depth) skipDepth = -1; depth = Math.max(0, depth - 1); nextDest = false;
      } else if (c === '\\' && i + 1 < raw.length) {
        const nc = raw[i + 1];
        if (nc === '\'' && i + 3 < raw.length) {
          if (skipDepth === -1) {
            const val = parseInt(raw.slice(i + 2, i + 4), 16);
            if (!isNaN(val)) hexBytes.push(val);
          }
          i += 3; continue;
        }
        flushHex();
        if (nc === '*') { nextDest = true; i++; continue; }
        if (nc === '\\' || nc === '{' || nc === '}') { if (skipDepth === -1) out += nc; i++; continue; }
        if (nc === '~') { if (skipDepth === -1) out += ' '; i++; continue; }
        if (nc === '\r' || nc === '\n') { if (skipDepth === -1) out += '\n\n'; i++; continue; }
        let j = i + 1;
        while (j < raw.length && /[a-z]/i.test(raw[j])) j++;
        const word = raw.slice(i + 1, j);
        let k = j;
        if (raw[k] === '-') k++;
        while (k < raw.length && /[0-9]/.test(raw[k])) k++;
        const param = k > j ? parseInt(raw.slice(j, k), 10) : NaN;
        if (raw[k] === ' ') k++;
        i = k - 1;
        if (nextDest || skipSet.has(word)) {
          if (skipDepth === -1) skipDepth = depth;
          nextDest = false;
          continue;
        }
        if (skipDepth !== -1) continue;
        if (word === 'uc' && !isNaN(param)) ucStack[depth] = param;
        else if (word === 'u' && !isNaN(param)) {
          const cp = param < 0 ? param + 65536 : param;
          out += String.fromCharCode(cp);
          let sk = ucStack[depth] ?? 1;
          while (sk > 0 && i + 1 < raw.length && !'\\{}'.includes(raw[i + 1])) { i++; sk--; }
        } else if (word === 'par') out += '\n\n';
        else if (word === 'line') out += '\n';
        else if (word === 'tab') out += '  ';
      } else {
        flushHex();
        if (skipDepth === -1 && c !== '\r' && c !== '\n') out += c;
      }
    }
    flushHex();
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return out.split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>');
  }

  async function setupRtf(bytes, savedPage) {
    const parts = decodeRtfToHtmlParagraphs(bytes);
    if (!parts.length) throw new Error('ملف RTF فارغ');
    await finalizeTextChunks(parts, savedPage);
  }

  async function finalizeTextChunks(paras, savedPage) {
    const chunks = [];
    let acc = '';
    for (const p of paras) {
      acc += p;
      if (acc.length > 12000) { chunks.push(acc); acc = ''; }
    }
    if (acc || !chunks.length) chunks.push(acc);
    st.kind = 'text';
    st.textChunks = chunks;
    st.totalPages = chunks.length;
    st.chapters = chunks.map((_, i) => ({ title: 'الجزء ' + (i + 1), idx: i }));
    st.curPage = Math.max(0, Math.min(chunks.length - 1, savedPage || 0));
    updatePageUi();
    applyThemeAndDimmer();
    await renderCurrentEpubChapter();
  }

  async function setupText(bytes, fmt, savedPage) {
    const raw = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    let bodyHtml = '';
    if (fmt === 'html') {
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      doc.querySelectorAll('script, style').forEach(e => e.remove());
      bodyHtml = doc.body ? doc.body.innerHTML : raw;
    } else if (fmt === 'fb2') {
      const doc = new DOMParser().parseFromString(raw, 'application/xml');
      const ps = Array.from(doc.querySelectorAll('body p, body title, body subtitle'));
      bodyHtml = ps.map(p => `<p>${p.textContent}</p>`).join('\n');
    } else {
      bodyHtml = raw.split(/\r?\n\r?\n+/).map(p => '<p>' + p.replace(/</g, '&lt;').replace(/\r?\n/g, '<br>') + '</p>').join('\n');
    }
    // Chunk large texts into ~12KB sections for instant rendering & chapter tracking
    const chunks = [];
    const paras = bodyHtml.split(/(?=<p|<h[1-6])/i);
    let acc = '';
    for (const p of paras) {
      acc += p;
      if (acc.length > 12000) { chunks.push(acc); acc = ''; }
    }
    if (acc || !chunks.length) chunks.push(acc);

    st.kind = 'text';
    st.textChunks = chunks;
    st.totalPages = chunks.length;
    st.chapters = chunks.map((_, i) => ({ title: 'الجزء ' + (i + 1), idx: i }));
    st.curPage = Math.max(0, Math.min(chunks.length - 1, savedPage || 0));
    updatePageUi();
    await renderCurrentEpubChapter();
  }

  // ------------------------------ Drawers (Settings / Chapters / Search) ------------------------------
  function openSheet(html) {
    const dr = overlay.querySelector('#mwrDrawer');
    const sh = overlay.querySelector('#mwrSheet');
    sh.innerHTML = html;
    dr.classList.remove('hidden');
    const closeBtn = sh.querySelector('[data-mwr-close-sheet]');
    if (closeBtn) closeBtn.onclick = () => dr.classList.add('hidden');
    return sh;
  }

  async function togglePdfReflow() {
    if (!st || (!st.pdfDoc)) return;
    if (st.isPdfReflow) {
      const targetPage = st.pdfTotalOriginal > 1
        ? Math.round(((st.curPage || 0) / Math.max(1, st.totalPages - 1)) * (st.pdfTotalOriginal - 1))
        : 0;
      st.isPdfReflow = false;
      st.chapters = st.pdfOriginalChapters || [];
      await setupPdfFromDoc(st.pdfDoc, targetPage);
      window.KTB && window.KTB.toast('تمت العودة لعرض صفحات PDF الأصلية');
      return;
    }
    const scr = overlay.querySelector('#mwrScroll');
    const savedPct = st.totalPages > 1 ? ((st.curPage || 0) / Math.max(1, st.totalPages - 1)) : 0;
    st.pdfTotalOriginal = st.totalPages;
    st.pdfOriginalChapters = st.chapters ? st.chapters.slice() : [];
    scr.innerHTML = '<div class="mwr-loading">جاري استخراج وإعادة تنسيق نص PDF...</div>';
    const doc = st.pdfDoc;
    const total = doc.numPages;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const paras = [];
    let hasText = false;
    for (let i = 0; i < total; i++) {
      const p = await doc.getPage(i + 1);
      const tc = await p.getTextContent();
      const txt = tc.items.map(x => x.str).join(' ').replace(/\s+/g, ' ').trim();
      if (!txt) continue;
      hasText = true;
      paras.push(`<div class="mwr-reflow-page-tag">صفحة ${i + 1} من ${total}</div><p>${esc(txt)}</p>`);
    }
    if (!hasText) {
      await setupPdfFromDoc(doc, st.curPage || 0);
      window.KTB && window.KTB.toast('هذا PDF مصوّر بدون طبقة نص — جرب تباين PDF أو وضع E-Ink');
      return;
    }
    st.isPdfReflow = true;
    const approxChunk = Math.max(0, Math.round(savedPct * Math.max(0, Math.ceil(paras.join('').length / 12000) - 1)));
    await finalizeTextChunks(paras, approxChunk);
    window.KTB && window.KTB.toast('تم تفعيل إعادة تنسيق النص ✓');
  }

  async function setupPdfFromDoc(doc, savedPage) {
    st.kind = 'pdf';
    st.pdfDoc = doc;
    st.totalPages = doc.numPages;
    st.renderedPages.clear();
    st.pdfQueue = [];
    const scr = overlay.querySelector('#mwrScroll');
    scr.innerHTML = '';
    const p1 = await doc.getPage(1);
    const vp1 = p1.getViewport({ scale: 1 });
    const aspect = vp1.height / Math.max(1, vp1.width);
    const estW = Math.min(860, scr.clientWidth || 720);
    for (let i = 0; i < doc.numPages; i++) {
      const slot = document.createElement('div');
      slot.className = 'mwr-page-slot';
      slot.dataset.page = String(i);
      slot.dataset.rendered = '0';
      slot.style.minHeight = Math.max(240, Math.round(estW * aspect)) + 'px';
      slot.innerHTML = `<canvas class="mwr-pdf-canvas"></canvas>`;
      scr.appendChild(slot);
    }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.isIntersecting) {
          const pIdx = Number(ent.target.dataset.page || 0);
          queuePdfRender(pIdx, 0);
          queuePdfRender(pIdx + 1, 1);
          queuePdfRender(pIdx - 1, 1);
          reclaimDistantPdfCanvases(pIdx);
        }
      }
    }, { root: scr, rootMargin: '600px 0px' });
    scr.querySelectorAll('.mwr-page-slot').forEach(el => observer.observe(el));
    st.curPage = Math.max(0, Math.min(doc.numPages - 1, savedPage || 0));
    updatePageUi();
    applyThemeAndDimmer();
    if (st.curPage > 0) setTimeout(() => goToPage(st.curPage, true), 30);
    else { queuePdfRender(0, 0); queuePdfRender(1, 1); }
  }

  function openSettingsDrawer() {
    if (!st) return;
    const isReflow = (st.kind === 'epub' || st.kind === 'text');
    const sh = openSheet([
      '<h3><span>خصائص القراءة والعرض (Aa)</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>',
      '<div class="mwr-set-row"><label>مظهر القراءة</label><div class="mwr-btn-row" id="mwrSetThemes">' +
        THEMES.map(m => `<button class="mwr-pill ${st.mode === m ? 'active' : ''}" data-m="${m}">${THEME_LABELS[m]}</button>`).join('') +
      '</div></div>',
      (st.kind === 'pdf'
        ? '<div class="mwr-set-row"><label>تباين PDF المصوّر</label><div class="mwr-btn-row">' +
          [['0', 'عادي'], ['1', 'حبر داكن'], ['2', 'تباين عالٍ']].map(c => `<button class="mwr-pill ${String(st.contrast || 0) === c[0] ? 'active' : ''}" data-contrast="${c[0]}">${c[1]}</button>`).join('') +
          '</div></div>'
        : ''),
      (st.kind === 'pdf' || st.isPdfReflow
        ? '<div class="mwr-set-row"><label>إعادة تنسيق نص PDF (Reflow)</label><div class="mwr-btn-row"><button class="mwr-pill ' + (st.isPdfReflow ? 'active' : '') + '" id="mwrSetReflowBtn">' + (st.isPdfReflow ? 'العودة لـ PDF الأصلي ✓' : 'تفعيل تنسيق النص المريح') + '</button></div></div>'
        : ''),
      '<div class="mwr-set-row"><label>قص الحواف التلقائي</label><div class="mwr-btn-row"><button class="mwr-pill ' + (st.crop ? 'active' : '') + '" id="mwrSetCropBtn">' + (st.crop ? 'مُفعّل ✓' : 'تفعيل قص الحواف') + '</button></div></div>',
      !isReflow
        ? '<div class="mwr-set-row"><label>التكبير: ' + st.zoom + '%</label><div class="mwr-btn-row">' +
          [100, 125, 150, 185].map(z => `<button class="mwr-pill ${st.zoom === z ? 'active' : ''}" data-z="${z}">${z}%</button>`).join('') + '</div></div>'
        : [
          '<div class="mwr-set-row"><label>حجم الخط: ' + st.fontPx + 'px</label><div class="mwr-btn-row">' +
            [15, 18, 21, 25, 29].map(f => `<button class="mwr-pill ${st.fontPx === f ? 'active' : ''}" data-f="${f}">${f}px</button>`).join('') + '</div></div>',
          '<div class="mwr-set-row"><label>تباعد الأسطر</label><div class="mwr-btn-row">' +
            [['0', 'مضغوط'], ['1', 'متوازن'], ['2', 'واسع']].map(l => `<button class="mwr-pill ${String(st.lineHeightIdx ?? 1) === l[0] ? 'active' : ''}" data-lh="${l[0]}">${l[1]}</button>`).join('') + '</div></div>',
          '<div class="mwr-set-row"><label>الهوامش ونوع الخط</label><div class="mwr-btn-row">' +
            [['0', 'ضيق'], ['1', 'متوسط'], ['2', 'عريض']].map(mg => `<button class="mwr-pill ${String(st.marginIdx ?? 1) === mg[0] ? 'active' : ''}" data-mg="${mg[0]}">${mg[1]}</button>`).join('') +
            `<button class="mwr-pill ${st.serif ? 'active' : ''}" id="mwrSetSerifBtn">${st.serif ? 'خط أدبي Serif ✓' : 'خط أدبي Serif'}</button>` +
            `<button class="mwr-pill ${st.justify ? 'active' : ''}" id="mwrSetJustBtn">${st.justify ? 'محاذاة Justify ✓' : 'محاذاة تلقائية'}</button>` +
          '</div></div>',
        ].join(''),
      '<div class="mwr-set-row"><label>أدوات ذكية</label><div class="mwr-btn-row">' +
        `<button class="mwr-pill ${st.miniStatus ? 'active' : ''}" id="mwrSetMiniBtn">${st.miniStatus ? 'شريط الحالة المصغر ✓' : 'شريط الحالة المصغر'}</button>` +
        `<button class="mwr-pill ${st.tapZones !== false ? 'active' : ''}" id="mwrSetTapBtn">${st.tapZones !== false ? 'تقليب بالأطراف ✓' : 'تقليب بالأطراف'}</button>` +
        '<button class="mwr-pill" id="mwrSetDictBtn">قاموس / ويكيبيديا</button>' +
      '</div></div>',
      '<div class="mwr-set-row"><label>خافت الإضاءة الليلي (<span id="mwrDimVal">' + (st.dimmer || 0) + '%</span>)</label>' +
        '<input type="range" id="mwrSetDim" class="mwr-slider" style="width:100%" min="0" max="70" value="' + (st.dimmer || 0) + '"></div>',
    ].join(''));

    sh.querySelectorAll('[data-m]').forEach(b => {
      b.onclick = () => { st.mode = b.dataset.m; savePrefs({ mode: st.mode }); applyThemeAndDimmer(); openSettingsDrawer(); };
    });
    sh.querySelectorAll('[data-contrast]').forEach(b => {
      b.onclick = () => { st.contrast = Number(b.dataset.contrast); savePrefs({ contrast: st.contrast }); applyThemeAndDimmer(); openSettingsDrawer(); };
    });
    const rfBtn = sh.querySelector('#mwrSetReflowBtn');
    if (rfBtn) rfBtn.onclick = () => { overlay.querySelector('#mwrDrawer').classList.add('hidden'); togglePdfReflow(); };
    sh.querySelector('#mwrSetCropBtn').onclick = () => { toggleCrop(); openSettingsDrawer(); };
    sh.querySelectorAll('[data-z]').forEach(b => {
      b.onclick = () => {
        st.zoom = Number(b.dataset.z);
        savePrefs({ zoom: st.zoom });
        st.renderedPages.clear();
        overlay.querySelectorAll('.mwr-page-slot').forEach(el => { el.dataset.rendered = '0'; });
        renderVisiblePdfSlots();
        openSettingsDrawer();
      };
    });
    sh.querySelectorAll('[data-f]').forEach(b => {
      b.onclick = () => { st.fontPx = Number(b.dataset.f); savePrefs({ fontPx: st.fontPx }); renderCurrentEpubChapter(); openSettingsDrawer(); };
    });
    sh.querySelectorAll('[data-lh]').forEach(b => {
      b.onclick = () => { st.lineHeightIdx = Number(b.dataset.lh); savePrefs({ lineHeightIdx: st.lineHeightIdx }); renderCurrentEpubChapter(); openSettingsDrawer(); };
    });
    sh.querySelectorAll('[data-mg]').forEach(b => {
      b.onclick = () => { st.marginIdx = Number(b.dataset.mg); savePrefs({ marginIdx: st.marginIdx }); renderCurrentEpubChapter(); openSettingsDrawer(); };
    });
    const srBtn = sh.querySelector('#mwrSetSerifBtn');
    if (srBtn) srBtn.onclick = () => { st.serif = !st.serif; savePrefs({ serif: st.serif }); renderCurrentEpubChapter(); openSettingsDrawer(); };
    const jsBtn = sh.querySelector('#mwrSetJustBtn');
    if (jsBtn) jsBtn.onclick = () => { st.justify = !st.justify; savePrefs({ justify: st.justify }); renderCurrentEpubChapter(); openSettingsDrawer(); };
    sh.querySelector('#mwrSetMiniBtn').onclick = () => { st.miniStatus = !st.miniStatus; savePrefs({ miniStatus_v2: st.miniStatus }); applyThemeAndDimmer(); openSettingsDrawer(); };
    sh.querySelector('#mwrSetTapBtn').onclick = () => { st.tapZones = !st.tapZones; savePrefs({ tapZones_v2: st.tapZones }); openSettingsDrawer(); };
    sh.querySelector('#mwrSetDictBtn').onclick = () => openDictionaryDrawer('');
    sh.querySelector('#mwrSetDim').oninput = (e) => {
      st.dimmer = Number(e.target.value);
      savePrefs({ dimmer: st.dimmer });
      sh.querySelector('#mwrDimVal').textContent = st.dimmer + '%';
      applyThemeAndDimmer();
    };
  }

  function openChaptersDrawer() {
    if (!st) return;
    const chItems = st.chapters.length
      ? st.chapters.map(c => `<button class="mwr-list-item" data-jump="${c.idx}">${c.title}</button>`).join('')
      : '<p style="opacity:.7">لا يوجد فهرس مضمن — استخدم شريط التمرير بالأسفل أو الإشارات المرجعية:</p>';
    const bmItems = st.bookmarks.length
      ? '<h4>الإشارات المرجعية (' + st.bookmarks.length + ')</h4>' + st.bookmarks.map(b => `<button class="mwr-list-item" data-jump="${b.idx}">★ ${b.label}</button>`).join('')
      : '';
    const hlItems = st.highlights && st.highlights.length
      ? '<h4>التظليلات والملاحظات (' + st.highlights.length + ')</h4>' + st.highlights.map(h =>
        `<button class="mwr-list-item" data-jump="${h.chap || 0}" style="border-inline-start:4px solid ${h.color || '#fde047'}">«${(h.quote || '').slice(0, 75).replace(/</g, '&lt;')}»${h.note ? '<br><small style="color:var(--mwr-acc)">ملاحظة: ' + String(h.note).replace(/</g, '&lt;') + '</small>' : ''}</button>`).join('')
      : '';
    const exportRow = (st.bookmarks.length || (st.highlights && st.highlights.length))
      ? '<div class="mwr-set-row" style="margin-top:14px"><label>تصدير الإشارات والتظليلات</label><div class="mwr-btn-row">'
        + '<button class="mwr-pill" data-exp="txt">TXT</button>'
        + '<button class="mwr-pill" data-exp="md">Markdown</button>'
        + '<button class="mwr-pill" data-exp="html">HTML</button>'
        + '<button class="mwr-pill" data-exp="json">JSON</button>'
        + '</div></div>'
      : '';
    const sh = openSheet(`<h3><span>الفهرس والعلامات</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>${exportRow}${bmItems}${hlItems}${chItems}`);
    sh.querySelectorAll('[data-jump]').forEach(b => {
      b.onclick = () => { overlay.querySelector('#mwrDrawer').classList.add('hidden'); goToPage(Number(b.dataset.jump), true); };
    });
    sh.querySelectorAll('[data-exp]').forEach(b => {
      b.onclick = () => exportAnnotations(b.dataset.exp);
    });
  }

  function exportAnnotations(fmt) {
    if (!st) return;
    const bms = st.bookmarks || [];
    const hls = st.highlights || [];
    const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const safeTitle = String(st.title || 'MidadBook').replace(/[\\/:*?"<>|]+/g, '_');
    let out = '', mime = 'text/plain;charset=utf-8';
    if (fmt === 'json') {
      out = JSON.stringify({ title: st.title, exportedAt: dateStr, bookmarks: bms, highlights: hls }, null, 2);
      mime = 'application/json;charset=utf-8';
    } else if (fmt === 'html') {
      const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      out = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(st.title)}</title>`
        + `<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;line-height:1.75;background:#f8fafc;color:#111827}`
        + `.c{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:10px}.n{color:#047857;font-weight:700;margin-top:6px}</style></head><body>`
        + `<h1>${esc(st.title)}</h1><p>${dateStr}</p>`
        + bms.map(b => `<div class="c">★ ${esc(b.label)}</div>`).join('')
        + hls.map(h => `<div class="c">«${esc(h.quote)}»${h.note ? `<div class="n">ملاحظة: ${esc(h.note)}</div>` : ''}</div>`).join('')
        + `</body></html>`;
      mime = 'text/html;charset=utf-8';
    } else {
      const md = fmt === 'md';
      out = (md ? '# ' : '') + st.title + `\n${dateStr}\n\n`;
      if (bms.length) out += (md ? '## الإشارات المرجعية\n' : '=== الإشارات المرجعية ===\n') + bms.map(b => (md ? '- **' : '• ') + b.label + (md ? '**' : '')).join('\n') + '\n\n';
      if (hls.length) out += (md ? '## التظليلات والملاحظات\n' : '=== التظليلات والملاحظات ===\n') + hls.map(h => (md ? '> ' : '«') + h.quote + (md ? '\n' : '»\n') + (h.note ? '  ملاحظة: ' + h.note + '\n' : '')).join('\n');
      mime = md ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    }
    const blob = new Blob([out], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeTitle}_notes.${fmt}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.KTB && window.KTB.toast('تم تصدير الملاحظات بصيغة ' + fmt.toUpperCase() + ' ✓');
  }

  function bindSelectionBarEvents(scrEl) {
    const syncBar = () => {
      if (!overlay || !st) return;
      const bar = overlay.querySelector('#mwrSelBar');
      if (!bar) return;
      if (st.kind !== 'epub' && st.kind !== 'text') {
        bar.classList.add('hidden');
        return;
      }
      const s = window.getSelection();
      const t = s ? String(s).trim() : '';
      if (t.length >= 2) {
        st.selText = t;
        try { if (s.rangeCount > 0) st.selRange = s.getRangeAt(0).cloneRange(); } catch (_) {}
        bar.classList.remove('hidden');
      } else {
        bar.classList.add('hidden');
      }
    };
    document.addEventListener('selectionchange', syncBar);
    scrEl.addEventListener('touchend', () => setTimeout(syncBar, 65), { passive: true });
    overlay.querySelectorAll('#mwrSelBar [data-hl]').forEach(b => {
      b.onmousedown = b.ontouchstart = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      b.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); applyWebSelectionHighlight(b.dataset.hl, false); };
    });
    const noteBtn = overlay.querySelector('#mwrSelNoteBtn');
    const dictBtn = overlay.querySelector('#mwrSelDictBtn');
    const trBtn = overlay.querySelector('#mwrSelTrBtn');
    const cpBtn = overlay.querySelector('#mwrSelCopyBtn');
    [noteBtn, dictBtn, trBtn, cpBtn].forEach(b => {
      if (b) b.onmousedown = b.ontouchstart = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    });
    if (noteBtn) noteBtn.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); applyWebSelectionHighlight('#fde047', true); };
    if (dictBtn) dictBtn.onclick = (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      const t = (st && st.selText) || '';
      clearWebSelection();
      if (t) openDictionaryDrawer(t);
    };
    if (trBtn) trBtn.onclick = (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      const t = (st && st.selText) || '';
      clearWebSelection();
      if (t) openTranslateDrawer(t);
    };
    if (cpBtn) cpBtn.onclick = async (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      const t = (st && st.selText) || '';
      clearWebSelection();
      if (t && navigator.clipboard) {
        try { await navigator.clipboard.writeText(t); window.KTB && window.KTB.toast('تم نسخ النص المحدد'); } catch (_) {}
      }
    };
  }

  function clearWebSelection() {
    const s = window.getSelection();
    if (s) s.removeAllRanges();
    if (st) { st.selText = ''; st.selRange = null; }
    const bar = overlay && overlay.querySelector('#mwrSelBar');
    if (bar) bar.classList.add('hidden');
  }

  function applyWebSelectionHighlight(color, askNote) {
    if (!st || !st.selText) return;
    const txt = st.selText;
    let note = '';
    if (askNote) {
      note = window.prompt('أضف ملاحظة لهذا التظليل:', '') || '';
    }
    const hl = { id: 'mhl_' + Date.now() + '_' + Math.floor(Math.random() * 999), chap: st.curPage || 0, quote: txt, color, note, at: Date.now() };
    st.highlights.push(hl);
    try { localStorage.setItem('midad_web_hl_' + st.bookKey, JSON.stringify(st.highlights)); } catch (_) {}
    const wrap = overlay.querySelector('.mwr-reflow-wrap');
    if (wrap) wrapTextInElement(wrap, txt, color, hl.id);
    clearWebSelection();
    window.KTB && window.KTB.toast('تم حفظ التظليل ✓');
  }

  function wrapTextInElement(rootEl, needle, color, hlId) {
    if (!rootEl || !needle) return;
    const low = needle.toLowerCase();
    const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
    let nd;
    while ((nd = w.nextNode())) {
      if (nd.parentElement && nd.parentElement.closest('mark.mwr-hl,script,style')) continue;
      const v = nd.nodeValue || '';
      const idx = v.toLowerCase().indexOf(low);
      if (idx >= 0) {
        const r = document.createRange();
        r.setStart(nd, idx);
        r.setEnd(nd, idx + needle.length);
        const mk = document.createElement('mark');
        mk.className = 'mwr-hl';
        mk.dataset.hlId = hlId;
        mk.style.background = color;
        try { r.surroundContents(mk); } catch (_) {}
        return;
      }
    }
  }

  function restoreChapterHighlights(wrap, chapIdx) {
    if (!st || !st.highlights || !st.highlights.length) return;
    st.highlights.filter(h => (h.chap || 0) === chapIdx).forEach(h => wrapTextInElement(wrap, h.quote, h.color || '#fde047', h.id));
  }

  function openHighlightActionSheet(hlId) {
    if (!st || !hlId) return;
    const idx = st.highlights.findIndex(h => h.id === hlId);
    if (idx < 0) return;
    const hl = st.highlights[idx];
    const esc = s => String(s || '').replace(/</g, '&lt;');
    const sh = openSheet([
      '<h3><span>تفاصيل التظليل</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>',
      `<p style="padding:10px;border-radius:10px;background:var(--mwr-btn);border-inline-start:4px solid ${hl.color || '#fde047'}">«${esc(hl.quote)}»</p>`,
      `<div class="mwr-set-row"><label>ملاحظة</label><textarea id="mwrHlNoteInp" rows="3" style="width:100%;padding:8px;border-radius:10px;border:1px solid var(--mwr-border);background:var(--mwr-btn);color:var(--mwr-fg)">${esc(hl.note || '')}</textarea></div>`,
      '<div class="mwr-btn-row"><button class="mwr-pill active" id="mwrHlSaveBtn">حفظ الملاحظة</button><button class="mwr-pill" id="mwrHlDelBtn" style="color:#ef4444">حذف التظليل</button></div>',
    ].join(''));
    sh.querySelector('#mwrHlSaveBtn').onclick = () => {
      hl.note = (sh.querySelector('#mwrHlNoteInp').value || '').trim();
      try { localStorage.setItem('midad_web_hl_' + st.bookKey, JSON.stringify(st.highlights)); } catch (_) {}
      overlay.querySelector('#mwrDrawer').classList.add('hidden');
      window.KTB && window.KTB.toast('تم حفظ الملاحظة ✓');
    };
    sh.querySelector('#mwrHlDelBtn').onclick = () => {
      st.highlights.splice(idx, 1);
      try { localStorage.setItem('midad_web_hl_' + st.bookKey, JSON.stringify(st.highlights)); } catch (_) {}
      overlay.querySelector('#mwrDrawer').classList.add('hidden');
      renderCurrentEpubChapter();
      window.KTB && window.KTB.toast('تم حذف التظليل');
    };
  }

  async function openDictionaryDrawer(prefill) {
    const clean = String(prefill || '').replace(/^[.,;:"'()\[\]«»؟!\s]+|[.,;:"'()\[\]«»؟!\s]+$/g, '').trim();
    const esc = s => String(s || '').replace(/</g, '&lt;');
    const sh = openSheet([
      '<h3><span>القاموس والموسوعة (ويكيبيديا)</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>',
      `<div style="display:flex;gap:8px;margin-bottom:12px"><input id="mwrDictInp" type="search" value="${esc(clean)}" placeholder="اكتب كلمة أو مصطلحاً..." style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid var(--mwr-border);background:var(--mwr-btn);color:var(--mwr-fg)"><button class="mwr-pill active" id="mwrDictGo">بحث</button></div>`,
      '<div id="mwrDictRes"></div>',
    ].join(''));
    const lookup = async () => {
      const q = (sh.querySelector('#mwrDictInp').value || '').trim();
      const box = sh.querySelector('#mwrDictRes');
      if (!q) return;
      box.innerHTML = 'جاري البحث في القاموس وويكيبيديا...';
      const hasAr = /[\u0600-\u06FF]/.test(q);
      let html = '';
      if (!hasAr && !q.includes(' ')) {
        try {
          const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q));
          if (r.ok) {
            const arr = await r.json();
            if (Array.isArray(arr) && arr[0]) {
              const e0 = arr[0];
              html += `<p><strong>${esc(e0.word)}</strong> ${e0.phonetic ? `<span style="opacity:.7">${esc(e0.phonetic)}</span>` : ''}</p>`;
              (e0.meanings || []).slice(0, 3).forEach(m => {
                html += `<p><em>[${esc(m.partOfSpeech)}]</em><br>` + (m.definitions || []).slice(0, 2).map(d => '• ' + esc(d.definition)).join('<br>') + '</p>';
              });
            }
          }
        } catch (_) {}
      }
      if (!html) {
        try {
          const host = hasAr ? 'ar.wikipedia.org' : 'en.wikipedia.org';
          const r = await fetch(`https://${host}/api/rest_v1/page/summary/` + encodeURIComponent(q.replace(/ /g, '_')));
          if (r.ok) {
            const j = await r.json();
            html = `<p><strong>${esc(j.title || q)}</strong></p>` + (j.description ? `<p style="opacity:.75">${esc(j.description)}</p>` : '') + `<p>${esc(j.extract || '')}</p>`;
          }
        } catch (_) {}
      }
      if (!hasAr) {
        try {
          const trRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|ar`);
          if (trRes.ok) {
            const trJ = await trRes.json();
            const arTxt = trJ && trJ.responseData && trJ.responseData.translatedText;
            if (arTxt) html += `<p style="padding:10px;border-radius:10px;background:var(--mwr-btn)"><strong>المعنى بالعربية:</strong> ${esc(arTxt)}</p>`;
          }
        } catch (_) {}
      }
      box.innerHTML = html || '<p>تعذر العثور على نتيجة مطابقة.</p>';
    };
    sh.querySelector('#mwrDictGo').onclick = lookup;
    if (clean) lookup();
  }

  async function openTranslateDrawer(text) {
    const clean = String(text || '').trim();
    const esc = s => String(s || '').replace(/</g, '&lt;');
    const sh = openSheet([
      '<h3><span>الترجمة الفورية</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>',
      `<p style="padding:10px;border-radius:10px;background:var(--mwr-btn);opacity:.85">${esc(clean.slice(0, 600))}</p>`,
      '<div id="mwrTrOut" style="padding:10px 0">جاري الترجمة للعربية...</div>',
    ].join(''));
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=en|ar`);
      const j = await r.json();
      const tr = j && j.responseData && j.responseData.translatedText;
      sh.querySelector('#mwrTrOut').innerHTML = tr ? `<p style="font-weight:700">${esc(tr)}</p>` : '<p>تعذر ترجمة المقطع.</p>';
    } catch (_) {
      sh.querySelector('#mwrTrOut').innerHTML = '<p>تعذر الاتصال بخدمة الترجمة.</p>';
    }
  }

  function openSearchDrawer() {
    if (!st) return;
    const sh = openSheet([
      '<h3><span>البحث داخل الكتاب</span><button class="mwr-pill" data-mwr-close-sheet="1">إغلاق</button></h3>',
      '<div style="display:flex;gap:8px;margin-bottom:12px"><input id="mwrSearchInp" type="search" placeholder="اكتب كلمة للبحث..." style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid var(--mwr-border);background:var(--mwr-btn);color:var(--mwr-fg)"><button class="mwr-pill active" id="mwrSearchGo">بحث</button></div>',
      '<div id="mwrSearchRes"></div>',
    ].join(''));
    const run = async () => {
      const q = (sh.querySelector('#mwrSearchInp').value || '').trim().toLowerCase();
      const box = sh.querySelector('#mwrSearchRes');
      if (!q) return;
      box.innerHTML = 'جاري البحث...';
      const hits = [];
      if (st.kind === 'pdf' && st.pdfDoc) {
        const lim = Math.min(st.totalPages, 120);
        for (let i = 0; i < lim && hits.length < 20; i++) {
          const p = await st.pdfDoc.getPage(i + 1);
          const tc = await p.getTextContent();
          const txt = tc.items.map(x => x.str).join(' ');
          const pos = txt.toLowerCase().indexOf(q);
          if (pos >= 0) hits.push({ idx: i, snip: txt.slice(Math.max(0, pos - 30), pos + 80) });
        }
      } else if (st.kind === 'text') {
        st.textChunks.forEach((c, i) => {
          const clean = c.replace(/<[^>]+>/g, ' ');
          const pos = clean.toLowerCase().indexOf(q);
          if (pos >= 0 && hits.length < 20) hits.push({ idx: i, snip: clean.slice(Math.max(0, pos - 30), pos + 80) });
        });
      }
      box.innerHTML = hits.length
        ? hits.map(h => `<button class="mwr-list-item" data-jump="${h.idx}"><strong>صفحة ${h.idx + 1}:</strong> ${h.snip.replace(/</g, '&lt;')}</button>`).join('')
        : '<p>لم يُعثر على نتائج مطابقة في النص المستخرج.</p>';
      box.querySelectorAll('[data-jump]').forEach(b => {
        b.onclick = () => { overlay.querySelector('#mwrDrawer').classList.add('hidden'); goToPage(Number(b.dataset.jump), true); };
      });
    };
    sh.querySelector('#mwrSearchGo').onclick = run;
  }

  // ------------------------------ Open / Close Lifecycle ------------------------------
  async function open(uri, fileName, title, opts) {
    ensureDom();
    const prefs = loadPrefs();
    const bookKey = hashKey(uri);
    const cropSaved = localStorage.getItem('midad_web_crop_' + bookKey);
    const bms = (() => { try { return JSON.parse(localStorage.getItem('midad_web_bm_' + bookKey) || '[]') || []; } catch (_) { return []; } })();
    const hls = (() => { try { return JSON.parse(localStorage.getItem('midad_web_hl_' + bookKey) || '[]') || []; } catch (_) { return []; } })();

    st = {
      uri,
      fileName: fileName || 'book.pdf',
      title: title || fileName || 'قارئ مداد',
      referer: (opts && opts.referer) || '',
      bookKey,
      kind: 'pdf',
      mode: prefs.mode || 'sepia',
      contrast: Number(prefs.contrast || 0),
      crop: cropSaved != null ? cropSaved === '1' : !!prefs.crop,
      zoom: Number(prefs.zoom || 100),
      fontPx: Number(prefs.fontPx || 19),
      lineHeightIdx: prefs.lineHeightIdx != null ? Number(prefs.lineHeightIdx) : 1,
      marginIdx: prefs.marginIdx != null ? Number(prefs.marginIdx) : 1,
      justify: prefs.justify !== false,
      miniStatus: Boolean(prefs.miniStatus_v2),
      tapZones: Boolean(prefs.tapZones_v2),
      dimmer: Number(prefs.dimmer || 0),
      serif: !!prefs.serif,
      curPage: 0,
      totalPages: 1,
      chapters: [],
      bookmarks: bms,
      highlights: hls,
      renderedPages: new Set(),
      cropCache: new Map(),
      blobUrls: [],
      pdfQueue: [],
      pdfRenderingActive: false,
      isPdfReflow: false,
      selText: '',
      selRange: null,
      lastTickAt: Date.now(),
    };

    overlay.classList.remove('hidden', 'bars-hidden');
    overlay.querySelector('#mwrTitle').textContent = st.title;
    overlay.querySelector('#mwrScroll').innerHTML = '<div class="mwr-loading">جاري تجهيز الكتاب للقراءة...</div>';
    applyThemeAndDimmer();
    openFlag = true;
    document.body.style.overflow = 'hidden';
    if (window.KTB && window.KTB.pushNavGuard) window.KTB.pushNavGuard('reader');
    if (window.KTB && window.KTB.autoEnterFullscreenIfAllowed) window.KTB.autoEnterFullscreenIfAllowed();

    if (sessionTimer) clearInterval(sessionTimer);
    sessionTimer = setInterval(() => persistProgress(true), 60000);

    try {
      const savedPage = parseInt(localStorage.getItem('midad_web_page_' + bookKey) || '0', 10) || 0;
      const bytes = await loadBookBytes(uri, st.fileName, st.referer);
      const fmt = await detectBookFormat(bytes, fileName);
      if (fmt === 'pdf') await setupPdf(bytes, savedPage);
      else if (fmt === 'epub') await setupEpub(bytes, savedPage);
      else if (fmt === 'docx') await setupDocx(bytes, savedPage);
      else if (fmt === 'rtf') await setupRtf(bytes, savedPage);
      else if (fmt === 'cbz') await setupCbz(bytes, savedPage);
      else if (fmt === 'cbr') await setupCbr(bytes, savedPage);
      else await setupText(bytes, fmt, savedPage);
      persistProgress(true);
    } catch (err) {
      overlay.querySelector('#mwrScroll').innerHTML = '<div class="mwr-loading">❌ تعذر فتح الكتاب داخل المتصفح:<br>' + String(err && err.message || err) + '</div>';
    }
  }

  function close() {
    if (!overlay) return;
    if (sessionTimer) { clearInterval(sessionTimer); sessionTimer = null; }
    if (scrollRafId) { cancelAnimationFrame(scrollRafId); scrollRafId = 0; }
    const sb = overlay.querySelector('#mwrSelBar');
    if (sb) sb.classList.add('hidden');
    persistProgress(true);
    const closedInfo = st ? {
      uri: st.uri || '',
      title: st.title || '',
      page: (st.curPage || 0) + 1,
      totalPages: Math.max(1, st.totalPages || 1),
    } : null;
    if (observer) { try { observer.disconnect(); } catch (_) {} observer = null; }
    if (st) {
      if (st.imgMap) st.imgMap.forEach(u => { try { URL.revokeObjectURL(u); } catch (_) {} });
      if (st.blobUrls) st.blobUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (_) {} });
      if (st.pdfDoc && st.pdfDoc.destroy) try { st.pdfDoc.destroy(); } catch (_) {}
    }
    st = null;
    openFlag = false;
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    if (closedInfo && window.KTB && window.KTB.ev) {
      window.KTB.ev('readerClosed', closedInfo);
    }
  }

  async function extractPdfCover(uri, bookKey) {
    try {
      const pdfjs = await ensurePdfJs();
      const bytes = await loadBookBytes(uri);
      const doc = await pdfjs.getDocument({ data: bytes }).promise;
      const page = await doc.getPage(1);
      const vp = page.getViewport({ scale: 0.45 });
      const c = document.createElement('canvas');
      c.width = Math.max(60, Math.round(vp.width));
      c.height = Math.max(80, Math.round(vp.height));
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const b64 = c.toDataURL('image/jpeg', 0.78).split(',')[1];
      doc.destroy && doc.destroy();
      if (b64 && window.KTB) window.KTB.ev('localCover', { bookKey, uri, coverB64: b64 });
    } catch (_) {}
  }

  function handleBack() {
    if (!openFlag || !overlay) return false;
    const dr = overlay.querySelector('#mwrDrawer');
    if (dr && !dr.classList.contains('hidden')) {
      dr.classList.add('hidden');
      return true;
    }
    close();
    return true;
  }

  return { open, close, handleBack, isOpen: () => openFlag, extractPdfCover };
})();
