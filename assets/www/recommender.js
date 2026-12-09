(function () {
  'use strict';

  const DAY_MS = 86400000;
  const COOLDOWN_DAYS = 30;
  const IMPRESSION_HIDE_THRESHOLD = 3;
  const MIN_IMPRESSION_GAP_MS = 4000;
  const DECAY_LAMBDA = 0.05; // EXP(-0.05 * age_days)
  const REL_STORE_KEY = 'wq_rec_rel_v1';
  const ACTIVE_USER_ID = 1;

  const SIGNAL_WEIGHTS = {
    complete: 10,      // Reading >= 80% of book in reader (complete_80)
    complete_80: 10,
    favrate: 8,        // Rating 4-5 stars or adding to Favorites (rate_high)
    rate_high: 8,
    download: 5,       // Direct download / saving to device (download)
    quote: 4,          // Highlights or bookmarks in reader (highlight)
    highlight: 4,
    browse30s: 2,      // Viewing book summary & detail >= 30s (view_details)
    view_details: 2,
    abandon_early: -3, // Closed before page 15 & untouched for >= 14 days (abandon)
    abandon: -3,
    rate_low: -3,      // 1-2 star negative rating
    dismiss: -3,       // Explicit "not interested" dismissal
  };

  // Canonical DB action_type aliases matching PostgreSQL / SQLite user_interactions schema
  const ACTION_TYPE_MAP = {
    complete: 'complete_80',
    complete_80: 'complete_80',
    favrate: 'rate_high',
    rate_high: 'rate_high',
    download: 'download',
    quote: 'highlight',
    highlight: 'highlight',
    browse30s: 'view_details',
    view_details: 'view_details',
    abandon_early: 'abandon',
    abandon: 'abandon',
    rate_low: 'rate_low',
    dismiss: 'dismiss',
  };

  const LEGACY_SIGNAL_MAP = {
    complete_80: 'complete',
    rate_high: 'favrate',
    download: 'download',
    highlight: 'quote',
    view_details: 'browse30s',
    abandon: 'abandon_early',
    rate_low: 'rate_low',
    dismiss: 'dismiss',
  };

  const TONE_LABELS = {
    light: 'خفيف وسريع',
    deep: 'عميق ودسم',
    academic: 'أكاديمي',
    narrative: 'سردي',
  };

  const VIEW_SEQ_KEY = 'wq_view_sequence_v2';
  const SEARCH_INTENT_KEY = 'wq_search_intent_v2';

  const AUTHOR_CLUSTERS = [
    ['احمد خالد توفيق', 'حسن الجندي', 'تامر ابراهيم', 'نبيل فاروق', 'عمرو المنوفي', 'اسامة المسلم', 'احمد يونس'],
    ['نجيب محفوظ', 'توفيق الحكيم', 'يوسف ادريس', 'احسان عبد القدوس', 'يوسف السباعي', 'غسان كنفاني', 'الطيب صالح', 'رضوى عاشور'],
    ['عمرو عبد الحميد', 'اسامة المسلم', 'حنان لاشين', 'خولة حمدي', 'احمد خالد مصطفى', 'دينا عماد'],
    ['محمد طه', 'يوسف الحسني', 'عماد رشاد عثمان', 'جيمس كلير', 'فيكتور فرانكل', 'تشارلز دويج'],
    ['جيمس كلير', 'تشارلز دويج', 'كال نيوبورت', 'ستيفن كوفي', 'دانيال كانيمان', 'مالكوم جلادويل'],
    ['روبرت غرين', 'نيكولو مكيافيلي', 'ماركوس اوريليوس', 'ريان هوليداي', 'تشارلز روبرتسن'],
    ['فيودور دوستويفسكي', 'ليو تولستوي', 'فرانز كافكا', 'البير كامو', 'انطون تشيخوف', 'نيكولاي غوغول'],
    ['اجاثا كريستي', 'ارثر كونان دويل', 'دان براون', 'اليكس ميكايليدس', 'غيليان فلين', 'احمد مراد'],
    ['ستيفن كينج', 'ادغار الان بو', 'جو هيل', 'هوارد لافكرافت', 'حسن الجندي'],
    ['جرجي زيدان', 'ايمن العتوم', 'رضوى عاشور', 'ابراهيم نصر الله', 'امين معلوف', 'علي الجارم'],
    ['اليكس شافاق', 'اليف شافاق', 'خالد حسيني', 'غابرييل غارسيا ماركيز', 'باولو كويلو', 'ايزابيل الليندي'],
    ['هاروكي موراكامي', 'كارلوس رويث ثافون', 'ميلان كونديرا', 'خوسيه ساراماغو'],
    ['ابن خلدون', 'علي الوردي', 'مالك بن نبي', 'طه حسين', 'جوستاين غاردر'],
    ['ابن قيم الجوزية', 'ابو حامد الغزالي', 'محمد الغزالي', 'ابن كثير', 'صفي الرحمن المباركفوري'],
    ['كارل ساغان', 'ستيفن هوكينج', 'نيل ديغراس تايسون', 'ريتشارد فاينمان', 'مصطفى محمود'],
    ['فرانك هربرت', 'ج ر ر تولكين', 'جورج مارتن', 'ج ك رولينغ', 'اسحاق عظيموف', 'اندي وير'],
  ];
  let _authorAffMap = null;
  function getRelatedAuthorSet(rawAuthor) {
    if (!_authorAffMap) {
      _authorAffMap = new Map();
      for (const grp of AUTHOR_CLUSTERS) {
        const normed = grp.map(normKey).filter(Boolean);
        for (const a of normed) {
          let s = _authorAffMap.get(a);
          if (!s) { s = new Set(); _authorAffMap.set(a, s); }
          for (const b of normed) if (b !== a) s.add(b);
        }
      }
    }
    const na = normKey(rawAuthor);
    return (na && _authorAffMap.get(na)) || null;
  }

  const SERIES_REGEXES = [
    { key: 'mamlaka_albalagha', re: /مملكة البلاغة|ايكادولي|أوبال|أمانوس|امانوس|كويكول|سقطرى|أشقر/i },
    { key: 'ard_zikola', re: /ارض زيكولا|أماريتا|اماريتا|وادي الذئاب المنسية/i },
    { key: 'qawaed_jartin', re: /قواعد جارتين|دقات الشامو|أمواج أكما|امواج اكما/i },
    { key: 'basatin_arabistan', re: /بساتين عربستان|عصبة الشياطين|رياح هجر|العرجاء|الساحرة الهجينة|عرين الأسد/i },
    { key: 'bohor_saba', re: /البحور السبعة|ملكة الغرانيق|ثورة الحور|صراع الملكات|فجر الساحرات|^لج(?:\s|$)/i },
    { key: 'khawf_series', re: /^خوف(?:\s|$|2|3)/i },
    { key: 'ma_waraa', re: /ما وراء الطبيعة|أسطورة |اسطورة /i },
    { key: 'sarkhat_roab', re: /صرخة الرعب/i },
    { key: 'rajol_mostahil', re: /رجل المستحيل/i },
    { key: 'malaf_mostaqbal', re: /ملف المستقبل/i },
    { key: 'bn_ishaq', re: /مخطوطة بن إسحاق|مخطوطة بن اسحاق|مدينة الموتى|المرتد|العائد/i },
    { key: 'antichristos', re: /أنتيخريستوس|انتيخريستوس/i },
    { key: 'granada_trilogy', re: /ثلاثية غرناطة|مريمة|الرحيل/i },
    { key: 'cairo_trilogy', re: /بين القصرين|قصر الشوق|السكرية/i },
    { key: 'forgotten_books', re: /مقبرة الكتب المنسية|ظل الريح|لعبة الملاك|سجين السماء|متاهة الأرواح/i },
    { key: 'robert_langdon', re: /شيفرة دافنشي|ملائكة وشياطين|الجحيم.*دان براون|الرمز المفقود/i },
    { key: 'harry_potter', re: /هاري بوتر|harry potter/i },
    { key: 'middle_earth', re: /سيد الخواتم|الهوبيت|lord of the rings|hobbit/i },
    { key: 'ice_fire', re: /لعبة العروش|أغنية الجليد|song of ice and fire|game of thrones/i },
    { key: 'dune_saga', re: /كثيب|\bdune\b/i },
    { key: 'sherlock_holmes', re: /شيرلوك هولمز|sherlock holmes/i },
  ];

  function extractSeriesInfo(title) {
    const t = String(title || '');
    const tNorm = normKey(t);
    let seriesKey = '';
    for (let i = 0; i < SERIES_REGEXES.length; i++) {
      if (SERIES_REGEXES[i].re.test(t) || SERIES_REGEXES[i].re.test(tNorm)) {
        seriesKey = SERIES_REGEXES[i].key;
        break;
      }
    }
    const pm = t.match(/(?:الجزء|جزء|ج)\s*(\d+|الأول|الاول|الثاني|الثالث|الرابع|الخامس|السادس)|[-–(]\s*(\d{1,2})\s*[)-]?$|\s(\d{1,2})$/);
    let part = 0;
    if (pm) {
      const tok = pm[1] || pm[2] || pm[3] || '';
      const ord = { 'الأول': 1, 'الاول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4, 'الخامس': 5, 'السادس': 6 };
      part = ord[tok] || Number(tok) || 0;
      if (part > 60) part = 0; // avoid matching years like 1984
    }
    if (!part && seriesKey && /(?:ايكادولي|أرض زيكولا|قواعد جارتين|بساتين عربستان|^خوف$|ظل الريح|بين القصرين|حجر الفيلسوف)/.test(t)) {
      part = 1;
    }
    return { seriesKey, seriesPart: part };
  }

  function extractDnaCluster(book) {
    const cat = book.cat || '';
    const blob = ((book.title || '') + ' ' + (book.subCat || '') + ' ' + (book.desc || '')).toLowerCase();
    if (cat === 'novels_horror_thriller' || /رعب|ما وراء الطبيعة|أشباح|مصاص|دراكولا|horror|gothic/.test(blob)) return 'horror_paranormal';
    if (cat === 'scifi_fantasy' && (/[\u0600-\u06FF]/.test(book.title || '') || /عربستان|زيكولا|جارتين|بلاغة|ايكادولي|لج/.test(blob))) return 'arabic_fantasy_epics';
    if (cat === 'scifi_fantasy') return 'scifi_space_epics';
    if (cat === 'novels_historical' || /تاريخية|أندلس|غرناطة|فرعون|مميز|حروب|زيدان/.test(blob)) return 'historical_arab_epics';
    if (cat === 'mystery_classics' && /أجاثا|شيرلوك|بوليس|تحقيق|جريمة|agatha|sherlock|detective|crime|دان براون/.test(blob)) return 'classic_detective_mystery';
    if (cat === 'mystery_classics' && /دوستويفسكي|تولستوي|كافكا|كامو|كارامازوف|dostoevsky|kafka|tolstoy/.test(blob)) return 'russian_existential';
    if (cat === 'mystery_classics' && /1984|أورويل|مزرعة الحيوان|ديستوبيا|dystopia/.test(blob)) return 'dystopian_classics';
    if (cat === 'arabic_novels') return 'arabic_literary_masters';
    if (cat === 'novels_social_drama') return 'romantic_social_drama';
    if (cat === 'psychology_habits' && /عادات|وقت|إنتاجية|habit|atomic|focus|deep work|كوفي/.test(blob)) return 'habits_productivity';
    if (cat === 'psychology_habits' && /علاقات|عقدك|نفس|مشاعر|الخروج عن النص|أبي|وعي/.test(blob)) return 'arabic_psych_relationships';
    if (cat === 'psychology_habits') return 'arabic_psych_relationships';
    if (cat === 'philosophy_wisdom' || /قوة|غرين|مكيافيلي|تأملات|فلسفة|نيتشه/.test(blob)) return 'power_strategy_philosophy';
    if (cat === 'islamic_heritage') return 'islamic_spirituality';
    if (cat === 'medicine_neuro') return 'neuroscience_medicine';
    if (cat === 'tech_ai') return 'tech_programming_ai';
    if (cat === 'history_thought') return 'arabic_civilization_history';
    if (cat === 'marketing_strategy' || cat === 'law_economics') return 'economics_investing';
    return cat || 'general';
  }

  function getCats() {
    return window.KOTOB_CATALOG || {};
  }

  function loadStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function saveStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) { }
  }

  const _normMemo = new Map();
  function normKey(s) {
    const raw = String(s || '');
    if (raw.length <= 64) {
      const hit = _normMemo.get(raw);
      if (hit !== undefined) return hit;
    }
    const res = raw
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (raw.length <= 64) {
      if (_normMemo.size >= 3000) _normMemo.clear();
      _normMemo.set(raw, res);
    }
    return res;
  }

  function topKDesc(arr, k) {
    if (!arr || arr.length <= k) return (arr || []).sort((a, b) => b.score - a.score);
    const heap = arr.slice(0, k);
    const siftDown = (idx) => {
      while (true) {
        let sm = idx;
        const l = (idx << 1) + 1;
        const r = l + 1;
        if (l < k && heap[l].score < heap[sm].score) sm = l;
        if (r < k && heap[r].score < heap[sm].score) sm = r;
        if (sm === idx) break;
        const tmp = heap[idx]; heap[idx] = heap[sm]; heap[sm] = tmp;
        idx = sm;
      }
    };
    for (let i = (k >> 1) - 1; i >= 0; i--) siftDown(i);
    for (let i = k; i < arr.length; i++) {
      if (arr[i].score > heap[0].score) {
        heap[0] = arr[i];
        siftDown(0);
      }
    }
    return heap.sort((a, b) => b.score - a.score);
  }

  function canonicalBookKey(bookOrTitle) {
    if (!bookOrTitle) return '';
    if (typeof bookOrTitle === 'string') {
      const clean = bookOrTitle.split('—')[0].replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '');
      return normKey(clean) || normKey(bookOrTitle);
    }
    if (bookOrTitle._canonKey && bookOrTitle._canonTitle === bookOrTitle.title) return bookOrTitle._canonKey;
    const raw = String(bookOrTitle.title || bookOrTitle.id || '').split('—')[0];
    const k = normKey(raw).replace(/^(كتاب|رواية|قصة|موسوعة|ملخص)\s+/, '').trim();
    const res = k.length >= 2 ? k : String(bookOrTitle.id || '');
    bookOrTitle._canonTitle = bookOrTitle.title;
    bookOrTitle._canonKey = res;
    return res;
  }

  function formatReadTime(minutes) {
    const m = Math.max(20, Math.round(Number(minutes) || 0));
    if (m < 60) return m + ' د قراءة';
    const h = Math.round(m / 60);
    return h === 1 ? 'ساعة قراءة' : (h <= 10 ? (h + ' ساعات قراءة') : (h + ' ساعة قراءة'));
  }

  // Enriches both curated and live-fetched books with full taxonomy metadata
  function enrichBook(book) {
    if (!book || typeof book !== 'object') return book;
    if (book._recEnriched && book.subCat && Array.isArray(book.microTags) && book.microTags.length && book.tone && book.pages && book._normMicro) {
      return book;
    }

    if (book._fromVault && book.cat && book.subCat) {
      const catTag = book.subCat.split('-').slice(-1)[0].trim() || book.subCat;
      const pagesV = Number(book.pages) || 240;
      const toneV = book.tone || (book.cat === 'medicine_neuro' || book.cat === 'tech_ai' || book.cat === 'law_economics' ? 'academic' : (pagesV >= 320 || book.cat === 'history_thought' || book.cat === 'philosophy_wisdom' ? 'deep' : (book.cat === 'novels_horror_thriller' || book.cat === 'novels_social_drama' || book.cat === 'novels_historical' || book.cat === 'arabic_novels' || book.cat === 'mystery_classics' || book.cat === 'scifi_fantasy' ? 'narrative' : 'light')));
      book.microTags = Array.isArray(book.microTags) && book.microTags.length ? book.microTags : [catTag, book.lang === 'en' ? 'عالمي' : 'عربي'].filter(Boolean);
      book.tone = toneV;
      book.toneLabel = book.toneLabel || TONE_LABELS[toneV] || 'متوازن';
      book.pages = pagesV;
      book.avgMinutes = Number(book.avgMinutes) || Math.round(pagesV * (toneV === 'academic' ? 1.55 : (toneV === 'deep' ? 1.35 : 1.15)));
      book.readTimeLabel = formatReadTime(book.avgMinutes);
      book.reading_difficulty = book.reading_difficulty || ((toneV === 'light' && pagesV <= 240) ? 'light' : ((toneV === 'deep' || toneV === 'academic' || pagesV >= 420) ? 'deep' : 'medium'));
      book._normAuth = book._normAuth || normKey(book.author || '');
      book._normMicro = book.microTags.map(normKey);
      const ser = extractSeriesInfo(book.title);
      book.seriesKey = ser.seriesKey;
      book.seriesPart = ser.seriesPart;
      book.dnaCluster = extractDnaCluster(book);
      book._recEnriched = true;
      return book;
    }

    const title = String(book.title || '');
    const desc = String(book.desc || book.summary || '');
    const rawTags = Array.isArray(book.tags) ? book.tags.map(t => String(t).toLowerCase()) : [];
    const blob = (title + ' ' + desc + ' ' + rawTags.join(' ') + ' ' + String(book.cat || '')).toLowerCase();

    let cat = book.cat || '';
    if (cat === 'comics_manga') cat = 'misc_books';
    if (!cat || cat === 'all') {
      if (/تفسير|سيرة نبوية|صحيح|قرآن|تزكية|ابن القيم|ابن كثير|نووي|islam|prophet|seerah/.test(blob)) cat = 'islamic_heritage';
      else if (/مخ|دماغ|neuro|anatomy|طب|سريري|فيزيولوجيا|pharma|ecg/.test(blob)) cat = 'medicine_neuro';
      else if (/رعب|ما وراء الطبيعة|أشباح|كابوس|horror|stephen king|جريمة|تشويق/.test(blob)) cat = 'novels_horror_thriller';
      else if (/قانون|دستور|اقتصاد|مالية|استثمار|law|economics|finance/.test(blob)) cat = 'law_economics';
      else if (/تربية|تعليم|تدريس|أبناء|pedagogy|education|parenting/.test(blob)) cat = 'education_pedagogy';
      else if (/اجتماع|أنثروبولوج|ابن خلدون|علي الوردي|sociology|anthropology/.test(blob)) cat = 'sociology_society';
      else if (/سيرة ذاتية|مذكرات|تراجم|memoir|biography|autobiography/.test(blob)) cat = 'biography_memoirs';
      else if (/عادات|نفس|إنتاجية|habit|psychology|تطوير الذات|سلوك|إقناع|وقت/.test(blob)) cat = 'psychology_habits';
      else if (/تسويق|إدارة|مال|marketing|strategy|business|قيادة|غني/.test(blob)) cat = 'marketing_strategy';
      else if (/أجاثا|هولمز|جريمة|غموض|mystery|detective|شيرلوك|دوستويفسكي/.test(blob)) cat = 'mystery_classics';
      else if (/بايثون|برمجة|خوارزم|ذكاء|python|code|linux|sql|software|algorithm/.test(blob)) cat = 'tech_ai';
      else if (/ألمانية|german|deutsch|نحو|بلاغة|إنجليزية|grammar/.test(blob)) cat = 'languages_skills';
      else if (/كثيب|خيال علمي|فانتازيا|هوبيت|مؤسسة|dune|sci-fi|fantasy|hobbit|martian/.test(blob)) cat = 'scifi_fantasy';
      else if (/فيزياء|كون|فضاء|أحياء|تطور|فلك|cosmos|astrophysics|quantum|relativity|physics/.test(blob)) cat = 'science_cosmos';
      else if (/فلسفة|منطق|رواق|أفلاطون|أرسطو|نيتشه|كانط|philosophy|stoic|plato/.test(blob)) cat = 'philosophy_wisdom';
      else if (/شعر|ديوان|المتنبي|درويش|قباني|معلقات|poetry|poem|whitman/.test(blob)) cat = 'poetry_arts';
      else if (/تاريخ|أندلس|حضارة|مؤرخ|history|andalus/.test(blob)) cat = 'history_thought';
      else if (/[\u0600-\u06FF]/.test(title)) cat = 'arabic_novels';
      else cat = 'misc_books';
    }
    book.cat = cat;

    const micro = Array.isArray(book.microTags) ? book.microTags.slice() : [];
    let subCat = book.subCat || '';
    let tone = book.tone || '';

    const pushMicro = (list) => {
      for (const item of list) {
        if (item && !micro.includes(item)) micro.push(item);
      }
    };

    if (/عادات|habit|atomic|الذرية|power of habit/.test(blob)) {
      subCat = subCat || 'تطوير الذات - بناء العادات';
      pushMicro(['تطوير الذات', 'بناء العادات', 'إنتاجية', 'علم نفس سلوكي']);
    }
    if (/وقت|time|deep work|العمل العميق|الأهم|essential|تركيز/.test(blob)) {
      subCat = subCat || 'تطوير الذات - إدارة الوقت';
      pushMicro(['إدارة الوقت', 'إنتاجية', 'تطوير الذات']);
    }
    if (/مخ|دماغ|neuro|brain|أعصاب|نوم|sleep|سلوك|behavior/.test(blob)) {
      pushMicro(['علم الأعصاب', 'عمل الدماغ', 'علم نفس سلوكي']);
    }
    if (/تبسيط|علم|فيزياء|الكون|cosmos|hawking|هوكينج|أبله|popscience|بيولوجيا/.test(blob)) {
      subCat = subCat || 'ثقافة عامة - تبسيط علوم';
      pushMicro(['تبسيط علوم', 'ثقافة عامة']);
    }
    if (/أندلس|غرناطة|andalus|طوق الحمامة/.test(blob)) {
      subCat = subCat || 'التاريخ والفكر - تاريخ أندلسي';
      pushMicro(['تاريخ أندلسي', 'حضارة وتاريخ']);
    }
    if (/سيرة|مذكرات|memoir|biography|أيام|حياته|رحلتي|عبقرية/.test(blob)) {
      subCat = subCat || 'التاريخ والفكر - سيرة ذاتية وفكر';
      pushMicro(['سيرة ذاتية', 'تجربة إنسانية']);
    }
    if (/مال|ثروة|finance|غني|بابل|استثمار|business|تسويق|strategy|إقناع/.test(blob)) {
      pushMicro(['ذكاء مالي', 'استراتيجية وتسويق', 'علم نفس عملي']);
    }
    if (/فلسفة|philosophy|تأملات|existential|وجود|معنى/.test(blob)) {
      pushMicro(['فلسفة', 'فكر وحضارة']);
    }
    if (/نفس|psychology|إقناع|علاقات|صحة نفسية|تأثير|قلق|شفاء/.test(blob)) {
      pushMicro(['علم نفس عملي', 'صحة نفسية']);
    }
    if (/جريمة|تحقيق|غموض|mystery|detective|هولمز|أجاثا|مقتل/.test(blob)) {
      pushMicro(['ألغاز وتحقيق', 'تشويق نفسي']);
    }

    const SUBCAT_FALLBACK = {
      psychology_habits: 'تطوير الذات - علم نفس عملي',
      medicine_neuro: 'الطب والأعصاب - مراجع إكلينيكية',
      marketing_strategy: 'التسويق والإدارة - استراتيجية وقيادة',
      history_thought: 'التاريخ والفكر - فلسفة وحضارة',
      mystery_classics: 'الغموض والإثارة - بوليسية وتحقيق',
      arabic_novels: 'الأدب العربي - رواية وأدب كلاسيكي',
      languages_skills: 'اللغات والمهارات - مهارات لغوية',
      tech_ai: 'البرمجة والذكاء - هندسة برمجيات',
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
    if (!subCat) subCat = SUBCAT_FALLBACK[cat] || 'ثقافة عامة - معرفة منوعة';
    if (!micro.length) micro.push(cat === 'arabic_novels' ? 'أدب عربي' : 'ثقافة عامة');

    if (!tone) {
      if (cat === 'medicine_neuro' && /مرجع|أطلس|atlas|clinical|textbook|guyton|snell|davidson|pharma/.test(blob)) tone = 'academic';
      else if (cat === 'tech_ai' || cat === 'languages_skills') tone = /قصص|stories|مبسطة/.test(blob) ? 'light' : 'academic';
      else if (cat === 'history_thought' || /دوستويفسكي|كارامازوف|العقاب|مئة عام|1984|فلسفة|الحضارة/.test(blob)) tone = 'deep';
      else if (cat === 'arabic_novels' || cat === 'mystery_classics') tone = /قصص|مقالات|يوتوبيا|أبيض|بيضاء|المسخ/.test(blob) ? 'light' : 'narrative';
      else tone = /السريع والبطيء|تصرف|بيولوجيا|الجسد/.test(blob) ? 'deep' : 'light';
    }

    let pages = Number(String(book.pages || '').replace(/[^\d]/g, '')) || 0;
    if (!pages) {
      if (tone === 'light') pages = 185;
      else if (tone === 'academic') pages = 440;
      else if (tone === 'deep') pages = 335;
      else pages = 270;
    }
    const avgMinutes = Number(book.avgMinutes) || Math.round(pages * (tone === 'academic' ? 1.55 : (tone === 'deep' ? 1.35 : 1.15)));
    const toneLabel = book.toneLabel || TONE_LABELS[tone] || 'متوازن';
    const readingDifficulty = (book.reading_difficulty === 'light' || book.reading_difficulty === 'medium' || book.reading_difficulty === 'deep')
      ? book.reading_difficulty
      : ((tone === 'light' && pages <= 240) ? 'light' : ((tone === 'deep' || tone === 'academic' || pages >= 420) ? 'deep' : 'medium'));

    book.subCat = subCat;
    book.microTags = micro.slice(0, 6);
    book.tone = tone;
    book.toneLabel = toneLabel;
    book.pages = pages;
    book.avgMinutes = avgMinutes;
    book.readTimeLabel = formatReadTime(avgMinutes);
    book.reading_difficulty = readingDifficulty;
    book.weightedTags = computeBookTagWeights(book);
    book._normAuth = book._normAuth || normKey(book.author || '');
    book._normMicro = book.microTags.map(normKey);
    const ser = extractSeriesInfo(book.title);
    book.seriesKey = ser.seriesKey;
    book.seriesPart = ser.seriesPart;
    book.dnaCluster = extractDnaCluster(book);
    book._recEnriched = true;
    return book;
  }

  // Maps a book into normalized (tag, tag_type, relevance_weight 0.1..1.0) pairs for book_tags
  function computeBookTagWeights(book) {
    if (!book) return [];
    const list = [];
    const seen = new Set();
    const pushTag = (name, tagType, w) => {
      const clean = String(name || '').trim();
      if (!clean) return;
      const k = tagType + ':' + normKey(clean);
      if (seen.has(k)) return;
      seen.add(k);
      const clamped = Math.round(Math.max(0.10, Math.min(1.00, Number(w) || 0.5)) * 100) / 100;
      list.push({ name: clean, tag_type: tagType, relevance_weight: clamped });
    };

    const micro = Array.isArray(book.microTags) ? book.microTags : [];
    const hasCrossTopic = micro.length >= 2;
    if (book.cat) {
      pushTag('cat:' + book.cat, 'category', hasCrossTopic ? 0.85 : 1.00);
    }
    if (book.subCat) {
      pushTag(book.subCat, 'sub_category', 0.85);
    }
    const topicSchedule = [0.80, 0.55, 0.35, 0.25, 0.20, 0.15];
    micro.forEach((mt, idx) => {
      pushTag(mt, 'topic', topicSchedule[idx] || 0.20);
    });
    if (book.toneLabel) {
      pushTag('mood:' + book.toneLabel, 'mood', 0.45);
    }
    return list;
  }

  function nativeBridge() {
    return typeof window !== 'undefined' ? window.KTB : null;
  }

  function emptyRelState() {
    return {
      books: {},
      tags: {},
      book_tags: {},
      user_interactions: [],
      user_book_status: {},
      user_tag_affinity: {},
      recommendation_impressions: {},
    };
  }

  function loadRelState() {
    const rel = loadStore(REL_STORE_KEY, null);
    if (rel && typeof rel === 'object' && rel.books && rel.user_tag_affinity && rel.user_book_status) {
      // Keep tests or manual wq_signal_log resets cleanly synchronized
      const sigRaw = localStorage.getItem('wq_signal_log');
      if ((!sigRaw || sigRaw === '[]') && Array.isArray(rel.user_interactions) && rel.user_interactions.length > 0) {
        rel.user_interactions = [];
        rel.user_tag_affinity = {};
        saveStore(REL_STORE_KEY, rel);
      }
      return rel;
    }
    return emptyRelState();
  }

  function saveRelState(rel) {
    if (Array.isArray(rel.user_interactions) && rel.user_interactions.length > 500) {
      rel.user_interactions = rel.user_interactions.slice(-450);
    }
    const bookKeys = Object.keys(rel.books || {});
    if (bookKeys.length > 450) {
      const keep = new Set(bookKeys.slice(-380));
      for (const k of bookKeys) {
        if (!keep.has(k) && !(rel.user_book_status && rel.user_book_status[k])) {
          delete rel.books[k];
          if (rel.book_tags) delete rel.book_tags[k];
        }
      }
    }
    saveStore(REL_STORE_KEY, rel);
  }

  function serializeBookForRel(rawBook) {
    const nb = enrichBook(Object.assign({}, rawBook));
    const bk = canonicalBookKey(nb);
    if (!bk) return null;
    const weighted = Array.isArray(nb.weightedTags) && nb.weightedTags.length ? nb.weightedTags : computeBookTagWeights(nb);
    return {
      external_key: bk,
      book_id_str: nb.id || bk,
      title: nb.title || '',
      author_name: nb.author || '',
      cat: nb.cat || '',
      subCat: nb.subCat || '',
      page_count: Number(nb.pages) || 260,
      reading_difficulty: nb.reading_difficulty || 'medium',
      avg_rating: Number(nb.avg_rating || (nb.fame ? Math.min(5, Math.max(3.6, Number(nb.fame) / 20)) : 4.2)),
      downloads_count: Number(nb.downloads_count || 0),
      tags: weighted,
    };
  }

  function upsertRelBook(rel, rawBook) {
    const rec = serializeBookForRel(rawBook);
    if (!rec) return null;
    const bk = rec.external_key;
    rel.books[bk] = {
      id: bk,
      external_key: bk,
      title: rec.title,
      author_name: rec.author_name,
      cat: rec.cat,
      subCat: rec.subCat,
      page_count: rec.page_count,
      reading_difficulty: rec.reading_difficulty,
      avg_rating: rec.avg_rating,
      downloads_count: rec.downloads_count,
    };
    const btRows = [];
    for (const tg of rec.tags) {
      const tKey = normKey(tg.name);
      if (!tKey) continue;
      if (!rel.tags[tKey]) rel.tags[tKey] = { id: tKey, name: tg.name, tag_type: tg.tag_type };
      btRows.push({
        book_id: bk,
        tag_id: tKey,
        tag_name: tg.name,
        tag_type: tg.tag_type,
        relevance_weight: tg.relevance_weight,
      });
    }
    rel.book_tags[bk] = btRows;
    return rec;
  }

  // Incremental O(|tags_of_book|) affinity matrix maintenance
  function applyRelAffinityDelta(rel, bookKey, scoreDelta, countDelta, tsMs) {
    const btRows = (rel.book_tags && rel.book_tags[bookKey]) || [];
    for (const bt of btRows) {
      const tKey = bt.tag_id;
      const delta = Math.round(scoreDelta * bt.relevance_weight * 100) / 100;
      const cur = rel.user_tag_affinity[tKey];
      if (cur) {
        cur.affinity_score = Math.round((cur.affinity_score + delta) * 100) / 100;
        cur.interaction_count = Math.max(0, (cur.interaction_count || 0) + countDelta);
        if (tsMs > 0) cur.last_interacted_at = Math.max(cur.last_interacted_at || 0, tsMs);
        if (cur.interaction_count === 0 && Math.abs(cur.affinity_score) < 0.01) {
          delete rel.user_tag_affinity[tKey];
        }
      } else if (countDelta > 0) {
        rel.user_tag_affinity[tKey] = {
          user_id: ACTIVE_USER_ID,
          tag_id: tKey,
          tag_name: bt.tag_name,
          tag_type: bt.tag_type,
          affinity_score: delta,
          interaction_count: countDelta,
          last_interacted_at: tsMs || Date.now(),
        };
      }
    }
  }

  function upsertUserBookStatus(book, fields) {
    if (!book || !fields) return null;
    const rel = loadRelState();
    const rec = upsertRelBook(rel, book);
    if (!rec) return null;
    const bk = rec.external_key;
    const prev = rel.user_book_status[bk] || {};
    const nextStatus = fields.status || prev.status || 'reading';
    const next = {
      user_id: ACTIVE_USER_ID,
      book_id: bk,
      external_key: bk,
      status: nextStatus,
      progress_percentage: fields.progress_percentage != null
        ? Math.round(Math.max(0, Math.min(100, Number(fields.progress_percentage))) * 100) / 100
        : (prev.progress_percentage || 0),
      rating: fields.rating != null ? fields.rating : (prev.rating || null),
      last_opened_at: Number(fields.last_opened_at) || Date.now(),
    };
    rel.user_book_status[bk] = next;
    saveRelState(rel);

    const ktb = nativeBridge();
    if (ktb && ktb.recDbUpsertStatus) {
      ktb.recDbUpsertStatus({
        user_id: ACTIVE_USER_ID,
        status: next.status,
        progress_percentage: next.progress_percentage,
        rating: next.rating || 0,
        last_opened_at: next.last_opened_at,
        book: rec,
      });
    }
    return next;
  }

  function syncCatalogToNativeDb(booksList) {
    const ktb = nativeBridge();
    if (!Array.isArray(booksList) || !booksList.length) return 0;
    const rel = loadRelState();
    const coreOnly = booksList.filter(b => b && b.title && !b._fromVault).slice(0, 350);
    const payload = [];
    for (const raw of coreOnly) {
      const rec = upsertRelBook(rel, raw);
      if (rec) payload.push(rec);
    }
    saveRelState(rel);
    if (ktb && ktb.recDbSyncBooks && payload.length) {
      return ktb.recDbSyncBooks(payload);
    }
    return payload.length;
  }

  const RECENT_SHOWN_KEY = 'wq_recent_shown_v1';
  function getRecentShownMap() {
    const m = loadStore(RECENT_SHOWN_KEY, {});
    return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
  }
  function markRecentShown(books, nowMs) {
    if (!Array.isArray(books) || !books.length) return;
    const now = Number(nowMs) || Date.now();
    const map = getRecentShownMap();
    for (const raw of books) {
      const bk = canonicalBookKey(raw);
      if (bk) map[bk] = now;
    }
    const entries = Object.entries(map);
    if (entries.length > 650) {
      entries.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
      saveStore(RECENT_SHOWN_KEY, Object.fromEntries(entries.slice(0, 520)));
    } else {
      saveStore(RECENT_SHOWN_KEY, map);
    }
  }

  function exponentialDecayFactor(ageDays) {
    return Math.exp(-DECAY_LAMBDA * Math.max(0, Number(ageDays) || 0));
  }

  // Signal storage management + relational table sync
  function getSignalLog() {
    const arr = loadStore('wq_signal_log', []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveSignalLog(arr) {
    saveStore('wq_signal_log', Array.isArray(arr) ? arr.slice(-400) : []);
  }

  function getRatingsMap() {
    const m = loadStore('wq_ratings', {});
    return m && typeof m === 'object' ? m : {};
  }

  function getDismissedSet() {
    const arr = loadStore('wq_dismissed_books', []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function getImpressionsMap() {
    const rel = loadRelState();
    if (rel && rel.recommendation_impressions && Object.keys(rel.recommendation_impressions).length) {
      return rel.recommendation_impressions;
    }
    const m = loadStore('wq_impressions', {});
    return m && typeof m === 'object' ? m : {};
  }

  function saveImpressionsMap(map) {
    const entries = Object.entries(map || {});
    if (entries.length > 500) {
      entries.sort((a, b) => (b[1].lastShownTs || b[1].last_shown_at || 0) - (a[1].lastShownTs || a[1].last_shown_at || 0));
      map = Object.fromEntries(entries.slice(0, 420));
    }
    saveStore('wq_impressions', map);
    const rel = loadRelState();
    rel.recommendation_impressions = map;
    saveRelState(rel);
  }

  function recordSignal(book, signalType, opts) {
    if (!book || !signalType || !Object.prototype.hasOwnProperty.call(SIGNAL_WEIGHTS, signalType)) return null;
    const o = opts || {};
    const nb = enrichBook(Object.assign({}, book));
    const bk = canonicalBookKey(nb);
    if (!bk) return null;

    if (book && (book.isComic || book.cat === 'comics_manga')) return null;
    const nowMs = Number(o.ts) || Date.now();
    const canonicalType = LEGACY_SIGNAL_MAP[signalType] || signalType;
    const dbActionType = ACTION_TYPE_MAP[signalType] || canonicalType;
    const weight = o.weight != null ? Number(o.weight) : SIGNAL_WEIGHTS[signalType];
    const dedupeKey = o.dedupeKey || (canonicalType + ':' + bk);
    const log = getSignalLog();

    const rel = loadRelState();
    const bookRec = upsertRelBook(rel, nb);

    if (o.replaceSameDedupe) {
      for (let i = log.length - 1; i >= 0; i--) {
        if (log[i] && log[i].dedupeKey === dedupeKey) log.splice(i, 1);
      }
      if (Array.isArray(rel.user_interactions)) {
        for (let i = rel.user_interactions.length - 1; i >= 0; i--) {
          const ri = rel.user_interactions[i];
          if (ri && ri.dedupe_key === dedupeKey) {
            applyRelAffinityDelta(rel, ri.book_id, -Number(ri.action_score || 0), -1, 0);
            rel.user_interactions.splice(i, 1);
          }
        }
      }
    } else if (o.unique !== false) {
      if (log.some(x => x && x.dedupeKey === dedupeKey)) {
        return null;
      }
    }

    const entry = {
      dedupeKey,
      bookId: nb.id || bk,
      bookKey: bk,
      title: nb.title || '',
      author: nb.author || '',
      cat: nb.cat || '',
      subCat: nb.subCat || '',
      microTags: (nb.microTags || []).slice(0, 6),
      tags: (nb.tags || []).slice(0, 6),
      tone: nb.tone || 'light',
      signalType: canonicalType,
      actionType: dbActionType,
      weight,
      ts: nowMs,
    };
    log.push(entry);
    saveSignalLog(log);

    // Insert into relational user_interactions & increment materialized user_tag_affinity
    rel.user_interactions.push({
      id: (rel.user_interactions.length ? (rel.user_interactions[rel.user_interactions.length - 1].id || 0) : 0) + 1,
      user_id: ACTIVE_USER_ID,
      book_id: bk,
      action_type: dbActionType,
      action_score: weight,
      dedupe_key: dedupeKey,
      created_at: nowMs,
    });
    applyRelAffinityDelta(rel, bk, weight, 1, nowMs);

    if (dbActionType === 'download' && (!rel.user_book_status[bk] || rel.user_book_status[bk].status === 'wishlist')) {
      rel.user_book_status[bk] = {
        user_id: ACTIVE_USER_ID,
        book_id: bk,
        external_key: bk,
        status: 'downloaded',
        progress_percentage: 0,
        rating: (rel.user_book_status[bk] && rel.user_book_status[bk].rating) || null,
        last_opened_at: nowMs,
      };
    }
    saveRelState(rel);

    const ktb = nativeBridge();
    if (ktb && ktb.recDbRecordInteraction && bookRec) {
      ktb.recDbRecordInteraction({
        user_id: ACTIVE_USER_ID,
        action_type: dbActionType,
        action_score: weight,
        dedupe_key: dedupeKey,
        created_at: nowMs,
        unique: o.unique !== false,
        replace: !!o.replaceSameDedupe,
        book: bookRec,
      });
      if (dbActionType === 'download' && ktb.recDbUpsertStatus) {
        ktb.recDbUpsertStatus({
          user_id: ACTIVE_USER_ID,
          status: 'downloaded',
          progress_percentage: 0,
          last_opened_at: nowMs,
          book: bookRec,
        });
      }
    }
    return entry;
  }

  function removeSignalsByDedupe(dedupeKey) {
    if (!dedupeKey) return;
    const log = getSignalLog();
    const next = log.filter(x => x && x.dedupeKey !== dedupeKey);
    if (next.length !== log.length) saveSignalLog(next);

    const rel = loadRelState();
    let dirty = false;
    if (Array.isArray(rel.user_interactions)) {
      for (let i = rel.user_interactions.length - 1; i >= 0; i--) {
        const ri = rel.user_interactions[i];
        if (ri && ri.dedupe_key === dedupeKey) {
          applyRelAffinityDelta(rel, ri.book_id, -Number(ri.action_score || 0), -1, 0);
          rel.user_interactions.splice(i, 1);
          dirty = true;
        }
      }
    }
    if (dirty) saveRelState(rel);
    const ktb = nativeBridge();
    if (ktb && ktb.recDbRemoveInteraction) {
      ktb.recDbRemoveInteraction(ACTIVE_USER_ID, dedupeKey);
    }
  }

  function syncFavoriteSignal(book, isNowFavorite, stars) {
    if (!book) return;
    const bk = canonicalBookKey(book);
    if (!bk) return;
    const ratings = getRatingsMap();
    const s = stars != null ? Number(stars) : Number(ratings[bk] || 0);

    if (s >= 4 || isNowFavorite) {
      removeSignalsByDedupe('rate_low:' + bk);
      recordSignal(book, 'favrate', { dedupeKey: 'favrate:' + bk, replaceSameDedupe: true });
    } else {
      removeSignalsByDedupe('favrate:' + bk);
      if (s > 0 && s <= 2) {
        recordSignal(book, 'rate_low', { dedupeKey: 'rate_low:' + bk, replaceSameDedupe: true });
      } else {
        removeSignalsByDedupe('rate_low:' + bk);
      }
    }
  }

  function setBookRating(book, stars, isLikedNow) {
    if (!book) return 0;
    const bk = canonicalBookKey(book);
    if (!bk) return 0;
    const clamped = Math.max(0, Math.min(5, Math.round(Number(stars) || 0)));
    const ratings = getRatingsMap();
    if (clamped > 0) ratings[bk] = clamped;
    else delete ratings[bk];
    saveStore('wq_ratings', ratings);
    const rel = loadRelState();
    if (rel.user_book_status && rel.user_book_status[bk]) {
      rel.user_book_status[bk].rating = clamped > 0 ? clamped : null;
      saveRelState(rel);
      const ktb = nativeBridge();
      if (ktb && ktb.recDbUpsertStatus) {
        const bookRec = serializeBookForRel(book);
        if (bookRec) {
          ktb.recDbUpsertStatus({
            user_id: ACTIVE_USER_ID,
            status: rel.user_book_status[bk].status,
            progress_percentage: rel.user_book_status[bk].progress_percentage || 0,
            rating: clamped,
            last_opened_at: Date.now(),
            book: bookRec,
          });
        }
      }
    }
    syncFavoriteSignal(book, !!isLikedNow, clamped);
    return clamped;
  }

  function getBookRating(book) {
    if (!book) return 0;
    const bk = canonicalBookKey(book);
    const ratings = getRatingsMap();
    return Number(ratings[bk] || 0);
  }

  function dismissRecommendation(book) {
    if (!book) return;
    const bk = canonicalBookKey(book);
    if (!bk) return;
    const set = getDismissedSet();
    set.add(bk);
    saveStore('wq_dismissed_books', Array.from(set).slice(-300));
    recordSignal(book, 'dismiss', { dedupeKey: 'dismiss:' + bk, replaceSameDedupe: true });
  }

  // Matches telemetry entry (URI/title) back to curated or local catalog metadata
  function findMetaBookForTelemetry(tEntry, allPool) {
    const tKey = canonicalBookKey(tEntry.title || tEntry.uri || '');
    if (tKey && Array.isArray(allPool)) {
      const found = allPool.find(b => b && canonicalBookKey(b) === tKey);
      if (found) return enrichBook(Object.assign({}, found));
    }
    return enrichBook({
      id: 'tel_' + (tEntry.bookKey || tKey || Date.now()),
      title: tEntry.title || 'كتاب داخلي',
      author: '',
      cat: '',
      tags: [],
    });
  }

  // Ingests Native ReaderActivity + Web reader telemetry into User Signals
  // Rules:
  //   pct >= 0.80 => +10 (complete)
  //   bookmarks / highlights added => +4 (quote, per newly discovered bookmark/highlight count cap)
  //   maxPage < 15 && now - lastReadAt >= 14 days => -3 (abandon_early)
  function ingestReaderTelemetry(telemetryMap, allPool, nowMs) {
    if (!telemetryMap || typeof telemetryMap !== 'object') return false;
    const now = Number(nowMs) || Date.now();
    let changed = false;

    for (const [k, raw] of Object.entries(telemetryMap)) {
      if (!raw || typeof raw !== 'object') continue;
      const meta = findMetaBookForTelemetry(raw, allPool);
      const bk = canonicalBookKey(meta) || k;
      const rawPct = Number(raw.maxPct != null ? raw.maxPct : raw.pct) || 0;
      const maxPct = rawPct > 1 ? (rawPct / 100) : rawPct;
      const maxPage = Number(raw.maxPage != null ? raw.maxPage : raw.page) || 0;
      const lastReadAt = Number(raw.lastReadAt) || 0;
      const annTotal = (Number(raw.bmCount) || 0) + (Number(raw.hlCount) || 0);

      // +10 completion signal (> 80% read)
      if (maxPct >= 0.80) {
        if (recordSignal(meta, 'complete', { dedupeKey: 'complete:' + bk })) changed = true;
        upsertUserBookStatus(meta, {
          status: 'completed',
          progress_percentage: Math.round(maxPct * 100),
          last_opened_at: lastReadAt || now,
        });
      }

      // +4 highlight / quote / bookmark signal
      if (annTotal > 0) {
        if (recordSignal(meta, 'quote', { dedupeKey: 'quote:' + bk })) changed = true;
      }

      // -3 early abandonment (< page 15 & >= 14 days idle without returning)
      if (lastReadAt > 0 && maxPage > 0 && maxPage < 15 && maxPct < 0.25 && (now - lastReadAt) >= 14 * DAY_MS) {
        if (recordSignal(meta, 'abandon_early', { dedupeKey: 'abandon:' + bk })) changed = true;
        upsertUserBookStatus(meta, {
          status: 'abandoned',
          progress_percentage: Math.round(maxPct * 100),
          last_opened_at: lastReadAt,
        });
      } else if (maxPage >= 15 || maxPct >= 0.30) {
        // User returned and read beyond page 15: lift earlier abandonment penalty
        const prevLen = getSignalLog().length;
        removeSignalsByDedupe('abandon:' + bk);
        if (getSignalLog().length !== prevLen) changed = true;
        if (maxPct < 0.80) {
          upsertUserBookStatus(meta, {
            status: 'reading',
            progress_percentage: Math.round(maxPct * 100),
            last_opened_at: lastReadAt || now,
          });
        }
      }
    }
    return changed;
  }

  // O(|user_tag_affinity|) Profile Reader with Exact Exponential Time Decay:
  //   affinity_score * EXP(-0.05 * age_days)
  function buildDecayedProfile(baseTasteSeed, prefCats, likedBooks, bookmarks, ownedKeys, nowMs) {
    const now = Number(nowMs) || Date.now();
    const log = getSignalLog();
    const rel = loadRelState();

    // Sync any legacy log items absent from relational store once
    if (log.length > 0 && Object.keys(rel.user_tag_affinity || {}).length === 0) {
      for (const s of log) {
        if (!s) continue;
        const bk = s.bookKey || canonicalBookKey(s);
        if (!bk) continue;
        upsertRelBook(rel, {
          id: s.bookId || bk,
          title: s.title || '',
          author: s.author || '',
          cat: s.cat || '',
          subCat: s.subCat || '',
          microTags: s.microTags || [],
          tags: s.tags || [],
          tone: s.tone || 'light',
        });
        applyRelAffinityDelta(rel, bk, Number(s.weight) || 0, 1, Number(s.ts) || now);
      }
      saveRelState(rel);
    }

    const cats = {};
    const subCats = {};
    const microTags = {};
    const authors = {};
    const tones = {};
    const bookAffinity = {};
    const decayedTagWeights = {};
    const recentSources = [];

    const addMap = (map, k, v) => {
      if (!k || !v) return;
      map[k] = (map[k] || 0) + v;
    };

    // Read pre-aggregated user_tag_affinity & apply EXP(-0.05 * age_days)
    let recentDecayedPosSum = 0;
    let olderDecayedPosSum = 0;
    for (const [tKey, row] of Object.entries(rel.user_tag_affinity || {})) {
      if (!row || tKey === 'cat:comics_manga' || tKey === 'كوميكس' || tKey === 'مانجا') continue;
      const ageDays = Math.max(0, (now - (Number(row.last_interacted_at) || now)) / DAY_MS);
      const decay = exponentialDecayFactor(ageDays);
      const eff = (Number(row.affinity_score) || 0) * decay;
      if (Math.abs(eff) < 0.0001) continue;
      decayedTagWeights[tKey] = (decayedTagWeights[tKey] || 0) + eff;
      if (eff > 0) {
        if (ageDays <= 7) recentDecayedPosSum += eff;
        else olderDecayedPosSum += eff;
      }

      const rawName = String(row.tag_name || '');
      if (row.tag_type === 'category' && rawName.startsWith('cat:')) {
        addMap(cats, rawName.slice(4), eff);
      } else if (row.tag_type === 'sub_category') {
        addMap(subCats, rawName, eff);
      } else if (row.tag_type === 'mood') {
        addMap(tones, rawName.replace(/^mood:/, ''), eff);
      } else {
        addMap(microTags, normKey(rawName), eff);
      }
    }

    // Soft cold-start floor when signals are sparse
    const seedDamp = log.length >= 3 ? 0.30 : 0.85;
    if (baseTasteSeed && baseTasteSeed.cats) {
      for (const [c, w] of Object.entries(baseTasteSeed.cats)) addMap(cats, c, Number(w) * seedDamp);
    }
    if (baseTasteSeed && baseTasteSeed.tags) {
      for (const [t, w] of Object.entries(baseTasteSeed.tags)) addMap(microTags, String(t).toLowerCase(), Number(w) * seedDamp);
    }
    if (baseTasteSeed && baseTasteSeed.authors) {
      for (const [a, w] of Object.entries(baseTasteSeed.authors)) addMap(authors, normKey(a), Number(w) * seedDamp);
    }
    if (Array.isArray(prefCats)) {
      prefCats.forEach(c => { if (c && c !== 'all') addMap(cats, c, 3.2); });
    }

    const loggedFavKeys = new Set(log.filter(x => x && x.signalType === 'favrate').map(x => x.bookKey));
    if (Array.isArray(likedBooks)) {
      for (const raw of likedBooks) {
        const b = enrichBook(Object.assign({}, raw));
        const bk = canonicalBookKey(b);
        if (!bk || loggedFavKeys.has(bk)) continue;
        addMap(cats, b.cat, 6.0);
        addMap(subCats, b.subCat, 5.0);
        (b.microTags || []).forEach(t => addMap(microTags, normKey(t), 4.0));
        if (b.author) addMap(authors, normKey(b.author), 4.8);
      }
    }

    // Extract recent signal metadata (author affinity + signal counts + recent source titles)
    const recentBookMap = new Map();
    const signalCounts = {};
    for (const s of log) {
      if (!s) continue;
      const st = LEGACY_SIGNAL_MAP[s.signalType] || s.signalType;
      if (st) signalCounts[st] = (signalCounts[st] || 0) + 1;
      const ageDays = Math.max(0, (now - (Number(s.ts) || now)) / DAY_MS);
      const eff = (Number(s.weight) || 0) * exponentialDecayFactor(ageDays);
      addMap(bookAffinity, s.bookKey, eff);
      const ca = normKey(s.author);
      if (ca) addMap(authors, ca, eff * 1.1);
      if (s.weight > 0) {
        const cur = recentBookMap.get(s.bookKey) || { bookKey: s.bookKey, title: s.title, cat: s.cat, subCat: s.subCat, score: 0, ts: s.ts, signalType: st };
        cur.score += eff;
        if (s.ts > cur.ts) { cur.ts = s.ts; cur.signalType = st; }
        recentBookMap.set(s.bookKey, cur);
      }
    }

    const positiveBooks = Array.from(recentBookMap.values()).sort((a, b) => b.score - a.score);
    recentSources.push(...positiveBooks.slice(0, 6));

    const rankedCats = Object.entries(cats).filter(([, w]) => w > 0.25).sort((a, b) => b[1] - a[1]);
    const rankedSubCats = Object.entries(subCats).filter(([, w]) => w > 0.25).sort((a, b) => b[1] - a[1]);
    const totalDecayedPos = recentDecayedPosSum + olderDecayedPosSum;
    const recentSharePct = totalDecayedPos > 0
      ? Math.round((recentDecayedPosSum * 100) / totalDecayedPos)
      : 0;

    return {
      cats,
      subCats,
      microTags,
      authors,
      tones,
      bookAffinity,
      decayedTagWeights,
      rankedCats,
      rankedSubCats,
      positiveBooks,
      recentSources,
      recentSharePct,
      signalCount: log.length,
      signalCounts,
    };
  }

  // Collaborative Filtering over Goodreads-style Reader Cohorts
  function matchReaderCohorts(profile, anchorBooks) {
    const cohorts = getCats().READER_COHORTS || [];
    const posIds = new Set();
    const posKeys = new Set();
    if (Array.isArray(anchorBooks)) {
      anchorBooks.forEach(b => {
        if (!b) return;
        if (b.id) posIds.add(b.id);
        posKeys.add(canonicalBookKey(b));
      });
    }
    profile.positiveBooks.forEach(p => {
      posKeys.add(p.bookKey);
      if (p.bookId) posIds.add(p.bookId);
    });

    const scored = cohorts.map(ch => {
      let overlap = 0;
      let sharedBookHits = 0;
      (ch.books || []).forEach(bid => {
        if (posIds.has(bid)) { overlap += 4.2; sharedBookHits++; }
      });
      (ch.cats || []).forEach(c => {
        if (profile.cats[c] > 0) overlap += Math.min(4.0, profile.cats[c] * 0.25);
      });
      (ch.tags || []).forEach(tg => {
        const nk = normKey(tg);
        if (profile.microTags[nk] > 0) overlap += Math.min(2.5, profile.microTags[nk] * 0.22);
      });
      // Boost cohort matching strongly once >= 2 shared books/strong topic overlap exist
      const maxRef = 14;
      const simRatio = Math.min(0.98, Math.max(0.12, overlap / maxRef));
      const simPct = Math.round(52 + simRatio * 45);
      return {
        id: ch.id,
        label: ch.label,
        cohort: ch,
        overlap,
        sharedBookHits,
        simPct,
        similarityPct: simPct,
      };
    }).filter(x => x.overlap > 1.5).sort((a, b) => b.overlap - a.overlap);

    return scored.slice(0, 4);
  }

  function getReadingTimeContext(overrideMode, nowDate) {
    const d = nowDate instanceof Date ? nowDate : new Date();
    const hr = d.getHours();
    const day = d.getDay(); // 5 = Fri, 6 = Sat
    const isWeekendEvening = (day === 5 || day === 6) && hr >= 14;
    let active = overrideMode && overrideMode !== 'auto' ? overrideMode : '';
    if (!active) {
      if (hr >= 5 && hr < 12) active = 'morning';
      else if (hr >= 12 && hr < 18 && !isWeekendEvening) active = 'afternoon';
      else active = 'evening';
    }
    const META = {
      morning: {
        mode: 'morning',
        label: 'صباحي • كتب خفيفة ومقالات للمواصلات',
        badge: 'قراءة الصباح والمواصلات',
      },
      afternoon: {
        mode: 'afternoon',
        label: 'الظهيرة • قراءات عملية وسردية متوازنة',
        badge: 'توازن الظهيرة',
      },
      evening: {
        mode: 'evening',
        label: 'مسائي وعطلة الأسبوع • قراءة ثقافية عميقة',
        badge: 'عمق المساء والعطلة',
      },
    };
    return META[active] || META.evening;
  }

  function scoreBookForTimeContext(book, timeCtxOrMode) {
    if (!book || !timeCtxOrMode) return 0;
    const ctxObj = typeof timeCtxOrMode === 'string'
      ? getReadingTimeContext(timeCtxOrMode)
      : timeCtxOrMode;
    const mode = ctxObj && ctxObj.mode;
    if (!mode) return 0;
    const pages = Number(book.pages) || 260;
    if (mode === 'morning') {
      let sc = 0;
      if (book.tone === 'light') sc += 9;
      if (pages <= 230) sc += 6;
      else if (pages <= 320) sc += 2.5;
      else sc -= 3;
      return sc;
    }
    if (mode === 'evening') {
      let sc = 0;
      if (book.tone === 'deep' || book.tone === 'narrative') sc += 8.5;
      else if (book.tone === 'academic') sc += 6;
      if (pages >= 280) sc += 4;
      return sc;
    }
    return book.tone === 'light' || book.tone === 'narrative' ? 4 : 2;
  }

  // Deterministic book-to-book similarity (for "العادات الذرية -> قوة العادات" & modal related list)
  function scoreBookToBook(seedRaw, candRaw) {
    const seed = enrichBook(seedRaw);
    const cand = enrichBook(candRaw);
    const sk = canonicalBookKey(seed);
    const ck = canonicalBookKey(cand);
    if (!ck || sk === ck || seed.id === cand.id) return { score: -1, sharedTags: [], reason: '' };

    let sc = 0;
    const sharedTags = [];
    const sa = seed._normAuth || normKey(seed.author);
    const ca = cand._normAuth || normKey(cand.author);
    if (sa && ca && sa === ca && seed.author !== 'مؤلف غير محدد') {
      sc += 14;
    } else if (sa && ca) {
      const relSet = getRelatedAuthorSet(sa);
      if (relSet && relSet.has(ca)) sc += 16;
    }
    if (seed.seriesKey && cand.seriesKey && seed.seriesKey === cand.seriesKey) {
      sc += 34;
      if (seed.seriesPart > 0 && cand.seriesPart === seed.seriesPart + 1) sc += 18;
    }
    if (seed.dnaCluster && cand.dnaCluster && seed.dnaCluster === cand.dnaCluster) {
      sc += 14;
    }
    if (seed.subCat && cand.subCat && seed.subCat === cand.subCat) {
      sc += 9.5;
    }
    if (seed.cat && cand.cat && seed.cat === cand.cat) {
      sc += 5.5;
    }
    const seedMicro = (seed._seedMicroSet instanceof Set) ? seed._seedMicroSet : (seed._seedMicroSet = new Set(seed._normMicro || (seed.microTags || []).map(normKey)));
    const candMicro = cand.microTags || [];
    const candNormMicro = cand._normMicro || (cand._normMicro = candMicro.map(normKey));
    for (let i = 0; i < candNormMicro.length; i++) {
      if (seedMicro.has(candNormMicro[i])) {
        sc += 4.8;
        if (sharedTags.length < 3) sharedTags.push(candMicro[i]);
      }
    }
    if (seed.tags && seed.tags.length && cand.tags && cand.tags.length) {
      const seedRawTags = (seed._seedRawSet instanceof Set) ? seed._seedRawSet : (seed._seedRawSet = new Set(seed.tags.map(t => String(t).toLowerCase())));
      for (const tg of cand.tags) {
        if (seedRawTags.has(String(tg).toLowerCase())) sc += 2.6;
      }
    }
    if (seed.tone === cand.tone) sc += 2.0;

    // Cross-keyword boost on titles/descriptions (pre-split seed words, skip irrelevant vault entries on huge pools)
    if (sc >= 4.8) {
      const sw = seed._seedKw || (seed._seedKw = normKey((seed.title || '') + ' ' + (seed.desc || '')).split(' ').filter(w => w.length >= 4));
      const ct = cand._kwBlob || (cand._kwBlob = normKey((cand.title || '') + ' ' + (cand.desc || '')));
      let hits = 0;
      for (let i = 0; i < sw.length; i++) {
        if (hits >= 4) break;
        if (ct.includes(sw[i])) { sc += 1.6; hits++; }
      }
    }

    const reason = sharedTags.length
      ? ('تشابه: ' + sharedTags.slice(0, 2).join(' + '))
      : (seed.subCat && seed.subCat === cand.subCat ? cand.subCat : '');
    return { score: sc, sharedTags, reason };
  }

  function getSimilarBooks(seedBook, pool, opts) {
    if (!seedBook) return [];
    const o = opts || {};
    const limit = o.limit || 12;
    const ownedKeys = o.ownedKeys || new Set();
    const excludeKeys = o.excludeKeys || new Set();
    const profile = o.profile || null;
    const seed = enrichBook(seedBook);
    const seedCat = seed.cat || '';
    const seedSub = seed.subCat || '';
    const seedAuth = seed._normAuth || normKey(seed.author);
    const seedIsComic = !!seed.isComic;
    const bigPool = (pool && pool.length > 400);
    const seen = new Set([canonicalBookKey(seed)]);

    const ranked = [];
    for (const raw of (pool || [])) {
      if (!raw || !raw.title) continue;
      if (raw.isComic || raw.cat === 'comics_manga') continue;
      if (bigPool && raw.cat && seedCat && raw.cat !== seedCat && raw.subCat !== seedSub && raw.isComic !== seedIsComic && (!seedAuth || (raw._normAuth || '') !== seedAuth)) {
        continue;
      }
      const b = enrichBook(raw);
      const ck = canonicalBookKey(b);
      if (!ck || seen.has(ck) || excludeKeys.has(ck)) continue;
      if (o.excludeOwned && ownedKeys.has(ck)) continue;
      seen.add(ck);

      const sim = scoreBookToBook(seed, b);
      if (sim.score <= 0) continue;
      let total = sim.score;
      if (profile && profile.bookAffinity[ck] < 0) total -= 8;
      if (profile && b.cat && profile.cats[b.cat] > 0) total += Math.min(5, profile.cats[b.cat] * 0.25);
      ranked.push({
        book: b,
        score: total,
        reason: sim.reason || 'ذات صلة بالموضوع',
      });
    }
    return topKDesc(ranked, limit);
  }

  function hashRotation(str, seed) {
    if (!seed) return 0;
    let h = (Number(seed) || 1) * 2654435761;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return (((h >>> 0) % 49) - 20);
  }

  function recordImpressions(books, nowMs, opts) {
    if (!Array.isArray(books) || !books.length) return [];
    const o = opts || {};
    const now = Number(nowMs) || Date.now();
    markRecentShown(books, now);
    const imp = getImpressionsMap();
    const newlyHidden = [];
    const nativeItems = [];
    let dirty = false;

    for (const raw of books) {
      const bk = canonicalBookKey(raw);
      if (!bk) continue;
      const reason = (raw && raw._recReason) || (raw && raw._recSector) || 'topic_match';
      const rec = imp[bk] || {
        user_id: ACTIVE_USER_ID,
        book_id: bk,
        external_key: bk,
        recommendation_reason: reason,
        shown_count: 0,
        is_clicked: false,
        cooldown_until: null,
        last_shown_at: 0,
        count: 0,
        lastShownTs: 0,
        hiddenUntil: 0,
        clicked: false,
      };
      const prevTs = rec.lastShownTs || rec.last_shown_at || 0;
      if (!o.force && (now - prevTs) < MIN_IMPRESSION_GAP_MS) continue;
      const nextCount = (rec.shown_count || rec.count || 0) + 1;
      const isClicked = !!(rec.is_clicked || rec.clicked);
      rec.user_id = ACTIVE_USER_ID;
      rec.book_id = bk;
      rec.external_key = bk;
      rec.recommendation_reason = reason;
      rec.shown_count = nextCount;
      rec.count = nextCount;
      rec.is_clicked = isClicked;
      rec.clicked = isClicked;
      rec.last_shown_at = now;
      rec.lastShownTs = now;
      if (!isClicked && nextCount >= IMPRESSION_HIDE_THRESHOLD) {
        rec.cooldown_until = now + COOLDOWN_DAYS * DAY_MS;
        rec.hiddenUntil = rec.cooldown_until;
        newlyHidden.push(bk);
      }
      imp[bk] = rec;
      const bookRec = serializeBookForRel(raw);
      if (bookRec) nativeItems.push({ external_key: bk, recommendation_reason: reason, book: bookRec });
      dirty = true;
    }
    if (dirty) {
      saveImpressionsMap(imp);
      const rel = loadRelState();
      rel.recommendation_impressions = imp;
      saveRelState(rel);
    }
    const ktb = nativeBridge();
    if (ktb && ktb.recDbRecordImpressions && nativeItems.length) {
      ktb.recDbRecordImpressions(ACTIVE_USER_ID, nativeItems, now, !!o.force);
    }
    return newlyHidden;
  }

  function markBookClicked(book, nowMs) {
    const bk = canonicalBookKey(book);
    if (!bk) return;
    const now = Number(nowMs) || Date.now();
    const imp = getImpressionsMap();
    const rec = imp[bk] || { user_id: ACTIVE_USER_ID, book_id: bk, external_key: bk, recommendation_reason: 'clicked' };
    rec.user_id = ACTIVE_USER_ID;
    rec.book_id = bk;
    rec.external_key = bk;
    rec.is_clicked = true;
    rec.clicked = true;
    rec.shown_count = 0;
    rec.count = 0;
    rec.cooldown_until = null;
    rec.hiddenUntil = 0;
    rec.last_shown_at = now;
    rec.lastShownTs = now;
    rec.lastClickTs = now;
    imp[bk] = rec;
    saveImpressionsMap(imp);
    const rel = loadRelState();
    rel.recommendation_impressions = imp;
    saveRelState(rel);
    const ktb = nativeBridge();
    if (ktb && ktb.recDbMarkClicked) {
      ktb.recDbMarkClicked(ACTIVE_USER_ID, bk, now);
    }
  }

  // Computes exact relational score SUM(uta.affinity_score * bt.relevance_weight * EXP(-0.05 * age_days))
  function queryByAffinitySqlFormula(pool, opts) {
    const o = opts || {};
    const nowMs = Number(o.nowMs) || Date.now();
    const limit = Number(o.limit) || 20;
    const rel = loadRelState();
    const ubsMap = rel.user_book_status || {};
    const impMap = getImpressionsMap();

    const decayedTagMap = new Map();
    for (const [tKey, row] of Object.entries(rel.user_tag_affinity || {})) {
      if (!row || tKey === 'cat:comics_manga' || tKey === 'كوميكس' || tKey === 'مانجا') continue;
      const ageDays = Math.max(0, (nowMs - (Number(row.last_interacted_at) || nowMs)) / DAY_MS);
      const eff = (Number(row.affinity_score) || 0) * exponentialDecayFactor(ageDays);
      if (Math.abs(eff) > 0.0001) decayedTagMap.set(tKey, eff);
    }

    const out = [];
    const seen = new Set();
    for (const raw of (pool || [])) {
      if (!raw || !raw.title) continue;
      const b = enrichBook(Object.assign({}, raw));
      const bk = canonicalBookKey(b);
      if (!bk || seen.has(bk)) continue;
      seen.add(bk);

      // SQL WHERE ubs.book_id IS NULL AND (ri.cooldown_until IS NULL OR ri.cooldown_until < NOW())
      if (ubsMap[bk] && ubsMap[bk].status !== 'wishlist') continue;
      const ri = impMap[bk];
      const cdUntil = ri ? (ri.cooldown_until || ri.hiddenUntil || 0) : 0;
      if (cdUntil > nowMs && !(ri && (ri.is_clicked || ri.clicked))) continue;

      let sqlScore = 0;
      const tagsList = Array.isArray(b.weightedTags) ? b.weightedTags : computeBookTagWeights(b);
      for (const tg of tagsList) {
        const w = decayedTagMap.get(normKey(tg.name));
        if (w) sqlScore += w * tg.relevance_weight;
      }
      out.push({
        book_id: b.id || bk,
        external_key: bk,
        title: b.title,
        reading_difficulty: b.reading_difficulty || 'medium',
        final_recommendation_score: Math.round(sqlScore * 100) / 100,
        book: b,
      });
    }
    out.sort((a, b) => b.final_recommendation_score - a.final_recommendation_score);
    return out.slice(0, limit);
  }

  function getRelationalSnapshot() {
    const rel = loadRelState();
    return {
      books: Object.values(rel.books || {}),
      tags: Object.values(rel.tags || {}),
      book_tags: Object.values(rel.book_tags || {}).flat(),
      user_interactions: rel.user_interactions || [],
      user_book_status: Object.values(rel.user_book_status || {}),
      user_tag_affinity: Object.values(rel.user_tag_affinity || {}),
      recommendation_impressions: Object.values(
        (rel.recommendation_impressions && Object.keys(rel.recommendation_impressions).length)
          ? rel.recommendation_impressions
          : getImpressionsMap()
      ),
      native: nativeBridge() && nativeBridge().recDbGetState ? nativeBridge().recDbGetState(ACTIVE_USER_ID) : null,
    };
  }

  // Behavioral Sequence Momentum Tracker & Intelligent Search Intent Analyzer
  function getSequentialViews() {
    const arr = loadStore(VIEW_SEQ_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function recordSequentialView(book, nowMs) {
    if (!book || !book.title) return null;
    if (book.isComic || book.cat === 'comics_manga') return null;
    const nb = enrichBook(Object.assign({}, book));
    const bk = canonicalBookKey(nb);
    if (!bk) return null;
    const now = Number(nowMs) || Date.now();
    const list = getSequentialViews();
    const last = list[list.length - 1];
    if (last && last.bookKey === bk && (now - (last.ts || 0)) < 45000) {
      last.ts = now;
      saveStore(VIEW_SEQ_KEY, list);
      return analyzeActiveIntent(now);
    }
    list.push({
      bookKey: bk,
      title: nb.title || '',
      author: nb.author || '',
      normAuth: nb._normAuth || normKey(nb.author || ''),
      cat: nb.cat || '',
      subCat: nb.subCat || '',
      seriesKey: nb.seriesKey || '',
      seriesPart: Number(nb.seriesPart) || 0,
      dnaCluster: nb.dnaCluster || '',
      ts: now,
    });
    saveStore(VIEW_SEQ_KEY, list.slice(-18));
    return analyzeActiveIntent(now);
  }

  function getSearchIntents() {
    const arr = loadStore(SEARCH_INTENT_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  const SEMANTIC_QUERY_EXPANSIONS = [
    { re: /رعب|اشباح|مصاص|جن|كابوس|horror|ghost/i, cats: ['novels_horror_thriller'], clusters: ['horror_paranormal'], extra: ['حسن الجندي', 'أحمد خالد توفيق', 'ستيفن كينج', 'ما وراء الطبيعة'] },
    { re: /فانتازيا|خيال علمي|سحر|ممالك|تنين|ziko|fantasy|scifi/i, cats: ['scifi_fantasy'], clusters: ['arabic_fantasy_epics', 'scifi_space_epics'], extra: ['بساتين عربستان', 'أرض زيكولا', 'إيكادولي', 'كثيب', 'أسامة المسلم', 'عمرو عبد الحميد', 'حنان لاشين'] },
    { re: /تاريخ|اندلس|حضارة|مماليك|عثمان|غرناطة/i, cats: ['novels_historical', 'history_thought'], clusters: ['historical_arab_epics', 'arabic_civilization_history'], extra: ['رضوى عاشور', 'أيمن العتوم', 'جرجي زيدان', 'أمين معلوف'] },
    { re: /بوليس|تحقيق|جريمة|غموض|لغز|mystery|detective|crime/i, cats: ['mystery_classics'], clusters: ['classic_detective_mystery'], extra: ['أجاثا كريستي', 'شيرلوك هولمز', 'دان براون', 'أحمد مراد'] },
    { re: /عادات|انتاجية|تركيز|تطوير الذات|نجاح|habit|atomic|productivity/i, cats: ['psychology_habits'], clusters: ['habits_productivity'], extra: ['العادات الذرية', 'قوة العادات', 'جيمس كلير', 'ستيفن كوفي'] },
    { re: /نفس|علاقات|صحة نفسية|عقد|قلق|اكتئاب|psychology|trauma/i, cats: ['psychology_habits'], clusters: ['arabic_psych_relationships'], extra: ['محمد طه', 'يوسف الحسني', 'عماد رشاد عثمان', 'فيكتور فرانكل'] },
    { re: /تزكية|دين|سيرة|تفسير|قران|فقه|اسلام/i, cats: ['islamic_heritage'], clusters: ['islamic_spirituality'], extra: ['ابن القيم', 'الغزالي', 'الرحيق المختوم'] },
    { re: /روسي|دوستويفسكي|تولستوي|كافكا|فلسف|وجود/i, cats: ['mystery_classics', 'philosophy_wisdom'], clusters: ['russian_existential', 'power_strategy_philosophy'], extra: ['دوستويفسكي', 'تولستوي', 'نيتشه', 'ألبير كامو'] },
    { re: /برمجة|ذكاء|بايثون|تقن|code|python|software|ai/i, cats: ['tech_ai'], clusters: ['tech_programming_ai'], extra: ['algorithms', 'python', 'software'] },
    { re: /طب|تشريح|اعصاب|مخ|دماغ|neuro|medicine|anatomy/i, cats: ['medicine_neuro'], clusters: ['neuroscience_medicine'], extra: ['neuroscience', 'anatomy', 'physiology'] },
  ];

  function expandIntelligentSearchTerms(rawQuery) {
    const q = String(rawQuery || '').trim();
    const qn = normKey(q);
    if (!qn) return { terms: [], cats: [], clusters: [] };
    const extraTerms = [];
    const cats = new Set();
    const clusters = new Set();
    for (const r of SEMANTIC_QUERY_EXPANSIONS) {
      if (r.re.test(q) || r.re.test(qn)) {
        r.cats.forEach(c => cats.add(c));
        r.clusters.forEach(c => clusters.add(c));
        r.extra.forEach(e => extraTerms.push(e));
      }
    }
    for (const grp of AUTHOR_CLUSTERS) {
      const hit = grp.find(a => qn.includes(normKey(a)));
      if (hit) {
        grp.forEach(a => { if (!qn.includes(normKey(a))) extraTerms.push(a); });
        break;
      }
    }
    return {
      terms: Array.from(new Set(extraTerms)).slice(0, 8),
      cats: Array.from(cats),
      clusters: Array.from(clusters),
    };
  }

  function recordSearchIntent(rawQuery, matchedBooks, nowMs) {
    const q = String(rawQuery || '').trim();
    const qn = normKey(q);
    if (!qn || qn.length < 2) return null;
    const now = Number(nowMs) || Date.now();
    const exp = expandIntelligentSearchTerms(q);
    const catCount = {};
    const subCount = {};
    const clusterCount = {};
    const authCount = {};
    let seriesKey = '';
    const sample = Array.isArray(matchedBooks) ? matchedBooks.slice(0, 8) : [];
    for (let i = 0; i < sample.length; i++) {
      const nb = enrichBook(Object.assign({}, sample[i]));
      const w = Math.max(1, 5 - i * 0.5);
      if (nb.cat) catCount[nb.cat] = (catCount[nb.cat] || 0) + w;
      if (nb.subCat) subCount[nb.subCat] = (subCount[nb.subCat] || 0) + w;
      if (nb.dnaCluster) clusterCount[nb.dnaCluster] = (clusterCount[nb.dnaCluster] || 0) + w;
      if (nb._normAuth) authCount[nb._normAuth] = (authCount[nb._normAuth] || 0) + w;
      if (!seriesKey && nb.seriesKey) seriesKey = nb.seriesKey;
    }
    exp.cats.forEach(c => { catCount[c] = (catCount[c] || 0) + 4; });
    exp.clusters.forEach(c => { clusterCount[c] = (clusterCount[c] || 0) + 4; });

    const topKey = (m) => (Object.entries(m).sort((a, b) => b[1] - a[1])[0] || [])[0] || '';
    const ser = extractSeriesInfo(q);
    const list = getSearchIntents().filter(x => x && x.norm !== qn);
    list.push({
      q,
      norm: qn,
      tokens: qn.split(' ').filter(w => w.length >= 2).slice(0, 6),
      cat: topKey(catCount) || (exp.cats[0] || ''),
      subCat: topKey(subCount),
      dnaCluster: topKey(clusterCount) || (exp.clusters[0] || ''),
      normAuth: topKey(authCount),
      seriesKey: ser.seriesKey || seriesKey,
      ts: now,
    });
    saveStore(SEARCH_INTENT_KEY, list.slice(-14));
    return analyzeActiveIntent(now);
  }

  function analyzeActiveIntent(nowMs) {
    const now = Number(nowMs) || Date.now();
    const seq = getSequentialViews();
    const searches = getSearchIntents();
    const cats = {};
    const subCats = {};
    const series = {};
    const nextSeriesPart = {};
    const authors = {};
    const relatedAuthors = {};
    const clusters = {};
    const keywords = new Map();

    const bump = (map, k, v) => { if (k && v) map[k] = (map[k] || 0) + v; };

    // 1. Consecutive viewing streak detection (reads tail backwards)
    let streakCat = '';
    let streakCluster = '';
    let streakAuth = '';
    let streakSeries = '';
    let streakLen = 0;
    if (seq.length) {
      const latest = seq[seq.length - 1];
      let catRun = 0, clusRun = 0, authRun = 0, serRun = 0;
      for (let i = seq.length - 1; i >= Math.max(0, seq.length - 6); i--) {
        const it = seq[i];
        if (!it || (now - (it.ts || 0)) > 48 * 3600000) break;
        const hrs = Math.max(0, (now - (it.ts || now)) / 3600000);
        const recency = Math.exp(-0.07 * hrs);
        if (latest.cat && it.cat === latest.cat) catRun++;
        if (latest.dnaCluster && it.dnaCluster === latest.dnaCluster) clusRun++;
        if (latest.normAuth && it.normAuth === latest.normAuth) authRun++;
        if (latest.seriesKey && it.seriesKey === latest.seriesKey) serRun++;

        bump(cats, it.cat, 7.5 * recency);
        bump(subCats, it.subCat, 10 * recency);
        bump(clusters, it.dnaCluster, 12 * recency);
        if (it.normAuth) {
          bump(authors, it.normAuth, 14 * recency);
          const relSet = getRelatedAuthorSet(it.normAuth);
          if (relSet) relSet.forEach(ra => bump(relatedAuthors, ra, 9 * recency));
        }
        if (it.seriesKey) {
          bump(series, it.seriesKey, 20 * recency);
          if (it.seriesPart > 0) nextSeriesPart[it.seriesKey] = Math.max(nextSeriesPart[it.seriesKey] || 0, it.seriesPart + 1);
        }
        for (const w of normKey(it.title || '').split(' ')) {
          if (w.length >= 3) keywords.set(w, (keywords.get(w) || 0) + 4 * recency);
        }
      }
      if (serRun >= 1) streakSeries = latest.seriesKey;
      if (authRun >= 2) streakAuth = latest.normAuth;
      if (clusRun >= 2) streakCluster = latest.dnaCluster;
      if (catRun >= 2) streakCat = latest.cat;
      streakLen = Math.max(catRun, clusRun, authRun, serRun);
      // Supercharge active streak momentum (>= 2 consecutive similar opens)
      if (streakLen >= 2) {
        const mult = Math.min(3.2, 1 + (streakLen - 1) * 0.65);
        if (streakSeries) bump(series, streakSeries, 28 * mult);
        if (streakAuth) bump(authors, streakAuth, 22 * mult);
        if (streakCluster) bump(clusters, streakCluster, 18 * mult);
        if (streakCat) bump(cats, streakCat, 14 * mult);
      }
    }

    // 2. Search intent momentum
    for (let i = searches.length - 1; i >= Math.max(0, searches.length - 8); i--) {
      const si = searches[i];
      if (!si) continue;
      const hrs = Math.max(0, (now - (si.ts || now)) / 3600000);
      if (hrs > 72) continue;
      const w = Math.exp(-0.10 * hrs) * (i === searches.length - 1 ? 1.5 : 1.0);
      bump(cats, si.cat, 11 * w);
      bump(subCats, si.subCat, 14 * w);
      bump(clusters, si.dnaCluster, 16 * w);
      if (si.normAuth) {
        bump(authors, si.normAuth, 18 * w);
        const relSet = getRelatedAuthorSet(si.normAuth);
        if (relSet) relSet.forEach(ra => bump(relatedAuthors, ra, 11 * w));
      }
      if (si.seriesKey) bump(series, si.seriesKey, 24 * w);
      for (const tk of (si.tokens || [])) {
        if (tk && tk.length >= 2) keywords.set(tk, (keywords.get(tk) || 0) + 12 * w);
      }
    }

    const topCats = Object.entries(cats).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const topClusters = Object.entries(clusters).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const topSeries = Object.entries(series).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const topAuthors = Object.entries(authors).sort((a, b) => b[1] - a[1]).map(x => x[0]);

    return {
      cats,
      subCats,
      series,
      nextSeriesPart,
      authors,
      relatedAuthors,
      clusters,
      keywords,
      topCats,
      topClusters,
      topSeries,
      topAuthors,
      recentSearches: searches.slice(-5).map(x => x.q),
      streakLen,
      hasActiveIntent: Boolean(seq.length || searches.length),
    };
  }

  function resetAll() {
    saveStore('wq_signal_log', []);
    saveStore('wq_ratings', {});
    saveStore('wq_impressions', {});
    saveStore('wq_dismissed_books', []);
    saveStore(REL_STORE_KEY, emptyRelState());
    const ktb = nativeBridge();
    if (ktb && ktb.recDbResetUser) ktb.recDbResetUser(ACTIVE_USER_ID);
  }

  function buildHomeAllocations(params) {
    const p = params || {};
    const nowMs = Number(p.nowMs) || Date.now();
    const pool = Array.isArray(p.pool) ? p.pool : [];
    const ownedKeys = p.ownedKeys instanceof Set ? p.ownedKeys : new Set();
    const telemetryMap = p.telemetryMap || {};
    const likedBooks = Array.isArray(p.likedBooks) ? p.likedBooks : [];
    const bookmarks = Array.isArray(p.bookmarks) ? p.bookmarks : [];
    const matchesPref = typeof p.matchesPref === 'function' ? p.matchesPref : (() => true);
    const fameFn = typeof p.fameFn === 'function' ? p.fameFn : (b => Number(b.fame || 70));
    const timeCtx = getReadingTimeContext(p.timeMode || 'auto', new Date(nowMs));
    const rot = Number(p.rotation) || 0;
    const prefLength = (p.prefLength === 'short' || p.prefLength === 'long')
      ? p.prefLength
      : (typeof localStorage !== 'undefined' && (localStorage.getItem('wq_pref_length') === 'short' || localStorage.getItem('wq_pref_length') === 'long')
        ? localStorage.getItem('wq_pref_length') : 'all');

    // 1. Complete set of completed / negatively-rated / cooled-down books to exclude from suggestions
    const completedKeys = new Set();
    for (const raw of Object.values(telemetryMap)) {
      if (!raw) continue;
      const rp = Number(raw.maxPct != null ? raw.maxPct : raw.pct) || 0;
      const mp = rp > 1 ? (rp / 100) : rp;
      if (mp >= 0.80) completedKeys.add(canonicalBookKey(raw.title || raw.uri || ''));
    }
    for (const s of getSignalLog()) {
      if (s && s.signalType === 'complete' && s.bookKey) completedKeys.add(s.bookKey);
    }
    const ratings = getRatingsMap();
    const dismissed = getDismissedSet();
    const impressions = getImpressionsMap();
    const recentShown = getRecentShownMap();
    const rel = loadRelState();
    const ubsMap = rel.user_book_status || {};
    const shelfMap = p.shelfMap && typeof p.shelfMap === 'object' ? p.shelfMap : {};
    const readProgressMap = p.readProgressMap && typeof p.readProgressMap === 'object' ? p.readProgressMap : {};

    const readShelfIds = new Set();
    const shelfBookAnchors = [];
    for (const [bid, sh] of Object.entries(shelfMap)) {
      if (sh === 'read') readShelfIds.add(bid);
    }
    for (const raw of pool) {
      if (!raw || !raw.id) continue;
      if (shelfMap[raw.id] === 'reading' || shelfMap[raw.id] === 'read' || shelfMap[raw.id] === 'want') {
        shelfBookAnchors.push(raw);
      }
      const ck = canonicalBookKey(raw);
      if (readShelfIds.has(raw.id) && ck) completedKeys.add(ck);
    }
    for (const k of Object.keys(readProgressMap)) {
      const rp = readProgressMap[k];
      if (rp && Number(rp.pct || 0) >= 85 && rp.title) completedKeys.add(canonicalBookKey(rp.title));
    }

    const profile = buildDecayedProfile(p.baseTasteSeed, p.prefCats, likedBooks, bookmarks, ownedKeys, nowMs);
    const activeIntent = analyzeActiveIntent(nowMs);
    const anchorPool = [...likedBooks, ...bookmarks, ...shelfBookAnchors];
    const cohorts = matchReaderCohorts(profile, anchorPool);

    // Build rich personal anchor signals: next-in-series, favorite authors, related authors, and DNA clusters
    const maxSeriesPartSeen = new Map();
    const favAuthorNames = new Map();
    const relatedFavAuthorSet = new Set();
    const favDnaClusters = new Map();
    const addPersonalAnchor = (b, weight) => {
      if (!b) return;
      const eb = enrichBook(b);
      if (eb.seriesKey) {
        const pt = Number(eb.seriesPart || 0);
        const curMax = maxSeriesPartSeen.get(eb.seriesKey) || 0;
        if (pt >= curMax) maxSeriesPartSeen.set(eb.seriesKey, pt);
      }
      if (eb.author) {
        const na = normKey(eb.author);
        if (na && na !== 'مؤلف غير محدد') {
          favAuthorNames.set(na, (favAuthorNames.get(na) || 0) + weight);
          const relSet = getRelatedAuthorSet(eb.author);
          if (relSet) relSet.forEach(ra => relatedFavAuthorSet.add(ra));
        }
      }
      if (eb.dnaCluster) {
        favDnaClusters.set(eb.dnaCluster, (favDnaClusters.get(eb.dnaCluster) || 0) + weight);
      }
    };
    likedBooks.forEach(b => addPersonalAnchor(b, 2));
    bookmarks.forEach(b => addPersonalAnchor(b, 1.5));
    shelfBookAnchors.forEach(b => addPersonalAnchor(b, shelfMap[b.id] === 'reading' ? 2 : 1.5));
    for (const [k, raw] of Object.entries(telemetryMap)) {
      if (!raw || (!raw.seriesKey && !raw.title)) continue;
      const sInfo = extractSeriesInfo(raw.title || '');
      if (sInfo.seriesKey) {
        const curMax = maxSeriesPartSeen.get(sInfo.seriesKey) || 0;
        if (sInfo.seriesPart >= curMax) maxSeriesPartSeen.set(sInfo.seriesKey, sInfo.seriesPart);
      }
    }

    // Build collaborative lookup map: bookId -> cohort info
    const collabBoostMap = new Map();
    for (const chInfo of cohorts) {
      for (const bid of (chInfo.cohort.books || [])) {
        if (!collabBoostMap.has(bid)) {
          collabBoostMap.set(bid, {
            cohortLabel: chInfo.cohort.label,
            simPct: chInfo.simPct,
            score: 14 * (chInfo.simPct / 100),
          });
        }
      }
    }

    // Deduplicate candidate universe and apply eligibility filtering
    const seenKeys = new Set();
    const candidates = [];
    const ownedOrCooldownSkipped = [];

    for (const raw of pool) {
      if (!raw || !raw.title) continue;
      const b = enrichBook(raw);
      if (!matchesPref(b)) continue;
      const ck = canonicalBookKey(b);
      if (!ck || seenKeys.has(ck)) continue;
      seenKeys.add(ck);

      const ubsRow = ubsMap[ck];
      const inUbs = !!(ubsRow && ubsRow.status !== 'wishlist');
      const isOwned = ownedKeys.has(ck);
      const isCompleted = completedKeys.has(ck);
      const isDismissed = dismissed.has(ck) || (Number(ratings[ck] || 0) > 0 && Number(ratings[ck] || 0) <= 2);
      const impRec = impressions[ck];
      const cdUntil = impRec ? (impRec.cooldown_until || impRec.hiddenUntil || 0) : 0;
      const inCooldown = !!(cdUntil && cdUntil > nowMs && !(impRec && (impRec.is_clicked || impRec.clicked)));

      if (isDismissed) continue;
      if (inUbs || isOwned || isCompleted || inCooldown) {
        ownedOrCooldownSkipped.push(b);
        continue;
      }
      candidates.push(b);
    }

    // Fallback safety only if candidate list is nearly empty (so UI never goes blank)
    const activeCandidates = candidates.length >= 12 ? candidates : [...candidates, ...ownedOrCooldownSkipped.slice(0, 20)];

    // Score each candidate for:
    //  (A) 70% Personal Hybrid (Content + Collaborative Cohorts + Time Context)
    //  (B) 20% Horizon Expansion (Cross-Domain Bridges outside user's #1 subCat)
    //  (C) 10% Trending & Fresh Discovery
    const primaryCat = (profile.rankedCats[0] && profile.rankedCats[0][0]) || 'psychology_habits';
    const primarySub = (profile.rankedSubCats[0] && profile.rankedSubCats[0][0]) || '';
    const bridges = (getCats().CROSS_DOMAIN_BRIDGES || {})[primaryCat] || [];

    const scoredPersonal = [];
    const scoredHorizon = [];
    const scoredExplore = [];

    const catNameMap = Object.fromEntries(((getCats().CATEGORIES || [])).map(c => [c.id, c.name]));
    const hasProfileAuthors = Object.keys(profile.authors || {}).length > 0;
    const hasProfileMicro = Object.keys(profile.microTags || {}).length > 0;
    const hasDecayedTags = Object.keys(profile.decayedTagWeights || {}).length > 0;
    const hasBookAffinity = Object.keys(profile.bookAffinity || {}).length > 0;
    const preBridges = bridges.map(br => ({
      targetCat: br.targetCat,
      reason: br.reason,
      normTags: (br.targetTags || []).map(normKey),
    }));

    for (let bi = 0; bi < activeCandidates.length; bi++) {
      const b = activeCandidates[bi];
      const ck = b._canonKey || canonicalBookKey(b);
      const fam = fameFn(b);
      const timeSc = scoreBookForTimeContext(b, timeCtx);
      const jitter = hashRotation(b.id || ck, rot);
      const shownTs = Number(recentShown[ck] || 0);
      const ageHours = shownTs > 0 ? Math.max(0, (nowMs - shownTs) / 3600000) : 9999;
      const freshPenalty = ageHours < 24 ? -44 : (ageHours < 168 ? -24 : (ageHours < 504 ? -10 : 0));

      // Content score from decayed profile
      let contentSc = 0;
      if (b.cat && profile.cats[b.cat]) contentSc += profile.cats[b.cat] * 1.45;
      if (b.subCat && profile.subCats[b.subCat]) contentSc += profile.subCats[b.subCat] * 1.85;
      if (hasProfileAuthors && b.author) {
        const ca = b._normAuth || (b._normAuth = normKey(b.author));
        if (ca && profile.authors[ca]) contentSc += profile.authors[ca] * 1.9;
      }
      let matchedTag = '';
      let bestTagW = 0;
      if (hasProfileMicro) {
        const mTags = b.microTags || [];
        const nmTagsArr = b._normMicro || (b._normMicro = mTags.map(normKey));
        for (let i = 0; i < nmTagsArr.length; i++) {
          const w = profile.microTags[nmTagsArr[i]] || 0;
          if (w) {
            contentSc += w * 0.95;
            const tg = mTags[i];
            if (w > bestTagW && /[\u0600-\u06FF]/.test(tg)) { bestTagW = w; matchedTag = tg; }
          }
        }
        const rTags = b.tags || [];
        if (rTags.length) {
          const nrTags = b._normRawTags || (b._normRawTags = rTags.map(normKey));
          for (let i = 0; i < nrTags.length; i++) {
            const w = profile.microTags[nrTags[i]] || 0;
            if (w) {
              contentSc += w * 0.95;
              const tg = rTags[i];
              if (w > bestTagW && /[\u0600-\u06FF]/.test(tg)) { bestTagW = w; matchedTag = tg; }
            }
          }
        }
      }
      if (hasBookAffinity && profile.bookAffinity[ck] < 0) contentSc += profile.bookAffinity[ck] * 3.0;
      if (hasDecayedTags && (!b._fromVault || (b.cat && profile.cats[b.cat]) || (b.subCat && profile.subCats[b.subCat]))) {
        let relTagScore = 0;
        const wTags = Array.isArray(b.weightedTags) ? b.weightedTags : (b.weightedTags = computeBookTagWeights(b));
        for (let i = 0; i < wTags.length; i++) {
          const tg = wTags[i];
          const tw = profile.decayedTagWeights[tg._nk || (tg._nk = normKey(tg.name))] || 0;
          if (tw) relTagScore += tw * tg.relevance_weight;
        }
        contentSc += relTagScore * 0.65;
      }

      // Collaborative cohort score
      const col = collabBoostMap.size ? collabBoostMap.get(b.id) : null;
      const collabSc = col ? col.score : 0;

      const bPages = Number(b.pages) || 260;
      const lenSc = prefLength === 'short'
        ? (bPages < 250 ? 22 : -15)
        : (prefLength === 'long' ? (bPages >= 250 ? 18 : -13) : 0);

      // Super-intelligent behavioral sequence + search intent boost
      let intentSc = 0;
      if (activeIntent && activeIntent.hasActiveIntent) {
        if (b.seriesKey && activeIntent.series[b.seriesKey]) {
          intentSc += activeIntent.series[b.seriesKey] * 1.4;
          const wantedPart = activeIntent.nextSeriesPart[b.seriesKey] || 0;
          if (wantedPart > 0 && Number(b.seriesPart) === wantedPart) intentSc += 26;
        }
        const naB = b._normAuth || (b._normAuth = normKey(b.author || ''));
        if (naB && activeIntent.authors[naB]) intentSc += activeIntent.authors[naB] * 1.3;
        else if (naB && activeIntent.relatedAuthors[naB]) intentSc += activeIntent.relatedAuthors[naB] * 1.05;
        if (b.dnaCluster && activeIntent.clusters[b.dnaCluster]) intentSc += activeIntent.clusters[b.dnaCluster] * 1.15;
        if (b.subCat && activeIntent.subCats[b.subCat]) intentSc += activeIntent.subCats[b.subCat] * 0.9;
        if (b.cat && activeIntent.cats[b.cat]) intentSc += activeIntent.cats[b.cat] * 0.7;
        if (activeIntent.keywords && activeIntent.keywords.size) {
          const ntB = b._kwTitle || (b._kwTitle = normKey(b.title || ''));
          activeIntent.keywords.forEach((kwWeight, kw) => {
            if (kw.length >= 3 && ntB.includes(kw)) intentSc += Math.min(28, kwWeight * 1.1);
          });
        }
      }

      // Direct personal anchors boost: next-in-series, favorite author unread work, related author, DNA cluster
      let anchorSc = 0;
      let anchorReason = '';
      if (b.seriesKey && maxSeriesPartSeen.has(b.seriesKey)) {
        const seenPart = maxSeriesPartSeen.get(b.seriesKey) || 0;
        const bPart = Number(b.seriesPart || 0);
        if (seenPart > 0 && bPart === seenPart + 1) {
          anchorSc += 34;
          anchorReason = 'الجزء التالي من سلسلتك 📖';
        } else if (bPart > seenPart) {
          anchorSc += 20;
          anchorReason = 'تتمة سلسلة تهتم بها';
        }
      }
      const naPersonal = b._normAuth || (b._normAuth = normKey(b.author || ''));
      if (naPersonal && favAuthorNames.has(naPersonal)) {
        anchorSc += Math.min(28, 18 + favAuthorNames.get(naPersonal) * 2);
        if (!anchorReason && b.author && b.author !== 'مؤلف غير محدد') anchorReason = 'عمل آخر لـ ' + b.author;
      } else if (naPersonal && relatedFavAuthorSet.has(naPersonal)) {
        anchorSc += 13;
        if (!anchorReason) anchorReason = 'يناسب قراءاتك في هذا الأسلوب';
      }
      if (b.dnaCluster && favDnaClusters.has(b.dnaCluster)) {
        anchorSc += Math.min(16, 8 + favDnaClusters.get(b.dnaCluster) * 2);
      }

      const personalTotal = contentSc + intentSc + anchorSc + collabSc + timeSc * 0.75 + lenSc + fam * 0.35 + jitter + freshPenalty;
      let pReason = '';
      if (anchorReason) pReason = anchorReason;
      else if (col) pReason = 'قرّاء يشبهونك • تشابه ' + col.simPct + '%';
      else if (prefLength === 'short' && bPages < 250) pReason = 'كتاب قصير (' + bPages + ' صفحة)';
      else if (prefLength === 'long' && bPages >= 250) pReason = 'عمل معمّق (' + bPages + ' صفحة)';
      else if (timeCtx.mode === 'morning' && b.tone === 'light' && b.pages <= 240) pReason = 'مناسب للصباح والمواصلات';
      else if (timeCtx.mode === 'evening' && b.tone === 'deep') pReason = 'قراءة مسائية عميقة';
      else if (matchedTag) pReason = 'اهتمامك بـ: ' + matchedTag;
      else if (catNameMap[b.cat]) pReason = 'على ذوقك: ' + catNameMap[b.cat];

      scoredPersonal.push({ book: b, score: personalTotal, reason: pReason, sector: 'personal' });

      // Cross-Domain Horizon (20%): books matching bridges AND differing from primarySub
      let hScore = 0;
      let hReason = '';
      const nmTags = b._normMicro || (b._normMicro = (b.microTags || []).map(normKey));
      for (let i = 0; i < preBridges.length; i++) {
        const br = preBridges[i];
        if (b.cat === br.targetCat) {
          hScore += 16;
          hReason = br.reason;
        }
        for (let j = 0; j < br.normTags.length; j++) {
          if (nmTags.includes(br.normTags[j])) {
            hScore += 8;
            if (!hReason) hReason = br.reason;
          }
        }
      }
      if (hScore > 0 && b.subCat !== primarySub) {
        const accessibleBoost = (b.tone === 'academic' && primaryCat !== 'medicine_neuro' && primaryCat !== 'tech_ai') ? -9 : 5;
        scoredHorizon.push({
          book: b,
          score: hScore + accessibleBoost + timeSc * 0.45 + lenSc * 0.65 + fam * 0.4 + jitter + freshPenalty,
          reason: hReason || 'توسيع آفاق معرفية جديدة',
          sector: 'horizon',
        });
      }

      // Explore & Weekly Trending (10%): strong fame + novelty outside #1 category
      const noveltyBonus = b.cat !== primaryCat ? 14 : 0;
      const eReason = 'الأكثر رواجاً' + (catNameMap[b.cat] ? ' • ' + catNameMap[b.cat] : '');
      scoredExplore.push({
        book: b,
        score: fam * 1.15 + noveltyBonus + timeSc * 0.25 + lenSc * 0.6 + jitter + freshPenalty,
        reason: eReason,
        sector: 'explore',
      });
    }

    const topPersonal = topKDesc(scoredPersonal, 420);
    const topHorizon = topKDesc(scoredHorizon, 220);
    const topExplore = topKDesc(scoredExplore, 220);

    // Partition cleanly without duplicate cards across 70 / 20 / 10 shelves + enforce author diversity
    const used = new Set();
    const GENERIC_AUTH_KEYS = new Set(['', 'مؤلف عربي', 'classic author', 'مؤلف غير محدد', 'أرشيف الكتب العربية', 'internet archive', 'مجلة الكتب العربية', 'ysk comics', 'ysk comics عربي']);
    const takeUnique = (arr, limit, maxPerAuthor) => {
      const out = [];
      const authCount = new Map();
      const cap = maxPerAuthor || 3;
      for (const item of arr) {
        const ck = canonicalBookKey(item.book);
        if (used.has(ck)) continue;
        const na = normKey(item.book.author);
        if (na && !GENERIC_AUTH_KEYS.has(na) && (authCount.get(na) || 0) >= cap) continue;
        used.add(ck);
        if (na && !GENERIC_AUTH_KEYS.has(na)) authCount.set(na, (authCount.get(na) || 0) + 1);
        out.push(Object.assign({}, item.book, { _recReason: item.reason, _recSector: item.sector }));
        if (out.length >= limit) break;
      }
      return out;
    };

    const interleaveLengthRatio = (arr) => {
      if (!Array.isArray(arr) || !arr.length) return arr || [];
      if (prefLength !== 'short' && prefLength !== 'long') return arr;
      const isMatch = (b) => {
        const pg = Number(b && b.pages) || 260;
        return prefLength === 'short' ? (pg < 250) : (pg >= 250);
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
    };

    // Total shelf budget = 40 -> exact 70% = 28 cards, 20% = 8 cards, 10% = 4 cards
    const personal70 = interleaveLengthRatio(takeUnique(topPersonal, 28, 2));
    const horizon20 = interleaveLengthRatio(takeUnique(topHorizon, 8, 1));
    const explore10 = interleaveLengthRatio(takeUnique(topExplore, 4, 1));

    // O(1)-pointer interleaved 70 / 20 / 10 feed (avoid slow O(N^2) Array.shift across 12,000+ books)
    const feed70Slice = topPersonal.slice(0, 140);
    const feed20Slice = topHorizon.slice(0, 80);
    const feed10Slice = topExplore.slice(0, 80);
    const combinedFeedRaw = [];
    const seenFeed = new Set();
    const feedAuthCount = new Map();
    const ptrs = { p: 0, h: 0, e: 0 };
    const pullNext = (slice, keyName, sectorName, capAuth) => {
      while (ptrs[keyName] < slice.length) {
        const entry = slice[ptrs[keyName]++];
        const cand = entry && entry.book;
        if (!cand) continue;
        const ck = canonicalBookKey(cand);
        if (!ck || seenFeed.has(ck)) continue;
        const na = normKey(cand.author);
        if (capAuth && na && !GENERIC_AUTH_KEYS.has(na) && (feedAuthCount.get(na) || 0) >= capAuth) continue;
        seenFeed.add(ck);
        if (na && !GENERIC_AUTH_KEYS.has(na)) feedAuthCount.set(na, (feedAuthCount.get(na) || 0) + 1);
        return Object.assign({}, cand, { _recReason: entry.reason, _recSector: sectorName });
      }
      return null;
    };
    while (combinedFeedRaw.length < 180 && (ptrs.p < feed70Slice.length || ptrs.h < feed20Slice.length || ptrs.e < feed10Slice.length)) {
      let pushed = false;
      for (let i = 0; i < 7 && combinedFeedRaw.length < 180; i++) { const x = pullNext(feed70Slice, 'p', 'personal', 3); if (x) { combinedFeedRaw.push(x); pushed = true; } }
      for (let i = 0; i < 2 && combinedFeedRaw.length < 180; i++) { const x = pullNext(feed20Slice, 'h', 'horizon', 2); if (x) { combinedFeedRaw.push(x); pushed = true; } }
      for (let i = 0; i < 1 && combinedFeedRaw.length < 180; i++) { const x = pullNext(feed10Slice, 'e', 'explore', 2); if (x) { combinedFeedRaw.push(x); pushed = true; } }
      if (!pushed) break;
    }
    const combinedFeed = interleaveLengthRatio(combinedFeedRaw);

    // Dynamic reason headers
    const topRecentTitle = profile.recentSources[0] ? profile.recentSources[0].title.split('—')[0].trim() : '';
    const primaryCatName = catNameMap[primaryCat] || 'الكتب المختارة';
    const topCohort = cohorts[0] || null;
    const personalSubtitle = topRecentTitle
      ? ('مبنية على قراءاتك وتحميلاتك الأخيرة (' + topRecentTitle.slice(0, 28) + ')' + (topCohort ? (' + ' + topCohort.cohort.label) : ''))
      : ('مزيج المحتوى المتشابه مع قرّاء يشبهونك في ' + primaryCatName);

    const bridgeReason = (bridges[0] && bridges[0].reason) || 'كتب متقاطعة معرفياً مع مجال اهتمامك لكسر الروتين';

    return {
      profile,
      activeIntent,
      cohorts,
      timeCtx,
      personal70,
      horizon20,
      explore10,
      personalFull: interleaveLengthRatio(feed70Slice.slice(0, 120).map(x => Object.assign({}, x.book, { _recReason: x.reason, _recSector: 'personal' }))),
      horizonFull: interleaveLengthRatio(feed20Slice.slice(0, 120).map(x => Object.assign({}, x.book, { _recReason: x.reason, _recSector: 'horizon' }))),
      exploreFull: interleaveLengthRatio(feed10Slice.slice(0, 120).map(x => Object.assign({}, x.book, { _recReason: x.reason, _recSector: 'explore' }))),
      combinedFeed,
      personalSubtitle,
      horizonSubtitle: bridgeReason,
      exploreSubtitle: 'الأكثر تحميلاً وقراءة لتجديد الاكتشاف',
      heroBook: personal70[0] || activeCandidates[0] || null,
    };
  }

  window.KOTOB_RECOMMENDER = {
    SIGNAL_WEIGHTS,
    ACTION_TYPE_MAP,
    DECAY_LAMBDA,
    TONE_LABELS,
    canonicalBookKey,
    normKey,
    formatReadTime,
    computeBookTagWeights,
    exponentialDecayFactor,
    enrichBook,
    syncCatalogToNativeDb,
    upsertUserBookStatus,
    getSignalLog,
    recordSignal,
    removeSignalsByDedupe,
    syncFavoriteSignal,
    setBookRating,
    getBookRating,
    getRatingsMap,
    dismissRecommendation,
    ingestReaderTelemetry,
    recordSequentialView,
    recordSearchIntent,
    analyzeActiveIntent,
    expandIntelligentSearchTerms,
    getRelatedAuthorSet,
    buildDecayedProfile,
    matchReaderCohorts,
    getReadingTimeContext,
    scoreBookForTimeContext,
    scoreBookToBook,
    getSimilarBooks,
    recordImpressions,
    markBookClicked,
    getImpressionsMap,
    queryByAffinitySqlFormula,
    getRelationalSnapshot,
    resetAll,
    buildHomeAllocations,
  };
})();
