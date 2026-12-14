/**
 * Multi-Source Library Engine:
 * Connects 15+ Arabic, Global & Academic libraries in parallel,
 * resolves direct PDF/EPUB URLs (plus WebView Cloudflare bypass inside the Tablet APK),
 * and monitors shadow mirrors dynamically via open-slum.org.
 */
window.KOTOB_SOURCES = (function () {
  const MIRRORS = {
    libgen: ['https://libgen.bz', 'https://libgen.la', 'https://libgen.li', 'https://librarygenesis.net'],
    annas: ['https://annas-archive.gl', 'https://annas-archive.pk', 'https://annas-archive.gd'],
    welib: ['https://welib.org', 'https://welib.st'],
    zlib: ['https://z-lib.gd'],
    scihub: ['https://sci-hub.su', 'https://sci-hub.st', 'https://sci-hub.ru'],
    foulaToken: '',
    foulaTokenAt: 0,
  };

  function stripTags(html) {
    return String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch (_) { return ' '; } })
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch (_) { return ' '; } })
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function absUrl(base, href) {
    try { return new URL(href, base).toString(); } catch (_) { return href || ''; }
  }

  function isArabicText(s) {
    return /[\u0600-\u06FF]/.test(String(s || ''));
  }

  function normalizeText(s) {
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

  function cleanSearchTitle(t, authorHint) {
    let s = stripTags(t || '')
      .split('—')[0]
      .split(' - ')[0]
      .split(' – ')[0]
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/\bPDF\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (authorHint) {
      const a = stripTags(authorHint).replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
      if (a.length >= 3 && s.toLowerCase().endsWith(' ' + a.toLowerCase())) {
        s = s.slice(0, s.length - a.length).trim();
      }
    }
    return s;
  }

  function extractArabicSearchQuery(title, authorHint) {
    const raw = stripTags(title || '');
    if (!raw) return '';
    const parts = raw.split(/[—–|]/).map(s => s.trim()).filter(Boolean);
    const arSeg = parts.find(p => isArabicText(p));
    const chosen = arSeg || raw;
    return cleanSearchTitle(chosen, authorHint) || cleanSearchTitle(raw, authorHint) || chosen;
  }

  function withTimeout(promise, ms, fallbackVal) {
    let timer = null;
    return Promise.race([
      Promise.resolve(promise).catch(() => fallbackVal),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(fallbackVal), ms);
      }),
    ]).finally(() => { if (timer) clearTimeout(timer); });
  }

  function firstNonEmpty(promises) {
    return new Promise((resolve) => {
      let pending = promises.length;
      if (!pending) return resolve(null);
      let settled = false;
      promises.forEach((p) => {
        Promise.resolve(p).then((val) => {
          const ok = Array.isArray(val) ? val.length > 0 : Boolean(val && val.links && val.links.length);
          if (!settled && ok) {
            settled = true;
            resolve(val);
          }
        }).catch(() => {}).finally(() => {
          pending--;
          if (!settled && pending <= 0) resolve(null);
        });
      });
    });
  }

  const MATCH_STOP = new Set([
    'في', 'من', 'عن', 'على', 'الي', 'مع', 'او', 'و', 'كتاب', 'روايه', 'مجموعه',
    'تحميل', 'قراءه', 'مجانا', 'نسخه', 'الكتاب', 'pdf', 'epub', 'azw3', 'mobi',
    'the', 'and', 'of', 'in', 'to', 'a', 'an', 'for', 'by', 'book',
  ]);

  function stripArAl(w) {
    return String(w || '').replace(/^ال(?=[\u0600-\u06FFa-z0-9]{2,})/, '');
  }

  function coreTokens(s) {
    const norm = normalizeText(s);
    if (!norm) return [];
    return norm.split(' ').filter(w => w.length >= 2 && !MATCH_STOP.has(w) && !MATCH_STOP.has(stripArAl(w)));
  }

  function tokenMatches(tok, normText, normToks) {
    if (!tok) return false;
    const stem = stripArAl(tok);
    if (Array.isArray(normToks) && normToks.length) {
      for (const tt of normToks) {
        const tStem = stripArAl(tt);
        if (tt === tok || tStem === stem) return true;
        if (stem.length >= 4 && (tt.includes(stem) || (tStem.length >= 4 && stem.includes(tStem)))) return true;
      }
      return false;
    }
    return normText.includes(tok) || (stem.length >= 4 && normText.includes(stem));
  }

  const EDITION_STOP_WORDS = new Set([
    'روايه', 'كتاب', 'قصه', 'مجموعه', 'ملخص', 'ترجمه', 'مترجم', 'المترجم', 'مترجمه', 'المترجمه',
    'كامل', 'كامله', 'الكامله', 'الاعمال', 'مجلد', 'المجلد', 'جزء', 'الجزء', 'طبعه', 'نسخه', 'مصوره',
    'الاصليه', 'عربي', 'بالعربيه', 'مكتبه', 'دار', 'منشورات', 'للنشر', 'والتوزيع', 'تحقيق',
    'شرح', 'تقديم', 'قراءه', 'تاليف', 'بقلم', 'مولف', 'للكاتب',
    'اول', 'الاول', 'ثاني', 'الثاني', 'ثالث', 'الثالث', 'رابع', 'الرابع', 'خامس', 'الخامس', 'سادس', 'السادس',
    '1', '2', '3', '4', '5', 'ج1', 'ج2', 'ج3', 'ط1', 'ط2',
    'حصريا', 'وتحميل', 'مباشر', 'اونلاين', 'بصيغه', 'اصدار', 'الاصدار', 'بدون', 'نت',
    'pdf', 'epub', 'azw3', 'mobi', 'novel', 'book', 'complete', 'edition', 'summary', 'translated', 'arabic', 'scribd'
  ]);

  const KNOWN_AUTHOR_AR_MAP = {
    'dostoevsky': ['دوستويفسكي', 'ديستويفسكي', 'فيودور'],
    'fyodor': ['فيودور', 'دوستويفسكي'],
    'دوستويفسكي': ['dostoevsky', 'fyodor'],
    'ديستويفسكي': ['dostoevsky', 'fyodor'],
    'فيودور': ['fyodor', 'dostoevsky'],
    'kafka': ['كافكا', 'فرانز'],
    'كافكا': ['kafka', 'franz'],
    'tolstoy': ['تولستوي', 'ليو'],
    'تولستوي': ['tolstoy', 'leo'],
    'doyle': ['دويل', 'كونان', 'ارثر'],
    'دويل': ['doyle', 'conan', 'arthur'],
    'christie': ['كريستي', 'اجاثا'],
    'كريستي': ['christie', 'agatha'],
    'orwell': ['اورويل', 'جورج'],
    'اورويل': ['orwell', 'george'],
    'camus': ['كامو', 'البير'],
    'كامو': ['camus', 'albert'],
    'marquez': ['ماركيز', 'غابرييل', 'جابرييل'],
    'ماركيز': ['marquez', 'gabriel'],
    'hugo': ['هوغو', 'هوجو', 'فيكتور'],
    'هوغو': ['hugo', 'victor'],
    'dickens': ['ديكنز', 'تشارلز'],
    'ديكنز': ['dickens', 'charles'],
    'sharma': ['شارما', 'روبن', 'روبين'],
    'شارما': ['sharma', 'robin'],
    'coelho': ['كويلو', 'باولو'],
    'كويلو': ['coelho', 'paulo'],
    'clear': ['كلير', 'جيمس'],
    'كلير': ['clear', 'james'],
    'naguib': ['نجيب', 'محفوظ'],
    'mahfouz': ['محفوظ', 'نجيب'],
    'محفوظ': ['mahfouz', 'naguib'],
    'burnett': ['برنيت', 'دين'],
    'برنيت': ['burnett', 'dean']
  };

  function expandAuthorTokens(authorStr) {
    const base = coreTokens(authorStr);
    const out = new Set(base);
    for (const tok of base) {
      const alts = KNOWN_AUTHOR_AR_MAP[tok] || KNOWN_AUTHOR_AR_MAP[stripArAl(tok)];
      if (Array.isArray(alts)) {
        for (const a of alts) {
          const na = normalizeText(a);
          if (na) out.add(na);
        }
      }
    }
    return Array.from(out);
  }

  function cleanBookFileTags(raw) {
    return stripTags(raw || '')
      .replace(/\.(pdf|epub|azw3|mobi|prc|fb2|cbz|djvu|txt|md|html?|xhtml)$/i, '')
      .replace(/[_•|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripSubjectTokens(text, authTokSet) {
    const raw = coreTokens(text);
    const stripped = raw.filter(t => {
      const st = stripArAl(t);
      if (EDITION_STOP_WORDS.has(t) || EDITION_STOP_WORDS.has(st)) return false;
      if (authTokSet && (authTokSet.has(t) || authTokSet.has(st))) return false;
      return true;
    });
    return stripped.length ? stripped : raw;
  }

  const GENERIC_AUTH_RE = /^(?:author|unknown|anonymous|various|various\s+authors|editor|editors|translator|staff|admin|uploader|contributor|internet\s+archive|project\s+gutenberg|open\s+library|open\s+textbooks?|openstax|wikisource|wikibooks|hindawi|foulabook|libgen|library\s+genesis|anna'?s\s+archive|z-?library|pdf\s+room|ebook-?hunter|manybooks|forcoder|oceanofpdf|sciencedirect|springer|wiley|elsevier|cambridge|oxford|mit\s+press|university\s+press|مؤلف|مؤلف\s+عربي|مؤلف\s+غير\s+محدد|غير\s+معروف|مجهول|مجموعة\s+مؤلفين|ناشر|دار\s+نشر|ويكي\s+مصدر|مكتبة)$/i;

  function isGenericOrPlaceholderAuthor(a) {
    const clean = stripTags(a || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length < 2) return true;
    if (GENERIC_AUTH_RE.test(clean)) return true;
    return /غير محدد|ويكي|scribd|archive|أرشيف|مكتبة|تيليجرام|telegram|mangadex|mangapill|azoramoon|olympustaff|أزورا|أولمبوس|webtoon|tapas|globalcomix|azcomics|comicsgate|بوابة الكوميكس|عرب كوميكس|comicverse|ysk|getcomics|internet archive|project gutenberg|open library|openstax|open textbook/i.test(clean);
  }

  function isStrictSameBook(seedTitle, candTitle, seedAuthor, candAuthor, altEngTitle) {
    if (!seedTitle || !candTitle) return false;
    const rawAlt = String(altEngTitle || '').trim();
    if (rawAlt.length >= 4 && !isArabicText(rawAlt)) {
      if (isStrictSameBook(rawAlt, candTitle, seedAuthor, candAuthor, '')) return true;
    }

    const seedParts = stripTags(seedTitle).split('—').map(s => s.trim()).filter(Boolean);
    if (!rawAlt && seedParts.length > 1) {
      for (let i = 1; i < seedParts.length; i++) {
        if (seedParts[i].length >= 4 && !isArabicText(seedParts[i])) {
          if (isStrictSameBook(seedParts[i], candTitle, seedAuthor, candAuthor, '')) return true;
        }
      }
    }

    const seedClean = cleanSearchTitle(seedTitle, seedAuthor);
    const authExpanded = expandAuthorTokens((seedAuthor || '') + ' ' + (candAuthor || ''));
    const authSet = new Set(authExpanded);
    const sToks = stripSubjectTokens(seedClean, authSet);
    if (!sToks.length) return false;

    const candNoExt = cleanBookFileTags(candTitle);
    const candClean = cleanSearchTitle(candNoExt, candAuthor) || candNoExt;
    const candParts = candNoExt.split(/(?:\s+[-–—|\/:]\s+|[:;]\s+|[\(\[\{]|\s+(?:تأليف|للكاتب|بقلم|لـ|ترجمة|المترجم|تحقيق|شرح|تقديم|دار|منشورات|الجزء|المجلد)\s+)/i).map(s => s.trim()).filter(Boolean);
    const cFullToks = stripSubjectTokens(candClean, authSet);
    if (!cFullToks.length) return false;

    let cPrimaryToks = cFullToks;
    if (candParts.length > 1) {
      const p0Toks = stripSubjectTokens(candParts[0], authSet);
      if (p0Toks.length && p0Toks.some(pt => tokenMatches(sToks[0], '', [pt]))) {
        cPrimaryToks = p0Toks;
      }
    }

    let pHits = 0;
    sToks.forEach(w => { if (tokenMatches(w, '', cPrimaryToks)) pHits++; });
    const primaryExact = (pHits === sToks.length && cPrimaryToks.length <= sToks.length + 1);

    // Author Conflict Check when both authors are specified and meaningful (skip platform/library/generic labels)
    const saRaw = String(seedAuthor || '').trim();
    const caRaw = String(candAuthor || '').trim();
    if (saRaw && caRaw && !isGenericOrPlaceholderAuthor(saRaw) && !isGenericOrPlaceholderAuthor(caRaw) && !(primaryExact && sToks.length >= 2)) {
      const sAuth = expandAuthorTokens(saRaw);
      const cAuth = expandAuthorTokens(caRaw);
      if (sAuth.length > 0 && cAuth.length > 0) {
        const hasArS = sAuth.some(isArabicText);
        const hasArC = cAuth.some(isArabicText);
        const hasLatS = sAuth.some(t => /[a-z]/.test(t));
        const hasLatC = cAuth.some(t => /[a-z]/.test(t));
        if ((hasArS && hasArC) || (hasLatS && hasLatC)) {
          const overlap = sAuth.some(sa => tokenMatches(sa, '', cAuth));
          if (!overlap) return false;
        }
      }
    }

    const activeCandToks = cPrimaryToks.length <= cFullToks.length ? cPrimaryToks : cFullToks;
    let hits = 0;
    sToks.forEach(w => { if (tokenMatches(w, '', cFullToks)) hits++; });

    if (sToks.length === 1) {
      if (hits !== 1) return false;
      // Reject unrelated multi-concept titles like "المخ الأبله" vs "الأبله", but allow "Dune: Deluxe Edition" / "1984 (Signet Classics)"
      if (pHits === 1 && cPrimaryToks.length === 1 && tokenMatches(sToks[0], '', [cPrimaryToks[0]])) {
        return true;
      }
      if (tokenMatches(sToks[0], '', [cFullToks[0]]) && cFullToks.length <= 3) {
        return true;
      }
      return false;
    }

    if (sToks.length === 2) {
      if (hits !== 2) return false;
      if (pHits === 2 && cPrimaryToks.length <= 3) return true;
      return cFullToks.length <= 4 || cPrimaryToks.length <= 3;
    }

    if (primaryExact) return true;
    const reqHits = Math.ceil(sToks.length * 0.75);
    const minLen = Math.max(1, Math.min(cFullToks.length, activeCandToks.length));
    return hits >= reqHits && (hits / minLen) >= 0.45;
  }

  function titleMatchesCandidate(seedTitle, candTitle, seedAuthor, candAuthor, altEngTitle) {
    return isStrictSameBook(seedTitle, candTitle, seedAuthor, candAuthor, altEngTitle);
  }

  function scoreSearchRelevance(query, book, seedAuthor, altEngTitle) {
    if (!query || !book || !book.title) return 0;
    const isBroad = Boolean(seedAuthor && typeof seedAuthor === 'object' && seedAuthor.broadSearch);
    const sAuthStr = typeof seedAuthor === 'string' ? seedAuthor : ((seedAuthor && seedAuthor.author) || '');
    const altEng = typeof altEngTitle === 'string' ? altEngTitle : '';

    if (!isBroad) {
      if (!isStrictSameBook(query, book.title, sAuthStr, book.author, altEng)) {
        return 0;
      }
    }

    const qn = normalizeText(cleanSearchTitle(query, sAuthStr) || query);
    const tn = normalizeText(cleanSearchTitle(book.title, book.author) || book.title);
    const an = normalizeText(book.author || '');
    const tagsN = normalizeText(Array.isArray(book.tags) ? book.tags.join(' ') : '');
    if (!qn || !tn) return 0;

    const qToks = coreTokens(qn);
    const tToks = normalizeText(book.title).split(' ').filter(Boolean);
    const aToks = an ? an.split(' ').filter(Boolean) : [];
    const tagToks = tagsN ? tagsN.split(' ').filter(Boolean) : [];

    if (!qToks.length) {
      if (tn === qn) return 200;
      if (tn.includes(qn)) return 100;
      if (an.includes(qn)) return 60;
      return 0;
    }

    let tHits = 0;
    let aHits = 0;
    let taHits = 0;
    let tagHits = 0;
    qToks.forEach((tok) => {
      const inT = tokenMatches(tok, tn, tToks);
      const inA = an ? tokenMatches(tok, an, aToks) : false;
      const inTag = tagsN ? tokenMatches(tok, tagsN, tagToks) : false;
      if (inT) tHits++;
      if (inA) aHits++;
      if (inT || inA) taHits++;
      if (inT || inA || inTag) tagHits++;
    });

    const titleExact = tn === qn;
    const titleStarts = tn.startsWith(qn + ' ');
    const titleContains = tn.includes(qn);
    const authorContains = Boolean(an && an.includes(qn));

    let eligible = titleExact || titleStarts || titleContains || authorContains;
    if (!eligible) {
      if (qToks.length === 1) eligible = taHits === 1 || tagHits === 1;
      else if (qToks.length === 2) eligible = taHits === 2 || tagHits === 2;
      else eligible = taHits >= Math.ceil(qToks.length * 0.6) || tagHits === qToks.length;
    }
    if (!eligible) return 0;

    let sc = 0;
    if (titleExact) sc += 240;
    else if (titleStarts) sc += 150;
    else if (titleContains) sc += 110;
    if (authorContains) sc += 85;
    if (tHits === qToks.length) {
      sc += 95 - Math.min(30, Math.abs(tToks.length - qToks.length) * 3);
    } else {
      sc += Math.round((tHits / qToks.length) * 65);
    }
    sc += Math.round((aHits / qToks.length) * 45);
    if (taHits === qToks.length) sc += 45;
    if (tagHits > taHits) sc += 15;
    if (sAuthStr && book.author) {
      const sAuthExp = expandAuthorTokens(sAuthStr);
      const cAuthExp = expandAuthorTokens(book.author);
      if (sAuthExp.some(sa => tokenMatches(sa, '', cAuthExp))) sc += 45;
    }
    if (isBroad && qToks.length === 1 && !titleExact && !authorContains) {
      if (!isStrictSameBook(query, book.title, sAuthStr, book.author, altEng)) {
        sc = Math.max(15, sc - 135);
      }
    }
    if (book.dlUrl) sc += 8;
    if (book.cover) sc += 5;
    if (book.pages) sc += 4;
    return Math.max(1, Math.round(sc));
  }

  function cleanDisplayBookTitle(raw, authorHint) {
    let s = stripTags(raw || '')
      .replace(/\.(pdf|epub|azw3|mobi|prc|fb2|cbz|djvu|txt|md|docx?|rtf|rar|zip|html?|xhtml)$/i, '')
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/@[a-zA-Z0-9_]{3,}/g, ' ')
      .replace(/[_•|]+/g, ' ')
      .trim();
    if (!s) return '';
    if (s.includes('—')) {
      return s.split('—').map(seg => cleanDisplayBookTitle(seg, authorHint)).filter(Boolean).join(' — ') || s;
    }
    if (authorHint) {
      const a = stripTags(authorHint).replace(/\s+/g, ' ').trim();
      if (a.length >= 4 && s.length > a.length + 3 && s.toLowerCase().endsWith(' - ' + a.toLowerCase())) {
        s = s.slice(0, s.length - a.length - 3).trim();
      }
    }
    s = s
      .replace(/^(?:تحميل|قراءة|تصفح|حصريا|مجاناً|كتاب\s+إلكتروني)\s*[:\-–]?\s*/i, '')
      .replace(/^(?!1[5-9]\d\d\b|20\d\d\b)\d{1,3}\s*[-–.)\]]+\s+(?=[\u0600-\u06FFa-zA-Z])/u, '')
      .replace(/^\d{5,}\s+/, '')
      .replace(/[\(\[\{][^)\]\}]*(?:pdf|epub|azw3|mobi|foulabook|noor|hindawi|telegram|scribd|archive|pdfdrive|z-lib|oceanofpdf|midad|مكتبة|قناة|نسخة|كامل|مترجم|طبعة|مصورة|بدون\s+نت)[^)\]\}]*[\)\]\}]/gi, ' ')
      .replace(/[\(\[\{]\s*\d{1,6}\s*[\)\]\}]/g, ' ')
      .replace(/\s+(?:[-–]\s*)?(?:v\d+(?:\.\d+)?|copy|final|ebook|ocr|hq|hd)\s*$/i, '')
      .replace(/\s+(?:[-–]\s*\d{1,5}|#?\d{5,})\s*$/g, '')
      .replace(/\s+[-–]\s*(?:تحميل|مكتبة\s+\S+|قناة\s+\S+|pdf|epub|azw3|scribd|pdfdrive|z-lib)\s*$/gi, '')
      .replace(/(?:\s+|_+)(?:pdf|epub|azw3|mobi|scribd|pdfdrive|z-lib|free\s+pdf)\s*$/gi, '')
      .replace(/\s*[-–:]+\s*$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (authorHint) {
      const a = stripTags(authorHint).replace(/\s+/g, ' ').trim();
      if (a.length >= 4 && s.length > a.length + 3 && s.toLowerCase().endsWith(' - ' + a.toLowerCase())) {
        s = s.slice(0, s.length - a.length - 3).trim();
      }
    }
    return s || stripTags(raw || '').trim();
  }

  const ADULT_ALLOW_RE = /your\s+brain\s+on\s+porn|دماغك\s+تحت\s+تأثير\s+الإباحية|الإباحية\s+ليست\s+حلا|علاج\s+إدمان\s+الإباحية|التعافي\s+من\s+الإباحية|أضرار\s+الإباحية|مخاطر\s+الإباحية/i;
  const ADULT_BLOCK_RE = /(?:^|[\s\-–_:;,/\\|()\[\]"'«».])(?:playboy|penthouse|hustler|barely\s*legal|milfs?|party\s*girls|nuts\s*magazine|cheating\s*housewives|tudor\s*house|maxim\s+magazine|fhm\s+magazine|lui\s+magazine|swank|juggs|mayfair\s+magazine|fiesta\s+magazine|fiesta\s+readers|knave|razzle|men\s+only|club\s+international|oui\s+magazine|playgirl|sass[\s-]?verlag|color\s*climax|colorclimax|carl\s*stephenson|teoli|frivol|maximum\s*perversum|mini\s*sex|anal\s*sex|pleasure\s*\(?\s*no\.?\s*\d+|swedish\s*erotica|swedish\s*teenager|savita\s*bhabi|savitabhabi|velamma|kirtu|hentai|ecchi|doujinshi|nhentai|e-hentai|fakku|dlsite|hitomi|yaoi|yuri|erotica|erotic|porn|pornography|pornographic|porn\s+comic|xxx|nsfw|r-?18|18\+|adults?\s+only|adult\s+magazine|adult\s+comic|sex\s+magazine|bdsm|bondage|fetish|naturist|nudist|nudism|nude\s+photography|manga:\s*nude|stripper|striptease|pin-?up|flirt\s+magazine|wink\s+magazine|nugget\s+magazine|heels\s*&\s*hose|g-eyefuls|slut|masturbation|rapeman|brawling\s+go|aki\s+sora|futari\s+ecchi|to\s+love\s+ru|prison\s+school|velvet\s+kiss|virgin\s+na\s+kankei|household\s+affairs|oglaf|jay\s+naylor|alfie\s+webcomic|devilhs|druuna|orgies|films\s+de\s+justine|kamasutra|kama\s+sutra|heavy\s+metal\s+magazine|swimsuit\s+special|darling\s+42|بلاي\s*بوي|بنتهاوس|إباحي|إباحية|اباحي|اباحية|مجلة\s*إباحية|مجلات\s*إباحية|كوميكس\s*إباحي|إيروتيك|إيروتيكا|ايروتيك|ايروتيكا|سكس|قصص\s*جنسية|روايات\s*جنسية|رواية\s*جنسية|مجلة\s*جنسية|أفلام\s*جنسية|عاهرات|العاهرات|عاهراتي|بغاء|البغاء|أستاذ\s*الشهوة|نواضر\s*الأيك|الروض\s*العاطر|رجوع\s*الشيخ\s*إلى\s*صباه)(?=$|[\s\-–_:;,/\\|()\[\]"'«».])/i;

  function isAdultOrNsfwContent(itemOrText) {
    if (!itemOrText) return false;
    let blob = '';
    if (typeof itemOrText === 'string') {
      blob = itemOrText;
    } else {
      const ex = itemOrText.extra || {};
      const subj = Array.isArray(ex.subject) ? ex.subject.join(' ') : String(ex.subject || '');
      const col = Array.isArray(ex.collection) ? ex.collection.join(' ') : String(ex.collection || '');
      blob = [
        itemOrText.title,
        itemOrText.author,
        itemOrText.summary,
        itemOrText.desc,
        itemOrText.url,
        itemOrText.dlUrl,
        ex.iaId,
        subj,
        col,
      ].filter(Boolean).join(' ');
    }
    if (!blob) return false;
    if (ADULT_ALLOW_RE.test(blob)) return false;
    return ADULT_BLOCK_RE.test(blob);
  }

  function isAdultQuery(q) {
    const clean = String(q || '').trim();
    if (!clean) return false;
    if (ADULT_ALLOW_RE.test(clean)) return false;
    return ADULT_BLOCK_RE.test(clean);
  }

  const NON_BOOK_RE = /(?:^|[\s\-–_:;,/()\[\]"'«»])(?:journal|newspaper|newsletter|magazine|periodical|proceedings|symposium|annual\s+report|financial\s+report|bank\s+statement|tax\s+return|invoice|receipt|catalog|brochure|flyer|presentation|slides|curriculum\s+vitae|cv|resume|syllabus|exam\s+paper|answer\s+key|datasheet|manual\s+service|press\s+release|ticket|boarding\s+pass|passport|certificate|payslip|prescription|lab\s+report|application\s+form|camscanner|screenshot|img_\d+|scan_\d+|doc_?\d{4,}|مجلة|صحيفة|جريدة|العدد\s+\d+|تقرير\s+(?:سنوي|مالي|طبي)|تحليل\s+طبي|روشتة|كتالوج|نشرة\s+إخبارية|فهرس\s+عام|فاتورة|فاتوره|إيصال|ايصال|استمارة|استماره|نموذج|تذكرة|حجز|كشف\s*حساب|شهادة\s*(?:ميلاد|تخرج|تقدير|خبرة)|جواز\s*سفر|رخصة|بطاقة|طلب\s*(?:توظيف|التحاق)|سجل\s*مدني|ضريبة|ضريبه|جدول\s*(?:حصص|امتحانات)|سيرة\s*ذاتية|اشترك\s+في\s+القناة|بوت\s+تحميل|روابط\s+قنوات|قائمة\s+الكتب|أسئلة\s+امتحان)(?=$|[\s\-–_:;,/()\[\]"'«»])/i;

  const SCRIBD_ADMIN_DOC_RE = /(?:^|[\s\-–_:;,/()\[\]"'«»])(?:invoice|receipt|payslip|bank\s+statement|boarding\s+pass|ticket|passport|tax\s+return|فاتورة|فاتوره|إيصال|ايصال|تذكرة|كشف\s*حساب|جواز\s*سفر|روشتة)(?=$|[\s\-–_:;,/()\[\]"'«»])/i;

  function isGenuineBookItem(b) {
    if (!b || !b.title) return false;
    if (isAdultOrNsfwContent(b)) return false;
    const rawT = stripTags(b.title || '').trim();
    const fmt = String(b.format || 'pdf').toLowerCase();
    const isScribd = b.sourceId === 'scribd';
    const isComic = Boolean(b.isComic || b.cat === 'comics_manga' || fmt === 'cbz' || fmt === 'cbr' || /^(?:yskcomics|getcomics|comicsgate|arabcomics|comicverse|azcomics|webtoon|globalcomix|tapas|mangadex|azoramoon|olympustaff|mangapill|telegram_comics)$/.test(String(b.sourceId || '')));
    const t = cleanDisplayBookTitle(rawT, b.author);
    if (!t || t.length < 2) return false;
    if (/^(?:بدون عنوان|untitled|document|book|unknown|null|undefined|pdf|epub|file)$/i.test(t)) return false;
    if (!/[\u0600-\u06FFa-zA-Z0-9]/.test(t)) return false;
    if (/^\d+$/.test(t) && !/^(?:1984|2001)$/.test(t)) return false;
    if (/\b(?:mp3|mp4|mkv|avi|wav|exe|apk|zip|rar)\b/i.test(fmt)) return false;
    if (isScribd) {
      if (SCRIBD_ADMIN_DOC_RE.test(rawT) || SCRIBD_ADMIN_DOC_RE.test(t)) return false;
    } else if (!isComic && (NON_BOOK_RE.test(rawT) || NON_BOOK_RE.test(t))) {
      return false;
    }
    if (b.pages && Number(b.pages) > 0 && Number(b.pages) < 2 && fmt === 'pdf' && isScribd) return false;
    return true;
  }

  function normBook(b) {
    const rawAuthor = stripTags(b.author || '');
    const title = cleanDisplayBookTitle(b.title || 'بدون عنوان', rawAuthor) || 'كتاب';
    const author = rawAuthor;
    const fmt = String(b.format || 'pdf').toLowerCase().replace(/[^a-z0-9/ ]/g, '').trim() || 'pdf';
    const isComic = Boolean(b.isComic || b.cat === 'comics_manga' || fmt === 'cbz' || fmt === 'cbr' || /^(?:yskcomics|getcomics|comicsgate|arabcomics|comicverse|azcomics|webtoon|globalcomix|tapas|mangadex|azoramoon|olympustaff|mangapill|telegram_comics)$/.test(String(b.sourceId || '')));
    return {
      id: b.id || (b.sourceId + '_' + btoa(unescape(encodeURIComponent((title + '|' + (b.url || '')).slice(0, 70)))).replace(/[^a-z0-9]/gi, '').slice(0, 18)),
      title,
      author,
      cover: b.cover || '',
      source: b.source || 'مكتبة',
      sourceId: b.sourceId || 'misc',
      lang: b.lang || (isArabicText(title) ? 'ar' : 'en'),
      year: String(b.year || ''),
      rating: b.rating ? String(b.rating) : (b.grRating ? String(b.grRating) : ''),
      grRating: b.grRating ? Number(b.grRating) : 0,
      grRatingsCount: b.grRatingsCount ? Number(b.grRatingsCount) : 0,
      grReviewsCount: b.grReviewsCount ? Number(b.grReviewsCount) : 0,
      series: b.series || '',
      isGoodreadsAuthor: !!b.isGoodreadsAuthor,
      fame: b.fame != null ? Number(b.fame) : undefined,
      subCat: b.subCat || '',
      isTrendingNow: !!b.isTrendingNow,
      format: fmt,
      size: b.size || '',
      pages: b.pages ? String(b.pages) : '',
      url: b.url || '',
      dlUrl: b.dlUrl || '',
      referer: b.referer || b.url || '',
      needsResolve: !!b.needsResolve,
      resolverType: b.resolverType || '',
      summary: stripTags(b.summary || ''),
      cat: b.cat || '',
      isComic,
      extra: b.extra || null,
    };
  }

  function parseDoc(html) {
    return new DOMParser().parseFromString(String(html || ''), 'text/html');
  }

  // ------------------------------------------------------------------ Live Mirror Refresh
  async function refreshMirrors() {
    const r = await KTB.http('https://open-slum.org/');
    if (r.code >= 200 && r.body) {
      const annas = r.body.match(/https?:\/\/annas-archive\.[a-z]{2,5}/gi);
      if (annas && annas.length) {
        MIRRORS.annas = Array.from(new Set(annas.map(u => u.toLowerCase())));
      }
      const lib = r.body.match(/https?:\/\/libgen\.[a-z]{2,5}/gi);
      if (lib && lib.length) {
        const merged = Array.from(new Set([...lib.map(u => u.toLowerCase()), ...MIRRORS.libgen]));
        MIRRORS.libgen = merged.slice(0, 6);
      }
      return { ok: true, annas: MIRRORS.annas, libgen: MIRRORS.libgen };
    }
    return { ok: false, annas: MIRRORS.annas, libgen: MIRRORS.libgen };
  }

  // ------------------------------------------------------------------ 1. Foulabook (Arabic, No CF)
  async function ensureFoulaToken() {
    if (MIRRORS.foulaToken && Date.now() - MIRRORS.foulaTokenAt < 10 * 60 * 1000) {
      return MIRRORS.foulaToken;
    }
    const r = await withTimeout(KTB.http('https://foulabook.com/ar/books', { timeoutMs: 4200, priority: 'high' }), 4500, { code: 0, body: '' });
    const m = String((r && r.body) || '').match(/name="_token"\s+value="([^"]+)"/);
    if (m) {
      MIRRORS.foulaToken = m[1];
      MIRRORS.foulaTokenAt = Date.now();
    }
    return MIRRORS.foulaToken;
  }

  // Pre-warm Foulabook CSRF token quietly after startup so first Arabic download resolves in 1 hop
  if (typeof setTimeout === 'function') {
    setTimeout(() => { ensureFoulaToken().catch(() => {}); }, 1600);
  }

  function parseFoulaCards(html) {
    const doc = parseDoc(html);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('figure').forEach((fig) => {
      const a = fig.querySelector('a[href*="/ar/book/"]');
      if (!a) return;
      const href = absUrl('https://foulabook.com', a.getAttribute('href'));
      if (seen.has(href)) return;
      seen.add(href);
      const img = fig.querySelector('img');
      const card = fig.parentElement;
      const h5 = card ? card.querySelector('h5 a, h4 a, .title a') : null;
      const authorEl = card ? card.querySelector('a[href*="/author/"], small, .author') : null;
      const title = (h5 && h5.textContent.trim()) || (img && img.getAttribute('alt')) || 'كتاب عربي';
      out.push(normBook({
        title,
        author: authorEl ? authorEl.textContent : '',
        cover: img ? absUrl('https://foulabook.com', img.getAttribute('src') || img.getAttribute('data-src')) : '',
        source: 'فولة بوك',
        sourceId: 'foulabook',
        lang: 'ar',
        format: 'pdf',
        url: href,
        needsResolve: true,
        resolverType: 'foulabook',
      }));
    });
    return out;
  }

  async function searchFoulabook(q) {
    const cleanQ = cleanSearchTitle(q) || q;
    if (!cleanQ) return [];
    const tok = await ensureFoulaToken();
    if (!tok) return [];
    const payload = '_token=' + encodeURIComponent(tok) + '&search=' + encodeURIComponent(cleanQ);
    let r = await withTimeout(KTB.http('https://foulabook.com/ar/searching', {
      method: 'POST',
      payload,
      timeoutMs: 4500,
      priority: 'high',
      headers: { Referer: 'https://foulabook.com/ar/books', Origin: 'https://foulabook.com' },
    }), 4800, { code: 0, body: '' });
    if (r.code === 419 || r.code === 403 || !r.body) {
      MIRRORS.foulaToken = '';
      const tok2 = await ensureFoulaToken();
      if (!tok2) return [];
      r = await withTimeout(KTB.http('https://foulabook.com/ar/searching', {
        method: 'POST',
        payload: '_token=' + encodeURIComponent(tok2) + '&search=' + encodeURIComponent(cleanQ),
        timeoutMs: 4500,
        priority: 'high',
        headers: { Referer: 'https://foulabook.com/ar/books', Origin: 'https://foulabook.com' },
      }), 4800, { code: 0, body: '' });
    }
    return parseFoulaCards(r.body).slice(0, 18);
  }

  async function browseFoulabook(url) {
    const r = await KTB.http(url || 'https://foulabook.com/ar/books');
    return parseFoulaCards(r.body).slice(0, 20);
  }

  async function resolveFoulabook(book) {
    const rawUrl = String((book && book.url) || '');
    const reqUrl = /[^\x00-\x7F]/.test(rawUrl) ? encodeURI(rawUrl) : rawUrl;
    const r = await withTimeout(KTB.http(reqUrl, { timeoutMs: 4200, priority: 'urgent', tag: 'modal' }), 4500, { code: 0, body: '' });
    const html = r.body || '';
    const m = html.match(/href="(https?:\/\/foulabook\.com\/book\/downloading\/[^"]+|\/book\/downloading\/[^"]+)"/i);
    const descM = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    const imgM = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    const pgM = html.match(/(?:عدد\s*الصفحات|الصفحات)\s*[:\-]?\s*(?:<[^>]+>\s*)*(\d{2,5})/i)
      || html.match(/(\d{2,5})\s*صفحة/i);
    const links = [];
    if (m) {
      links.push({
        label: 'تحميل مباشر PDF من فولة بوك',
        format: 'pdf',
        url: absUrl('https://foulabook.com', m[1]),
        referer: book.url,
      });
    }
    return {
      links,
      summary: descM ? descM[1] : book.summary,
      cover: imgM ? imgM[1] : book.cover,
      pages: pgM ? (pgM[1] || pgM[2] || '') : (book.pages || ''),
    };
  }

  // ------------------------------------------------------------------ 2. Alarabimag (Arabic, No CF)
  async function searchAlarabimag(q) {
    const r = await KTB.http('https://www.alarabimag.com/search/?q=' + encodeURIComponent(q));
    if (r.code !== 200) return [];
    const doc = parseDoc(r.body);
    const out = [];
    doc.querySelectorAll('article.search-card').forEach((art) => {
      const a = art.querySelector('h2 a, a.search-card-cover, a[href*="/books/"]');
      if (!a) return;
      const href = absUrl('https://www.alarabimag.com', a.getAttribute('href'));
      const img = art.querySelector('img');
      const title = (art.querySelector('h2') || a).textContent.trim() || (img && img.alt) || '';
      const authorEl = art.querySelector('a[href*="/author/"], .author');
      const pEl = art.querySelector('p');
      if (!title) return;
      out.push(normBook({
        title,
        author: authorEl ? authorEl.textContent : '',
        cover: img ? absUrl('https://www.alarabimag.com', img.getAttribute('src')) : '',
        source: 'مجلة الكتب العربية',
        sourceId: 'alarabimag',
        lang: 'ar',
        format: 'pdf',
        url: href,
        summary: pEl ? pEl.textContent : '',
        needsResolve: true,
        resolverType: 'alarabimag',
      }));
    });
    return out.slice(0, 18);
  }

  async function resolveAlarabimag(book) {
    const r1 = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'urgent', tag: 'modal' }), 4500, { code: 0, body: '' });
    if (!r1 || !r1.body) return { links: [] };
    const doc1 = parseDoc(r1.body);
    const dlPageA = doc1.querySelector('a[href*="/download/"][href*="-pdf"], a[href*="/download/"]');
    const links = [];
    if (dlPageA) {
      const dlPageUrl = absUrl('https://www.alarabimag.com', dlPageA.getAttribute('href'));
      const r2 = await withTimeout(KTB.http(dlPageUrl, { priority: 'urgent', tag: 'modal', timeoutMs: 4200, headers: { Referer: book.url } }), 4500, { code: 0, body: '' });
      const m = String(r2.body || '').match(/href="(\/download\/book\/\?b=[^"]+)"/);
      if (m) {
        links.push({
          label: 'تحميل PDF مباشر (مجلة العرب)',
          format: 'pdf',
          url: 'https://www.alarabimag.com' + m[1],
          referer: dlPageUrl,
        });
      }
    }
    return { links };
  }

  // ------------------------------------------------------------------ 2b. Alukah Library (Arabic Direct PDFs, Zero Cloudflare)
  async function searchAlukah(q, opts) {
    if (isAdultQuery(q)) return [];
    const cleanQ = cleanSearchTitle(q || '') || String(q || '').trim();
    if (!cleanQ || cleanQ.length < 2) return [];
    const fetchSearch = async (term) => {
      const u = 'https://www.alukah.net/Content/Search.aspx?q=' + encodeURIComponent(term) + '&CategoryAlias=Home';
      const r = await withTimeout(KTB.http(u, { timeoutMs: 3800 }), 4200, { code: 0, body: '' });
      return (r && r.code === 200 && r.body) ? r.body : '';
    };
    let html = await fetchSearch(cleanQ + ' PDF');
    const extractItems = (rawHtml) => {
      if (!rawHtml) return [];
      const doc = parseDoc(rawHtml);
      const out = [];
      const seenIds = new Set();
      doc.querySelectorAll('a[href*="/library/0/"]').forEach((a) => {
        const href = String(a.getAttribute('href') || '').trim();
        const m = href.match(/\/library\/0\/(\d+)\//i);
        if (!m || seenIds.has(m[1])) return;
        const bookId = m[1];
        if (bookId === '0') return;
        const rawTitle = stripTags(a.textContent || '')
          .replace(/\s*[-–(]*\bPDF\b\)?\s*$/i, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!rawTitle || rawTitle.length < 3 || /المزيد|التالي|السابق/.test(rawTitle)) return;
        seenIds.add(bookId);
        let cleanPath = href.split('#')[0].split('?')[0].replace(/\/\d+\/[^/]+\/?$/, '/');
        if (!cleanPath.endsWith('/')) cleanPath += '/';
        if (/[^\x00-\x7F]/.test(cleanPath)) {
          try { cleanPath = encodeURI(decodeURI(cleanPath)); } catch (_) { cleanPath = cleanPath.replace(/[^\x00-\x7F]+/g, s => encodeURIComponent(s)); }
        }
        const pageUrl = absUrl('https://www.alukah.net', cleanPath);
        out.push(normBook({
          id: 'alukah_' + bookId,
          title: rawTitle,
          author: '',
          cover: '',
          source: 'مكتبة الألوكة',
          sourceId: 'alukah',
          lang: 'ar',
          format: 'pdf',
          url: pageUrl,
          needsResolve: true,
          resolverType: 'alukah',
          extra: { alukahId: bookId },
        }));
      });
      return out.filter(isGenuineBookItem);
    };
    let items = extractItems(html);
    if (items.length < 2) {
      const html2 = await fetchSearch(cleanQ);
      const more = extractItems(html2);
      const seen = new Set(items.map(x => x.id));
      more.forEach((x) => { if (!seen.has(x.id)) { seen.add(x.id); items.push(x); } });
    }
    return items.slice(0, 12);
  }

  async function resolveAlukah(book) {
    if (!book || !book.url) return { links: [] };
    const r = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4600, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return { links: [] };
    const html = r.body;
    const links = [];
    const seenLower = new Set();
    const re = /(?:https?:\/\/www\.alukah\.net)?\/Books\/Files\/Book_\d+\/BookFile\/[^"'\s<>\\]+\.(?:pdf|epub)/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      const fullUrl = absUrl('https://www.alukah.net', m[0].trim());
      const low = fullUrl.toLowerCase();
      if (seenLower.has(low)) continue;
      seenLower.add(low);
      const fmt = low.endsWith('.epub') ? 'epub' : 'pdf';
      links.push({
        label: 'تحميل مباشر (' + fmt.toUpperCase() + ') — مكتبة الألوكة',
        format: fmt,
        source: 'مكتبة الألوكة',
        url: fullUrl,
        referer: book.url,
      });
    }
    const covM = html.match(/(?:https?:\/\/www\.alukah\.net)?(\/Books\/Files\/[^"'\s<>]+\.(?:jpg|jpeg|png|webp))/i);
    const cover = covM ? absUrl('https://www.alukah.net', covM[1]) : (book.cover || '');
    const doc = parseDoc(html);
    const sumEl = doc.querySelector('meta[name="description"]');
    const summary = sumEl ? stripTags(sumEl.getAttribute('content') || '') : (book.summary || '');
    return { links: links.slice(0, 4), cover, summary };
  }

  // ------------------------------------------------------------------ 2c. Maktaba Amma (Arabic Direct / Mirror Library)
  async function searchMaktabaAmma(q, opts) {
    if (isAdultQuery(q)) return [];
    const cleanQ = cleanSearchTitle(q || '') || String(q || '').trim();
    if (!cleanQ || cleanQ.length < 2) return [];
    const u = 'https://maktaba-amma.com/?s=' + encodeURIComponent(cleanQ);
    const r = await withTimeout(KTB.http(u, { timeoutMs: 3800 }), 4200, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return [];
    const doc = parseDoc(r.body);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('article, .post, .search-item, h2, h3').forEach((card) => {
      const a = (card.tagName === 'H2' || card.tagName === 'H3')
        ? card.querySelector('a[href]')
        : (card.querySelector('h2 a[href], h3 a[href], .entry-title a[href]'));
      if (!a) return;
      const href = absUrl('https://maktaba-amma.com', a.getAttribute('href') || '');
      if (!href || seen.has(href) || /\/(?:category|tag|author|page)\//i.test(href)) return;
      const t = stripTags(a.textContent || '').trim();
      if (!t || t.length < 4) return;
      if (/^(?:من الذي|تعرّف على|كيف\s|لماذا\s|ما هو\s|ما هي\s|أفضل \d+)/.test(t) && !/تحميل|كتاب|رواية|مجلد|PDF/i.test(t)) return;
      seen.add(href);
      const img = card.querySelector ? card.querySelector('img') : null;
      let cov = img ? absUrl('https://maktaba-amma.com', img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
      if (/maktaba-amma-logo/i.test(cov)) cov = '';
      out.push(normBook({
        id: 'amma_' + Math.abs(href.split('').reduce((acc, ch) => ((acc * 31) + ch.charCodeAt(0)) | 0, 7)),
        title: t,
        author: '',
        cover: cov,
        source: 'المكتبة العامة',
        sourceId: 'maktaba_amma',
        lang: isArabicText(t) ? 'ar' : 'en',
        format: 'pdf',
        url: href,
        needsResolve: true,
        resolverType: 'maktaba_amma',
      }));
    });
    return out.filter(isGenuineBookItem).slice(0, 10);
  }

  async function resolveMaktabaAmma(book) {
    if (!book || !book.url) return { links: [] };
    const r = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4600, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return { links: [] };
    const doc = parseDoc(r.body);
    const entries = [];
    const seen = new Set();
    doc.querySelectorAll('.entry-content a[href], article a[href]').forEach((a) => {
      const href = absUrl(book.url, a.getAttribute('href') || '');
      if (!href || seen.has(href) || /\.(?:jpg|jpeg|png|gif|webp|css|js)(?:\?|$)/i.test(href)) return;
      if (/\/(?:folder)\//i.test(href) && /mediafire\.com/i.test(href)) return;
      if (/archive\.org|drive\.google\.com|drive\.usercontent\.google\.com|mediafire\.com\/file\/|dropbox\.com|book-shadow\.com|\.(?:pdf|epub)(?:\?|$)/i.test(href)) {
        seen.add(href);
        entries.push({ url: href, label: stripTags(a.textContent || '') || 'تحميل مباشر — المكتبة العامة' });
      }
    });
    const links = await resolveCandidateUrls(entries, {
      sourcePrefix: 'المكتبة العامة',
      referer: book.url,
      format: 'pdf',
      title: book.title,
    });
    const art = doc.querySelector('.entry-content, article');
    const summary = art ? stripTags(art.textContent || '').slice(0, 380) : (book.summary || '');
    return { links: links.slice(0, 4), summary, cover: book.cover || '' };
  }

  // ------------------------------------------------------------------ 3. Internet Archive (Arabic + Global + Hindawi + Waqfeya Index)
  function buildArchiveBookExpr(q) {
    const raw = String(q || '').trim();
    if (!raw || /\b(AND|OR|NOT)\b|[:()]/i.test(raw)) return raw;
    const plain = raw
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/[-_|—–:\/\\()\[\]{}"'«»،,.!?]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!plain) return raw;
    const stop = new Set(['pdf', 'epub', 'book', 'scribd', 'download', 'كتاب', 'تحميل', 'قراءة', 'مجانا', 'the', 'and', 'for', 'with', 'in', 'of', 'to', 'by']);
    const toks = plain.split(' ').filter(w => w.length >= 2 && !stop.has(w.toLowerCase()));
    if (toks.length >= 2) {
      const phrase = toks.slice(0, 3).join(' ');
      const andClause = toks.slice(0, 3).map(t => '"' + t.replace(/"/g, '') + '"').join(' AND ');
      return '("' + phrase.replace(/"/g, '') + '" OR (' + andClause + '))';
    }
    return '"' + plain.replace(/"/g, '') + '"';
  }

  async function searchArchive(q, opts) {
    const o = typeof opts === 'string'
      ? { arabicOnly: opts === 'ar', label: opts === 'ar' ? 'الأرشيف عربي' : 'Archive' }
      : (opts || {});
    if (isAdultQuery(q)) return [];
    const expr = buildArchiveBookExpr(q);
    let queryStr = 'mediatype:texts AND (' + expr + ') AND -collection:(journals OR newspapers)';
    if (o.rawQuery) queryStr = o.rawQuery;
    else if (o.collection) queryStr = 'mediatype:texts AND collection:(' + o.collection + ') AND (' + expr + ')';
    else if (o.arabicOnly) queryStr = 'mediatype:texts AND language:(Arabic OR ara) AND (' + expr + ')';
    if (!o.includeRestricted && !o.rawQuery) queryStr += ' AND -access-restricted-item:true';
    queryStr += ' AND -collection:(magazine_rack OR mensmagazines OR adultmagazines OR erotica OR playboy OR penthouse) AND -subject:(erotica OR porn OR pornography OR hentai OR xxx OR nsfw OR nudism OR bondage OR fetish)';

    const u = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(queryStr)
      + '&sort[]=' + encodeURIComponent(o.sort || 'downloads desc')
      + '&rows=' + (o.rows || 18)
      + (o.page && Number(o.page) > 1 ? ('&page=' + Math.max(1, parseInt(o.page, 10))) : '')
      + '&output=json&fl[]=identifier,title,creator,downloads,year,language,description,imagecount,subject,collection';
    const r = await withTimeout(KTB.http(u, { timeoutMs: 6500, priority: o.priority || 'high' }), 6800, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return [];
    let docs = [];
    try { docs = JSON.parse(r.body).response.docs || []; } catch (_) { return []; }

    return docs.map((d) => {
      const id = d.identifier;
      const author = Array.isArray(d.creator) ? d.creator.join('، ') : (d.creator || '');
      const desc = Array.isArray(d.description) ? d.description[0] : (d.description || '');
      return normBook({
        id: 'ia_' + (o.collection ? o.collection + '_' : '') + id,
        title: Array.isArray(d.title) ? d.title[0] : d.title,
        author,
        cover: o.collection === 'hindawi' || String(d.language || '').toLowerCase().includes('ara') || isArabicText(d.title)
          ? 'https://archive.org/services/img/' + encodeURIComponent(id)
          : 'https://archive.org/services/img/' + encodeURIComponent(id),
        source: o.label || (o.arabicOnly ? 'الأرشيف عربي' : 'أرشيف الكتب'),
        sourceId: 'archive',
        lang: (String(d.language || '').toLowerCase().includes('ara') || isArabicText(d.title)) ? 'ar' : 'en',
        year: d.year ? String(d.year) : '',
        pages: d.imagecount ? String(d.imagecount) : '',
        format: 'pdf',
        url: 'https://archive.org/details/' + encodeURIComponent(id),
        summary: desc,
        needsResolve: true,
        resolverType: 'archive',
        extra: { iaId: id, downloads: d.downloads || 0, subject: d.subject || '', collection: d.collection || '' },
      });
    }).filter(isGenuineBookItem);
  }

  async function resolveArchive(iaId, seedTitle, opts) {
    const o = opts || {};
    const r = await withTimeout(KTB.http('https://archive.org/metadata/' + encodeURIComponent(iaId) + '/files', { timeoutMs: 4500, priority: 'urgent', tag: 'modal' }), 4800, { code: 0, body: '' });
    if (r.code !== 200) return [];
    let files = [];
    try { files = JSON.parse(r.body).result || []; } catch (_) { return []; }
    let valid = files.filter((f) =>
      /\.(pdf|epub|azw3|mobi|fb2|cbz|txt)$/i.test(f.name || '')
      && !/preview|_bw\.pdf|_lcp\.|_encrypted\.|\.acsm$|\.lcpdf$/i.test(f.name || '')
      && !(f.private === true || f.private === 'true' || f.private === '1')
    );
    if (seedTitle && valid.length > 2) {
      const cleanSeed = cleanSearchTitle(seedTitle);
      const sToks = stripSubjectTokens(cleanSeed);
      const distinctBooks = new Set(valid.map(f => normalizeText(cleanBookFileTags(f.name))));
      if (distinctBooks.size > 2) {
        const matched = valid.filter((f) => {
          const baseName = cleanBookFileTags(f.name);
          if (isStrictSameBook(seedTitle, baseName)) return true;
          const fnToks = coreTokens(baseName);
          if (!sToks.length || !fnToks.length) return false;
          const hits = sToks.filter(st => tokenMatches(st, '', fnToks)).length;
          return sToks.length === 1 ? (hits === 1 && fnToks.length <= 3) : (hits >= Math.ceil(sToks.length * 0.75));
        });
        if (matched.length) valid = matched;
        else if (distinctBooks.size > 4) return [];
      }
    }
    const prefFmt = (typeof window !== 'undefined' && window.__midadPrefFormat === 'epub') ? 'epub' : 'pdf';
    const fmtRank = o.preferCbz
      ? { cbz: 0, pdf: 1, epub: 2, azw3: 3, mobi: 4, fb2: 5, txt: 6 }
      : (prefFmt === 'epub'
        ? { epub: 0, azw3: 1, pdf: 2, mobi: 3, fb2: 4, cbz: 5, txt: 6 }
        : { pdf: 0, epub: 1, azw3: 2, mobi: 3, fb2: 4, cbz: 5, txt: 6 });
    const scoreArchiveFile = (f) => {
      const name = String(f.name || '').toLowerCase();
      const ea = name.split('.').pop();
      let sc = 100 - (fmtRank[ea] ?? 9) * 18;
      if (/_bw\.pdf|_text\.pdf|_abbyy|_djvu|_jp2|compressed|small|low[\s_-]?res|sample|preview/i.test(name)) sc -= 200;
      if (/original|digital|vector|epub3\.images|searchable|hq|high/i.test(name)) sc += 20;
      else if (/\.noimages\b/i.test(name)) sc -= 18;
      return sc;
    };
    valid.sort((a, b) => scoreArchiveFile(b) - scoreArchiveFile(a));
    return valid.slice(0, 6).map((f) => {
      const ext = String(f.name).split('.').pop().toLowerCase() || 'pdf';
      const mb = f.size ? (Number(f.size) / (1024 * 1024)).toFixed(1) + ' MB' : '';
      return {
        label: f.name + (mb ? ' (' + mb + ')' : ''),
        format: ext,
        size: mb,
        source: 'الأرشيف (Archive)',
        url: 'https://archive.org/download/' + encodeURIComponent(iaId) + '/' + encodeURIComponent(f.name),
        referer: 'https://archive.org/details/' + encodeURIComponent(iaId),
      };
    });
  }

  // ------------------------------------------------------------------ 4. Waqfeya (Islamic/Heritage + Archive cross-links)
  async function searchWaqfeya(q) {
    const cleanQ = cleanSearchTitle(q || '') || String(q || '').trim();
    if (!cleanQ) return [];
    const expr = buildArchiveBookExpr(cleanQ);
    const [archiveWaq, r] = await Promise.all([
      withTimeout(searchArchive(cleanQ, {
        rawQuery: 'mediatype:texts AND (waqfeya OR collection:waqfeya OR identifier:FP* OR identifier:waq*) AND (' + expr + ')',
        rows: 10,
        label: 'المكتبة الوقفية',
      }), 5800, []),
      withTimeout(KTB.http('https://waqfeya.net/books?search=' + encodeURIComponent(cleanQ), { timeoutMs: 4200 }), 4500, { code: 0 }),
    ]);
    const books = [...(Array.isArray(archiveWaq) ? archiveWaq : [])];
    if (r && r.code === 200 && r.body) {
      const doc = parseDoc(r.body);
      const seen = new Set();
      doc.querySelectorAll('a[href^="/books/"]').forEach((a) => {
        const href = absUrl('https://waqfeya.net', a.getAttribute('href'));
        const txt = stripTags(a.textContent);
        if (!txt || seen.has(href)) return;
        if (!isStrictSameBook(cleanQ, txt) && !titleMatchesCandidate(cleanQ, txt)) return;
        seen.add(href);
        const img = a.closest('div, article, li') ? a.closest('div, article, li').querySelector('img') : null;
        books.push(normBook({
          title: txt,
          cover: img ? img.getAttribute('src') : '',
          source: 'المكتبة الوقفية',
          sourceId: 'waqfeya',
          lang: 'ar',
          format: 'pdf',
          url: href,
          needsResolve: true,
          resolverType: 'waqfeya',
        }));
      });
    }
    return books.slice(0, 14);
  }

  async function resolveWaqfeya(book) {
    const r = await withTimeout(KTB.http(book.url), 6000, { code: 0, body: '' });
    const links = [];
    const html = String(r.body || '');
    const iaMatches = html.match(/https?:\/\/archive\.org\/details\/([A-Za-z0-9_.-]+)/g) || [];
    const iaResults = await Promise.all(
      Array.from(new Set(iaMatches)).slice(0, 2).map(u => resolveArchive(u.split('/details/')[1]).catch(() => []))
    );
    iaResults.forEach(files => links.push(...files));
    const directPdfs = html.match(/https?:\/\/[^"'\s\\<>]+\.pdf/gi) || [];
    for (const p of Array.from(new Set(directPdfs)).slice(0, 3)) {
      links.push({ label: 'تحميل PDF مباشر (الوقفية)', format: 'pdf', url: p, referer: book.url });
    }
    const pgM = html.match(/(?:عدد\s*الصفحات|الصفحات)\s*[:\-]?\s*(?:<[^>]+>\s*)*(\d{2,5})/i);
    return { links, pages: pgM ? pgM[1] : (book.pages || '') };
  }

  // Shared URL / mirror extractor for Qahwa 8 Gharb, Telegram channels, and HTML post fragments
  async function resolveCandidateUrls(urlList, opts) {
    const o = opts || {};
    const sourcePrefix = o.sourcePrefix || 'رابط مباشر';
    const referer = o.referer || '';
    const bookFmt = o.format || 'pdf';
    const out = [];
    const seen = new Set();

    const pushItem = (item) => {
      if (!item || !item.url || seen.has(item.url)) return;
      seen.add(item.url);
      out.push(item);
    };

    const mfQueue = [];
    const ydQueue = [];
    const iaQueue = [];
    const kpQueue = [];
    const fbQueue = [];
    const tgPageQueue = [];
    const shortQueue = [];
    const arPageQueue = [];

    for (const raw of (urlList || [])) {
      const u = typeof raw === 'string' ? raw : (raw && raw.url);
      const hintLabel = typeof raw === 'object' && raw ? (raw.label || '') : '';
      if (!u || /^#|^javascript:/i.test(u)) continue;
      if (/facebook\.com\/(groups|sharer|share)|twitter\.com\/intent|instagram\.com|youtube\.com|pinterest\.com|wa\.me|whatsapp\.com|\.(jpe?g|png|gif|webp|svg|css|js)(\?|$)/i.test(u)) continue;

      const drive = extractDriveDirectUrl(u);
      const dropbox = extractDropboxDirectUrl(u);
      const pixeldrain = extractPixeldrainDirectUrl(u);
      if (drive) {
        pushItem({
          label: 'تحميل مباشر عبر Google Drive (' + bookFmt.toUpperCase() + ')',
          format: bookFmt,
          source: sourcePrefix + ' • Drive',
          url: drive,
          referer,
        });
      } else if (dropbox) {
        pushItem({
          label: 'تحميل مباشر عبر Dropbox (' + bookFmt.toUpperCase() + ')',
          format: bookFmt,
          source: sourcePrefix + ' • Dropbox',
          url: dropbox,
          referer,
        });
      } else if (pixeldrain) {
        pushItem({
          label: 'تحميل مباشر عبر Pixeldrain (' + bookFmt.toUpperCase() + ')',
          format: bookFmt,
          source: sourcePrefix + ' • Pixeldrain',
          url: pixeldrain,
          referer,
        });
      } else if (/archive\.org\/download\//i.test(u)) {
        const lm = u.toLowerCase().match(/\.(pdf|epub|azw3|mobi|fb2|cbz|cbr)(\?|$)/);
        const fmt = lm ? lm[1] : bookFmt;
        pushItem({
          label: hintLabel || ('تحميل مباشر من الأرشيف (' + fmt.toUpperCase() + ')'),
          format: fmt,
          source: sourcePrefix + ' -> الأرشيف',
          url: u,
          referer,
        });
      } else if (/mediafire\.com\/(file|download)\//i.test(u)) {
        mfQueue.push(u);
      } else if (/(?:yadi\.sk|disk\.yandex\.(?:com|ru))\//i.test(u)) {
        ydQueue.push(u);
      } else if (/archive\.org\/details\//i.test(u)) {
        const iaId = (u.split('/details/')[1] || '').split(/[/?#]/)[0];
        if (iaId) iaQueue.push(iaId);
      } else if (/foulabook\.com\/[a-z]+\/book\//i.test(u)) {
        fbQueue.push(u);
      } else if (/ketabpedia\.com\//i.test(u) && !o.skipArPages) {
        kpQueue.push(u);
      } else if (/telegra\.ph\//i.test(u) && !o.skipTelegraph) {
        tgPageQueue.push(u);
      } else if (/^https?:\/\/(?:bit\.ly|tinyurl\.com|cutt\.ly|is\.gd|s\.id|t\.co|rb\.gy)\//i.test(u) && !o.skipShort) {
        shortQueue.push(u);
      } else if (/^https?:\/\/(?:www\.)?(?:8ghrb\.com|alarabimag\.com|hindawi\.org\/books\/|waqfeya\.(?:net|com)\/)/i.test(u) && !o.skipArPages) {
        arPageQueue.push(u);
      } else if (/\.(pdf|epub|azw3|mobi|fb2|cbz|cbr)(\?|$)/i.test(u)) {
        const lm = u.toLowerCase().match(/\.(pdf|epub|azw3|mobi|fb2|cbz|cbr)(\?|$)/);
        const fmt = lm ? lm[1] : bookFmt;
        const cleanLbl = hintLabel && !/^(?:اضغط|للتحميل|تحميل)$/i.test(hintLabel) ? hintLabel : ('رابط مباشر (' + fmt.toUpperCase() + ')');
        pushItem({
          label: cleanLbl,
          format: fmt,
          source: sourcePrefix,
          url: u,
          referer,
        });
      }
    }

    const asyncTasks = [];
    mfQueue.slice(0, 2).forEach((u) => {
      asyncTasks.push(withTimeout(resolveMediaFireDirect(u), 4500, '').then((mfDirect) => {
        if (mfDirect) {
          pushItem({
            label: 'تحميل مباشر عبر MediaFire (' + bookFmt.toUpperCase() + ')',
            format: u.toLowerCase().includes('.epub') ? 'epub' : bookFmt,
            source: sourcePrefix + ' • MediaFire',
            url: mfDirect,
            referer: u,
          });
        }
      }));
    });
    ydQueue.slice(0, 2).forEach((u) => {
      asyncTasks.push(withTimeout(resolveYandexDiskDirect(u), 4500, '').then((ydDirect) => {
        if (ydDirect) {
          pushItem({
            label: 'تحميل مباشر عبر Yandex Disk (' + bookFmt.toUpperCase() + ')',
            format: bookFmt,
            source: sourcePrefix + ' • Yandex',
            url: ydDirect,
            referer: u,
          });
        }
      }));
    });
    iaQueue.slice(0, 2).forEach((iaId) => {
      asyncTasks.push(withTimeout(resolveArchive(iaId), 4500, []).then((iaFiles) => {
        iaFiles.forEach(f => pushItem(Object.assign({}, f, { source: sourcePrefix + ' -> الأرشيف' })));
      }));
    });
    fbQueue.slice(0, 1).forEach((u) => {
      asyncTasks.push(withTimeout(resolveFoulabook({ url: u, title: o.title || '' }), 4500, { links: [] }).then((fb) => {
        (fb.links || []).forEach(l => pushItem(Object.assign({ source: sourcePrefix + ' -> فولة بوك' }, l)));
      }));
    });
    kpQueue.slice(0, 2).forEach((u) => {
      asyncTasks.push(withTimeout(resolveKetabpedia(u), 4200, []).then((kpLinks) => {
        (kpLinks || []).forEach(l => pushItem(Object.assign({}, l, { source: sourcePrefix + ' -> Ketabpedia' })));
      }).catch(() => {}));
    });
    tgPageQueue.slice(0, 2).forEach((u) => {
      asyncTasks.push(withTimeout(KTB.http(u, { timeoutMs: 4000, priority: 'high' }), 4200, { code: 0, body: '' }).then(async (pr) => {
        if (!pr || pr.code !== 200 || !pr.body) return;
        const pdoc = parseDoc(pr.body);
        const extracted = [];
        pdoc.querySelectorAll('article a[href], .tl_article_content a[href], a[href]').forEach((a) => {
          const href = a.getAttribute('href') || '';
          if (href && /^https?:\/\//i.test(href) && !/t\.me\/|telegram\.me\/|telegra\.ph\//i.test(href)) {
            extracted.push(href);
          }
        });
        if (extracted.length) {
          const sub = await resolveCandidateUrls(extracted, Object.assign({}, o, { skipTelegraph: true, skipArPages: true }));
          sub.forEach(pushItem);
        }
      }).catch(() => {}));
    });
    shortQueue.slice(0, 2).forEach((u) => {
      asyncTasks.push(withTimeout(KTB.http(u, { timeoutMs: 3800, priority: 'high' }), 4000, { code: 0, url: '', body: '' }).then(async (sr) => {
        const fin = (sr && sr.url) ? String(sr.url) : '';
        if (!fin || fin === u) return;
        const sub = await resolveCandidateUrls([fin], Object.assign({}, o, { skipShort: true, skipTelegraph: true }));
        sub.forEach(pushItem);
      }).catch(() => {}));
    });
    arPageQueue.slice(0, 2).forEach((u) => {
      if (/8ghrb\.com/i.test(u)) {
        asyncTasks.push(withTimeout(resolve8gharb({ url: u, title: o.title || '' }), 4200, { links: [] }).then((r) => {
          (r && r.links || []).forEach(l => pushItem(Object.assign({ source: sourcePrefix + ' -> قهوة 8 غرب' }, l)));
        }).catch(() => {}));
      } else if (/alarabimag\.com/i.test(u)) {
        asyncTasks.push(withTimeout(resolveAlarabimag({ url: u, title: o.title || '' }), 4200, { links: [] }).then((r) => {
          (r && r.links || []).forEach(l => pushItem(Object.assign({ source: sourcePrefix + ' -> مجلة العرب' }, l)));
        }).catch(() => {}));
      } else if (/hindawi\.org\/books\//i.test(u)) {
        asyncTasks.push(withTimeout(resolveHindawi({ url: u, title: o.title || '' }), 4200, { links: [] }).then((r) => {
          (r && r.links || []).forEach(l => pushItem(Object.assign({ source: sourcePrefix + ' -> هنداوي' }, l)));
        }).catch(() => {}));
      } else if (/waqfeya\.(?:net|com)/i.test(u)) {
        asyncTasks.push(withTimeout(KTB.http(u, { timeoutMs: 3800 }), 4000, { code: 0, body: '' }).then((wr) => {
          if (!wr || wr.code !== 200 || !wr.body) return;
          const matches = String(wr.body).match(/https?:\/\/[^"'<>\s]+\.(?:pdf|epub)(?:\?[^"'<>\s]*)?/gi) || [];
          matches.slice(0, 4).forEach((du) => {
            const fmt = du.toLowerCase().includes('.epub') ? 'epub' : 'pdf';
            pushItem({
              label: /archive\.org/i.test(du) ? ('تحميل مباشر من الأرشيف (' + fmt.toUpperCase() + ')') : ('تحميل مباشر من الوقفية (' + fmt.toUpperCase() + ')'),
              format: fmt,
              source: sourcePrefix + ' -> الوقفية',
              url: du,
              referer: u,
            });
          });
        }).catch(() => {}));
      }
    });
    if (asyncTasks.length) await Promise.allSettled(asyncTasks);
    return out;
  }

  // ------------------------------------------------------------------ 4b. Qahwa 8 Gharb (https://8ghrb.com — Popular Arabic WP Library)
  function parse8gharbPostTitle(raw) {
    let txt = stripTags(raw)
      .replace(/^(?:تحميل|قراءة\s+و?تحميل|كتاب)\s+(?:وملخص\s+)?(?:كتاب\s+|رواية\s+)?/i, '')
      .replace(/\s*\bPDF\b\s*$/i, '')
      .trim();
    let author = '';
    const dashSplit = txt.split(/\s+[–—-]\s+/);
    if (dashSplit.length >= 2) {
      const last = dashSplit[dashSplit.length - 1].trim();
      if (last.length >= 3 && last.length <= 40 && !/^(?:الجزء|المجلد|pdf|\d+)$/i.test(last)) {
        author = last.replace(/^(?:للكاتب|تأليف|بقلم)\s+/i, '').trim();
        txt = dashSplit.slice(0, -1).join(' - ').trim();
      }
    } else {
      const mAuth = txt.match(/^(.*?)\s+(?:للكاتب|للمؤلف|تأليف|بقلم)\s+([^\n]+)$/);
      if (mAuth && mAuth[1] && mAuth[2]) {
        txt = mAuth[1].trim();
        author = mAuth[2].trim();
      }
    }
    return { title: txt || stripTags(raw), author };
  }

  async function search8gharb(q, opts) {
    const cleanQ = cleanSearchTitle(q) || q;
    if (!cleanQ) return [];
    const o = opts || {};
    const u = 'https://8ghrb.com/wp-json/wp/v2/posts?search=' + encodeURIComponent(cleanQ) + '&per_page=10&_embed';
    const r = await withTimeout(KTB.http(u, { timeoutMs: 4200, signal: o.signal, tag: o.tag || '' }), 7200, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    let posts = [];
    try { posts = JSON.parse(r.body); } catch (_) { return []; }
    if (!Array.isArray(posts)) return [];

    const out = [];
    for (const p of posts) {
      if (!p || !p.link) continue;
      const parsed = parse8gharbPostTitle((p.title && p.title.rendered) || '');
      if (!parsed.title) continue;

      let cover = '';
      try {
        const fm = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0];
        cover = (fm && (fm.source_url || (fm.media_details && fm.media_details.sizes && fm.media_details.sizes.medium && fm.media_details.sizes.medium.source_url))) || '';
      } catch (_) { }

      const bodyHtml = (p.content && p.content.rendered) || '';
      const rawUrls = [];
      let dlUrl = '';
      if (bodyHtml) {
        const doc = parseDoc(bodyHtml);
        doc.querySelectorAll('a[href]').forEach((a) => {
          const href = absUrl(p.link, a.getAttribute('href') || '');
          if (!href) return;
          rawUrls.push({ url: href, label: stripTags(a.textContent) });
          if (!dlUrl) {
            const drv = extractDriveDirectUrl(href);
            const dbx = extractDropboxDirectUrl(href);
            if (drv) dlUrl = drv;
            else if (dbx) dlUrl = dbx;
            else if (/book-shadow\.com\/files\/[^"'\s<>]+\.(pdf|epub|azw3|mobi)|\.(pdf|epub|azw3|mobi)(\?|$)/i.test(href)) dlUrl = href;
          }
        });
      }
      const pgM = bodyHtml.match(/(?:عدد\s*الصفحات|الصفحات)\s*[:\-]?\s*(\d{2,5})/);
      out.push(normBook({
        id: 'ghrb_' + p.id,
        title: parsed.title,
        author: parsed.author,
        cover,
        source: 'قهوة 8 غرب',
        sourceId: '8gharb',
        lang: isArabicText(parsed.title) ? 'ar' : 'en',
        year: p.date ? String(p.date).slice(0, 4) : '',
        pages: pgM ? pgM[1] : '',
        format: dlUrl.toLowerCase().includes('.epub') ? 'epub' : 'pdf',
        url: p.link,
        dlUrl,
        referer: p.link,
        summary: stripTags((p.excerpt && p.excerpt.rendered) || bodyHtml).slice(0, 320),
        needsResolve: true,
        resolverType: '8gharb',
        extra: { urls: rawUrls },
      }));
    }
    return out.slice(0, 10);
  }

  async function resolve8gharb(book) {
    const ex = book.extra || {};
    const urlEntries = Array.isArray(ex.urls) ? ex.urls.slice() : [];
    if (book.dlUrl && !urlEntries.some(e => (typeof e === 'string' ? e : e.url) === book.dlUrl)) {
      urlEntries.unshift({ url: book.dlUrl, label: 'تحميل PDF مباشر (قهوة 8 غرب)' });
    }
    let summary = book.summary || '';
    let cover = book.cover || '';
    let pages = cleanPagesCount(book.pages);

    // Resolve wp-json URLs immediately so slow book pages cannot cause 4s timeout losses
    const fastLinks = await resolveCandidateUrls(urlEntries, {
      sourcePrefix: 'قهوة 8 غرب',
      referer: book.url,
      format: book.format || 'pdf',
      title: book.title,
    });
    const needHtml = fastLinks.length < 2 || !summary || summary.length < 40 || !pages;
    if (book.url && needHtml) {
      const r = await withTimeout(KTB.http(book.url, { timeoutMs: fastLinks.length ? 2000 : 4500 }), fastLinks.length ? 2200 : 4800, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const doc = parseDoc(r.body);
        const extraEntries = [];
        doc.querySelectorAll('.entry-content a[href], article a[href], a[href*="book-shadow.com"], a[href*="bookleaks.com"], a[href*="drive.google"], a[href*="mediafire"]').forEach((a) => {
          const href = absUrl(book.url, a.getAttribute('href') || '');
          if (href) extraEntries.push({ url: href, label: stripTags(a.textContent) });
        });
        if (!cover) {
          const og = doc.querySelector('meta[property="og:image"], img.wp-post-image');
          if (og) cover = absUrl(book.url, og.getAttribute('content') || og.getAttribute('src') || '');
        }
        if (!summary || summary.length < 40) {
          const art = doc.querySelector('.entry-content, article');
          if (art) summary = stripTags(art.textContent).slice(0, 420);
        }
        if (!pages) {
          const pgM = r.body.match(/(?:عدد\s*الصفحات|الصفحات)\s*[:\-]?\s*(?:<[^>]+>\s*)*(\d{2,5})/i);
          if (pgM) pages = cleanPagesCount(pgM[1]);
        }
        if (extraEntries.length) {
          const more = await resolveCandidateUrls(extraEntries, {
            sourcePrefix: 'قهوة 8 غرب',
            referer: book.url,
            format: book.format || 'pdf',
            title: book.title,
          });
          more.forEach((m) => { if (!fastLinks.some(x => x.url === m.url)) fastLinks.push(m); });
        }
      }
    }

    const links = fastLinks;
    if (!links.length && book.url) {
      links.push({
        label: 'فتح صفحة الكتاب على قهوة 8 غرب',
        format: book.format || 'pdf',
        kind: 'external',
        source: 'قهوة 8 غرب',
        url: book.url,
      });
    }
    return { links, summary, cover, pages };
  }

  // ------------------------------------------------------------------ 4c. Scribd (https://www.scribd.com)
  function parseScribdSearchPayload(body) {
    if (!body) return { docs: [], pageCount: 0 };
    let data = null;
    try { data = typeof body === 'string' ? JSON.parse(body) : body; } catch (_) { return { docs: [], pageCount: 0 }; }
    if (!data || typeof data !== 'object') return { docs: [], pageCount: 0 };
    const buckets = [
      data.results && data.results.documents && data.results.documents.content && data.results.documents.content.documents,
      data.results && data.results.books && data.results.books.content && data.results.books.content.documents,
      data.results && data.results.books && data.results.books.content && data.results.books.content.books,
      data.results && data.results.tops && data.results.tops.content && data.results.tops.content.documents,
      data.documents,
    ];
    const docs = [];
    const seenIds = new Set();
    for (const bucket of buckets) {
      if (!Array.isArray(bucket)) continue;
      for (const d of bucket) {
        if (!d || typeof d !== 'object') continue;
        const idKey = d.id != null ? String(d.id) : String(d.url || d.reader_url || d.title || '');
        if (!idKey || seenIds.has(idKey)) continue;
        seenIds.add(idKey);
        docs.push(d);
      }
    }
    return { docs, pageCount: Number(data.page_count || 0) || 0 };
  }

  async function searchScribd(q, opts) {
    if (isAdultQuery(q)) return [];
    const o = opts || {};
    const cleanQ = cleanSearchTitle(q) || q;
    if (!cleanQ) return [];
    const maxPages = o.maxPages === 1 ? 1 : 2;
    const reqTimeout = Number(o.timeoutMs) || 5500;
    const refUrl = 'https://www.scribd.com/search?query=' + encodeURIComponent(cleanQ);
    const reqHeaders = {
      Accept: 'application/json, text/javascript, */*; q=0.01',
      'X-Requested-With': 'XMLHttpRequest',
      Referer: refUrl,
    };

    const fetchPage = async (ct, pageNum, ms) => {
      const u = 'https://www.scribd.com/search/query?query=' + encodeURIComponent(cleanQ)
        + '&content_type=' + ct + '&page=' + pageNum;
      const r = await withTimeout(KTB.http(u, { headers: reqHeaders, timeoutMs: ms }), ms + 300, { code: 0, body: '' });
      if (!r || r.code !== 200 || !r.body) return { docs: [], pageCount: 0 };
      return parseScribdSearchPayload(r.body);
    };

    let workingType = 'documents';
    let first = await fetchPage('documents', 1, reqTimeout);
    if (!first.docs.length) {
      const booksTry = await fetchPage('books', 1, reqTimeout);
      if (booksTry.docs.length) {
        first = booksTry;
        workingType = 'books';
      }
    }
    if (!first.docs.length) return [];

    const allDocs = [];
    const seenDocIds = new Set();
    const appendDocs = (list) => {
      for (const d of list) {
        const k = d.id != null ? String(d.id) : String(d.url || d.reader_url || d.title || '');
        if (!k || seenDocIds.has(k)) continue;
        seenDocIds.add(k);
        allDocs.push(d);
      }
    };
    appendDocs(first.docs);

    if (maxPages > 1 && first.pageCount > 1) {
      const second = await fetchPage(workingType, 2, 3500).catch(() => ({ docs: [] }));
      if (second && Array.isArray(second.docs) && second.docs.length) {
        appendDocs(second.docs);
      }
    }

    return allDocs.map((d) => {
      const readerUrl = absUrl('https://www.scribd.com', d.reader_url || d.url || d.doc_url || ('/document/' + d.id));
      const rawDl = d.downloadUrl || d.download_url || '';
      const dlPath = rawDl ? absUrl('https://www.scribd.com', rawDl) : '';
      const isUnlocked = Boolean(d.isUnlocked || d.is_unlocked || d.free_download);
      const docIdStr = String(d.id || extractScribdDocId(readerUrl) || '');
      return normBook({
        id: 'scribd_' + (docIdStr || Math.random().toString(36).slice(2, 9)),
        title: d.title || '',
        author: (d.author && d.author.name) || '',
        cover: d.retina_image_url || d.image_url || '',
        source: 'Scribd',
        sourceId: 'scribd',
        lang: isArabicText((d.title || '') + ' ' + (d.description || '')) ? 'ar' : 'en',
        pages: d.pageCount ? String(d.pageCount) : '',
        format: 'pdf',
        url: readerUrl,
        dlUrl: isUnlocked ? dlPath : '',
        referer: readerUrl,
        summary: d.description || '',
        needsResolve: true,
        resolverType: 'scribd',
        extra: {
          scribdId: d.id || docIdStr,
          downloadUrl: dlPath,
          isUnlocked,
          isPremiumDownloadable: Boolean(d.isPremiumDownloadable),
        },
      });
    }).filter(isGenuineBookItem);
  }

  function extractScribdDocId(input) {
    const s = String(input || '').trim();
    const m = s.match(/(?:scribd\.com\/(?:document|doc|book|read|presentation|embeds)\/|scribd:\/\/|^)(\d{6,12})/i);
    return m ? m[1] : '';
  }

  async function resolveScribd(book) {
    const ex = book.extra || {};
    const docId = extractScribdDocId(ex.scribdId || book.url || '');
    const links = [];
    if (ex.isUnlocked && ex.downloadUrl) {
      links.push({
        label: 'تحميل مستند مفتوح من Scribd (PDF)',
        format: 'pdf',
        source: 'Scribd',
        url: ex.downloadUrl,
        referer: book.url,
        scribdId: docId,
      });
    }
    if (docId && book.url) {
      links.push({
        label: 'Scribd — قراءة فورية في مداد + حفظ في المكتبة',
        format: 'pdf',
        kind: 'scribd_reader',
        source: 'Scribd',
        scribdId: docId,
        requiresAccount: !ex.isUnlocked,
        url: book.url,
      });
    }
    if (typeof KTB !== 'undefined' && KTB.isAndroid && KTB.isAndroid() && book.url) {
      links.push({
        label: 'تحميل كامل النسخة من Scribd في الخلفية',
        format: 'pdf',
        kind: 'webview_dl',
        source: 'Scribd',
        scribdId: docId,
        requiresAccount: !ex.isUnlocked,
        url: book.url,
        dlScript: WEB_ENGINES && WEB_ENGINES.scribd ? WEB_ENGINES.scribd.dlScript : '',
      });
    }
    if (book.url && !docId) {
      links.push({
        label: 'قراءة عبر Scribd وحفظ في المكتبة',
        format: 'pdf',
        kind: 'external',
        source: 'Scribd',
        requiresAccount: !ex.isUnlocked,
        url: book.url,
      });
    }
    return { links, summary: book.summary, cover: book.cover, pages: book.pages };
  }

  // ------------------------------------------------------------------ 5. LibGen Multi-Mirror (No CF — Parallel Race)
  async function searchLibgen(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    function parseLibgenHtml(host, html) {
      const doc = parseDoc(html);
      const out = [];
      doc.querySelectorAll('table tr').forEach((tr) => {
        const adsA = tr.querySelector('a[href*="ads.php?md5="], a[href*="get.php?md5="]');
        if (!adsA) return;
        const tds = tr.querySelectorAll('td');
        if (tds.length < 7) return;
        const md5M = adsA.getAttribute('href').match(/md5=([0-9a-f]{32})/i);
        if (!md5M) return;
        const md5 = md5M[1].toLowerCase();
        const titleA = tds[0].querySelector('a[href*="edition.php"], a[title], a');
        const lBadge = tr.textContent.match(/\b[lc]\s+(\d{4,9})\b/);
        const cover = lBadge
          ? host + '/covers/' + (Math.floor(Number(lBadge[1]) / 1000) * 1000) + '/' + md5 + '.jpg'
          : '';
        const rawTitle = (titleA ? titleA.textContent : tds[0].textContent).replace(/\b[0-9X]{10,13}(?:;\s*)?/g, '').trim();
        const seriesA = tds[0].querySelector('a[href*="series.php"]');
        const fullTitle = (seriesA && !rawTitle.toLowerCase().includes(seriesA.textContent.trim().toLowerCase().slice(0, 10)))
          ? (seriesA.textContent.trim() + ' — ' + rawTitle)
          : rawTitle;
        const author = tds[1] ? tds[1].textContent.trim() : (tds[2] ? tds[2].textContent.trim() : '');
        const year = tds[3] ? tds[3].textContent.trim() : '';
        const lang = tds[4] ? tds[4].textContent.trim() : '';
        const pages = tds[5] ? tds[5].textContent.trim() : '';
        const size = tds[6] ? tds[6].textContent.trim() : '';
        const ext = (tds[7] ? tds[7].textContent.trim().toLowerCase() : 'pdf') || 'pdf';
        if (!['pdf', 'epub', 'mobi', 'djvu', 'azw3', 'cbz'].includes(ext)) return;

        const comicItem = ext === 'cbz' || o.topic === 'comics';
        const directHref = adsA.getAttribute('href') || '';
        const directGetUrl = /get\.php\?md5=/i.test(directHref) ? absUrl(host, directHref) : '';
        out.push(normBook({
          id: 'lg_' + md5 + '_' + ext,
          title: fullTitle,
          author,
          cover,
          source: comicItem ? 'LibGen Comics' : 'LibGen',
          sourceId: 'libgen',
          lang: lang.toLowerCase().includes('arab') || isArabicText(fullTitle) ? 'ar' : 'en',
          year,
          pages,
          size,
          format: ext,
          url: host + '/ads.php?md5=' + md5,
          dlUrl: directGetUrl,
          cat: comicItem ? 'comics_manga' : '',
          isComic: comicItem,
          needsResolve: true,
          resolverType: 'libgen',
          extra: { host, md5 },
        }));
      });
      const filtered = out.filter(isGenuineBookItem);
      if (o.topic !== 'comics') {
        const rank = { pdf: 0, epub: 1, azw3: 2, mobi: 3, djvu: 4, cbz: 8 };
        filtered.sort((a, b) => (rank[String(a.format || '').toLowerCase()] ?? 5) - (rank[String(b.format || '').toLowerCase()] ?? 5));
      }
      return filtered.slice(0, 22);
    }

    const topicQ = o.topic === 'comics' ? '&topics%5B%5D=c' : '';
    const res = await firstNonEmpty(
      MIRRORS.libgen.slice(0, 3).map(host =>
        withTimeout(KTB.http(host + '/index.php?req=' + encodeURIComponent(q) + topicQ + '&res=25', { timeoutMs: 3500, signal: o.signal, tag: o.tag || '' }), 6000, { code: 0 })
          .then(r => (r.code === 200 && r.body && (r.body.includes('ads.php?md5=') || r.body.includes('get.php?md5='))) ? parseLibgenHtml(host, r.body) : [])
      )
    );
    return Array.isArray(res) ? res.filter(isGenuineBookItem) : [];
  }

  async function searchLibgenComics(q, opts) {
    return searchLibgen(q, Object.assign({}, opts || {}, { topic: 'comics' }));
  }

  async function resolveMd5DirectHttp(md5, titleHint, formatHint, preferredHost, sizeHint, coverHint) {
    const cleanMd5 = String(md5 || '').trim().toLowerCase();
    if (!/^[0-9a-f]{32}$/.test(cleanMd5)) return { links: [] };
    const fmt = String(formatHint || 'pdf').toLowerCase() || 'pdf';
    const sz = sizeHint || '';
    const lgHosts = Array.from(new Set(['https://libgen.bz', 'https://libgen.la', preferredHost, ...MIRRORS.libgen].filter(Boolean))).slice(0, 3);
    const libgenTasks = lgHosts.map((host) =>
      withTimeout(KTB.http(host + '/ads.php?md5=' + cleanMd5, { timeoutMs: 3200, priority: 'urgent', tag: 'modal' }), 3500, { code: 0 }).then((r) => {
        if (!r || r.code !== 200 || !r.body) return null;
        const m = r.body.match(/href=["']([^"']*get\.php\?md5=[^"']+)["']/i);
        if (!m) return null;
        const imgM = r.body.match(/src=["']([^"']*\/covers\/[^"']+)["']/i);
        return {
          host,
          cover: imgM ? absUrl(host, imgM[1]) : (coverHint || ''),
          link: {
            label: (titleHint ? (cleanSearchTitle(titleHint) + ' — ') : 'تحميل مباشر — ') + fmt.toUpperCase() + (sz ? ' • ' + sz : ''),
            format: fmt,
            size: sz,
            source: 'Library Genesis',
            url: absUrl(host, m[1].replace(/&amp;/g, '&')),
            referer: host + '/ads.php?md5=' + cleanMd5,
          },
        };
      })
    );
    const settled = await Promise.allSettled(libgenTasks);
    const links = [];
    const seen = new Set();
    let bestCov = coverHint || '';
    settled.forEach((s) => {
      if (s.status !== 'fulfilled' || !s.value || !s.value.link || !s.value.link.url) return;
      if (!bestCov && s.value.cover) bestCov = s.value.cover;
      if (!seen.has(s.value.link.url)) {
        seen.add(s.value.link.url);
        links.push(s.value.link);
      }
    });
    return { cover: bestCov, links };
  }

  async function resolveLibgen(book) {
    const md5 = book && book.extra && book.extra.md5;
    if (!md5) return { links: [] };
    return resolveMd5DirectHttp(md5, book.title, book.format, book.extra && book.extra.host, book.size, book.cover);
  }

  const openBrowseCache = new Map();
  const OPEN_BROWSE_TTL = 7 * 24 * 60 * 60 * 1000;
  async function cachedOpenFetch(cacheKey, fetcher) {
    const hit = openBrowseCache.get(cacheKey);
    if (hit && (Date.now() - hit.at) < OPEN_BROWSE_TTL && Array.isArray(hit.items) && hit.items.length) {
      return hit.items.slice();
    }
    const items = await Promise.resolve(fetcher()).catch(() => []);
    if (Array.isArray(items) && items.length) {
      if (openBrowseCache.size >= 30) openBrowseCache.delete(openBrowseCache.keys().next().value);
      openBrowseCache.set(cacheKey, { at: Date.now(), items: items.slice() });
    }
    return Array.isArray(items) ? items : [];
  }

  // ------------------------------------------------------------------ 6. Open Library (Search, Subjects, Trending)
  async function searchOpenLibrary(q, opts) {
    const o = opts || {};
    const clean = String(q || '').trim();
    if (!clean) {
      if (o.browseTop) return cachedOpenFetch('ol_top', () => subjectOpenLibrary('classic_literature'));
      return [];
    }
    if (isAdultQuery(clean)) return [];
    const u = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(clean)
      + '&limit=20&fields=key,title,author_name,cover_i,first_publish_year,ia,ebook_access,ratings_average,number_of_pages_median,language';
    const r = await KTB.http(u);
    if (r.code !== 200) return [];
    let docs = [];
    try { docs = JSON.parse(r.body).docs || []; } catch (_) { return []; }
    const mapped = docs.map((d) => {
      const ia = Array.isArray(d.ia) && d.ia.length ? d.ia[0] : '';
      return normBook({
        id: 'ol_' + String(d.key || '').replace(/\W+/g, '_'),
        title: d.title,
        author: Array.isArray(d.author_name) ? d.author_name.slice(0, 2).join(', ') : '',
        cover: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg' : '',
        source: ia ? 'Open Library + IA' : 'Open Library',
        sourceId: 'openlibrary',
        lang: (Array.isArray(d.language) && d.language.includes('ara')) || isArabicText(d.title) ? 'ar' : 'en',
        year: d.first_publish_year || '',
        rating: d.ratings_average ? Number(d.ratings_average).toFixed(1) : '',
        pages: d.number_of_pages_median || '',
        format: ia ? 'pdf' : 'epub',
        url: 'https://openlibrary.org' + d.key,
        needsResolve: true,
        resolverType: 'openlibrary',
        extra: { olKey: d.key, iaId: ia, ebookAccess: d.ebook_access || '' },
      });
    }).filter(isGenuineBookItem);
    mapped.sort((a, b) => {
      const aHas = (a.extra && a.extra.iaId) ? (a.extra.ebookAccess === 'public' ? 2 : 1) : 0;
      const bHas = (b.extra && b.extra.iaId) ? (b.extra.ebookAccess === 'public' ? 2 : 1) : 0;
      return bHas - aHas;
    });
    return mapped.slice(0, 18);
  }

  async function subjectOpenLibrary(subject, offset) {
    const off = Math.max(0, parseInt(offset, 10) || 0);
    const r = await KTB.http('https://openlibrary.org/subjects/' + encodeURIComponent(subject) + '.json?limit=16' + (off > 0 ? ('&offset=' + off) : ''));
    if (r.code !== 200) return [];
    let works = [];
    try { works = JSON.parse(r.body).works || []; } catch (_) { return []; }
    return works.map((w) => normBook({
      id: 'ol_' + String(w.key || '').replace(/\W+/g, '_'),
      title: w.title,
      author: Array.isArray(w.authors) ? w.authors.map(a => a.name).slice(0, 2).join(', ') : '',
      cover: w.cover_id ? 'https://covers.openlibrary.org/b/id/' + w.cover_id + '-L.jpg' : '',
      source: w.ia ? 'Open Library + IA' : 'Open Library',
      sourceId: 'openlibrary',
      lang: isArabicText(w.title) ? 'ar' : 'en',
      year: w.first_publish_year || '',
      format: 'epub',
      url: 'https://openlibrary.org' + w.key,
      needsResolve: true,
      resolverType: 'openlibrary',
      extra: { olKey: w.key, iaId: w.ia || '' },
    })).filter(isGenuineBookItem);
  }

  async function resolveOpenLibrary(book) {
    const links = [];
    let summary = book.summary;
    const key = book.extra && book.extra.olKey;
    if (key) {
      const r = await KTB.http('https://openlibrary.org' + key + '.json');
      if (r.code === 200) {
        try {
          const j = JSON.parse(r.body);
          summary = typeof j.description === 'string' ? j.description : (j.description && j.description.value) || summary;
        } catch (_) { }
      }
    }
    if (book.extra && book.extra.iaId) {
      links.push(...await resolveArchive(book.extra.iaId));
    }
    return { links, summary };
  }

  // ------------------------------------------------------------------ 7. Project Gutenberg + Standard Ebooks + arXiv
  async function searchGutenberg(q) {
    if (isAdultQuery(q)) return [];
    const url = q
      ? 'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(q)
      : 'https://www.gutenberg.org/browse/scores/top';
    const r = await KTB.http(url);
    if (r.code !== 200) return [];
    const doc = parseDoc(r.body);
    const out = [];
    doc.querySelectorAll('li.booklink').forEach((li) => {
      const a = li.querySelector('a.link[href*="/ebooks/"]');
      if (!a) return;
      const m = a.getAttribute('href').match(/\/ebooks\/(\d+)/);
      if (!m) return;
      const gid = m[1];
      const title = li.querySelector('.title') ? li.querySelector('.title').textContent.trim() : '';
      const sub = li.querySelector('.subtitle') ? li.querySelector('.subtitle').textContent.trim() : '';
      const img = li.querySelector('img');
      if (!title) return;
      out.push(normBook({
        id: 'pg_' + gid,
        title,
        author: sub,
        cover: img ? 'https://www.gutenberg.org/cache/epub/' + gid + '/pg' + gid + '.cover.medium.jpg' : '',
        source: 'Gutenberg',
        sourceId: 'gutenberg',
        lang: 'en',
        format: 'epub',
        url: 'https://www.gutenberg.org/ebooks/' + gid,
        dlUrl: 'https://www.gutenberg.org/ebooks/' + gid + '.epub3.images',
        needsResolve: false,
      }));
    });
    return out.filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveYandexDiskDirect(publicUrl) {
    const api = 'https://cloud-api.yandex.net/v1/disk/public/resources/download?public_key=' + encodeURIComponent(publicUrl);
    const r = await KTB.http(api).catch(() => ({ code: 0, body: '' }));
    if (r.code !== 200 || !r.body) return '';
    try {
      const d = JSON.parse(r.body);
      return (d && d.href) ? String(d.href) : '';
    } catch (_) {
      return '';
    }
  }

  function parseOaiBitstreamBooks(jsonStr, hostBase, srcName, srcId) {
    try {
      const list = JSON.parse(jsonStr);
      if (!Array.isArray(list)) return [];
      const out = [];
      for (const item of list) {
        const meta = Array.isArray(item.metadata) ? item.metadata : [];
        const getMeta = (k) => {
          const hit = meta.find(m => m && m.key === k && m.value);
          return hit ? String(hit.value) : '';
        };
        const title = getMeta('dc.title') || item.name || '';
        if (!title) continue;
        const author = getMeta('dc.contributor.author') || getMeta('dc.creator') || '';
        const langRaw = (getMeta('dc.language.iso') || getMeta('dc.language') || 'en').toLowerCase();
        const summary = getMeta('dc.description.abstract') || getMeta('dc.description') || '';
        const handle = item.handle ? (hostBase + '/handle/' + item.handle) : '';
        const bitstreams = Array.isArray(item.bitstreams) ? item.bitstreams : [];
        const fileBs = bitstreams.find(bs => bs && /\.(pdf|epub)$/i.test(bs.name || ''))
          || bitstreams.find(bs => bs && /pdf|epub/i.test(bs.mimeType || ''));
        const dlUrl = fileBs && fileBs.retrieveLink ? (hostBase + fileBs.retrieveLink) : '';
        if (!dlUrl) continue;
        const fmt = /\.epub$/i.test((fileBs && fileBs.name) || '') || /epub/i.test((fileBs && fileBs.mimeType) || '') ? 'epub' : 'pdf';
        out.push(normBook({
          id: srcId + '_' + (item.uuid || item.id || Math.random().toString(36).slice(2, 8)),
          title,
          author,
          source: srcName,
          sourceId: srcId,
          lang: langRaw.startsWith('ar') || isArabicText(title) ? 'ar' : 'en',
          format: fmt,
          size: fileBs && fileBs.sizeBytes ? (fileBs.sizeBytes > 1048576 ? (fileBs.sizeBytes / 1048576).toFixed(1) + ' MB' : Math.round(fileBs.sizeBytes / 1024) + ' KB') : '',
          url: handle || dlUrl,
          dlUrl,
          summary,
        }));
      }
      return out.slice(0, 12);
    } catch (_) {
      return [];
    }
  }

  async function searchDoab(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const rawQuery = 'mediatype:texts AND (collection:doab OR "DOAB" OR "Directory of Open Access Books")'
        + (clean ? ' AND (' + buildArchiveBookExpr(clean) + ')' : '')
        + ' AND -access-restricted-item:true';
      const [iaList, oaxList] = await Promise.all([
        withTimeout(searchArchive(clean || 'science history', { rawQuery, label: 'DOAB مفتوح المصدر', rows: 12 }), 5500, []),
        clean ? withTimeout(searchOpenAlexBooks(clean), 5000, []) : Promise.resolve([]),
      ]);
      const combined = [
        ...(Array.isArray(iaList) ? iaList.map(b => Object.assign({}, b, { source: 'DOAB مفتوح المصدر', sourceId: 'doab' })) : []),
        ...(Array.isArray(oaxList) ? oaxList.slice(0, 6).map(b => Object.assign({}, b, { source: b.source || 'DOAB / OpenAlex', sourceId: 'doab' })) : []),
      ];
      return combined.slice(0, 16);
    };
    if (!clean) return cachedOpenFetch('doab_top', doFetch);
    return doFetch();
  }

  async function searchOapen(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const rawQuery = 'mediatype:texts AND (collection:oapen OR "OAPEN")'
        + (clean ? ' AND (' + buildArchiveBookExpr(clean) + ')' : '')
        + ' AND -access-restricted-item:true';
      const iaList = await withTimeout(searchArchive(clean || 'humanities philosophy', { rawQuery, label: 'OAPEN الأكاديمية', rows: 10 }), 5500, []);
      return (Array.isArray(iaList) ? iaList : []).map(b => Object.assign({}, b, { source: 'OAPEN الأكاديمية', sourceId: 'oapen' })).slice(0, 12);
    };
    if (!clean) return cachedOpenFetch('oapen_top', doFetch);
    return doFetch();
  }

  async function searchGutendex(q, opts) {
    const o = opts || {};
    const rawQ = String(q || '').trim();
    if (rawQ && isAdultQuery(rawQ)) return [];
    const clean = cleanSearchTitle(rawQ);
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const u = clean
        ? ('https://gutendex.com/books/?search=' + encodeURIComponent(clean))
        : 'https://gutendex.com/books/?sort=popular';
      const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' }, timeoutMs: 9000, priority: 'high' }), 9500, { code: 0, body: '' });
      if (r.code !== 200 || !r.body) return [];
      try {
        const data = JSON.parse(r.body);
        const list = Array.isArray(data && data.results) ? data.results : [];
        const pref = (typeof window !== 'undefined' && window.__midadPrefFormat === 'epub') ? 'epub' : 'pdf';
        const out = [];
        for (const b of list.slice(0, 18)) {
          const fmts = b.formats || {};
          const epubUrl = fmts['application/epub+zip'] || '';
          const pdfUrl = fmts['application/pdf'] || '';
          const mobiUrl = fmts['application/x-mobipocket-ebook'] || '';
          const dlUrl = pref === 'epub' ? (epubUrl || pdfUrl || mobiUrl) : (pdfUrl || epubUrl || mobiUrl);
          if (!dlUrl) continue;
          const fmtPicked = (dlUrl === epubUrl) ? 'epub' : (dlUrl === pdfUrl ? 'pdf' : 'mobi');
          const auth = Array.isArray(b.authors) && b.authors[0] ? b.authors[0].name : '';
          const langs = Array.isArray(b.languages) ? b.languages : [];
          const fmtMap = {};
          if (epubUrl) fmtMap.epub = epubUrl;
          if (pdfUrl) fmtMap.pdf = pdfUrl;
          if (mobiUrl) fmtMap.mobi = mobiUrl;
          out.push(normBook({
            id: 'gdx_' + b.id,
            title: b.title || '',
            author: auth,
            cover: fmts['image/jpeg'] || '',
            source: 'Project Gutenberg',
            sourceId: 'gutendex',
            lang: langs.includes('ar') || isArabicText(b.title) ? 'ar' : 'en',
            format: fmtPicked,
            url: 'https://www.gutenberg.org/ebooks/' + b.id,
            dlUrl,
            needsResolve: false,
            extra: { formats: fmtMap, downloads: b.download_count || 0 },
          }));
        }
        return out.filter(isGenuineBookItem);
      } catch (_) {
        return [];
      }
    };
    if (!clean) return cachedOpenFetch('gdx_top', doFetch);
    return doFetch();
  }

  async function searchStandardEbooks(q, opts) {
    const o = opts || {};
    const clean = String(q || '').trim();
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const u = 'https://standardebooks.org/ebooks' + (clean ? '?query=' + encodeURIComponent(clean) : '');
      const r = await withTimeout(KTB.http(u), 5800, { code: 0, body: '' });
      if (r.code !== 200 || !r.body) return [];
      const doc = parseDoc(r.body);
      const out = [];
      doc.querySelectorAll('ol.ebooks-list li[typeof="schema:Book"], li[about^="/ebooks/"]').forEach((li) => {
        const about = li.getAttribute('about') || '';
        const a = li.querySelector('a[href^="/ebooks/"]');
        const path = about || (a && a.getAttribute('href')) || '';
        if (!path) return;
        const parts = path.split('/').filter(Boolean);
        const slug = parts.slice(1).join('_');
        const img = li.querySelector('img');
        const titleEl = li.querySelector('[property="schema:name"], p a, .title');
        const authorEl = li.querySelector('[typeof="schema:Person"], .author');
        const epubDl = 'https://standardebooks.org' + path + '/downloads/' + slug + '.epub?source=download';
        const azw3Dl = 'https://standardebooks.org' + path + '/downloads/' + slug + '.azw3?source=download';
        out.push(normBook({
          id: 'se_' + slug,
          title: titleEl ? titleEl.textContent : slug.replace(/-/g, ' '),
          author: authorEl ? authorEl.textContent : (parts[1] || '').replace(/-/g, ' '),
          cover: img ? absUrl('https://standardebooks.org', img.getAttribute('src')) : '',
          source: 'Standard Ebooks',
          sourceId: 'standard',
          lang: 'en',
          format: 'epub',
          url: 'https://standardebooks.org' + path,
          dlUrl: epubDl,
          needsResolve: false,
          extra: { formats: { epub: epubDl, azw3: azw3Dl } },
        }));
      });
      return out.slice(0, 16);
    };
    if (!clean) return cachedOpenFetch('se_top', doFetch);
    return doFetch();
  }

  async function searchFeedbooksPd(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const rawQuery = 'mediatype:texts AND (feedbooks OR creator:Feedbooks)'
        + (clean ? ' AND (' + buildArchiveBookExpr(clean) + ')' : '')
        + ' AND -access-restricted-item:true';
      const list = await withTimeout(searchArchive(clean || 'classic', {
        rawQuery,
        label: 'Feedbooks Public Domain',
        rows: 16,
      }), 5800, []);
      return (Array.isArray(list) ? list : []).map(b => Object.assign({}, b, {
        source: 'Feedbooks Public Domain',
        sourceId: 'feedbooks',
        format: b.format || 'epub',
      }));
    };
    if (!clean) return cachedOpenFetch('feedbooks_top', doFetch);
    return doFetch();
  }

  async function searchArabicPublicDomain(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (!clean && !o.browseTop) return [];
    const doFetch = async () => {
      const rawQuery = 'mediatype:texts AND language:(Arabic OR ara) AND (collection:(arabic_heritage OR opensource_arabic OR PrincetonACO) OR subject:("الأدب العربي" OR "التراث العربي" OR "الشعر العربي"))'
        + (clean ? ' AND (' + buildArchiveBookExpr(clean) + ')' : '')
        + ' AND -access-restricted-item:true';
      const list = await withTimeout(searchArchive(clean || 'arabic', {
        rawQuery,
        label: 'التراث والملكية العامة',
        rows: 16,
      }), 5800, []);
      return (Array.isArray(list) ? list : []).map(b => Object.assign({}, b, {
        source: 'التراث والملكية العامة',
        sourceId: 'arabic_pd',
        lang: 'ar',
      }));
    };
    if (!clean) return cachedOpenFetch('ar_pd_top', doFetch);
    return doFetch();
  }

  async function searchArxiv(q) {
    const u = 'https://export.arxiv.org/api/query?search_query=all:' + encodeURIComponent(q || 'artificial intelligence') + '&start=0&max_results=14';
    const r = await KTB.http(u);
    if (r.code !== 200) return [];
    const xml = new DOMParser().parseFromString(r.body, 'text/xml');
    const out = [];
    xml.querySelectorAll('entry').forEach((entry) => {
      const idText = (entry.querySelector('id') && entry.querySelector('id').textContent) || '';
      const arxId = idText.split('/abs/')[1] || '';
      if (!arxId) return;
      const authors = Array.from(entry.querySelectorAll('author name')).map(n => n.textContent.trim()).slice(0, 3).join(', ');
      const year = ((entry.querySelector('published') && entry.querySelector('published').textContent) || '').slice(0, 4);
      out.push(normBook({
        id: 'arx_' + arxId.replace(/\W+/g, '_'),
        title: entry.querySelector('title') ? entry.querySelector('title').textContent : arxId,
        author: authors,
        source: 'arXiv أبحاث',
        sourceId: 'arxiv',
        lang: 'en',
        year,
        format: 'pdf',
        url: idText,
        dlUrl: 'https://arxiv.org/pdf/' + arxId + '.pdf',
        summary: entry.querySelector('summary') ? entry.querySelector('summary').textContent : '',
      }));
    });
    return out;
  }

  // 7b) Open Textbook Library (UMN) - Peer-reviewed Free Textbooks (PDF / EPUB / Online)
  async function searchOpenTextbooks(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const u = 'https://open.umn.edu/opentextbooks/textbooks.json?q=' + encodeURIComponent(clean);
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const data = JSON.parse(r.body);
      const list = Array.isArray(data && data.data) ? data.data : [];
      const out = [];
      for (const b of list.slice(0, 14)) {
        const title = String(b && b.title || '').trim();
        if (!title) continue;
        const fmts = Array.isArray(b.formats) ? b.formats : [];
        const pdfFmt = fmts.find(f => f && /pdf/i.test(f.type || '') && f.url);
        const epubFmt = fmts.find(f => f && /epub/i.test(f.type || '') && f.url);
        const onlineFmt = fmts.find(f => f && /online/i.test(f.type || '') && f.url);
        const picked = pdfFmt || epubFmt || onlineFmt;
        if (!picked) continue;
        const rawDl = picked.url || '';
        const isDirectFile = /\.(pdf|epub)(\?|$)/i.test(rawDl);
        const authors = Array.isArray(b.contributors)
          ? b.contributors.map(c => [c.first_name, c.middle_name, c.last_name].filter(Boolean).join(' ').trim()).filter(Boolean).slice(0, 3).join(', ')
          : '';
        const isbn = String(b.isbn13 || b.isbn10 || '').replace(/[^0-9Xx]/g, '');
        out.push(normBook({
          id: 'otl_' + b.id,
          title,
          author: authors || 'Open Textbook Library',
          cover: isbn ? ('https://covers.openlibrary.org/b/isbn/' + isbn + '-L.jpg?default=false') : '',
          source: 'Open Textbooks',
          sourceId: 'opentextbooks',
          lang: String(b.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en',
          year: String(b.copyright_year || ''),
          format: epubFmt && !pdfFmt ? 'epub' : 'pdf',
          url: b.url || rawDl,
          dlUrl: isDirectFile ? rawDl : '',
          summary: stripTags(b.description || ''),
          needsResolve: !isDirectFile,
          resolverType: 'opentextbooks',
          extra: { formats: fmts, isbn },
        }));
      }
      return out.filter(isGenuineBookItem);
    } catch (_) {
      return [];
    }
  }

  async function resolveOpenTextbooks(book) {
    const links = [];
    const fmts = (book && book.extra && Array.isArray(book.extra.formats)) ? book.extra.formats : [];
    for (const f of fmts) {
      if (!f || !f.url) continue;
      const t = String(f.type || '').trim();
      if (/hardcopy/i.test(t)) continue;
      const u = String(f.url);
      if (/\.(pdf|epub)(\?|$)/i.test(u)) {
        links.push({
          label: 'تحميل مباشر (' + t.toUpperCase() + ') — Open Textbooks',
          format: /epub/i.test(t) ? 'epub' : 'pdf',
          source: 'Open Textbooks',
          url: u,
          referer: book.url || u,
        });
      } else if (/pdf|epub/i.test(t)) {
        try {
          const r = await withTimeout(KTB.http(u), 4200, { code: 0, body: '' });
          if (r.code === 200 && r.body) {
            const doc = parseDoc(r.body);
            let added = 0;
            doc.querySelectorAll('a[href*=".pdf"], a[href*=".epub"]').forEach((a) => {
              if (added >= 2) return;
              const href = absUrl(u, a.getAttribute('href') || '');
              if (!href) return;
              added++;
              links.push({
                label: 'تحميل ' + (href.toLowerCase().includes('.epub') ? 'EPUB' : 'PDF') + ' — Open Textbooks',
                format: href.toLowerCase().includes('.epub') ? 'epub' : 'pdf',
                source: 'Open Textbooks',
                url: href,
                referer: u,
              });
            });
          }
        } catch (_) { }
        if (!links.length) {
          links.push({
            label: 'صفحة تحميل الكتاب (' + t + ') — Open Textbooks',
            format: /epub/i.test(t) ? 'epub' : 'pdf',
            kind: 'web_reader',
            source: 'Open Textbooks',
            url: u,
          });
        }
      } else if (/online/i.test(t)) {
        links.push({
          label: 'قراءة أونلاين داخل مداد — Open Textbooks',
          format: 'html',
          kind: 'web_reader',
          source: 'Open Textbooks',
          url: u,
        });
      }
    }
    return { links };
  }

  // 7c) Zenodo Open Repository (CERN) - Direct PDF/EPUB Books & Manuals
  async function searchZenodo(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const u = 'https://zenodo.org/api/records?q=' + encodeURIComponent(clean) + '&type=publication&subtype=book&size=12';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body || String(r.body).trim().startsWith('<')) return [];
    try {
      const data = JSON.parse(r.body);
      const hits = (data && data.hits && Array.isArray(data.hits.hits)) ? data.hits.hits : [];
      const out = [];
      for (const h of hits) {
        const meta = h.metadata || {};
        const title = stripTags(meta.title || '').trim();
        if (!title) continue;
        const files = Array.isArray(h.files) ? h.files : [];
        const pdfFile = files.find(f => f && f.key && /\.pdf$/i.test(f.key) && f.links && f.links.self);
        const epubFile = files.find(f => f && f.key && /\.epub$/i.test(f.key) && f.links && f.links.self);
        const fPick = pdfFile || epubFile;
        if (!fPick) continue;
        const authors = Array.isArray(meta.creators)
          ? meta.creators.map(c => c && c.name).filter(Boolean).slice(0, 3).join(', ')
          : '';
        const sizeMb = fPick.size ? ((fPick.size / (1024 * 1024)).toFixed(1) + ' MB') : '';
        out.push(normBook({
          id: 'zen_' + h.id,
          title,
          author: authors || 'Zenodo Open Books',
          source: 'Zenodo Books',
          sourceId: 'zenodo',
          lang: isArabicText(title) ? 'ar' : 'en',
          year: String(meta.publication_date || '').slice(0, 4),
          format: pdfFile ? 'pdf' : 'epub',
          size: sizeMb,
          url: (h.links && (h.links.self_html || h.links.html)) || ('https://zenodo.org/records/' + h.id),
          dlUrl: fPick.links.self,
          summary: stripTags(meta.description || '').slice(0, 420),
        }));
      }
      return out.filter(isGenuineBookItem);
    } catch (_) {
      return [];
    }
  }

  // 7d) OpenAlex Open-Access Books (Arabic & Global Direct OA PDF Index)
  async function searchOpenAlexBooks(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const isAr = isArabicText(clean);
    const filter = isAr ? 'is_oa:true' : 'is_oa:true,type:book';
    const u = 'https://api.openalex.org/works?search=' + encodeURIComponent(clean) + '&filter=' + filter + '&per-page=14';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const data = JSON.parse(r.body);
      const list = Array.isArray(data && data.results) ? data.results : [];
      const out = [];
      for (const w of list) {
        const loc = w && w.best_oa_location;
        const pdfUrl = (loc && loc.pdf_url) || '';
        const landUrl = (loc && loc.landing_page_url) || w.doi || w.id || '';
        if (!pdfUrl && !landUrl) continue;
        if (!pdfUrl && isAr) continue; // For Arabic OpenAlex broad works, keep only items with direct PDF URLs
        const title = stripTags(w.title || '').trim();
        if (!title) continue;
        const authors = Array.isArray(w.authorships)
          ? w.authorships.map(a => a && a.author && a.author.display_name).filter(Boolean).slice(0, 3).join(', ')
          : '';
        const srcName = (loc && loc.source && loc.source.display_name) ? ('OpenAlex • ' + loc.source.display_name) : 'OpenAlex OA';
        const oaId = String(w.id || '').split('/').pop() || Math.random().toString(36).slice(2, 8);
        out.push(normBook({
          id: 'oax_' + oaId,
          title,
          author: authors || 'OpenAlex Open Access',
          source: srcName.slice(0, 34),
          sourceId: 'openalex',
          lang: (w.language === 'ar' || isArabicText(title)) ? 'ar' : 'en',
          year: String(w.publication_year || ''),
          format: pdfUrl ? 'pdf' : 'web',
          url: landUrl || pdfUrl,
          dlUrl: pdfUrl,
          needsResolve: !pdfUrl,
          resolverType: pdfUrl ? '' : 'oa_landing',
          summary: (w.type ? ('النوع: ' + w.type + ' • ') : '') + 'نشر علمي/معرفي مفتوح الوصول عبر OpenAlex.',
        }));
      }
      return out.slice(0, 12);
    } catch (_) {
      return [];
    }
  }

  // 7e) Europe PMC / NCBI Bookshelf (Free Medical & Clinical Textbooks + OA PDFs)
  async function searchEuropePmcBooks(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const booksQ = clean + ' AND OPEN_ACCESS:Y AND BOOK_ID:*';
    const pdfQ = clean + ' AND OPEN_ACCESS:Y AND HAS_PDF:Y';
    const [rBooks, rPdf] = await Promise.all([
      withTimeout(KTB.http('https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=' + encodeURIComponent(booksQ) + '&format=json&resultType=lite&pageSize=8', { headers: { Accept: 'application/json' } }), 8000, { code: 0, body: '' }),
      withTimeout(KTB.http('https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=' + encodeURIComponent(pdfQ) + '&format=json&resultType=lite&pageSize=6', { headers: { Accept: 'application/json' } }), 8000, { code: 0, body: '' }),
    ]);
    const rawList = [];
    [rBooks, rPdf].forEach((resp) => {
      if (resp && resp.code === 200 && resp.body) {
        try {
          const data = JSON.parse(resp.body);
          const list = (data && data.resultList && Array.isArray(data.resultList.result)) ? data.resultList.result : [];
          rawList.push(...list);
        } catch (_) { }
      }
    });
    const out = [];
    const seen = new Set();
    for (const item of rawList) {
      const title = stripTags(item && item.title || '').trim();
      if (!title || seen.has(title.toLowerCase())) continue;
      seen.add(title.toLowerCase());
      const pmcid = item.pmcid || (/^PMC\d+/i.test(String(item.id || '')) ? String(item.id) : '');
      const bookId = item.bookid || (item.bookOrReportDetails && item.bookOrReportDetails.bookId) || '';
      const dlUrl = (item.hasPDF === 'Y' && pmcid)
        ? ('https://europepmc.org/backend/ptpmcrender.fcgi?accid=' + encodeURIComponent(pmcid) + '&blobtype=pdf')
        : '';
      const pageUrl = bookId
        ? ('https://www.ncbi.nlm.nih.gov/books/' + encodeURIComponent(bookId))
        : (pmcid ? ('https://europepmc.org/article/PMC/' + encodeURIComponent(pmcid)) : dlUrl);
      if (!pageUrl) continue;
      const pubName = (item.bookOrReportDetails && item.bookOrReportDetails.comprisingTitle) || '';
      out.push(normBook({
        id: 'epmc_' + (item.id || bookId || Math.random().toString(36).slice(2, 8)),
        title,
        author: String(item.authorString || '').split(',').slice(0, 3).join(', ').trim() || 'NCBI / Europe PMC',
        source: 'NCBI Medical Books',
        sourceId: 'europepmc',
        lang: 'en',
        year: String(item.pubYear || ''),
        format: dlUrl ? 'pdf' : 'web',
        url: pageUrl,
        dlUrl,
        needsResolve: !dlUrl,
        resolverType: dlUrl ? '' : 'oa_landing',
        summary: (pubName ? (pubName + ' • ') : '') + 'مرجع طبي مفتوح الوصول من مكتبة NCBI / Europe PMC.',
      }));
    }
    return out.slice(0, 12);
  }

  async function resolveOaLanding(book) {
    const links = [];
    const u = book && book.url;
    if (!u) return { links };
    try {
      const r = await withTimeout(KTB.http(u), 4200, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const doc = parseDoc(r.body);
        const seen = new Set();
        doc.querySelectorAll('a[href*=".pdf"], a[href*="/files/"][href*="download"]').forEach((a) => {
          if (links.length >= 2) return;
          const href = absUrl(u, a.getAttribute('href') || '');
          if (!href || seen.has(href)) return;
          seen.add(href);
          links.push({
            label: 'تحميل PDF مباشر — ' + (book.source || 'Open Access'),
            format: 'pdf',
            source: book.source || 'Open Access',
            url: href,
            referer: u,
          });
        });
      }
    } catch (_) { }
    links.push({
      label: 'قراءة المرجع داخل مداد — ' + (book.source || 'Open Access'),
      format: 'web',
      kind: 'web_reader',
      source: book.source || 'Open Access',
      url: u,
    });
    return { links };
  }

  // 7f) OpenStax Peer-Reviewed Free Textbooks (129+ Direct High-Res PDFs)
  let openStaxCache = null;
  async function searchOpenStax(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (clean && isArabicText(clean)) return [];
    if (!clean && !o.browseTop) return [];
    if (!openStaxCache || (Date.now() - openStaxCache.at) > 15 * 60 * 1000 || !Array.isArray(openStaxCache.items)) {
      const u = 'https://openstax.org/apps/cms/api/v2/pages/?type=books.Book&fields=title,slug,high_resolution_pdf_url,cover_url,book_subjects&limit=150';
      const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5500, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        try {
          const data = JSON.parse(r.body);
          if (Array.isArray(data && data.items)) {
            openStaxCache = { at: Date.now(), items: data.items };
          }
        } catch (_) { }
      }
    }
    const items = (openStaxCache && Array.isArray(openStaxCache.items)) ? openStaxCache.items : [];
    if (!items.length) return [];
    if (!clean && o.browseTop) {
      return items
        .filter(it => it && it.title && it.high_resolution_pdf_url)
        .slice(0, 18)
        .map((it) => {
          const subjs = Array.isArray(it.book_subjects) ? it.book_subjects.map(s => s && s.subject_name).filter(Boolean).join(' ') : '';
          const htmlUrl = (it.meta && it.meta.html_url) || ('https://openstax.org/details/books/' + encodeURIComponent((it.meta && it.meta.slug) || ''));
          return normBook({
            id: 'ostx_' + it.id,
            title: String(it.title).trim(),
            author: 'OpenStax (Rice University)',
            cover: it.cover_url || '',
            source: 'OpenStax Textbooks',
            sourceId: 'openstax',
            lang: 'en',
            format: 'pdf',
            url: htmlUrl,
            dlUrl: String(it.high_resolution_pdf_url).trim(),
            summary: (subjs ? (subjs + ' • ') : '') + 'كتاب جامعي رسمي مجاني بصيغة PDF عالية الدقة من OpenStax.',
          });
        });
    }
    const qToks = clean.toLowerCase().split(/\s+/).filter(w => w.length >= 2);
    if (!qToks.length) return [];
    const scored = [];
    for (const it of items) {
      const title = String(it && it.title || '').trim();
      const pdfUrl = String(it && it.high_resolution_pdf_url || '').trim();
      if (!title || !pdfUrl) continue;
      const slug = String((it.meta && it.meta.slug) || '').replace(/-/g, ' ');
      const subjs = Array.isArray(it.book_subjects) ? it.book_subjects.map(s => s && s.subject_name).filter(Boolean).join(' ') : '';
      const hay = (title + ' ' + slug + ' ' + subjs).toLowerCase();
      let hits = 0;
      for (const tok of qToks) { if (hay.includes(tok)) hits++; }
      if (!hits) continue;
      const htmlUrl = (it.meta && it.meta.html_url) || ('https://openstax.org/details/books/' + encodeURIComponent((it.meta && it.meta.slug) || ''));
      scored.push({
        score: hits * 10 + (title.toLowerCase().includes(clean.toLowerCase()) ? 25 : 0),
        book: normBook({
          id: 'ostx_' + it.id,
          title,
          author: 'OpenStax (Rice University)',
          cover: it.cover_url || '',
          source: 'OpenStax Textbooks',
          sourceId: 'openstax',
          lang: 'en',
          format: 'pdf',
          url: htmlUrl,
          dlUrl: pdfUrl,
          summary: (subjs ? (subjs + ' • ') : '') + 'كتاب جامعي رسمي مجاني بصيغة PDF عالية الدقة من OpenStax.',
        }),
      });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 12).map(x => x.book);
  }

  // 7g) Wikibooks (Arabic & English Open Textbooks -> Direct REST PDF)
  async function searchWikibooks(q, opts) {
    const o = opts || {};
    const clean = cleanSearchTitle(q || '');
    if (!clean && !o.browseTop) return [];
    const isAr = clean ? isArabicText(clean) : (o.lang !== 'en');
    const lg = isAr ? 'ar' : 'en';
    const effQ = clean || (lg === 'ar' ? 'برمجة OR علوم OR تاريخ OR طب' : 'programming OR mathematics OR science');
    if (!clean) {
      return cachedOpenFetch('wb_top_' + lg, () => searchWikibooks(effQ, { lang: lg }));
    }
    const u = 'https://' + lg + '.wikibooks.org/w/api.php?action=query&list=search&srsearch='
      + encodeURIComponent(effQ) + '&srnamespace=0&srlimit=10&format=json&origin=*';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json', 'Api-User-Agent': 'MidadReader/1.3' } }), 5800, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const hits = (JSON.parse(r.body).query && JSON.parse(r.body).query.search) || [];
      const seen = new Set();
      const out = [];
      for (const h of hits) {
        const rootTitle = String(h && h.title || '').split('/')[0].trim();
        if (!rootTitle || seen.has(rootTitle)) continue;
        seen.add(rootTitle);
        const enc = encodeURIComponent(rootTitle.replace(/ /g, '_'));
        out.push(normBook({
          id: 'wb_' + lg + '_' + enc.slice(0, 24),
          title: rootTitle,
          author: isAr ? 'ويكي الكتب العربية' : 'Wikibooks Open Library',
          source: isAr ? 'ويكي الكتب' : 'Wikibooks',
          sourceId: 'wikibooks',
          lang: lg,
          format: 'pdf',
          url: 'https://' + lg + '.wikibooks.org/wiki/' + enc,
          dlUrl: 'https://' + lg + '.wikibooks.org/api/rest_v1/page/pdf/' + enc,
          summary: stripTags((h && h.snippet) || '') || 'كتاب مفتوح المصدر قابل للتحميل المباشر بصيغة PDF من ويكي الكتب.',
        }));
      }
      return out.slice(0, 8);
    } catch (_) {
      return [];
    }
  }

  // 7g2) ERIC Full-Text Open Education PDF Library (files.eric.ed.gov/fulltext/ED*.pdf)
  async function searchEricBooks(q) {
    const clean = cleanSearchTitle(q);
    if (!clean || isArabicText(clean)) return [];
    const queryExpr = '(e_fulltextauth:1 AND id:ED*) AND (' + clean + ')';
    const u = 'https://api.ies.ed.gov/eric/?search=' + encodeURIComponent(queryExpr)
      + '&rows=10&format=json&fields=id,title,author,description,publicationdateyear';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5800, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const docs = (JSON.parse(r.body).response && JSON.parse(r.body).response.docs) || [];
      return docs.filter(d => d && /^ED\d+$/i.test(String(d.id || '')) && d.title).slice(0, 8).map((d) => normBook({
        id: 'eric_' + d.id,
        title: stripTags(d.title),
        author: Array.isArray(d.author) && d.author.length ? d.author.slice(0, 2).join(', ') : 'ERIC Digital Library',
        source: 'ERIC Library',
        sourceId: 'eric',
        lang: 'en',
        year: d.publicationdateyear ? String(d.publicationdateyear) : '',
        format: 'pdf',
        url: 'https://eric.ed.gov/?id=' + encodeURIComponent(d.id),
        dlUrl: 'https://files.eric.ed.gov/fulltext/' + d.id + '.pdf',
        summary: stripTags(d.description || '') || 'وثيقة وبحث مفتوح المصدر متاح للتحميل المباشر بصيغة PDF عبر مكتبة ERIC.',
      }));
    } catch (_) {
      return [];
    }
  }

  // 7g3) HAL Open Science Archive (Open-access PDFs across humanities & sciences)
  async function searchHalOpenBooks(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const u = 'https://api.archives-ouvertes.fr/search/?q=' + encodeURIComponent(clean)
      + '&fq=submitType_s:file&fl=docid,title_s,authFullName_s,fileMain_s,uri_s,publicationDateY_i&rows=10&wt=json';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5800, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const docs = (JSON.parse(r.body).response && JSON.parse(r.body).response.docs) || [];
      const out = [];
      for (const d of docs) {
        const title = Array.isArray(d && d.title_s) ? d.title_s[0] : (d && d.title_s);
        const dl = (d && d.fileMain_s) || ((d && d.uri_s) ? (d.uri_s + '/document') : '');
        if (!title || !dl) continue;
        out.push(normBook({
          id: 'hal_' + (d.docid || out.length),
          title: stripTags(title),
          author: Array.isArray(d.authFullName_s) && d.authFullName_s.length ? d.authFullName_s.slice(0, 2).join(', ') : 'HAL Open Archive',
          source: 'HAL Open Archive',
          sourceId: 'hal',
          lang: isArabicText(title) ? 'ar' : 'en',
          year: d.publicationDateY_i ? String(d.publicationDateY_i) : '',
          format: 'pdf',
          url: d.uri_s || dl,
          dlUrl: dl,
          summary: 'منشور أكاديمي ومستند مفتوح الوصول للتحميل المباشر PDF عبر HAL.',
        }));
      }
      return out.slice(0, 8);
    } catch (_) {
      return [];
    }
  }

  // 7g4) DOAJ Open Access Full-Text Repository (Direct Peer-Reviewed PDFs)
  async function searchDoajArticles(q) {
    const clean = cleanSearchTitle(q);
    if (!clean) return [];
    const u = 'https://doaj.org/api/search/articles/' + encodeURIComponent(clean) + '?pageSize=10';
    const r = await withTimeout(KTB.http(u, { headers: { Accept: 'application/json' } }), 5800, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const rows = JSON.parse(r.body).results || [];
      const out = [];
      for (const row of rows) {
        const b = row && row.bibjson;
        if (!b || !b.title) continue;
        const links = Array.isArray(b.link) ? b.link : [];
        const pdfLink = links.find(l => l && l.url && /pdf/i.test(String(l.content_type || '') + ' ' + l.url))
          || links.find(l => l && l.url && l.type === 'fulltext' && /\.pdf(?:\?|#|$)/i.test(l.url));
        if (!pdfLink || !pdfLink.url) continue;
        const authors = Array.isArray(b.author) ? b.author.map(a => a && a.name).filter(Boolean).slice(0, 2).join(', ') : '';
        out.push(normBook({
          id: 'doaj_' + (row.id || out.length),
          title: stripTags(b.title),
          author: authors || 'DOAJ Open Access',
          source: 'DOAJ Open Access',
          sourceId: 'doaj',
          lang: isArabicText(b.title) ? 'ar' : 'en',
          year: b.year ? String(b.year) : '',
          format: 'pdf',
          url: pdfLink.url,
          dlUrl: pdfLink.url,
          summary: stripTags(b.abstract || '') || 'محتوى علمي مفتوح المصدر قابل للتحميل المباشر PDF عبر DOAJ.',
        }));
      }
      return out.slice(0, 8);
    } catch (_) {
      return [];
    }
  }

  // 7h) Live Autocomplete + Typo Spell-Check (Google Suggest + Wikipedia srinfo=suggestion)
  async function fetchSearchSuggestions(q) {
    const raw = String(q || '').trim();
    if (raw.length < 2) return { correction: '', suggestions: [] };
    const isAr = isArabicText(raw);
    const lg = isAr ? 'ar' : 'en';
    const sugUrl = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=' + lg + '&q=' + encodeURIComponent(raw);
    const spellUrl = 'https://' + lg + '.wikipedia.org/w/api.php?action=query&list=search&srsearch='
      + encodeURIComponent(raw) + '&srinfo=suggestion&srlimit=3&format=json';

    const [rSug, rSpell] = await Promise.all([
      withTimeout(KTB.http(sugUrl), 1800, { code: 0, body: '' }),
      withTimeout(KTB.http(spellUrl), 1800, { code: 0, body: '' }),
    ]);

    const suggestions = [];
    const seen = new Set();
    if (rSug && rSug.code === 200 && rSug.body) {
      try {
        const parsed = JSON.parse(rSug.body);
        const list = Array.isArray(parsed && parsed[1]) ? parsed[1] : [];
        for (const item of list) {
          const cleaned = String(item || '')
            .replace(/\s+(?:pdf|تحميل|كاملة|واتباد|اون\s*لاين|مجانا|free\s+download|audiobook)\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
          const low = cleaned.toLowerCase();
          if (cleaned && cleaned.length >= 2 && low !== raw.toLowerCase() && !seen.has(low)) {
            seen.add(low);
            suggestions.push(cleaned);
          }
          if (suggestions.length >= 6) break;
        }
      } catch (_) { }
    }

    let correction = '';
    if (rSpell && rSpell.code === 200 && rSpell.body) {
      try {
        const sd = JSON.parse(rSpell.body);
        const sug = sd && sd.query && sd.query.searchinfo && sd.query.searchinfo.suggestion;
        if (sug && String(sug).trim().toLowerCase() !== raw.toLowerCase()) {
          correction = String(sug).trim();
        }
      } catch (_) { }
    }
    return { correction, suggestions };
  }

  // ------------------------------------------------------------------ 8. Apple Books Charts (Live Recommendations)
  async function getAppleCharts(country) {
    const cc = country || 'eg';
    const r = await KTB.http('https://rss.marketingtools.apple.com/api/v2/' + cc + '/books/top-free/20/books.json');
    if (r.code !== 200) return [];
    try {
      const list = JSON.parse(r.body).feed.results || [];
      return list.map((b) => normBook({
        id: 'ap_' + b.id,
        title: b.name,
        author: b.artistName,
        cover: String(b.artworkUrl100 || '').replace('100x100', '512x512'),
        source: cc === 'eg' ? 'الأفضل بمصر' : 'Apple Top',
        sourceId: 'apple',
        lang: isArabicText(b.name) ? 'ar' : 'en',
        year: String(b.releaseDate || '').slice(0, 4),
        format: 'epub',
        url: b.url,
        extra: { catalogOnly: true },
      }));
    } catch (_) {
      return [];
    }
  }

  // ------------------------------------------------------------------ 9. WebView Cloudflare-Bypass Sources (Android APK)
  const WEB_ENGINES = {
    hindawi: {
      name: 'مؤسسة هنداوي',
      searchUrl: (q) => 'https://www.hindawi.org/search/keyword/' + encodeURIComponent(q) + '/',
      extractJs: `(function(){
        var items=[]; document.querySelectorAll('article, .bookCover, li.book').forEach(function(el){
          var a=el.querySelector('a[href*="/books/"]'); if(!a) return;
          var img=el.querySelector('img'); var title=(el.querySelector('h2,h3,.title')||a).innerText.trim()||(img?img.alt:'');
          var auth=el.querySelector('.author, a[href*="/contributors/"]');
          if(title) items.push({title:title, author:auth?auth.innerText.trim():'', cover:img?img.src:'', url:a.href});
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: '(' + (function () {
        if (window.__ktbHindawiUrl !== location.href) {
          window.__ktbHindawiUrl = location.href;
          window.__ktbHindawiDone = 0;
          window.__ktbHindawiNoMatch = 0;
        }
        if (window.__ktbHindawiIv) { try { clearInterval(window.__ktbHindawiIv); } catch (_) {} }
        var normAr = function (s) {
          return String(s || '')
            .toLowerCase()
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ').trim();
        };
        var tries = 0;
        var tryPickSearch = function () {
          if (!/hindawi\.org\/search/i.test(location.href) || window.__ktbHindawiPicked) return false;
          var list = Array.from(document.querySelectorAll('a[href*="/books/"]')).filter(function (a) {
            try {
              var p = new URL(a.href, location.href).pathname || '';
              return /\/books\/[^/?#]+/i.test(p) && !/\/books\/(?:all|latest|popular|subjects)\/?$/i.test(p);
            } catch (_) { return false; }
          });
          if (!list.length) {
            if (document.readyState === 'complete') window.__ktbHindawiNoMatch = 1;
            return false;
          }
          var qNorm = normAr(window.__ktbTargetTitle || '');
          var qToks = qNorm.split(' ').filter(function (w) { return w.length >= 2 && !/^(?:كتاب|روايه|في|من|عن|علي|الي|مع)$/.test(w); });
          var chosen = qToks.length ? null : list[0];
          if (qToks.length) {
            var best = -1;
            for (var i = 0; i < list.length; i++) {
              var a = list[i];
              var card = a.closest('li, article, .bookCover, div') || a;
              var nt = normAr(card.innerText || a.innerText || '');
              var hits = 0;
              qToks.forEach(function (t) { if (nt.indexOf(t) >= 0) hits++; });
              if (hits < Math.max(1, Math.ceil(qToks.length * 0.6))) continue;
              var sc = hits * 15 + (nt.indexOf(qNorm) >= 0 ? 50 : 0);
              if (sc > best) { best = sc; chosen = a; }
            }
          }
          if (!chosen) {
            if (document.readyState === 'complete') window.__ktbHindawiNoMatch = 1;
            return false;
          }
          window.__ktbHindawiPicked = 1;
          try { chosen.removeAttribute('target'); } catch (_) {}
          chosen.click();
          return true;
        };
        var tryClickHindawi = function () {
          if (/hindawi\.org\/search/i.test(location.href) || window.__ktbHindawiDone) return false;
          var pref = (window.__ktbPrefFmt || 'pdf').toLowerCase();
          var pickFirst = function (sel) {
            var arr = Array.prototype.slice.call(document.querySelectorAll(sel));
            for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].href) return arr[i]; }
            return null;
          };
          var target = pref === 'epub'
            ? (pickFirst('a[href$=".epub"], a[href*="downloads.hindawi.org"][href*=".epub"]') || pickFirst('a[href$=".pdf"], a[href*="/pdf/"], a[href*="downloads.hindawi.org"], a.downloadBtn'))
            : (pickFirst('a[href$=".pdf"], a[href*="/pdf/"], a[href*="downloads.hindawi.org"][href*=".pdf"]') || pickFirst('a[href$=".epub"], a[href*="downloads.hindawi.org"], a.downloadBtn'));
          if (target) {
            window.__ktbHindawiDone = 1;
            try { target.removeAttribute('target'); } catch (_) {}
            target.click();
            return true;
          }
          return false;
        };
        if (tryPickSearch() || tryClickHindawi()) return;
        window.__ktbHindawiIv = setInterval(function () {
          tries++;
          if (tryPickSearch() || tryClickHindawi() || tries > 60) {
            if (tries > 60 && /hindawi\.org\/search/i.test(location.href)) window.__ktbHindawiNoMatch = 1;
            clearInterval(window.__ktbHindawiIv);
          }
        }, 180);
      }).toString() + ')()',
    },
    noorbook: {
      name: 'مكتبة نور',
      searchUrl: (q) => 'https://www.noor-book.com/?search_for=' + encodeURIComponent(extractArabicSearchQuery(q) || q),
      extractJs: `(function(){
        var items=[], seen={};
        var pushA=function(a, card){
          if(!a||!a.href||seen[a.href]) return;
          var du=''; try{ du=decodeURIComponent(a.href||''); }catch(_){ du=a.href||''; }
          if(!du || /book_download|\\/(book\\/review|كتب-|tag|author|subscriptions|premium|upgrade|pubup|user\\/)/i.test(du)) return;
          if(!(/\\/(?:كتاب-|book\\/|(?:en\\/)?ebook-)/i.test(du))) return;
          var tEl=card?card.querySelector('h3,h2,.book-title,.title'):null;
          var img=card?card.querySelector('img'):null;
          var title=((tEl?tEl.innerText:'')||(a.innerText||'')||a.getAttribute('title')||(img?img.alt:'')||'').trim();
          if(!title || title.length<2 || /غير متاح|رابط الكتاب بالمكتبة|تحميل المباشر/i.test(title)) return;
          seen[a.href]=1;
          var auth=card?card.querySelector('a[href*="/كتب-"], a[href*="/%D9%83%D8%AA%D8%A8-"], .author'):null;
          var cov=img ? (img.getAttribute('data-src')||img.getAttribute('data-original')||img.getAttribute('src')||'') : '';
          if(cov && cov.charAt(0)==='/') cov='https://www.noor-book.com'+cov;
          items.push({title:title, author:auth?auth.innerText.trim():'', cover:cov, url:a.href});
        };
        document.querySelectorAll('.book-restult, .book-rest, .product-item, .the_book, .book_box, article').forEach(function(card){
          var anchors=Array.from(card.querySelectorAll('a[href]'));
          var picked=null, rawTitle='';
          for(var i=0;i<anchors.length;i++){
            var a=anchors[i], du=''; try{ du=decodeURIComponent(a.href||''); }catch(_){ du=a.href||''; }
            if(!du || /book_download|\\/(book\\/review|كتب-|tag|author|pubup|subscriptions)/i.test(du)) continue;
            if(!(/\\/(كتاب-|book\\/|(?:en\\/)?ebook-)/i.test(du))) continue;
            var txt=(a.innerText||'').trim();
            if(/غير متاح|رابط الكتاب بالمكتبة/i.test(txt)) continue;
            if(!picked) picked=a;
            if(txt && txt.length>1){ picked=a; rawTitle=txt; break; }
            if(!rawTitle && a.getAttribute('title')) rawTitle=a.getAttribute('title').trim();
          }
          if(picked) pushA(picked, card);
        });
        if(items.length===0){
          document.querySelectorAll('a[href]').forEach(function(a){
            pushA(a, a.closest('div,li,article')||null);
          });
        }
        return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: '(' + (function () {
        var isAuthOpen = function () {
          return !!(
            document.querySelector('#sign_up.in, #sign_up.show, #sign_up[style*="block"], .modal.in .login_panel, .modal.show .login_panel') ||
            /\/(?:user\/(?:login|signup)|login|register)(?:[\/?#]|$)/i.test(location.pathname || '')
          );
        };
        if (isAuthOpen()) { window.__ktbNoorClickedUrl = ''; return; }
        if (window.__ktbDoneUrl === location.href && window.__ktbNoorIvRunning) return;
        if (window.__ktbNoorIv) { try { clearInterval(window.__ktbNoorIv); } catch (_) {} }
        if (window.__ktbNoorObs) { try { window.__ktbNoorObs.disconnect(); } catch (_) {} window.__ktbNoorObs = null; }
        window.__ktbDoneUrl = location.href;
        window.__ktbNoorNoMatch = 0;

        var badUrl = /\/(subscriptions|premium|upgrade|vip|user|login|register|signup|share|tag|author|report|contact|book\/review\/|quote\/download_quote_img)|twitter\.com|t\.me|telegram\.me|linkedin\.com|facebook\.com|whatsapp|pinterest/i;
        var isValidDlHref = function (u) {
          return /\/book\/internal_download|\/downloading\/|\/download_file|\/pubup\/|\.(?:pdf|epub|mobi|azw3|djvu|cbz)(?:[?#]|$)|drive\.google\.com|drive\.usercontent\.google\.com|archive\.org\/download|mediafire\.com\/file/i.test(String(u || ''));
        };
        var isBad = function (el, h) {
          if (!el || !h || h === '#' || h.indexOf('javascript:') === 0) return true;
          if (el.id === 'download_btn' || /set_download_timer/i.test(el.getAttribute('onclick') || '')) return true;
          if (el.closest && el.closest('#go_sub, .donation_panel')) return true;
          if (el.disabled || (el.classList && (el.classList.contains('disabled') || el.classList.contains('donate_now_btn') || el.classList.contains('close_download') || el.classList.contains('noor-btn-b4')))) return true;
          if (badUrl.test(h) || badUrl.test(el.href || '')) return true;
          return false;
        };

        var normAr = function (s) {
          return String(s || '')
            .toLowerCase()
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/ة/g, 'ه')
            .replace(/ؤ/g, 'و')
            .replace(/ئ/g, 'ي')
            .replace(/^(?:تحميل(?:\s+وقراءة)?|قراءة(?:\s+وتحميل)?|تنزيل)\s+(?:كتاب\s+)?/i, '')
            .replace(/\s*(?:\||-|–|—|:)\s*(?:مكتبة\s*نور|noor[\s_-]*(?:book|library)).*$/i, '')
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        };
        var stopRe = /^(?:كتاب|روايه|ديوان|مجموعه|قصه|في|من|عن|علي|الي|مع|او|the|and|of|in|pdf)$/;
        var tokList = function (normStr) {
          var raw = String(normStr || '').split(' ').filter(function (w) { return w.length >= 2; });
          var filt = raw.filter(function (w) { return !stopRe.test(w); });
          return filt.length ? filt : raw;
        };
        var wholeTokMatch = function (qt, candToks) {
          var qs = qt.length >= 4 ? qt.replace(/^ال(?=[\u0600-\u06FFa-z0-9]{2,})/, '') : qt;
          for (var i = 0; i < candToks.length; i++) {
            var ct = candToks[i];
            if (ct === qt) return true;
            var cs = ct.length >= 4 ? ct.replace(/^ال(?=[\u0600-\u06FFa-z0-9]{2,})/, '') : ct;
            if (cs === qs) return true;
          }
          return false;
        };
        var qRawNorm = normAr(window.__ktbTargetTitle || '');
        var qToks = tokList(qRawNorm);
        var aToks = normAr(window.__ktbTargetAuthor || '').split(' ').filter(function (w) { return w.length >= 3; });
        var qWantsSummary = /(?:ملخص|خلاصه|مراجعه|شرح)/.test(qRawNorm);
        var matchesTarget = function (candTitleRaw, candAuthorRaw) {
          if (!qToks.length) return { ok: true, score: 1 };
          var rawStr = String(candTitleRaw || '').trim();
          var primarySeg = rawStr.split(/(?:\s+[-–—|\/:]\s+|\s+(?:تأليف|للكاتب|بقلم|لـ|ترجمة|المترجم|د\.)\s+)/i)[0] || rawStr;
          var ntFull = normAr(rawStr);
          var nt = normAr(primarySeg) || ntFull;
          if (!ntFull) return { ok: false, score: 0 };
          if (!qWantsSummary && (/^(?:ملخص|خلاصه|مراجعه|شرح)\b/.test(ntFull) || ntFull.indexOf('ملخص كتاب') >= 0)) {
            return { ok: false, score: 0 };
          }
          var stripAuthToks = function (arr) {
            if (!aToks.length) return arr;
            var res = arr.filter(function (tk) { return !wholeTokMatch(tk, aToks); });
            return res.length ? res : arr;
          };
          var cToks = stripAuthToks(tokList(nt));
          if (!cToks.length) cToks = stripAuthToks(tokList(ntFull));
          if (!cToks.length) return { ok: false, score: 0 };
          var hitCount = 0;
          for (var i = 0; i < qToks.length; i++) {
            if (wholeTokMatch(qToks[i], cToks)) hitCount++;
          }
          var exactPrefix = nt === qRawNorm || nt.indexOf(qRawNorm + ' ') === 0 || ntFull === qRawNorm || ntFull.indexOf(qRawNorm + ' ') === 0;
          if (qToks.length === 1) {
            if (hitCount !== 1 || (!exactPrefix && cToks.length > 3)) return { ok: false, score: 0 };
            if (!wholeTokMatch(qToks[0], [cToks[0]]) && nt !== qRawNorm) return { ok: false, score: 0 };
          } else if (qToks.length === 2) {
            if (hitCount !== 2 || (!exactPrefix && cToks.length > 5)) return { ok: false, score: 0 };
          } else {
            var reqHits = Math.ceil(qToks.length * 0.8);
            if (hitCount < reqHits || (!exactPrefix && (hitCount / cToks.length) < 0.45)) return { ok: false, score: 0 };
          }
          var na = normAr(candAuthorRaw || '');
          if (aToks.length && na && nt !== qRawNorm) {
            var candAuthToks = na.split(' ').filter(function (w) { return w.length >= 3; });
            if (candAuthToks.length) {
              var aHits = 0;
              for (var j = 0; j < aToks.length; j++) {
                if (wholeTokMatch(aToks[j], candAuthToks)) aHits++;
              }
              if (aHits === 0) return { ok: false, score: 0 };
            }
          }
          var sc = hitCount * 15 + (nt === qRawNorm ? 120 : (exactPrefix ? 70 : 0)) - Math.max(0, cToks.length - qToks.length) * 4;
          return { ok: true, score: sc };
        };

        var isCurrentBookPageMatching = function () {
          var u = location.href || '';
          var du = '';
          try { du = decodeURIComponent(u); } catch (_) { du = u; }
          if (du.indexOf('search_for=') >= 0 || location.pathname === '/' || location.pathname === '') return false;
          if (!/\/(?:كتاب-|book\/|(?:en\/)?ebook-)/i.test(du) || /\/book\/review\//i.test(du)) return false;
          if (!qToks.length) return true;
          var h1 = document.querySelector('h1, .book_title, .book-title');
          var pageTitle = (h1 ? h1.innerText : '') || document.title || '';
          var res = matchesTarget(pageTitle, '');
          if (res.ok) return true;
          if (document.readyState === 'complete' && pageTitle.trim().length > 2) {
            window.__ktbNoorNoMatch = 1;
          }
          return false;
        };

        var tryPickSearch = function () {
          if (location.href.indexOf('search_for=') < 0 || window.__ktbNoorSearchPickedUrl === location.href) return false;
          var cands = [], seenU = {};
          document.querySelectorAll('.book-restult, .book-rest, .product-item, .the_book, .book_box, article').forEach(function (card) {
            var anchors = card.querySelectorAll('a[href]');
            for (var i = 0; i < anchors.length; i++) {
              var a = anchors[i];
              if (!a.href || seenU[a.href]) continue;
              var du = '';
              try { du = decodeURIComponent(a.href || ''); } catch (_) { du = a.href || ''; }
              if (!du || /book_download|\/(book\/review|كتب-|tag|author|pubup|subscriptions|premium|upgrade)/i.test(du)) continue;
              if (!(/\/(كتاب-|book\/|(?:en\/)?ebook-)/i.test(du))) continue;
              var hEl = card.querySelector('h3,h2,.book-title,.title');
              var img = card.querySelector('img');
              var rawTitle = ((hEl ? hEl.innerText : '') || (a.innerText || '') || a.getAttribute('title') || (img ? img.alt : '') || '').trim();
              var cardTxt = card.innerText || '';
              if (!rawTitle || /غير متاح|رابط الكتاب بالمكتبة/i.test(rawTitle + ' ' + cardTxt)) continue;
              var authEl = card.querySelector('a[href*="/كتب-"], a[href*="/%D9%83%D8%AA%D8%A8-"], .author');
              seenU[a.href] = 1;
              cands.push({ a: a, title: rawTitle, author: authEl ? (authEl.innerText || '') : '' });
              break;
            }
          });
          if (!cands.length) {
            if (document.readyState === 'complete') window.__ktbNoorNoMatch = 1;
            return false;
          }
          var chosen = null;
          var bestScore = -999;
          for (var k = 0; k < cands.length; k++) {
            var mr = matchesTarget(cands[k].title, cands[k].author);
            if (mr.ok && mr.score > bestScore) {
              bestScore = mr.score;
              chosen = cands[k].a;
            }
          }
          if (!chosen) {
            if (document.readyState === 'complete') window.__ktbNoorNoMatch = 1;
            return false;
          }
          window.__ktbNoorSearchPickedUrl = location.href;
          try { chosen.removeAttribute('target'); } catch (_) {}
          chosen.click();
          return true;
        };

        var isVisibleEl = function (el) {
          if (!el) return false;
          var st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) return false;
          var r = el.getBoundingClientRect();
          return r.width > 16 && r.height > 16;
        };

        var isLoggedInPage = function () {
          return !document.querySelector('a[href*="/user/signup"], a[href*="/user/login"]') &&
            !!document.querySelector('img[src*="/publice/profile_images/"], a[href*="/user/logout"], a[href*="/my_lib"], .user_profile, .dropdown-user');
        };

        var tryClick = function () {
          if (isAuthOpen() || !isCurrentBookPageMatching()) return false;
          var now = Date.now();
          var list = [];
          var sel = 'a[href*="/book/internal_download"], a[href*="/downloading/"], a[href*="/download_file"], a[href*="/pubup/"], a[href$=".pdf"], a[href$=".epub"], button[onclick*="go_gownload"], a[onclick*="go_gownload"]';
          if (!document.getElementById('go_sub')) {
            sel += ', .download-body a[href], #downloadModal a[href], #download_div a[href], button[onclick*="internal_download"]';
          }
          document.querySelectorAll(sel).forEach(function (a) { list.push(a); });
          for (var i = 0; i < list.length; i++) {
            var dl = list[i];
            if (!dl || dl.disabled || (dl.classList && (dl.classList.contains('disabled') || dl.classList.contains('noor-btn-b4')))) continue;
            var dh = (dl.getAttribute('href') || '').trim();
            if (dl.tagName === 'A' && !dl.getAttribute('onclick')) {
              if (isBad(dl, dh) || !isValidDlHref(dl.href || dh)) continue;
            }
            var absDh = (dl.href && dl.href !== '#' && dl.href.indexOf('#') !== dl.href.length - 1) ? dl.href : (dl.getAttribute('onclick') || dh);
            if (!absDh) continue;
            if (window.__ktbNoorClickedHref === absDh && (now - (window.__ktbNoorClickAt || 0)) < 7500) continue;
            window.__ktbNoorClickedHref = absDh;
            window.__ktbNoorClickAt = now;
            if (dl.tagName === 'A' && /^https?:\/\//i.test(dl.href || '') && isValidDlHref(dl.href) && window.KWS && typeof window.KWS.startNoorStream === 'function') {
              try {
                window.KWS.startNoorStream(dl.href);
                return true;
              } catch (_) {}
            }
            try { dl.removeAttribute('target'); } catch (_) {}
            dl.click();
            return true;
          }
          var dlForm = document.querySelector('form[action*="internal_download"], form[action*="/downloading"], form[action*="download_file"]');
          if (dlForm && !dlForm.closest('#go_sub, .donation_panel')) {
            var fa = dlForm.getAttribute('action') || '';
            if (fa && !(window.__ktbNoorClickedHref === fa && (now - (window.__ktbNoorClickAt || 0)) < 7500)) {
              window.__ktbNoorClickedHref = fa;
              window.__ktbNoorClickAt = now;
              var sb = dlForm.querySelector('button[type="submit"], input[type="submit"], button');
              if (sb && !sb.disabled) sb.click(); else dlForm.submit();
              return true;
            }
          }
          return false;
        };

        var hasVisibleVerify = function () {
          if (/\/verification\/user_validation/i.test(location.pathname || '')) return true;
          var root = document.querySelector('.download-body') || document.querySelector('#downloadModal');
          if (!root) return false;
          var capEls = root.querySelectorAll('.cf-turnstile, .g-recaptcha, iframe[src*="turnstile"], iframe[src*="recaptcha"], iframe[src*="hcaptcha"], [id*="captcha"]');
          for (var i = 0; i < capEls.length; i++) {
            if (isVisibleEl(capEls[i])) {
              var mShown = !!document.querySelector('#downloadModal.in, #downloadModal.show, #downloadModal[style*="block"]');
              if (!mShown) { try { window.$ && window.$('#downloadModal').modal('show'); } catch (_) {} }
              return true;
            }
          }
          var txt = root.innerText || '';
          if (/التحقق الأمني|أنا لست روبوت|verification_required/i.test(txt) && (isVisibleEl(root) || /التحقق الأمني|أنا لست روبوت|verification_required/i.test(document.querySelector('.download-body')?.innerText || ''))) {
            var mShown2 = !!document.querySelector('#downloadModal.in, #downloadModal.show, #downloadModal[style*="block"]');
            if (!mShown2) { try { window.$ && window.$('#downloadModal').modal('show'); } catch (_) {} }
            return true;
          }
          return false;
        };

        var triggerTimer = function () {
          var u = location.href || '';
          if (/\/(subscriptions|premium|upgrade|vip|book\/review\/)|search_for=/i.test(u)) return;
          if (isAuthOpen() || !isCurrentBookPageMatching()) { window.__ktbNoorClickedUrl = ''; return; }
          if (hasVisibleVerify()) return;

          var canCallGoSingleFlight = function () {
            if (typeof window.go_gownload !== 'function') return false;
            if (window.is_user_ready === false) return false;
            var now = Date.now();
            var prev = window.__ktbNoorGoMeta || { href: '', ts: 0 };
            if (prev.href === u && (now - prev.ts) < 8000) return false;
            window.__ktbNoorGoMeta = { href: u, ts: now };
            if (typeof window.timerID === 'undefined') window.timerID = 0;
            if (window.timerID) { try { clearInterval(window.timerID); } catch (_) {} }
            if (typeof window.the_time !== 'undefined') window.the_time = 0;
            try { window.go_gownload(); } catch (_) {}
            return true;
          };

          // Logged-in Direct Turbo Path: skip modal & countdown immediately when tokens are ready
          if (isLoggedInPage() && typeof window.go_gownload === 'function' && window.book_hash && window.csrf_token) {
            if (canCallGoSingleFlight()) {
              tryClick();
              return;
            }
          }

          var modalOpen = !!document.querySelector('#downloadModal.in, #downloadModal.show, #downloadModal[style*="block"]');
          if (!modalOpen && !(window.__ktbNoorClickedUrl === u && (window.clicked === true || (Date.now() - (window.__ktbNoorClickedAt || 0) < 7000)))) {
            var b = document.querySelector('#download_circle a, a[onclick*="set_download_timer"], button[onclick*="set_download_timer"], a.download-btn.noor-btn-b2, a[href*="book_download"], a#download_btn, button#download_btn, #download_btn, a.download_book, a[href*="#downloadModal"], [data-target="#downloadModal"], [data-bs-target="#downloadModal"]');
            if (b && !b.disabled && !(b.classList && (b.classList.contains('disabled') || b.classList.contains('noor-btn-b4')))) {
              if (!(b.closest && b.closest('#go_sub, .donation_panel'))) {
                var bh = (b.getAttribute('href') || '').trim();
                var bhOk = !(bh && bh !== '#' && bh.indexOf('#downloadModal') < 0 && badUrl.test(bh)) &&
                           !(bh && bh !== '#' && bh.indexOf('javascript:') === 0 && !b.getAttribute('onclick'));
                if (bhOk) {
                  window.__ktbNoorClickedUrl = u;
                  window.__ktbNoorClickedAt = Date.now();
                  b.click();
                }
              }
            }
          }

          if (modalOpen && !isAuthOpen() && !hasVisibleVerify()) {
            canCallGoSingleFlight();
            tryClick();
          }
        };

        if (tryPickSearch()) return;
        tryClick();
        triggerTimer();

        if (typeof MutationObserver !== 'undefined') {
          try {
            var obsRoot = document.querySelector('#downloadModal, .download-body') || document.body || document.documentElement;
            if (obsRoot) {
              window.__ktbNoorObs = new MutationObserver(function () {
                if (isAuthOpen() || hasVisibleVerify()) return;
                if (tryClick()) {
                  if (window.__ktbNoorObs) { try { window.__ktbNoorObs.disconnect(); } catch (_) {} window.__ktbNoorObs = null; }
                }
              });
              window.__ktbNoorObs.observe(obsRoot, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'style', 'class'] });
            }
          } catch (_) {}
        }

        window.__ktbNoorIvRunning = true;
        var tries = 0;
        window.__ktbNoorIv = setInterval(function () {
          tries++;
          if (tryPickSearch()) {
            clearInterval(window.__ktbNoorIv);
            window.__ktbNoorIvRunning = false;
            if (window.__ktbNoorObs) { try { window.__ktbNoorObs.disconnect(); } catch (_) {} window.__ktbNoorObs = null; }
            return;
          }
          if (tryClick()) {
            clearInterval(window.__ktbNoorIv);
            window.__ktbNoorIvRunning = false;
            if (window.__ktbNoorObs) { try { window.__ktbNoorObs.disconnect(); } catch (_) {} window.__ktbNoorObs = null; }
            return;
          }
          triggerTimer();
          if (tries > 800) {
            clearInterval(window.__ktbNoorIv);
            window.__ktbNoorIvRunning = false;
            if (window.__ktbNoorObs) { try { window.__ktbNoorObs.disconnect(); } catch (_) {} window.__ktbNoorObs = null; }
          }
        }, 120);
      }).toString() + ')()',
    },
    kotobati: {
      name: 'كتبي',
      searchUrl: (q) => 'https://www.kotobati.com/search/result?s=' + encodeURIComponent(extractArabicSearchQuery(q) || q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('.book-teaser, article, .book-card').forEach(function(el){
          var a=el.querySelector('a[href*="/book/"]'); if(!a||seen[a.href]) return; seen[a.href]=1;
          var img=el.querySelector('img'); var title=(el.querySelector('h3,h2,.title')||a).innerText.trim();
          var auth=el.querySelector('a[href*="/author/"]');
          if(title) items.push({title:title, author:auth?auth.innerText.trim():'', cover:img?(img.getAttribute('data-src')||img.src):'', url:a.href});
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: '(' + (function () {
        if (window.__ktbKotobatiUrl !== location.href) {
          window.__ktbKotobatiUrl = location.href;
          window.__ktbKotobatiDone = 0;
          window.__ktbKotobatiFetching = 0;
        }
        if (window.__ktbKotobatiIv) { try { clearInterval(window.__ktbKotobatiIv); } catch (_) {} }
        var normAr = function (s) {
          return String(s || '')
            .toLowerCase()
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/ة/g, 'ه')
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        };
        var tryPickSearch = function () {
          if (!/kotobati\.com\/search/i.test(location.href) || window.__ktbKotobatiPicked) return false;
          var qNorm = normAr(window.__ktbTargetTitle || '');
          var qToks = qNorm.split(' ').filter(function (w) { return w.length >= 2 && !/^(?:كتاب|روايه|في|من|عن|علي|الي|مع)$/.test(w); });
          var seenU = {}, cands = [];
          document.querySelectorAll('a[href*="/book/"]').forEach(function (a) {
            if (!a.href || seenU[a.href] || /\/book\/(?:download|reading)\//i.test(a.href)) return;
            var card = a.closest('.book-teaser, article, .book-card, .views-row, li, div');
            var hEl = card ? card.querySelector('h3, h2, .title, .book-title') : null;
            var txt = ((hEl ? hEl.innerText : '') || a.innerText || a.getAttribute('title') || '').trim();
            if (!txt || txt.length < 2) return;
            seenU[a.href] = 1;
            cands.push({ a: a, nt: normAr(txt), nc: normAr(card ? card.innerText : txt) });
          });
          if (!cands.length) {
            if (document.readyState === 'complete') window.__ktbKotobatiNoMatch = 1;
            return false;
          }
          var chosen = qToks.length ? null : cands[0].a;
          if (qToks.length) {
            var best = -1;
            var minHits = qToks.length >= 2 ? Math.max(1, Math.ceil(qToks.length * 0.6)) : 1;
            for (var i = 0; i < cands.length; i++) {
              var hits = 0;
              qToks.forEach(function (t) { if (cands[i].nc.indexOf(t) >= 0) hits++; });
              if (hits < minHits) continue;
              var sc = hits * 15 + (cands[i].nt === qNorm ? 80 : (cands[i].nt.indexOf(qNorm) >= 0 ? 40 : 0));
              if (sc > best) { best = sc; chosen = cands[i].a; }
            }
          }
          if (!chosen) {
            if (document.readyState === 'complete') window.__ktbKotobatiNoMatch = 1;
            return false;
          }
          window.__ktbKotobatiPicked = 1;
          try { chosen.removeAttribute('target'); } catch (_) {}
          chosen.click();
          return true;
        };
        var tryBookDl = function () {
          if (/kotobati\.com\/search/i.test(location.href) || window.__ktbKotobatiDone) return false;
          var b = document.querySelector('a[href*="/book/download/"], a[href*="/download/"], a.download, a[href$=".pdf"], a[href*="/dl/"]');
          if (b && b.href && !/\/search/i.test(b.href)) {
            window.__ktbKotobatiDone = 1;
            try { b.removeAttribute('target'); } catch (_) {}
            b.click();
            return true;
          }
          var rEl = document.querySelector('button.read[data-read-id], [data-read-id]');
          var rId = rEl && rEl.getAttribute('data-read-id');
          if (rId && !window.__ktbKotobatiFetching) {
            window.__ktbKotobatiFetching = 1;
            fetch(location.origin + '/book/reading/' + rId + '/embed?_wrapper_format=drupal_ajax', { credentials: 'include' })
              .then(function (r) { return r.json(); })
              .then(function (arr) {
                if (!Array.isArray(arr)) return;
                for (var i = 0; i < arr.length; i++) {
                  var p = arr[i] && arr[i].settings && arr[i].settings.kotobati_viewer && arr[i].settings.kotobati_viewer.pdfPath;
                  if (p) {
                    window.__ktbKotobatiDone = 1;
                    var a = document.createElement('a');
                    a.href = (p.indexOf('http') === 0) ? p : (location.origin + p);
                    a.setAttribute('download', 'book.pdf');
                    document.body.appendChild(a);
                    a.click();
                    break;
                  }
                }
              }).catch(function () {});
            return true;
          }
          if (/kotobati\.com\/book\//i.test(location.href) && document.readyState === 'complete' && !b && !rEl) {
            window.__ktbKotobatiLocked = 1;
          }
          return false;
        };
        if (tryPickSearch() || tryBookDl()) return;
        window.__ktbKotobatiIvRunning = true;
        var tries = 0;
        window.__ktbKotobatiIv = setInterval(function () {
          tries++;
          if (tryPickSearch() || tryBookDl() || tries > 140) {
            clearInterval(window.__ktbKotobatiIv);
            window.__ktbKotobatiIvRunning = false;
          }
        }, 240);
      }).toString() + ')()',
    },
    oceanofpdf: {
      name: 'OceanofPDF',
      searchUrl: (q) => 'https://oceanofpdf.com/?s=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[]; document.querySelectorAll('article.post').forEach(function(el){
          var a=el.querySelector('h2.entry-title a, a'); if(!a) return;
          var img=el.querySelector('img');
          items.push({title:a.innerText.trim(), cover:img?(img.getAttribute('data-src')||img.src):'', url:a.href});
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var f=document.querySelector('form[action*="Fetching_Resource"], input[src*="pdf"], input[src*="epub"]'); if(f&&f.tagName==='INPUT') f.click(); else if(f&&f.submit) f.submit(); })()`,
    },
    annas: {
      name: "Anna's Archive",
      searchUrl: (q) => MIRRORS.annas[0] + '/search?q=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href^="/md5/"]').forEach(function(a){
          if(seen[a.href]) return; seen[a.href]=1;
          var box=a.closest('div'); var img=box?box.querySelector('img'):null;
          var h3=a.querySelector('h3')||a; var title=h3.innerText.trim();
          if(title) items.push({title:title, author:'', cover:img?img.src:'', url:a.href});
        }); return JSON.stringify(items.slice(0,18));
      })()`,
      dlScript: '(' + (function () {
        if (window.__ktbAnnasIv) { try { clearInterval(window.__ktbAnnasIv); } catch (_) {} }
        var step = function () {
          if (/\/search\b/i.test(location.pathname || '') && !window.__ktbAnnasPicked) {
            var md5Links = Array.from(document.querySelectorAll('a[href*="/md5/"]'));
            if (md5Links.length) {
              var qt = String(window.__ktbTargetTitle || '').toLowerCase().trim();
              var picked = md5Links.find(function (a) {
                var bx = a.closest('div') || a;
                return qt && (bx.innerText || '').toLowerCase().indexOf(qt.slice(0, 10)) >= 0;
              }) || md5Links[0];
              window.__ktbAnnasPicked = 1;
              try { picked.removeAttribute('target'); } catch (_) {}
              picked.click();
              return true;
            }
          }
          var dl = document.querySelector('a[href*="/slow_download/"], a[href*="libgen"], a[href*="/fast_download/"]');
          if (dl && dl.href) {
            try { dl.removeAttribute('target'); } catch (_) {}
            dl.click();
            return true;
          }
          return false;
        };
        if (step()) return;
        var tries = 0;
        window.__ktbAnnasIv = setInterval(function () {
          tries++;
          if (step() || tries > 90) clearInterval(window.__ktbAnnasIv);
        }, 300);
      }).toString() + ')()',
    },
    welib: {
      name: 'WeLib',
      searchUrl: (q) => MIRRORS.welib[0] + '/search?q=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="/md5/"]').forEach(function(a){
          if(seen[a.href]) return; seen[a.href]=1;
          var box=a.closest('div'); var img=box?box.querySelector('img'):null;
          var h3=a.querySelector('h3')||a; var title=h3.innerText.trim();
          if(title) items.push({title:title, author:'', cover:img?img.src:'', url:a.href});
        }); return JSON.stringify(items.slice(0,18));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*="/slow_download/"], a[href*="/fast_download/"], a[download]'); if(a) a.click(); })()`,
    },
    zlib: {
      name: 'Z-Library',
      searchUrl: (q) => MIRRORS.zlib[0] + '/s/' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="/book/"]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a.dlButton, a[href*="/dl/"]'); if(a) a.click(); })()`,
    },
    manybooks: {
      name: 'Manybooks',
      searchUrl: (q) => 'https://manybooks.net/search-book?search=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="/titles/"]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.getAttribute('title')||a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*="/books/get/"], a[download]'); if(a) a.click(); })()`,
    },
    kupdf: {
      name: 'KuPDF',
      searchUrl: (q) => 'https://kupdf.net/search/' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="/download/"]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*="/queue/"], a[download]'); if(a) a.click(); })()`,
    },
    forcoder: {
      name: 'ForCoder',
      searchUrl: (q) => 'https://forcoder.net/?s=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('h2 a[href], h3 a[href], .entry-title a[href]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*="uploadrar"], a[href*="mediafire"], a[href*=".pdf"], a[href*=".epub"]'); if(a) a.click(); })()`,
    },
    musopen: {
      name: 'Musopen',
      searchUrl: (q) => 'https://musopen.org/music/?q=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="/music/"]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*=".pdf"], a[download]'); if(a) a.click(); })()`,
    },
    liber3: {
      name: 'Liber3',
      searchUrl: (q) => 'https://liber3.eth.limo/#/search?q=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={}; document.querySelectorAll('a[href*="ipfs"], a[href*="/book/"]').forEach(function(a){
          if(seen[a.href]) return;
          var title=(a.innerText||'').trim();
          if(title && title.length>2){ seen[a.href]=1; items.push({title:title, author:'', cover:'', url:a.href}); }
        }); return JSON.stringify(items.slice(0,16));
      })()`,
      dlScript: `(function(){ var a=document.querySelector('a[href*="ipfs"], a[download]'); if(a) a.click(); })()`,
    },
    scribd: {
      name: 'Scribd',
      searchUrl: (q) => 'https://www.scribd.com/search?query=' + encodeURIComponent(q),
      extractJs: `(function(){
        var items=[], seen={};
        document.querySelectorAll('a[href*="/document/"], a[href*="/doc/"], a[href*="/book/"], a[href*="/read/"]').forEach(function(a){
          if(!a.href || seen[a.href]) return;
          var box=a.closest('li, article, [data-e2e*="card"], [class*="doc"], div');
          var hEl=box ? box.querySelector('h3, h2, [class*="title"]') : null;
          var authEl=box ? box.querySelector('[class*="author"], a[href*="/author/"]') : null;
          var img=box ? box.querySelector('img') : null;
          var title=((hEl ? hEl.innerText : '') || a.getAttribute('aria-label') || a.innerText || '').trim();
          if(title && title.length>2){
            seen[a.href]=1;
            items.push({
              title:title,
              author:authEl ? (authEl.innerText||'').trim() : '',
              cover:img ? (img.getAttribute('data-src')||img.src||'') : '',
              url:a.href
            });
          }
        });
        return JSON.stringify(items.slice(0,60));
      })()`,
      dlScript: `(function(){
        if(window.__ktbDoneUrl===location.href) return;
        window.__ktbDoneUrl=location.href;
        var step=function(){
          if(location.pathname.indexOf('/search')===0 && !window.__ktbScribdSearchPicked){
            var s=document.querySelector('a[href*="/document/"], a[href*="/doc/"], a[href*="/book/"]');
            if(s && s.href){ window.__ktbScribdSearchPicked=1; try{s.removeAttribute('target');}catch(_){} s.click(); return true; }
          }
          var m=document.querySelector('[data-e2e="modal-download-button"], [data-e2e="download-dialog-download-button"], [role="dialog"] [data-e2e*="download"], .download_modal button.download_btn, a[href*="/document_downloads/"]');
          if(m && !m.disabled && !window.__ktbScribdM){ window.__ktbScribdM=1; try{m.removeAttribute('target');}catch(_){} m.click(); return true; }
          var b=document.querySelector('[data-e2e="mobile-toolbar-download-button"], [data-e2e="download-button"], [data-e2e="document-download-button"], button[data-e2e="document-actions-download"], button[aria-label*="Download"], button[aria-label*="تنزيل"], button[aria-label*="تحميل"], button.download_btn');
          if(b && !b.disabled && !window.__ktbScribdB){ window.__ktbScribdB=1; try{b.removeAttribute('target');}catch(_){} b.click(); }
          return false;
        };
        if(step()) return;
        var tries=0, iv=setInterval(function(){
          tries++;
          if(step() || tries>28) clearInterval(iv);
        }, 400);
      })()`,
    },
    tg_bot: {
      name: 'بوت تيليجرام المباشر',
      searchUrl: (q, botHandle) => 'https://web.telegram.org/k/#@' + sanitizeTelegramHandle(botHandle || 'GedoLibrary_bot'),
      dlScript: '(' + (function () {
        if (window.__ktbTgUrl === location.href && window.__ktbTgIvRunning) return;
        if (window.__ktbTgIv) { try { clearInterval(window.__ktbTgIv); } catch (_) {} }
        window.__ktbTgUrl = location.href;
        window.__ktbTgIvRunning = true;
        window.__ktbTgSent = 0;
        window.__ktbTgBaseBubbles = 0;
        window.__ktbTgClickedBtns = window.__ktbTgClickedBtns || {};
        window.__ktbTgDocClicked = 0;

        var normAr = function (s) {
          return String(s || '').toLowerCase()
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        };

        var query = String(window.__ktbTargetTitle || '').trim();
        var prefFmt = String(window.__ktbPrefFmt || 'pdf').toLowerCase();
        var qToks = normAr(query).split(' ').filter(function (w) { return w.length >= 2; });
        var skipBtnRe = /اشترك|انضم|قناة|القناة|subscribe|join|channel|support|دعم|رجوع|السابق|back|close|إغلاق/i;

        var sendQuery = function () {
          if (window.__ktbTgSent || !query) return false;
          var inp = document.querySelector('.input-message-input[contenteditable="true"], div.input-message-input');
          if (!inp) return false;
          window.__ktbTgBaseBubbles = document.querySelectorAll('.bubble').length;
          inp.focus();
          inp.textContent = query;
          try {
            inp.dispatchEvent(new InputEvent('input', { bubbles: true, data: query, inputType: 'insertText' }));
          } catch (_) {
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
          setTimeout(function () {
            var sendBtn = document.querySelector('.btn-send, button.send, .btn-circle.btn-send');
            if (sendBtn && !sendBtn.disabled) {
              sendBtn.click();
            } else {
              inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
            }
          }, 160);
          window.__ktbTgSent = 1;
          return true;
        };

        var processReplies = function () {
          if (!window.__ktbTgSent || window.__ktbTgDocClicked) return true;
          var bubbles = Array.from(document.querySelectorAll('.bubble'));
          if (bubbles.length <= window.__ktbTgBaseBubbles) return false;
          var fresh = bubbles.slice(window.__ktbTgBaseBubbles);

          for (var i = fresh.length - 1; i >= 0; i--) {
            var b = fresh[i];
            if (b.classList.contains('is-out')) continue;
            var docBox = b.querySelector('.document, .message-document, .document-container');
            if (docBox) {
              var docBtn = docBox.querySelector('.document-ico, .document-download, button, a') || docBox;
              if (docBtn) {
                try { if (query) document.title = query; } catch (_) {}
                window.__ktbTgDocClicked = 1;
                docBtn.click();
                return true;
              }
            }
          }

          var best = null;
          var bestScore = -1;
          for (var j = fresh.length - 1; j >= 0; j--) {
            var mb = fresh[j];
            if (mb.classList.contains('is-out')) continue;
            mb.querySelectorAll('.reply-markup-button, button.reply-markup-button').forEach(function (btn, idx) {
              if (btn.tagName === 'A' && btn.href && !btn.href.startsWith('javascript:')) return;
              var txt = (btn.innerText || '').trim();
              if (!txt || skipBtnRe.test(txt)) return;
              var sig = j + '|' + idx + '|' + txt;
              if (window.__ktbTgClickedBtns[sig]) return;
              var nt = normAr(txt);
              var sc = 0;
              for (var k = 0; k < qToks.length; k++) {
                if (nt.indexOf(qToks[k]) >= 0) sc += 30;
              }
              if (nt.indexOf(prefFmt) >= 0) sc += 25;
              else if (nt.indexOf('pdf') >= 0) sc += 18;
              else if (nt.indexOf('epub') >= 0) sc += 14;
              if (/تحميل|كتاب|نسخة|download/i.test(txt)) sc += 12;
              if (/^[1-5](?:\s|$|[.)\-])/.test(txt)) sc += 8;
              if (sc > bestScore) { bestScore = sc; best = { btn: btn, sig: sig }; }
            });
            if (best) break;
          }
          if (best) {
            window.__ktbTgClickedBtns[best.sig] = 1;
            best.btn.click();
          }
          return false;
        };

        var tries = 0;
        window.__ktbTgIv = setInterval(function () {
          tries++;
          if (!window.__ktbTgSent) sendQuery();
          else if (processReplies() || tries > 220) {
            clearInterval(window.__ktbTgIv);
            window.__ktbTgIvRunning = false;
          }
        }, 420);
      }).toString() + ')()',
    },
  };

  function pickBestCandidate(items, q, seedAuthor, altEngTitle) {
    if (!Array.isArray(items) || !items.length) return null;
    const sAuth = seedAuthor || '';
    const altEng = altEngTitle || '';
    const matched = items
      .filter(c => c && isStrictSameBook(q, c.title, sAuth, c.author, altEng) && scoreSearchRelevance(q, c, sAuth, altEng) >= 55)
      .sort((a, b) => scoreSearchRelevance(q, b, sAuth, altEng) - scoreSearchRelevance(q, a, sAuth, altEng));
    return matched[0] || null;
  }

  const fastNoorSearchCache = new Map();

  async function tryFastNoorSearchHttp(title, author, altEngTitle) {
    const q = extractArabicSearchQuery(title, author) || cleanSearchTitle(title, author) || String(title || '').trim();
    if (!q || q.length < 2) return null;
    const ck = normalizeText(q);
    const hit = fastNoorSearchCache.get(ck);
    if (hit && (Date.now() - hit.at) < 1000 * 60 * 15) return hit.val;

    const searchUrl = WEB_ENGINES.noorbook.searchUrl(q);
    const r = await withTimeout(
      KTB.http(searchUrl, { timeoutMs: 2500, priority: 'high', tag: 'modal' }),
      2800,
      { code: 0, body: '' }
    );
    if (!r || r.code !== 200 || !r.body || r.body.length < 800 || /cf-turnstile|just a moment/i.test(r.body)) {
      return null;
    }
    try {
      const doc = parseDoc(r.body);
      const items = [];
      const seen = new Set();
      doc.querySelectorAll('.book-restult, .book-rest, .product-item, .the_book, .book_box, article').forEach((card) => {
        const anchors = Array.from(card.querySelectorAll('a[href]'));
        for (const a of anchors) {
          const href = absUrl(searchUrl, a.getAttribute('href') || '');
          let du = href;
          try { du = decodeURIComponent(href); } catch (_) { }
          if (!du || seen.has(href) || /book_download|\/(book\/review|كتب-|tag|author|pubup|subscriptions)/i.test(du)) continue;
          if (!/\/(?:كتاب-|book\/|(?:en\/)?ebook-)/i.test(du)) continue;
          const tEl = card.querySelector('h3,h2,.book-title,.title');
          const rawT = stripTags((tEl && tEl.textContent) || a.textContent || a.getAttribute('title') || '');
          if (!rawT || rawT.length < 2 || /غير متاح|رابط الكتاب بالمكتبة/i.test(rawT)) continue;
          seen.add(href);
          const authEl = card.querySelector('a[href*="/كتب-"], .author');
          const img = card.querySelector('img');
          const cov = img ? absUrl(searchUrl, img.getAttribute('data-src') || img.getAttribute('data-original') || img.getAttribute('src') || '') : '';
          items.push(normBook({
            title: rawT,
            author: authEl ? stripTags(authEl.textContent) : '',
            cover: cov,
            url: href,
            source: 'مكتبة نور',
            sourceId: 'noorbook',
            lang: 'ar',
            format: 'pdf',
            resolverType: 'web_noorbook',
          }));
          break;
        }
      });
      const picked = pickBestCandidate(items, title || q, author, altEngTitle || '');
      if (picked && picked.url) {
        fastNoorSearchCache.set(ck, { at: Date.now(), val: picked });
        return picked;
      }
    } catch (_) { }
    return null;
  }

  const FOREIGN_FAST_ENGINES = new Set(['annas', 'welib', 'oceanofpdf', 'manybooks', 'forcoder', 'kupdf', 'zlib', 'liber3']);

  async function tryFastForeignEngineHttp(engineId, title, author, altEngTitle, bookUrl, opts) {
    const onlyOwnDomain = !!(opts && opts.onlyOwnDomain);
    const cleanQ = cleanSearchTitle(title, author) || String(title || '').trim();
    const engSeg = String(title || '').includes('—') ? String(title).split('—').slice(1).join(' ').trim() : '';
    const rawAlt = altEngTitle || (engSeg && !isArabicText(engSeg) ? engSeg : '');
    const enQ = (rawAlt && !isArabicText(rawAlt)) ? (cleanSearchTitle(rawAlt, author) || rawAlt) : cleanQ;
    if (!enQ || enQ.length < 2) return null;

    const matchBook = (cTitle, cAuth) => isStrictSameBook(title || enQ, cTitle, author || '', cAuth || '', rawAlt) || titleMatchesCandidate(enQ, cTitle, author || '', cAuth || '');

    const fmtRank = (x) => {
      const f = String((x && x.format) || '').toLowerCase();
      return f === 'pdf' ? 0 : (f === 'epub' ? 1 : (f === 'azw3' ? 2 : (f === 'mobi' ? 3 : (f === 'cbz' ? 8 : 5))));
    };
    const sortByFmt = (arr) => arr.slice().sort((a, b) => fmtRank(a) - fmtRank(b));

    if (engineId === 'annas' || engineId === 'welib') {
      const hosts = (engineId === 'welib' ? MIRRORS.welib : MIRRORS.annas).slice(0, 2);
      const srcName = engineId === 'welib' ? 'WeLib' : "Anna's Archive";
      const searchMirrors = hosts.map((host) =>
        withTimeout(KTB.http(host + '/search?q=' + encodeURIComponent(enQ), { timeoutMs: 2200, priority: 'urgent', tag: 'modal' }), 2400, { code: 0, body: '' })
          .then((r) => {
            if (!r || r.code !== 200 || !r.body || /cf-turnstile|just a moment|checking your browser/i.test(r.body)) return [];
            const doc = parseDoc(r.body);
            const found = [];
            const seenMd5 = new Set();
            doc.querySelectorAll('a[href*="/md5/"]').forEach((a) => {
              const href = a.getAttribute('href') || '';
              const m = href.match(/\/md5\/([0-9a-f]{32})/i);
              if (!m) return;
              const md5 = m[1].toLowerCase();
              if (seenMd5.has(md5)) return;
              const box = a.closest('div, li, article') || a;
              const h3 = a.querySelector('h3') || box.querySelector('h3, h2, .title') || a;
              const cTitle = stripTags(h3.textContent || '');
              if (!cTitle || !matchBook(cTitle, '')) return;
              seenMd5.add(md5);
              const metaTxt = String(box.textContent || '').toLowerCase();
              const fmtGuess = /\bpdf\b/.test(metaTxt) ? 'pdf' : (/\bepub\b/.test(metaTxt) ? 'epub' : (/\bazw3\b/.test(metaTxt) ? 'azw3' : 'pdf'));
              found.push({ md5, title: cTitle, format: fmtGuess, url: absUrl(host, href) });
            });
            return sortByFmt(found);
          })
      );
      const [mirrorHits, lgHits, archHits] = await Promise.all([
        firstNonEmpty(searchMirrors).then(x => Array.isArray(x) ? x : []),
        withTimeout(searchLibgen(enQ, { priority: 'urgent', tag: 'modal' }), 3200, []),
        withTimeout(searchArchive(enQ, { arabicOnly: false, rows: 5, priority: 'urgent' }), 3200, []),
      ]);
      const links = [];
      const seenUrl = new Set();
      const pushDirect = (arr) => {
        (arr || []).forEach((l) => {
          if (l && l.url && !l.kind && !seenUrl.has(l.url)) {
            seenUrl.add(l.url);
            links.push(Object.assign({}, l, { source: l.source || srcName }));
          }
        });
      };
      const matchedLg = sortByFmt((lgHits || []).filter(c => c && matchBook(c.title, c.author) && String(c.format || '').toLowerCase() !== 'cbz')).slice(0, 2);
      const matchedArch = (archHits || []).filter(c => c && c.extra && c.extra.iaId && matchBook(c.title, c.author)).slice(0, 2);
      const md5Seen = new Set();
      const md5Queue = [];
      (mirrorHits || []).forEach((h) => {
        if (h && h.md5 && !md5Seen.has(h.md5)) {
          md5Seen.add(h.md5);
          md5Queue.push(resolveMd5DirectHttp(h.md5, h.title, h.format || 'pdf'));
        }
      });
      matchedLg.forEach((c) => {
        const md5 = c.extra && c.extra.md5;
        if (md5 && !md5Seen.has(md5)) {
          md5Seen.add(md5);
          md5Queue.push(resolveMd5DirectHttp(md5, c.title, c.format || 'pdf', c.extra && c.extra.host, c.size, c.cover));
        }
      });
      const resolvedAll = await Promise.allSettled([
        ...md5Queue.slice(0, 3),
        ...matchedArch.map(c => resolveArchive(c.extra.iaId, title || enQ).then(arr => ({ links: arr })).catch(() => ({ links: [] }))),
      ]);
      resolvedAll.forEach(s => { if (s.status === 'fulfilled' && s.value) pushDirect(s.value.links); });
      const ordered = sortByFmt(links);
      if (ordered.length) {
        if (onlyOwnDomain && !(mirrorHits && mirrorHits.length)) return null;
        return { ok: true, picked: mirrorHits[0] || matchedLg[0] || matchedArch[0] || { title: enQ }, links: ordered };
      }
      return null;
    }

    if (engineId === 'oceanofpdf') {
      const searchUrl = (bookUrl && /oceanofpdf\.com\//i.test(bookUrl) && !/\?s=/.test(bookUrl))
        ? ''
        : ('https://oceanofpdf.com/?s=' + encodeURIComponent(enQ));
      let postCandidates = bookUrl && /oceanofpdf\.com\//i.test(bookUrl) && !/\?s=/.test(bookUrl)
        ? [{ title: enQ, url: bookUrl }]
        : [];
      if (!postCandidates.length) {
        const [htmlR, wpR] = await Promise.all([
          withTimeout(KTB.http(searchUrl, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, { code: 0, body: '' }),
          withTimeout(KTB.http('https://oceanofpdf.com/wp-json/wp/v2/posts?search=' + encodeURIComponent(enQ) + '&per_page=6', { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, { code: 0, body: '' }),
        ]);
        if (htmlR && htmlR.code === 200 && htmlR.body && !/just a moment|cf-turnstile/i.test(htmlR.body)) {
          const doc = parseDoc(htmlR.body);
          doc.querySelectorAll('article.post h2.entry-title a[href], h2.entry-title a[href]').forEach((a) => {
            const cTitle = stripTags(a.textContent || '');
            const href = absUrl('https://oceanofpdf.com/', a.getAttribute('href') || '');
            if (cTitle && href && matchBook(cTitle, '')) postCandidates.push({ title: cTitle, url: href });
          });
        }
        if (!postCandidates.length && wpR && wpR.code === 200 && wpR.body) {
          try {
            const posts = JSON.parse(wpR.body);
            if (Array.isArray(posts)) {
              posts.forEach((p) => {
                const cTitle = stripTags((p && p.title && p.title.rendered) || '');
                if (cTitle && p.link && matchBook(cTitle, '')) postCandidates.push({ title: cTitle, url: p.link });
              });
            }
          } catch (_) { }
        }
      }
      const picked = pickBestCandidate(postCandidates, title || enQ, author || '', rawAlt) || postCandidates[0];
      if (!picked || !picked.url) return null;
      const pr = await withTimeout(KTB.http(picked.url, { headers: { Referer: 'https://oceanofpdf.com/' }, timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, { code: 0, body: '' });
      if (!pr || pr.code !== 200 || !pr.body) return null;
      const links = [];
      const directMatches = pr.body.match(/https?:\/\/[^"'\s<>]+\.(?:pdf|epub)(?:\?[^"'\s<>]*)?/gi) || [];
      for (const u of Array.from(new Set(directMatches)).slice(0, 3)) {
        if (/wp-content\/(?:themes|plugins)|\/favicon|gravatar/i.test(u)) continue;
        const fmt = /\.epub/i.test(u) ? 'epub' : 'pdf';
        links.push({ label: 'OceanofPDF — تحميل مباشر (' + fmt.toUpperCase() + ')', format: fmt, source: 'OceanofPDF', url: u, referer: picked.url });
      }
      if (!links.length) {
        const formRe = /<form[^>]*action=["']([^"']*Fetching_Resource\.php[^"']*)["'][^>]*>([\s\S]*?)<\/form>/gi;
        const forms = [];
        let fm;
        while ((fm = formRe.exec(pr.body)) !== null && forms.length < 2) {
          const actionUrl = absUrl(picked.url, fm[1]);
          const fields = [];
          const inpRe = /<input[^>]+name=["']([^"']+)["'][^>]*value=["']([^"']*)["'][^>]*>/gi;
          let im;
          while ((im = inpRe.exec(fm[2])) !== null) {
            fields.push(encodeURIComponent(im[1]) + '=' + encodeURIComponent(im[2]));
          }
          const inpReRev = /<input[^>]+value=["']([^"']*)["'][^>]*name=["']([^"']+)["'][^>]*>/gi;
          while ((im = inpReRev.exec(fm[2])) !== null) {
            if (!fields.some(f => f.startsWith(encodeURIComponent(im[2]) + '='))) {
              fields.push(encodeURIComponent(im[2]) + '=' + encodeURIComponent(im[1]));
            }
          }
          if (fields.length) forms.push({ actionUrl, payload: fields.join('&') });
        }
        const formResults = await Promise.allSettled(forms.map(f =>
          withTimeout(KTB.http(f.actionUrl, { method: 'POST', payload: f.payload, headers: { Referer: picked.url, Origin: 'https://oceanofpdf.com' }, timeoutMs: 4500 }), 4800, { code: 0, body: '' })
        ));
        formResults.forEach((s) => {
          if (s.status !== 'fulfilled' || !s.value) return;
          const r2 = s.value;
          const candidates = [];
          if (r2.finalUrl && /\.(pdf|epub)(\?|$)/i.test(r2.finalUrl)) candidates.push(r2.finalUrl);
          const bodyStr = String(r2.body || '');
          const refM = bodyStr.match(/http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"'\s>]+)/i)
            || bodyStr.match(/(?:window\.location(?:\.href)?|location\.replace)\s*(?:=|\()\s*["']([^"']+)["']/i)
            || bodyStr.match(/href=["'](https?:\/\/[^"']+\.(?:pdf|epub)[^"']*)["']/i);
          if (refM && refM[1]) candidates.push(absUrl(picked.url, refM[1].replace(/&amp;/g, '&')));
          candidates.forEach((cu) => {
            if (!cu || links.some(x => x.url === cu)) return;
            const fmt = /\.epub/i.test(cu) ? 'epub' : 'pdf';
            links.push({ label: 'OceanofPDF — تحميل مباشر (' + fmt.toUpperCase() + ')', format: fmt, source: 'OceanofPDF', url: cu, referer: picked.url });
          });
        });
      }
      if (links.length) return { ok: true, picked, links };
      return null;
    }

    if (engineId === 'forcoder') {
      const wpHosts = ['https://forcoder.net', 'https://coderprog.com'];
      const wpRes = await Promise.all(wpHosts.map(h =>
        withTimeout(KTB.http(h + '/wp-json/wp/v2/posts?search=' + encodeURIComponent(enQ) + '&per_page=5', { timeoutMs: 4000, priority: 'high', tag: 'modal' }), 4300, { code: 0, body: '' })
      ));
      const urlPool = [];
      let pickedTitle = enQ;
      let pickedUrl = wpHosts[0];
      for (const r of wpRes) {
        if (!r || r.code !== 200 || !r.body) continue;
        try {
          const posts = JSON.parse(r.body);
          if (!Array.isArray(posts)) continue;
          for (const p of posts) {
            const pTitle = stripTags((p && p.title && p.title.rendered) || '');
            if (!pTitle || !matchBook(pTitle, '')) continue;
            pickedTitle = pTitle;
            pickedUrl = p.link || pickedUrl;
            const doc = parseDoc((p.content && p.content.rendered) || '');
            doc.querySelectorAll('a[href]').forEach((a) => {
              const href = absUrl(pickedUrl, a.getAttribute('href') || '');
              if (href && !/forcoder\.net|coderprog\.com/i.test(href)) {
                urlPool.push({ url: href, label: stripTags(a.textContent) || 'ForCoder' });
              }
            });
          }
        } catch (_) { }
      }
      const resolved = urlPool.length ? await resolveCandidateUrls(urlPool, { sourcePrefix: 'ForCoder', referer: pickedUrl, format: 'pdf', title: pickedTitle }) : [];
      const directLinks = resolved.filter(l => l && l.url && !l.kind);
      if (directLinks.length) return { ok: true, picked: { title: pickedTitle, url: pickedUrl }, links: directLinks };
      return null;
    }

    if (engineId === 'manybooks') {
      const [mbR, gdxList, seList] = await Promise.all([
        withTimeout(KTB.http('https://manybooks.net/search-book?search=' + encodeURIComponent(enQ), { timeoutMs: 4000, priority: 'high', tag: 'modal' }), 4300, { code: 0, body: '' }),
        onlyOwnDomain ? Promise.resolve([]) : withTimeout(searchGutendex(enQ), 4300, []),
        onlyOwnDomain ? Promise.resolve([]) : withTimeout(searchStandardEbooks(enQ), 4300, []),
      ]);
      const links = [];
      const seenUrl = new Set();
      if (mbR && mbR.code === 200 && mbR.body && !/cf-turnstile|just a moment/i.test(mbR.body)) {
        const doc = parseDoc(mbR.body);
        const mbCands = [];
        doc.querySelectorAll('a[href*="/titles/"]').forEach((a) => {
          const href = absUrl('https://manybooks.net/', a.getAttribute('href') || '');
          const cTitle = stripTags(a.getAttribute('title') || a.textContent || '');
          if (cTitle && href && matchBook(cTitle, '') && !mbCands.some(x => x.url === href)) {
            mbCands.push({ title: cTitle, url: href });
          }
        });
        if (mbCands.length) {
          const pr = await withTimeout(KTB.http(mbCands[0].url, { timeoutMs: 3800 }), 4000, { code: 0, body: '' });
          if (pr && pr.code === 200 && pr.body) {
            const pDoc = parseDoc(pr.body);
            pDoc.querySelectorAll('a[href*="/books/get/"], a[href$=".epub"], a[href$=".pdf"]').forEach((da) => {
              const du = absUrl(mbCands[0].url, da.getAttribute('href') || '');
              if (!du || seenUrl.has(du)) return;
              seenUrl.add(du);
              const fmt = /pdf/i.test(du + ' ' + da.textContent) ? 'pdf' : 'epub';
              links.push({ label: 'Manybooks — تحميل مباشر (' + fmt.toUpperCase() + ')', format: fmt, source: 'Manybooks', url: du, referer: mbCands[0].url });
            });
          }
        }
      }
      [...(gdxList || []), ...(seList || [])].filter(x => x && x.dlUrl && matchBook(x.title, x.author)).slice(0, 3).forEach((x) => {
        if (seenUrl.has(x.dlUrl)) return;
        seenUrl.add(x.dlUrl);
        links.push({ label: x.title + ' — ' + (x.source || 'Manybooks Mirror'), format: x.format || 'epub', source: x.source || 'Manybooks', url: x.dlUrl, referer: x.url });
      });
      if (links.length) return { ok: true, picked: { title: enQ, url: links[0].referer || '' }, links };
      return null;
    }

    if (engineId === 'kupdf') {
      const [kpR, prList] = await Promise.all([
        withTimeout(KTB.http('https://kupdf.net/search/' + encodeURIComponent(enQ), { timeoutMs: 4000, priority: 'high', tag: 'modal' }), 4300, { code: 0, body: '' }),
        onlyOwnDomain ? Promise.resolve([]) : withTimeout(searchPdfRoom(enQ, { priority: 'high', tag: 'modal' }), 4300, []),
      ]);
      const links = [];
      if (kpR && kpR.code === 200 && kpR.body && !/cf-turnstile|just a moment/i.test(kpR.body)) {
        const doc = parseDoc(kpR.body);
        const cands = [];
        doc.querySelectorAll('a[href*="/download/"]').forEach((a) => {
          const href = absUrl('https://kupdf.net/', a.getAttribute('href') || '');
          const cTitle = stripTags(a.textContent || a.getAttribute('title') || '');
          if (cTitle && href && matchBook(cTitle, '')) cands.push({ title: cTitle, url: href });
        });
        if (cands.length) {
          const r2 = await withTimeout(KTB.http(cands[0].url, { timeoutMs: 3800 }), 4000, { code: 0, body: '' });
          if (r2 && r2.code === 200 && r2.body) {
            const m = r2.body.match(/href=["'](https?:\/\/kupdf\.net\/queue\/[^"']+|\/queue\/[^"']+)["']/i);
            if (m && m[1]) {
              const r3 = await withTimeout(KTB.http(absUrl(cands[0].url, m[1]), { timeoutMs: 3800 }), 4000, { code: 0, body: '' });
              const pm = r3 && r3.body && r3.body.match(/https?:\/\/[^"'\s<>]+\.pdf(?:\?[^"'\s<>]*)?/i);
              if (pm && pm[0]) {
                links.push({ label: cands[0].title + ' — KuPDF (PDF)', format: 'pdf', source: 'KuPDF', url: pm[0], referer: cands[0].url });
              }
            }
          }
        }
      }
      const matchedPr = (prList || []).filter(c => c && matchBook(c.title, c.author)).slice(0, 2);
      if (matchedPr.length) {
        const resPr = await Promise.allSettled(matchedPr.map(c => resolvePdfRoom(c)));
        resPr.forEach(s => {
          if (s.status === 'fulfilled' && s.value && Array.isArray(s.value.links)) {
            s.value.links.forEach(l => { if (l && l.url && !links.some(x => x.url === l.url)) links.push(l); });
          }
        });
      }
      if (links.length) return { ok: true, picked: { title: enQ, url: links[0].referer || '' }, links };
      return null;
    }

    if (engineId === 'zlib' || engineId === 'liber3') {
      if (onlyOwnDomain) return null;
      const [lgList, ehList, prList] = await Promise.all([
        withTimeout(searchLibgen(enQ, { tag: 'modal' }), 4200, []),
        withTimeout(searchEbookHunter(enQ, { priority: 'high', tag: 'modal' }), 4200, []),
        withTimeout(searchPdfRoom(enQ, { priority: 'high', tag: 'modal' }), 4200, []),
      ]);
      const links = [];
      const seenUrl = new Set();
      const pushDirect = (arr) => {
        (arr || []).forEach((l) => {
          if (l && l.url && !l.kind && !seenUrl.has(l.url)) {
            seenUrl.add(l.url);
            links.push(l);
          }
        });
      };
      const matchedLg = sortByFmt((lgList || []).filter(c => c && matchBook(c.title, c.author) && String(c.format || '').toLowerCase() !== 'cbz')).slice(0, 2);
      const matchedEh = sortByFmt((ehList || []).filter(c => c && matchBook(c.title, c.author))).slice(0, 1);
      const matchedPr = sortByFmt((prList || []).filter(c => c && matchBook(c.title, c.author))).slice(0, 2);
      const settled = await Promise.allSettled([
        ...matchedLg.map(c => resolveLibgen(c)),
        ...matchedPr.map(c => resolvePdfRoom(c)),
        ...matchedEh.map(c => resolveEbookHunter(c)),
      ]);
      settled.forEach(s => {
        if (s.status === 'fulfilled' && s.value) pushDirect(s.value.links);
      });
      const orderedZ = sortByFmt(links);
      if (orderedZ.length) return { ok: true, picked: matchedLg[0] || matchedPr[0] || matchedEh[0] || { title: enQ }, links: orderedZ };
      return null;
    }

    return null;
  }

  async function tryFastArabicDirectMirrors(title, author, altEngTitle, preferredBrand) {
    const q = extractArabicSearchQuery(title, author) || cleanSearchTitle(title, author) || String(title || '').trim();
    if (!q || q.length < 2) return [];
    const strict = (list) => (Array.isArray(list) ? list : [])
      .filter(c => c && isStrictSameBook(title || q, c.title, author || '', c.author || '', altEngTitle || ''))
      .sort((a, b) => scoreSearchRelevance(q, b, author || '', altEngTitle || '') - scoreSearchRelevance(q, a, author || '', altEngTitle || ''))
      .slice(0, 2);
    const expr = buildArchiveBookExpr(q);
    const brandClause = preferredBrand === 'kotobati'
      ? ' AND (kotobati OR "كتوباتي" OR "مكتبة كتوباتي")'
      : (preferredBrand === 'hindawi' ? ' AND (hindawi OR "هنداوي" OR "مؤسسة هنداوي")' : '');
    const tasks = [];
    if (brandClause) {
      tasks.push(
        withTimeout(searchArchive(q, {
          rawQuery: 'mediatype:texts' + brandClause + ' AND (' + expr + ') AND -access-restricted-item:true',
          rows: 4,
          priority: 'urgent',
          label: 'الأرشيف (Archive)',
        }).then(l => Promise.all(strict(l).map(c => resolveArchive(c.extra && c.extra.iaId, q).catch(() => [])))), 2600, [])
      );
    }
    // Order from fastest verified servers (bookleaks 250ms, foulabook 1.1s, archive 1.8s, libgen.bz 1.9s)
    tasks.push(
      withTimeout(search8gharb(q, { priority: 'urgent', tag: 'modal' })
        .then(l => Promise.all(strict(l).map(c => resolve8gharb(c).then(r => (r.links || []).map(x => Object.assign({ source: 'قهوة 8 غرب' }, x))).catch(() => [])))), 2800, []),
      withTimeout(searchFoulabook(q)
        .then(l => Promise.all(strict(l).map(c => resolveFoulabook(c).then(r => (r.links || []).map(x => Object.assign({ source: 'فولة بوك' }, x))).catch(() => [])))), 2800, []),
      withTimeout(searchAlukah(q)
        .then(l => Promise.all(strict(l).map(c => resolveAlukah(c).then(r => (r.links || []).map(x => Object.assign({ source: 'مكتبة الألوكة' }, x))).catch(() => [])))), 2800, []),
      withTimeout(searchArchive(q, { arabicOnly: false, rows: 6, priority: 'urgent', label: 'الأرشيف (Archive)' })
        .then(l => Promise.all(strict(l).map(c => resolveArchive(c.extra && c.extra.iaId, q).catch(() => [])))), 3000, []),
      withTimeout(searchLibgen(q, { priority: 'urgent', tag: 'modal' })
        .then(l => Promise.all(strict(l).map(c => resolveLibgen(c).then(r => (r.links || []).map(x => Object.assign({ source: 'Library Genesis' }, x))).catch(() => [])))), 3200, []),
      withTimeout(searchAlarabimag(q)
        .then(l => Promise.all(strict(l).map(c => resolveAlarabimag(c).then(r => (r.links || []).map(x => Object.assign({ source: 'مجلة العرب' }, x))).catch(() => [])))), 2800, [])
    );

    return new Promise((resolve) => {
      const collected = [];
      const seen = new Set();
      let remaining = tasks.length;
      let done = false;
      let graceTimer = null;
      const finish = () => {
        if (done) return;
        done = true;
        if (graceTimer) clearTimeout(graceTimer);
        clearTimeout(hardTimer);
        collected.sort((a, b) => (a._rank ?? 9) - (b._rank ?? 9));
        resolve(collected.map(({ _rank, ...rest }) => rest));
      };
      const hardTimer = setTimeout(finish, 3200);
      tasks.forEach((p, rankIdx) => {
        Promise.resolve(p).then((res) => {
          const flat = Array.isArray(res) ? res.flat(2) : [];
          flat.forEach((l) => {
            if (l && l.url && !l.kind && !seen.has(l.url)) {
              seen.add(l.url);
              collected.push(Object.assign({ _rank: rankIdx }, l));
            }
          });
          if (!done && collected.length >= 2) {
            finish();
          } else if (!done && collected.length >= 1 && !graceTimer) {
            graceTimer = setTimeout(finish, 650);
          }
        }).catch(() => { }).finally(() => {
          remaining--;
          if (remaining <= 0) finish();
        });
      });
    });
  }

  async function webSearchAndDownload(engineId, title, opts) {
    const o = opts || {};
    const eng = WEB_ENGINES[engineId];
    if (!eng) return { ok: false, error: 'unknown_engine', links: [] };
    const q = (engineId === 'noorbook' || engineId === 'kotobati' || engineId === 'hindawi')
      ? (extractArabicSearchQuery(title, o.author) || cleanSearchTitle(title, o.author) || title || '')
      : (cleanSearchTitle(title, o.author) || title || '');
    const engPart = String(title || '').includes('—') ? String(title).split('—').slice(1).join(' ').trim() : '';
    const altEngTitle = o.altEngTitle || o.altTitle || (engPart && !isArabicText(engPart) ? engPart : '');

    // Pre-warm fastest direct mirrors quietly in the background without delaying the chosen library
    const shouldPrewarmAr = !o.skipMirrorFallback && (['kotobati', 'hindawi', 'annas'].includes(engineId) || (engineId !== 'noorbook' && isArabicText(title || q)));
    const bgFastMirrorsPromise = shouldPrewarmAr
      ? withTimeout(tryFastArabicDirectMirrors(title || q, o.author || '', altEngTitle, engineId), 4200, [])
      : Promise.resolve([]);

    const runChosenWebResolve = (promise, ms) => new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        if (KTB.cancelSolve) try { KTB.cancelSolve(); } catch (_) {}
        resolve({ links: [], error: 'timeout' });
      }, ms);
      Promise.resolve(promise).then((v) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(v || { links: [] });
      }).catch((err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ links: [], error: (err && err.message) || 'resolve_error' });
      });
    });

    const tryMirrorFallback = async (errCode, extra) => {
      if ((o.skipMirrorFallback && !FOREIGN_FAST_ENGINES.has(engineId)) || errCode === 'cancelled') {
        return Object.assign({ ok: false, error: errCode || 'no_direct_dl', links: [] }, extra || {});
      }
      const fastAr = await bgFastMirrorsPromise;
      if (Array.isArray(fastAr) && fastAr.length) {
        return Object.assign({
          ok: true,
          picked: (extra && extra.picked) || { title: q, url: fastAr[0].referer || (extra && extra.pageUrl) || o.bookUrl || '' },
          links: fastAr,
          fromMirrorFallback: true,
          fallbackReason: errCode || 'timeout',
        }, extra || {});
      }
      if (FOREIGN_FAST_ENGINES.has(engineId)) {
        const fastForeign = await withTimeout(tryFastForeignEngineHttp(engineId, title || q, o.author, altEngTitle, o.bookUrl, { onlyOwnDomain: false }), 4500, null);
        if (fastForeign && fastForeign.ok && Array.isArray(fastForeign.links) && fastForeign.links.length) {
          return Object.assign({
            ok: true,
            picked: fastForeign.picked || (extra && extra.picked) || { title: q, url: o.bookUrl || '' },
            links: fastForeign.links,
            fromMirrorFallback: true,
            fallbackReason: errCode || 'timeout',
          }, extra || {});
        }
      }
      const mirrorTitle = engineId === 'noorbook' ? q : (title || q);
      const mirrorLang = (engineId === 'noorbook' || engineId === 'kotobati' || engineId === 'hindawi') ? 'ar' : o.lang;
      let mirrorLinks = await withTimeout(findDirectMirrorsForTelegramDoc(mirrorTitle, '', mirrorLang, o.author), 4500, []);
      if (mirrorLinks && mirrorLinks.length) {
        return Object.assign({
          ok: true,
          picked: (extra && extra.picked) || { title: q, url: (extra && extra.pageUrl) || o.bookUrl || '' },
          links: mirrorLinks,
          fromMirrorFallback: true,
          fallbackReason: errCode || 'timeout',
        }, extra || {});
      }
      return Object.assign({ ok: false, error: errCode || 'no_direct_dl', links: [] }, extra || {});
    };

    if (FOREIGN_FAST_ENGINES.has(engineId)) {
      const fastRes = await withTimeout(tryFastForeignEngineHttp(engineId, title || q, o.author, altEngTitle, o.bookUrl, { onlyOwnDomain: !!o.onlyOwnDomain }), 4800, null);
      if (fastRes && fastRes.ok && Array.isArray(fastRes.links) && fastRes.links.length) {
        return { ok: true, picked: fastRes.picked || { title: q, url: o.bookUrl || '' }, links: fastRes.links };
      }
    }

    if (!KTB.isAndroid()) {
      return await tryMirrorFallback('web_mode', { pageUrl: o.bookUrl || eng.searchUrl(q) });
    }

    // Dedicated ultra-fast silent-first handling for Arabic flagship engines (Hindawi, Kotobati, Noor)
    if (engineId === 'hindawi') {
      const targetWebUrl = o.bookUrl || eng.searchUrl(q);
      const [hArch, hDirect] = await Promise.all([
        withTimeout(searchHindawiHttp(q).then(list => Promise.all(list.slice(0, 1).map(c => resolveArchive(c.extra && c.extra.iaId, q).catch(() => [])))), 2400, []),
        (o.bookUrl && /hindawi\.org/i.test(o.bookUrl)) ? withTimeout(resolveHindawi({ url: o.bookUrl, title: q, author: o.author || '', format: o.format || 'pdf' }), 2400, { links: [] }) : Promise.resolve({ links: [] }),
      ]);
      const directH = [...(hDirect && Array.isArray(hDirect.links) ? hDirect.links : []), ...(Array.isArray(hArch) ? hArch.flat() : [])].filter(l => l && l.url && !l.kind);
      if (directH.length) {
        return { ok: true, picked: { title: q, url: targetWebUrl }, links: directH };
      }
      const silentH = await runChosenWebResolve(
        resolveWebEngine('hindawi', { url: targetWebUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: false }),
        7500
      );
      if (silentH && silentH.links && silentH.links.length) {
        return { ok: true, picked: { title: q, url: silentH.links[0].referer || targetWebUrl }, links: silentH.links };
      }
      if (silentH && silentH.error === 'cancelled') return { ok: false, error: 'cancelled', links: [] };
      const fbH = await tryMirrorFallback((silentH && silentH.error) || 'not_found', { pageUrl: targetWebUrl });
      if (fbH && fbH.ok) return fbH;
      if (silentH && silentH.error === 'CF_BLOCKED') {
        const uiH = await runChosenWebResolve(resolveWebEngine('hindawi', { url: targetWebUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: true }), 22000);
        if (uiH && uiH.links && uiH.links.length) return { ok: true, picked: { title: q, url: targetWebUrl }, links: uiH.links };
      }
      return fbH;
    }

    if (engineId === 'kotobati') {
      const targetWebUrl = o.bookUrl || eng.searchUrl(q);
      const exprK = buildArchiveBookExpr(q);
      const kotArch = await withTimeout(
        searchArchive(q, {
          rawQuery: 'mediatype:texts AND (kotobati OR "كتوباتي" OR "مكتبة كتوباتي") AND (' + exprK + ') AND -access-restricted-item:true',
          rows: 4,
          priority: 'urgent',
          label: 'كتبي — Kotobati',
        }).then(l => Promise.all(l.filter(c => c && isStrictSameBook(title || q, c.title, o.author || '', c.author || '', altEngTitle)).slice(0, 1).map(c => resolveArchive(c.extra && c.extra.iaId, q).catch(() => [])))),
        2200,
        []
      );
      const flatKotArch = (Array.isArray(kotArch) ? kotArch.flat() : []).filter(l => l && l.url && !l.kind);
      if (flatKotArch.length) {
        return { ok: true, picked: { title: q, url: targetWebUrl }, links: flatKotArch };
      }
      const silentK = await runChosenWebResolve(
        resolveWebEngine('kotobati', { url: targetWebUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: false }),
        8500
      );
      if (silentK && silentK.links && silentK.links.length) {
        return { ok: true, picked: { title: q, url: silentK.links[0].referer || targetWebUrl }, links: silentK.links };
      }
      if (silentK && silentK.error === 'cancelled') return { ok: false, error: 'cancelled', links: [] };
      const fbK = await tryMirrorFallback((silentK && silentK.error) || 'not_found', { pageUrl: targetWebUrl });
      if (fbK && fbK.ok) return fbK;
      if (silentK && silentK.error === 'CF_BLOCKED') {
        const uiK = await runChosenWebResolve(resolveWebEngine('kotobati', { url: targetWebUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: true }), 22000);
        if (uiK && uiK.links && uiK.links.length) return { ok: true, picked: { title: q, url: targetWebUrl }, links: uiK.links };
      }
      return fbK;
    }

    if (engineId === 'noorbook') {
      const ckNoor = normalizeText(q);
      let targetNoorUrl = o.bookUrl || '';
      if (!targetNoorUrl) {
        const fastPicked = await withTimeout(tryFastNoorSearchHttp(title || q, o.author || '', altEngTitle), 1800, null);
        if (fastPicked && fastPicked.url) targetNoorUrl = fastPicked.url;
      }
      const cacheResolvedNoorPage = (resObj) => {
        try {
          const hit = resObj && resObj.links && resObj.links[0];
          const cand = (hit && (hit.bookPageUrl || hit.referer)) || '';
          if (ckNoor && cand && /noor-book\.com/i.test(cand) && /(?:\/كتاب-|\/ebook-|\/book\/)/i.test(cand) && !/search_for=|\/book\/review\/|internal_download/i.test(cand)) {
            fastNoorSearchCache.set(ckNoor, { at: Date.now(), val: { url: cand, title: q, source: 'مكتبة نور' } });
          }
        } catch (_) {}
      };
      const finalNoorUrl = targetNoorUrl || eng.searchUrl(q);
      const silentN = await runChosenWebResolve(
        resolveWebEngine('noorbook', { url: finalNoorUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: false }),
        14500
      );
      if (silentN && silentN.links && silentN.links.length) {
        cacheResolvedNoorPage(silentN);
        return { ok: true, picked: { title: q, url: silentN.links[0].bookPageUrl || silentN.links[0].referer || finalNoorUrl }, links: silentN.links };
      }
      if (silentN && silentN.error === 'cancelled') {
        return { ok: false, error: 'cancelled', links: [] };
      }
      const nErr = (silentN && silentN.error) || 'timeout';
      if (nErr === 'CF_BLOCKED' || nErr === 'NOOR_VERIFY' || nErr === 'NOOR_AUTH' || nErr === 'timeout') {
        const uiTimeoutMs = nErr === 'NOOR_AUTH' ? 180000 : 60000;
        const uiN = await runChosenWebResolve(
          resolveWebEngine('noorbook', { url: finalNoorUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: true }),
          uiTimeoutMs
        );
        if (uiN && uiN.links && uiN.links.length) {
          cacheResolvedNoorPage(uiN);
          return { ok: true, picked: { title: q, url: uiN.links[0].bookPageUrl || uiN.links[0].referer || finalNoorUrl }, links: uiN.links };
        }
        if (uiN && uiN.error === 'cancelled') return { ok: false, error: 'cancelled', links: [] };
        return { ok: false, error: (uiN && uiN.error) || nErr, links: [] };
      }
      return { ok: false, error: nErr, links: [] };
    }

    const isFastForeign = FOREIGN_FAST_ENGINES.has(engineId);
    const resolveMs = o.stallTimeoutMs || (engineId === 'annas' ? 8500 : (isFastForeign ? 4500 : 22000));
    if (o.bookUrl) {
      const directRes = await runChosenWebResolve(resolveWebEngine(engineId, { url: o.bookUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: !isFastForeign }), resolveMs);
      if (directRes && directRes.links && directRes.links.length) {
        return { ok: true, picked: { title: q, url: o.bookUrl }, links: directRes.links };
      }
      return await tryMirrorFallback((directRes && directRes.error) || 'no_direct_dl', { pageUrl: o.bookUrl });
    }
    let picked = null;

    if (engineId === 'scribd') {
      const sItems = await withTimeout(searchScribd(q), 6500, []);
      picked = pickBestCandidate(sItems, title || q, o.author, altEngTitle);
      if (!picked && altEngTitle) {
        const sAlt = await withTimeout(searchScribd(altEngTitle), 5500, []);
        picked = pickBestCandidate(sAlt, altEngTitle, o.author, '');
      }
      if (picked && picked.extra && picked.extra.isUnlocked && picked.extra.downloadUrl) {
        return {
          ok: true,
          picked,
          links: [{
            label: 'رابط مباشر عبر محرك Scribd',
            format: 'pdf',
            url: picked.extra.downloadUrl,
            referer: picked.url || 'https://www.scribd.com/',
          }],
        };
      }
      if (picked && picked.url) {
        const res = await runChosenWebResolve(resolveWebEngine('scribd', picked, { interactive: true }), resolveMs);
        if (res && res.links && res.links.length) {
          return { ok: true, picked, links: res.links };
        }
        return await tryMirrorFallback((res && res.error) || 'no_direct_dl', { picked, pageUrl: picked.url });
      }
      return await tryMirrorFallback('not_found');
    }

    const searchMs = isFastForeign ? (engineId === 'annas' ? 7500 : 4200) : 14000;
    const sr = await withTimeout(searchWebEngine(engineId, q), searchMs, { error: 'timeout', items: [] });
    if (sr && sr.error === 'cancelled') {
      return { ok: false, error: 'cancelled', links: [] };
    }
    if (sr && Array.isArray(sr.items) && sr.items.length) {
      picked = pickBestCandidate(sr.items, title || q, o.author, altEngTitle);
      if (picked && picked.url) {
        const res = await runChosenWebResolve(resolveWebEngine(engineId, picked, { interactive: !isFastForeign }), resolveMs);
        if (res && res.links && res.links.length) {
          return { ok: true, picked, links: res.links };
        }
        return await tryMirrorFallback((res && res.error) || 'no_direct_dl', { picked, pageUrl: picked.url });
      }
    }

    if (isFastForeign && KTB.isAndroid()) {
      const interUrl = eng.searchUrl(q);
      const interRes = await runChosenWebResolve(
        resolveWebEngine(engineId, { url: interUrl, format: o.format || 'pdf', title: q, author: o.author || '' }, { interactive: false }),
        engineId === 'annas' ? 8500 : 4200
      );
      if (interRes && interRes.links && interRes.links.length) {
        return { ok: true, picked: { title: q, url: interUrl }, links: interRes.links };
      }
      if (interRes && interRes.error === 'cancelled') {
        return { ok: false, error: 'cancelled', links: [] };
      }
    }

    return await tryMirrorFallback((sr && sr.error) || 'not_found');
  }

  async function searchWebEngine(engineId, q) {
    const eng = WEB_ENGINES[engineId];
    if (!eng) return { error: 'unknown', items: [] };
    if (!KTB.isAndroid()) return { error: 'android_only', items: [] };
    const r = await KTB.solveWeb(eng.searchUrl(q), 'eval', eng.extractJs);
    if (!r || !r.ok) return { error: (r && r.error) || 'blocked', items: [] };
    let arr = [];
    try { arr = JSON.parse(r.result || '[]'); } catch (_) { }
    const items = arr.map((x) => {
      const scribdId = engineId === 'scribd' ? extractScribdDocId(x.url) : '';
      return normBook({
        id: scribdId ? ('scribd_' + scribdId) : undefined,
        title: x.title,
        author: x.author,
        cover: x.cover,
        source: eng.name,
        sourceId: engineId,
        lang: ['hindawi', 'noorbook', 'kotobati'].includes(engineId) ? 'ar' : (isArabicText(x.title) ? 'ar' : 'en'),
        format: engineId === 'oceanofpdf' ? 'epub' : 'pdf',
        url: x.url,
        needsResolve: true,
        resolverType: engineId === 'scribd' ? 'scribd' : ('web_' + engineId),
        extra: scribdId ? { scribdId } : null,
      });
    });
    return { error: null, items };
  }

  async function resolveWebEngine(engineId, book, opts) {
    const eng = WEB_ENGINES[engineId];
    if (!eng || !KTB.isAndroid()) return { links: [], error: 'android_only' };
    const mode = (opts && opts.interactive) ? 'sniff_dl_ui' : 'sniff_dl';
    let dlJs = eng.dlScript || '';
    if (['noorbook', 'kotobati', 'annas', 'welib', 'oceanofpdf', 'manybooks', 'kupdf', 'tg_bot', 'hindawi'].includes(engineId) && book && book.title) {
      const tq = extractArabicSearchQuery(book.title, book.author) || cleanSearchTitle(book.title, book.author) || book.title;
      const ta = book.author ? cleanAuthorName(book.author) : '';
      dlJs = 'window.__ktbTargetTitle=' + JSON.stringify(tq)
        + ';window.__ktbTargetAuthor=' + JSON.stringify(ta === 'مؤلف غير محدد' ? '' : ta)
        + ';window.__ktbPrefFmt=' + JSON.stringify(book.format || 'pdf') + ';\n' + dlJs;
    }
    const r = await KTB.solveWeb(book.url, mode, dlJs);
    if (r && r.ok && r.savedLocal && r.uri) {
      const fn = String(r.fileName || '');
      const fmt = fn.toLowerCase().endsWith('.epub') ? 'epub' : (book.format || 'pdf');
      return {
        links: [{
          label: 'تم الحفظ مباشرة عبر ' + eng.name,
          format: fmt,
          savedLocal: true,
          uri: r.uri,
          fileName: fn,
          bytes: Number(r.bytes || 0),
          url: r.dlUrl || book.url,
          referer: r.referer || book.url,
          bookPageUrl: r.bookPageUrl || r.referer || book.url,
        }],
      };
    }
    if (r && r.ok && r.dlUrl) {
      const hint = ((r.dlUrl || '') + ' ' + (r.disposition || '') + ' ' + (r.mime || '')).toLowerCase();
      return {
        links: [{
          label: 'رابط مباشر عبر محرك ' + eng.name,
          format: hint.includes('.epub') || hint.includes('epub+zip') ? 'epub' : (book.format || 'pdf'),
          url: r.dlUrl,
          referer: r.referer || book.url,
          bookPageUrl: r.bookPageUrl || r.referer || book.url,
          cookie: r.cookie || '',
          mime: r.mime || '',
          disposition: r.disposition || '',
        }],
      };
    }
    return { links: [], error: (r && r.error) || 'no_direct_dl' };
  }

  // ------------------------------------------------------------------ 10. Arabic Wikisource, Hindawi HTTP/Archive, Telegram Public Channels & Ketabpedia
  function sanitizeTelegramHandle(raw) {
    return String(raw || '')
      .trim()
      .replace(/^https?:\/\/(t\.me|telegram\.me)\/(s\/)?/i, '')
      .replace(/^@+/, '')
      .split(/[/?#\s]/)[0]
      .replace(/[^a-zA-Z0-9_]/g, '');
  }

  const MTPROTO_CFG_KEY = 'wq_tg_mtproto_v1';

  function getMtprotoConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(MTPROTO_CFG_KEY) || '{}') || {};
      return {
        url: String(raw.url || '').trim().replace(/\/+$/, ''),
        token: String(raw.token || '').trim(),
        bot: sanitizeTelegramHandle(raw.bot || 'GedoLibrary_bot') || 'GedoLibrary_bot',
      };
    } catch (_) {
      return { url: '', token: '', bot: 'GedoLibrary_bot' };
    }
  }

  function setMtprotoConfig(cfg) {
    const clean = {
      url: String((cfg && cfg.url) || '').trim().replace(/\/+$/, ''),
      token: String((cfg && cfg.token) || '').trim(),
      bot: sanitizeTelegramHandle((cfg && cfg.bot) || 'GedoLibrary_bot') || 'GedoLibrary_bot',
    };
    try { localStorage.setItem(MTPROTO_CFG_KEY, JSON.stringify(clean)); } catch (_) { }
    return clean;
  }

  async function testMtprotoRelay(cfgOverride) {
    const cfg = cfgOverride ? Object.assign(getMtprotoConfig(), cfgOverride) : getMtprotoConfig();
    if (!cfg.url) return { ok: false, error: 'أدخل عنوان خادم MTProto أولاً' };
    const headers = cfg.token ? { 'X-Midad-Token': cfg.token } : {};
    const r = await withTimeout(KTB.http(cfg.url.replace(/\/+$/, '') + '/health', { headers }), 5500, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) {
      return { ok: false, error: 'تعذر الوصول إلى الخادم (' + ((r && r.code) || 'timeout') + ')' };
    }
    try {
      const d = JSON.parse(r.body);
      return { ok: !!d.ok, authorized: !!d.authorized, user: d.user || '', error: d.error || '' };
    } catch (_) {
      return { ok: false, error: 'استجابة غير صالحة من الخادم' };
    }
  }

  async function searchTelegramMtproto(q, opts) {
    const cfg = getMtprotoConfig();
    if (!cfg.url) return [];
    const cleanQ = cleanSearchTitle(q) || String(q || '').trim();
    if (!cleanQ) return [];
    const o = opts || {};
    const bot = sanitizeTelegramHandle(o.bot || cfg.bot || 'GedoLibrary_bot') || 'GedoLibrary_bot';
    const fmt = (o.format || 'pdf').toLowerCase() === 'epub' ? 'epub' : 'pdf';
    const u = cfg.url + '/search?q=' + encodeURIComponent(cleanQ) + '&bot=' + encodeURIComponent(bot) + '&fmt=' + encodeURIComponent(fmt);
    const headers = cfg.token ? { 'X-Midad-Token': cfg.token } : {};
    const r = await withTimeout(KTB.http(u, { headers, tag: o.tag || '' }), 18000, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return [];
    try {
      const data = JSON.parse(r.body);
      const items = Array.isArray(data && data.items) ? data.items : [];
      return items.map((it) => {
        const rawUrl = String(it.url || '');
        const streamUrl = rawUrl.startsWith('http') ? rawUrl : (cfg.url + (rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl));
        const finalUrl = cfg.token && !streamUrl.includes('token=')
          ? (streamUrl + (streamUrl.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(cfg.token))
          : streamUrl;
        return normBook({
          id: it.id || ('tgmt_' + Math.random().toString(36).slice(2, 9)),
          title: it.title || cleanQ,
          author: '',
          source: it.source || ('تيليجرام @' + bot + ' (MTProto)'),
          sourceId: 'telegram',
          lang: isArabicText(it.title || cleanQ) ? 'ar' : 'en',
          format: it.format || fmt,
          size: it.size || '',
          url: finalUrl,
          dlUrl: finalUrl,
          needsResolve: false,
        });
      }).filter(isGenuineBookItem);
    } catch (_) {
      return [];
    }
  }

  async function fetchViaTelegramBot(book, opts) {
    const cfg = getMtprotoConfig();
    const o = opts || {};
    const cleanQ = extractArabicSearchQuery(book && book.title, book && book.author)
      || cleanSearchTitle((book && book.title) || '', book && book.author)
      || String((book && book.title) || '');
    const botHandle = sanitizeTelegramHandle(o.bot || cfg.bot || 'GedoLibrary_bot') || 'GedoLibrary_bot';

    if (cfg.url) {
      const mtHits = await searchTelegramMtproto(cleanQ, { bot: botHandle, format: o.format || (book && book.format) || 'pdf' });
      if (mtHits.length) {
        return {
          ok: true,
          mode: 'mtproto',
          links: mtHits.map((m) => ({
            label: (m.title || cleanQ) + ' — تيليجرام @' + botHandle + ' (MTProto)',
            format: m.format || 'pdf',
            size: m.size || '',
            source: m.source,
            url: m.dlUrl,
          })),
        };
      }
    }

    const mirrors = await withTimeout(
      findDirectMirrorsForTelegramDoc((book && book.title) || cleanQ, '', (book && book.lang) || 'ar', book && book.author),
      5500,
      []
    );
    if (Array.isArray(mirrors) && mirrors.length) {
      return { ok: true, mode: 'direct_mirror', links: mirrors };
    }
    return { ok: false, error: 'no_direct_dl', links: [] };
  }

  const CHANNEL_CAT_HINTS = {
    arabic_novels: ['ahgeelpdf', 'ketab_n', 'arabicbooks', 'ahgeel', 'hkauat', 'pdfxa', 'arabic_novels', 'kutub_pdf_ar', 'ahgeelfhrs', 'missPdf'],
    mystery_classics: ['hkauat', 'ahgeelpdf', 'ketab_n', 'ahgeel', 'BooksThief', 'eBookRoom', 'pdfxa', 'arabicbooks'],
    novels_horror_thriller: ['ahgeelpdf', 'hkauat', 'ahgeel', 'ketab_n', 'arabic_novels', 'ahgeelfhrs', 'pdfxa'],
    novels_social_drama: ['ahgeelgsa', 'ahgeelpdf', 'ketab_n', 'ahgeel', 'arabicbooks', 'arabic_novels', 'missPdf'],
    novels_historical: ['ketab_n', 'ahgeelpdf', 'arabichistory', 'arabicbooks', 'ahgeel', 'hkauat'],
    book_series: ['ahgeelfhrs', 'ahgeelpdf', 'hkauat', 'BooksThief', 'booksHub25', 'ketab_n', 'ahgeel'],
    psychology_habits: ['growth_dose', 'missPdf', 'kutub', 'kutub_pdf_ar', 'ketab_n', 'pdfxa', 'ketabpedia', 'Arabic_Books_PDF', 'eBookRoom'],
    medicine_neuro: ['booksmedico_1', 'usmle', 'PG_RESIDENT_DOCTORS', 'medicalebo', 'ketabpedia', 'eBookRoom', 'Arabic_Books_PDF'],
    marketing_strategy: ['kutub', 'growth_dose', 'missPdf', 'ketabpedia', 'pdfxa', 'books', 'eBookRoom', 'kutub_pdf_ar'],
    languages_skills: ['premium_ebooks', 'eBookRoom', 'booksHub25', 'Arabic_Books_PDF', 'books', 'ketabpedia', 'kutub_pdf_ar'],
    history_thought: ['arabichistory', 'alkitab', 'ketab_n', 'kutub_pdf_ar', 'ketabpedia', 'Arabic_Books_PDF', 'history', 'ahgeelpdf'],
    tech_ai: ['pythonbooks', 'ai_books', 'ketabpedia', 'eBookRoom', 'booksHub25', 'books', 'kutub_pdf_ar'],
    islamic_heritage: ['shamela', 'Arabic_Books_PDF', 'alkitab', 'kutub_pdf_ar', 'ketab_n', 'ketabpedia', 'arabicbooks'],
    scifi_fantasy: ['booksHub25', 'BooksThief', 'ahgeelpdf', 'hkauat', 'ketab_n', 'ahgeel', 'eBookRoom'],
    science_cosmos: ['ketabpedia', 'Arabic_Books_PDF', 'eBookRoom', 'books', 'kutub_pdf_ar', 'pdfxa'],
    philosophy_wisdom: ['Arabic_Books_PDF', 'ketabpedia', 'kutub', 'kutub_pdf_ar', 'alkitab', 'ketab_n', 'eBookRoom'],
    poetry_arts: ['adab_ar', 'Arabic_Books_PDF', 'arabicbooks', 'ketab_n', 'ahgeelgsa', 'kutub'],
    sociology_society: ['Arabic_Books_PDF', 'ketabpedia', 'kutub', 'arabichistory', 'kutub_pdf_ar', 'alkitab'],
    law_economics: ['ketabpedia', 'Arabic_Books_PDF', 'books', 'eBookRoom', 'kutub_pdf_ar', 'kutub'],
    education_pedagogy: ['Arabic_Books_PDF', 'ketabpedia', 'growth_dose', 'kutub', 'kutub_pdf_ar', 'missPdf'],
    biography_memoirs: ['arabichistory', 'ketab_n', 'alkitab', 'arabicbooks', 'eBookRoom', 'history', 'kutub_pdf_ar'],
    misc_books: ['pdfxa', 'ketabmjayne', 'ahgeelpdf', 'ketab_n', 'missPdf', 'kutub_pdf_ar', 'ketabpedia', 'eBookRoom'],
    self_development: ['growth_dose', 'missPdf', 'kutub', 'kutub_pdf_ar', 'ketab_n', 'pdfxa', 'books', 'eBookRoom'],
    world_novels: ['hkauat', 'ahgeelpdf', 'ketab_n', 'BooksThief', 'eBookRoom', 'booksHub25', 'arabicbooks', 'pdfxa'],
    politics_media: ['arabichistory', 'alkitab', 'ketabpedia', 'Arabic_Books_PDF', 'history', 'eBookRoom', 'ketab_n'],
    engineering_arch: ['ketabpedia', 'Arabic_Books_PDF', 'books', 'eBookRoom', 'pythonbooks', 'kutub_pdf_ar'],
    children_youth: ['ahgeelgsa', 'ahgeel', 'arabicbooks', 'booksHub25', 'ketabmjayne', 'ketab_n'],
    arts_cinema: ['adab_ar', 'Arabic_Books_PDF', 'ketabpedia', 'eBookRoom', 'arabicbooks', 'pdfxa'],
    cooking_health: ['booksmedico_1', 'medicalebo', 'ketabmjayne', 'pdfxa', 'growth_dose', 'ketab_n'],
    geography_travel: ['arabichistory', 'history', 'alkitab', 'ketabpedia', 'Arabic_Books_PDF', 'arabicbooks'],
  };

  function getSearchableTelegramChannels(catHint, langHint) {
    // Verified live web-previewable public channels (file-rich channels prioritized first)
    const baseAr = [
      'ahgeelpdf', 'ketab_n', 'pdfxa', 'arabicbooks', 'ahgeel',
      'kutub', 'kutub_pdf_ar', 'hkauat', 'missPdf', 'ketabpedia',
      'Arabic_Books_PDF', 'arabic_novels', 'growth_dose', 'ahgeelgsa', 'ahgeelfhrs',
      'arabichistory', 'shamela', 'alkitab', 'ketabmjayne', 'adab_ar',
    ];
    const baseEn = [
      'eBookRoom', 'booksHub25', 'books', 'premium_ebooks', 'BooksThief',
      'pythonbooks', 'history', 'booksmedico_1', 'usmle', 'PG_RESIDENT_DOCTORS',
      'medicalebo', 'ai_books',
    ];
    const enSet = new Set(baseEn.map(x => x.toLowerCase()));
    const prioritized = [];
    const seen = new Set();
    const pushCh = (h) => {
      const clean = sanitizeTelegramHandle(h);
      if (!clean || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      prioritized.push(clean);
    };

    try {
      const custom = JSON.parse(localStorage.getItem('wq_tg_custom') || '[]');
      if (Array.isArray(custom)) {
        if (catHint && catHint !== 'all') {
          custom.filter(c => c && c.cat === catHint).forEach(c => pushCh(c.handle || c));
        }
        custom.forEach(c => pushCh(c && c.handle ? c.handle : c));
      }
    } catch (_) { }

    if (catHint && Array.isArray(CHANNEL_CAT_HINTS[catHint])) {
      const hints = CHANNEL_CAT_HINTS[catHint];
      if (langHint === 'en') {
        hints.filter(h => enSet.has(h.toLowerCase())).forEach(pushCh);
        hints.forEach(pushCh);
      } else {
        hints.filter(h => !enSet.has(h.toLowerCase())).forEach(pushCh);
        hints.forEach(pushCh);
      }
    }
    const orderedBase = langHint === 'en' ? [...baseEn, ...baseAr] : [...baseAr, ...baseEn];
    orderedBase.forEach(pushCh);
    return prioritized;
  }

  async function probeTelegramChannel(rawHandle) {
    const handle = sanitizeTelegramHandle(rawHandle);
    if (!handle || handle.length < 3) return { ok: false, handle: '', previewable: false, postCount: 0, docCount: 0 };
    const u = 'https://t.me/s/' + encodeURIComponent(handle);
    const r = await withTimeout(KTB.http(u, { timeoutMs: 4200 }), 4500, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) {
      return { ok: false, handle, title: '@' + handle, previewable: false, postCount: 0, docCount: 0 };
    }
    const doc = parseDoc(r.body);
    const titleEl = doc.querySelector('.tgme_channel_info_header_title span, .tgme_page_title span, .tgme_page_title');
    const title = titleEl ? stripTags(titleEl.textContent).trim() : ('@' + handle);
    const posts = doc.querySelectorAll('.tgme_widget_message_wrap').length;
    const docs = doc.querySelectorAll('.tgme_widget_message_document_title').length;
    const hasHistory = r.body.includes('tgme_channel_history') || posts > 0;
    return {
      ok: true,
      handle,
      title: title || ('@' + handle),
      previewable: hasHistory && posts > 0,
      postCount: posts,
      docCount: docs,
    };
  }

  async function searchWikisource(q, opts) {
    const o = opts || {};
    const query = cleanSearchTitle(q || '');
    if (!query && !o.browseTop) return [];
    const reqLang = o.lang ? o.lang : (query ? (isArabicText(query) ? 'ar' : 'en') : 'ar');
    const lg = reqLang === 'ar' ? 'ar' : 'en';
    const effQuery = query || (lg === 'ar' ? 'ديوان OR كتاب OR رسالة OR مقدمة' : 'novel OR poems OR history');
    if (!query) {
      return cachedOpenFetch('ws_top_' + lg, () => searchWikisource(effQuery, { lang: lg }));
    }
    const host = lg + '.wikisource.org';
    const u = 'https://' + host + '/w/api.php?action=query&list=search&srsearch='
      + encodeURIComponent(effQuery) + '&srnamespace=0&srlimit=10&format=json';
    const r = await KTB.http(u);
    if (r.code !== 200) return [];
    let hits = [];
    try { hits = JSON.parse(r.body).query.search || []; } catch (_) { return []; }
    const seen = new Set();
    const out = [];
    for (const h of hits) {
      const rawTitle = String(h.title || '').trim();
      const rootTitle = rawTitle.split('/')[0].trim();
      if (!rootTitle || seen.has(rootTitle)) continue;
      seen.add(rootTitle);
      const enc = encodeURIComponent(rootTitle.replace(/ /g, '_'));
      out.push(normBook({
        id: 'ws_' + lg + '_' + enc.slice(0, 26),
        title: rootTitle,
        author: lg === 'ar' ? 'ويكي مصدر (تراث وأدب)' : 'Wikisource Public Library',
        cover: '',
        source: lg === 'ar' ? 'ويكي مصدر' : 'Wikisource EN',
        sourceId: 'wikisource',
        lang: lg,
        format: 'pdf',
        url: 'https://' + host + '/wiki/' + enc,
        dlUrl: 'https://' + host + '/api/rest_v1/page/pdf/' + enc,
        summary: stripTags(h.snippet || ''),
        needsResolve: true,
        resolverType: 'wikisource',
        extra: { wsTitle: rootTitle, wsLang: lg },
      }));
    }
    return out;
  }

  async function resolveWikisource(book) {
    const t = (book.extra && book.extra.wsTitle) || cleanSearchTitle(book.title);
    if (!t) return { links: [] };
    const lg = (book.extra && book.extra.wsLang) || (isArabicText(t) || book.lang === 'ar' ? 'ar' : 'en');
    const host = lg === 'ar' ? 'ar.wikisource.org' : 'en.wikisource.org';
    const srcLabel = lg === 'ar' ? 'ويكي مصدر العربية' : 'Wikisource EN';
    const enc = encodeURIComponent(t.replace(/ /g, '_'));
    return {
      links: [
        {
          label: 'تحميل PDF مباشر — ' + srcLabel + ' (' + t + ')',
          format: 'pdf',
          source: srcLabel,
          url: 'https://' + host + '/api/rest_v1/page/pdf/' + enc,
          referer: 'https://' + host + '/wiki/' + enc,
        },
        {
          label: 'قراءة النص الكامل على ' + srcLabel,
          format: 'html',
          kind: 'external',
          source: srcLabel,
          url: 'https://' + host + '/wiki/' + enc,
        },
      ],
    };
  }

  async function searchHindawiHttp(q, opts) {
    const o = opts || {};
    const query = cleanSearchTitle(q || '');
    if (!query) {
      if (o.browseTop) {
        return cachedOpenFetch('hindawi_top', () =>
          searchArchive('', {
            rawQuery: 'mediatype:texts AND (hindawi OR "مؤسسة هنداوي") AND -access-restricted-item:true',
            label: 'مؤسسة هنداوي',
            rows: 20,
          }).then(list => (Array.isArray(list) ? list : []).map(b => Object.assign({}, b, {
            source: 'مؤسسة هنداوي',
            sourceId: 'hindawi',
          })))
        );
      }
      return [];
    }
    const archHindawiRaw = 'mediatype:texts AND (hindawi OR "هنداوي" OR "مؤسسة هنداوي") AND (' + buildArchiveBookExpr(query) + ') AND -access-restricted-item:true';
    const archHindawi = await searchArchive(query, { rawQuery: archHindawiRaw, label: 'مؤسسة هنداوي (الأرشيف)', rows: 8 }).catch(() => []);
    return (Array.isArray(archHindawi) ? archHindawi : []).filter(b => b && isStrictSameBook(query, b.title));
  }

  async function resolveHindawi(book) {
    if (!book || (!book.url && !book.title)) return { links: [] };
    const isHindawiUrl = /hindawi\.org/i.test(book.url || '');
    const cleanT = cleanSearchTitle(book.title || '', book.author || '');
    const [r, archHits] = await Promise.all([
      isHindawiUrl ? withTimeout(KTB.http(book.url, { timeoutMs: 3800 }), 4000, { code: 0, body: '' }) : Promise.resolve({ code: 0, body: '' }),
      cleanT ? withTimeout(searchArchive(cleanT, { arabicOnly: true, label: 'مؤسسة هنداوي (الأرشيف)', rows: 5 }), 5500, []) : Promise.resolve([]),
    ]);
    const links = [];
    const seen = new Set();
    let cover = '';
    let summary = '';
    if (r && r.code === 200 && r.body) {
      const doc = parseDoc(r.body);
      doc.querySelectorAll('a[href*=".pdf"], a[href*=".epub"], a[href*=".kfx"], a[href*="downloads.hindawi.org"]').forEach((a) => {
        const u = absUrl(book.url, a.getAttribute('href') || '');
        if (!u || seen.has(u)) return;
        seen.add(u);
        const low = u.toLowerCase();
        const fmt = low.includes('.epub') ? 'epub' : (low.includes('.kfx') ? 'azw3' : 'pdf');
        links.push({
          label: 'تنزيل طبعة هنداوي (' + fmt.toUpperCase() + ')',
          format: fmt,
          source: 'مؤسسة هنداوي',
          url: u,
          referer: book.url,
        });
      });
      const covEl = doc.querySelector('.bookCover img, img[src*="/books/"]');
      cover = covEl ? absUrl(book.url, covEl.getAttribute('src') || '') : '';
      const sumEl = doc.querySelector('.summary, #book_synopsis, p');
      summary = sumEl ? stripTags(sumEl.textContent) : '';
    }
    if (Array.isArray(archHits) && archHits.length) {
      const matched = archHits.filter(c => c && (isStrictSameBook(book.title || cleanT, c.title, book.author, c.author, '') || titleMatchesCandidate(cleanT, c.title)));
      const resolvedArch = await Promise.all(
        (matched.length ? matched : archHits).slice(0, 2).map(c => resolveArchive(c.extra && c.extra.iaId, cleanT).catch(() => []))
      );
      resolvedArch.flat().forEach((l) => {
        if (!l || !l.url || seen.has(l.url)) return;
        seen.add(l.url);
        links.push(Object.assign({}, l, { source: 'مؤسسة هنداوي (أرشيف مباشر)' }));
      });
    }
    if (KTB.isAndroid() && isHindawiUrl && !links.some(l => l && !l.kind)) {
      links.push({
        label: 'تحميل مباشر عبر صفحة هنداوي (PDF / EPUB)',
        format: (book.format || 'pdf').split(/[\/,|]/)[0].trim() || 'pdf',
        kind: 'webview_dl',
        engId: 'hindawi',
        source: 'مؤسسة هنداوي',
        url: book.url,
        dlScript: WEB_ENGINES.hindawi.dlScript,
      });
    }
    return { links, cover, summary };
  }

  function extractDriveDirectUrl(url) {
    const m = String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]{15,})/);
    if (!m) return '';
    return 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download&confirm=t';
  }

  function extractDropboxDirectUrl(url) {
    const u = String(url || '').trim();
    if (!/dropbox\.com\/(s|scl\/fi)\//i.test(u)) return '';
    if (/[?&]dl=1\b/i.test(u)) return u;
    if (/[?&]dl=0\b/i.test(u)) return u.replace(/([?&])dl=0\b/i, '$1dl=1');
    return u + (u.includes('?') ? '&' : '?') + 'dl=1';
  }

  function extractPixeldrainDirectUrl(url) {
    const m = String(url || '').match(/pixeldrain\.com\/u\/([a-zA-Z0-9_-]{6,})/i);
    return m ? ('https://pixeldrain.com/api/file/' + m[1] + '?download') : '';
  }

  function extractTelegramDeepPost(href, selfPostUrl) {
    const m = String(href || '').match(/^https?:\/\/(?:t\.me|telegram\.me)\/(?:s\/)?([a-zA-Z0-9_]{4,32})\/(\d+)(?:[?#]|$)/i);
    if (!m) return '';
    const h = m[1];
    if (/^(?:share|iv|joinchat|addstickers|proxy|socks|bg)$/i.test(h)) return '';
    const norm = 'https://t.me/' + h + '/' + m[2];
    if (selfPostUrl && norm.toLowerCase() === String(selfPostUrl).split('?')[0].toLowerCase()) return '';
    return norm;
  }

  async function resolveMediaFireDirect(url) {
    let cleanUrl = String(url || '').trim().replace(/^http:\/\/(?:www\.)?mediafire\.com/i, 'https://www.mediafire.com');
    if (!cleanUrl) return '';
    if (/^https?:\/\/download\d*\.mediafire\.com\//i.test(cleanUrl)) return cleanUrl;
    const mfHdrs = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
      Referer: 'https://www.mediafire.com/',
    };
    const r = await withTimeout(KTB.http(cleanUrl, { headers: mfHdrs, timeoutMs: 8000 }), 8500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return '';
    const m = r.body.match(/href=["'](https?:\/\/download\d*\.mediafire\.com\/[^"']+)["']/i)
      || r.body.match(/id=["']downloadButton["'][^>]*href=["'](https?:\/\/[^"']+)["']/i);
    if (m && m[1]) return m[1].replace(/&amp;/g, '&');
    const scrM = r.body.match(/data-scrambled-url=["']([A-Za-z0-9+/=]{24,})["']/i);
    if (scrM && scrM[1]) {
      try {
        const decoded = atob(scrM[1]);
        if (/^https?:\/\//i.test(decoded)) return decoded;
      } catch (_) {}
    }
    return '';
  }

  async function fetchTelegramPostEmbed(postUrl) {
    if (!/^https?:\/\/t\.me\/[^/]+\/\d+/i.test(String(postUrl || ''))) {
      return { links: [], cover: '', docName: '' };
    }
    const embedUrl = postUrl.split('?')[0] + '?embed=1&mode=tme';
    const r = await KTB.http(embedUrl).catch(() => ({ code: 0, body: '' }));
    if (r.code !== 200 || !r.body) return { links: [], cover: '', docName: '' };
    const doc = parseDoc(r.body);
    const links = [];
    doc.querySelectorAll('.tgme_widget_message_text a[href], .tgme_widget_message_inline_keyboard a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('?q=')) return;
      const deepPost = extractTelegramDeepPost(href, postUrl);
      if (deepPost) {
        if (!links.includes(deepPost)) links.push(deepPost);
      } else if (!/t\.me\/|telegram\.me\//i.test(href) && !links.includes(href)) {
        links.push(href);
      }
    });
    let cover = '';
    const photoEl = doc.querySelector('.tgme_widget_message_photo_wrap');
    if (photoEl) {
      const pm = (photoEl.getAttribute('style') || '').match(/url\(['"]?([^'")]+)['"]?\)/i);
      if (pm && pm[1] && !pm[1].includes('telegram.org/img/emoji')) {
        cover = pm[1].startsWith('//') ? ('https:' + pm[1]) : pm[1];
      }
    }
    const dt = doc.querySelector('.tgme_widget_message_document_title');
    const docName = dt ? stripTags(dt.textContent) : '';
    return { links, cover, docName };
  }

  function cleanTelegramDocTitle(docName, fallbackTitle) {
    let s = String(docName || '')
      .replace(/\.(pdf|epub|azw3|mobi|fb2|cbz|cbr|txt)$/i, '')
      .replace(/[_]+/g, ' ')
      .replace(/\.+/g, ' ')
      .replace(/@[\w_]+/g, ' ')
      .replace(/[\[\(][^\]\)]*(?:مكتب[ةه]|قنا[ةه]|حصريا|نسخ[ةه]|رابط|pdf|epub)[^\]\)]*[\]\)]/gi, ' ')
      .replace(/(?:\s+[-–—]\s+|\s+(?:للكاتب|للمؤلف|تأليف|بقلم|ترجمة\s+لـ|لـ\s+د\.?|لـ\s+)).*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    const withoutLead = s.replace(/^(?:رواية|كتاب|تحميل)\s+(.{3,})$/i, '$1').trim();
    if (withoutLead.length >= 3) s = withoutLead;
    if (s.length >= 2) return s;
    return String(fallbackTitle || '')
      .replace(/(?:\s+[-–—]\s+|\s+(?:للكاتب|للمؤلف|تأليف|بقلم|لـ\s+د\.?|لـ\s+)).*$/i, '')
      .trim();
  }

  async function findDirectMirrorsForTelegramDoc(title, docName, lang, authorHint) {
    const cleanFromDoc = cleanTelegramDocTitle(docName, '');
    const rawTarget = cleanFromDoc || cleanTelegramDocTitle('', title);
    const q = cleanSearchTitle(rawTarget, authorHint);
    if (!q || q.length < 2) return [];
    const engPart = rawTarget.includes('—') ? rawTarget.split('—').slice(1).join(' ').trim() : '';
    const altEng = engPart && !isArabicText(engPart) ? engPart : '';
    const strictFilter = (c) => c && isStrictSameBook(rawTarget, c.title, authorHint || '', c.author, altEng);
    const lenientFilter = (c) => c && (strictFilter(c) || titleMatchesCandidate(q, c.title));
    const pickMatched = (list) => {
      const arr = Array.isArray(list) ? list : [];
      const s = arr.filter(strictFilter);
      const l = arr.filter(c => !strictFilter(c) && lenientFilter(c));
      return s.concat(l).slice(0, 2);
    };
    const isAr = lang === 'ar' || isArabicText(q);
    const jobs = [];
    if (isAr) {
      jobs.push(
        withTimeout(search8gharb(q, { priority: 'high', tag: 'modal' }).then(list => Promise.all(pickMatched(list).map(c => resolve8gharb(c).then(r => (r.links || []).map(l => Object.assign({ source: 'قهوة 8 غرب (بديل مباشر)' }, l)))))), 5000, []).catch(() => []),
        withTimeout(searchFoulabook(q).then(list => Promise.all(pickMatched(list).map(c => resolveFoulabook(c).then(r => (r.links || []).map(l => Object.assign({ source: 'فولة بوك (بديل مباشر)' }, l)))))), 4800, []).catch(() => []),
        withTimeout(searchAlukah(q).then(list => Promise.all(pickMatched(list).map(c => resolveAlukah(c).then(r => (r.links || []).map(l => Object.assign({ source: 'مكتبة الألوكة (بديل مباشر)' }, l)))))), 4800, []).catch(() => []),
        withTimeout(searchAlarabimag(q).then(list => Promise.all(pickMatched(list).map(c => resolveAlarabimag(c).then(r => (r.links || []).map(l => Object.assign({ source: 'مجلة العرب (بديل مباشر)' }, l)))))), 4800, []).catch(() => []),
        withTimeout(searchHindawiHttp(q).then(list => Promise.all(pickMatched(list).map(c => (c.resolverType === 'archive' ? resolveArchive(c.extra.iaId, q) : resolveHindawi(c)).then(r => (Array.isArray(r) ? r : (r.links || [])).map(l => Object.assign({ source: 'مؤسسة هنداوي (بديل مباشر)' }, l)))))), 4800, []).catch(() => []),
        withTimeout(searchArchive(q, { arabicOnly: false, rows: 6 }).then(list => Promise.all(pickMatched(list).map(c => resolveArchive(c.extra && c.extra.iaId, q).then(r => r.map(l => Object.assign({ source: 'الأرشيف (بديل مباشر)' }, l)))))), 5000, []).catch(() => []),
        withTimeout(tryFastNoorSearchHttp(rawTarget, authorHint || '', altEng).then((pickedNoor) => {
          if (pickedNoor && pickedNoor.url && WEB_ENGINES.noorbook) {
            return [{
              label: 'تحميل مباشر (' + String(pickedNoor.format || 'PDF').toUpperCase() + ')',
              format: pickedNoor.format || 'pdf',
              kind: 'webview_dl',
              engId: 'noorbook',
              source: 'مكتبة نور',
              url: pickedNoor.url,
              dlScript: WEB_ENGINES.noorbook.dlScript,
            }];
          }
          return [];
        }), 3800, []).catch(() => []),
      );
    } else {
      const enQ = altEng || q;
      jobs.push(
        withTimeout(searchArchive(enQ, { arabicOnly: false, rows: 6 }).then(list => Promise.all(pickMatched(list).map(c => resolveArchive(c.extra && c.extra.iaId, enQ).then(r => r.map(l => Object.assign({ source: 'الأرشيف (بديل مباشر)' }, l)))))), 5000, []).catch(() => []),
        withTimeout(searchLibgen(enQ, { priority: 'high', tag: 'modal' }).then(list => Promise.all(pickMatched(list).map(c => resolveLibgen(c).then(r => (r.links || []).map(l => Object.assign({ source: 'LibGen (بديل مباشر)' }, l)))))), 5000, []).catch(() => []),
        withTimeout(searchPdfRoom(enQ).then(list => Promise.all(pickMatched(list).map(c => resolvePdfRoom(c).then(r => (r.links || []).filter(l => l && l.url))))), 4500, []).catch(() => []),
        withTimeout(searchEbookHunter(enQ).then(list => Promise.all(pickMatched(list).map(c => resolveEbookHunter(c).then(r => (r.links || []).filter(l => l && l.url && !l.kind))))), 4500, []).catch(() => []),
        withTimeout(searchGutendex(enQ).then(list => pickMatched(list).filter(x => x && x.dlUrl).map(x => ({ label: x.title + ' (' + String(x.format || 'EPUB').toUpperCase() + ')', format: x.format || 'epub', source: 'Project Gutenberg', url: x.dlUrl, referer: x.url }))), 4200, []).catch(() => []),
        withTimeout(searchStandardEbooks(enQ).then(list => pickMatched(list).filter(x => x && x.dlUrl).map(x => ({ label: x.title + ' (Standard Ebooks)', format: x.format || 'epub', source: 'Standard Ebooks', url: x.dlUrl, referer: x.url }))), 4200, []).catch(() => []),
      );
    }
    const settled = await Promise.all(jobs);
    const flat = settled.flat(2).filter(l => l && l.url && l.kind !== 'external');
    const directFirst = flat.filter(l => !l.kind);
    const webFallback = flat.filter(l => l.kind === 'webview_dl');
    return [...directFirst, ...webFallback];
  }

  async function resolveKetabpedia(pageUrl) {
    const r = await KTB.http(pageUrl).catch(() => ({ code: 0, body: '' }));
    if (r.code !== 200) return [];
    const doc = parseDoc(r.body);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const low = href.toLowerCase();
      let direct = extractDriveDirectUrl(href);
      let fmt = low.includes('.epub') ? 'epub' : (low.includes('.azw3') ? 'azw3' : 'pdf');
      let label = stripTags(a.textContent) || 'رابط تحميل من Ketabpedia';
      if (direct) {
        if (seen.has(direct)) return;
        seen.add(direct);
        out.push({ label: label + ' (Google Drive مباشر)', format: fmt, source: 'Ketabpedia / Drive', url: direct, referer: pageUrl });
      } else if (/\.(pdf|epub|azw3|mobi)(\?|$)/i.test(low)) {
        const abs = absUrl(pageUrl, href);
        if (seen.has(abs)) return;
        seen.add(abs);
        out.push({ label, format: fmt, source: 'Ketabpedia', url: abs, referer: pageUrl });
      }
    });
    return out.slice(0, 4);
  }

  const tgSearchCache = new Map();
  const TG_SEARCH_CACHE_TTL = 5 * 60 * 1000;
  const tgWebDiscoverCache = new Map();
  const TG_WEB_DISCOVER_TTL = 10 * 60 * 1000;
  const TG_BLOCKED_HANDLES = /^(?:share|iv|joinchat|addstickers|proxy|socks|bg|telegram|durov|contest|wallet|premium)$/i;

  async function discoverOpenTelegramChannels(query, signal) {
    const cleanQ = String(query || '').trim();
    if (!cleanQ || cleanQ.length < 4 || (!cleanQ.includes(' ') && cleanQ.length < 5)) return [];
    if (isAdultQuery(cleanQ)) return [];
    const ck = cleanQ.toLowerCase();
    const cached = tgWebDiscoverCache.get(ck);
    if (cached && (Date.now() - cached.at) < TG_WEB_DISCOVER_TTL) {
      return cached.handles.slice();
    }
    const u = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent('site:t.me/s "' + cleanQ + '" pdf');
    const r = await withTimeout(KTB.http(u, { timeoutMs: 3200, signal, priority: 'low' }), 3400, { code: 0, body: '' });
    if (!r || r.code !== 200 || !r.body) return [];
    let body = String(r.body);
    try { body = decodeURIComponent(body.replace(/\+/g, ' ')); } catch (_) { }
    const out = [];
    const seen = new Set();
    const re = /https?:\/\/t\.me\/s\/([a-zA-Z0-9_]{4,32})/gi;
    let m;
    while ((m = re.exec(body)) !== null && out.length < 4) {
      const h = m[1];
      const hl = h.toLowerCase();
      if (TG_BLOCKED_HANDLES.test(h) || seen.has(hl) || isAdultQuery(h)) continue;
      seen.add(hl);
      out.push(h);
    }
    if (tgWebDiscoverCache.size >= 50) {
      const firstKey = tgWebDiscoverCache.keys().next().value;
      if (firstKey !== undefined) tgWebDiscoverCache.delete(firstKey);
    }
    tgWebDiscoverCache.set(ck, { at: Date.now(), handles: out });
    return out.slice();
  }

  async function searchTelegramChannels(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(q || '').trim();
    const query = cleanSearchTitle(rawQ);
    const browseLatest = !!o.fallbackLatest || !query || (o.cat === 'comics_manga' && isGenericComicQuery(rawQ));
    if (!query && !o.fallbackLatest) return [];
    const langHint = o.lang || (query ? (isArabicText(query) ? 'ar' : 'en') : 'ar');
    const channels = Array.isArray(o.channels) && o.channels.length
      ? o.channels.map(sanitizeTelegramHandle).filter(Boolean)
      : getSearchableTelegramChannels(o.cat, langHint).slice(0, o.maxChannels || 12);
    if (!channels.length) return [];

    const cacheKey = [o.sourceId || 'tg', o.cat || '', langHint, query || '__latest__', channels.join(',')].join('|');
    if (!o.noCache) {
      const cached = tgSearchCache.get(cacheKey);
      if (cached && (Date.now() - cached.at) < TG_SEARCH_CACHE_TTL) {
        return cached.items.slice();
      }
    }

    const limitPerCh = o.limitPerCh || 4;
    const reqTimeout = Math.min(o.timeoutMs || 3600, 4200);

    const fetchChannel = async (ch) => {
      const searchU = query
        ? ('https://t.me/s/' + encodeURIComponent(ch) + '?q=' + encodeURIComponent(query))
        : ('https://t.me/s/' + encodeURIComponent(ch));
      const r = await withTimeout(KTB.http(searchU, { timeoutMs: reqTimeout, signal: o.signal, tag: o.tag || '', priority: o.priority || 'normal' }), reqTimeout + 400, { code: 0, body: '' });
      const collectFromBody = (htmlBody) => {
        const doc = parseDoc(htmlBody);
        const rawWraps = Array.from(doc.querySelectorAll('.tgme_widget_message_wrap'));
        if (!rawWraps.length) return [];
        const scoreWrap = (w) => {
          if (!w) return 0;
          let sc = 0;
          if (w.querySelector('.tgme_widget_message_document_title')) sc += 4;
          const hasExt = Array.from(w.querySelectorAll('a[href]')).some(a => {
            const h = a.getAttribute('href') || '';
            return h && !h.startsWith('?q=') && (!h.includes('t.me/') || !!extractTelegramDeepPost(h, ''));
          });
          if (hasExt) sc += 2;
          return sc;
        };
        const wraps = rawWraps.sort((a, b) => scoreWrap(b) - scoreWrap(a));
        const resList = [];
        for (const w of wraps) {
          if (resList.length >= limitPerCh) break;
          const msgEl = w.querySelector('.tgme_widget_message');
          const postAttr = (msgEl && msgEl.getAttribute('data-post')) || '';
          const postUrl = postAttr ? ('https://t.me/' + postAttr) : ('https://t.me/s/' + ch);

          const docTitleEl = w.querySelector('.tgme_widget_message_document_title');
          const docExtraEl = w.querySelector('.tgme_widget_message_document_extra');
          const textEl = w.querySelector('.tgme_widget_message_text');
          const docName = docTitleEl ? stripTags(docTitleEl.textContent) : '';
          const docSize = docExtraEl ? stripTags(docExtraEl.textContent) : '';
          const rawHtml = textEl ? String(textEl.innerHTML || textEl.textContent || '') : '';
          const lineText = stripTags(rawHtml.replace(/<br\s*\/?>/gi, '\n'));
          const rawText = textEl ? stripTags(textEl.textContent) : '';

          const extLinks = [];
          w.querySelectorAll('.tgme_widget_message_text a[href], a.tgme_widget_message_link_preview[href], .tgme_widget_message_inline_keyboard a[href]').forEach((a) => {
            const href = a.getAttribute('href') || '';
            if (!href || href.startsWith('?q=')) return;
            const deepPost = extractTelegramDeepPost(href, postUrl);
            if (deepPost) {
              if (!extLinks.includes(deepPost)) extLinks.push(deepPost);
            } else if (!/t\.me\/|telegram\.me\//i.test(href) && !extLinks.includes(href)) {
              extLinks.push(href);
            }
          });

          const alphaCount = (rawText.match(/[\u0600-\u06FFa-zA-Z]/g) || []).length;
          if (!docName && !extLinks.length && alphaCount < 12) continue;

          let cover = '';
          const photoEl = w.querySelector('.tgme_widget_message_photo_wrap');
          if (photoEl) {
            const st = photoEl.getAttribute('style') || '';
            const pm = st.match(/url\(['"]?([^'")]+)['"]?\)/i);
            if (pm && pm[1] && !pm[1].includes('telegram.org/img/emoji')) {
              cover = pm[1].startsWith('//') ? ('https:' + pm[1]) : pm[1];
            }
          }

          let author = '';
          const am = lineText.match(/(?:للكاتب|للمؤلف|تأليف|بقلم|للدكتور|لـ\s+د\.?|لـ\s+)\s*[:\-]?\s*([^\n،.]{3,35})/);
          if (am && am[1]) author = stripTags(am[1]).replace(/https?:\/\/\S+/gi, '').trim();

          let title = cleanTelegramDocTitle(docName, '');
          if (!title) {
            const lines = lineText.split(/\r?\n/).map(s => s.replace(/https?:\/\/\S+/gi, '').replace(/@[\w_]+/g, '').trim()).filter(Boolean);
            title = (lines[0] || rawText.replace(/https?:\/\/\S+/gi, '')).replace(/^(?:رواية|كتاب|تحميل)\s*[:\-]?\s*/i, '').slice(0, 90);
          }
          const trailingAuthM = title.match(/(?:\s+[-–—]\s+|\s+(?:للكاتب|للمؤلف|تأليف|بقلم|ترجمة\s+لـ|لـ\s+د\.?|لـ\s+))([^\n]{3,40})$/i);
          if (trailingAuthM) {
            if (!author) author = trailingAuthM[1].trim();
            title = title.slice(0, trailingAuthM.index).trim();
          }
          title = title.replace(/^(?:مجموع[ةه]\s+قصصي[ةه]|تحميل|رابط)\s*$/i, '').trim();
          if (!title || title.length < 2) continue;

          const extMatch = docName.match(/\.(pdf|epub|azw3|mobi|fb2|cbz|cbr|txt)$/i);
          const fmt = extMatch ? extMatch[1].toLowerCase() : (o.defaultFormat || 'pdf');
          const cleanDocTitle = cleanTelegramDocTitle(docName, title);

          resList.push(normBook({
            id: 'tg_' + postAttr.replace(/[^a-z0-9]/gi, '_'),
            title,
            author,
            cover,
            source: 'تيليجرام @' + ch,
            sourceId: o.sourceId || 'telegram',
            cat: o.cat || '',
            isComic: Boolean(o.cat === 'comics_manga' || fmt === 'cbz' || fmt === 'cbr'),
            lang: isArabicText(title + ' ' + rawText) ? 'ar' : 'en',
            format: fmt,
            size: docSize,
            url: postUrl,
            summary: rawText.slice(0, 260),
            needsResolve: true,
            resolverType: 'telegram',
            extra: { postUrl, channel: ch, docName, cleanDocTitle, docSize, extLinks },
          }));
        }
        return resList;
      };

      let found = (r && r.code === 200 && r.body) ? collectFromBody(r.body) : [];
      if (o.fallbackLatest === true && query) {
        const hasDownloadable = found.some(x => x && x.extra && (x.extra.docName || (x.extra.extLinks && x.extra.extLinks.length)));
        if (!hasDownloadable) {
          const fbU = 'https://t.me/s/' + encodeURIComponent(ch);
          const fbR = await withTimeout(KTB.http(fbU, { timeoutMs: reqTimeout, signal: o.signal, tag: o.tag || '', priority: o.priority || 'normal' }), reqTimeout + 400, { code: 0, body: '' });
          if (fbR && fbR.code === 200 && fbR.body) {
            const fbFound = collectFromBody(fbR.body);
            if (fbFound.length) found = fbFound;
          }
        }
      }
      return found;
    };

    const canDiscoverOpen = !Array.isArray(o.channels) && !o.fallbackLatest && query && o.cat !== 'comics_manga';
    const discoverPromise = canDiscoverOpen
      ? discoverOpenTelegramChannels(query, o.signal).catch(() => [])
      : Promise.resolve([]);

    const wave1 = channels.slice(0, 6);
    const wave1Nested = await Promise.all(wave1.map(fetchChannel));
    const wave1Items = wave1Nested.flat().filter(isGenuineBookItem);

    const wave1StrongMatches = query
      ? wave1Items.filter(it => it && (titleMatchesCandidate(query, it.title) || (it.extra && it.extra.docName))).length
      : wave1Items.length;

    let extraNested = [];
    if (!(o.tag === 'modal' && wave1StrongMatches >= 4)) {
      const queriedSet = new Set(wave1.map(c => c.toLowerCase()));
      const wave2List = [];
      for (const ch of channels.slice(6)) {
        if (!queriedSet.has(ch.toLowerCase())) {
          queriedSet.add(ch.toLowerCase());
          wave2List.push(ch);
        }
      }
      const discovered = await withTimeout(discoverPromise, 600, []);
      if (Array.isArray(discovered)) {
        for (const dh of discovered) {
          if (wave2List.length >= 18) break;
          if (dh && !queriedSet.has(dh.toLowerCase())) {
            queriedSet.add(dh.toLowerCase());
            wave2List.push(dh);
          }
        }
      }
      for (let i = 0; i < wave2List.length; i += 6) {
        if (o.signal && o.signal.aborted) break;
        const batch = wave2List.slice(i, i + 6);
        const batchRes = await Promise.all(batch.map(fetchChannel));
        extraNested = extraNested.concat(batchRes);
      }
    }

    const rawAll = wave1Items.concat(extraNested.flat().filter(isGenuineBookItem));
    const dedup = [];
    const seenPosts = new Set();
    for (const item of rawAll) {
      if (!item || isAdultOrNsfwContent(item)) continue;
      const pk = (item.url || '') + '|' + normalizeText(item.title || '') + '|' + ((item.extra && item.extra.channel) || '');
      if (seenPosts.has(pk)) continue;
      seenPosts.add(pk);
      dedup.push(item);
    }

    if (!o.noCache && dedup.length) {
      if (tgSearchCache.size >= 60) {
        const firstKey = tgSearchCache.keys().next().value;
        if (firstKey !== undefined) tgSearchCache.delete(firstKey);
      }
      tgSearchCache.set(cacheKey, { at: Date.now(), items: dedup.slice() });
    }
    return dedup;
  }

  async function resolveTelegramPost(book, opts) {
    const ex = book.extra || {};
    let cover = book.cover || '';
    const rawExtLinks = Array.isArray(ex.extLinks) ? ex.extLinks.slice() : [];
    let docName = ex.docName || '';
    let docSize = ex.docSize || '';
    let targetPostUrl = ex.postUrl || '';

    if (ex.postUrl) {
      const emb = await withTimeout(fetchTelegramPostEmbed(ex.postUrl), 4500, { links: [], cover: '', docName: '' });
      if (emb.cover && !cover) cover = emb.cover;
      if (emb.docName && !docName) docName = emb.docName;
      (emb.links || []).forEach((u) => { if (!rawExtLinks.includes(u)) rawExtLinks.push(u); });
    }

    const deepTgPosts = [];
    const nonTgExtLinks = [];
    rawExtLinks.forEach((u) => {
      const dp = extractTelegramDeepPost(u, ex.postUrl);
      if (dp) {
        if (!deepTgPosts.includes(dp)) deepTgPosts.push(dp);
      } else if (!nonTgExtLinks.includes(u)) {
        nonTgExtLinks.push(u);
      }
    });

    if (deepTgPosts.length && !(opts && opts._hop)) {
      const deepRes = await Promise.allSettled(
        deepTgPosts.slice(0, 2).map(dp => withTimeout(fetchTelegramPostEmbed(dp), 3200, { links: [], cover: '', docName: '' }))
      );
      deepRes.forEach((s, i) => {
        if (s.status !== 'fulfilled' || !s.value) return;
        const val = s.value;
        if (val.cover && !cover) cover = val.cover;
        if (val.docName) {
          if (!docName) docName = val.docName;
          targetPostUrl = deepTgPosts[i];
        }
        (val.links || []).forEach((u) => {
          if (!extractTelegramDeepPost(u, deepTgPosts[i]) && !nonTgExtLinks.includes(u)) {
            nonTgExtLinks.push(u);
          }
        });
      });
    }

    const targetChM = String(targetPostUrl || '').match(/t\.me\/([^/]+)\/(\d+)/i);
    const ch = sanitizeTelegramHandle((targetChM && targetChM[1]) || ex.channel || '');
    const postId = (targetChM && targetChM[2]) || ((String(targetPostUrl || '').match(/\/(\d+)(?:[?#]|$)/) || [])[1] || '');

    const links = await resolveCandidateUrls(nonTgExtLinks, {
      sourcePrefix: 'تيليجرام @' + (ex.channel || ch || 'Telegram'),
      referer: targetPostUrl || ex.postUrl || book.url,
      format: book.format || 'pdf',
      title: book.title,
    });
    const seenUrls = new Set(links.map(l => l.url));

    // Only query fallback mirrors when opened standalone (aggregateBookLinks already runs all mirrors in parallel)
    if (!links.length && !(opts && opts.skipFallbackMirrors)) {
      const mirrors = await withTimeout(findDirectMirrorsForTelegramDoc(book.title, docName, book.lang), 5000, []);
      mirrors.forEach((m) => {
        if (!m || !m.url || seenUrls.has(m.url)) return;
        seenUrls.add(m.url);
        links.push(m);
      });
    }

    // Never emit external t.me redirects; always provide in-app direct download or stream
    const mtCfg = getMtprotoConfig();
    if (!links.length && ch && postId) {
      if (mtCfg.url) {
        const tok = mtCfg.token ? ('&token=' + encodeURIComponent(mtCfg.token)) : '';
        links.push({
          label: docName
            ? ('تحميل مباشر: ' + docName + (docSize ? ' (' + docSize + ')' : ''))
            : ('تحميل مباشر من قناة @' + ch),
          format: book.format || 'pdf',
          size: docSize,
          source: 'تيليجرام @' + (ex.channel || ch),
          url: mtCfg.url + '/stream?peer=' + encodeURIComponent(ch) + '&msg_id=' + encodeURIComponent(postId) + tok,
        });
      } else if (KTB.isAndroid()) {
        links.push({
          label: docName
            ? ('تحميل مباشر: ' + docName + (docSize ? ' (' + docSize + ')' : ''))
            : ('تحميل مباشر من تيليجرام @' + ch),
          format: book.format || 'pdf',
          size: docSize,
          kind: 'tg_direct',
          channel: ch,
          postId,
          docName,
          postUrl: targetPostUrl || ex.postUrl,
          source: 'تيليجرام @' + (ex.channel || ch),
          url: targetPostUrl || ex.postUrl || ('tg://direct/' + ch + '/' + postId),
        });
      }
    }
    return { links, cover };
  }

  function cleanPagesCount(val) {
    const n = parseInt(String(val || '').replace(/[^\d]/g, ''), 10);
    return n >= 8 && n <= 12000 ? String(n) : '';
  }

  async function resolveBookPageCount(book) {
    const existing = cleanPagesCount(book && book.pages);
    if (existing) return existing;
    const title = cleanSearchTitle((book && book.title) || '');
    if (!title || title.length < 2) return '';
    const cleanAuth = cleanAuthorName((book && book.author) || '');
    const gbQ = encodeURIComponent(title + (cleanAuth && cleanAuth !== 'مؤلف غير محدد' ? ' ' + cleanAuth : ''));
    const [gbRes, olRes] = await Promise.all([
      KTB.http('https://www.googleapis.com/books/v1/volumes?q=' + gbQ + '&maxResults=4&fields=items(volumeInfo(title,pageCount))').catch(() => ({ code: 0 })),
      KTB.http('https://openlibrary.org/search.json?q=' + encodeURIComponent(title) + '&limit=3&fields=title,number_of_pages_median').catch(() => ({ code: 0 })),
    ]);
    if (gbRes && gbRes.code === 200 && gbRes.body) {
      try {
        const items = JSON.parse(gbRes.body).items || [];
        for (const it of items) {
          const vi = it && it.volumeInfo;
          const pg = cleanPagesCount(vi && vi.pageCount);
          if (pg && (!vi.title || titleMatchesCandidate(title, vi.title))) return pg;
        }
        for (const it of items) {
          const pg = cleanPagesCount(it && it.volumeInfo && it.volumeInfo.pageCount);
          if (pg) return pg;
        }
      } catch (_) { }
    }
    if (olRes && olRes.code === 200 && olRes.body) {
      try {
        const docs = JSON.parse(olRes.body).docs || [];
        for (const d of docs) {
          const pg = cleanPagesCount(d && d.number_of_pages_median);
          if (pg && (!d.title || titleMatchesCandidate(title, d.title))) return pg;
        }
      } catch (_) { }
    }
    return '';
  }

  // ------------------------------------------------------------------ Comics Libraries (Arabic & Foreign: YSK Comics, GetComics, Archive Comics, LibGen Comics, Telegram)
  const COMIC_QUERY_RE = /(?:كوميكس|كوميك|قصص\s*مصورة|مجلة\s*(?:ميكي|ماجد|سمير|باسم|تان|لولو)|ميكي|بطوط|تان\s*تان|سمير|أستريكس|لاكي\s*لوك|باتمان|سوبرمان|سبايدر\s*مان|أيرون\s*مان|الرجل\s*الحديدي|ثور|هالك|كابتن\s*أمريكا|وندر\s*وومان|أكوامان|فلاش|جرين\s*لانترن|نايت\s*وينج|روبن|جوكر|هارلي\s*كوين|ديدبول|فينوم|وولفرين|فارس\s*القمر|دكتور\s*سترينج|أفنجرز|المنتقمون|فرقة\s*العدالة|بلاك\s*بانثر|إكس\s*من|مارفل|دي\s*سي|هيل\s*بوي|واتشمن|ساندمان|انفنسبل|مانجا|مانغا|مانهوا|مانها|ويب\s*تون|ويبتون|تاباس|ون\s*بيس|ناروتو|هجوم\s*العمالقة|دراغون\s*بول|دراجون\s*بول|ديث\s*نوت|بليتش|هنتر|القناص|قاتل\s*الشياطين|كيميتسو|جوجوتسو|بيرسيرك|مونستر|كونان|سولو\s*ليف[يي]?لينج|برج\s*الإله|قارئ\s*كل\s*شيء|فينلاند|بلو\s*لوك|بوكو\s*نو\s*هيرو|فولميتال|سلام\s*دانك|مانجا\s*ديكس|أزورا|أولمبوس|عرب\s*كوميكس|بوابة\s*الكوميكس|كوميكس\s*فيرس|comics?|comic\s*book|graphic\s*novel|webtoons?|tapas|globalcomix|comicsgate|arabcomics|comicverse|azcomics|mangadex|azoramoon|olympustaff|mangapill|batman|spider[-\s]*man|superman|iron\s*man|captain\s*america|wonder\s*woman|aquaman|flash|green\s*lantern|nightwing|harley\s*quinn|venom|moon\s*knight|doctor\s*strange|black\s*panther|marvel|dc\s*comics|x-?men|avengers|joker|daredevil|deadpool|justice\s*league|tintin|asterix|lucky\s*luke|mickey\s*mouse|donald\s*duck|scrooge|hellboy|watchmen|sandman|invincible|spawn|wolverine|one\s*piece|naruto|attack\s*on\s*titan|dragon\s*ball|death\s*note|bleach|hunter\s*x\s*hunter|demon\s*slayer|jujutsu|berserk|solo\s*leveling|omniscient\s*reader|tower\s*of\s*god|vinland\s*saga|blue\s*lock|fullmetal\s*alchemist|manga|manhwa|manhua|cbz|cbr)/i;

  const GENERIC_COMIC_RE = /^(?:كوميكس|كوميك|قصص\s*مصورة|مجلات\s*مصورة|مانجا|مانغا|مانهوا|مانها|ويبتون|مانجا\s*ومانهوا|كتب\s*مصورة|الكوميكس|comics?|comic\s*books?|graphic\s*novels?|manga|manhwa|manhua|webtoon|cbz|cbr)$/i;

  const COMIC_AR_TO_EN = [
    [/كوميكس|قصص\s*مصورة|كوميك/i, 'comics'],
    [/مانجا|مانغا/i, 'manga'],
    [/مانهوا/i, 'manhwa'],
    [/مانها/i, 'manhua'],
    [/سولو\s*ليف[يي]?لينج/i, 'solo leveling'],
    [/قارئ\s*كل\s*شيء|القارئ\s*العارف/i, 'omniscient reader'],
    [/برج\s*الإله/i, 'tower of god'],
    [/فينلاند\s*ساغا|فينلاند/i, 'vinland saga'],
    [/بلو\s*لوك/i, 'blue lock'],
    [/هنتر|القناص/i, 'hunter x hunter'],
    [/بوكو\s*نو\s*هيرو|أكاديميتي\s*للأبطال/i, 'my hero academia'],
    [/فولميتال|الخيميائي\s*المعدني/i, 'fullmetal alchemist'],
    [/سلام\s*دانك/i, 'slam dunk'],
    [/باتمان|الرجل\s*الوطواط/i, 'batman'],
    [/سبايدر\s*مان|سبايدرمان|الرجل\s*العنكبوت/i, 'spider-man'],
    [/سوبر\s*مان|سوبرمان/i, 'superman'],
    [/أيرون\s*مان|ايرون\s*مان|الرجل\s*الحديدي/i, 'iron man'],
    [/كابتن\s*أمريكا/i, 'captain america'],
    [/وندر\s*وومان|المرأة\s*الخارقة/i, 'wonder woman'],
    [/أكوامان|اكوامان/i, 'aquaman'],
    [/فلاش|البرق/i, 'flash'],
    [/نايت\s*وينج|نايتوينج/i, 'nightwing'],
    [/جوكر|الجوكر/i, 'joker'],
    [/هارلي\s*كوين/i, 'harley quinn'],
    [/فينوم/i, 'venom'],
    [/ديد\s*بول|ديدبول/i, 'deadpool'],
    [/وولفرين|ولفرين/i, 'wolverine'],
    [/دير\s*ديفيل|ديرديفيل/i, 'daredevil'],
    [/فارس\s*القمر|مون\s*نايت/i, 'moon knight'],
    [/دكتور\s*سترينج/i, 'doctor strange'],
    [/ثور/i, 'thor'],
    [/هالك|الرجل\s*الأخضر/i, 'hulk'],
    [/بلاك\s*بانثر|النمر\s*الأسود/i, 'black panther'],
    [/جرين\s*لانترن|الفانوس\s*الأخضر/i, 'green lantern'],
    [/أفنجرز|المنتقمون/i, 'avengers'],
    [/فرقة\s*العدالة|جاستس\s*ليج/i, 'justice league'],
    [/إكس\s*من|اكس\s*من|رجال\s*اكس/i, 'x-men'],
    [/مارفل/i, 'marvel'],
    [/دي\s*سي/i, 'dc comics'],
    [/تان\s*تان/i, 'tintin'],
    [/أستريكس|استريكس/i, 'asterix'],
    [/ميكي\s*ماوس|مجلة\s*ميكي|ميكي/i, 'mickey mouse'],
    [/بطوط|عم\s*دهب|العم\s*دهب/i, 'donald duck'],
    [/هيل\s*بوي/i, 'hellboy'],
    [/واتشمن|المراقبون/i, 'watchmen'],
    [/ساندمان/i, 'sandman'],
    [/انفنسبل|إنفينسيبل/i, 'invincible'],
    [/سباون/i, 'spawn'],
    [/ون\s*بيس/i, 'one piece'],
    [/ناروتو/i, 'naruto'],
    [/هجوم\s*العمالقة/i, 'attack on titan'],
    [/دراغون\s*بول|دراجون\s*بول/i, 'dragon ball'],
    [/ديث\s*نوت|مذكرة\s*الموت/i, 'death note'],
    [/بليتش/i, 'bleach'],
    [/قاتل\s*الشياطين/i, 'demon slayer'],
    [/جوجوتسو\s*كايسن|جوجوتسو/i, 'jujutsu kaisen'],
    [/بيرسيرك/i, 'berserk'],
    [/المحقق\s*كونان|كونان/i, 'detective conan'],
  ];

  const COMIC_EN_TO_AR = [
    [/\bcomics?\b|\bcomic\s*books?\b|\bgraphic\s*novels?\b/i, 'كوميكس'],
    [/\bmanga\b/i, 'مانجا'],
    [/\bmanhwa\b/i, 'مانهوا'],
    [/\bmanhua\b/i, 'مانها'],
    [/\bsolo\s*leveling\b/i, 'سولو ليفلينج'],
    [/\bomniscient\s*reader/i, 'قارئ كل شيء'],
    [/\btower\s*of\s*god\b/i, 'برج الإله'],
    [/\bvinland\s*saga\b/i, 'فينلاند ساغا'],
    [/\bblue\s*lock\b/i, 'بلو لوك'],
    [/\bhunter\s*x\s*hunter\b/i, 'هنتر'],
    [/\bfullmetal\s*alchemist\b/i, 'فولميتال الكمست'],
    [/\bbatman\b/i, 'باتمان'],
    [/\bspider[-\s]*man\b/i, 'سبايدرمان'],
    [/\bsuperman\b/i, 'سوبرمان'],
    [/\biron[-\s]*man\b/i, 'أيرون مان'],
    [/\bcaptain\s*america\b/i, 'كابتن أمريكا'],
    [/\bwonder\s*woman\b/i, 'وندر وومان'],
    [/\baquaman\b/i, 'أكوامان'],
    [/\b(?:the\s+)?flash\b/i, 'فلاش'],
    [/\bnightwing\b/i, 'نايت وينج'],
    [/\bjoker\b/i, 'جوكر'],
    [/\bharley\s*quinn\b/i, 'هارلي كوين'],
    [/\bvenom\b/i, 'فينوم'],
    [/\bdeadpool\b/i, 'ديدبول'],
    [/\bwolverine\b/i, 'وولفرين'],
    [/\bdaredevil\b/i, 'ديرديفيل'],
    [/\bmoon\s*knight\b/i, 'فارس القمر'],
    [/\bdoctor\s*strange\b/i, 'دكتور سترينج'],
    [/\bthor\b/i, 'ثور'],
    [/\bhulk\b/i, 'هالك'],
    [/\bblack\s*panther\b/i, 'بلاك بانثر'],
    [/\bgreen\s*lantern\b/i, 'جرين لانترن'],
    [/\bavengers\b/i, 'المنتقمون'],
    [/\bjustice\s*league\b/i, 'فرقة العدالة'],
    [/\bx-?men\b/i, 'اكس من'],
    [/\bmarvel\b/i, 'مارفل'],
    [/\bdc\s*comics?\b/i, 'دي سي'],
    [/\btintin\b/i, 'تان تان'],
    [/\basterix\b/i, 'أستريكس'],
    [/\bmickey(\s*mouse)?\b/i, 'ميكي'],
    [/\bdonald\s*duck\b|\buncle\s*scrooge\b/i, 'بطوط'],
    [/\bhellboy\b/i, 'هيل بوي'],
    [/\bwatchmen\b/i, 'واتشمن'],
    [/\bsandman\b/i, 'ساندمان'],
    [/\binvincible\b/i, 'انفنسبل'],
    [/\bspawn\b/i, 'سباون'],
    [/\bone\s*piece\b/i, 'ون بيس'],
    [/\bnaruto\b/i, 'ناروتو'],
    [/\battack\s*on\s*titan\b/i, 'هجوم العمالقة'],
    [/\bdragon\s*ball\b/i, 'دراغون بول'],
    [/\bdeath\s*note\b/i, 'ديث نوت'],
    [/\bbleach\b/i, 'بليتش'],
    [/\bdemon\s*slayer\b/i, 'قاتل الشياطين'],
    [/\bjujutsu\s*kaisen\b/i, 'جوجوتسو'],
    [/\bberserk\b/i, 'بيرسيرك'],
    [/\bconan\b/i, 'كونان'],
  ];

  function isComicQuery(q) {
    return false;
  }

  function isGenericComicQuery(q) {
    return GENERIC_COMIC_RE.test(String(q || '').trim());
  }

  async function resolveComicSearchTerms(q) {
    const raw = String(q || '').trim();
    if (!raw) return { arQuery: '', enQuery: '', isGeneric: false };
    const isGeneric = isGenericComicQuery(raw);
    if (isGeneric) {
      return { arQuery: 'كوميكس', enQuery: 'comics', isGeneric: true };
    }
    const qIsAr = isArabicText(raw);
    let arQuery = qIsAr ? raw : '';
    let enQuery = qIsAr ? '' : raw;
    if (qIsAr) {
      for (const [re, en] of COMIC_AR_TO_EN) {
        if (re.test(raw)) { enQuery = en; break; }
      }
      if (!enQuery) {
        try {
          const tr = await translateTextQuick(raw, 'en');
          if (tr && !isArabicText(tr)) enQuery = tr.trim();
        } catch (_) { }
      }
    } else {
      for (const [re, ar] of COMIC_EN_TO_AR) {
        if (re.test(raw)) { arQuery = ar; break; }
      }
      if (!arQuery) {
        try {
          const tr = await translateTextQuick(raw, 'ar');
          if (tr && isArabicText(tr)) arQuery = tr.trim();
        } catch (_) { }
      }
    }
    return { arQuery: arQuery || raw, enQuery: enQuery || raw, isGeneric: false };
  }

  async function searchYskComics(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawInput = String(q || '').trim();
    const query = cleanSearchTitle(rawInput) || rawInput;
    const arQuery = String(o.arQuery || (isArabicText(query) ? query : '')).trim() || query;
    const enQuery = String(o.enQuery || (!isArabicText(query) ? query : '')).trim() || query;
    const wantAr = o.lang === 'ar' || (!o.lang && isArabicText(query)) || o.lang === 'both';
    const wantEn = o.lang === 'en' || (!o.lang && !isArabicText(query)) || o.lang === 'both';

    async function fetchLocale(loc) {
      const locQ = loc === 'ar' ? arQuery : enQuery;
      const generic = isGenericComicQuery(rawInput) || isGenericComicQuery(locQ) || !!o.browseHome;
      const searchUrl = generic
        ? ('https://www.ysk-comics.com/' + loc)
        : ('https://www.ysk-comics.com/' + loc + '/search?q=' + encodeURIComponent(locQ));
      const r = await withTimeout(KTB.http(searchUrl, {
        headers: { Referer: 'https://www.ysk-comics.com/' + loc },
        signal: o.signal,
        tag: o.tag || '',
      }), 6500, { code: 0, body: '' });
      if (r.code !== 200 || !r.body) return [];
      const ldCovers = new Map();
      const ldMeta = new Map();
      const ldRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
      let ldMatch;
      while ((ldMatch = ldRe.exec(r.body)) !== null) {
        try {
          const parsed = JSON.parse(ldMatch[1]);
          const items = Array.isArray(parsed && parsed.itemListElement)
            ? parsed.itemListElement
            : (Array.isArray(parsed && parsed.mainEntity && parsed.mainEntity.itemListElement) ? parsed.mainEntity.itemListElement : []);
          items.forEach((it) => {
            const u = String(it && it.url || '');
            const sm = u.match(/\/comic\/([^/?#]+)/i);
            if (!sm) return;
            const sk = decodeURIComponent(sm[1]);
            if (it.image) ldCovers.set(sk, it.image);
            ldMeta.set(sk, it);
          });
        } catch (_) { }
      }

      const bodyIdx = r.body.indexOf('<body');
      const doc = parseDoc(bodyIdx !== -1 ? r.body.slice(bodyIdx) : r.body);
      const seen = new Set();
      const out = [];
      const prefix = '/' + loc + '/comic/';
      doc.querySelectorAll('a[href*="' + prefix + '"]').forEach((a) => {
        const href = String(a.getAttribute('href') || '').trim();
        const slugM = href.match(new RegExp('/' + loc + '/comic/([^/?#]+)'));
        if (!slugM) return;
        const slug = decodeURIComponent(slugM[1]);
        if (!slug || seen.has(slug)) return;
        const card = a.closest('div.group, article, li, div[data-v-]') || a.parentElement;
        const ld = ldMeta.get(slug);
        const rawTitle = stripTags(a.textContent || (a.getAttribute('title') || '')).trim();
        const altTitleEl = card ? card.querySelector('h2, h3, a[id="' + slug + '"], a[href="' + href + '"]') : null;
        const title = (ld && ld.name) || ((rawTitle && rawTitle.length >= 2) ? rawTitle : stripTags(altTitleEl ? altTitleEl.textContent : '').trim());
        if (!title || title.length < 2) return;
        seen.add(slug);

        const imgEl = (card && card.querySelector('img')) || a.querySelector('img');
        let cover = ldCovers.get(slug) || (imgEl ? (imgEl.getAttribute('data-src') || imgEl.getAttribute('src') || '') : '');
        if (/^data:/i.test(cover)) cover = ldCovers.get(slug) || '';
        if (cover && cover.startsWith('/')) cover = 'https://www.ysk-comics.com' + cover;
        const subP = card ? card.querySelector('p') : null;
        const rawDesc = (ld && ld.description) || (subP ? stripTags(subP.textContent).trim() : '');
        const byMatch = rawDesc.match(/(?:بواسطة|by)\s+([^•|\n]+)/i);
        const author = byMatch ? byMatch[1].trim() : (loc === 'ar' ? 'YSK Comics بالعربية' : 'YSK Comics');

        out.push(normBook({
          id: 'ysk_' + loc + '_' + slug.replace(/[^a-z0-9_-]/gi, '').slice(0, 32),
          title,
          author,
          cover,
          source: loc === 'ar' ? 'YSK Comics عربي' : 'YSK Comics',
          sourceId: 'yskcomics',
          lang: loc,
          format: 'cbz',
          url: 'https://www.ysk-comics.com' + href,
          summary: (ld && ld.genre ? (ld.genre + ' • ') : '') + (rawDesc || (loc === 'ar' ? 'سلسلة كوميكس عربية متاحة لتحميل الفصول بصيغة CBZ للقراءة أوفلاين.' : 'Comic series ready for CBZ chapter download.')),
          cat: 'comics_manga',
          isComic: true,
          needsResolve: true,
          resolverType: 'yskcomics',
          extra: { slug, comicLang: loc },
        }));
      });
      return out.filter(isGenuineBookItem).slice(0, generic ? 18 : 14);
    }

    const jobs = [];
    if (wantAr) jobs.push(fetchLocale('ar'));
    if (wantEn) jobs.push(fetchLocale('en'));
    const chunks = await Promise.all(jobs);
    return [].concat(...chunks).slice(0, 28);
  }

  function proxyWebImageIfNeeded(url, referer) {
    const u = String(url || '').trim();
    if (!u || /^data:|\/api\/download/i.test(u)) return u;
    if (typeof KTB !== 'undefined' && KTB && typeof KTB.isAndroid === 'function' && KTB.isAndroid()) return u;
    const isWeb = typeof location !== 'undefined' && /^https?:$/i.test(location.protocol);
    if (!isWeb) return u;
    if (/webtoon-phinf\.pstatic\.net|swebtoon-phinf\.pstatic\.net|cdn\.ysk-comics\.com|readdetectiveconan\.com|mangadex\.network|uploads\.mangadex\.org/i.test(u) || /^http:\/\//i.test(u)) {
      let autoRef = referer || '';
      if (!autoRef) {
        if (/mangadex\.(?:network|org)/i.test(u)) autoRef = 'https://mangadex.org/';
        else if (/readdetectiveconan\.com/i.test(u)) autoRef = 'https://mangapill.com/';
        else if (/cdn\.ysk-comics\.com/i.test(u)) autoRef = 'https://www.ysk-comics.com/';
        else if (/pstatic\.net/i.test(u)) autoRef = 'https://www.webtoons.com/';
      }
      return '/api/download?inline=1&url=' + encodeURIComponent(u) + (autoRef ? ('&referer=' + encodeURIComponent(autoRef)) : '');
    }
    return u;
  }

  async function resolveYskComic(book) {
    const slug = (book && book.extra && book.extra.slug)
      || (String((book && book.url) || '').match(/\/comic\/([^/?#]+)/i) || [])[1]
      || '';
    if (!slug) return { links: [] };
    const loc = (book && book.extra && book.extra.comicLang) || (book && book.lang === 'ar' ? 'ar' : 'en');
    const hdrs = {
      Accept: 'application/json, text/plain, */*',
      Referer: 'https://www.ysk-comics.com/',
      'X-Localization': loc,
      lang: loc,
    };
    const [detailR, chapR] = await Promise.all([
      withTimeout(KTB.http('https://api.ysk-comics.com/api/v1/comics/' + encodeURIComponent(slug), { headers: hdrs }), 5500, { code: 0 }),
      withTimeout(KTB.http('https://api.ysk-comics.com/api/v1/comics/' + encodeURIComponent(slug) + '/chapters?page=1', { headers: hdrs }), 5500, { code: 0 }),
    ]);

    let summary = '';
    let cover = '';
    try {
      if (detailR.code === 200 && detailR.body) {
        const d = JSON.parse(detailR.body).data;
        if (d) {
          if (d.description) summary = stripTags(d.description);
          if (d.image) cover = d.image;
        }
      }
    } catch (_) { }

    const links = [];
    const seenChap = new Set();
    try {
      if (chapR.code === 200 && chapR.body) {
        const parsed = JSON.parse(chapR.body);
        const list = (parsed && parsed.data && (parsed.data.data_messages || parsed.data.data || parsed.data)) || [];
        if (Array.isArray(list)) {
          list.slice(0, 40).forEach((ch, idx) => {
            if (!ch || !ch.slug || seenChap.has(ch.slug)) return;
            seenChap.add(ch.slug);
            const chTitle = stripTags(ch.name || ((book.title || 'Comic') + ' #' + (ch.rank || (idx + 1)))).trim();
            links.push({
              label: chTitle + ' — تحميل أوفلاين (CBZ)',
              dlTitle: chTitle,
              chapterSlug: ch.slug,
              format: 'cbz',
              kind: 'cbz_images',
              episodeResolver: 'yskcomics',
              source: loc === 'ar' ? 'YSK Comics عربي' : 'YSK Comics',
              imagesApiUrl: 'https://api.ysk-comics.com/api/v1/chapters/' + encodeURIComponent(ch.slug) + '/images',
              url: 'https://www.ysk-comics.com/' + loc + '/chapter/' + encodeURIComponent(ch.slug),
              referer: 'https://www.ysk-comics.com/',
            });
          });
        }
      }
    } catch (_) { }

    if (!links.length && book && book.url) {
      const pageR = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://www.ysk-comics.com/' } }), 6000, { code: 0, body: '' });
      if (pageR.code === 200 && pageR.body) {
        const chRe = new RegExp('/' + loc + '/chapter/([^"\'?#\\s<>]+)', 'gi');
        let cm;
        while ((cm = chRe.exec(pageR.body)) !== null && links.length < 40) {
          const chSlug = decodeURIComponent(cm[1]);
          if (!chSlug || seenChap.has(chSlug)) continue;
          seenChap.add(chSlug);
          const chTitle = (book.title || 'Comic') + ' #' + (links.length + 1);
          links.push({
            label: chTitle + ' — تحميل أوفلاين (CBZ)',
            dlTitle: chTitle,
            chapterSlug: chSlug,
            format: 'cbz',
            kind: 'cbz_images',
            episodeResolver: 'yskcomics',
            source: loc === 'ar' ? 'YSK Comics عربي' : 'YSK Comics',
            imagesApiUrl: 'https://api.ysk-comics.com/api/v1/chapters/' + encodeURIComponent(chSlug) + '/images',
            url: 'https://www.ysk-comics.com/' + loc + '/chapter/' + encodeURIComponent(chSlug),
            referer: 'https://www.ysk-comics.com/',
          });
        }
      }
    }

    if (book && book.url) {
      links.unshift({
        label: 'قراءة فورية داخل مداد — YSK Comics' + (links.length ? (' (' + links.length + ' فصل)') : ''),
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'yskcomics',
        source: loc === 'ar' ? 'YSK Comics عربي' : 'YSK Comics',
        url: book.url,
        referer: 'https://www.ysk-comics.com/',
      });
    }

    return { links, summary, cover };
  }

  async function searchGetComics(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const query = cleanSearchTitle(rawQ) || rawQ;
    const generic = isGenericComicQuery(q) || isGenericComicQuery(query) || !!o.browseHome;
    if (!generic && (!query || isArabicText(query))) return [];
    const u = generic
      ? 'https://getcomics.org/'
      : ('https://getcomics.org/?s=' + encodeURIComponent(query));
    const r = await withTimeout(KTB.http(u, {
      headers: { Referer: 'https://getcomics.org/' },
      signal: o.signal,
      tag: o.tag || '',
    }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];

    const doc = parseDoc(r.body);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('article').forEach((art) => {
      const a = art.querySelector('h1.post-title a, h2.post-title a');
      if (!a) return;
      const href = absUrl('https://getcomics.org', a.getAttribute('href'));
      const title = stripTags(a.textContent).trim();
      if (!href || !title || seen.has(href)) return;
      if (/^(?:discord\s*channel|how\s*to\s*download|announcement)/i.test(title) || /\/discord-channel/i.test(href)) return;
      seen.add(href);

      const img = art.querySelector('img');
      const cover = img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
      const exc = art.querySelector('p.post-excerpt');
      const excText = exc ? stripTags(exc.textContent).trim() : '';
      const yrM = title.match(/\b(19\d{2}|20[0-2]\d)\b/);
      const szM = excText.match(/Size\s*:\s*([0-9.]+\s*(?:MB|GB|KB))/i);

      out.push(normBook({
        id: 'gc_' + btoa(unescape(encodeURIComponent(href.slice(-48)))).replace(/[^a-z0-9]/gi, '').slice(0, 18),
        title,
        author: 'GetComics',
        cover,
        source: 'GetComics',
        sourceId: 'getcomics',
        lang: 'en',
        year: yrM ? yrM[1] : '',
        size: szM ? szM[1] : '',
        format: 'cbz',
        url: href,
        summary: excText,
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'getcomics',
      }));
    });
    return out.filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveGetComics(book) {
    if (!book || !book.url) return { links: [] };
    const r = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://getcomics.org/' } }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return { links: [] };
    const doc = parseDoc(r.body);
    const links = [];
    const mediafireUrls = [];
    const seen = new Set();

    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = String(a.getAttribute('href') || '').trim();
      const txt = stripTags(a.textContent || a.getAttribute('title') || '').trim();
      if (!href || seen.has(href)) return;
      if (/how-to-download|yacreader|7-zip/i.test(href)) return;

      if (/getcomics\.org\/dls\//i.test(href) || a.classList.contains('aio-red')) {
        seen.add(href);
        links.push({
          label: (txt || 'DOWNLOAD NOW') + ' — تحميل مباشر (CBZ)',
          format: 'cbz',
          size: book.size || '',
          source: 'GetComics',
          url: href,
          referer: book.url,
        });
      } else if (/mediafire\.com\/file/i.test(href)) {
        seen.add(href);
        mediafireUrls.push(href);
      } else if (/pixeldrain\.com\/|mega\.nz\/|terabox|vikingfile/i.test(href)) {
        seen.add(href);
        links.push({
          label: (txt || 'Mirror') + ' — رابط خارجي',
          format: 'cbz',
          kind: 'external',
          source: 'GetComics Mirror',
          url: href,
        });
      }
    });

    if (mediafireUrls.length) {
      const mfRes = await Promise.allSettled(
        mediafireUrls.slice(0, 2).map(u => withTimeout(resolveMediaFireDirect(u), 4000, ''))
      );
      mfRes.forEach((s, idx) => {
        if (s.status === 'fulfilled' && s.value) {
          links.push({
            label: 'MediaFire — تحميل مباشر (CBZ)',
            format: 'cbz',
            source: 'GetComics / MediaFire',
            url: s.value,
            referer: mediafireUrls[idx],
          });
        }
      });
    }
    return { links };
  }

  async function searchArchiveComicsAr(q, opts) {
    const o = opts || {};
    const query = cleanSearchTitle(q) || String(q || '').trim();
    const arTerms = '(subject:(comics OR "comic books" OR "كوميكس" OR "قصص مصورة") OR title:(ميكي OR "تان تان" OR ماجد OR سمير OR باسم OR سوبرمان OR باتمان OR لولو OR كوميكس OR "مجلة ميكي" OR "مجلة ماجد" OR "مجلة سمير" OR "مجلة باسم"))';
    const rawQ = query && !isGenericComicQuery(query)
      ? ('mediatype:texts AND ' + arTerms + ' AND (' + query + ')')
      : ('mediatype:texts AND ' + arTerms + ' AND (ميكي OR تان OR ماجد OR كوميكس)');
    const list = await searchArchive(query || 'كوميكس', Object.assign({}, o, {
      rawQuery: rawQ,
      label: 'أرشيف الكوميكس عربي',
      rows: o.rows || 14,
    }));
    return list.map(b => Object.assign({}, b, {
      cat: 'comics_manga',
      isComic: true,
      lang: b.lang || 'ar',
      extra: Object.assign({}, b.extra || {}, { preferCbz: true }),
    }));
  }

  async function searchArchiveComicsEn(q, opts) {
    const o = opts || {};
    const rawQueryStr = cleanSearchTitle(q) || String(q || '').trim();
    const effectiveQ = (!rawQueryStr || isGenericComicQuery(rawQueryStr)) ? '(batman OR spider OR marvel OR comics)' : rawQueryStr;
    const rawQ = 'mediatype:texts AND (collection:comics OR collection:comic_books OR subject:comics) AND (' + effectiveQ + ')';
    const list = await searchArchive(rawQueryStr || 'comics', Object.assign({}, o, {
      rawQuery: rawQ,
      label: 'Archive Comics',
      rows: o.rows || 14,
    }));
    return list.map(b => Object.assign({}, b, {
      cat: 'comics_manga',
      isComic: true,
      format: 'cbz',
      lang: b.lang || 'en',
      extra: Object.assign({}, b.extra || {}, { preferCbz: true }),
    }));
  }

  async function searchComicsTelegram(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const comicChannels = [
      'Manga_Files', 'cbzmanga', 'manga_ar1', 'manhwa_arab', 'Comics_AR',
      'manga_arabic1', 'manga_arab', 'masterofgu1st', 'englishmanga',
      'Berserk_Manga', 'Arabic_Manhwa', 'manhwa_ar', 'arab_comics',
    ];
    const effectiveQ = (!q || isGenericComicQuery(q)) ? 'مانجا' : q;
    const raw = await searchTelegramChannels(effectiveQ, Object.assign({}, o, {
      channels: comicChannels,
      maxChannels: o.maxChannels || 10,
      limitPerCh: o.limitPerCh || 5,
      fallbackLatest: true,
      sourceId: 'telegram_comics',
      cat: 'comics_manga',
      defaultFormat: 'cbz',
    }));
    const mangaTagRe = /\b(?:yaoi|bl|boys\s*love|gl|girls\s*love|yuri|ecchi|hentai|smut|nsfw|18\+|erotica)\b|ياوي|يوري|إيتشي|هنتاي|للكبار\s*فقط|\+18/i;
    return (Array.isArray(raw) ? raw : []).filter((b) => {
      if (!b || isAdultOrNsfwContent(b)) return false;
      const ex = b.extra;
      if (!ex) return false;
      if (mangaTagRe.test(String(b.title || '') + ' ' + String(b.summary || '') + ' ' + String(ex.docName || ''))) return false;
      if (ex.docName) return true;
      return Array.isArray(ex.extLinks) && ex.extLinks.some(u => /(?:drive\.google|mediafire|mega\.nz|archive\.org|disk\.yandex|dropbox|pixeldrain|mangadex|azoramoon|olympustaff|\.(?:pdf|cbz|cbr|epub)(?:\?|#|$))/i.test(String(u || '')));
    }).map(b => Object.assign({}, b, {
      cat: 'comics_manga',
      isComic: true,
      sourceId: 'telegram_comics',
    }));
  }

  function extractComicExternalLinks(html, baseUrl, sourceLabel) {
    const out = [];
    const seen = new Set();
    const doc = parseDoc(html);
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = absUrl(baseUrl, a.getAttribute('href'));
      if (!href || seen.has(href)) return;
      const lbl = stripTags(a.textContent || a.getAttribute('title') || '').trim();
      const drvDirect = typeof extractDriveDirectUrl === 'function' ? extractDriveDirectUrl(href) : '';
      if (drvDirect) {
        seen.add(href);
        out.push({
          label: (lbl && lbl.length > 2 ? lbl : 'Google Drive — تحميل مباشر') + ' (CBR/PDF)',
          format: /\.pdf/i.test(href) ? 'pdf' : (/\.cbz/i.test(href) ? 'cbz' : 'cbr'),
          source: sourceLabel,
          url: drvDirect,
          referer: baseUrl,
        });
      } else if (/\.(?:pdf|cbz|cbr)(?:\?|#|$)/i.test(href)) {
        seen.add(href);
        const fmt = /\.cbz/i.test(href) ? 'cbz' : (/\.cbr/i.test(href) ? 'cbr' : 'pdf');
        out.push({
          label: (lbl && lbl.length > 2 ? lbl : 'تحميل مباشر') + ' (' + fmt.toUpperCase() + ')',
          format: fmt,
          source: sourceLabel,
          url: href,
          referer: baseUrl,
        });
      } else if (/(?:mediafire\.com\/file|mega\.nz\/|archive\.org\/download\/|archive\.org\/details\/)/i.test(href)) {
        seen.add(href);
        out.push({
          label: lbl && lbl.length > 2 ? lbl : ('رابط تحميل — ' + sourceLabel),
          format: 'cbr',
          kind: /mediafire\.com\/file/i.test(href) ? 'mediafire_page' : 'external',
          source: sourceLabel,
          url: href,
          referer: baseUrl,
        });
      }
    });
    return out;
  }

  function extractComicverseImages(html) {
    if (!html) return [];
    const urls = [];
    const seen = new Set();
    const imgRe = /<img[^>]+(?:data-src|src)=["']([^"']+)["']/gi;
    let m;
    while ((m = imgRe.exec(html)) !== null) {
      let u = String(m[1] || '').trim().replace(/&amp;/g, '&');
      if (!u || /^data:|blank\.gif|blogger\.com\/img\/|resources\.blogblog\.com/i.test(u)) continue;
      if (/blogger\.googleusercontent\.com|bp\.blogspot\.com/i.test(u)) {
        u = u.replace(/\/s\d+(?:-c)?\//i, '/s1600/').replace(/=s\d+(?:-c)?(?=&|$)/i, '=s1600');
        if (!seen.has(u)) { seen.add(u); urls.push(u); }
      }
    }
    return urls;
  }

  async function extractComicsGateGallery(cgUrl) {
    if (!cgUrl || !/comicsgate\.net\/cglist/i.test(cgUrl)) return [];
    const urls = [];
    const seen = new Set();
    const mAlb = cgUrl.match(/comicsgate\.net\/cglist\/([^?#]+)/i);
    const albPath = mAlb ? decodeURIComponent(mAlb[1]).replace(/\/+$/, '') : '';
    if (albPath && !albPath.endsWith('.php') && !/\.(jpe?g|png|webp)$/i.test(albPath)) {
      const rssUrl = 'https://www.comicsgate.net/cglist/index.php?rss=gallery&albumname=' + encodeURIComponent(albPath);
      const rr = await withTimeout(KTB.http(rssUrl, { headers: { Referer: cgUrl } }), 6500, { code: 0, body: '' });
      if (rr.code === 200 && rr.body) {
        const mcRe = /(?:media:content|enclosure)[^>]+url=["']([^"']+\.(?:jpe?g|png|webp)[^"']*)["']/gi;
        let mm;
        while ((mm = mcRe.exec(rr.body)) !== null) {
          const full = absUrl('https://www.comicsgate.net', mm[1].replace(/&amp;/g, '&'));
          if (full && !seen.has(full)) { seen.add(full); urls.push(full); }
        }
      }
    }
    if (!urls.length) {
      const r = await withTimeout(KTB.http(cgUrl, { headers: { Referer: 'https://www.comicsgate.net/' } }), 6500, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const imRe = /(?:href|src)=["']([^"']*cglist\/(?:albums|cache)[^"']+\.(?:jpe?g|png|webp)[^"']*)["']/gi;
        let im;
        while ((im = imRe.exec(r.body)) !== null) {
          let full = absUrl('https://www.comicsgate.net', im[1].replace(/&amp;/g, '&'));
          if (full && !/thumb/i.test(full) && !seen.has(full)) { seen.add(full); urls.push(full); }
        }
      }
    }
    return urls.slice(0, 80);
  }

  // 1) ComicsGate (بوابة الكوميكس - Arabic)
  async function searchComicsGate(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.arQuery || q || '').trim();
    const generic = isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome;
    const u = 'https://www.comicsgate.net/home/wp-json/wp/v2/posts?_embed=1&per_page=14'
      + (!generic && rawQ ? ('&search=' + encodeURIComponent(cleanSearchTitle(rawQ) || rawQ)) : '');
    const r = await withTimeout(KTB.http(u, { headers: { Referer: 'https://www.comicsgate.net/home/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    let arr = [];
    try { arr = JSON.parse(r.body); } catch (_) { arr = []; }
    if (!Array.isArray(arr)) return [];
    return arr.map((p) => {
      const title = stripTags((p && p.title && p.title.rendered) || '').trim();
      const link = String((p && p.link) || '').trim();
      if (!title || !link) return null;
      const media = p._embedded && Array.isArray(p._embedded['wp:featuredmedia']) ? p._embedded['wp:featuredmedia'][0] : null;
      const cover = (media && (media.source_url || (media.media_details && media.media_details.sizes && media.media_details.sizes.medium && media.media_details.sizes.medium.source_url))) || '';
      const summary = stripTags((p && p.excerpt && p.excerpt.rendered) || '').trim();
      const contentHtml = String((p && p.content && p.content.rendered) || '').slice(0, 12000);
      const dateY = String(p.date || '').slice(0, 4);
      return normBook({
        id: 'cg_' + (p.id || Math.random().toString(36).slice(2, 8)),
        title,
        author: 'بوابة الكوميكس ComicsGate',
        cover,
        year: /^\d{4}$/.test(dateY) ? dateY : '',
        source: 'ComicsGate',
        sourceId: 'comicsgate',
        lang: 'ar',
        format: 'cbz',
        url: link,
        summary: summary || 'منصة بوابة الكوميكس العربية — قراءة داخل مداد وأرشيف الكوميكس والمقالات.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'comicsgate',
        extra: contentHtml ? { contentHtml } : null,
      });
    }).filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveComicsGate(book) {
    const links = [];
    const seenU = new Set();
    let galleryUrl = '';
    const htmlSrc = (book && book.extra && book.extra.contentHtml) || '';
    const r = (book && book.url)
      ? await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://www.comicsgate.net/home/' } }), 6500, { code: 0, body: '' })
      : { code: 0, body: '' };
    const body = (r.code === 200 && r.body) ? r.body : htmlSrc;
    if (body) {
      const ext = extractComicExternalLinks(body, (book && book.url) || 'https://www.comicsgate.net/home/', 'ComicsGate');
      for (const l of ext) {
        if (l.kind === 'mediafire_page') {
          const mf = await resolveMediaFireDirect(l.url);
          if (mf && !seenU.has(mf)) { seenU.add(mf); links.push({ label: l.label, format: l.format, source: 'ComicsGate', url: mf, referer: l.url }); }
          else if (!seenU.has(l.url)) { seenU.add(l.url); links.push(l); }
        } else if (!seenU.has(l.url)) {
          seenU.add(l.url);
          links.push(l);
        }
      }
      const doc = parseDoc(body);
      doc.querySelectorAll('a[href*="comicsgate.net/cglist/"]').forEach((a) => {
        const gu = absUrl('https://www.comicsgate.net', a.getAttribute('href'));
        if (gu && !galleryUrl && !/\/cglist\/?$/i.test(gu)) galleryUrl = gu;
      });
      doc.querySelectorAll('a[href*="phpbbx/viewtopic.php"]').forEach((a) => {
        const tu = absUrl('https://www.comicsgate.net', a.getAttribute('href'));
        if (tu && !seenU.has(tu)) {
          seenU.add(tu);
          links.push({
            label: 'موضوع التحميل في منتدى بوابة الكوميكس',
            format: 'web',
            kind: 'comic_stream',
            episodeResolver: 'comicsgate',
            source: 'ComicsGate',
            url: tu,
            referer: (book && book.url) || 'https://www.comicsgate.net/home/',
          });
        }
      });
    }
    if (galleryUrl) {
      const gImgs = await extractComicsGateGallery(galleryUrl).catch(() => []);
      if (gImgs.length >= 2) {
        links.unshift({
          label: 'تحميل العدد مصوراً (CBZ) — ' + gImgs.length + ' صفحة',
          dlTitle: (book && book.title) || 'ComicsGate',
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'comicsgate',
          imageUrls: gImgs,
          source: 'ComicsGate',
          url: galleryUrl,
          referer: 'https://www.comicsgate.net/',
        });
      }
    }
    if (book && book.url) {
      links.unshift({
        label: 'قراءة وعرض فوري داخل مداد — بوابة الكوميكس',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'comicsgate',
        source: 'ComicsGate',
        url: galleryUrl || book.url,
        referer: 'https://www.comicsgate.net/home/',
      });
    }
    return { links };
  }

  // 2) Arab Comics (منتدى وموقع عرب كوميكس - Arabic)
  async function searchArabComics(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.arQuery || q || '').trim();
    const enFallback = String(o.enQuery || '').trim();
    const generic = isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome;
    const queries = generic ? [''] : Array.from(new Set([cleanSearchTitle(rawQ) || rawQ, cleanSearchTitle(enFallback) || enFallback].filter(Boolean)));
    const out = [];
    const seen = new Set();

    const pushWpArr = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((p) => {
        const title = stripTags((p && p.title && p.title.rendered) || '').trim();
        const link = String((p && p.link) || '').replace(/^http:\/\//i, 'https://').trim();
        if (!title || !link || seen.has(link)) return;
        seen.add(link);
        const media = p._embedded && Array.isArray(p._embedded['wp:featuredmedia']) ? p._embedded['wp:featuredmedia'][0] : null;
        const cover = String((media && media.source_url) || '').replace(/^http:\/\/arabcomics\.net/i, 'https://arabcomics.net');
        out.push(normBook({
          id: 'ac_' + (p.id || Math.random().toString(36).slice(2, 8)),
          title,
          author: 'عرب كوميكس Arab Comics',
          cover,
          year: String(p.date || '').slice(0, 4),
          source: 'عرب كوميكس',
          sourceId: 'arabcomics',
          lang: 'ar',
          format: 'cbr',
          url: link,
          summary: stripTags((p && p.excerpt && p.excerpt.rendered) || '').trim() || 'من أضخم الأرشيفات العربية للكوميكس الأوروبية والأمريكية والمجلات الكلاسيكية.',
          cat: 'comics_manga',
          isComic: true,
          needsResolve: true,
          resolverType: 'arabcomics',
        }));
      });
    };

    for (const term of queries.slice(0, 2)) {
      const [rStory, rPosts] = await Promise.all([
        withTimeout(KTB.http('https://arabcomics.net/wp-json/wp/v2/story?_embed=1&per_page=10' + (term ? ('&search=' + encodeURIComponent(term)) : ''), { headers: { Referer: 'https://arabcomics.net/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' }),
        withTimeout(KTB.http('https://arabcomics.net/wp-json/wp/v2/posts?_embed=1&per_page=6' + (term ? ('&search=' + encodeURIComponent(term)) : ''), { headers: { Referer: 'https://arabcomics.net/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' }),
      ]);
      try { if (rStory.code === 200 && rStory.body) pushWpArr(JSON.parse(rStory.body)); } catch (_) {}
      try { if (rPosts.code === 200 && rPosts.body) pushWpArr(JSON.parse(rPosts.body)); } catch (_) {}
      if (out.length >= 12) break;
    }

    if (!out.length && queries[0]) {
      const htmlU = 'https://arabcomics.net/%d8%a7%d9%84%d9%82%d8%b5%d8%b5-%d9%88-%d8%a7%d9%84%d9%85%d8%ac%d9%84%d8%a7%d8%aa/?search=' + encodeURIComponent(queries[0]);
      const r2 = await withTimeout(KTB.http(htmlU, { headers: { Referer: 'https://arabcomics.net/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
      if (r2.code === 200 && r2.body) {
        const doc = parseDoc(r2.body);
        doc.querySelectorAll('a[href*="/story/"]').forEach((a) => {
          const href = absUrl('https://arabcomics.net', a.getAttribute('href'));
          if (!href || seen.has(href)) return;
          const card = a.closest('.item, article, div') || a.parentElement;
          const img = (card && card.querySelector('img')) || a.querySelector('img');
          const tEl = (card && card.querySelector('h4, h3, .down-content a')) || a;
          const title = stripTags(tEl.textContent || a.getAttribute('title') || '').trim();
          if (!title || title.length < 2) return;
          seen.add(href);
          out.push(normBook({
            id: 'ac_' + btoa(unescape(encodeURIComponent(href.slice(-36)))).replace(/[^a-z0-9]/gi, '').slice(0, 16),
            title,
            author: 'عرب كوميكس Arab Comics',
            cover: String(img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '').replace(/^http:\/\/arabcomics\.net/i, 'https://arabcomics.net'),
            source: 'عرب كوميكس',
            sourceId: 'arabcomics',
            lang: 'ar',
            format: 'cbr',
            url: href,
            summary: 'أرشيف منتدى عرب كوميكس للقراءة والتحميل داخل مداد.',
            cat: 'comics_manga',
            isComic: true,
            needsResolve: true,
            resolverType: 'arabcomics',
          }));
        });
      }
    }
    return out.filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveArabComics(book) {
    const links = [];
    const seen = new Set();
    if (book && book.url) {
      const r = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://arabcomics.net/' } }), 6500, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const ext = extractComicExternalLinks(r.body, book.url, 'عرب كوميكس');
        for (const l of ext) {
          if (l.kind === 'mediafire_page') {
            const mf = await resolveMediaFireDirect(l.url);
            if (mf && !seen.has(mf)) { seen.add(mf); links.push({ label: l.label, format: l.format, source: 'عرب كوميكس', url: mf, referer: l.url }); }
            else if (!seen.has(l.url)) { seen.add(l.url); links.push(l); }
          } else if (!seen.has(l.url)) {
            seen.add(l.url);
            links.push(l);
          }
        }
        const doc = parseDoc(r.body);
        doc.querySelectorAll('a[href*="phpbb3/viewtopic.php"]').forEach((a) => {
          const tu = absUrl('https://arabcomics.net', a.getAttribute('href'));
          if (tu && !seen.has(tu)) {
            seen.add(tu);
            links.push({
              label: 'فتح موضوع العدد بالمنتدى (عرب كوميكس)',
              format: 'web',
              kind: 'external',
              source: 'عرب كوميكس',
              url: tu,
              referer: book.url,
            });
          }
        });
      }
      links.unshift({
        label: 'قراءة وعرض تفاصيل العدد داخل مداد — عرب كوميكس',
        format: 'cbr',
        kind: 'comic_stream',
        episodeResolver: 'arabcomics',
        source: 'عرب كوميكس',
        url: book.url,
        referer: 'https://arabcomics.net/',
      });
    }
    return { links };
  }

  // 3) Comicverse (كوميكس فيرس العربي - arcomixverse.blogspot.com)
  async function searchComicverse(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || o.arQuery || q || '').trim();
    const generic = isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome;
    const u = 'https://arcomixverse.blogspot.com/feeds/posts/default?alt=json&max-results=14'
      + (!generic && rawQ ? ('&q=' + encodeURIComponent(cleanSearchTitle(rawQ) || rawQ)) : '');
    const r = await withTimeout(KTB.http(u, { headers: { Referer: 'https://arcomixverse.blogspot.com/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    let entries = [];
    try { entries = (JSON.parse(r.body).feed || {}).entry || []; } catch (_) { entries = []; }
    return entries.map((e, idx) => {
      const title = stripTags((e && e.title && e.title.$t) || '').trim();
      const alt = Array.isArray(e.link) ? e.link.find(l => l && l.rel === 'alternate') : null;
      const postUrl = alt ? alt.href : '';
      if (!title || !postUrl) return null;
      let cover = (e['media$thumbnail'] && e['media$thumbnail'].url) || '';
      if (cover) cover = cover.replace(/\/s\d+(-c)?\//i, '/s640/');
      const rawHtml = (e.content && e.content.$t) || '';
      if (!cover) {
        const imgs = extractComicverseImages(rawHtml);
        if (imgs[0]) cover = imgs[0];
      }
      return normBook({
        id: 'cv_' + idx + '_' + btoa(unescape(encodeURIComponent(postUrl.slice(-30)))).replace(/[^a-z0-9]/gi, '').slice(0, 12),
        title,
        author: 'كوميكس فيرس Comicverse',
        cover,
        year: String(e.published && e.published.$t || '').slice(0, 4),
        source: 'Comicverse عربي',
        sourceId: 'comicverse',
        lang: 'ar',
        format: 'cbz',
        url: postUrl,
        summary: stripTags(rawHtml).slice(0, 220) || 'كوميكس فيرس — أحدث سلاسل مارفل ودي سي مترجمة للعربية للقراءة أونلاين.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'comicverse',
        extra: { contentHtml: rawHtml.slice(0, 40000) },
      });
    }).filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveComicverse(book) {
    const links = [];
    let bodyHtml = (book && book.extra && book.extra.contentHtml) || '';
    if ((!bodyHtml || bodyHtml.length < 80) && book && book.url) {
      const r = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://arcomixverse.blogspot.com/' } }), 6000, { code: 0, body: '' });
      if (r.code === 200 && r.body) bodyHtml = r.body;
    }
    const cvImgs = extractComicverseImages(bodyHtml);
    if (bodyHtml) {
      const ext = extractComicExternalLinks(bodyHtml, (book && book.url) || 'https://arcomixverse.blogspot.com/', 'Comicverse');
      for (const l of ext) {
        if (l.kind === 'mediafire_page') {
          const mf = await resolveMediaFireDirect(l.url);
          if (mf) links.push({ label: l.label, format: l.format, source: 'Comicverse عربي', url: mf, referer: l.url });
          else links.push(l);
        } else {
          links.push(l);
        }
      }
      const doc = parseDoc(bodyHtml);
      const seenSub = new Set();
      doc.querySelectorAll('a[href*="arcomixverse.blogspot.com/"]').forEach((a) => {
        const hu = a.getAttribute('href') || '';
        const txt = stripTags(a.textContent || '').trim();
        if (!hu || seenSub.has(hu) || hu === (book && book.url) || /\/search\/label/i.test(hu) || /\.(?:jpe?g|png|webp)$/i.test(hu)) return;
        if (txt && txt.length >= 2) {
          seenSub.add(hu);
          links.push({
            label: txt + ' — قراءة داخل مداد',
            dlTitle: ((book && book.title) || 'Comicverse') + ' - ' + txt,
            chapterSlug: 'cv_' + seenSub.size,
            format: 'cbz',
            kind: 'cbz_images',
            episodeResolver: 'comicverse',
            episodeViewerUrl: hu,
            source: 'Comicverse عربي',
            url: hu,
            referer: (book && book.url) || 'https://arcomixverse.blogspot.com/',
          });
        }
      });
    }
    if (cvImgs.length >= 2 && book && book.url) {
      links.unshift({
        label: 'تحميل العدد كاملاً (CBZ) — ' + cvImgs.length + ' صفحة',
        dlTitle: (book && book.title) || 'Comicverse',
        chapterSlug: 'cv_issue',
        format: 'cbz',
        kind: 'cbz_images',
        episodeResolver: 'comicverse',
        imageUrls: cvImgs,
        source: 'Comicverse عربي',
        url: book.url,
        referer: 'https://arcomixverse.blogspot.com/',
      });
    }
    if (book && book.url) {
      links.unshift({
        label: 'قراءة فورية داخل مداد — Comicverse' + (cvImgs.length ? (' (' + cvImgs.length + ' صفحة)') : ''),
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'comicverse',
        imageUrls: cvImgs.length ? cvImgs : undefined,
        source: 'Comicverse عربي',
        url: book.url,
        referer: 'https://arcomixverse.blogspot.com/',
      });
    }
    return { links: links.slice(0, 28), cover: cvImgs[0] || (book && book.cover) || '' };
  }

  // 4) AZComics (https://infoazcomics.wixsite.com/azcomics - Arabic DC & Indies with MediaFire CBR/CBZ + In-App View)
  let _azSitemapCache = { at: 0, items: [] };
  async function searchAzComics(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const now = Date.now();
    if (!_azSitemapCache.items.length || (now - _azSitemapCache.at) > 15 * 60 * 1000) {
      const r = await withTimeout(KTB.http('https://infoazcomics.wixsite.com/azcomics/pages-sitemap.xml', { signal: o.signal, tag: o.tag || '' }), 6000, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const locs = [];
        const re = /<loc>([^<]+)<\/loc>/gi;
        let m;
        while ((m = re.exec(r.body)) !== null) {
          const u = m[1].trim();
          if (!u || /\/(?:about|contact|privacy|home|azcomics\/?$)/i.test(u)) continue;
          const slug = u.split('/').filter(Boolean).pop() || '';
          if (slug) locs.push({ url: u, slug, title: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) });
        }
        if (locs.length) _azSitemapCache = { at: now, items: locs };
      }
    }
    const items = _azSitemapCache.items;
    if (!items.length) return [];
    const generic = isGenericComicQuery(q) || !!o.browseHome;
    let enTerm = String(o.enQuery || q || '').toLowerCase();
    let toks = enTerm.split(/[^a-z0-9]+/).filter(w => w.length >= 2);
    if (!generic && !toks.length && typeof resolveComicSearchTerms === 'function') {
      const resolved = await resolveComicSearchTerms(q).catch(() => null);
      if (resolved && resolved.enQuery) {
        toks = resolved.enQuery.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 2);
      }
    }
    const matched = (generic || !toks.length)
      ? items.slice(0, 14)
      : items.filter(it => {
          const s = it.slug.toLowerCase();
          return toks.some(t => s.includes(t));
        }).slice(0, 14);

    return matched.map((it) => normBook({
      id: 'az_' + it.slug.replace(/[^a-z0-9_-]/gi, '').slice(0, 26),
      title: it.title + ' (مترجم بالعربية — AZComics)',
      author: 'AZComics بالعربية',
      cover: '',
      source: 'AZComics',
      sourceId: 'azcomics',
      lang: 'ar',
      format: 'cbr',
      url: it.url,
      summary: 'أرشيف AZComics للكوميكس المترجمة للعربية — تحميل مباشر لأعداد CBR/CBZ من ضغطة واحدة وقراءة داخل مداد.',
      cat: 'comics_manga',
      isComic: true,
      needsResolve: true,
      resolverType: 'azcomics',
    })).filter(isGenuineBookItem);
  }

  async function resolveAzComics(book) {
    const links = [];
    let cover = '';
    if (book && book.url) {
      const r = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://infoazcomics.wixsite.com/azcomics' } }), 7000, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        const imgM = r.body.match(/https:\/\/static\.wixstatic\.com\/media\/[a-z0-9_~-]+\.(?:jpe?g|png|webp)/i);
        if (imgM) cover = imgM[0];
        const mfRe = /https?:\/\/(?:www\.)?mediafire\.com\/file\/[^"'\s<>\\]+/gi;
        const foundMf = Array.from(new Set(r.body.match(mfRe) || [])).slice(0, 12);
        const mfRes = await Promise.allSettled(foundMf.slice(0, 10).map(u => withTimeout(resolveMediaFireDirect(u), 7500, '')));
        foundMf.forEach((origU, idx) => {
          let rawName = '';
          try { rawName = decodeURIComponent(origU.split('/').slice(-2, -1)[0] || '').replace(/_/g, ' '); } catch (_) {}
          const cleanName = rawName.replace(/\s*%[0-9a-f]{2}/gi, ' ').trim() || ('العدد #' + (idx + 1));
          const direct = (idx < mfRes.length && mfRes[idx].status === 'fulfilled') ? mfRes[idx].value : '';
          const fmt = /\.cbz/i.test(origU) ? 'cbz' : (/\.pdf/i.test(origU) ? 'pdf' : 'cbr');
          if (direct) {
            links.push({
              label: cleanName + ' — قراءة وتحميل مباشر (' + fmt.toUpperCase() + ')',
              dlTitle: cleanName,
              format: fmt,
              source: 'AZComics',
              url: direct,
              referer: origU,
            });
          } else {
            links.push({
              label: cleanName + ' — قراءة وتحميل مباشر (' + fmt.toUpperCase() + ')',
              dlTitle: cleanName,
              format: fmt,
              kind: 'mediafire_page',
              source: 'AZComics',
              url: origU,
              referer: book.url,
            });
          }
        });
      }
      links.unshift({
        label: 'عرض أعداد السلسلة وقراءة داخل مداد — AZComics',
        format: 'cbr',
        kind: 'comic_stream',
        episodeResolver: 'azcomics',
        source: 'AZComics',
        url: book.url,
        referer: 'https://infoazcomics.wixsite.com/azcomics',
      });
    }
    return { links, cover };
  }

  // 5) WEBTOON (https://www.webtoons.com - Read Inside Midad + Full Episode Discovery + Offline CBZ)
  const WEBTOON_HDR = {
    Referer: 'https://www.webtoons.com/',
    Cookie: 'needGDPR=false; needCCPA=false; needCOPPA=false; pagGDPR=true;',
  };

  function normWebtoonCoverUrl(raw) {
    let u = String(raw || '').trim();
    if (!u) return '';
    if (u.startsWith('//')) u = 'https:' + u;
    else if (u.startsWith('/')) u = 'https://webtoon-phinf.pstatic.net' + u;
    return u;
  }

  function isValidWebtoonPanelUrl(u) {
    if (!u || !/^https?:\/\//i.test(u)) return false;
    const lo = u.toLowerCase();
    if (lo.includes('bg_transparency') || lo.includes('blank.gif') || lo.includes('/static/')) return false;
    return true;
  }

  async function extractWebtoonEpisodeImages(viewerUrl) {
    if (!viewerUrl) return [];
    const r = await withTimeout(KTB.http(viewerUrl, { headers: WEBTOON_HDR }), 9000, { code: 0, body: '' });
    if (r.code < 200 || r.code >= 400 || !r.body) return [];
    const urls = [];
    const seen = new Set();
    const doc = parseDoc(r.body);
    let nodes = doc.querySelectorAll('#_imageList img._images[data-url], #_imageList img._images[src], #_imageList img[data-url]');
    if (!nodes || !nodes.length) {
      nodes = doc.querySelectorAll('img._images[data-url], img._images[src]');
    }
    nodes.forEach((img) => {
      const u = normWebtoonCoverUrl(img.getAttribute('data-url') || img.getAttribute('src') || '');
      if (isValidWebtoonPanelUrl(u) && !seen.has(u)) {
        seen.add(u);
        urls.push(u);
      }
    });
    return urls;
  }

  async function searchWebtoon(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const cleanQ = cleanSearchTitle(rawQ) || rawQ;
    const generic = isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome || !cleanQ;
    const isAr = o.lang === 'ar';
    const htmlUrl = generic
      ? (isAr ? 'https://www.webtoons.com/ar/' : 'https://www.webtoons.com/en/originals')
      : ('https://www.webtoons.com/en/search?keyword=' + encodeURIComponent(cleanQ));
    const immUrl = (!generic && !isAr && cleanQ)
      ? ('https://www.webtoons.com/en/search/immediate?keyword=' + encodeURIComponent(cleanQ))
      : '';

    const reqHtml = withTimeout(
      KTB.http(htmlUrl, { headers: WEBTOON_HDR, signal: o.signal, tag: o.tag || '' }),
      7000,
      { code: 0, body: '' }
    );
    const reqImm = immUrl
      ? withTimeout(KTB.http(immUrl, { headers: WEBTOON_HDR, signal: o.signal, tag: o.tag || '' }), 5500, { code: 0, body: '' })
      : Promise.resolve({ code: 0, body: '' });

    const [rHtml, rImm] = await Promise.all([reqHtml, reqImm]);
    const byNo = new Map();
    const order = [];

    if (rHtml.code === 200 && rHtml.body) {
      let htmlSrc = rHtml.body;
      if (String(rHtml.body).trim().startsWith('{')) {
        try {
          const j = JSON.parse(rHtml.body);
          if (j && j.data && typeof j.data.body === 'string') htmlSrc = j.data.body;
        } catch (_) { }
      }
      const doc = parseDoc(htmlSrc);
      doc.querySelectorAll('a[href*="title_no="]').forEach((a) => {
        const href = absUrl('https://www.webtoons.com', a.getAttribute('href'));
        const m = href.match(/title_no=(\d+)/i);
        if (!m) return;
        const titleNo = m[1];
        const card = a.closest('li') || a;
        const tEl = card.querySelector('.title, .subj, strong');
        const title = stripTags((tEl && tEl.textContent) || a.textContent || '').trim();
        if (!title || title.length < 2) return;
        const authEl = card.querySelector('.author');
        const genreEl = card.querySelector('.genre');
        const img = card.querySelector('img');
        const cover = proxyWebImageIfNeeded(normWebtoonCoverUrl(img ? (img.getAttribute('data-url') || img.getAttribute('data-src') || img.getAttribute('src') || '') : ''), 'https://www.webtoons.com/');
        const cleanHref = href.replace(/&amp;/g, '&');
        if (!byNo.has(titleNo)) {
          byNo.set(titleNo, {
            titleNo,
            title,
            author: authEl ? stripTags(authEl.textContent).trim() : '',
            genre: genreEl ? stripTags(genreEl.textContent).trim() : '',
            cover,
            url: cleanHref,
          });
          order.push(titleNo);
        } else {
          const prev = byNo.get(titleNo);
          if (!prev.cover && cover) prev.cover = cover;
          if (!prev.author && authEl) prev.author = stripTags(authEl.textContent).trim();
          if (cleanHref.includes('/list?') && !prev.url.includes('/list?')) prev.url = cleanHref;
        }
      });
    }

    if (rImm.code === 200 && rImm.body) {
      try {
        const j = JSON.parse(rImm.body);
        const list = (j && j.result && Array.isArray(j.result.searchedList)) ? j.result.searchedList : [];
        list.forEach((it) => {
          const titleNo = String(it && it.titleNo ? it.titleNo : '').trim();
          const title = String(it && it.title ? it.title : '').trim();
          if (!titleNo || !title) return;
          const author = Array.isArray(it.authorNameList) ? it.authorNameList.filter(Boolean).join(' / ') : '';
          const genre = String(it.representGenre || '').trim();
          const cover = proxyWebImageIfNeeded(normWebtoonCoverUrl(it.thumbnailMobile || ''), 'https://www.webtoons.com/');
          const gSlug = (genre || 'fantasy').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'fantasy';
          const tSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('series-' + titleNo);
          const isCanvas = String(it.webtoonType || '').toUpperCase() === 'CHALLENGE';
          const fallbackUrl = isCanvas
            ? ('https://www.webtoons.com/en/canvas/' + tSlug + '/list?title_no=' + titleNo)
            : ('https://www.webtoons.com/en/' + gSlug + '/' + tSlug + '/list?title_no=' + titleNo);

          if (byNo.has(titleNo)) {
            const cur = byNo.get(titleNo);
            if (!cur.author && author) cur.author = author;
            if (!cur.genre && genre) cur.genre = genre;
            if (!cur.cover && cover) cur.cover = cover;
          } else {
            byNo.set(titleNo, {
              titleNo,
              title,
              author,
              genre,
              cover,
              url: fallbackUrl,
            });
            order.push(titleNo);
          }
        });
      } catch (_) { }
    }

    const out = [];
    order.slice(0, 16).forEach((titleNo) => {
      const it = byNo.get(titleNo);
      if (!it) return;
      out.push(normBook({
        id: 'wt_' + titleNo,
        title: it.title,
        author: it.author || 'WEBTOON',
        cover: it.cover,
        source: 'WEBTOON',
        sourceId: 'webtoon',
        lang: isAr ? 'ar' : 'en',
        format: 'cbz',
        url: it.url,
        summary: (it.genre ? (it.genre + ' • ') : '') + 'قصة ويبتون متسلسلة بنظام التمرير العمودي — قراءة داخل مداد أو تحميل الحلقات بصيغة CBZ.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'webtoon',
        extra: { titleNo, genre: it.genre || '' },
      }));
    });
    return out.filter(isGenuineBookItem);
  }

  function collectWebtoonEpisodes(doc, epMap) {
    if (!doc || !epMap) return;
    let nodes = doc.querySelectorAll('#_bottomEpisodeList a[href*="viewer?"], #_listUl a[href*="viewer?"]');
    if (!nodes || !nodes.length) {
      nodes = doc.querySelectorAll('a[href*="viewer?title_no="]');
    }
    nodes.forEach((a) => {
      const epHref = absUrl('https://www.webtoons.com', (a.getAttribute('href') || '').replace(/&amp;/g, '&'));
      const m = epHref.match(/episode_no=(\d+)/i);
      if (!epHref || !m) return;
      const no = parseInt(m[1], 10);
      if (!no || no < 1) return;
      if (epMap.has(no)) return;
      const sub = a.querySelector('.subj span, .subj') || a;
      let lbl = stripTags(sub.textContent || '').trim();
      if (!lbl || lbl.length > 90) lbl = 'Episode ' + no;
      epMap.set(no, {
        no,
        url: epHref,
        label: lbl,
        slug: 'wt_ep_' + no,
      });
    });
  }

  async function resolveWebtoon(book) {
    const links = [];
    let summary = '';
    if (book && book.url) {
      const r = await withTimeout(KTB.http(book.url, { headers: WEBTOON_HDR }), 7500, { code: 0, body: '' });
      const epMap = new Map();
      let seedViewer = '';
      if (r.code >= 200 && r.code < 400 && r.body) {
        const doc = parseDoc(r.body);
        const sumEl = doc.querySelector('.summary');
        if (sumEl) summary = stripTags(sumEl.textContent || '').trim();
        collectWebtoonEpisodes(doc, epMap);
        const firstBtn = doc.querySelector('#_btnEpisode, a[href*="episode_no=1"]');
        if (firstBtn) {
          seedViewer = absUrl('https://www.webtoons.com', (firstBtn.getAttribute('href') || '').replace(/&amp;/g, '&'));
        }
        if (!seedViewer && epMap.size) {
          const minNo = Math.min.apply(null, Array.from(epMap.keys()));
          seedViewer = epMap.get(minNo).url;
        }
        // Fetch Episode 1 viewer page whose #_bottomEpisodeList holds ALL episodes 1..N
        if (seedViewer && !String(book.url).includes('viewer?')) {
          const rv = await withTimeout(KTB.http(seedViewer, { headers: WEBTOON_HDR }), 7500, { code: 0, body: '' });
          if (rv.code >= 200 && rv.code < 400 && rv.body) {
            const vDoc = parseDoc(rv.body);
            collectWebtoonEpisodes(vDoc, epMap);
          }
        }
      }
      const eps = Array.from(epMap.values()).sort((a, b) => a.no - b.no);
      const epCountText = eps.length ? (' (' + eps.length + ' حلقة)') : '';
      links.push({
        label: 'قراءة متواصلة داخل مداد — WEBTOON' + epCountText,
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'webtoon',
        source: 'WEBTOON',
        url: book.url,
        episodeCount: eps.length,
        referer: 'https://www.webtoons.com/',
      });
      eps.slice(0, 120).forEach((ep) => {
        links.push({
          label: ep.label,
          dlTitle: (book.title || 'WEBTOON') + ' - ' + ep.label,
          chapterSlug: ep.slug,
          episodeNo: ep.no,
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'webtoon',
          episodeViewerUrl: ep.url,
          readUrl: ep.url,
          source: 'WEBTOON',
          url: ep.url,
          referer: 'https://www.webtoons.com/',
        });
      });
    }
    return { links, summary };
  }

  // 6) GlobalComix (https://globalcomix.com - Rich Search JSON API + In-App Panel Stream + CBZ)
  const GC_API_HEADERS = {
    Accept: 'application/json, text/plain, */*',
    Referer: 'https://globalcomix.com/',
    'x-gc-web-next': '1',
    'x-gc-client': 'gck_b4d492261ec541eda44ce41de79da424',
    'x-gc-identmode': 'cookie',
  };

  async function searchGlobalComix(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const isGeneric = !rawQ || isGenericComicQuery(rawQ) || !!o.browseHome;
    const effectiveQ = isGeneric ? 'batman' : (cleanSearchTitle(rawQ) || rawQ);
    const searchUrl = 'https://api.globalcomix.com/v1/search/query?q=' + encodeURIComponent(effectiveQ) + '&store_catalog=1&context=series&p=1&perpage=16&enrich=1';
    const jobs = [
      withTimeout(KTB.http(searchUrl, { headers: GC_API_HEADERS, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' }),
    ];
    if (isGeneric) {
      jobs.push(withTimeout(KTB.http('https://api.globalcomix.com/v1/comics?free=1&sort=popular&perpage=12', { headers: GC_API_HEADERS, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' }));
    }
    const responses = await Promise.all(jobs);
    const items = [];
    const seenIds = new Set();

    const pushGcSeries = (it) => {
      const title = String(it && it.name || '').trim();
      const seriesUrl = it && it.url ? absUrl('https://globalcomix.com', it.url) : '';
      const gcId = it && it.id ? String(it.id) : '';
      if (!title || !seriesUrl || (gcId && seenIds.has(gcId)) || it.adult || it.is_adult) return;
      if (gcId) seenIds.add(gcId);
      const cover = String(it.cover_image_url || it.image_url || it.image_medium_url || '').replace(/_small\.webp/i, '_large.webp');
      const relCount = it.total_published_releases || it.total_releases || '';
      items.push(normBook({
        id: 'gcx_' + (gcId || Math.random().toString(36).slice(2, 8)),
        title,
        author: 'GlobalComix' + (relCount ? (' • ' + relCount + ' إصدارات') : ''),
        cover,
        source: 'GlobalComix',
        sourceId: 'globalcomix',
        lang: 'en',
        format: 'cbz',
        url: seriesUrl,
        summary: (it.is_free ? 'متاح مجاناً • ' : '') + 'منصة GlobalComix العالمية للكوميكس والروايات المصورة — قراءة فورية وتحميل CBZ داخل مداد.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'globalcomix',
        extra: { gcId, isFree: !!it.is_free },
      }));
    };

    if (responses[1] && responses[1].code === 200 && responses[1].body) {
      try {
        const pFree = JSON.parse(responses[1].body);
        ((pFree && pFree.payload && pFree.payload.results) || []).forEach(pushGcSeries);
      } catch (_) {}
    }
    if (responses[0] && responses[0].code === 200 && responses[0].body) {
      try {
        const parsed = JSON.parse(responses[0].body);
        ((parsed && parsed.payload && parsed.payload.results && parsed.payload.results.series && parsed.payload.results.series.items) || []).forEach(pushGcSeries);
      } catch (_) {}
    }
    return items.filter(isGenuineBookItem).slice(0, 16);
  }

  function extractGlobalComixRelPages(rel) {
    if (!rel || !rel.page_thumbnails || typeof rel.page_thumbnails !== 'object') return [];
    return Object.keys(rel.page_thumbnails)
      .sort((a, b) => Number(a) - Number(b))
      .map(k => (rel.page_thumbnails[k] && rel.page_thumbnails[k].url) || '')
      .filter(u => /^https?:\/\//i.test(u));
  }

  async function resolveGlobalComix(book) {
    const links = [];
    let gcId = (book && book.extra && book.extra.gcId) || '';
    if (!gcId && book && book.url) {
      const slug = String(book.url).split('/c/')[1] ? String(book.url).split('/c/')[1].split(/[/?#]/)[0] : '';
      if (slug) {
        const sr = await withTimeout(KTB.http('https://api.globalcomix.com/v1/search/query?q=' + encodeURIComponent(slug.replace(/-/g, ' ')) + '&store_catalog=1&context=series&p=1&perpage=5', { headers: GC_API_HEADERS }), 5500, { code: 0, body: '' });
        if (sr.code === 200 && sr.body) {
          try {
            const arr = (JSON.parse(sr.body).payload?.results?.series?.items) || [];
            const hit = arr.find(x => x && x.slug === slug) || arr[0];
            if (hit && hit.id) gcId = String(hit.id);
          } catch (_) {}
        }
      }
    }
    let rels = [];
    if (gcId) {
      const rr = await withTimeout(KTB.http('https://api.globalcomix.com/v1/comics/' + encodeURIComponent(gcId) + '/releases?perpage=24', { headers: GC_API_HEADERS }), 6500, { code: 0, body: '' });
      if (rr.code === 200 && rr.body) {
        try {
          const j = JSON.parse(rr.body);
          rels = (j && j.payload && Array.isArray(j.payload.results)) ? j.payload.results : [];
        } catch (_) {}
      }
    }
    for (let i = 0; i < rels.length && i < 24; i++) {
      const rel = rels[i];
      if (!rel || !rel.id) continue;
      const pages = extractGlobalComixRelPages(rel);
      const rTitle = String(rel.title || ('Issue #' + (i + 1))).trim();
      const readUrl = rel.read_url || (book && book.url) || 'https://globalcomix.com/';
      if (pages.length) {
        links.push({
          label: rTitle + ' (' + pages.length + ' صفحة) — تحميل أوفلاين (CBZ)',
          dlTitle: ((book && book.title) || 'GlobalComix') + ' - ' + rTitle,
          chapterSlug: 'gcx_rel_' + rel.id,
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'globalcomix',
          episodeViewerUrl: readUrl,
          imageUrls: pages,
          source: 'GlobalComix',
          url: readUrl,
          referer: 'https://globalcomix.com/',
        });
      }
    }
    if (book && book.url) {
      links.unshift({
        label: 'قراءة فورية داخل مداد — GlobalComix' + (rels.length ? (' (' + rels.length + ' إصدار)') : ''),
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'globalcomix',
        source: 'GlobalComix',
        url: (rels[0] && rels[0].read_url) || book.url,
        imageUrls: (links[0] && links[0].imageUrls) || undefined,
        referer: 'https://globalcomix.com/',
      });
    }
    return { links };
  }

  // 7) Tapas (https://tapas.io - Read Inside Midad + Offline Episode CBZ Packager!)
  async function extractTapasEpisodeImages(episodeUrl) {
    if (!episodeUrl) return [];
    const r = await withTimeout(KTB.http(episodeUrl, { headers: { Referer: 'https://tapas.io/' } }), 7000, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    const urls = [];
    const doc = parseDoc(r.body);
    doc.querySelectorAll('img.content__img[data-src], article img[data-src], .viewer__body img[data-src]').forEach((img) => {
      const u = img.getAttribute('data-src') || img.getAttribute('src') || '';
      if (u && u.startsWith('http') && !urls.includes(u)) urls.push(u);
    });
    return urls;
  }

  async function searchTapas(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const effectiveQ = (!rawQ || isGenericComicQuery(rawQ)) ? 'action' : (cleanSearchTitle(rawQ) || rawQ);
    const u = 'https://tapas.io/search?q=' + encodeURIComponent(effectiveQ);
    const r = await withTimeout(KTB.http(u, { headers: { Referer: 'https://tapas.io/' }, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    let htmlSrc = r.body;
    if (String(r.body).trim().startsWith('{')) {
      try {
        const j = JSON.parse(r.body);
        if (j && j.data && typeof j.data.body === 'string') htmlSrc = j.data.body;
      } catch (_) { }
    }
    const doc = parseDoc(htmlSrc);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('[data-href*="/series/"], a[href*="/series/"]').forEach((a) => {
      const href = String(a.getAttribute('data-href') || a.getAttribute('href') || '').trim();
      const sm = href.match(/(\/series\/[^/?#]+)/i);
      if (!sm) return;
      const cleanHref = sm[1].replace(/\/info$/, '');
      if (seen.has(cleanHref)) return;
      const slugPart = cleanHref.split('/').pop() || '';
      if (!slugPart) return;
      const card = a.matches('li, .search-item-wrap, .item-wrap, .content__item, article')
        ? a
        : (a.closest('li, .search-item-wrap, .item-wrap, .content__item, article') || a.parentElement);
      if (a.getAttribute('data-mature') === 'true' || (card && (card.getAttribute('data-mature') === 'true' || (card.className && /\bmature\b/i.test(card.className))))) return;
      const seriesId = (card && card.getAttribute('data-series-id')) || a.getAttribute('data-series-id') || '';
      const img = (card && card.querySelector('img')) || a.querySelector('img');
      const altRaw = img ? (img.getAttribute('alt') || '') : '';
      const tNode = card && card.querySelector('.title-section a, .item__title, .title, .thumb-title, h3, h4, .info .name');
      const rawTitle = (tNode && tNode.textContent) || altRaw || a.textContent || slugPart.replace(/-/g, ' ');
      const title = stripTags(String(rawTitle || '').replace(/#_h_i_g_h_L_i_g_h_t_#|#\/_h_i_g_h_L_i_g_h_t_#/g, '')).trim();
      if (!title || title.length < 2) return;
      seen.add(cleanHref);
      const cover = img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
      out.push(normBook({
        id: 'tp_' + cleanHref.replace(/[^a-z0-9_-]/gi, '').slice(0, 26),
        title,
        author: 'Tapas Comics',
        cover,
        source: 'Tapas',
        sourceId: 'tapas',
        lang: 'en',
        format: 'cbz',
        url: 'https://tapas.io' + cleanHref,
        summary: 'منصة Tapas للويب كوميكس — قراءة أونلاين داخل مداد أو تحميل الحلقات بصيغة CBZ.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'tapas',
        extra: seriesId ? { seriesId } : null,
      }));
    });
    return out.filter(isGenuineBookItem).slice(0, 14);
  }

  async function resolveTapas(book) {
    const links = [];
    if (book && book.url) {
      links.push({
        label: 'قراءة فورية داخل مداد — Tapas',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'tapas',
        source: 'Tapas',
        url: book.url,
        referer: 'https://tapas.io/',
      });
      let sid = (book.extra && book.extra.seriesId) || '';
      if (!sid) {
        const r = await withTimeout(KTB.http(book.url, { headers: { Referer: 'https://tapas.io/' } }), 6500, { code: 0, body: '' });
        if (r.code === 200 && r.body) {
          const sidM = r.body.match(/data-series-id=["'](\d+)["']/i);
          if (sidM) sid = sidM[1];
        }
      }
      if (sid) {
        const epR = await withTimeout(KTB.http('https://tapas.io/series/' + sid + '/episodes?page=1&sort=OLDEST&max_limit=15', {
          headers: { Referer: book.url, Accept: 'application/json' },
        }), 6500, { code: 0, body: '' });
        if (epR.code === 200 && epR.body) {
          try {
            const epBody = (JSON.parse(epR.body).data || {}).body || '';
            const epDoc = parseDoc(epBody);
            const seenEp = new Set();
            epDoc.querySelectorAll('[data-id], a[href*="/episode/"]').forEach((el) => {
              const eid = el.getAttribute('data-id') || ((el.getAttribute('href') || '').match(/\/episode\/(\d+)/) || [])[1];
              if (!eid || seenEp.has(eid)) return;
              seenEp.add(eid);
              const tEl = el.querySelector('.title, .episode__title, p') || el;
              const epTitle = stripTags(tEl.textContent || '').trim() || ('Episode #' + seenEp.size);
              const epUrl = 'https://tapas.io/episode/' + eid;
              links.push({
                label: epTitle.slice(0, 60) + ' — تحميل أوفلاين (CBZ)',
                dlTitle: (book.title || 'Tapas') + ' - ' + epTitle.slice(0, 40),
                chapterSlug: 'tp_' + eid,
                format: 'cbz',
                kind: 'cbz_images',
                episodeResolver: 'tapas',
                episodeViewerUrl: epUrl,
                source: 'Tapas',
                url: epUrl,
                referer: book.url,
              });
            });
          } catch (_) { }
        }
      }
    }
    return { links: links.slice(0, 20) };
  }

  // ------------------------------------------------------------------ 8) Manga & Manhwa Engines (MangaDex, AzoraMoon, OlympusStaff, Mangapill)
  const MANGA_NSFW_TAG_RE = /\b(?:yaoi|yuri|ecchi|hentai|smut|erotica|pornographic|boys['’]?\s*love|girls['’]?\s*love|sexual\s*violence|incest|18\+|nsfw)\b|ياوي|يوري|إيتشي|هنتاي|شذوذ|للكبار\s*فقط|\+18/i;

  function pickNumericChapterSortKey(labelOrUrl, fallbackIdx) {
    const m = String(labelOrUrl || '').match(/(?:chapter[-_\s/]*|\/series\/[^/]+\/|الفصل\s*)(\d+(?:\.\d+)?)/i)
      || String(labelOrUrl || '').match(/(\d+(?:\.\d+)?)\s*$/);
    return m ? parseFloat(m[1]) : (100000 + fallbackIdx);
  }

  // 8A) MangaDex (https://api.mangadex.org - Official API, Arabic + English SFW Manga/Manhwa)
  const MANGADEX_HDR = { 'User-Agent': 'MidadReader/1.0', Accept: 'application/json' };

  async function searchMangaDex(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const cleanQ = cleanSearchTitle(rawQ) || rawQ;
    const isGeneric = !cleanQ || isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome || cleanQ === 'كوميكس';
    let apiUrl = 'https://api.mangadex.org/manga?limit=20'
      + '&contentRating[]=safe&contentRating[]=suggestive'
      + '&includes[]=cover_art&includes[]=author'
      + '&availableTranslatedLanguage[]=ar&availableTranslatedLanguage[]=en'
      + '&order[followedCount]=desc';
    if (!isGeneric && cleanQ) {
      apiUrl += '&title=' + encodeURIComponent(cleanQ);
    }
    const r = await withTimeout(KTB.http(apiUrl, { headers: MANGADEX_HDR, signal: o.signal, tag: o.tag || '' }), 7000, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    let list = [];
    try {
      const j = JSON.parse(r.body);
      list = Array.isArray(j && j.data) ? j.data : [];
    } catch (_) { list = []; }

    const out = [];
    for (const item of list) {
      if (!item || !item.id || !item.attributes) continue;
      const attr = item.attributes;
      if (attr.contentRating && attr.contentRating !== 'safe' && attr.contentRating !== 'suggestive') continue;
      const tagsText = Array.isArray(attr.tags)
        ? attr.tags.map(t => (t && t.attributes && t.attributes.name && (t.attributes.name.en || t.attributes.name.ar)) || '').join(' ')
        : '';
      const tObj = attr.title || {};
      const enTitle = tObj.en || tObj['ja-ro'] || Object.values(tObj)[0] || '';
      let arAlt = tObj.ar || '';
      if (!arAlt && Array.isArray(attr.altTitles)) {
        const hitAr = attr.altTitles.find(a => a && a.ar);
        if (hitAr) arAlt = hitAr.ar;
      }
      const dispTitle = (arAlt && enTitle && arAlt !== enTitle)
        ? (arAlt + ' — ' + enTitle)
        : (arAlt || enTitle);
      const desc = (attr.description && (attr.description.ar || attr.description.en)) || '';
      if (!dispTitle || MANGA_NSFW_TAG_RE.test(tagsText + ' ' + dispTitle)) continue;
      if (isAdultOrNsfwContent(dispTitle, tagsText, desc)) continue;

      const rels = Array.isArray(item.relationships) ? item.relationships : [];
      const covRel = rels.find(x => x && x.type === 'cover_art' && x.attributes && x.attributes.fileName);
      const authRel = rels.find(x => x && x.type === 'author' && x.attributes && x.attributes.name);
      const cover = covRel
        ? ('https://uploads.mangadex.org/covers/' + item.id + '/' + covRel.attributes.fileName + '.512.jpg')
        : '';
      const origLang = attr.originalLanguage || 'ja';
      const typeLabel = origLang === 'ko' ? 'MangaDex • مانهوا' : (origLang === 'zh' ? 'MangaDex • مانها' : 'MangaDex • مانجا');
      const availLangs = Array.isArray(attr.availableTranslatedLanguages) ? attr.availableTranslatedLanguages : [];
      const hasAr = availLangs.includes('ar');

      out.push(normBook({
        id: 'md_' + item.id.replace(/-/g, '').slice(0, 16),
        title: dispTitle,
        author: (authRel && authRel.attributes.name) || 'MangaDex',
        cover,
        source: typeLabel + (hasAr ? ' (عربي/EN)' : ''),
        sourceId: 'mangadex',
        lang: hasAr ? 'ar' : 'en',
        year: attr.year ? String(attr.year) : '',
        format: 'cbz',
        url: 'https://mangadex.org/title/' + item.id,
        summary: stripTags(desc).slice(0, 360) || 'سلسلة مانجا ومانهوا من MangaDex — قراءة فورية وتحميل CBZ للفصول داخل مداد.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'mangadex',
        extra: { mangadexId: item.id, origLang, hasAr },
      }));
    }
    return out.filter(isGenuineBookItem).slice(0, 18);
  }

  async function extractMangaDexChapterImages(chapterIdOrUrl) {
    const chId = String(chapterIdOrUrl || '').match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i)?.[0] || '';
    if (!chId) return [];
    const r = await withTimeout(KTB.http('https://api.mangadex.org/at-home/server/' + chId, { headers: MANGADEX_HDR }), 7500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];
    try {
      const j = JSON.parse(r.body);
      const base = String((j && j.baseUrl) || '').replace(/\/+$/, '');
      const ch = j && j.chapter;
      if (!base || !ch || !ch.hash) return [];
      const files = (Array.isArray(ch.dataSaver) && ch.dataSaver.length)
        ? { mode: 'data-saver', list: ch.dataSaver }
        : { mode: 'data', list: Array.isArray(ch.data) ? ch.data : [] };
      return files.list.map(fn => base + '/' + files.mode + '/' + ch.hash + '/' + fn);
    } catch (_) {
      return [];
    }
  }

  async function resolveMangaDex(book) {
    const links = [];
    let mdId = (book && book.extra && book.extra.mangadexId)
      || (String((book && book.url) || '').match(/mangadex\.org\/title\/([a-f0-9-]{36})/i) || [])[1]
      || '';
    if (!mdId && book && book.title) {
      const hits = await searchMangaDex(cleanSearchTitle(book.title) || book.title).catch(() => []);
      if (hits[0] && hits[0].extra && hits[0].extra.mangadexId) mdId = hits[0].extra.mangadexId;
    }
    if (!mdId) return { links };
    const feedUrl = 'https://api.mangadex.org/manga/' + mdId + '/feed?limit=96'
      + '&translatedLanguage[]=ar&translatedLanguage[]=en'
      + '&contentRating[]=safe&contentRating[]=suggestive'
      + '&includeExternalUrl=0&includeEmptyPages=0&order[chapter]=asc';
    const r = await withTimeout(KTB.http(feedUrl, { headers: MANGADEX_HDR }), 7500, { code: 0, body: '' });
    let chapters = [];
    if (r.code === 200 && r.body) {
      try {
        const j = JSON.parse(r.body);
        chapters = Array.isArray(j && j.data) ? j.data : [];
      } catch (_) { chapters = []; }
    }

    const byChapKey = new Map();
    const orderedKeys = [];
    chapters.forEach((ch, idx) => {
      if (!ch || !ch.id || !ch.attributes) return;
      const a = ch.attributes;
      if (!a.pages || a.pages < 1 || a.externalUrl) return;
      const key = a.chapter ? String(a.chapter) : ('u_' + idx);
      const lg = a.translatedLanguage || 'en';
      const prev = byChapKey.get(key);
      if (!prev) {
        byChapKey.set(key, ch);
        orderedKeys.push(key);
      } else if (prev.attributes.translatedLanguage !== 'ar' && lg === 'ar') {
        byChapKey.set(key, ch);
      }
    });

    const epLinks = [];
    orderedKeys.forEach((key, idx) => {
      const ch = byChapKey.get(key);
      const a = ch.attributes;
      const chNo = a.chapter || String(idx + 1);
      const lgTag = a.translatedLanguage === 'ar' ? '[عربي]' : '[EN]';
      const titleSuffix = a.title ? (' — ' + String(a.title).trim().slice(0, 32)) : '';
      const chUrl = 'https://mangadex.org/chapter/' + ch.id;
      epLinks.push({
        label: 'الفصل ' + chNo + ' ' + lgTag + titleSuffix,
        dlTitle: ((book && book.title) || 'MangaDex') + ' - Ch ' + chNo,
        chapterSlug: 'md_' + ch.id.slice(0, 14),
        format: 'cbz',
        kind: 'cbz_images',
        episodeResolver: 'mangadex',
        mangadexChapterId: ch.id,
        episodeViewerUrl: chUrl,
        source: 'MangaDex',
        url: chUrl,
        referer: 'https://mangadex.org/',
      });
    });

    if (epLinks.length) {
      links.push({
        label: 'قراءة فورية داخل مداد — MangaDex (' + epLinks.length + ' فصل)',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'mangadex',
        mangadexChapterId: epLinks[0].mangadexChapterId,
        episodeViewerUrl: epLinks[0].episodeViewerUrl,
        source: 'MangaDex',
        url: epLinks[0].episodeViewerUrl,
        referer: 'https://mangadex.org/',
      });
      links.push(...epLinks.slice(0, 96));
    }
    return { links };
  }

  // 8B) AzoraMoon (https://azoramoon.com - Arabic Manhwa/Manga JSON API + In-App Reader + CBZ)
  const AZORA_HDR = { Referer: 'https://azoramoon.com/', Accept: 'application/json, text/html, */*' };

  async function searchAzoraMoon(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(q || '').trim();
    const enQ = String(o.enQuery || '').trim();
    const isGeneric = !rawQ || isGenericComicQuery(rawQ) || !!o.browseHome || rawQ === 'كوميكس';
    const tryQueries = [];
    if (isGeneric) {
      tryQueries.push('');
    } else {
      if (enQ) tryQueries.push(cleanSearchTitle(enQ) || enQ);
      if (rawQ && rawQ !== enQ) tryQueries.push(cleanSearchTitle(rawQ) || rawQ);
    }

    let posts = [];
    for (const term of tryQueries) {
      const apiU = 'https://api.azoramoon.com/api/query?page=1&perPage=18'
        + (term ? ('&searchTerm=' + encodeURIComponent(term)) : '');
      const r = await withTimeout(KTB.http(apiU, { headers: AZORA_HDR, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
      if (r.code === 200 && r.body) {
        try {
          const j = JSON.parse(r.body);
          if (Array.isArray(j && j.posts) && j.posts.length) {
            posts = j.posts;
            break;
          }
        } catch (_) { }
      }
    }

    const out = [];
    for (const p of posts) {
      if (!p || !p.slug || !p.postTitle) continue;
      const genresTxt = Array.isArray(p.genres) ? p.genres.map(g => (g && g.name) || '').join(' ') : '';
      if (MANGA_NSFW_TAG_RE.test(genresTxt + ' ' + p.postTitle)) continue;
      if (isAdultOrNsfwContent(p.postTitle, genresTxt)) continue;
      const stBadge = String(p.seriesType || 'MANHWA').toUpperCase() === 'MANGA' ? 'مانجا' : 'مانهوا';
      out.push(normBook({
        id: 'azr_' + (p.id || p.slug.slice(0, 14)),
        title: String(p.postTitle).trim(),
        author: 'AzoraMoon • ' + stBadge + (genresTxt ? (' • ' + genresTxt.split(/\s+/).slice(0, 2).join('، ')) : ''),
        cover: p.featuredImage || '',
        source: 'أزورا مانهوا ومانجا',
        sourceId: 'azoramoon',
        lang: 'ar',
        format: 'cbz',
        url: 'https://azoramoon.com/series/' + encodeURIComponent(p.slug),
        summary: 'مانهوا ومانجا مترجمة للعربية على أزورا — قراءة فورية بدون حجب وتحميل CBZ للفصول.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'azoramoon',
        extra: { azoraId: p.id, slug: p.slug },
      }));
    }
    return out.filter(isGenuineBookItem).slice(0, 18);
  }

  async function extractAzoraChapterImages(chapterUrl) {
    if (!chapterUrl) return [];
    const r = await withTimeout(KTB.http(chapterUrl, { headers: { Referer: 'https://azoramoon.com/' } }), 8000, { code: 0, body: '' });
    if (r.code < 200 || r.code >= 400 || !r.body) return [];
    const imgs = [];
    const seen = new Set();
    const re = /https:\/\/storage\.azorafly\.com\/(?:upload\/series|WP-manga\/data)\/[^"'\s<>\\]+\.(?:webp|jpg|jpeg|png)(?:\?[^"'\s<>\\]*)?/gi;
    let m;
    while ((m = re.exec(r.body)) !== null) {
      const u = m[0].replace(/\\+$/g, '');
      if (/\/chapter-featured\/|logo|avatar|icon|cover\.png/i.test(u)) continue;
      if (!seen.has(u)) {
        seen.add(u);
        imgs.push(u);
      }
    }
    return imgs;
  }

  async function resolveAzoraMoon(book) {
    const links = [];
    let slug = (book && book.extra && book.extra.slug)
      || (String((book && book.url) || '').match(/azoramoon\.com\/series\/([^/?#]+)/i) || [])[1]
      || '';
    if (!slug) return { links };
    let postId = (book && book.extra && book.extra.azoraId) || '';
    let summary = '';
    if (!postId) {
      const pr = await withTimeout(KTB.http('https://api.azoramoon.com/api/post?postSlug=' + encodeURIComponent(slug), { headers: AZORA_HDR }), 6000, { code: 0, body: '' });
      if (pr.code === 200 && pr.body) {
        try {
          const pj = JSON.parse(pr.body);
          if (pj && pj.post) {
            postId = pj.post.id || '';
            summary = stripTags(pj.post.postContent || '').slice(0, 360);
          }
        } catch (_) { }
      }
    }
    if (!postId) return { links, summary };

    const cr = await withTimeout(KTB.http('https://api.azoramoon.com/api/chapters?postId=' + encodeURIComponent(postId) + '&skip=0&take=500&order=asc', { headers: AZORA_HDR }), 7000, { code: 0, body: '' });
    let chs = [];
    if (cr.code === 200 && cr.body) {
      try {
        const cj = JSON.parse(cr.body);
        chs = (cj && cj.post && Array.isArray(cj.post.chapters)) ? cj.post.chapters : [];
      } catch (_) { chs = []; }
    }
    const openChs = chs
      .filter(c => c && c.slug && !c.isPermanentlyLocked)
      .sort((a, b) => Number(a.number || 0) - Number(b.number || 0));

    if (openChs.length) {
      const firstU = 'https://azoramoon.com/series/' + slug + '/' + openChs[0].slug;
      links.push({
        label: 'قراءة فورية داخل مداد — أزورا (' + openChs.length + ' فصل عربي)',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'azoramoon',
        episodeViewerUrl: firstU,
        source: 'أزورا مانهوا ومانجا',
        url: firstU,
        referer: 'https://azoramoon.com/',
      });
      openChs.slice(0, 120).forEach((c) => {
        const chU = 'https://azoramoon.com/series/' + slug + '/' + c.slug;
        const chLbl = 'الفصل ' + (c.number != null ? c.number : c.slug.replace(/chapter-/i, '')) + (c.title ? (' — ' + String(c.title).trim().slice(0, 30)) : '');
        links.push({
          label: chLbl,
          dlTitle: ((book && book.title) || slug) + ' - ' + chLbl,
          chapterSlug: 'azr_' + c.slug,
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'azoramoon',
          episodeViewerUrl: chU,
          source: 'أزورا مانهوا ومانجا',
          url: chU,
          referer: 'https://azoramoon.com/',
        });
      });
    }
    return { links, summary };
  }

  // 8C) OlympusStaff (https://olympustaff.com - Arabic Translated Manga & Manhwa)
  const OLYMPUS_HDR = { Referer: 'https://olympustaff.com/' };

  async function searchOlympusStaff(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const cleanQ = cleanSearchTitle(rawQ) || rawQ;
    const isGeneric = !cleanQ || isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome || cleanQ === 'كوميكس';

    let html = '';
    if (!isGeneric && cleanQ) {
      const r = await withTimeout(KTB.http('https://olympustaff.com/ajax/search?keyword=' + encodeURIComponent(cleanQ), { headers: OLYMPUS_HDR, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
      if (r.code === 200 && r.body && r.body.includes('/series/')) html = r.body;
    }
    if (!html && !isGeneric && q && cleanSearchTitle(q) && cleanSearchTitle(q) !== cleanQ) {
      const rAr = await withTimeout(KTB.http('https://olympustaff.com/ajax/search?keyword=' + encodeURIComponent(cleanSearchTitle(q)), { headers: OLYMPUS_HDR, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
      if (rAr.code === 200 && rAr.body && rAr.body.includes('/series/')) html = rAr.body;
    }
    if (!html && isGeneric) {
      const rBrowse = await withTimeout(KTB.http('https://olympustaff.com/series', { headers: OLYMPUS_HDR, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
      if (rBrowse.code === 200 && rBrowse.body) html = rBrowse.body;
    }
    if (!html) return [];

    const doc = parseDoc(html);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('a[href*="/series/"]').forEach((a) => {
      const href = absUrl('https://olympustaff.com', a.getAttribute('href'));
      const sm = href.match(/^https?:\/\/olympustaff\.com\/series\/([^/?#]+)\/?$/i);
      if (!sm || seen.has(sm[1])) return;
      const slug = sm[1];
      const img = a.querySelector('img');
      const alt = img ? (img.getAttribute('alt') || '') : '';
      const titleNode = a.querySelector('.tt, .title, h2, h3, h4, span.font-semibold') || null;
      const title = stripTags(a.getAttribute('title') || (titleNode && titleNode.textContent) || alt || a.textContent || slug).replace(/\s+/g, ' ').trim();
      if (!title || title.length < 2) return;
      if (MANGA_NSFW_TAG_RE.test(title)) return;
      seen.add(slug);
      const covRaw = img ? (img.getAttribute('src') || img.getAttribute('data-src') || '') : '';
      const cover = covRaw && !/TeamX|logo/i.test(covRaw) ? covRaw : '';
      const typeEl = a.querySelector('.type');
      const typeTxt = typeEl ? stripTags(typeEl.textContent).trim() : 'مانهوا ومانجا';
      out.push(normBook({
        id: 'oly_' + slug.replace(/[^a-z0-9]/gi, '').slice(0, 18),
        title,
        author: 'فريق أولمبوس • ' + typeTxt,
        cover,
        source: 'أولمبوس مانجا ومانهوا',
        sourceId: 'olympustaff',
        lang: 'ar',
        format: 'cbz',
        url: 'https://olympustaff.com/series/' + slug,
        summary: 'ترجمة عربية احترافية من فريق أولمبوس — قراءة فورية بدون تقطيع وتحميل CBZ للفصول.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'olympustaff',
        extra: { slug },
      }));
    });
    return out.filter(isGenuineBookItem).slice(0, 18);
  }

  async function extractOlympusChapterImages(chapterUrl) {
    if (!chapterUrl) return [];
    const r = await withTimeout(KTB.http(chapterUrl, { headers: OLYMPUS_HDR }), 7500, { code: 0, body: '' });
    if (r.code < 200 || r.code >= 400 || !r.body) return [];
    const urls = [];
    const seen = new Set();
    const doc = parseDoc(r.body);
    doc.querySelectorAll('img').forEach((im) => {
      const s = String(im.getAttribute('data-src') || im.getAttribute('src') || '').trim();
      if (!/^https?:\/\//i.test(s)) return;
      if (!/\/uploads\/manga_|cdn\.olympustaff\.com\/uploads\//i.test(s)) return;
      if (/TeamX|logo|avatar|banner|discord|favicon/i.test(s)) return;
      if (!seen.has(s)) {
        seen.add(s);
        urls.push(s);
      }
    });
    return urls;
  }

  async function resolveOlympusStaff(book) {
    const links = [];
    let slug = (book && book.extra && book.extra.slug)
      || (String((book && book.url) || '').match(/olympustaff\.com\/series\/([^/?#]+)/i) || [])[1]
      || '';
    if (!slug) return { links };
    const baseUrl = 'https://olympustaff.com/series/' + slug;
    const r1 = await withTimeout(KTB.http(baseUrl, { headers: OLYMPUS_HDR }), 7000, { code: 0, body: '' });
    if (r1.code !== 200 || !r1.body) return { links };

    let maxPage = 1;
    let pm;
    const pageRe = /[?&]page=(\d+)/gi;
    while ((pm = pageRe.exec(r1.body)) !== null) {
      const pNo = parseInt(pm[1], 10);
      if (pNo > maxPage) maxPage = pNo;
    }
    const htmlPages = [r1.body];
    if (maxPage > 1) {
      const pagesToFetch = maxPage <= 3 ? [2, maxPage] : [maxPage, maxPage - 1, 2];
      const uniqP = [...new Set(pagesToFetch)].filter(p => p >= 2 && p <= maxPage);
      const extraRes = await Promise.all(uniqP.map(p => withTimeout(KTB.http(baseUrl + '?page=' + p, { headers: OLYMPUS_HDR }), 6000, { code: 0, body: '' })));
      extraRes.forEach(rx => { if (rx && rx.code === 200 && rx.body) htmlPages.push(rx.body); });
    }

    const epMap = new Map();
    const escSlug = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const chRe = new RegExp('href=["\'](https?:\\/\\/olympustaff\\.com\\/series\\/' + escSlug + '\\/(\\d+(?:\\.\\d+)?))["\']', 'gi');
    htmlPages.forEach((h) => {
      let m;
      while ((m = chRe.exec(h)) !== null) {
        const chUrl = m[1];
        const chNum = parseFloat(m[2]);
        if (!epMap.has(chUrl)) epMap.set(chUrl, { url: chUrl, num: chNum, numStr: m[2] });
      }
    });

    const sorted = Array.from(epMap.values()).sort((a, b) => a.num - b.num);
    if (sorted.length) {
      links.push({
        label: 'قراءة فورية داخل مداد — أولمبوس (' + sorted.length + ' فصل عربي)',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'olympustaff',
        episodeViewerUrl: sorted[0].url,
        source: 'أولمبوس مانجا ومانهوا',
        url: sorted[0].url,
        referer: 'https://olympustaff.com/',
      });
      sorted.slice(0, 120).forEach((ep) => {
        const chLbl = 'الفصل ' + ep.numStr;
        links.push({
          label: chLbl,
          dlTitle: ((book && book.title) || slug) + ' - ' + chLbl,
          chapterSlug: 'oly_' + ep.numStr.replace(/\./g, '_'),
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'olympustaff',
          episodeViewerUrl: ep.url,
          source: 'أولمبوس مانجا ومانهوا',
          url: ep.url,
          referer: 'https://olympustaff.com/',
        });
      });
    }
    return { links };
  }

  // 8D) Mangapill (https://mangapill.com - Global Complete Chapters + Colored Manga, In-App Reader & CBZ)
  const MANGAPILL_HDR = { Referer: 'https://mangapill.com/' };

  async function searchMangapill(q, opts) {
    const o = opts || {};
    if (isAdultQuery(q) || isAdultQuery(o.enQuery) || isAdultQuery(o.arQuery)) return [];
    const rawQ = String(o.enQuery || q || '').trim();
    const isGeneric = !rawQ || isGenericComicQuery(q) || isGenericComicQuery(rawQ) || !!o.browseHome;
    const effectiveQ = isGeneric ? 'one piece' : (cleanSearchTitle(rawQ) || rawQ);
    const searchUrl = 'https://mangapill.com/search?q=' + encodeURIComponent(effectiveQ);
    const r = await withTimeout(KTB.http(searchUrl, { headers: MANGAPILL_HDR, signal: o.signal, tag: o.tag || '' }), 6500, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return [];

    const doc = parseDoc(r.body);
    const byHref = new Map();
    const order = [];
    doc.querySelectorAll('a[href^="/manga/"]').forEach((a) => {
      const href = String(a.getAttribute('href') || '').trim();
      if (!/^\/manga\/\d+\/[^/?#]+$/i.test(href)) return;
      const img = a.querySelector('img');
      const rawText = stripTags(a.textContent || '').replace(/\s+/g, ' ').trim();
      let rec = byHref.get(href);
      if (!rec) {
        rec = { href, title: '', cover: '' };
        byHref.set(href, rec);
        order.push(href);
      }
      if (img) {
        const covRaw = img.getAttribute('data-src') || img.getAttribute('src') || '';
        if (covRaw) rec.cover = proxyWebImageIfNeeded(absUrl('https://mangapill.com', covRaw), 'https://mangapill.com/');
        if (!rec.title) {
          const alt = String(img.getAttribute('alt') || '').trim();
          const half = Math.floor(alt.length / 2);
          rec.title = (alt.length > 6 && alt.slice(0, half).trim() === alt.slice(half).trim())
            ? alt.slice(0, half).trim()
            : alt;
        }
      }
      if (rawText && rawText.length >= 2) {
        rec.title = rawText.split(/\s{2,}/)[0].trim() || rawText;
      }
    });

    const out = [];
    for (const href of order) {
      const rec = byHref.get(href);
      if (!rec || !rec.title || MANGA_NSFW_TAG_RE.test(rec.title)) continue;
      if (isAdultOrNsfwContent(rec.title)) continue;
      const mid = (href.match(/\/manga\/(\d+)\//) || [])[1] || href.replace(/[^a-z0-9]/gi, '').slice(0, 10);
      out.push(normBook({
        id: 'mp_' + mid,
        title: rec.title,
        author: 'Mangapill • كاملة الفصول',
        cover: rec.cover,
        source: 'Mangapill',
        sourceId: 'mangapill',
        lang: 'en',
        format: 'cbz',
        url: 'https://mangapill.com' + href,
        summary: 'مانجا عالمية شاملة الفصول والأعمال الملونة على Mangapill — قراءة فورية وتحميل CBZ.',
        cat: 'comics_manga',
        isComic: true,
        needsResolve: true,
        resolverType: 'mangapill',
        referer: 'https://mangapill.com/',
      }));
    }
    return out.filter(isGenuineBookItem).slice(0, 18);
  }

  async function extractMangapillChapterImages(chapterUrl) {
    if (!chapterUrl) return [];
    const r = await withTimeout(KTB.http(chapterUrl, { headers: MANGAPILL_HDR }), 7500, { code: 0, body: '' });
    if (r.code < 200 || r.code >= 400 || !r.body) return [];
    const urls = [];
    const seen = new Set();
    const doc = parseDoc(r.body);
    doc.querySelectorAll('picture img, chapter-page img, img[data-src*="readdetectiveconan"], img[src*="readdetectiveconan"]').forEach((im) => {
      const u = String(im.getAttribute('data-src') || im.getAttribute('src') || '').trim();
      if (!/^https?:\/\//i.test(u) || /avatar|logo|icon/i.test(u)) return;
      if (!seen.has(u)) {
        seen.add(u);
        urls.push(u);
      }
    });
    return urls;
  }

  async function resolveMangapill(book) {
    const links = [];
    const u = (book && book.url) || '';
    if (!u) return { links };
    const r = await withTimeout(KTB.http(u, { headers: MANGAPILL_HDR }), 7000, { code: 0, body: '' });
    if (r.code !== 200 || !r.body) return { links };
    const doc = parseDoc(r.body);
    const eps = [];
    const seen = new Set();
    doc.querySelectorAll('a[href^="/chapters/"]').forEach((a) => {
      const href = String(a.getAttribute('href') || '').trim();
      if (!href || seen.has(href)) return;
      seen.add(href);
      const lbl = stripTags(a.textContent || '').trim() || ('Chapter ' + (eps.length + 1));
      const fullU = 'https://mangapill.com' + href;
      eps.push({ href, url: fullU, label: lbl, sortKey: pickNumericChapterSortKey(lbl + ' ' + href, eps.length) });
    });
    // Mangapill lists newest chapters first; sort ascending so Chapter 1 opens first
    eps.sort((a, b) => a.sortKey - b.sortKey);
    if (eps.length) {
      links.push({
        label: 'قراءة فورية داخل مداد — Mangapill (' + eps.length + ' فصل)',
        format: 'cbz',
        kind: 'comic_stream',
        episodeResolver: 'mangapill',
        episodeViewerUrl: eps[0].url,
        source: 'Mangapill',
        url: eps[0].url,
        referer: 'https://mangapill.com/',
      });
      eps.slice(0, 120).forEach((ep, idx) => {
        links.push({
          label: ep.label,
          dlTitle: ((book && book.title) || 'Mangapill') + ' - ' + ep.label,
          chapterSlug: 'mp_ch_' + idx,
          format: 'cbz',
          kind: 'cbz_images',
          episodeResolver: 'mangapill',
          episodeViewerUrl: ep.url,
          source: 'Mangapill',
          url: ep.url,
          referer: 'https://mangapill.com/',
        });
      });
    }
    return { links };
  }

  async function searchAllComics(q, opts) {
    return [];
  }

  async function extractComicEpisodeImages(linkOrJob, book) {
    const l = linkOrJob || {};
    const resTag = String(l.episodeResolver || (book && book.resolverType) || '').toLowerCase();
    const u = String(l.episodeViewerUrl || l.readUrl || l.url || (book && book.url) || '').trim();
    const out = {
      images: Array.isArray(l.imageUrls) ? l.imageUrls.filter(Boolean) : [],
      referer: l.referer || u || '',
      summary: (book && (book.summary || book.desc)) || '',
      cover: (book && book.cover) || '',
      directLinks: [],
      htmlText: '',
    };
    if (out.images.length) return out;

    if (resTag === 'yskcomics' || /ysk-comics\.com/i.test(u) || l.imagesApiUrl) {
      out.referer = 'https://www.ysk-comics.com/';
      let apiU = l.imagesApiUrl || '';
      if (!apiU && /\/chapter\/([^/?#]+)/i.test(u)) {
        const chSlug = decodeURIComponent(u.match(/\/chapter\/([^/?#]+)/i)[1]);
        apiU = 'https://api.ysk-comics.com/api/v1/chapters/' + encodeURIComponent(chSlug) + '/images';
      }
      if (!apiU && /\/comic\//i.test(u)) {
        const res = await resolveYskComic(book || { url: u }).catch(() => ({ links: [] }));
        const firstCh = (res.links || []).find(x => x && x.imagesApiUrl);
        if (firstCh) apiU = firstCh.imagesApiUrl;
      }
      if (apiU) {
        const r = await withTimeout(KTB.http(apiU, { headers: { Referer: 'https://www.ysk-comics.com/', Accept: 'application/json' } }), 7000, { code: 0, body: '' });
        if (r.code === 200 && r.body) {
          try {
            const j = JSON.parse(r.body);
            if (Array.isArray(j.data)) out.images = j.data.filter(Boolean);
          } catch (_) {}
        }
      }
      return out;
    }

    if (resTag === 'webtoon' || /webtoons\.com/i.test(u)) {
      out.referer = 'https://www.webtoons.com/';
      let viewer = /viewer\?/i.test(u) ? u : '';
      if (!viewer && u) {
        const res = await resolveWebtoon(book || { url: u }).catch(() => ({ links: [] }));
        const firstEp = (res.links || []).find(x => x && x.episodeViewerUrl);
        if (firstEp) viewer = firstEp.episodeViewerUrl;
      }
      if (viewer) out.images = await extractWebtoonEpisodeImages(viewer).catch(() => []);
      return out;
    }

    if (resTag === 'tapas' || /tapas\.io/i.test(u)) {
      out.referer = 'https://tapas.io/';
      let epU = /\/episode\/\d+/i.test(u) ? u : '';
      if (!epU && u) {
        const res = await resolveTapas(book || { url: u }).catch(() => ({ links: [] }));
        const firstEp = (res.links || []).find(x => x && x.episodeViewerUrl);
        if (firstEp) epU = firstEp.episodeViewerUrl;
      }
      if (epU) out.images = await extractTapasEpisodeImages(epU).catch(() => []);
      return out;
    }

    if (resTag === 'comicverse' || /arcomixverse\.blogspot\.com/i.test(u)) {
      out.referer = 'https://arcomixverse.blogspot.com/';
      let bodyHtml = (u === (book && book.url) && book && book.extra && book.extra.contentHtml) ? book.extra.contentHtml : '';
      if (!bodyHtml && u) {
        const r = await withTimeout(KTB.http(u, { headers: { Referer: out.referer } }), 6500, { code: 0, body: '' });
        if (r.code === 200 && r.body) bodyHtml = r.body;
      }
      out.images = extractComicverseImages(bodyHtml);
      if (bodyHtml) out.directLinks = extractComicExternalLinks(bodyHtml, u || out.referer, 'Comicverse عربي');
      return out;
    }

    if (resTag === 'globalcomix' || /globalcomix\.com/i.test(u)) {
      out.referer = 'https://globalcomix.com/';
      const res = await resolveGlobalComix(book || { url: u }).catch(() => ({ links: [] }));
      const firstRel = (res.links || []).find(x => x && Array.isArray(x.imageUrls) && x.imageUrls.length);
      if (firstRel) out.images = firstRel.imageUrls;
      return out;
    }

    if (resTag === 'comicsgate' || /comicsgate\.net/i.test(u)) {
      out.referer = 'https://www.comicsgate.net/';
      if (/\/cglist\//i.test(u)) {
        out.images = await extractComicsGateGallery(u).catch(() => []);
      }
      if (!out.images.length && u) {
        const r = await withTimeout(KTB.http(u, { headers: { Referer: out.referer } }), 6500, { code: 0, body: '' });
        if (r.code === 200 && r.body) {
          const galM = r.body.match(/https?:\/\/(?:www\.)?comicsgate\.net\/cglist\/[^"'\s<>?]+/i);
          if (galM && !/\/cglist\/?$/i.test(galM[0])) {
            out.images = await extractComicsGateGallery(galM[0]).catch(() => []);
          }
          out.directLinks = extractComicExternalLinks(r.body, u, 'ComicsGate');
          if (!out.images.length) {
            const doc = parseDoc(r.body);
            const art = doc.querySelector('.entry-content, article, .post-content') || doc.body;
            const artImgs = [];
            (art || doc).querySelectorAll('img').forEach((im) => {
              const s = im.getAttribute('data-src') || im.getAttribute('src') || '';
              if (s && /uploads\//i.test(s) && !/avatar|emoji|hupso|logo/i.test(s) && !artImgs.includes(s)) artImgs.push(s);
            });
            out.images = artImgs.slice(0, 20);
            out.htmlText = stripTags((art && art.innerHTML) || '').slice(0, 1200);
          }
        }
      }
      return out;
    }

    if (resTag === 'mangadex' || /mangadex\.org/i.test(u) || l.mangadexChapterId) {
      out.referer = 'https://mangadex.org/';
      let chRef = l.mangadexChapterId || (/mangadex\.org\/chapter\//i.test(u) ? u : '');
      if (!chRef && u) {
        const res = await resolveMangaDex(book || { url: u }).catch(() => ({ links: [] }));
        const firstCh = (res.links || []).find(x => x && x.mangadexChapterId);
        if (firstCh) chRef = firstCh.mangadexChapterId;
      }
      if (chRef) out.images = await extractMangaDexChapterImages(chRef).catch(() => []);
      return out;
    }

    if (resTag === 'azoramoon' || /azoramoon\.com/i.test(u)) {
      out.referer = 'https://azoramoon.com/';
      let chU = /\/series\/[^/]+\/chapter-/i.test(u) ? u : '';
      if (!chU && u) {
        const res = await resolveAzoraMoon(book || { url: u }).catch(() => ({ links: [] }));
        const firstCh = (res.links || []).find(x => x && x.episodeViewerUrl);
        if (firstCh) chU = firstCh.episodeViewerUrl;
      }
      if (chU) out.images = await extractAzoraChapterImages(chU).catch(() => []);
      return out;
    }

    if (resTag === 'olympustaff' || /olympustaff\.com/i.test(u)) {
      out.referer = 'https://olympustaff.com/';
      let chU = /\/series\/[^/]+\/\d+/i.test(u) ? u : '';
      if (!chU && u) {
        const res = await resolveOlympusStaff(book || { url: u }).catch(() => ({ links: [] }));
        const firstCh = (res.links || []).find(x => x && x.episodeViewerUrl);
        if (firstCh) chU = firstCh.episodeViewerUrl;
      }
      if (chU) out.images = await extractOlympusChapterImages(chU).catch(() => []);
      return out;
    }

    if (resTag === 'mangapill' || /mangapill\.com/i.test(u)) {
      out.referer = 'https://mangapill.com/';
      let chU = /\/chapters\//i.test(u) ? u : '';
      if (!chU && u) {
        const res = await resolveMangapill(book || { url: u }).catch(() => ({ links: [] }));
        const firstCh = (res.links || []).find(x => x && x.episodeViewerUrl);
        if (firstCh) chU = firstCh.episodeViewerUrl;
      }
      if (chU) out.images = await extractMangapillChapterImages(chU).catch(() => []);
      return out;
    }

    if (resTag === 'arabcomics' || resTag === 'azcomics' || /arabcomics\.net|azcomics/i.test(u)) {
      const res = (resTag === 'azcomics' || /azcomics/i.test(u))
        ? await resolveAzComics(book || { url: u }).catch(() => ({ links: [] }))
        : await resolveArabComics(book || { url: u }).catch(() => ({ links: [] }));
      if (res.cover && !out.cover) out.cover = res.cover;
      out.directLinks = (res.links || []).filter(x => x && x.kind !== 'comic_stream');
      return out;
    }
    return out;
  }

  async function searchComicPlatform(platformId, q, opts) {
    return [];
  }

  // ------------------------------------------------------------------ Fast Direct Download Engines (PDF Room, Sci-Hub, ebook-hunter, Magazines)
  const ADULT_MAGAZINE_BLOCK_RE = /\b(playboy|penthouse|hustler|maxim|fhm|playgirl|boudoir|lingerie|swimsuit|glamour\s*nude|erotica|erotic|fetish|boudoir|nude|naked|xxx|adult\s*magazine|18\+|nsfw|pinup|pin-up|sexy|sensual|babe|bikini\s*special|hentai|porn)\b/i;

  function isAdultMagazineTitle(txt) {
    const s = String(txt || '');
    if (!s) return false;
    return ADULT_MAGAZINE_BLOCK_RE.test(s) || isAdultOrNsfwContent({ title: s });
  }

  function extractDoiFromText(txt) {
    const m = String(txt || '').match(/\b(10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+)\b/);
    return m ? m[1].replace(/[.,;)\]]+$/, '') : '';
  }

  async function searchPdfRoom(q, opts) {
    const query = String(q || '').trim();
    if (!query || query.length < 2 || isAdultQuery(query)) return [];
    const searchUrl = 'https://pdfroom.com/search?q=' + encodeURIComponent(query);
    const r = await withTimeout(KTB.http(searchUrl, { timeoutMs: 4200, priority: (opts && opts.priority) || 'normal', tag: (opts && opts.tag) || 'search' }), 4500, null);
    if (!r || r.code !== 200 || !r.body || r.body.length < 500) return [];
    if (r.finalUrl && /^https?:\/\/(?:www\.)?pdfroom\.com\/?$/i.test(String(r.finalUrl).trim())) return [];
    const doc = parseDoc(r.body);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('a[href*="/books/"]').forEach((a) => {
      const href = absUrl(searchUrl, a.getAttribute('href') || '');
      if (!href || seen.has(href)) return;
      const card = a.closest('div, li, article') || a;
      const tEl = card.querySelector('h2, h3, h4, .title') || a;
      const title = stripTags(tEl.textContent || a.getAttribute('title') || '').trim();
      if (!title || title.length < 2) return;
      if (isAdultOrNsfwContent({ title, url: href })) return;
      seen.add(href);
      const img = card.querySelector('img');
      const cov = img ? absUrl(searchUrl, img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
      const meta = stripTags(card.textContent || '');
      const pm = meta.match(/(\d+)\s*pages?/i);
      out.push(normBook({
        title,
        author: '',
        cover: cov,
        url: href,
        pages: pm ? pm[1] : '',
        source: 'PDF Room',
        sourceId: 'pdfroom',
        lang: isArabicText(title) ? 'ar' : 'en',
        format: 'pdf',
        resolverType: 'pdfroom',
      }));
    });
    return out.slice(0, 14);
  }

  async function resolvePdfRoom(book) {
    const links = [];
    let cover = book.cover || '';
    if (!book || !book.url) return { links, cover };
    const r = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, null);
    if (!r || r.code !== 200 || !r.body) return { links, cover };
    const html = r.body;
    const readerMatch = html.match(/https?:\/\/app\.pdfroom\.com\/edit\?[^"'\s<>]*source=([^"'\s<>&]+)/i);
    if (readerMatch && readerMatch[1]) {
      let pdfUrl = readerMatch[1];
      try { pdfUrl = decodeURIComponent(pdfUrl); } catch (_) { }
      if (/^https?:\/\//i.test(pdfUrl)) {
        links.push({
          label: 'PDF Room — تحميل مباشر (PDF)',
          format: 'pdf',
          source: 'PDF Room',
          url: pdfUrl,
          referer: book.url,
        });
      }
    }
    const directM = html.match(/https?:\/\/f\.openpdfs\.org\/[A-Za-z0-9_-]+\.pdf/i);
    if (directM && !links.some(l => l.url === directM[0])) {
      links.push({
        label: 'PDF Room — رابط PDF مباشر',
        format: 'pdf',
        source: 'PDF Room',
        url: directM[0],
        referer: book.url,
      });
    }
    return { links, cover };
  }

  async function resolveSciHub(bookOrDoi) {
    const doi = typeof bookOrDoi === 'string'
      ? extractDoiFromText(bookOrDoi)
      : extractDoiFromText((bookOrDoi && ((bookOrDoi.extra && bookOrDoi.extra.doi) || bookOrDoi.url || bookOrDoi.title)) || '');
    if (!doi) return { links: [], title: '', author: '' };
    const bases = MIRRORS.scihub || ['https://sci-hub.su', 'https://sci-hub.st', 'https://sci-hub.ru'];
    for (const base of bases) {
      const targetUrl = base + '/' + doi;
      const r = await withTimeout(KTB.http(targetUrl, { timeoutMs: 4000, priority: 'high', tag: 'modal' }), 4300, null);
      if (!r || r.code !== 200 || !r.body || r.body.length < 300) continue;
      const html = r.body;
      let pdfUrl = '';
      const metaM = html.match(/<meta[^>]+name=["']citation_pdf_url["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']citation_pdf_url["']/i);
      if (metaM && metaM[1]) {
        pdfUrl = absUrl(base, metaM[1]);
      } else {
        const embM = html.match(/<(?:embed|iframe)[^>]+src=["']([^"']+\.pdf[^"']*)["']/i);
        if (embM && embM[1]) pdfUrl = absUrl(base, embM[1].split('#')[0]);
      }
      if (pdfUrl) {
        const tM = html.match(/<title>([^<]+)<\/title>/i);
        const title = tM ? stripTags(tM[1]).replace(/\s*\|\s*Sci-Hub.*$/i, '').trim() : ('DOI: ' + doi);
        return {
          title: title || ('DOI: ' + doi),
          author: '',
          links: [{
            label: 'Sci-Hub — تحميل مباشر للبحث (PDF)',
            format: 'pdf',
            source: 'Sci-Hub',
            url: pdfUrl,
            referer: targetUrl,
          }],
        };
      }
    }
    return { links: [], title: '', author: '' };
  }

  async function searchSciHub(q) {
    const doi = extractDoiFromText(q);
    if (!doi) return [];
    const res = await resolveSciHub(doi);
    if (!res.links.length) return [];
    return [normBook({
      title: res.title || ('DOI: ' + doi),
      author: res.author || 'Sci-Hub Academic Paper',
      cover: '',
      url: res.links[0].referer || ('https://sci-hub.su/' + doi),
      dlUrl: res.links[0].url,
      source: 'Sci-Hub',
      sourceId: 'scihub',
      lang: 'en',
      format: 'pdf',
      resolverType: 'scihub',
      extra: { doi },
    })];
  }

  async function searchEbookHunter(q, opts) {
    const query = String(q || '').trim();
    if (!query || query.length < 2 || isAdultQuery(query)) return [];
    const searchUrl = 'https://ebook-hunter.org/search/?keyword=' + encodeURIComponent(query);
    const r = await withTimeout(KTB.http(searchUrl, { timeoutMs: 4200, priority: (opts && opts.priority) || 'normal', tag: (opts && opts.tag) || 'search' }), 4500, null);
    if (!r || r.code !== 200 || !r.body || r.body.length < 500) return [];
    if (r.finalUrl && /^https?:\/\/(?:www\.)?pdfroom\.com\/?$/i.test(String(r.finalUrl).trim())) return [];
    const doc = parseDoc(r.body);
    const out = [];
    const seen = new Set();
    doc.querySelectorAll('a[href*="_"]').forEach((a) => {
      const href = absUrl(searchUrl, a.getAttribute('href') || '');
      if (!href || seen.has(href) || !/\/[^/]+_[0-9a-f]{16,32}\/?$/i.test(href)) return;
      const card = a.closest('div, li, article') || a;
      const tEl = card.querySelector('h2, h3, h4, .index_box_title, .title') || a;
      const title = stripTags(tEl.textContent || a.getAttribute('title') || '').trim();
      if (!title || title.length < 2 || isAdultOrNsfwContent({ title, url: href })) return;
      seen.add(href);
      const img = card.querySelector('img');
      const cov = img ? absUrl(searchUrl, img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
      const fmt = /\bepub\b/i.test(title) ? 'epub' : 'pdf';
      out.push(normBook({
        title: title.replace(/\s*\((?:pdf|epub|azw3|mobi)\)\s*$/i, '').trim(),
        author: '',
        cover: cov,
        url: href,
        source: 'ebook-hunter',
        sourceId: 'ebookhunter',
        lang: isArabicText(title) ? 'ar' : 'en',
        format: fmt,
        resolverType: 'ebookhunter',
      }));
    });
    return out.slice(0, 14);
  }

  async function resolveEbookHunter(book) {
    const links = [];
    if (!book || !book.url) return { links };
    const r = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, null);
    if (!r || r.code !== 200 || !r.body) return { links };
    const doc = parseDoc(r.body);
    const seen = new Set();
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = absUrl(book.url, a.getAttribute('href') || '');
      if (!href || seen.has(href)) return;
      if (/udncoeln|doubleclick|googlesyndication|adsystem|facebook\.com|twitter\.com|t\.me/i.test(href)) return;
      if (/tiny-files\.com|uploadrar|mediafire|mega\.nz|drive\.google|\.pdf($|\?)|\.epub($|\?)/i.test(href)) {
        seen.add(href);
        const isDirect = /\.(pdf|epub)($|\?)/i.test(href) && !/tiny-files\.com/i.test(href);
        const fmt = /\.epub/i.test(href) ? 'epub' : 'pdf';
        links.push({
          label: 'ebook-hunter — ' + (isDirect ? ('تحميل مباشر (' + fmt.toUpperCase() + ')') : 'صفحة التحميل'),
          format: fmt,
          kind: isDirect ? 'direct' : 'webview_dl',
          source: 'ebook-hunter',
          url: href,
          referer: book.url,
        });
      }
    });
    return { links: links.slice(0, 5) };
  }

  async function searchMagazinesFast(q, opts) {
    const query = String(q || '').trim();
    if (!query || query.length < 2 || isAdultQuery(query) || isAdultMagazineTitle(query)) return [];
    const tag = (opts && opts.tag) || 'search';
    const prio = (opts && opts.priority) || 'normal';
    const dmUrl = 'https://downmagaz.net/?do=search&subaction=search&story=' + encodeURIComponent(query);
    const fmUrl = 'https://freemagazines.top/?s=' + encodeURIComponent(query);
    const pmUrl = 'https://pdfmagazines.club/index.php?do=search&subaction=search&story=' + encodeURIComponent(query);
    const [dmR, fmR, pmR] = await Promise.all([
      withTimeout(KTB.http(dmUrl, { timeoutMs: 4000, priority: prio, tag }), 4300, null),
      withTimeout(KTB.http(fmUrl, { timeoutMs: 4000, priority: prio, tag }), 4300, null),
      withTimeout(KTB.http(pmUrl, { timeoutMs: 4000, priority: prio, tag }), 4300, null),
    ]);
    const out = [];
    const seen = new Set();

    if (dmR && dmR.code === 200 && dmR.body) {
      const doc = parseDoc(dmR.body);
      doc.querySelectorAll('a[href*=".html"]').forEach((a) => {
        const href = absUrl(dmUrl, a.getAttribute('href') || '');
        if (!href || seen.has(href) || !/downmagaz\.net\/[^/]+\/\d+-[^/]+\.html/i.test(href)) return;
        const card = a.closest('article, .shortstory, .story, div') || a;
        const tEl = card.querySelector('h2, h3, .title') || a;
        const title = stripTags(tEl.textContent || a.getAttribute('title') || '').trim();
        if (!title || title.length < 3 || isAdultMagazineTitle(title + ' ' + href)) return;
        seen.add(href);
        const img = card.querySelector('img');
        const cov = img ? absUrl(dmUrl, img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
        out.push(normBook({
          title,
          author: 'DownMagaz',
          cover: cov,
          url: href,
          source: 'DownMagaz',
          sourceId: 'downmagaz',
          cat: 'magazines',
          lang: 'en',
          format: 'pdf',
          resolverType: 'magazine_post',
        }));
      });
    }

    if (fmR && fmR.code === 200 && fmR.body) {
      const doc = parseDoc(fmR.body);
      doc.querySelectorAll('h2 a[href], h3 a[href]').forEach((a) => {
        const href = absUrl(fmUrl, a.getAttribute('href') || '');
        if (!href || seen.has(href) || /category|tag|page|wp-|author|donation|contact|dmca|privacy/i.test(href)) return;
        const title = stripTags(a.textContent || '').trim();
        if (!title || title.length < 3 || isAdultMagazineTitle(title + ' ' + href)) return;
        seen.add(href);
        const card = a.closest('article, div') || a;
        const img = card.querySelector('img');
        const cov = img ? absUrl(fmUrl, img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
        out.push(normBook({
          title,
          author: 'Free Magazines',
          cover: cov,
          url: href,
          source: 'Free Magazines',
          sourceId: 'freemagazines',
          cat: 'magazines',
          lang: 'en',
          format: 'pdf',
          resolverType: 'magazine_post',
        }));
      });
    }

    if (pmR && pmR.code === 200 && pmR.body) {
      const doc = parseDoc(pmR.body);
      doc.querySelectorAll('a[href*=".html"]').forEach((a) => {
        const href = absUrl(pmUrl, a.getAttribute('href') || '');
        if (!href || seen.has(href) || !/pdfmagazines\.club\/[^/]+\/\d+-/i.test(href)) return;
        const card = a.closest('article, .shortstory, .story, div') || a;
        const tEl = card.querySelector('h2, h3, .title') || a;
        const title = stripTags(tEl.textContent || a.getAttribute('title') || '').trim();
        if (!title || title.length < 3 || isAdultMagazineTitle(title + ' ' + href)) return;
        seen.add(href);
        const img = card.querySelector('img');
        const cov = img ? absUrl(pmUrl, img.getAttribute('data-src') || img.getAttribute('src') || '') : '';
        out.push(normBook({
          title,
          author: 'PDFMagazines',
          cover: cov,
          url: href,
          source: 'PDFMagazines Club',
          sourceId: 'pdfmagazines',
          cat: 'magazines',
          lang: 'en',
          format: 'pdf',
          resolverType: 'magazine_post',
        }));
      });
    }

    return out.slice(0, 15);
  }

  async function resolveMagazinePost(book) {
    const links = [];
    if (!book || !book.url || isAdultMagazineTitle((book.title || '') + ' ' + book.url)) return { links };
    const r = await withTimeout(KTB.http(book.url, { timeoutMs: 4200, priority: 'high', tag: 'modal' }), 4500, null);
    if (!r || r.code !== 200 || !r.body) return { links };
    const doc = parseDoc(r.body);
    const seen = new Set();
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = absUrl(book.url, a.getAttribute('href') || '');
      if (!href || seen.has(href)) return;
      if (/downmagaz\.net|freemagazines\.top|pdfmagazines\.club|facebook|twitter|pinterest|telegram|t\.me|whatsapp/i.test(href)) return;
      if (/nfile\.cc|dwp\.la|easyupload|novafile|turbobit|katfile|rapidgator|mega\.nz|mediafire|drive\.google|uploady|ddownload|workupload|\.pdf($|\?)/i.test(href)) {
        seen.add(href);
        const isDirect = /\.pdf($|\?)/i.test(href);
        links.push({
          label: (book.source || 'Magazines') + ' — ' + (isDirect ? 'تحميل مباشر (PDF)' : 'رابط التحميل'),
          format: 'pdf',
          kind: isDirect ? 'direct' : 'webview_dl',
          source: book.source || 'Magazines',
          url: href,
          referer: book.url,
        });
      }
    });
    return { links: links.slice(0, 5) };
  }

  // ------------------------------------------------------------------ Unified Resolver for Book Detail
  async function resolveBookDownloads(book) {
    const links = [];
    let summary = book.summary;
    let cover = book.cover;
    let pages = cleanPagesCount(book.pages);

    if (book.dlUrl) {
      const bookFmt = String(book.format || 'pdf').trim() || 'pdf';
      links.push({
        label: 'تحميل مباشر (' + bookFmt.toUpperCase() + ')',
        format: bookFmt,
        size: book.size || '',
        source: book.source || 'رابط مباشر',
        url: book.dlUrl,
        referer: book.referer || book.url,
      });
    }
    if (book.extra && book.extra.formats && typeof book.extra.formats === 'object' && !Array.isArray(book.extra.formats)) {
      Object.entries(book.extra.formats).forEach(([fmt, fUrl]) => {
        if (!fUrl) return;
        links.push({
          label: 'تحميل مباشر (' + String(fmt).toUpperCase() + ')',
          format: String(fmt).toLowerCase(),
          source: book.source || 'رابط مباشر',
          url: String(fUrl),
          referer: book.referer || book.url || '',
        });
      });
    }

    const rt = book.resolverType || '';
    if (rt === 'foulabook') {
      const res = await resolveFoulabook(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'فولة بوك' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover) cover = res.cover;
      if (res.pages && !pages) pages = cleanPagesCount(res.pages);
    } else if (rt === 'alukah') {
      const res = await resolveAlukah(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'مكتبة الألوكة' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'maktaba_amma') {
      const res = await resolveMaktabaAmma(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'المكتبة العامة' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'alarabimag') {
      const res = await resolveAlarabimag(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'مجلة العرب' }, l)));
    } else if (rt === '8gharb') {
      const res = await resolve8gharb(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'قهوة 8 غرب' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
      if (res.pages && !pages) pages = cleanPagesCount(res.pages);
    } else if (rt === 'scribd') {
      const res = await resolveScribd(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Scribd' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
      if (res.pages && !pages) pages = cleanPagesCount(res.pages);
    } else if (rt === 'hindawi') {
      const res = await resolveHindawi(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'مؤسسة هنداوي' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover) cover = res.cover;
    } else if (rt === 'wikisource') {
      const res = await resolveWikisource(book);
      res.links.forEach(l => links.push(Object.assign({ source: book.source || 'ويكي مصدر' }, l)));
    } else if (rt === 'telegram') {
      const res = await resolveTelegramPost(book, book.opts);
      links.push(...res.links);
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'yskcomics') {
      const res = await resolveYskComic(book);
      res.links.forEach(l => links.push(Object.assign({ source: book.source || 'YSK Comics' }, l)));
      if (res.summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'getcomics') {
      const res = await resolveGetComics(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'GetComics' }, l)));
    } else if (rt === 'comicsgate') {
      const res = await resolveComicsGate(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'ComicsGate' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'arabcomics') {
      const res = await resolveArabComics(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'عرب كوميكس' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'comicverse') {
      const res = await resolveComicverse(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Comicverse عربي' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'azcomics') {
      const res = await resolveAzComics(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'AZComics' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'webtoon') {
      const res = await resolveWebtoon(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'WEBTOON' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'globalcomix') {
      const res = await resolveGlobalComix(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'GlobalComix' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'tapas') {
      const res = await resolveTapas(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Tapas' }, l)));
      if (res.summary && !summary) summary = res.summary;
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'mangadex') {
      const res = await resolveMangaDex(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'MangaDex' }, l)));
    } else if (rt === 'azoramoon') {
      const res = await resolveAzoraMoon(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'أزورا مانهوا ومانجا' }, l)));
      if (res.summary && !summary) summary = res.summary;
    } else if (rt === 'olympustaff') {
      const res = await resolveOlympusStaff(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'أولمبوس مانجا ومانهوا' }, l)));
    } else if (rt === 'mangapill') {
      const res = await resolveMangapill(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Mangapill' }, l)));
    } else if (rt === 'archive' && book.extra && book.extra.iaId) {
      const preferCbz = Boolean(book.isComic || book.cat === 'comics_manga' || book.format === 'cbz' || book.extra.preferCbz);
      const iaFiles = await resolveArchive(book.extra.iaId, book.title, { preferCbz });
      if (iaFiles.length) {
        links.push(...iaFiles);
      } else if (book.title) {
        const cleanT = cleanSearchTitle(book.title, book.author) || book.title;
        const engSeg = String(book.title || '').includes('—') ? String(book.title).split('—').slice(1).join(' ').trim() : '';
        const altEng = engSeg && !isArabicText(engSeg) ? engSeg : '';
        const altHits = await withTimeout(searchArchive(altEng || cleanT, { arabicOnly: false, rows: 6 }), 4500, []);
        const matchedAlt = (altHits || []).filter(c => c && c.extra && c.extra.iaId && c.extra.iaId !== book.extra.iaId && isStrictSameBook(book.title, c.title, book.author, c.author, altEng));
        if (matchedAlt.length) {
          const altResolved = await Promise.all(matchedAlt.slice(0, 2).map(c => resolveArchive(c.extra.iaId, altEng || cleanT, { preferCbz }).catch(() => [])));
          altResolved.forEach(arr => links.push(...arr));
        }
      }
    } else if (rt === 'waqfeya') {
      const res = await resolveWaqfeya(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'المكتبة الوقفية' }, l)));
      if (res.pages && !pages) pages = cleanPagesCount(res.pages);
    } else if (rt === 'libgen') {
      const res = await resolveLibgen(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Library Genesis' }, l)));
      if (res.cover) cover = res.cover;
    } else if (rt === 'openlibrary') {
      const res = await resolveOpenLibrary(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'OpenLibrary / Archive' }, l)));
      if (res.summary) summary = res.summary;
    } else if (rt === 'opentextbooks') {
      const res = await resolveOpenTextbooks(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Open Textbooks' }, l)));
    } else if (rt === 'oa_landing') {
      const res = await resolveOaLanding(book);
      res.links.forEach(l => links.push(Object.assign({ source: book.source || 'Open Access' }, l)));
    } else if (rt === 'pdfroom') {
      const res = await resolvePdfRoom(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'PDF Room' }, l)));
      if (res.cover && !cover) cover = res.cover;
    } else if (rt === 'scihub') {
      const res = await resolveSciHub(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'Sci-Hub' }, l)));
    } else if (rt === 'ebookhunter') {
      const res = await resolveEbookHunter(book);
      res.links.forEach(l => links.push(Object.assign({ source: 'ebook-hunter' }, l)));
    } else if (rt === 'magazine_post') {
      const res = await resolveMagazinePost(book);
      res.links.forEach(l => links.push(Object.assign({ source: book.source || 'Magazines' }, l)));
    } else if (rt.startsWith('web_')) {
      const engId = rt.slice(4);
      const res = await resolveWebEngine(engId, book);
      res.links.forEach(l => links.push(Object.assign({ source: book.source || engId }, l)));
    }

    const seen = new Set();
    const deduped = links.filter((l) => {
      if (!l || !l.url) return false;
      const dk = (l.kind || 'direct') + '|' + (l.chapterSlug || '') + '|' + l.url;
      if (seen.has(dk)) return false;
      seen.add(dk);
      return true;
    });

    return { links: deduped, summary, cover, pages };
  }

  const BOOK_DETAILS_KEY = 'wq_book_details_v3';
  const BOOK_DETAILS_KV = 'book_details_v3';
  const LINKS_CACHE_TTL = 3 * 24 * 60 * 60 * 1000;
  const linksCache = new Map();
  let _bookDetailsSaveTimer = null;

  (function loadPersistedBookDetails() {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem('wq_book_details_v1');
      if (typeof window !== 'undefined' && window.Native && typeof window.Native.writePersistKv === 'function') {
        window.Native.writePersistKv('book_details_v1', '');
      }
    } catch (_) {}
    let raw = '';
    try {
      if (typeof window !== 'undefined' && window.Native && typeof window.Native.readPersistKv === 'function') {
        raw = window.Native.readPersistKv(BOOK_DETAILS_KV) || '';
      }
    } catch (_) {}
    if (!raw) {
      try {
        if (typeof localStorage !== 'undefined') {
          raw = localStorage.getItem(BOOK_DETAILS_KEY) || '';
          if (raw && typeof window !== 'undefined' && window.Native && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv(BOOK_DETAILS_KV, raw);
          }
        }
      } catch (_) {}
    }
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const entries = Array.isArray(parsed) ? parsed : [];
      const now = Date.now();
      for (const pair of entries) {
        if (!Array.isArray(pair) || pair.length < 2) continue;
        const k = pair[0];
        const v = pair[1];
        if (!k || !v || (now - (Number(v.at) || 0)) >= LINKS_CACHE_TTL) continue;
        if (!Array.isArray(v.links) || !v.links.length) continue;
        linksCache.set(k, v);
      }
    } catch (_) {}
  })();

  function scheduleSaveBookDetailsCache() {
    if (_bookDetailsSaveTimer) return;
    _bookDetailsSaveTimer = setTimeout(() => {
      _bookDetailsSaveTimer = null;
      try {
        while (linksCache.size > 320) {
          linksCache.delete(linksCache.keys().next().value);
        }
        const serializable = [];
        for (const [k, v] of linksCache.entries()) {
          if (!v || !Array.isArray(v.links) || !v.links.length) continue;
          serializable.push([k, {
            at: v.at || Date.now(),
            links: v.links.slice(0, 14),
            cover: v.cover || '',
            summary: String(v.summary || '').slice(0, 900),
            pages: v.pages || '',
          }]);
        }
        const raw = JSON.stringify(serializable);
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(BOOK_DETAILS_KEY, raw); } catch (_) {}
        try {
          if (typeof window !== 'undefined' && window.Native && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv(BOOK_DETAILS_KV, raw);
          }
        } catch (_) {}
      } catch (_) {}
    }, 600);
  }

  function bookDetailCacheKeys(book) {
    if (!book || !book.title) return { primary: '', byTitle: '' };
    const cleanTitle = cleanSearchTitle(book.title, book.author);
    const rt = book.resolverType || '';
    const normT = normalizeText(cleanTitle);
    return {
      primary: rt + '|' + (book.url || '') + '|' + normT,
      byTitle: normT ? ('t|' + normT) : '',
    };
  }

  function peekCachedBookDetails(book) {
    const keys = bookDetailCacheKeys(book);
    if (!keys.primary && !keys.byTitle) return null;
    const cached = linksCache.get(keys.primary) || (keys.byTitle ? linksCache.get(keys.byTitle) : null);
    if (!cached || (Date.now() - (Number(cached.at) || 0)) >= LINKS_CACHE_TTL) return null;
    const filteredLinks = Array.isArray(cached.links) ? cached.links.filter(l => l && l.kind !== 'web_search_dl') : [];
    if (!filteredLinks.length) return null;
    const cachedCov = cached.cover && !isLowPriorityScanCover(cached.cover) ? cached.cover : '';
    const bookCov = (book && book.cover && !isLowPriorityScanCover(book.cover)) ? book.cover : '';
    return {
      links: filteredLinks.slice(),
      cover: cachedCov || bookCov || '',
      summary: ensureArabicSummary(book, cached.summary || (book && (book.summary || book.desc)) || ''),
      pages: cached.pages || cleanPagesCount(book && book.pages),
      at: cached.at,
    };
  }

  const AR_CAT_LABELS = {
    mystery_classics: 'الغموض والكلاسيكيات الأدبية',
    psychology_habits: 'علم النفس وبناء العادات وتطوير الذات',
    medicine_neuro: 'الطب وعلوم الأعصاب والصحة',
    marketing_strategy: 'التسويق والإدارة والاستراتيجية',
    arabic_novels: 'الأدب والرواية العربية',
    languages_skills: 'اللغات وتطوير المهارات',
    history_thought: 'التاريخ والفكر والحضارة',
    tech_ai: 'التقنية والبرمجة والذكاء الاصطناعي',
    comics_manga: 'الكوميكس والقصص المصورة',
    islamic_heritage: 'التراث والفكر الإسلامي',
    scifi_fantasy: 'الخيال العلمي والفانتازيا',
    science_cosmos: 'العلوم والفضاء والمعرفة',
    philosophy_wisdom: 'الفلسفة والمنطق والاجتماع',
    poetry_arts: 'الشعر والبلاغة والأدب',
    novels_horror_thriller: 'روايات الرعب والتشويق',
    novels_social_drama: 'الروايات الاجتماعية والدرامية',
    novels_historical: 'الروايات التاريخية والملاحم',
    sociology_society: 'علم الاجتماع والأنثروبولوجيا',
    law_economics: 'القانون والاقتصاد والمالية',
    education_pedagogy: 'التربية والتعليم وتنشئة الأبناء',
    biography_memoirs: 'السير الذاتية والمذكرات',
    misc_books: 'كتب متنوعة وثقافة عامة',
  };

  function isArabicBookObj(book) {
    if (!book) return false;
    return book.lang === 'ar'
      || isArabicText(book.title || '')
      || (Array.isArray(book.langs) && book.langs.includes('ar'));
  }

  function findCuratedArabicDesc(book) {
    const cur = (typeof window !== 'undefined' && window.KOTOB_CATALOG && Array.isArray(window.KOTOB_CATALOG.CURATED))
      ? window.KOTOB_CATALOG.CURATED : null;
    if (!cur || !book || !book.title) return '';
    const key = normalizeText(cleanSearchTitle(book.title, book.author));
    if (!key) return '';
    for (const c of cur) {
      if (!c || c._fromVault || !c.desc || !isArabicText(c.desc)) continue;
      const ck = normalizeText(cleanSearchTitle(c.title || ''));
      if (ck && (ck === key || ck.includes(key) || key.includes(ck))) return c.desc;
    }
    return '';
  }

  function buildArabicFallbackSummary(book) {
    const cleanT = cleanSearchTitle((book && book.title) || '', book && book.author) || (book && book.title) || 'هذا الكتاب';
    const cleanA = cleanAuthorName((book && book.author) || '');
    const catTxt = (book && (book.subCat || AR_CAT_LABELS[book.cat])) || '';
    const parts = ['«' + cleanT + '» كتاب'];
    if (cleanA && cleanA !== 'مؤلف غير محدد') parts[0] += ' من تأليف ' + cleanA;
    if (catTxt) parts.push('في مجال ' + catTxt);
    const meta = [];
    const pg = cleanPagesCount(book && book.pages);
    if (pg) meta.push(pg + ' صفحة');
    if (book && book.year) meta.push('سنة ' + book.year);
    if (book && book.source && isArabicText(book.source)) meta.push('مصدر ' + book.source);
    let out = parts.join(' ') + (meta.length ? ' (' + meta.join(' • ') + ')' : '') + '.';
    if (Array.isArray(book && book.microTags) && book.microTags.length) {
      const arTags = book.microTags.filter(isArabicText).slice(0, 4);
      if (arTags.length) out += ' يتناول محاور: ' + arTags.join('، ') + '.';
    }
    out += ' متوفر للتصفح والتحميل المباشر داخل مكتبة مداد.';
    return out;
  }

  /**
   * Ensures Arabic books always display an Arabic description and are never overwritten
   * by English synopses fetched from international APIs (OpenLibrary, Archive, Scribd).
   */
  function ensureArabicSummary(book, candidateSummary) {
    const isAr = isArabicBookObj(book);
    const candidates = [candidateSummary, book && book.desc, book && book.summary]
      .map(s => stripTags(s || '').trim())
      .filter(s => s && s !== 'جاري جلب الوصف وروابط التحميل...');
    if (!isAr) return candidates[0] || '';
    const arList = candidates.filter(isArabicText).sort((a, b) => b.length - a.length);
    if (arList.length) return arList[0];
    const curatedDesc = findCuratedArabicDesc(book);
    if (curatedDesc) return curatedDesc;
    return buildArabicFallbackSummary(book);
  }

  /**
   * True Multi-Source Mirror Aggregator (Concurrent & Timeout-Bounded):
   * Launches primary book resolution AND all mirror sweeps in parallel with per-source timeouts
   * so the fastest links appear in <1s without stalling behind slow/unreachable hosts.
   */
  async function aggregateBookLinks(book, onUpdate, opts) {
    const o = opts || {};
    const signal = o.signal || null;
    const isAborted = () => Boolean(signal && signal.aborted);
    const cleanTitle = cleanSearchTitle(book.title, book.author);
    const engPart = book.title.includes('—') ? book.title.split('—').slice(1).join(' ').trim() : '';
    const isAr = isArabicBookObj(book);
    const rt = book.resolverType || '';

    const cacheKeys = bookDetailCacheKeys(book);
    const cacheKey = cacheKeys.primary;
    const titleCacheKey = cacheKeys.byTitle;
    const cached = linksCache.get(cacheKey) || (titleCacheKey ? linksCache.get(titleCacheKey) : null);
    const cachedRealLinks = (cached && Array.isArray(cached.links))
      ? cached.links.filter(l => l && l.kind !== 'web_search_dl')
      : [];
    if (cached && (Date.now() - cached.at) < LINKS_CACHE_TTL && cachedRealLinks.length) {
      const snap = {
        links: cachedRealLinks.slice(),
        cover: cached.cover || book.cover || '',
        summary: ensureArabicSummary(book, cached.summary || book.summary || book.desc || ''),
        pages: cached.pages || cleanPagesCount(book.pages),
      };
      if (onUpdate) onUpdate(Object.assign({}, snap, { done: true, phase: 'cache' }));
      return snap;
    }

    const allLinks = [];
    const seenUrls = new Set();
    const seenMd5s = new Set();
    const seenEngIds = new Set();
    let hasRealArSummary = isAr && (isArabicText(stripTags(book.desc || '')) || isArabicText(stripTags(book.summary || '')) || !!findCuratedArabicDesc(book));
    let bestSummary = ensureArabicSummary(book, book.desc || book.summary || '');
    let bestCover = book.cover || '';
    let bestPages = cleanPagesCount(book.pages);
    const sourcesTried = new Set();

    function pushLinks(newLinks, newCover, newSummary, newPages) {
      let changed = false;
      if (newCover && (!bestCover || (isLowPriorityScanCover(bestCover) && !isLowPriorityScanCover(newCover)))) {
        bestCover = newCover;
        changed = true;
      }
      if (newPages && !bestPages) { bestPages = cleanPagesCount(newPages); if (bestPages) changed = true; }
      if (newSummary) {
        const cleanedSum = stripTags(newSummary).trim();
        if (cleanedSum) {
          if (isAr) {
            if (isArabicText(cleanedSum) && (!hasRealArSummary || cleanedSum.length > bestSummary.length + 20)) {
              bestSummary = cleanedSum;
              hasRealArSummary = true;
              changed = true;
            }
          } else if (cleanedSum.length > (bestSummary || '').length + 20) {
            bestSummary = cleanedSum;
            changed = true;
          }
        }
      }
      if (Array.isArray(newLinks)) {
        for (const l of newLinks) {
          if (!l || !l.url || seenUrls.has(l.url)) continue;
          const md5M = String(l.url).match(/get\.php\?md5=([0-9a-f]{32})/i);
          if (md5M && seenMd5s.has(md5M[1].toLowerCase())) continue;
          if (l.kind === 'web_search_dl' && l.engId && seenEngIds.has(l.engId)) continue;
          seenUrls.add(l.url);
          if (md5M) seenMd5s.add(md5M[1].toLowerCase());
          if (l.kind === 'web_search_dl' && l.engId) seenEngIds.add(l.engId);
          allLinks.push(l);
          changed = true;
        }
      }
      return changed;
    }

    const searchQuery = cleanTitle || book.query || book.title;
    const altEngQuery = engPart && !isArabicText(engPart) ? engPart : '';
    const SOURCE_MS = 6200;

    // 0ms Instant Seed Emit: only emit direct verified dlUrl immediately (interactive web mirrors appear cleanly after direct sources)
    const seedLinks = [];
    if (book.dlUrl && !/t\.me\/|scribd\.com\/search/i.test(book.dlUrl)) {
      seedLinks.push({
        label: 'نسخة مباشرة سريعة (' + String(book.format || 'PDF').toUpperCase() + ')',
        format: book.format || 'pdf',
        size: book.size || '',
        source: book.source || 'مداد',
        url: book.dlUrl,
        referer: book.url || '',
      });
    }
    if (seedLinks.length && pushLinks(seedLinks) && onUpdate) {
      onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'seed' });
    }

    const pendingVariants = [];
    const seenVariantKeys = new Set();
    if (book.url) seenVariantKeys.add((rt || '') + '|' + book.url);

    // Seed merged alternate editions from grouped search results immediately + queue full resolution of distinct sources
    if (Array.isArray(book._mergedVariants) && book._mergedVariants.length) {
      for (const mv of book._mergedVariants) {
        if (!mv) continue;
        const mSrc = mv.source || 'نسخة بديلة';
        const mvDirect = mv.directUrl || mv.dlUrl || '';
        if (mvDirect) {
          pushLinks([{
            label: mSrc + ' — تحميل مباشر (' + String(mv.format || 'PDF').toUpperCase() + ')',
            format: mv.format || 'pdf',
            source: mSrc,
            url: mvDirect,
            referer: mv.url || '',
          }], mv.cover, mv.summary, mv.pages);
        }
        if (mv.extra && mv.extra.formats) {
          Object.entries(mv.extra.formats).forEach(([fmt, u]) => {
            if (u) pushLinks([{
              label: mSrc + ' — ' + fmt.toUpperCase(),
              format: fmt,
              source: mSrc,
              url: u,
            }], mv.cover, mv.summary, mv.pages);
          });
        }
        const mvScribd = extractScribdDocId((mv.extra && mv.extra.scribdId) || mv.url || '');
        if (mvScribd) {
          pushLinks([{
            label: 'Scribd — قراءة فورية في مداد + حفظ في المكتبة',
            format: 'pdf',
            kind: 'scribd_reader',
            source: 'Scribd',
            scribdId: mvScribd,
            url: mv.url || ('https://www.scribd.com/document/' + mvScribd),
          }], mv.cover, mv.summary, mv.pages);
        }
        if (mv.resolverType && String(mv.resolverType).startsWith('web_') && mv.url && WEB_ENGINES[String(mv.resolverType).slice(4)]) {
          const mEngId = String(mv.resolverType).slice(4);
          pushLinks([{
            label: 'تحميل سريع عبر ' + mSrc,
            format: mv.format || 'pdf',
            kind: 'webview_dl',
            engId: mEngId,
            source: mSrc,
            url: mv.url,
            dlScript: WEB_ENGINES[mEngId].dlScript,
          }], mv.cover, mv.summary, mv.pages);
        } else if (mv.resolverType && (mv.url || (mv.extra && (mv.extra.iaId || mv.extra.postUrl)))) {
          const vk = String(mv.resolverType) + '|' + (mv.url || (mv.extra && (mv.extra.iaId || mv.extra.postUrl)) || '');
          if (!seenVariantKeys.has(vk)) {
            seenVariantKeys.add(vk);
            pendingVariants.push(mv);
          }
        }
      }
      if (allLinks.length && onUpdate) {
        onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'merged' });
      }
    }

    async function matchAndResolve(promiseList, sourceLabel, resolveFn, maxItems) {
      sourcesTried.add(sourceLabel);
      const list = await withTimeout(promiseList, SOURCE_MS, []);
      if (!Array.isArray(list) || !list.length) return;
      const strict = list
        .filter(c => c && isStrictSameBook(book.title || cleanTitle, c.title, book.author, c.author, altEngQuery))
        .sort((a, b) => scoreSearchRelevance(book.title || cleanTitle, b, book.author || '', altEngQuery) - scoreSearchRelevance(book.title || cleanTitle, a, book.author || '', altEngQuery));
      if (!strict.length) return;
      const picked = strict.slice(0, maxItems || 2);
      const settled = await Promise.allSettled(picked.map(c => withTimeout(resolveFn(c), 6500, { links: [] })));
      let dirty = false;
      settled.forEach((s, idx) => {
        if (s.status !== 'fulfilled' || !s.value) return;
        const cand = picked[idx];
        const v = s.value;
        const resolvedArr = Array.isArray(v) ? v : (v.links || []);
        const labeled = resolvedArr.map(l => Object.assign({ source: l.source || sourceLabel }, l));
        const usableCover = (cand && cand.lang === 'ar' && !/covers\.openlibrary/i.test(cand.cover || ''))
          ? (v.cover || cand.cover || '')
          : '';
        const candPages = (v && v.pages) || (cand && cand.pages) || '';
        const candidateCov = isAr ? usableCover : (v.cover || '');
        const safeCandidateCov = isLowPriorityScanCover(candidateCov) ? (bestCover ? '' : candidateCov) : candidateCov;
        if (pushLinks(labeled, safeCandidateCov, v.summary, candPages)) dirty = true;
      });
      if (dirty && onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: sourceLabel });
    }

    const primaryInput = rt === 'telegram' ? Object.assign({ opts: { skipFallbackMirrors: true } }, book) : book;
    const sweep = [];

    if (pendingVariants.length) {
      for (const mv of pendingVariants.slice(0, 12)) {
        const mvIn = mv.resolverType === 'telegram' ? Object.assign({ opts: { skipFallbackMirrors: true } }, mv) : mv;
        const mvSrcName = mv.source || 'نسخة مدمجة';
        sweep.push(withTimeout(resolveBookDownloads(mvIn), 4800, { links: [] }).then((mRes) => {
          const rawArr = (mRes && Array.isArray(mRes.links)) ? mRes.links : [];
          let outArr = rawArr.map(l => Object.assign({ source: l.source || mvSrcName }, l));
          if (!outArr.length && mv.resolverType === 'telegram') {
            const ch = (mv.extra && mv.extra.channel) || '';
            if (ch) {
              outArr = [{
                label: (mv.extra && mv.extra.docName ? mv.extra.docName : mv.title || book.title) + ' — قناة @' + ch,
                format: mv.format || 'pdf',
                size: mv.size || '',
                kind: 'tg_direct',
                channel: ch,
                docName: (mv.extra && mv.extra.docName) || '',
                postUrl: mv.url || '',
                source: mvSrcName,
                url: mv.url || ('https://t.me/' + ch),
              }];
            }
          }
          if (pushLinks(outArr, isAr ? (mv.cover && !/covers\.openlibrary/i.test(mv.cover) ? mv.cover : '') : (mv.cover || ''), mRes && mRes.summary, (mRes && mRes.pages) || mv.pages)) {
            if (onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: mvSrcName });
          }
        }));
      }
    }

    // 1. Primary resolution runs in parallel with mirror sweep (avoid passive background WebView stalls on web_* books)
    if (rt.startsWith('web_') && book.url && WEB_ENGINES[rt.slice(4)]) {
      const engId = rt.slice(4);
      const eng = WEB_ENGINES[engId];
      if (pushLinks([{
        label: 'تحميل مباشر عبر ' + (book.source || eng.name),
        format: book.format || 'pdf',
        kind: 'webview_dl',
        source: book.source || eng.name,
        url: book.url,
        dlScript: eng.dlScript,
      }], '', book.summary, book.pages)) {
        if (onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'primary' });
      }
    } else {
      sweep.push(withTimeout(resolveBookDownloads(primaryInput), 8500, { links: [] }).then((primary) => {
        if (pushLinks(primary.links, isAr ? primary.cover : (primary.cover || ''), primary.summary, primary.pages)) {
          if (onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'primary' });
        }
      }));
    }

    // 1b. Scribd runs right away in parallel (~300ms JSON search + 0ms resolveScribd; appears ONLY if actually matched)
    if (rt !== 'scribd') {
      const scribdTasks = [matchAndResolve(searchScribd(searchQuery, { maxPages: 1 }), 'Scribd', resolveScribd, 3)];
      if (altEngQuery && isAr) {
        scribdTasks.push(matchAndResolve(searchScribd(altEngQuery, { maxPages: 1 }), 'Scribd', resolveScribd, 2));
      }
      sweep.push(Promise.allSettled(scribdTasks));
    }

    // 1c. Telegram MTProto Bot Relay (if configured in Midad Settings — works for both Arabic & Foreign books)
    const mtCfgTop = getMtprotoConfig();
    if (mtCfgTop.url && !isAr) {
      sweep.push(withTimeout((async () => {
        const mtHits = await withTimeout(searchTelegramMtproto(altEngQuery || searchQuery, { format: book.format || 'pdf', tag: 'modal' }), 9000, []);
        const dirtyMt = mtHits.length && pushLinks(mtHits.map(m => ({
          label: 'تحميل مباشر عبر تيليجرام MTProto (' + String(m.format || 'PDF').toUpperCase() + (m.size ? ' • ' + m.size : '') + ')',
          format: m.format || 'pdf',
          size: m.size || '',
          source: m.source || ('تيليجرام @' + mtCfgTop.bot),
          url: m.dlUrl,
        })));
        if (dirtyMt && onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'تيليجرام MTProto' });
      })(), 9500, null));
    }

    if (!bestPages) {
      sweep.push(withTimeout(resolveBookPageCount(book), 4500, '').then((pg) => {
        if (pg && !bestPages) {
          bestPages = pg;
          if (onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'pages' });
        }
      }));
    }

    // 2. Internet Archive (always search open copies when primary isn't a direct dlUrl, even if rt === 'archive')
    if (rt !== 'archive' || !book.dlUrl) {
      sweep.push(matchAndResolve(
        searchArchive(searchQuery, isAr ? { arabicOnly: false, rows: 10, label: 'الأرشيف (Archive)' } : { rows: 8 }),
        'الأرشيف (Archive)',
        (c) => resolveArchive(c.extra && c.extra.iaId, cleanTitle),
        2
      ));
      if (altEngQuery && isAr) {
        sweep.push(matchAndResolve(
          searchArchive(altEngQuery, { rows: 5 }),
          'Archive (النسخة الأصلية)',
          (c) => resolveArchive(c.extra && c.extra.iaId, altEngQuery),
          1
        ));
      }
    }

    // 3. LibGen (Run Arabic query directly as well as original foreign title when present)
    if (rt !== 'libgen') {
      sweep.push(matchAndResolve(
        searchLibgen(searchQuery, { tag: 'modal', priority: 'high', signal }),
        isAr ? 'Library Genesis عربي' : 'Library Genesis',
        (c) => resolveLibgen(c),
        2
      ));
      if (altEngQuery && isAr && altEngQuery !== searchQuery) {
        sweep.push(matchAndResolve(
          searchLibgen(altEngQuery, { tag: 'modal', priority: 'high', signal }),
          'Library Genesis',
          (c) => resolveLibgen(c),
          2
        ));
      }
    }

    // 4. Arabic Libraries (Alukah, Maktaba-Amma, Foulabook, 8gharb, Alarabimag, Hindawi, Wikisource, Waqfeya, Noorbook, Anna's/WeLib)
    if (isAr) {
      if (rt !== 'alukah') {
        sweep.push(matchAndResolve(searchAlukah(searchQuery), 'مكتبة الألوكة', resolveAlukah, 2));
      }
      if (rt !== 'maktaba_amma') {
        sweep.push(matchAndResolve(searchMaktabaAmma(searchQuery), 'المكتبة العامة', resolveMaktabaAmma, 1));
      }
      if (rt !== 'foulabook') {
        sweep.push(matchAndResolve(searchFoulabook(searchQuery), 'فولة بوك', resolveFoulabook, 1));
      }
      if (rt !== '8gharb') {
        sweep.push(matchAndResolve(search8gharb(searchQuery, { tag: 'modal', priority: 'high', signal }), 'قهوة 8 غرب', resolve8gharb, 2));
      }
      if (rt !== 'alarabimag') {
        sweep.push(matchAndResolve(searchAlarabimag(searchQuery), 'مجلة العرب', resolveAlarabimag, 1));
      }
      if (rt !== 'hindawi') {
        sweep.push(matchAndResolve(
          searchHindawiHttp(searchQuery),
          'مؤسسة هنداوي',
          async (c) => (c.resolverType === 'archive' ? resolveArchive(c.extra.iaId) : resolveHindawi(c)),
          1
        ));
      }
      if (rt !== 'wikisource') {
        sweep.push(matchAndResolve(searchWikisource(searchQuery), 'ويكي مصدر العربية', resolveWikisource, 1));
      }
      if (rt !== 'waqfeya') {
        sweep.push(matchAndResolve(searchWaqfeya(searchQuery), 'المكتبة الوقفية', resolveWaqfeya, 1));
      }
    }

    if (rt !== 'telegram') {
      sweep.push(withTimeout((async () => {
        const mtCfg = getMtprotoConfig();
        const tgQuery = isAr ? searchQuery : (altEngQuery || searchQuery);
        const [tgHits, mtHits] = await Promise.all([
          withTimeout(searchTelegramChannels(tgQuery, { cat: book.cat || '', lang: isAr ? 'ar' : 'en', maxChannels: 12, limitPerCh: 3, tag: 'modal', priority: 'high', timeoutMs: 3500, signal }), 4500, []),
          mtCfg.url ? withTimeout(searchTelegramMtproto(tgQuery, { format: book.format || 'pdf', tag: 'modal' }), 6500, []) : Promise.resolve([]),
        ]);
        const dirtyMt = mtHits.length && pushLinks(mtHits.map(m => ({
          label: 'تحميل مباشر عبر تيليجرام MTProto (' + String(m.format || 'PDF').toUpperCase() + (m.size ? ' • ' + m.size : '') + ')',
          format: m.format || 'pdf',
          size: m.size || '',
          source: m.source || ('تيليجرام @' + mtCfg.bot),
          url: m.dlUrl,
        })));
        if (dirtyMt && onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'تيليجرام MTProto' });

        const matchedTg = tgHits.filter(c =>
          isStrictSameBook(book.title || cleanTitle, c.title, book.author, c.author, altEngQuery)
          || titleMatchesCandidate(book.title || cleanTitle, c.title)
          || (c.extra && c.extra.docName && titleMatchesCandidate(book.title || cleanTitle, c.extra.docName))
        );
        const chosen = [];
        const seenCh = new Set();
        matchedTg.forEach(c => {
          const chKey = String((c.extra && c.extra.channel) || c.source || '').toLowerCase();
          if (seenCh.has(chKey)) return;
          seenCh.add(chKey);
          chosen.push(c);
        });
        if (!chosen.length) return;
        const maxTgShow = Math.min(8, chosen.length);
        const resList = await Promise.allSettled(
          chosen.slice(0, maxTgShow).map(th => withTimeout(resolveTelegramPost(th, { skipFallbackMirrors: true }), 4000, { links: [] }))
        );
        const resolvedUrlsPool = [];
        resList.forEach((s) => {
          if (s.status !== 'fulfilled' || !s.value) return;
          (s.value.links || []).forEach(l => {
            if (l && l.url && l.kind !== 'tg_direct' && l.kind !== 'external') resolvedUrlsPool.push(l);
          });
        });
        const directFallback = () => resolvedUrlsPool[0] || allLinks.find(l => l && l.url && !l.kind && /^https?:/i.test(l.url) && !/t\.me\//i.test(l.url));
        let mirrorFallbackCache = null;
        let dirty = false;
        for (let idx = 0; idx < maxTgShow; idx++) {
          const s = resList[idx];
          const th = chosen[idx];
          const val = (s && s.status === 'fulfilled' && s.value) ? s.value : { links: [] };
          const ch = (th.extra && th.extra.channel) || '';
          const srcName = 'تيليجرام @' + ch;
          const docTitle = (th.extra && th.extra.docName) || book.title;
          const rawLinks = Array.isArray(val.links) ? val.links : [];
          const hasDirect = rawLinks.some(l => l && l.kind !== 'tg_direct');
          let outLinks = rawLinks;
          if (!hasDirect) {
            let bestDirect = directFallback();
            if (!bestDirect) {
              if (!mirrorFallbackCache) {
                mirrorFallbackCache = await withTimeout(findDirectMirrorsForTelegramDoc(book.title || cleanTitle, docTitle, book.lang, book.author), 4500, []);
              }
              bestDirect = Array.isArray(mirrorFallbackCache) ? mirrorFallbackCache[0] : null;
            }
            if (bestDirect && bestDirect.url) {
              const pairedUrl = bestDirect.url + (bestDirect.url.includes('#') ? '' : '#tg=' + encodeURIComponent(ch || 'channel'));
              outLinks = [{
                label: docTitle + ' — قناة @' + ch,
                format: bestDirect.format || th.format || 'pdf',
                size: th.size || bestDirect.size || '',
                source: srcName,
                url: pairedUrl,
                referer: bestDirect.referer || '',
              }];
            } else if (!rawLinks.length) {
              outLinks = [{
                label: docTitle + ' — قناة @' + ch,
                format: th.format || 'pdf',
                size: th.size || '',
                kind: 'tg_direct',
                channel: ch,
                docName: (th.extra && th.extra.docName) || '',
                postUrl: th.url || '',
                source: srcName,
                url: th.url || ('https://t.me/' + ch),
              }];
            }
          }
          if (pushLinks(outLinks, th.cover || val.cover || '', th.summary)) dirty = true;
        }
        if (dirty && onUpdate) onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'تيليجرام' });
      })(), 9500, null));
    }

    // 5. Global English & Open Access Academic Libraries (OpenTextbooks, Zenodo, OpenAlex, EuropePMC, Gutenberg, StandardEbooks, OpenLibrary)
    if (!isAr || altEngQuery) {
      const enQ = altEngQuery || searchQuery;
      sweep.push(withTimeout((async () => {
        const gList = await withTimeout(searchGutenberg(enQ), 5000, []);
        const strictG = gList.filter(g => titleMatchesCandidate(enQ, g.title));
        const gLinks = [];
        strictG.slice(0, 2).forEach(g => {
          if (g.dlUrl) gLinks.push({ label: g.title + ' — Gutenberg (' + String(g.format || 'epub').toUpperCase() + ')', format: g.format || 'epub', source: 'Project Gutenberg', url: g.dlUrl, referer: g.url });
        });
        if (pushLinks(gLinks)) onUpdate && onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'Gutenberg' });
      })(), 5500, null));

      sweep.push(withTimeout((async () => {
        const seList = await withTimeout(searchStandardEbooks(enQ), 5000, []);
        const strictSe = seList.filter(s => titleMatchesCandidate(enQ, s.title));
        const seLinks = [];
        strictSe.slice(0, 2).forEach(s => {
          if (s.dlUrl) seLinks.push({ label: s.title + ' — Standard Ebooks', format: s.format || 'epub', source: 'Standard Ebooks', url: s.dlUrl, referer: s.url });
        });
        if (pushLinks(seLinks)) onUpdate && onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'StandardEbooks' });
      })(), 5500, null));

      sweep.push(withTimeout((async () => {
        const [gdxList, ostxList, otlList, doabList] = await Promise.all([
          withTimeout(searchGutendex(enQ), 4200, []),
          withTimeout(searchOpenStax(enQ), 4200, []),
          withTimeout(searchOpenTextbooks(enQ), 4200, []),
          withTimeout(searchDoab(enQ), 4200, []),
        ]);
        if (isAborted()) return;
        const oaLinks = [];
        [...gdxList, ...ostxList, ...otlList, ...doabList]
          .filter(x => x && x.dlUrl && isStrictSameBook(enQ, x.title, book.author, x.author, ''))
          .slice(0, 6)
          .forEach(x => {
            oaLinks.push({ label: x.title + ' (' + String(x.format || 'PDF').toUpperCase() + ')', format: x.format || 'pdf', size: x.size || '', source: x.source, url: x.dlUrl, referer: x.url });
          });
        if (pushLinks(oaLinks)) onUpdate && onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'Open Access' });
      })(), 4800, null));

      if (rt !== 'openlibrary') {
        sweep.push(matchAndResolve(searchOpenLibrary(enQ), 'OpenLibrary', resolveOpenLibrary, 1));
      }
      if (rt !== 'pdfroom') {
        sweep.push(matchAndResolve(searchPdfRoom(enQ), 'PDF Room', resolvePdfRoom, 1));
      }
      if (rt !== 'ebookhunter') {
        sweep.push(matchAndResolve(searchEbookHunter(enQ), 'ebook-hunter', resolveEbookHunter, 1));
      }
      const detectedDoi = extractDoiFromText(enQ + ' ' + (book.url || '') + ' ' + ((book.extra && book.extra.doi) || ''));
      if (detectedDoi && rt !== 'scihub') {
        sweep.push(withTimeout((async () => {
          const sh = await resolveSciHub(detectedDoi);
          if (sh.links && sh.links.length && pushLinks(sh.links)) {
            onUpdate && onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'Sci-Hub' });
          }
        })(), 4800, null));
      }
      if ((book.cat === 'magazines' || /\b(magazine|issue|journal)\b/i.test(enQ)) && rt !== 'magazine_post') {
        sweep.push(matchAndResolve(searchMagazinesFast(enQ), 'Magazines', resolveMagazinePost, 1));
      }
    } else if (isAr && ['medicine_neuro', 'science_cosmos', 'tech_ai'].includes(book.cat || '')) {
      sweep.push(withTimeout((async () => {
        const [zenAr, oaxAr, wbAr, halAr, doajAr] = await Promise.all([
          withTimeout(searchZenodo(searchQuery), 3800, []),
          withTimeout(searchOpenAlexBooks(searchQuery), 3800, []),
          withTimeout(searchWikibooks(searchQuery), 3800, []),
          withTimeout(searchHalOpenBooks(searchQuery), 3800, []),
          withTimeout(searchDoajArticles(searchQuery), 3800, []),
        ]);
        const arOaLinks = [];
        [...zenAr, ...oaxAr, ...wbAr, ...halAr, ...doajAr]
          .filter(x => x && x.dlUrl && isStrictSameBook(searchQuery, x.title, book.author, x.author, ''))
          .slice(0, 6)
          .forEach(x => {
            arOaLinks.push({ label: x.title + ' (' + String(x.format || 'PDF').toUpperCase() + ')', format: x.format || 'pdf', size: x.size || '', source: x.source, url: x.dlUrl, referer: x.url });
          });
        if (pushLinks(arOaLinks)) onUpdate && onUpdate({ links: allLinks.slice(), cover: bestCover, summary: bestSummary, pages: bestPages, done: false, phase: 'OpenAlex / Wikibooks' });
      })(), 4200, null));
    }

    // Comics mirrors moved to dedicated Hibr app

    await Promise.allSettled(sweep);
    if (isAborted()) return { links: allLinks, cover: bestCover, summary: bestSummary, pages: bestPages };
    bestSummary = ensureArabicSummary(book, bestSummary);
    if (allLinks.some(l => l && l.kind !== 'web_search_dl')) {
      const entry = {
        at: Date.now(),
        links: allLinks.slice(0, 14),
        cover: bestCover,
        summary: bestSummary,
        pages: bestPages,
      };
      if (linksCache.size >= 320) linksCache.delete(linksCache.keys().next().value);
      linksCache.set(cacheKey, entry);
      if (titleCacheKey && titleCacheKey !== cacheKey) linksCache.set(titleCacheKey, entry);
      scheduleSaveBookDetailsCache();
    }
    if (onUpdate) {
      onUpdate({
        links: allLinks.slice(),
        cover: bestCover,
        summary: bestSummary,
        pages: bestPages,
        done: true,
        sourcesTried: Array.from(sourcesTried),
      });
    }
    return { links: allLinks, cover: bestCover, summary: bestSummary, pages: bestPages };
  }

  // ------------------------------------------------------------------ Author Hub & Bio + Similar Books
  const authorBioCache = {};

  function cleanAuthorName(raw) {
    return String(raw || '')
      .split(/[,،/&|;]/)[0]
      .replace(/^(?:د\.|أ\.|الدكتور|الكاتب|المؤلف|By)\s+/i, '')
      .replace(/\s*\([^)]*\)/g, '')
      .trim();
  }

  async function fetchAuthorBio(authorName) {
    const clean = cleanAuthorName(authorName);
    if (!clean || clean === 'مؤلف غير محدد') return null;
    if (authorBioCache[clean]) return authorBioCache[clean];

    const isAr = isArabicText(clean);
    const langs = isAr ? ['ar', 'en'] : ['en', 'ar'];
    let bio = { name: clean, extract: '', image: '', birthDate: '', topWork: '', workCount: 0 };

    // Parallel Wikipedia + OpenLibrary Author Metadata
    const [wikiRes, olRes] = await Promise.all([
      (async () => {
        for (const lg of langs) {
          const url = 'https://' + lg + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(clean.replace(/\s+/g, '_'));
          const r = await KTB.http(url);
          if (r.code === 200 && r.body) {
            try {
              const d = JSON.parse(r.body);
              if (d.extract && d.type !== 'disambiguation') {
                return {
                  name: d.title || clean,
                  extract: d.extract,
                  image: (d.thumbnail && d.thumbnail.source) || '',
                };
              }
            } catch (_) { }
          }
        }
        return null;
      })(),
      (async () => {
        const u = 'https://openlibrary.org/search/authors.json?q=' + encodeURIComponent(clean) + '&limit=3';
        const r = await KTB.http(u);
        if (r.code === 200 && r.body) {
          try {
            const d = JSON.parse(r.body);
            const doc = d.docs && d.docs[0];
            if (doc) {
              return {
                olKey: doc.key,
                birthDate: doc.birth_date || '',
                topWork: doc.top_work || '',
                workCount: doc.work_count || 0,
              };
            }
          } catch (_) { }
        }
        return null;
      })(),
    ]);

    if (wikiRes) {
      bio.name = wikiRes.name || clean;
      bio.extract = wikiRes.extract || '';
      bio.image = wikiRes.image || '';
    }
    if (olRes) {
      bio.birthDate = olRes.birthDate || '';
      bio.topWork = olRes.topWork || '';
      bio.workCount = olRes.workCount || 0;
      if (!bio.image && olRes.olKey) {
        bio.image = 'https://covers.openlibrary.org/a/olid/' + olRes.olKey + '-M.jpg';
      }
    }
    authorBioCache[clean] = bio;
    return bio;
  }

  async function searchOpenLibraryAuthor(authorClean) {
    const u = 'https://openlibrary.org/search.json?author=' + encodeURIComponent(authorClean)
      + '&fields=key,title,author_name,first_publish_year,cover_i,ia,language,ebook_access,ratings_average,ratings_count,number_of_pages_median,edition_count&limit=80';
    const r = await KTB.http(u);
    if (r.code !== 200) return [];
    try {
      const docs = JSON.parse(r.body).docs || [];
      return docs.map((d) => {
        const iaId = Array.isArray(d.ia) && d.ia.length ? d.ia[0] : '';
        return normBook({
          id: 'ol_' + String(d.key || '').replace(/\W+/g, '_'),
          title: d.title,
          author: Array.isArray(d.author_name) ? d.author_name.slice(0, 2).join('، ') : authorClean,
          cover: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg' : '',
          source: iaId ? 'OpenLibrary (قابل للتحميل)' : 'OpenLibrary',
          sourceId: 'openlibrary',
          lang: Array.isArray(d.language) && d.language.includes('ara') ? 'ar' : 'en',
          year: d.first_publish_year || '',
          grRating: d.ratings_average ? Math.round(Number(d.ratings_average) * 100) / 100 : 0,
          grRatingsCount: d.ratings_count ? Number(d.ratings_count) : 0,
          pages: d.number_of_pages_median ? String(d.number_of_pages_median) : '',
          fame: d.edition_count ? Math.min(98, 55 + Number(d.edition_count)) : undefined,
          format: iaId ? 'pdf / epub' : 'epub',
          url: 'https://openlibrary.org' + (d.key || ''),
          needsResolve: !!iaId,
          resolverType: iaId ? 'archive' : 'openlibrary',
          extra: { iaId, olKey: d.key },
        });
      });
    } catch (_) {
      return [];
    }
  }

  async function searchAuthorBooks(authorName, onChunk) {
    const clean = cleanAuthorName(authorName);
    if (!clean) return [];
    const hasAr = isArabicText(clean);
    const jobs = [
      searchFoulabook(clean),
      searchHindawiHttp(clean),
      search8gharb(clean),
      searchAlarabimag(clean),
      searchArchive(clean, hasAr ? 'ar' : 'all'),
      searchOpenLibraryAuthor(clean),
      searchGutenberg(clean),
      searchLibgen(clean),
    ];
    const all = [];
    const seen = new Set();
    const normAuthStr = (s) => String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .trim();
    const normNeedle = normAuthStr(clean);
    const words = normNeedle.split(/\s+/).filter(w => w.length >= 3);
    await Promise.all(jobs.map(async (p) => {
      try {
        const list = await p;
        const fresh = [];
        for (const item of (list || [])) {
          const k = normTitleKey(item.title) || item.id;
          if (seen.has(k)) continue;
          seen.add(k);
          const rawAuth = String(item.author || '').trim();
          const a = normAuthStr(rawAuth);
          const t = normAuthStr(item.title);
          const isGenericA = !a || /^(?:author|مؤلف غير محدد|مؤلف عربي|غير معروف)$/.test(a);
          const authHit = !isGenericA && (a.includes(normNeedle) || (words.length >= 2 && words.every(w => a.includes(w))));
          const titleHit = isGenericA && (t.includes(normNeedle) || (words.length >= 2 && words.every(w => t.includes(w))));
          if (authHit || titleHit || (words.length === 1 && a === words[0])) {
            fresh.push(item);
            all.push(item);
          }
        }
        if (fresh.length && onChunk) onChunk(fresh);
      } catch (_) { }
    }));
    return all;
  }

  function normTitleKey(t) {
    return String(t || '').toLowerCase().replace(/[^\u0600-\u06FFa-z0-9]+/g, '');
  }

  function scoreSimilar(seed, cand) {
    if (!seed || !cand) return -1;
    if (seed.id === cand.id || normTitleKey(seed.title) === normTitleKey(cand.title)) return -1;
    let s = 0;
    const sa = cleanAuthorName(seed.author).toLowerCase();
    const ca = cleanAuthorName(cand.author).toLowerCase();
    if (sa && ca && sa === ca) s += 5;
    if (seed.cat && cand.cat && seed.cat === cand.cat) s += 3.2;
    const seedTags = new Set((seed.tags || []).map(x => String(x).toLowerCase()));
    const candTags = (cand.tags || []).map(x => String(x).toLowerCase());
    for (const tg of candTags) {
      if (seedTags.has(tg)) s += 2.6;
    }
    const sw = String(seed.title + ' ' + (seed.desc || seed.summary || '')).toLowerCase().split(/\s+/).filter(w => w.length >= 4);
    const ct = String(cand.title + ' ' + (cand.desc || cand.summary || '')).toLowerCase();
    let hits = 0;
    for (const w of sw) {
      if (hits >= 4) break;
      if (ct.includes(w)) { s += 1.2; hits++; }
    }
    return s;
  }

  async function fetchSimilarOnline(seedBook) {
    if (!seedBook) return [];
    const tags = Array.isArray(seedBook.tags) && seedBook.tags.length
      ? seedBook.tags.slice(0, 2).join(' ')
      : '';
    const cleanAuth = cleanAuthorName(seedBook.author);
    const q = tags || (cleanAuth && cleanAuth !== 'مؤلف غير محدد' ? cleanAuth : cleanSearchTitle(seedBook.title));
    if (!q) return [];
    const isAr = isArabicText(seedBook.title) || seedBook.lang === 'ar';
    const [arch, ol, fb, ws, tg] = await Promise.all([
      searchArchive(q, isAr ? { arabicOnly: true, rows: 8 } : { rows: 8 }).catch(() => []),
      searchOpenLibrary(q).catch(() => []),
      isAr ? searchFoulabook(q).catch(() => []) : Promise.resolve([]),
      isAr ? searchWikisource(q).catch(() => []) : Promise.resolve([]),
      isAr ? searchTelegramChannels(cleanSearchTitle(seedBook.title) || q, { maxChannels: 3, limitPerCh: 2 }).catch(() => []) : Promise.resolve([]),
    ]);
    const merged = isAr ? [...fb, ...tg, ...ws, ...arch, ...ol] : [...arch, ...ol];
    const seedKey = normTitleKey(seedBook.title);
    return merged.filter(b => normTitleKey(b.title) !== seedKey).slice(0, 14);
  }

  const coverResolveCache = {};

  function isLowPriorityScanCover(u) {
    const s = String(u || '').trim();
    if (!s) return true;
    return /^data:image\//i.test(s)
      || /archive\.org\/services\/img\//i.test(s)
      || /archive\.org\/download\/[^/]+\/.*(?:thumb|_itemimage)/i.test(s);
  }

  function normalizeCoverUrl(u) {
    let s = String(u || '').trim();
    if (!s || /nophoto|no_cover|placeholder/i.test(s)) return '';
    if (s.startsWith('http://books.google.')) s = 'https://' + s.slice(7);
    s = s.replace(/&edge=curl/gi, '');
    if (/mzstatic\.com/i.test(s)) {
      s = s.replace(/\/\d+x\d+bb\./i, '/600x600bb.');
    }
    if (/gr-assets\.com|goodreads\.com/i.test(s)) {
      s = s.replace(/\._S[XY]\d+_/i, '');
    }
    if (/covers\.openlibrary\.org\/b\/id\/\d+-[SM]\.jpg/i.test(s)) {
      s = s.replace(/-[SM]\.jpg$/i, '-L.jpg');
    }
    return s;
  }

  function isSummaryNoiseCover(origTitle, candTitle) {
    if (/ملخص|خلاص|summary|instaread|workbook/i.test(String(origTitle || ''))) return false;
    return /^ملخص\b|ملخص كتاب|\bsummary of\b|\bsummary:\b|\binstaread\b|\bworkbook\b|\bstudy guide\b/i.test(String(candTitle || ''));
  }

  function pickBestItunesCover(bodyStr, matchTitle, origTitle, authorHint) {
    try {
      const list = JSON.parse(bodyStr).results || [];
      const na = normalizeText(cleanAuthorName(authorHint || ''));
      let bestUrl = '';
      let bestScore = -1;
      for (const it of list) {
        const art = it && (it.artworkUrl100 || it.artworkUrl60);
        const name = it && (it.trackName || it.collectionName || '');
        if (!art || !name) continue;
        if (isSummaryNoiseCover(origTitle, name)) continue;
        if (!titleMatchesCandidate(matchTitle, name)) continue;
        let sc = 10;
        const nArtist = normalizeText(it.artistName || '');
        if (na && nArtist && na.split(' ').some(w => w.length >= 3 && nArtist.includes(w))) sc += 8;
        if (it.releaseDate && String(it.releaseDate) >= '2016') sc += 3;
        if (sc > bestScore) {
          bestScore = sc;
          bestUrl = normalizeCoverUrl(String(art).replace(/\/\d+x\d+bb\./i, '/600x600bb.'));
        }
      }
      return bestUrl;
    } catch (_) {
      return '';
    }
  }

  const GR_META_CACHE_KEY = 'wq_gr_meta_v1';
  const GR_META_KV = 'gr_meta_v1';
  let grBookMetaCache = (() => {
    try {
      if (typeof window !== 'undefined' && window.Native && typeof window.Native.readPersistKv === 'function') {
        const nv = window.Native.readPersistKv(GR_META_KV);
        if (nv && nv.length > 2) return JSON.parse(nv) || {};
      }
    } catch (_) {}
    try {
      const lv = typeof localStorage !== 'undefined' ? (localStorage.getItem(GR_META_CACHE_KEY) || '') : '';
      if (lv && lv.length > 2) {
        try {
          if (typeof window !== 'undefined' && window.Native && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv(GR_META_KV, lv);
          }
        } catch (_) {}
        return JSON.parse(lv) || {};
      }
    } catch (_) {}
    return {};
  })();
  let _grMetaSaveTimer = null;

  function grMetaKeyForBook(book) {
    if (!book || !book.title) return '';
    const clean = cleanSearchTitle(book.title, book.author) || cleanDisplayBookTitle(book.title, book.author);
    return normalizeText(clean);
  }

  function scheduleSaveGrMetaCache() {
    if (_grMetaSaveTimer) return;
    _grMetaSaveTimer = setTimeout(() => {
      _grMetaSaveTimer = null;
      try {
        const entries = Object.entries(grBookMetaCache);
        if (entries.length > 720) {
          grBookMetaCache = Object.fromEntries(entries.slice(-580));
        }
        const raw = JSON.stringify(grBookMetaCache);
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(GR_META_CACHE_KEY, raw); } catch (_) {}
        try {
          if (typeof window !== 'undefined' && window.Native && typeof window.Native.writePersistKv === 'function') {
            window.Native.writePersistKv(GR_META_KV, raw);
          }
        } catch (_) {}
      } catch (_) {}
    }, 700);
  }

  function parseGoodreadsTitleSeries(rawTitle) {
    const t = stripTags(String(rawTitle || '')).trim();
    if (!t) return { bareTitle: '', series: '' };
    const m = t.match(/\(([^()]{2,80}?)[,،]\s*#(\d+(?:\.\d+)?)\)\s*$/);
    if (m) {
      const bare = t.slice(0, m.index).trim();
      const series = m[1].trim() + ' #' + m[2].trim();
      return { bareTitle: bare || t, series };
    }
    const m2 = t.match(/\(([^()]{2,80}?#\d+(?:\.\d+)?)\)\s*$/);
    if (m2) {
      return { bareTitle: t.slice(0, m2.index).trim() || t, series: m2[1].replace(/[,،]\s*/g, ' ').trim() };
    }
    return { bareTitle: t, series: '' };
  }

  function storeGoodreadsQuickMeta(book, meta) {
    if (!book || !meta) return;
    if (meta.avgRating > 0) {
      book.grRating = Math.round(Number(meta.avgRating) * 100) / 100;
      book.rating = book.grRating.toFixed(2);
    }
    if (meta.ratingsCount > 0) book.grRatingsCount = Number(meta.ratingsCount);
    if (meta.reviewsCount > 0) book.grReviewsCount = Number(meta.reviewsCount);
    if (meta.series && !book.series) book.series = meta.series;
    if (meta.isGoodreadsAuthor) book.isGoodreadsAuthor = true;
    if (meta.bookId) book.grBookId = String(meta.bookId);
    if (meta.bookUrl) book.grBookUrl = String(meta.bookUrl);
    if (meta.coverUrl && !book.cover) book.cover = meta.coverUrl;
    const key = grMetaKeyForBook(book);
    if (key) {
      const prev = grBookMetaCache[key] || {};
      grBookMetaCache[key] = Object.assign({}, prev, {
        bookId: meta.bookId || prev.bookId || '',
        workId: meta.workId || prev.workId || '',
        avgRating: meta.avgRating || prev.avgRating || 0,
        ratingsCount: meta.ratingsCount || prev.ratingsCount || 0,
        reviewsCount: meta.reviewsCount || prev.reviewsCount || 0,
        series: meta.series || prev.series || '',
        isGoodreadsAuthor: !!(meta.isGoodreadsAuthor || prev.isGoodreadsAuthor),
        authorName: meta.authorName || prev.authorName || '',
        coverUrl: meta.coverUrl || prev.coverUrl || '',
        bookUrl: meta.bookUrl || prev.bookUrl || '',
        at: Date.now(),
      });
      scheduleSaveGrMetaCache();
    }
  }

  function getStoredGoodreadsQuickMeta(book) {
    const key = grMetaKeyForBook(book);
    if (!key) return null;
    const hit = grBookMetaCache[key];
    if (!hit) return null;
    if (hit.avgRating > 0 && !book.grRating) {
      book.grRating = hit.avgRating;
      book.rating = Number(hit.avgRating).toFixed(2);
    }
    if (hit.ratingsCount > 0 && !book.grRatingsCount) book.grRatingsCount = hit.ratingsCount;
    if (hit.reviewsCount > 0 && !book.grReviewsCount) book.grReviewsCount = hit.reviewsCount;
    if (hit.series && !book.series) book.series = hit.series;
    if (hit.isGoodreadsAuthor) book.isGoodreadsAuthor = true;
    if (hit.bookId && !book.grBookId) book.grBookId = hit.bookId;
    return hit;
  }

  function parseGoodreadsAutoCompleteBest(bodyStr, matchTitle, origTitle, authorHint) {
    try {
      const arr = JSON.parse(bodyStr);
      if (!Array.isArray(arr) || !arr.length) return null;
      const na = normalizeText(cleanAuthorName(authorHint || ''));
      const shortQ = String(matchTitle || '').split(/\s+/).slice(0, 5).join(' ');
      let best = null;
      let bestScore = -1;
      for (const x of arr) {
        if (!x) continue;
        const candRawT = x.title || x.bookTitleBare || '';
        const parsedTS = parseGoodreadsTitleSeries(candRawT);
        const candT = x.bookTitleBare || parsedTS.bareTitle || candRawT;
        if (!candT) continue;
        if (isSummaryNoiseCover(origTitle, candT)) continue;
        const matched = titleMatchesCandidate(shortQ, candT)
          || titleMatchesCandidate(matchTitle, candT)
          || (origTitle && titleMatchesCandidate(origTitle, candT));
        if (!matched) continue;
        const img = x.imageUrl && !/nophoto/i.test(x.imageUrl) ? normalizeCoverUrl(x.imageUrl) : '';
        const avg = Number(x.avgRating || 0);
        const cnt = Number(x.ratingsCount || 0);
        let sc = 10;
        const nAuth = normalizeText((x.author && x.author.name) || '');
        if (na && nAuth && na.split(' ').some(w => w.length >= 3 && nAuth.includes(w))) sc += 12;
        if (cnt >= 1000) sc += 8;
        else if (cnt >= 100) sc += 4;
        if (avg > 0) sc += 3;
        if (img) sc += 2;
        if (looksPrimarilyArabic(origTitle || '') && isArabicText(candT)) sc += 4;
        if (sc > bestScore) {
          bestScore = sc;
          const bPath = x.bookUrl ? String(x.bookUrl).split('?')[0] : '';
          best = {
            bookId: x.bookId ? String(x.bookId) : '',
            workId: x.workId ? String(x.workId) : '',
            title: parsedTS.bareTitle || candT,
            series: parsedTS.series || '',
            authorName: (x.author && x.author.name) ? stripTags(x.author.name) : '',
            isGoodreadsAuthor: Boolean(x.author && x.author.isGoodreadsAuthor),
            avgRating: avg > 0 ? Math.round(avg * 100) / 100 : 0,
            ratingsCount: cnt,
            reviewsCount: 0,
            coverUrl: img,
            bookUrl: bPath ? ('https://www.goodreads.com' + bPath) : '',
          };
        }
      }
      return best;
    } catch (_) {
      return null;
    }
  }

  function pickBestGoodreadsCover(bodyStr, matchTitle, origTitle, authorHint) {
    const best = parseGoodreadsAutoCompleteBest(bodyStr, matchTitle, origTitle, authorHint);
    return (best && best.coverUrl) || '';
  }

  function pickBestGoogleBooksCover(bodyStr, matchTitle, origTitle, authorHint) {
    try {
      const items = JSON.parse(bodyStr).items || [];
      const na = normalizeText(cleanAuthorName(authorHint || ''));
      let bestUrl = '';
      let bestScore = -1;
      for (const it of items) {
        const vi = it && it.volumeInfo;
        if (!vi || !vi.title || !vi.imageLinks) continue;
        if (isSummaryNoiseCover(origTitle, vi.title)) continue;
        if (!titleMatchesCandidate(matchTitle, vi.title) && !(origTitle && titleMatchesCandidate(origTitle, vi.title))) continue;
        const rawImg = vi.imageLinks.extraLarge || vi.imageLinks.large || vi.imageLinks.medium || vi.imageLinks.thumbnail || vi.imageLinks.smallThumbnail || '';
        if (!rawImg || /nophoto|no_cover/i.test(rawImg)) continue;
        const cleanImg = normalizeCoverUrl(String(rawImg).replace(/&zoom=\d+/i, '&zoom=1'));
        let sc = 10;
        const authJoined = normalizeText(Array.isArray(vi.authors) ? vi.authors.join(' ') : '');
        if (na && authJoined && na.split(' ').some(w => w.length >= 3 && authJoined.includes(w))) sc += 8;
        if (vi.imageLinks.large || vi.imageLinks.medium) sc += 4;
        if (looksPrimarilyArabic(origTitle || '') && isArabicText(vi.title)) sc += 5;
        if (sc > bestScore) {
          bestScore = sc;
          bestUrl = cleanImg;
        }
      }
      return bestUrl;
    } catch (_) {
      return '';
    }
  }

  async function resolveGoodreadsQuickMeta(book, opts) {
    if (!book || !book.title) return null;
    if (book.grRating > 0 && book.grRatingsCount > 0) return book;
    const cached = getStoredGoodreadsQuickMeta(book);
    if (cached && cached.avgRating > 0 && cached.ratingsCount > 0) return cached;

    const cleanQ = cleanSearchTitle(book.title, book.author) || cleanDisplayBookTitle(book.title, book.author);
    if (!cleanQ || cleanQ.length < 2) return null;
    const cleanAuth = cleanAuthorName(book.author || '');
    const engRaw = String(book.title || '').includes('—')
      ? String(book.title).split('—').slice(1).join(' ').replace(/\(.*?\)/g, '').trim()
      : '';
    const qStr = (engRaw && !looksPrimarilyArabic(cleanQ) ? engRaw : cleanQ) + (cleanAuth ? (' ' + cleanAuth) : '');
    const prio = (opts && opts.priority) || 'low';
    const r = await withTimeout(
      KTB.http('https://www.goodreads.com/book/auto_complete?format=json&q=' + encodeURIComponent(qStr), { tag: 'cover', priority: prio, timeoutMs: 3600 }),
      4000,
      null
    );
    if (r && r.code === 200 && r.body) {
      const meta = parseGoodreadsAutoCompleteBest(r.body, cleanQ, book.title, book.author)
        || (engRaw ? parseGoodreadsAutoCompleteBest(r.body, engRaw, book.title, book.author) : null);
      if (meta) {
        storeGoodreadsQuickMeta(book, meta);
        return meta;
      }
    }
    return null;
  }

  async function resolveBookCover(book, opts) {
    if (!book || !book.title) return '';
    if (book.sourceId === 'yskcomics' && book.extra && book.extra.slug) {
      try {
        const res = await resolveYskComic(book);
        if (res && res.cover) return res.cover;
      } catch (_) { }
    }
    const cleanQ = cleanSearchTitle(book.title, book.author) || cleanDisplayBookTitle(book.title, book.author);
    if (!cleanQ) return '';
    const isAr = book.lang === 'ar' || isArabicText(cleanQ);
    const cacheKey = (isAr ? 'ar:' : 'en:') + normalizeText(cleanQ);
    const force = Boolean(opts && opts.force);
    if (!force && Object.prototype.hasOwnProperty.call(coverResolveCache, cacheKey) && coverResolveCache[cacheKey]) {
      return coverResolveCache[cacheKey];
    }

    const prio = (opts && opts.priority) || 'low';
    const covHttpOpts = { tag: 'cover', priority: prio, timeoutMs: prio === 'high' ? 4500 : 3200 };
    const engRaw = String(book.title || '').includes('—')
      ? String(book.title).split('—').slice(1).join(' ').replace(/\(.*?\)/g, '').trim()
      : '';
    const cleanAuth = cleanAuthorName(book.author || '');
    const grQuery = cleanQ + (cleanAuth ? (' ' + cleanAuth) : '');

    let found = '';
    if (isAr) {
      const tasks = [
        KTB.http('https://www.goodreads.com/book/auto_complete?format=json&q=' + encodeURIComponent(grQuery), covHttpOpts).catch(() => null),
        KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(cleanQ) + '&entity=ebook&limit=6', covHttpOpts).catch(() => null),
        KTB.http('https://www.abjjad.com/search?q=' + encodeURIComponent(cleanQ), covHttpOpts).catch(() => null),
        KTB.http('https://openlibrary.org/search.json?q=' + encodeURIComponent(cleanQ) + '&language=ara&fields=title,cover_i&limit=5', covHttpOpts).catch(() => null),
        KTB.http('https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(grQuery) + '&maxResults=5&fields=items(volumeInfo(title,authors,imageLinks))', covHttpOpts).catch(() => null),
      ];
      if (engRaw && /[A-Za-z]{3,}/.test(engRaw)) {
        tasks.push(KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(engRaw) + '&entity=ebook&limit=6', covHttpOpts).catch(() => null));
      }
      const [grRes, itRes, abjRes, olRes, gbRes, itEnPrimary] = await Promise.all(tasks);

      if (itEnPrimary && itEnPrimary.code === 200 && itEnPrimary.body) {
        found = pickBestItunesCover(itEnPrimary.body, engRaw, book.title, book.author);
      }
      if (!found && abjRes && abjRes.code === 200 && abjRes.body) {
        try {
          const doc = parseDoc(abjRes.body);
          const imgs = doc.querySelectorAll('img[src*="cdn.abjjad.com/pub/"]');
          for (const img of imgs) {
            const alt = img.getAttribute('alt') || '';
            const src = normalizeCoverUrl(img.getAttribute('src') || '');
            if (src && isArabicText(alt) && titleMatchesCandidate(cleanQ, alt)) {
              found = src;
              break;
            }
          }
        } catch (_) { }
      }
      if (!found && grRes && grRes.code === 200 && grRes.body) {
        found = pickBestGoodreadsCover(grRes.body, cleanQ, book.title, book.author);
      }
      if (!found && gbRes && gbRes.code === 200 && gbRes.body) {
        found = pickBestGoogleBooksCover(gbRes.body, cleanQ, book.title, book.author);
      }
      if (!found && itRes && itRes.code === 200 && itRes.body) {
        found = pickBestItunesCover(itRes.body, cleanQ, book.title, book.author);
      }
      if (!found && olRes && olRes.code === 200 && olRes.body) {
        try {
          for (const d of (JSON.parse(olRes.body).docs || [])) {
            if (d.cover_i && !isSummaryNoiseCover(book.title, d.title) && titleMatchesCandidate(cleanQ, d.title)) {
              found = 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg';
              break;
            }
          }
        } catch (_) { }
      }
      if (!found) {
        const altEn = engRaw || (force ? await translateTextQuick(cleanQ, 'en') : '');
        const fbTasks = [
          searchFoulabook(cleanQ).catch(() => []),
        ];
        if (altEn && /[A-Za-z]{3,}/.test(altEn)) {
          fbTasks.push(KTB.http('https://www.goodreads.com/book/auto_complete?format=json&q=' + encodeURIComponent(altEn), covHttpOpts).catch(() => null));
          fbTasks.push(KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(altEn) + '&entity=ebook&limit=5', covHttpOpts).catch(() => null));
          fbTasks.push(KTB.http('https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(altEn) + '&maxResults=5&fields=items(volumeInfo(title,authors,imageLinks))', covHttpOpts).catch(() => null));
        }
        const [fbHits, grEnRes, itEnRes, gbEnRes] = await Promise.all(fbTasks);
        if (!found && itEnRes && itEnRes.code === 200 && itEnRes.body) {
          found = pickBestItunesCover(itEnRes.body, altEn, book.title, book.author);
        }
        if (!found && grEnRes && grEnRes.code === 200 && grEnRes.body) {
          found = pickBestGoodreadsCover(grEnRes.body, altEn, book.title, book.author);
        }
        if (!found && gbEnRes && gbEnRes.code === 200 && gbEnRes.body) {
          found = pickBestGoogleBooksCover(gbEnRes.body, altEn, book.title, book.author);
        }
        if (!found) {
          for (const h of (fbHits || [])) {
            if (h && h.cover && !isLowPriorityScanCover(h.cover) && isArabicText(h.title) && titleMatchesCandidate(cleanQ, h.title + ' ' + (h.summary || ''))) {
              found = normalizeCoverUrl(h.cover);
              if (found) break;
            }
          }
        }
      }
    } else {
      const engQ = engRaw || cleanQ;
      const [itRes, grRes, olRes, gbRes] = await Promise.all([
        KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(engQ + (cleanAuth ? (' ' + cleanAuth) : '')) + '&entity=ebook&limit=6', covHttpOpts).catch(() => null),
        KTB.http('https://www.goodreads.com/book/auto_complete?format=json&q=' + encodeURIComponent(engQ + (cleanAuth ? (' ' + cleanAuth) : '')), covHttpOpts).catch(() => null),
        KTB.http('https://openlibrary.org/search.json?q=' + encodeURIComponent(engQ) + '&fields=title,cover_i&limit=5', covHttpOpts).catch(() => null),
        KTB.http('https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(engQ + (cleanAuth ? (' ' + cleanAuth) : '')) + '&maxResults=5&fields=items(volumeInfo(title,authors,imageLinks))', covHttpOpts).catch(() => null),
      ]);
      if (itRes && itRes.code === 200 && itRes.body) {
        found = pickBestItunesCover(itRes.body, engQ, book.title, book.author);
      }
      if (!found && grRes && grRes.code === 200 && grRes.body) {
        found = pickBestGoodreadsCover(grRes.body, engQ, book.title, book.author);
      }
      if (!found && gbRes && gbRes.code === 200 && gbRes.body) {
        found = pickBestGoogleBooksCover(gbRes.body, engQ, book.title, book.author);
      }
      if (!found && olRes && olRes.code === 200 && olRes.body) {
        try {
          for (const d of (JSON.parse(olRes.body).docs || [])) {
            if (d.cover_i && !isSummaryNoiseCover(book.title, d.title) && titleMatchesCandidate(engQ, d.title)) {
              found = 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg';
              break;
            }
          }
        } catch (_) { }
      }
    }

    if (found) coverResolveCache[cacheKey] = found;
    return found || '';
  }

  // ------------------------------------------------------------------ Real Online Reader Reviews (+ Arabic Auto-Translation)
  const onlineReviewsCache = new Map();
  const ONLINE_REVIEWS_TTL = 7 * 24 * 60 * 60 * 1000;

  function looksPrimarilyArabic(text) {
    const s = String(text || '').trim();
    if (!s) return false;
    const ar = (s.match(/[\u0600-\u06FF]/g) || []).length;
    const lat = (s.match(/[A-Za-z]/g) || []).length;
    return ar > 0 && ar >= lat;
  }

  async function translateTextQuick(text, targetLang) {
    const raw = stripTags(String(text || '')).replace(/\s+/g, ' ').trim();
    if (!raw || raw.length < 4) return '';
    const tl = targetLang || 'ar';
    if (tl === 'ar' && looksPrimarilyArabic(raw)) return raw;
    if (tl === 'en' && !/[\u0600-\u06FF]/.test(raw)) return raw;
    const clipped = raw.slice(0, 650);
    try {
      const u = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='
        + encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(clipped);
      const r = await withTimeout(KTB.http(u), 3200, null);
      if (!r || r.code !== 200 || !r.body) return '';
      const arr = JSON.parse(r.body);
      const chunks = Array.isArray(arr && arr[0]) ? arr[0] : [];
      const joined = chunks.map(seg => (Array.isArray(seg) && seg[0]) ? String(seg[0]) : '').join('').trim();
      return joined || '';
    } catch (_) {
      return '';
    }
  }

  async function fetchArchiveReviewsForId(iaId) {
    if (!iaId) return [];
    try {
      const r = await withTimeout(KTB.http('https://archive.org/metadata/' + encodeURIComponent(iaId) + '/reviews'), 3500, null);
      if (!r || r.code !== 200 || !r.body) return [];
      const data = JSON.parse(r.body);
      const rows = Array.isArray(data && data.result) ? data.result : [];
      return rows.map((rv, idx) => {
        const body = stripTags((rv && rv.reviewbody) || '').replace(/\s+/g, ' ').trim();
        const heading = stripTags((rv && rv.reviewtitle) || '').replace(/\s+/g, ' ').trim();
        const combined = heading && body && !body.toLowerCase().includes(heading.toLowerCase())
          ? (heading + ' — ' + body)
          : (body || heading);
        const stars = Math.max(1, Math.min(5, Math.round(Number(rv && rv.stars) || 5)));
        const ts = rv && rv.createdate ? (Date.parse(String(rv.createdate).replace(' ', 'T')) || Date.now()) : Date.now();
        return {
          id: 'ext_ia_' + iaId + '_' + idx,
          authorName: String((rv && rv.reviewer) || 'قارئ أرشيف الكتب').trim().slice(0, 42),
          rating: stars,
          text: combined.slice(0, 520),
          rawHeading: heading,
          ts,
          sourceName: 'أرشيف الكتب العالمي',
        };
      }).filter(x => {
        if (x.text.length < 12) return false;
        const tLow = x.text.toLowerCase();
        if (/optical character recognition|\bocr\b|\bscanner\b|barcode|checksum|\btried\s*-\s*\d{6,}/.test(tLow)) return false;
        if (/^\s*[\w\s.\-]{0,16}\d{7,}\s*$/.test(x.text)) return false;
        return true;
      });
    } catch (_) {
      return [];
    }
  }

  async function fetchRealOnlineReviews(book) {
    if (!book || !book.title) return { reviews: [], externalStats: null };
    const cleanTitle = cleanDisplayBookTitle(book.title, book.author) || cleanSearchTitle(book.title, book.author);
    if (!cleanTitle || cleanTitle.length < 2) return { reviews: [], externalStats: null };
    const iaDirect = book.extra && book.extra.iaId ? String(book.extra.iaId) : '';
    const cacheKey = normalizeText(cleanTitle) + '|' + normalizeText(book.author || '') + '|' + iaDirect;
    const hit = onlineReviewsCache.get(cacheKey);
    if (hit && (Date.now() - hit.at) < ONLINE_REVIEWS_TTL) return hit.data;

    const engPart = String(book.title || '').includes('—')
      ? String(book.title).split('—').slice(1).join(' ').replace(/\(.*?\)/g, '').trim()
      : '';
    const altEnQuery = engPart && /[A-Za-z]{3,}/.test(engPart)
      ? engPart
      : (looksPrimarilyArabic(cleanTitle) ? await translateTextQuick(cleanTitle, 'en') : '');
    const primaryQuery = altEnQuery && /[A-Za-z]{3,}/.test(altEnQuery) ? altEnQuery : cleanTitle;
    const gbQuery = encodeURIComponent(primaryQuery + (book.author ? (' ' + cleanAuthorName(book.author)) : ''));

    const [directIaRevs, iaSearchRes, olRes, gbRes] = await Promise.all([
      iaDirect ? fetchArchiveReviewsForId(iaDirect) : Promise.resolve([]),
      !iaDirect
        ? withTimeout(
            KTB.http('https://archive.org/advancedsearch.php?q=' + encodeURIComponent('title:("' + primaryQuery + '") AND mediatype:(texts)') + '&fl[]=identifier,title&rows=3&page=1&output=json'),
            3800,
            null
          )
        : Promise.resolve(null),
      withTimeout(
        KTB.http('https://openlibrary.org/search.json?q=' + encodeURIComponent(primaryQuery) + '&limit=3&fields=key,title,author_name,ratings_average,ratings_count,ia'),
        3800,
        null
      ),
      withTimeout(
        KTB.http('https://www.googleapis.com/books/v1/volumes?q=' + gbQuery + '&maxResults=4&fields=items(volumeInfo(title,authors,averageRating,ratingsCount))'),
        3800,
        null
      ),
    ]);

    const extraIaIds = new Set();
    if (iaSearchRes && iaSearchRes.code === 200 && iaSearchRes.body) {
      try {
        for (const doc of ((JSON.parse(iaSearchRes.body).response || {}).docs || [])) {
          if (doc && doc.identifier && (titleMatchesCandidate(primaryQuery, doc.title) || titleMatchesCandidate(cleanTitle, doc.title))) {
            extraIaIds.add(doc.identifier);
          }
        }
      } catch (_) { }
    }

    let externalStats = null;
    if (olRes && olRes.code === 200 && olRes.body) {
      try {
        for (const doc of (JSON.parse(olRes.body).docs || [])) {
          if (!titleMatchesCandidate(primaryQuery, doc.title) && !titleMatchesCandidate(cleanTitle, doc.title)) continue;
          if (Array.isArray(doc.ia) && doc.ia[0] && extraIaIds.size < 2) {
            extraIaIds.add(String(doc.ia[0]));
          }
          const avg = Number(doc.ratings_average || 0);
          const cnt = Number(doc.ratings_count || 0);
          if (avg > 0 && cnt > 0 && (!externalStats || cnt > externalStats.count)) {
            externalStats = { average: avg, count: cnt, source: 'OpenLibrary' };
          }
        }
      } catch (_) { }
    }

    if (gbRes && gbRes.code === 200 && gbRes.body) {
      try {
        for (const it of (JSON.parse(gbRes.body).items || [])) {
          const vi = it && it.volumeInfo;
          if (!vi || (!titleMatchesCandidate(primaryQuery, vi.title) && !titleMatchesCandidate(cleanTitle, vi.title))) continue;
          const avg = Number(vi.averageRating || 0);
          const cnt = Number(vi.ratingsCount || 0);
          if (avg > 0 && cnt > 0 && (!externalStats || cnt > externalStats.count)) {
            externalStats = { average: avg, count: cnt, source: 'Google Books' };
          }
        }
      } catch (_) { }
    }

    const extraRevsList = await Promise.all(
      Array.from(extraIaIds).slice(0, 2).map(id => fetchArchiveReviewsForId(id))
    );

    const rawCollected = [...directIaRevs, ...extraRevsList.flat()];
    const dedupRevs = [];
    const seenTexts = new Set();
    for (const rv of rawCollected) {
      const sig = normalizeText(rv.text).slice(0, 80);
      if (!sig || seenTexts.has(sig)) continue;
      seenTexts.add(sig);
      dedupRevs.push(rv);
      if (dedupRevs.length >= 6) break;
    }

    const translatedRevs = await Promise.all(dedupRevs.map(async (rv) => {
      const isAr = looksPrimarilyArabic(rv.text);
      let finalText = rv.text;
      let wasTranslated = false;
      if (!isAr) {
        const tr = await translateTextQuick(rv.text, 'ar');
        if (tr && looksPrimarilyArabic(tr)) {
          finalText = tr;
          wasTranslated = true;
        }
      }
      return {
        id: rv.id,
        authorName: rv.authorName,
        rating: rv.rating,
        tag: wasTranslated ? 'مترجم من مراجعة عالمية' : 'مراجعة قارئ حقيقية',
        text: finalText,
        helpfulCount: 0,
        ts: rv.ts,
        isUser: false,
        isExternal: true,
        translated: wasTranslated,
        sourceName: rv.sourceName,
      };
    }));

    const out = { reviews: translatedRevs, externalStats };
    onlineReviewsCache.set(cacheKey, { at: Date.now(), data: out });
    return out;
  }

  // ------------------------------------------------------------------ Audiobooks Discovery & Track Resolver
  const audioTracksCache = new Map();
  const audioRssParsedCache = new Map();

  const AR_AUDIO_RSS_FEEDS = [
    { url: 'https://feeds.simplecast.com/0KaqgeVz', name: 'مُلخص كتاب', audioKind: 'summary' },
    { url: 'https://anchor.fm/s/44e9a6e4/podcast/rss', name: 'مُلخص كتاب (الأرشيف)', audioKind: 'summary' },
    { url: 'https://anchor.fm/s/5f9f1744/podcast/rss', name: 'عبدالبارئ الطشاني • كتب مسموعة', audioKind: 'book' },
    { url: 'https://feeds.redcircle.com/bdbe7d99-ae2e-47f1-9701-fa06933f735e', name: 'عمرو البساطي • كتب مسموعة', audioKind: 'book' },
    { url: 'https://anchor.fm/s/555072b0/podcast/rss', name: 'كتب قيّمة مسموعة', audioKind: 'book' },
    { url: 'https://media.podeo.co/rss/MzA5ODg', name: 'هدوتة كتاب', audioKind: 'summary' },
    { url: 'https://mmm-91523080.podomatic.com/rss2.xml', name: 'المكتبة التراثية الصوتية', audioKind: 'book' },
  ];

  const AR_ORDINALS_MAP = {
    'اول': 1, 'اولى': 1, 'واحد': 1,
    'ثاني': 2, 'ثانية': 2, 'ثان': 2, 'اثنين': 2,
    'ثالث': 3, 'ثالثة': 3, 'ثلاثة': 3,
    'رابع': 4, 'رابعة': 4, 'اربعة': 4,
    'خامس': 5, 'خامسة': 5, 'خمسة': 5,
    'سادس': 6, 'سادسة': 6, 'ستة': 6,
    'سابع': 7, 'سابعة': 7, 'سبعة': 7,
    'ثامن': 8, 'ثامنة': 8, 'ثمانية': 8,
    'تاسع': 9, 'تاسعة': 9, 'تسعة': 9,
    'عاشر': 10, 'عاشرة': 10, 'عشرة': 10,
    'حادي عشر': 11, 'حادية عشر': 11, 'حاديه عشره': 11,
    'ثاني عشر': 12, 'ثانية عشر': 12, 'ثانيه عشره': 12,
    'ثالث عشر': 13, 'ثالثة عشر': 13,
    'رابع عشر': 14, 'رابعة عشر': 14,
    'خامس عشر': 15, 'خامسة عشر': 15,
    'سادس عشر': 16, 'سادسة عشر': 16,
    'سابع عشر': 17, 'سابعة عشر': 17,
    'ثامن عشر': 18, 'ثامنة عشر': 18,
    'تاسع عشر': 19, 'تاسعة عشر': 19,
    'عشرين': 20, 'عشرون': 20,
  };

  function normAudioMatchText(s) {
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

  function extractAudioBookPart(rawTitle, collectionName) {
    const raw = stripTags(rawTitle || '').replace(/\s+/g, ' ').trim();
    const isSummary = /ملخص|تلخيص|خلاصه|خلاصة|مراجعه|مراجعة|مختصر|summary|blinkist/i.test(raw + ' ' + (collectionName || ''));
    let partNum = null;

    const numMatch = raw.match(/(?:الجزء|جزء|ج|الحلقة|حلقة|الفصل|فصل|الليلة|ليلة|القسم|قسم|شريط|مجلد|المجلد|part|pt|ep|episode|ch|chapter|night|vol|disc)\s*[:#\-]?\s*(\d{1,3})/i)
      || raw.match(/[\[(]\s*(\d{1,3})\s*(?:\/\s*\d+)?\s*[\])]\s*$/)
      || raw.match(/(?:\s[-–—|]\s*|\s+)(\d{1,3})\s*$/);
    if (numMatch) {
      partNum = parseInt(numMatch[1], 10);
    } else {
      const nRaw = normAudioMatchText(raw);
      const ordMatch = nRaw.match(/(?:الجزء|جزء|الحلقه|حلقه|الفصل|فصل|الليله|ليله|القسم|الشريط)\s+ال([ا-ي]+(?:\s+عشر[ه]?)?)/);
      if (ordMatch) {
        const w = ordMatch[1].replace(/^ال/, '').trim();
        if (AR_ORDINALS_MAP[w] != null) partNum = AR_ORDINALS_MAP[w];
      }
    }

    let base = raw
      .replace(/[\[(]\s*\d+\s*(?:\/\s*\d+)?\s*[\])]\s*$/g, '')
      .replace(/(?:[-–—|•:]\s*|\s+)(?:الجزء|جزء|ج|الحلقة|حلقة|الفصل|فصل|الليلة|ليلة|القسم|قسم|شريط|المجلد|part|pt|ep|episode|ch|chapter|vol|disc)\s*[:#\-]?\s*(?:\d+|ال[\u0621-\u064A]+(?:\s+عشر[ة]?)?).*$/i, '')
      .replace(/\s*[-–—|]\s*\d{1,3}\s*$/, '')
      .replace(/^(?:بودكاست\s+[^:|\-–—]+[:|\-–—]\s*)/i, '')
      .replace(/^(?:الحلقة|حلقة|ح)\s*\d+\s*[:\-–—]?\s*/i, '')
      .replace(/^(?:ملخص\s+كتاب|تلخيص\s+كتاب|مناقشة\s+كتاب|مراجعة\s+كتاب|قراءة\s+في\s+كتاب|كتاب\s+صوتي|كتاب\s+مسموع|رواية\s+صوتية|رواية\s+مسموعة|ملخص|تلخيص)\s*[:\-–—]?\s*/i, '')
      .replace(/\s*\|\s*[^|]{2,40}$/g, '')
      .replace(/\s*\((?:ملخص|تلخيص|كامل|صوتي)\)\s*$/i, '')
      .trim();

    if (base.length < 3) base = raw;
    const baseKey = normAudioMatchText(base).replace(/^(كتاب|روايه|ملخص)\s+/, '').trim() || normAudioMatchText(raw);
    return { baseTitle: base, baseKey, partNum, isSummary };
  }

  function formatDurationLabel(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (!s) return '';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    return h > 0 ? (h + ':' + pad(m) + ':' + pad(rem)) : (pad(m) + ':' + pad(rem));
  }

  function parseDurationToSec(raw) {
    if (raw == null) return 0;
    if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
    const s = String(raw).trim();
    if (!s) return 0;
    if (/^\d+(?:\.\d+)?$/.test(s)) return Math.round(parseFloat(s));
    const parts = s.split(':').map(x => parseInt(x, 10));
    if (parts.some(Number.isNaN)) return 0;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parts[0] || 0;
  }

  async function fetchParsedAudioRssFeed(feedUrl, signal) {
    const hit = audioRssParsedCache.get(feedUrl);
    if (hit && (Date.now() - hit.at) < 1000 * 60 * 30) return hit;
    const r = await withTimeout(KTB.http(feedUrl, { timeoutMs: 4800, priority: 'high', signal }), 5400, null);
    if (!r || r.code !== 200 || !r.body) return null;
    try {
      const parser = new DOMParser();
      const xml = parser.parseFromString(r.body, 'text/xml');
      const chTitleEl = xml.querySelector('channel > title');
      const chImgEl = xml.querySelector('channel > image > url, channel > itunes\\:image, image');
      const feedCover = chImgEl ? (chImgEl.getAttribute('href') || stripTags(chImgEl.textContent) || '') : '';
      const feedTitle = stripTags(chTitleEl ? chTitleEl.textContent : '');
      const tracks = [];
      Array.from(xml.querySelectorAll('item')).forEach((it, idx) => {
        const enc = it.querySelector('enclosure[url]');
        const audioUrl = unwrapPodcastAudioUrl(enc ? enc.getAttribute('url') : '');
        if (!audioUrl) return;
        const titleEl = it.querySelector('title');
        const durEl = it.querySelector('itunes\\:duration, duration');
        const imgEl = it.querySelector('itunes\\:image');
        const durSec = parseDurationToSec(durEl ? durEl.textContent : '');
        const extM = String(audioUrl).match(/\.(mp3|m4a|m4b|ogg|opus|aac)(?:[?#]|$)/i);
        const trTitle = stripTags(titleEl ? titleEl.textContent : ('الحلقة ' + (idx + 1)));
        tracks.push({
          idx,
          title: trTitle,
          url: audioUrl,
          cover: (imgEl && imgEl.getAttribute('href')) || feedCover,
          durationSec: durSec,
          durationLabel: formatDurationLabel(durSec),
          format: extM ? extM[1].toLowerCase() : 'mp3',
          sizeBytes: Number((enc && enc.getAttribute('length')) || 0),
          parsed: extractAudioBookPart(trTitle, feedTitle),
        });
      });
      const entry = { at: Date.now(), feedCover, feedTitle, tracks };
      if (tracks.length) audioRssParsedCache.set(feedUrl, entry);
      return entry;
    } catch (_) {
      return null;
    }
  }

  function audioTitleMatchesQuery(candidateTitle, query) {
    const qStop = /^(?:كتاب|روايه|ملخص|تلخيص|صوتي|مسموع|في|من|عن|علي|الي|the|a|an|of|book|summary|audiobook)$/;
    const rawToks = normAudioMatchText(query).split(' ').filter(w => w.length >= 2);
    const qToks = rawToks.filter(w => !qStop.test(w));
    const toks = qToks.length ? qToks : rawToks;
    if (!toks.length) return true;
    const nt = normAudioMatchText(candidateTitle);
    const needed = toks.length >= 3 ? Math.ceil(toks.length * 0.65) : toks.length;
    let hits = 0;
    for (const w of toks) {
      const st = w.replace(/^ال(?=[\u0600-\u06FFa-z0-9]{2,})/, '');
      if (nt.includes(w) || (st.length >= 3 && nt.includes(st))) hits++;
    }
    return hits >= needed;
  }

  function compareTracksSequential(a, b) {
    const pa = extractAudioBookPart(a.title, '');
    const pb = extractAudioBookPart(b.title, '');
    if (pa.partNum != null && pb.partNum != null && pa.partNum !== pb.partNum) {
      return pa.partNum - pb.partNum;
    }
    if (pa.partNum != null && pb.partNum == null) return -1;
    if (pa.partNum == null && pb.partNum != null) return 1;
    return String(a.title || '').localeCompare(String(b.title || ''), 'ar', { numeric: true });
  }

  function unwrapPodcastAudioUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    try {
      const m = s.match(/anchor\.fm\/.*?\/podcast\/play\/[^/]+\/(https?%3A%2F%2F.+)$/i);
      if (m && m[1]) {
        const decoded = decodeURIComponent(m[1]);
        if (/^https?:\/\//i.test(decoded)) return decoded;
      }
    } catch (_) { }
    return s;
  }

  const ytAudioUrlCache = new Map();
  const ytAudioInflight = new Map();
  let ytSummaryHighlightsCache = null;
  let ytVisitorDataCache = null;
  let ytVisitorDataInflight = null;

  async function getYouTubeVisitorData(signal) {
    if (ytVisitorDataCache && ytVisitorDataCache.val && (Date.now() - ytVisitorDataCache.at) < 1000 * 60 * 30) {
      return ytVisitorDataCache.val;
    }
    if (ytVisitorDataInflight) return ytVisitorDataInflight;
    ytVisitorDataInflight = (async () => {
      try {
        const r2 = await withTimeout(
          KTB.http('https://www.youtube.com/youtubei/v1/visitor_id?prettyPrint=false', {
            method: 'POST',
            payload: JSON.stringify({ context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20250219.01.00', hl: 'ar', gl: 'EG' } } }),
            headers: { 'Content-Type': 'application/json' },
            timeoutMs: 2200,
            priority: 'high',
            signal,
          }),
          2500,
          null
        );
        if (r2 && r2.code === 200 && r2.body) {
          const j = JSON.parse(r2.body);
          const vd = j && j.responseContext && j.responseContext.visitorData;
          if (vd) {
            ytVisitorDataCache = { val: String(vd), at: Date.now() };
            return String(vd);
          }
        }
      } catch (_) { }
      try {
        const r = await withTimeout(
          KTB.http('https://music.youtube.com/', { timeoutMs: 3200, priority: 'high', signal }),
          3600,
          null
        );
        if (r && r.code === 200 && r.body) {
          const m = r.body.match(/"VISITOR_DATA":"([^"]+)"/) || r.body.match(/"visitorData":"([^"]+)"/);
          if (m && m[1]) {
            ytVisitorDataCache = { val: m[1], at: Date.now() };
            return m[1];
          }
        }
      } catch (_) { }
      return '';
    })().finally(() => { ytVisitorDataInflight = null; });
    return ytVisitorDataInflight;
  }

  function extractYouTubeSearchItems(data) {
    const out = [];
    const seen = new Set();
    function walk(node) {
      if (!node || typeof node !== 'object' || out.length >= 24) return;
      if (node.videoRenderer && node.videoRenderer.videoId) {
        const v = node.videoRenderer;
        const vid = String(v.videoId);
        if (!seen.has(vid)) {
          seen.add(vid);
          const title = stripTags(
            (v.title && Array.isArray(v.title.runs) ? v.title.runs.map(r => r.text).join('') : (v.title && v.title.simpleText)) || ''
          );
          const author = stripTags(
            (v.ownerText && Array.isArray(v.ownerText.runs) ? v.ownerText.runs.map(r => r.text).join('') : (v.ownerText && v.ownerText.simpleText)) || ''
          );
          const durStr = (v.lengthText && (v.lengthText.simpleText || (Array.isArray(v.lengthText.runs) ? v.lengthText.runs.map(r => r.text).join('') : ''))) || '';
          const durSec = parseDurationToSec(durStr);
          if (title && durStr && (!durSec || durSec >= 75)) {
            out.push({
              videoId: vid,
              title,
              author: author || 'YouTube',
              durSec,
              durationLabel: durStr || formatDurationLabel(durSec),
              cover: 'https://i.ytimg.com/vi/' + encodeURIComponent(vid) + '/mqdefault.jpg',
            });
          }
        }
        return;
      }
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) walk(node[i]);
      } else {
        const vals = Object.values(node);
        for (let i = 0; i < vals.length; i++) walk(vals[i]);
      }
    }
    walk(data);
    return out;
  }

  async function resolveYouTubeAudioStream(videoId, signal) {
    const vid = String(videoId || '').trim();
    if (!vid) return null;
    const hit = ytAudioUrlCache.get(vid);
    if (hit && hit.url && (Date.now() - hit.at) < 1000 * 60 * 15) return hit;
    if (ytAudioInflight.has(vid)) return ytAudioInflight.get(vid);

    const p = (async () => {
    const vis = await getYouTubeVisitorData(signal).catch(() => '');
    const attempts = [
      {
        client: {
          clientName: 'VISIONOS',
          clientVersion: '0.1',
          osName: 'VISION_OS',
          osVersion: '1.3',
          deviceMake: 'Apple',
          deviceModel: 'RealityDevice14,1',
          platform: 'MOBILE',
          visitorData: vis || undefined,
          hl: 'ar',
          gl: 'EG',
        },
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
          'X-YouTube-Client-Name': '101',
          'X-YouTube-Client-Version': '0.1',
        },
      },
      {
        client: {
          clientName: 'VISIONOS',
          clientVersion: '1.02',
          osName: 'visionOS',
          osVersion: '26.5.23O471',
          deviceMake: 'Apple',
          deviceModel: 'RealityDevice17,1',
          visitorData: vis || undefined,
          hl: 'ar',
          gl: 'EG',
        },
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
          'X-YouTube-Client-Name': '101',
          'X-YouTube-Client-Version': '1.02',
        },
      },
      {
        client: { clientName: 'IOS', clientVersion: '20.10.4', deviceMake: 'Apple', deviceModel: 'iPhone16,2', hl: 'ar', gl: 'EG', osName: 'iPhone', osVersion: '18.3.2.22D82' },
        headers: { 'Content-Type': 'application/json' },
      },
      {
        client: { clientName: 'ANDROID_VR', clientVersion: '1.65.10', deviceMake: 'Oculus', deviceModel: 'Quest 3', androidSdkVersion: 32, visitorData: vis || undefined, hl: 'en', gl: 'US', osName: 'Android', osVersion: '12L' },
        headers: { 'Content-Type': 'application/json' },
      },
    ];
    for (const cfg of attempts) {
      try {
        const hdrs = Object.assign({}, cfg.headers);
        if (vis) hdrs['X-Goog-Visitor-Id'] = vis;
        const body = JSON.stringify({
          videoId: vid,
          contentCheckOk: true,
          racyCheckOk: true,
          context: { client: cfg.client },
        });
        const r = await withTimeout(
          KTB.http('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
            method: 'POST',
            payload: body,
            headers: hdrs,
            timeoutMs: 4800,
            priority: 'high',
            signal,
          }),
          5200,
          null
        );
        if (!r || r.code !== 200 || !r.body) continue;
        const pj = JSON.parse(r.body);
        if (!pj || !pj.streamingData) continue;
        const adaptive = Array.isArray(pj.streamingData.adaptiveFormats) ? pj.streamingData.adaptiveFormats : [];
        const audioOnly = adaptive.filter(f => f && f.url && String(f.mimeType || '').toLowerCase().startsWith('audio/'));
        const isDefTrack = (f) => (f && f.audioTrack && f.audioTrack.audioIsDefault === false) ? 0 : 1;
        const sortAudio = (a, b) => (isDefTrack(b) - isDefTrack(a)) || ((b.itag === 140 ? 1 : 0) - (a.itag === 140 ? 1 : 0)) || (Number(b.bitrate || 0) - Number(a.bitrate || 0));
        const mp4List = audioOnly.filter(f => String(f.mimeType || '').toLowerCase().includes('audio/mp4')).sort(sortAudio);
        const pick = mp4List[0]
          || audioOnly.slice().sort(sortAudio)[0]
          || (Array.isArray(pj.streamingData.formats) ? pj.streamingData.formats.find(f => f && f.url) : null);
        const pickedUrl = (pick && pick.url) ? String(pick.url) : String(pj.streamingData.hlsManifestUrl || '');
        if (pickedUrl) {
          const mime = String((pick && pick.mimeType) || '').toLowerCase();
          const fmt = !pick ? 'm3u8' : (mime.includes('webm') || mime.includes('opus') ? 'webm' : 'm4a');
          const durSec = Math.round(Number((pick && pick.approxDurationMs) || 0) / 1000) || Number(pj.videoDetails && pj.videoDetails.lengthSeconds || 0) || 0;
          const res = {
            at: Date.now(),
            url: pickedUrl,
            format: fmt,
            durationSec: durSec,
            sizeBytes: Number((pick && pick.contentLength) || 0) || 0,
          };
          ytAudioUrlCache.set(vid, res);
          return res;
        }
      } catch (_) { }
    }
    return null;
    })().finally(() => { ytAudioInflight.delete(vid); });
    ytAudioInflight.set(vid, p);
    return p;
  }

  function prewarmAudiobooksEngine() {
    getYouTubeVisitorData().catch(() => {});
  }

  async function prefetchYouTubeAudioStreams(books, maxCount) {
    const cap = Math.max(1, Math.min(10, Number(maxCount) || 6));
    const vids = [];
    const seen = new Set();
    for (const b of (Array.isArray(books) ? books : [])) {
      if (!b) continue;
      const vid = b.ytVideoId || (Array.isArray(b.preloadedTracks) && b.preloadedTracks[0] && b.preloadedTracks[0].ytVideoId) || '';
      if (vid && !seen.has(vid)) {
        seen.add(vid);
        vids.push(vid);
        if (vids.length >= cap) break;
      }
    }
    if (!vids.length) return;
    await getYouTubeVisitorData().catch(() => '');
    for (let i = 0; i < vids.length; i += 3) {
      await Promise.allSettled(vids.slice(i, i + 3).map(v => resolveYouTubeAudioStream(v)));
    }
  }

  async function searchYouTubeAudio(query, opts) {
    const o = opts || {};
    const qStr = String(query || '').trim();
    const hasRaw = Array.isArray(o.rawQueries) && o.rawQueries.length > 0;
    if (qStr.length < 2 && !hasRaw) return [];
    const isAr = isArabicText(qStr || (hasRaw ? o.rawQueries[0] : ''));
    const queries = hasRaw ? o.rawQueries : (isAr
      ? [qStr + ' كتاب مسموع بودكاست', qStr + ' ملخص كتاب']
      : [qStr + ' audiobook podcast', qStr + ' book summary']);
    const collected = [];
    const seen = new Set();

    await Promise.allSettled(queries.map(async (qItem) => {
      const payload = JSON.stringify({
        context: { client: { clientName: 'WEB', clientVersion: '2.20241113.00.00', hl: isAr ? 'ar' : 'en', gl: isAr ? 'EG' : 'US' } },
        query: qItem,
      });
      const r = await withTimeout(
        KTB.http('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
          method: 'POST',
          payload,
          headers: { 'Content-Type': 'application/json' },
          timeoutMs: 4600,
          priority: 'high',
          signal: o.signal,
        }),
        5200,
        null
      );
      if (!r || r.code !== 200 || !r.body) return;
      try {
        const items = extractYouTubeSearchItems(JSON.parse(r.body));
        for (const it of items) {
          if (!seen.has(it.videoId)) {
            seen.add(it.videoId);
            collected.push(it);
          }
        }
      } catch (_) { }
    }));
    return collected;
  }

  async function searchAudiobooks(q, opts) {
    const query = String(q || '').trim();
    if (query.length < 2) return [];
    const o = opts || {};
    const freeOnly = !!o.freeOnly;
    const isAr = isArabicText(query);
    const standaloneBooks = [];
    const groupedBuckets = new Map();
    const seenIds = new Set();
    const scannedRssUrls = new Set(AR_AUDIO_RSS_FEEDS.map(f => f.url));

    function addToGroupOrList(entry) {
      if (!entry || !entry.title || !entry.id) return;
      if (entry.audioType === 'archive' || entry.audioType === 'librivox') {
        if (seenIds.has(entry.id)) return;
        seenIds.add(entry.id);
        if (!entry.licenseType) entry.licenseType = 'free_open';
        standaloneBooks.push(entry);
        return;
      }
      // Single tracks / multi-part episodes get grouped by (audioKind + baseKey) cleanly
      const parsed = extractAudioBookPart(entry.rawEpisodeTitle || entry.title, entry.source || '');
      const kind = entry.audioKind || (parsed.isSummary ? 'summary' : 'book');
      const ytSingle = entry.audioType === 'youtube' && parsed.partNum == null;
      const gKey = ytSingle
        ? ('yt|' + (entry.ytVideoId || entry.id))
        : (entry.audioType === 'youtube'
          ? (kind + '|yt|' + normAudioMatchText(entry.author || '') + '|' + parsed.baseKey)
          : (kind + '|' + parsed.baseKey));
      let grp = groupedBuckets.get(gKey);
      if (!grp) {
        grp = {
          id: ytSingle ? ('ab_yt_' + (entry.ytVideoId || entry.id)) : ('ab_grp_' + kind + '_' + parsed.baseKey.replace(/\s+/g, '_').slice(0, 32)),
          title: (kind === 'summary' && !/^ملخص/.test(parsed.baseTitle) ? 'ملخص: ' : '') + parsed.baseTitle,
          baseTitle: parsed.baseTitle,
          author: entry.author || entry.source || 'مكتبة الصوت',
          lang: entry.lang || (isArabicText(parsed.baseTitle) ? 'ar' : 'en'),
          cat: 'audiobooks',
          audioKind: kind,
          licenseType: 'free_open',
          source: entry.source || 'البث الصوتي المباشر',
          audioType: entry.audioType === 'youtube' ? 'youtube' : 'tracks',
          cover: entry.cover || '',
          summary: entry.summary || (kind === 'summary' ? 'ملخص كتاب مسموع جاهز للبث أو التحميل بدون إنترنت.' : 'كتاب مسموع متسلسل الأجزاء جاهز للاستماع أو التحميل.'),
          preloadedTracks: [],
          _seenTrackUrls: new Set(),
        };
        groupedBuckets.set(gKey, grp);
      }
      if (!grp.cover && entry.cover) grp.cover = entry.cover;
      for (const tr of (entry.preloadedTracks || [])) {
        const tKey = tr && (tr.url || (tr.ytVideoId ? ('yt:' + tr.ytVideoId) : ''));
        if (!tKey || grp._seenTrackUrls.has(tKey)) continue;
        grp._seenTrackUrls.add(tKey);
        grp.preloadedTracks.push(tr);
      }
    }

    const tasks = [];

    // 1. Apple Podcasts & Open Podcast RSS Shows (book readings & summaries shared across Spotify/Apple/RSS)
    const epQueries = isAr ? [query, 'ملخص كتاب ' + query] : [query + ' audiobook'];
    epQueries.forEach((eq) => {
      tasks.push(withTimeout(
        KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(eq)
          + '&media=podcast&entity=podcastEpisode&limit=14', { timeoutMs: 4200, signal: o.signal, priority: 'high' }),
        4600,
        null
      ).then((r) => {
        if (!r || r.code !== 200 || !r.body) return;
        try {
          for (const it of (JSON.parse(r.body).results || [])) {
            if (!it || !it.episodeUrl || !it.trackName) continue;
            const trTitle = stripTags(it.trackName);
            const colName = stripTags(it.collectionName || '');
            if (!audioTitleMatchesQuery(trTitle + ' ' + stripTags(it.description || '').slice(0, 120), query)) continue;
            const parsed = extractAudioBookPart(trTitle, colName);
            const durSec = Math.round(Number(it.trackTimeMillis || 0) / 1000);
            const extM = String(it.episodeUrl).match(/\.(mp3|m4a|m4b|ogg|opus|aac)(?:[?#]|$)/i);
            addToGroupOrList({
              id: 'ab_ep_' + String(it.trackId || Math.random()),
              title: parsed.baseTitle,
              rawEpisodeTitle: trTitle,
              author: colName || stripTags(it.artistName || 'مكتبة الصوت'),
              lang: isArabicText(trTitle + ' ' + colName) ? 'ar' : 'en',
              audioKind: parsed.isSummary ? 'summary' : 'book',
              source: colName || 'بودكاست الكتب',
              cover: it.artworkUrl600 || it.artworkUrl160 || '',
              summary: stripTags(it.description || '').slice(0, 220),
              preloadedTracks: [{
                idx: 0,
                title: trTitle,
                url: unwrapPodcastAudioUrl(it.episodeUrl),
                durationSec: durSec,
                durationLabel: formatDurationLabel(durSec),
                format: (extM ? extM[1].toLowerCase() : String(it.episodeFileExtension || 'mp3')).toLowerCase(),
                sizeBytes: 0,
              }],
            });
          }
        } catch (_) { }
      }));
    });

    // 1b. Open Podcast Shows RSS Feeds matching book/show query (same open feeds powering Spotify & podcast apps)
    tasks.push(withTimeout(
      KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(query)
        + '&media=podcast&entity=podcast&limit=4', { timeoutMs: 3800, signal: o.signal }),
      4200,
      null
    ).then(async (r) => {
      if (!r || r.code !== 200 || !r.body) return;
      try {
        const shows = (JSON.parse(r.body).results || []).filter(s => s && s.feedUrl && !scannedRssUrls.has(s.feedUrl)).slice(0, 2);
        await Promise.allSettled(shows.map(async (sh) => {
          scannedRssUrls.add(sh.feedUrl);
          const parsedFeed = await fetchParsedAudioRssFeed(sh.feedUrl, o.signal);
          if (!parsedFeed || !Array.isArray(parsedFeed.tracks)) return;
          const showName = stripTags(sh.collectionName || parsedFeed.feedTitle || 'بودكاست');
          let feedHits = 0;
          for (const tr of parsedFeed.tracks) {
            if (!audioTitleMatchesQuery(parsedFeed.tracks.length > 15 ? tr.title : (tr.title + ' ' + showName), query)) continue;
            const kind = (tr.parsed && tr.parsed.isSummary) || /ملخص|تلخيص|خلاصة|summary/i.test(showName) ? 'summary' : 'book';
            addToGroupOrList({
              id: 'ab_pod_' + showName,
              title: (tr.parsed && tr.parsed.baseTitle) || tr.title,
              rawEpisodeTitle: tr.title,
              author: showName,
              lang: isArabicText(tr.title + ' ' + showName) ? 'ar' : 'en',
              audioKind: kind,
              source: showName + ' (بودكاست)',
              cover: tr.cover || sh.artworkUrl600 || parsedFeed.feedCover || '',
              preloadedTracks: [{
                idx: 0,
                title: tr.title,
                url: tr.url,
                durationSec: tr.durationSec || 0,
                durationLabel: tr.durationLabel || '',
                format: tr.format || 'mp3',
                sizeBytes: tr.sizeBytes || 0,
              }],
            });
            if (++feedHits >= 12) break;
          }
        }));
      } catch (_) { }
    }));

    // 1c. YouTube InnerTube Audiobooks, Podcasts & Book Summaries (MetroList-style direct m4a resolution)
    tasks.push(searchYouTubeAudio(query, { signal: o.signal }).then((ytItems) => {
      for (const yt of ytItems) {
        if (!audioTitleMatchesQuery(yt.title, query)) continue;
        const parsed = extractAudioBookPart(yt.title, yt.author);
        const kind = parsed.isSummary ? 'summary' : 'book';
        addToGroupOrList({
          id: 'ab_yt_' + yt.videoId,
          ytVideoId: yt.videoId,
          title: parsed.baseTitle,
          rawEpisodeTitle: yt.title,
          author: yt.author,
          lang: isArabicText(yt.title + ' ' + yt.author) ? 'ar' : 'en',
          audioKind: kind,
          source: 'YouTube الصوتية • ' + yt.author,
          audioType: 'youtube',
          cover: yt.cover,
          summary: 'بث صوتي مباشر وملخصات عبر YouTube Audio.',
          preloadedTracks: [{
            idx: 0,
            title: yt.title,
            ytVideoId: yt.videoId,
            url: '',
            durationSec: yt.durSec || 0,
            durationLabel: yt.durationLabel || '',
            format: 'm4a',
            sizeBytes: 0,
          }],
        });
      }
    }).catch(() => {}));

    // 2. Direct Scan Inside Curated Arabic Audiobook & Summary RSS Channels (extracts ONLY matching book/parts)
    if (isAr || o.lang !== 'en') {
      AR_AUDIO_RSS_FEEDS.forEach((fInfo) => {
        tasks.push(fetchParsedAudioRssFeed(fInfo.url, o.signal).then((parsedFeed) => {
          if (!parsedFeed || !Array.isArray(parsedFeed.tracks)) return;
          let rssHits = 0;
          for (const tr of parsedFeed.tracks) {
            if (!audioTitleMatchesQuery(tr.title, query)) continue;
            const kind = fInfo.audioKind === 'summary' || (tr.parsed && tr.parsed.isSummary) ? 'summary' : 'book';
            addToGroupOrList({
              id: 'ab_feed_' + fInfo.name,
              title: (tr.parsed && tr.parsed.baseTitle) || tr.title,
              rawEpisodeTitle: tr.title,
              author: fInfo.name,
              lang: 'ar',
              audioKind: kind,
              source: fInfo.name,
              cover: tr.cover || parsedFeed.feedCover || '',
              preloadedTracks: [{
                idx: 0,
                title: tr.title,
                url: tr.url,
                durationSec: tr.durationSec || 0,
                durationLabel: tr.durationLabel || '',
                format: tr.format || 'mp3',
                sizeBytes: tr.sizeBytes || 0,
              }],
            });
            if (++rssHits >= 12) break;
          }
        }).catch(() => {}));
      });
    }

    // 3. Internet Archive Audio Collections (Full Arabic Audiobooks & Global LibriVox)
    const iaToks = normAudioMatchText(query).split(/\s+/).filter(w => w.length >= 2).slice(0, 4);
    const iaExpr = isAr
      ? 'mediatype:(audio) AND (' + iaToks.map(w => '"' + w + '"').join(' AND ') + ') AND -subject:(quran OR tafsir)'
      : 'mediatype:(audio) AND (collection:(librivoxaudio OR audio_bookspoetry OR opensource_audio) OR subject:(audiobooks OR audiobook)) AND (title:("' + query.replace(/"/g, '') + '") OR creator:("' + query.replace(/"/g, '') + '"))';
    tasks.push(withTimeout(
      KTB.http('https://archive.org/advancedsearch.php?q=' + encodeURIComponent(iaExpr)
        + '&fl[]=identifier,title,creator,downloads,description,collection&sort[]=downloads+desc&rows=12&output=json', { timeoutMs: 4200, signal: o.signal }),
      4600,
      null
    ).then((r) => {
      if (!r || r.code !== 200 || !r.body) return;
      try {
        for (const d of ((JSON.parse(r.body).response || {}).docs || [])) {
          if (!d || !d.identifier || !d.title) continue;
          const title = stripTags(Array.isArray(d.title) ? d.title[0] : d.title);
          if (!title || /تكبيرات|مصحف|تلاوة|قرآن|أذان|quran/i.test(title)) continue;
          const creator = stripTags(Array.isArray(d.creator) ? d.creator[0] : (d.creator || ''));
          const cols = Array.isArray(d.collection) ? d.collection : [d.collection || ''];
          const isLv = cols.some(c => /librivox/i.test(String(c || '')));
          const parsed = extractAudioBookPart(title, '');
          addToGroupOrList({
            id: 'ab_ia_' + String(d.identifier),
            title,
            author: creator || (isLv ? 'LibriVox' : 'الأرشيف الصوتي'),
            lang: isArabicText(title) ? 'ar' : 'en',
            cat: 'audiobooks',
            audioKind: parsed.isSummary ? 'summary' : 'book',
            licenseType: 'free_open',
            source: isLv ? 'LibriVox العالمية' : 'الأرشيف المسموع',
            audioType: 'archive',
            iaId: String(d.identifier),
            cover: 'https://archive.org/services/img/' + encodeURIComponent(String(d.identifier)),
            tracksHint: 'كتاب مسموع كامل',
            summary: stripTags(Array.isArray(d.description) ? d.description[0] : (d.description || '')).slice(0, 240),
          });
        }
      } catch (_) { }
    }));

    // 4. LibriVox Open Audiobook JSON API (Full multi-chapter books)
    const lvQuery = !isAr ? query : (o.altTitle ? cleanSearchTitle(o.altTitle, '') : '');
    if (lvQuery && lvQuery.length >= 2) {
      const pushLibriVoxBooks = (body) => {
        try {
          for (const bk of (JSON.parse(body).books || [])) {
            if (!bk || !bk.id || !bk.title) continue;
            const authors = Array.isArray(bk.authors) ? bk.authors.map(a => ((a.first_name || '') + ' ' + (a.last_name || '')).trim()).filter(Boolean).join(', ') : '';
            const iaM = String(bk.url_iarchive || '').match(/archive\.org\/details\/([^/?#]+)/i);
            addToGroupOrList({
              id: 'ab_lv_' + String(bk.id),
              title: stripTags(bk.title),
              author: authors || 'LibriVox',
              lang: String(bk.language || '').toLowerCase().includes('arab') ? 'ar' : 'en',
              cat: 'audiobooks',
              audioKind: 'book',
              licenseType: 'free_open',
              source: 'LibriVox العالمية',
              audioType: iaM ? 'archive' : (bk.url_rss ? 'rss' : 'librivox'),
              iaId: iaM ? iaM[1] : '',
              feedUrl: bk.url_rss || '',
              librivoxId: String(bk.id),
              cover: iaM ? ('https://archive.org/services/img/' + encodeURIComponent(iaM[1])) : '',
              tracksHint: Array.isArray(bk.sections) && bk.sections.length ? (bk.sections.length + ' فصول مرتبة') : (bk.totaltime || ''),
              summary: stripTags(bk.description || '').slice(0, 240),
              preloadedTracks: Array.isArray(bk.sections) && bk.sections.length
                ? bk.sections.map((sec, idx) => ({
                    idx,
                    title: stripTags(sec.title || ('Chapter ' + (idx + 1))),
                    url: String(sec.listen_url || ''),
                    durationSec: parseDurationToSec(sec.playtime),
                    durationLabel: sec.playtime || formatDurationLabel(parseDurationToSec(sec.playtime)),
                    format: 'mp3',
                  })).filter(t => t.url)
                : null,
            });
          }
        } catch (_) { }
      };
      tasks.push(withTimeout(
        KTB.http('https://librivox.org/api/feed/audiobooks/?format=json&extended=1&limit=12&title=%5E' + encodeURIComponent(lvQuery), { timeoutMs: 4200, signal: o.signal }),
        4600,
        null
      ).then((r) => {
        if (r && r.code === 200 && r.body) pushLibriVoxBooks(r.body);
      }));
      const lvWords = lvQuery.trim().split(/\s+/).filter(Boolean);
      const authorTok = lvWords.length >= 1 && lvWords.length <= 3 ? lvWords[lvWords.length - 1] : '';
      if (authorTok && authorTok.length >= 3) {
        tasks.push(withTimeout(
          KTB.http('https://librivox.org/api/feed/audiobooks/?format=json&extended=1&limit=8&author=' + encodeURIComponent(authorTok), { timeoutMs: 4200, signal: o.signal }),
          4600,
          null
        ).then((r) => {
          if (r && r.code === 200 && r.body) pushLibriVoxBooks(r.body);
        }));
      }
    }

    // 5. Official Apple Books Audiobooks Discovery API (Licensed Store — returns preview + official store link cleanly separated)
    if (!freeOnly) {
      tasks.push(withTimeout(
        KTB.http('https://itunes.apple.com/search?term=' + encodeURIComponent(query)
          + '&media=audiobook&limit=6', { timeoutMs: 3800, signal: o.signal }),
        4200,
        null
      ).then((r) => {
        if (!r || r.code !== 200 || !r.body) return;
        try {
          for (const it of (JSON.parse(r.body).results || [])) {
            if (!it || !it.collectionName) continue;
            const title = stripTags(it.collectionName);
            const author = stripTags(it.artistName || 'Apple Books');
            const id = 'ab_store_' + String(it.collectionId || normalizeText(title).slice(0, 16));
            if (seenIds.has(id)) continue;
            seenIds.add(id);
            standaloneBooks.push({
              id,
              title,
              author,
              lang: isArabicText(title + ' ' + author) ? 'ar' : 'en',
              cat: 'audiobooks',
              audioKind: 'licensed',
              licenseType: 'licensed_store',
              isDownloadable: false,
              source: 'Apple Books (مصدر رسمي)',
              audioType: 'store_preview',
              previewUrl: it.previewUrl || '',
              externalUrl: it.collectionViewUrl || 'https://books.apple.com/',
              cover: String(it.artworkUrl100 || '').replace('100x100', '600x600'),
              tracksHint: it.previewUrl ? 'معاينة رسمية + رابط المتجر' : 'رابط المنصة الرسمية',
              summary: stripTags(it.description || 'كتاب صوتي رسمي يتطلب شراءً أو اشتراكاً على المنصة الأصلية.').slice(0, 220),
              preloadedTracks: it.previewUrl ? [{
                idx: 0,
                title: 'عينة صوتية رسمية — ' + title,
                url: String(it.previewUrl),
                durationSec: 90,
                durationLabel: '01:30',
                format: 'm4a',
                isPreview: true,
              }] : [],
            });
          }
        } catch (_) { }
      }));
    }

    await Promise.allSettled(tasks);

    // Finalize grouped tracks sorted strictly sequentially (1 -> 2 -> 3...)
    const groupedResults = [];
    for (const grp of groupedBuckets.values()) {
      delete grp._seenTrackUrls;
      grp.preloadedTracks.sort(compareTracksSequential);
      grp.preloadedTracks.forEach((tr, i) => { tr.idx = i; });
      const n = grp.preloadedTracks.length;
      if (n > 1) {
        grp.tracksHint = n + ' أجزاء مرتبة';
      } else if (grp.audioKind === 'summary') {
        const dur = grp.preloadedTracks[0] && grp.preloadedTracks[0].durationLabel;
        grp.tracksHint = dur ? ('ملخص كتاب • ' + dur) : 'ملخص كتاب';
      } else {
        const dur = grp.preloadedTracks[0] && grp.preloadedTracks[0].durationLabel;
        grp.tracksHint = dur ? ('حلقة كاملة • ' + dur) : 'كتاب مسموع';
      }
      groupedResults.push(grp);
    }

    const combined = [...standaloneBooks, ...groupedResults];
    const nq = normAudioMatchText(query);
    combined.sort((a, b) => {
      const aFree = a.licenseType === 'licensed_store' ? 0 : 10;
      const bFree = b.licenseType === 'licensed_store' ? 0 : 10;
      const aFull = a.audioKind === 'book' ? 2 : 0;
      const bFull = b.audioKind === 'book' ? 2 : 0;
      const aMulti = (a.audioType === 'archive' || (a.preloadedTracks && a.preloadedTracks.length > 1)) ? 3 : 0;
      const bMulti = (b.audioType === 'archive' || (b.preloadedTracks && b.preloadedTracks.length > 1)) ? 3 : 0;
      const aExact = normAudioMatchText(a.baseTitle || a.title).includes(nq) ? 4 : 0;
      const bExact = normAudioMatchText(b.baseTitle || b.title).includes(nq) ? 4 : 0;
      return (bFree + bExact + bMulti + bFull) - (aFree + aExact + aMulti + aFull);
    });
    return combined.slice(0, 60);
  }

  let latestLibriVoxCache = null;
  async function fetchLibriVoxLatest(opts) {
    if (latestLibriVoxCache && (Date.now() - latestLibriVoxCache.at) < 1000 * 60 * 30) {
      return latestLibriVoxCache.items;
    }
    const o = opts || {};
    const r = await withTimeout(
      KTB.http('https://librivox.org/api/feed/audiobooks/?format=json&extended=1&limit=8', { timeoutMs: 4200, signal: o.signal }),
      4600,
      null
    );
    if (!r || r.code !== 200 || !r.body) return [];
    const items = [];
    try {
      for (const bk of (JSON.parse(r.body).books || [])) {
        if (!bk || !bk.id || !bk.title) continue;
        const authors = Array.isArray(bk.authors) ? bk.authors.map(a => ((a.first_name || '') + ' ' + (a.last_name || '')).trim()).filter(Boolean).join(', ') : '';
        const iaM = String(bk.url_iarchive || '').match(/archive\.org\/details\/([^/?#]+)/i);
        items.push({
          id: 'ab_lv_' + String(bk.id),
          title: stripTags(bk.title),
          author: authors || 'LibriVox',
          lang: String(bk.language || '').toLowerCase().includes('arab') ? 'ar' : 'en',
          cat: 'mystery_classics',
          audioKind: 'book',
          licenseType: 'free_open',
          isLatest: true,
          source: 'LibriVox (أحدث الإصدارات)',
          audioType: iaM ? 'archive' : (bk.url_rss ? 'rss' : 'librivox'),
          iaId: iaM ? iaM[1] : '',
          feedUrl: bk.url_rss || '',
          librivoxId: String(bk.id),
          cover: iaM ? ('https://archive.org/services/img/' + encodeURIComponent(iaM[1])) : '',
          tracksHint: Array.isArray(bk.sections) && bk.sections.length ? (bk.sections.length + ' فصول مرتبة') : (bk.totaltime || 'كتاب مجاني'),
          summary: stripTags(bk.description || '').slice(0, 220),
        });
      }
      if (items.length) latestLibriVoxCache = { at: Date.now(), items };
    } catch (_) { }
    return items;
  }

  async function fetchYouTubeSummaryHighlights(opts) {
    if (ytSummaryHighlightsCache && (Date.now() - ytSummaryHighlightsCache.at) < 1000 * 60 * 30) {
      return ytSummaryHighlightsCache.items;
    }
    const o = opts || {};
    const raw = await searchYouTubeAudio('', {
      rawQueries: ['ملخص كتاب صوتي بودكاست', 'أفضل ملخصات الكتب الصوتية'],
      signal: o.signal,
    }).catch(() => []);
    const items = [];
    for (const yt of raw.slice(0, 10)) {
      const parsed = extractAudioBookPart(yt.title, yt.author);
      items.push({
        id: 'ab_yt_' + yt.videoId,
        ytVideoId: yt.videoId,
        title: parsed.baseTitle,
        author: yt.author,
        lang: isArabicText(yt.title + ' ' + yt.author) ? 'ar' : 'en',
        cat: 'psychology_habits',
        audioKind: parsed.isSummary ? 'summary' : 'book',
        licenseType: 'free_open',
        isHighlight: true,
        source: 'YouTube الصوتية • ' + yt.author,
        audioType: 'youtube',
        cover: yt.cover,
        tracksHint: (parsed.isSummary ? 'ملخص كتاب' : 'بودكاست كتاب') + (yt.durationLabel ? (' • ' + yt.durationLabel) : ''),
        summary: 'بث صوتي مباشر عبر YouTube Audio.',
        preloadedTracks: [{
          idx: 0,
          title: yt.title,
          ytVideoId: yt.videoId,
          url: '',
          durationSec: yt.durSec || 0,
          durationLabel: yt.durationLabel || '',
          format: 'm4a',
          sizeBytes: 0,
        }],
      });
    }
    if (items.length) ytSummaryHighlightsCache = { at: Date.now(), items };
    return items;
  }

  async function resolveSingleAudioTrackUrl(tr, signal) {
    if (!tr) return '';
    if (tr.ytVideoId) {
      const info = await resolveYouTubeAudioStream(tr.ytVideoId, signal);
      if (info && info.url) {
        tr.url = info.url;
        tr.format = info.format || tr.format || 'm4a';
        if (!tr.durationSec && info.durationSec) {
          tr.durationSec = info.durationSec;
          tr.durationLabel = formatDurationLabel(info.durationSec);
        }
        if (info.sizeBytes && !tr.sizeBytes) tr.sizeBytes = info.sizeBytes;
        return info.url;
      }
    }
    return tr.url || '';
  }

  async function resolveAudiobookTracks(ab) {
    if (!ab) return [];
    if (Array.isArray(ab.preloadedTracks) && ab.preloadedTracks.length) {
      const ytTracks = ab.preloadedTracks.filter(t => t && t.ytVideoId);
      if (ytTracks.length) {
        for (let i = 0; i < ytTracks.length; i += 4) {
          await Promise.allSettled(ytTracks.slice(i, i + 4).map(t => resolveSingleAudioTrackUrl(t)));
        }
        return ab.preloadedTracks.filter(t => t && t.url);
      }
      return ab.preloadedTracks;
    }
    const ck = String(ab.id || ab.iaId || ab.feedUrl || ab.ytVideoId || ab.title || '');
    const hit = audioTracksCache.get(ck);
    const maxAge = ab.ytVideoId ? (1000 * 60 * 15) : (1000 * 60 * 30);
    if (hit && (Date.now() - hit.at) < maxAge) return hit.tracks;

    let tracks = [];
    if (ab.ytVideoId) {
      const info = await resolveYouTubeAudioStream(ab.ytVideoId);
      if (info && info.url) {
        tracks = [{
          idx: 0,
          title: ab.title || 'استماع مباشر',
          ytVideoId: ab.ytVideoId,
          url: info.url,
          durationSec: info.durationSec || 0,
          durationLabel: formatDurationLabel(info.durationSec || 0),
          format: info.format || 'm4a',
          sizeBytes: info.sizeBytes || 0,
        }];
      }
    }
    if (!tracks.length && ab.audioType === 'rss' && ab.feedUrl) {
      const parsedFeed = await fetchParsedAudioRssFeed(ab.feedUrl);
      if (parsedFeed) {
        if (parsedFeed.feedCover && !ab.cover) ab.cover = parsedFeed.feedCover;
        tracks = parsedFeed.tracks.slice();
        // Keep numbered series sorted in ascending sequential order (1 -> 2 -> ... -> N)
        const numbered = tracks.filter(t => t.parsed && t.parsed.partNum != null);
        if (numbered.length >= Math.max(2, Math.floor(tracks.length * 0.4))) {
          tracks.sort(compareTracksSequential);
          tracks.forEach((tr, i) => { tr.idx = i; });
        }
      }
    }
    if (!tracks.length && ab.iaId) {
      const r = await withTimeout(KTB.http('https://archive.org/metadata/' + encodeURIComponent(ab.iaId) + '/files', { timeoutMs: 5000, priority: 'high' }), 5500, null);
      if (r && r.code === 200 && r.body) {
        try {
          const rawFiles = JSON.parse(r.body).result || [];
          const mp3s = rawFiles.filter(f => f && /\.(mp3|m4b|m4a)$/i.test(f.name || '') && !/_64kb\.mp3$/i.test(f.name || ''));
          const chosen = mp3s.length ? mp3s : rawFiles.filter(f => f && /\.(mp3|m4b|m4a|ogg|opus|aac|wav|flac)$/i.test(f.name || ''));
          const singleMp3 = chosen.filter(f => /\.mp3$/i.test(f.name || '') && !/_vbr\.mp3$/i.test(f.name || ''));
          const finalFiles = (singleMp3.length >= 2 ? singleMp3 : chosen)
            .sort((a, b) => String(a.track || a.name || '').localeCompare(String(b.track || b.name || ''), 'en', { numeric: true }));
          tracks = finalFiles.map((f, idx) => {
            const dSec = parseDurationToSec(f.length);
            const cleanName = stripTags(f.title || String(f.name || '').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' '));
            const extM = String(f.name || '').match(/\.(mp3|m4b|m4a|ogg|opus|aac|wav|flac)$/i);
            return {
              idx,
              title: cleanName || ('الفصل ' + (idx + 1)),
              url: 'https://archive.org/download/' + encodeURIComponent(ab.iaId) + '/' + encodeURIComponent(f.name),
              durationSec: dSec,
              durationLabel: formatDurationLabel(dSec),
              format: extM ? extM[1].toLowerCase() : 'mp3',
              sizeBytes: Number(f.size || 0),
            };
          });
        } catch (_) { }
      }
    }
    if (!tracks.length && ab.librivoxId) {
      const r = await withTimeout(KTB.http('https://librivox.org/api/feed/audiobooks/id/' + encodeURIComponent(ab.librivoxId) + '?format=json&extended=1', { timeoutMs: 5000 }), 5500, null);
      if (r && r.code === 200 && r.body) {
        try {
          const bk = (JSON.parse(r.body).books || [])[0];
          if (bk && Array.isArray(bk.sections)) {
            tracks = bk.sections.map((sec, idx) => {
              const dSec = parseDurationToSec(sec.playtime);
              return {
                idx,
                title: stripTags(sec.title || ('Chapter ' + (idx + 1))),
                url: String(sec.listen_url || ''),
                durationSec: dSec,
                durationLabel: formatDurationLabel(dSec),
                format: 'mp3',
                sizeBytes: 0,
              };
            }).filter(t => t.url);
          }
        } catch (_) { }
      }
    }
    if (!tracks.length && ab.feedUrl && ab.audioType !== 'rss') {
      const parsedFeed = await fetchParsedAudioRssFeed(ab.feedUrl);
      if (parsedFeed && parsedFeed.tracks.length) {
        tracks = parsedFeed.tracks.slice();
      }
    }
    if (!tracks.length && !ab._fromSmartFallback && (ab.audioType === 'smart_audio' || ab.iaId)) {
      const cleanQ = cleanSearchTitle(ab.baseTitle || ab.title || '', ab.author || '') || String(ab.title || '').trim();
      if (cleanQ && cleanQ.length >= 2) {
        const cands = await searchAudiobooks(cleanQ, { freeOnly: true, lang: ab.lang || '' }).catch(() => []);
        const playable = (Array.isArray(cands) ? cands : []).filter(c =>
          c && c.id !== ab.id && c.licenseType !== 'licensed_store'
          && ((Array.isArray(c.preloadedTracks) && c.preloadedTracks.length) || c.ytVideoId || (c.iaId && c.iaId !== ab.iaId) || c.feedUrl || c.librivoxId)
        );
        for (const cand of playable.slice(0, 3)) {
          const res = await resolveAudiobookTracks(Object.assign({}, cand, { _fromSmartFallback: true })).catch(() => []);
          if (Array.isArray(res) && res.length) {
            if (cand.cover && !ab.cover) ab.cover = cand.cover;
            tracks = res;
            break;
          }
        }
      }
    }

    if (tracks.length) {
      audioTracksCache.set(ck, { at: Date.now(), tracks });
    }
    return tracks;
  }

  async function findFreeOpenAudiobookAlternatives(title, author, opts) {
    const o = opts || {};
    const raw = stripTags(title || '').replace(/\((?:unabridged|abridged|audiobook)\)|\[(?:unabridged|abridged|audiobook)\]/gi, ' ').replace(/\s+/g, ' ').trim();
    const parts = raw.split(/[—–|]/).map(s => s.trim()).filter(Boolean);
    const engPart = parts.find(p => !isArabicText(p) && /[a-z]{3,}/i.test(p)) || '';
    const qClean = cleanSearchTitle(parts[0] || raw, author) || cleanSearchTitle(raw, author) || raw;
    if (!qClean || qClean.length < 2) return [];

    const hits = await searchAudiobooks(qClean, {
      freeOnly: true,
      lang: o.lang,
      altTitle: engPart,
      signal: o.signal,
    }).catch(() => []);

    return (Array.isArray(hits) ? hits : [])
      .filter(it => it && it.licenseType !== 'licensed_store' && (
        audioTitleMatchesQuery(it.baseTitle || it.title, qClean) ||
        (engPart && audioTitleMatchesQuery(it.baseTitle || it.title, engPart))
      ))
      .slice(0, 5);
  }

  // ------------------------------------------------------------------ Live Goodreads Genres (All-Time Popular + Trending Now + New Releases)
  const grGenreCache = new Map();
  const GR_GENRE_TTL = 7 * 24 * 60 * 60 * 1000;

  function parseGoodreadsShelfHtml(html, catId, isTrendingNow) {
    const out = [];
    if (!html) return out;
    try {
      const doc = parseDoc(html);
      const items = doc.querySelectorAll('div.elementList');
      items.forEach((el) => {
        const titleA = el.querySelector('a.bookTitle');
        if (!titleA) return;
        const href = titleA.getAttribute('href') || '';
        const idMatch = href.match(/\/book\/show\/(\d+)/);
        const bookId = idMatch ? idMatch[1] : '';
        const rawT = stripTags(titleA.textContent || '')
          .replace(/\s*\((?:Hardcover|Paperback|Kindle Edition|Mass Market Paperback|Audiobook|Board Book|Audio CD|ebook)\)\s*$/i, '')
          .trim();
        const parsedTS = parseGoodreadsTitleSeries(rawT);
        const title = parsedTS.bareTitle || rawT;
        if (!title || title.length < 2) return;

        const authA = el.querySelector('a.authorName');
        const author = stripTags(authA ? authA.textContent : '');
        const isGrAuthor = /Goodreads Author/i.test(el.textContent || '');
        const img = el.querySelector('img');
        const rawSrc = img ? (img.getAttribute('src') || img.getAttribute('data-src') || '') : '';
        const cover = rawSrc && !/nophoto/i.test(rawSrc) ? normalizeCoverUrl(rawSrc) : '';

        const metaEl = el.querySelector('span.greyText.smallText');
        const metaTxt = metaEl ? metaEl.textContent : '';
        const avgM = metaTxt.match(/avg rating\s+([0-9.]+)/i);
        const cntM = metaTxt.match(/([\d,]+)\s+ratings?/i);
        const yrM = metaTxt.match(/published\s+(\d{4})/i);

        const avgRating = avgM ? Math.round(Number(avgM[1]) * 100) / 100 : 0;
        const ratingsCount = cntM ? parseInt(cntM[1].replace(/,/g, ''), 10) : 0;
        const year = yrM ? yrM[1] : '';

        const b = normBook({
          id: bookId ? ('gr_bk_' + bookId) : '',
          title,
          author,
          cover,
          source: 'Goodreads',
          sourceId: 'goodreads',
          lang: isArabicText(title) ? 'ar' : 'en',
          year,
          grRating: avgRating,
          grRatingsCount: ratingsCount,
          series: parsedTS.series,
          isGoodreadsAuthor: isGrAuthor,
          isTrendingNow: !!isTrendingNow,
          fame: Math.min(99, 78 + (ratingsCount >= 50000 ? 18 : (ratingsCount >= 5000 ? 12 : 6))),
          format: 'pdf / epub',
          cat: catId || '',
          url: bookId ? ('https://www.goodreads.com/book/show/' + bookId) : '',
          needsResolve: true,
          resolverType: '',
          summary: (parsedTS.series ? (parsedTS.series + ' — ') : '')
            + (avgRating > 0 ? ('تقييم Goodreads: ' + avgRating.toFixed(2) + ' من ' + ratingsCount.toLocaleString('en-US') + ' قارئ.') : ''),
        });
        if (bookId) b.grBookId = bookId;
        if (isGenuineBookItem(b)) out.push(b);
      });
    } catch (_) { }
    return out;
  }

  function parseGoodreadsMostReadHtml(html, catId, isTrendingNow) {
    const out = [];
    if (!html) return out;
    try {
      const doc = parseDoc(html);
      const seen = new Set();
      doc.querySelectorAll('div.coverWrapper a[href*="/book/show/"]').forEach((a) => {
        const href = a.getAttribute('href') || '';
        const idMatch = href.match(/\/book\/show\/(\d+)/);
        const bookId = idMatch ? idMatch[1] : '';
        if (!bookId || seen.has(bookId)) return;
        seen.add(bookId);
        const img = a.querySelector('img');
        const rawAlt = img ? (img.getAttribute('alt') || img.getAttribute('title') || '') : '';
        const parsedTS = parseGoodreadsTitleSeries(rawAlt);
        const title = parsedTS.bareTitle || rawAlt;
        if (!title || title.length < 2) return;
        const rawSrc = img ? (img.getAttribute('src') || '') : '';
        const cover = rawSrc && !/nophoto/i.test(rawSrc) ? normalizeCoverUrl(rawSrc) : '';
        const b = normBook({
          id: 'gr_bk_' + bookId,
          title,
          author: '',
          cover,
          source: 'Goodreads',
          sourceId: 'goodreads',
          lang: isArabicText(title) ? 'ar' : 'en',
          series: parsedTS.series,
          isTrendingNow: !!isTrendingNow,
          fame: 94,
          format: 'pdf / epub',
          cat: catId || '',
          url: 'https://www.goodreads.com/book/show/' + bookId,
          needsResolve: true,
        });
        b.grBookId = bookId;
        if (isGenuineBookItem(b)) out.push(b);
      });
    } catch (_) { }
    return out;
  }

  async function fetchGoodreadsGenreBooks(opts) {
    const o = opts || {};
    const grSlug = String(o.grSlug || 'fiction').trim();
    const grShelfAr = String(o.grShelfAr || '').trim();
    const mode = o.mode || 'all_time';
    const catId = o.catId || '';
    const prefLang = o.prefLang || 'both';
    const cKey = [grSlug, grShelfAr, mode, prefLang].join('|');
    const hit = grGenreCache.get(cKey);
    if (hit && (Date.now() - hit.at) < GR_GENRE_TTL) return hit.items;

    const tasks = [];
    const fetchShelf = (slug, trendingFlag) => {
      if (!slug) return Promise.resolve([]);
      const u = 'https://www.goodreads.com/shelf/show/' + encodeURIComponent(slug);
      return withTimeout(KTB.http(u, { timeoutMs: 4800 }), 5200, null)
        .then(r => (r && r.code === 200 && r.body) ? parseGoodreadsShelfHtml(r.body, catId, trendingFlag) : []);
    };
    const fetchGenrePage = (kind, trendingFlag) => {
      const u = 'https://www.goodreads.com/genres/' + kind + '/' + encodeURIComponent(grSlug);
      return withTimeout(KTB.http(u, { timeoutMs: 4800 }), 5200, null)
        .then(r => (r && r.code === 200 && r.body) ? parseGoodreadsMostReadHtml(r.body, catId, trendingFlag) : []);
    };

    if (mode === 'trending') {
      if (prefLang !== 'en' && grShelfAr) tasks.push(fetchShelf(grShelfAr, true));
      if (prefLang !== 'ar') {
        tasks.push(fetchGenrePage('most_read', true));
        tasks.push(fetchShelf('2025-releases', true));
      } else {
        tasks.push(fetchShelf('arabic-novels', true));
      }
    } else if (mode === 'updated') {
      if (prefLang !== 'en' && grShelfAr) tasks.push(fetchShelf(grShelfAr, true));
      if (prefLang !== 'ar') tasks.push(fetchGenrePage('new_releases', true));
      if (prefLang !== 'ar') tasks.push(fetchShelf('2026-releases', true));
    } else {
      if (prefLang !== 'en' && grShelfAr) tasks.push(fetchShelf(grShelfAr, false));
      if (prefLang !== 'ar') tasks.push(fetchShelf(grSlug, false));
      if (prefLang !== 'en' && !grShelfAr) tasks.push(fetchShelf('arabic', false));
    }

    const chunks = await Promise.all(tasks);
    const seen = new Set();
    const merged = [];
    for (const list of chunks) {
      for (const b of (list || [])) {
        const k = normalizeText(b.title);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        if (b.grBookId) storeGoodreadsQuickMeta(b, {
          bookId: b.grBookId,
          avgRating: b.grRating,
          ratingsCount: b.grRatingsCount,
          series: b.series,
          isGoodreadsAuthor: b.isGoodreadsAuthor,
          authorName: b.author,
          coverUrl: b.cover,
          bookUrl: b.url,
        });
        merged.push(b);
      }
    }
    if (merged.length) grGenreCache.set(cKey, { at: Date.now(), items: merged.slice(0, 60) });
    return merged.slice(0, 60);
  }

  const NOOR_CAT_DEFAULTS = {
    popular: { id: 'popular', name: 'الأكثر تحميلاً', slug: 'أفضل-الكتب-pdf', catId: 'all', arQuery: 'الأدب وعلم النفس والتاريخ', enSubject: 'bestsellers', enQuery: 'bestsellers' },
    latest: { id: 'latest', name: 'أحدث الإضافات', slug: 'أحدث-الكتب-pdf', catId: 'all', arQuery: 'رواية فكر حديث', enSubject: 'fiction', enQuery: 'modern literature' },
    novels: { id: 'novels', name: 'الروايات والقصص', slug: 'كتب-الروايات-pdf', catId: 'arabic_novels', arQuery: 'روايات عربية', enSubject: 'arabic_fiction', enQuery: 'arabic novels' },
    world_novels: { id: 'world_novels', name: 'روايات عالمية مترجمة', slug: 'كتب-روايات-عالمية-مترجمة-pdf', catId: 'world_novels', arQuery: 'روايات عالمية مترجمة', enSubject: 'world_literature', enQuery: 'classic world literature novels' },
    self_dev: { id: 'self_dev', name: 'التنمية البشرية', slug: 'كتب-التنمية-البشرية-وتطوير-الذات-pdf', catId: 'self_development', arQuery: 'تطوير الذات والتنمية البشرية', enSubject: 'self-help', enQuery: 'self improvement habits' },
  };
  const noorBrowseCache = new Map();
  const NOOR_BROWSE_CACHE_TTL = 15 * 60 * 1000;

  function resolveNoorCatMeta(sectionOrCatId) {
    const key = String(sectionOrCatId || 'popular').trim();
    const catsObj = (typeof window !== 'undefined' && window.KOTOB_CATALOG) ? window.KOTOB_CATALOG : null;
    const noorList = (catsObj && Array.isArray(catsObj.NOOR_CATEGORIES)) ? catsObj.NOOR_CATEGORIES : [];
    const hit = noorList.find(n => n && (n.id === key || n.slug === key || n.catId === key));
    if (hit) return hit;
    const mainList = (catsObj && Array.isArray(catsObj.CATEGORIES)) ? catsObj.CATEGORIES : [];
    const mainCat = mainList.find(c => c && c.id === key);
    if (mainCat) {
      return {
        id: mainCat.id,
        name: mainCat.name,
        slug: mainCat.noorSlug || 'أفضل-الكتب-pdf',
        catId: mainCat.id,
        arQuery: mainCat.arQuery || mainCat.query || mainCat.name,
        enSubject: mainCat.enSubject || 'fiction',
        enQuery: mainCat.enQuery || mainCat.query || '',
      };
    }
    return NOOR_CAT_DEFAULTS[key] || NOOR_CAT_DEFAULTS.popular;
  }

  function extractNoorCardsFromHtml(html, baseUrl, catId, langHint) {
    if (!html || html.length < 600 || /cf-turnstile|just a moment|checking your browser/i.test(html)) return [];
    const doc = parseDoc(html);
    const items = [];
    const seen = new Set();
    doc.querySelectorAll('.book-restult, .book-rest, .product-item, .the_book, .book_box, article').forEach((card) => {
      const anchors = Array.from(card.querySelectorAll('a[href]'));
      for (const a of anchors) {
        const href = absUrl(baseUrl, a.getAttribute('href') || '');
        let du = href;
        try { du = decodeURIComponent(href); } catch (_) { }
        if (!du || seen.has(href) || /book_download|\/(book\/review|كتب-|tag|author|pubup|subscriptions|user\/)/i.test(du)) continue;
        if (!/\/(?:كتاب-|book\/|(?:en\/)?ebook-)/i.test(du)) continue;
        const tEl = card.querySelector('h3,h2,.book-title,.title');
        const img = card.querySelector('img');
        const rawT = stripTags((tEl && tEl.textContent) || a.textContent || a.getAttribute('title') || (img ? img.getAttribute('alt') : '') || '');
        if (!rawT || rawT.length < 2 || /غير متاح|رابط الكتاب بالمكتبة|تحميل المباشر/i.test(rawT)) continue;
        seen.add(href);
        const authEl = card.querySelector('a[href*="/كتب-"], a[href*="/%D9%83%D8%AA%D8%A8-"], .author');
        const cov = img ? absUrl('https://www.noor-book.com/', img.getAttribute('data-src') || img.getAttribute('data-original') || img.getAttribute('src') || '') : '';
        items.push(normBook({
          title: rawT,
          author: authEl ? stripTags(authEl.textContent) : '',
          cover: cov,
          url: href,
          source: 'مكتبة نور',
          sourceId: 'noorbook',
          cat: catId || 'all',
          lang: langHint || (isArabicText(rawT) ? 'ar' : 'en'),
          format: 'pdf',
          needsResolve: true,
          resolverType: 'web_noorbook',
        }));
        break;
      }
    });
    return items;
  }

  async function fetchPaginatedOpenIndex(catMeta, page, opts) {
    const o = opts || {};
    const p = Math.max(1, parseInt(page, 10) || 1);
    const offset = (p - 1) * 16;
    const isEnOnly = catMeta && catMeta.lang === 'en';
    const arQ = cleanSearchTitle((o.query || (catMeta && catMeta.arQuery) || (catMeta && catMeta.name) || '').trim());
    const enQ = cleanSearchTitle(((o.query && !isArabicText(o.query) ? o.query : '') || (catMeta && catMeta.enQuery) || '').trim());
    const enSubj = (catMeta && catMeta.enSubject) || 'fiction';

    const jobs = [];
    if (!isEnOnly && arQ) {
      jobs.push(withTimeout(searchArchive(arQ, { arabicOnly: true, rows: 16, page: p, priority: 'high' }), 4200, []).catch(() => []));
      if (p === 1 && !o.query) {
        jobs.push(withTimeout(searchHindawiHttp(arQ), 3000, []).catch(() => []));
        jobs.push(withTimeout(searchFoulabook(arQ), 3000, []).catch(() => []));
      }
    }
    if (isEnOnly && enQ) {
      jobs.push(withTimeout(searchArchive(enQ, { arabicOnly: false, rows: 16, page: p, priority: 'high' }), 4200, []).catch(() => []));
    }
    if (enSubj && (isEnOnly || p >= 1)) {
      jobs.push(withTimeout(subjectOpenLibrary(enSubj, offset), 3600, []).catch(() => []));
    }
    const gbQuery = isEnOnly ? (enQ || enSubj) : (arQ || enQ);
    if (gbQuery) {
      const gbU = 'https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(gbQuery)
        + '&startIndex=' + offset
        + '&maxResults=16'
        + '&langRestrict=' + (isEnOnly ? 'en' : 'ar');
      jobs.push(withTimeout(KTB.http(gbU, { timeoutMs: 3200, priority: 'high' }), 3400, { code: 0, body: '' }).then((r) => {
        if (!r || r.code !== 200 || !r.body) return [];
        try {
          const items = JSON.parse(r.body).items || [];
          return items.map((it) => {
            const vi = it.volumeInfo || {};
            const img = vi.imageLinks || {};
            let cov = String(img.thumbnail || img.smallThumbnail || '').replace(/^http:\/\//i, 'https://');
            if (cov && cov.includes('zoom=')) cov = cov.replace(/zoom=\d/i, 'zoom=2');
            return normBook({
              id: 'gb_' + String(it.id || Math.random().toString(36).slice(2, 9)),
              title: vi.title || '',
              author: Array.isArray(vi.authors) ? vi.authors.slice(0, 2).join('، ') : '',
              cover: cov,
              source: 'مؤشر الكتب العالمي',
              sourceId: 'google_books',
              lang: vi.language || (isEnOnly ? 'en' : 'ar'),
              pages: vi.pageCount ? String(vi.pageCount) : '',
              year: vi.publishedDate ? String(vi.publishedDate).slice(0, 4) : '',
              summary: vi.description || '',
              format: 'pdf',
              url: vi.infoLink || '',
              needsResolve: true,
            });
          }).filter(isGenuineBookItem);
        } catch (_) { return []; }
      }).catch(() => []));
    }
    const nested = await Promise.all(jobs);
    return nested.flat().filter(b => b && !isAdultOrNsfwContent(b) && isGenuineBookItem(b));
  }

  async function browseNoorCategoryLive(sectionOrCatId, page, opts) {
    const o = opts || {};
    const p = Math.max(1, parseInt(page, 10) || 1);
    const qStr = cleanSearchTitle(String(o.query || '').trim());
    if (isAdultQuery(qStr)) return { items: [], page: p, noorCount: 0, hasMore: false, meta: NOOR_CAT_DEFAULTS.popular };

    const meta = resolveNoorCatMeta(sectionOrCatId);
    const ck = (meta.slug || meta.id) + '|' + p + '|' + normalizeText(qStr);
    if (!o.force) {
      const hit = noorBrowseCache.get(ck);
      if (hit && (Date.now() - hit.at) < NOOR_BROWSE_CACHE_TTL) {
        return Object.assign({}, hit.val, { items: hit.val.items.slice() });
      }
    }

    const noorUrl = qStr
      ? (WEB_ENGINES.noorbook.searchUrl(qStr) + (p > 1 ? ('&page=' + p) : ''))
      : ('https://www.noor-book.com/' + encodeURI(meta.slug || 'أفضل-الكتب-pdf') + (p > 1 ? ('?page=' + p) : ''));

    const noorPromise = (async () => {
      const r = await withTimeout(KTB.http(noorUrl, { timeoutMs: 2600, priority: 'high' }), 2800, { code: 0, body: '' });
      const httpCards = (r && r.code === 200 && r.body)
        ? extractNoorCardsFromHtml(r.body, noorUrl, meta.catId, meta.lang)
        : [];
      if (httpCards.length >= 4) return httpCards;

      if (KTB.isAndroid() && o.allowWebView !== false && WEB_ENGINES.noorbook) {
        const wvRes = await withTimeout(KTB.solveWeb(noorUrl, 'eval', WEB_ENGINES.noorbook.extractJs), 8000, null).catch(() => null);
        if (wvRes && wvRes.ok && wvRes.result) {
          try {
            const arr = JSON.parse(wvRes.result || '[]');
            if (Array.isArray(arr) && arr.length) {
              return arr.map((x) => normBook({
                title: x.title,
                author: x.author,
                cover: x.cover,
                url: x.url,
                source: 'مكتبة نور',
                sourceId: 'noorbook',
                cat: meta.catId || 'all',
                lang: meta.lang || (isArabicText(x.title) ? 'ar' : 'en'),
                format: 'pdf',
                needsResolve: true,
                resolverType: 'web_noorbook',
              })).filter(b => b && !isAdultOrNsfwContent(b) && isGenuineBookItem(b));
            }
          } catch (_) { }
        }
      }
      return httpCards;
    })().catch(() => []);

    const openPromise = withTimeout(fetchPaginatedOpenIndex(meta, p, { query: qStr }), 4300, []).catch(() => []);
    const [noorCards, openCards] = await Promise.all([noorPromise, openPromise]);

    const merged = [];
    const seen = new Set();
    [...(noorCards || []), ...(openCards || [])].forEach((b) => {
      if (!b || !b.title || isAdultOrNsfwContent(b)) return;
      const tk = normalizeText(b.title);
      if (!tk || seen.has(tk)) return;
      seen.add(tk);
      merged.push(Object.assign({}, b, { cat: meta.catId && meta.catId !== 'all' ? meta.catId : (b.cat || 'misc_books') }));
    });

    const result = {
      items: merged,
      page: p,
      noorCount: (noorCards || []).length,
      hasMore: merged.length >= 6,
      meta,
    };
    if (merged.length) {
      if (noorBrowseCache.size >= 40) {
        const firstKey = noorBrowseCache.keys().next().value;
        if (firstKey !== undefined) noorBrowseCache.delete(firstKey);
      }
      noorBrowseCache.set(ck, { at: Date.now(), val: Object.assign({}, result, { items: merged.slice() }) });
    }
    return result;
  }

  async function browseOrSearchOpenSource(libId, q, opts) {
    const clean = String(q || '').trim();
    const o = opts || {};
    const browseTop = !clean;
    if (libId === 'noorbook') {
      const res = await browseNoorCategoryLive(o.noorSection || 'popular', o.page || 1, { query: clean, allowWebView: true });
      return Array.isArray(res && res.items) ? res.items : [];
    }
    if (libId === 'hindawi') return searchHindawiHttp(clean, { browseTop });
    if (libId === 'wikisource_ar') return searchWikisource(clean, { lang: o.lang === 'en' ? 'en' : 'ar', browseTop });
    if (libId === 'ar_pd') return searchArabicPublicDomain(clean, { browseTop });
    if (libId === 'gutendex') return searchGutendex(clean, { lang: o.lang, browseTop });
    if (libId === 'standard') return searchStandardEbooks(clean, { browseTop });
    if (libId === 'feedbooks') return searchFeedbooksPd(clean, { browseTop });
    if (libId === 'openlibrary') {
      if (!clean) return searchOpenLibrary('', { browseTop: true });
      const [ol, ia] = await Promise.all([
        searchOpenLibrary(clean).catch(() => []),
        searchArchive(clean, { rows: 10 }).catch(() => []),
      ]);
      return [...(ol || []), ...(ia || [])];
    }
    if (libId === 'doab') {
      const [dList, oList] = await Promise.all([
        searchDoab(clean, { browseTop }).catch(() => []),
        searchOapen(clean, { browseTop }).catch(() => []),
      ]);
      return [...(dList || []), ...(oList || [])];
    }
    if (libId === 'openstax') {
      if (!clean) return searchOpenStax('', { browseTop: true });
      const [stx, otl] = await Promise.all([
        searchOpenStax(clean).catch(() => []),
        searchOpenTextbooks(clean).catch(() => []),
      ]);
      return [...(stx || []), ...(otl || [])];
    }
    if (libId === 'arxiv') {
      if (!clean) return cachedOpenFetch('arxiv_top', () => searchArxiv('artificial intelligence OR physics OR mathematics'));
      const [arx, oax] = await Promise.all([
        searchArxiv(clean).catch(() => []),
        searchOpenAlexBooks(clean).catch(() => []),
      ]);
      return [...(arx || []), ...(oax || [])];
    }
    if (libId === 'wikibooks') return searchWikibooks(clean, { lang: o.lang, browseTop });
    return [];
  }

  const FIRST_PUB_STORAGE_KEY = 'wq_first_pub_v1';
  let firstPubMemCache = null;
  function loadFirstPubCache() {
    if (firstPubMemCache) return firstPubMemCache;
    try {
      firstPubMemCache = JSON.parse(localStorage.getItem(FIRST_PUB_STORAGE_KEY) || '{}') || {};
    } catch (_) {
      firstPubMemCache = {};
    }
    return firstPubMemCache;
  }
  function saveFirstPubCache() {
    try {
      if (firstPubMemCache) localStorage.setItem(FIRST_PUB_STORAGE_KEY, JSON.stringify(firstPubMemCache));
    } catch (_) {}
  }

  const AR_PUB_MONTH_NAMES = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
  ];

  function formatArabicPubDate(rawDateStr, fallbackYear) {
    const s = String(rawDateStr || '').trim();
    const yMatch = s.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
    const y = yMatch ? parseInt(yMatch[1], 10) : (Number(fallbackYear) || 0);
    if (!y || y < 1000 || y > 2026) return { year: 0, dateStr: '', labelAr: '', shortAr: '' };
    const isoFull = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoFull) {
      const m = parseInt(isoFull[2], 10);
      const d = parseInt(isoFull[3], 10);
      const mName = (m >= 1 && m <= 12) ? AR_PUB_MONTH_NAMES[m - 1] : '';
      if (mName && d >= 1 && d <= 31) {
        return { year: y, dateStr: s, labelAr: d + ' ' + mName + ' ' + y + ' م', shortAr: y + ' م' };
      }
    }
    const isoMonth = s.match(/^(\d{4})-(\d{1,2})\b/);
    if (isoMonth) {
      const m = parseInt(isoMonth[2], 10);
      const mName = (m >= 1 && m <= 12) ? AR_PUB_MONTH_NAMES[m - 1] : '';
      if (mName) {
        return { year: y, dateStr: s, labelAr: mName + ' ' + y + ' م', shortAr: y + ' م' };
      }
    }
    return { year: y, dateStr: String(y), labelAr: 'عام ' + y + ' م', shortAr: y + ' م' };
  }

  async function resolveFirstEditionDate(book, opts) {
    if (!book || !book.title) return null;
    const cleanQ = cleanSearchTitle(book.title, book.author) || cleanDisplayBookTitle(book.title, book.author);
    if (!cleanQ || cleanQ.length < 2) return null;
    const engRaw = String(book.title || '').includes('—')
      ? String(book.title).split('—').slice(1).join(' ').replace(/\(.*?\)/g, '').trim()
      : '';
    const cleanAuth = cleanAuthorName(book.author || '');
    const cacheKey = normalizeText(cleanQ) + '|' + normalizeText(cleanAuth);
    const cache = loadFirstPubCache();
    if (cache[cacheKey] && cache[cacheKey].year) {
      const hit = cache[cacheKey];
      book.firstPublishYear = hit.year;
      book.firstPublishDate = hit.labelAr;
      if (!book.year) book.year = String(hit.year);
      return hit;
    }

    const qText = (engRaw && !isArabicText(engRaw) ? engRaw : cleanQ);
    const olUrl = 'https://openlibrary.org/search.json?title=' + encodeURIComponent(qText)
      + (cleanAuth ? ('&author=' + encodeURIComponent(cleanAuth)) : '')
      + '&fields=title,author_name,first_publish_year&limit=8';
    const gbQuery = (engRaw && !isArabicText(engRaw) ? engRaw : cleanQ) + (cleanAuth ? (' ' + cleanAuth) : '');
    const gbUrl = 'https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(gbQuery) + '&maxResults=8';
    const reqOpts = { tag: 'meta', priority: (opts && opts.priority) || 'high', timeoutMs: 4200 };

    const [olRes, gbRes] = await Promise.all([
      withTimeout(KTB.http(olUrl, reqOpts), 4500, null).catch(() => null),
      withTimeout(KTB.http(gbUrl, reqOpts), 4500, null).catch(() => null),
    ]);

    let bestYear = 0;
    let bestDateStr = '';
    const normAuthNeedle = normalizeText(cleanAuth);

    const considerCandidate = (candTitle, candAuthorsStr, yrNum, fullDateStr) => {
      const y = Number(yrNum) || 0;
      if (y < 1000 || y > 2026) return;
      const tOk = titleMatchesCandidate(cleanQ, candTitle)
        || (engRaw && titleMatchesCandidate(engRaw, candTitle))
        || titleMatchesCandidate(book.title, candTitle);
      const aNorm = normalizeText(candAuthorsStr || '');
      const aOk = !normAuthNeedle || (aNorm && normAuthNeedle.split(' ').some(w => w.length >= 3 && aNorm.includes(w)));
      if (!tOk && !(aOk && candTitle)) return;
      if (!tOk) return;
      if (!bestYear || y < bestYear) {
        bestYear = y;
        bestDateStr = fullDateStr || String(y);
      } else if (y === bestYear && fullDateStr && fullDateStr.length > bestDateStr.length) {
        bestDateStr = fullDateStr;
      }
    };

    if (olRes && olRes.code === 200 && olRes.body) {
      try {
        const docs = JSON.parse(olRes.body).docs || [];
        for (const d of docs) {
          if (!d) continue;
          const aStr = Array.isArray(d.author_name) ? d.author_name.join(' ') : '';
          considerCandidate(d.title || '', aStr, d.first_publish_year, String(d.first_publish_year || ''));
        }
      } catch (_) {}
    }

    if (gbRes && gbRes.code === 200 && gbRes.body) {
      try {
        const items = JSON.parse(gbRes.body).items || [];
        for (const it of items) {
          const vi = it && it.volumeInfo;
          if (!vi || !vi.publishedDate) continue;
          const ym = String(vi.publishedDate).match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
          if (!ym) continue;
          const aStr = Array.isArray(vi.authors) ? vi.authors.join(' ') : '';
          considerCandidate(vi.title || '', aStr, parseInt(ym[1], 10), String(vi.publishedDate));
        }
      } catch (_) {}
    }

    if (!bestYear) return null;
    const formatted = formatArabicPubDate(bestDateStr, bestYear);
    if (!formatted.year) return null;
    cache[cacheKey] = formatted;
    saveFirstPubCache();
    book.firstPublishYear = formatted.year;
    book.firstPublishDate = formatted.labelAr;
    if (!book.year) book.year = String(formatted.year);
    return formatted;
  }

  return {
    MIRRORS,
    WEB_ENGINES,
    refreshMirrors,
    normBook,
    cleanDisplayBookTitle,
    isGenuineBookItem,
    cleanAuthorName,
    cleanSearchTitle,
    extractArabicSearchQuery,
    withTimeout,
    titleMatchesCandidate,
    isStrictSameBook,
    scoreSearchRelevance,
    sanitizeTelegramHandle,
    searchFoulabook,
    browseFoulabook,
    searchAlarabimag,
    searchAlukah,
    resolveAlukah,
    searchMaktabaAmma,
    resolveMaktabaAmma,
    search8gharb,
    searchScribd,
    searchHindawiHttp,
    searchWikisource,
    searchArchive,
    resolveArchive,
    searchWaqfeya,
    searchLibgen,
    searchLibgenComics,
    isComicQuery,
    isGenericComicQuery,
    resolveComicSearchTerms,
    searchYskComics,
    resolveYskComic,
    searchGetComics,
    resolveGetComics,
    searchComicsGate,
    resolveComicsGate,
    searchArabComics,
    resolveArabComics,
    searchComicverse,
    resolveComicverse,
    searchAzComics,
    resolveAzComics,
    searchWebtoon,
    resolveWebtoon,
    extractWebtoonEpisodeImages,
    searchGlobalComix,
    resolveGlobalComix,
    searchTapas,
    resolveTapas,
    extractTapasEpisodeImages,
    searchMangaDex,
    resolveMangaDex,
    extractMangaDexChapterImages,
    searchAzoraMoon,
    resolveAzoraMoon,
    extractAzoraChapterImages,
    searchOlympusStaff,
    resolveOlympusStaff,
    extractOlympusChapterImages,
    searchMangapill,
    resolveMangapill,
    extractMangapillChapterImages,
    searchArchiveComicsAr,
    searchArchiveComicsEn,
    searchComicsTelegram,
    searchAllComics,
    searchComicPlatform,
    extractComicEpisodeImages,
    proxyWebImageIfNeeded,
    isAdultOrNsfwContent,
    isAdultQuery,
    searchOpenLibrary,
    subjectOpenLibrary,
    searchGutenberg,
    searchGutendex,
    searchStandardEbooks,
    searchFeedbooksPd,
    searchArabicPublicDomain,
    browseOrSearchOpenSource,
    resolveGoodreadsQuickMeta,
    getStoredGoodreadsQuickMeta,
    fetchGoodreadsGenreBooks,
    searchDoab,
    searchOapen,
    searchArxiv,
    searchOpenTextbooks,
    resolveOpenTextbooks,
    searchZenodo,
    searchOpenAlexBooks,
    searchEuropePmcBooks,
    searchOpenStax,
    searchWikibooks,
    searchEricBooks,
    searchHalOpenBooks,
    searchDoajArticles,
    searchPdfRoom,
    resolvePdfRoom,
    extractDoiFromText,
    searchSciHub,
    resolveSciHub,
    searchEbookHunter,
    resolveEbookHunter,
    isAdultMagazineTitle,
    searchMagazinesFast,
    resolveMagazinePost,
    fetchSearchSuggestions,
    getAppleCharts,
    getSearchableTelegramChannels,
    probeTelegramChannel,
    searchTelegramChannels,
    searchTelegramMtproto,
    getMtprotoConfig,
    setMtprotoConfig,
    testMtprotoRelay,
    fetchViaTelegramBot,
    resolveTelegramPost,
    resolveMediaFireDirect,
    searchWebEngine,
    webSearchAndDownload,
    findDirectMirrorsForBook: (title, author, lang) => findDirectMirrorsForTelegramDoc(title || cleanSearchTitle(title, author), '', lang, author),
    resolveBookDownloads,
    peekCachedBookDetails,
    aggregateBookLinks,
    ensureArabicSummary,
    normalizeCoverUrl,
    isLowPriorityScanCover,
    resolveBookCover,
    resolveFirstEditionDate,
    resolveBookPageCount,
    extractScribdDocId,
    fetchAuthorBio,
    searchAuthorBooks,
    scoreSimilar,
    fetchSimilarOnline,
    translateTextQuick,
    fetchRealOnlineReviews,
    tryFastNoorSearchHttp,
    browseNoorCategoryLive,
    searchAudiobooks,
    findFreeOpenAudiobookAlternatives,
    audioTitleMatchesQuery,
    fetchLibriVoxLatest,
    fetchYouTubeSummaryHighlights,
    resolveYouTubeAudioStream,
    resolveSingleAudioTrackUrl,
    resolveAudiobookTracks,
    prewarmAudiobooksEngine,
    prefetchYouTubeAudioStreams,
    formatDurationLabel,
  };
})();
