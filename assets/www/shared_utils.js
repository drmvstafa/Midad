/**
 * Shared frontend security, Arabic normalization, and storage utilities for Midad (Web + Android).
 * Exposed globally as `window.MidadUtils` (and CommonJS-compatible for tests).
 */
(function (root) {
  'use strict';

  const HTML_ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return HTML_ESC_MAP[c];
    });
  }

  function safeUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (s.startsWith('/') || s.startsWith('./') || s.startsWith('../') || s.startsWith('#')) {
      return s;
    }
    const lower = s.toLowerCase();
    if (
      lower.startsWith('https://') ||
      lower.startsWith('http://') ||
      lower.startsWith('blob:') ||
      lower.startsWith('data:image/') ||
      lower.startsWith('midad://') ||
      lower.startsWith('webreader://') ||
      lower.startsWith('webtoon://') ||
      lower.startsWith('scribd://')
    ) {
      return s;
    }
    return '';
  }

  function secureId(prefix) {
    const pfx = prefix ? String(prefix) + '_' : '';
    try {
      if (root.crypto && typeof root.crypto.randomUUID === 'function') {
        return pfx + root.crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      }
      if (root.crypto && typeof root.crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(8);
        root.crypto.getRandomValues(bytes);
        let hex = '';
        for (let i = 0; i < bytes.length; i++) {
          hex += bytes[i].toString(16).padStart(2, '0');
        }
        return pfx + hex;
      }
    } catch (_) {
      // Fallback only in environments without WebCrypto
    }
    return pfx + Date.now().toString(36) + '_' + Math.floor(performance.now() * 1000).toString(36);
  }

  function stripTags(html) {
    return String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#(\d+);/g, function (_, n) {
        try { return String.fromCodePoint(Number(n)); } catch (_) { return ' '; }
      })
      .replace(/&#x([0-9a-f]+);/gi, function (_, h) {
        try { return String.fromCodePoint(parseInt(h, 16)); } catch (_) { return ' '; }
      })
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeArabic(s) {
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

  function loadJson(key, fallback) {
    try {
      const v = root.localStorage && root.localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      if (root.localStorage) root.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) {
      return false;
    }
  }

  const api = Object.freeze({
    esc,
    safeUrl,
    secureId,
    stripTags,
    normalizeArabic,
    loadJson,
    saveJson,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.MidadUtils = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
