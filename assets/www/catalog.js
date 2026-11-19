/* Curated Book Catalog for Kotob Pro — Personalized for your Tablet Reading Profile */
(function () {
  const CATEGORIES = [
  {
    "id": "all",
    "name": "الكل",
    "sub": "كل التصنيفات والتخصصات",
    "iconKey": "grid",
    "query": "",
    "arQuery": "الأدب وعلم النفس",
    "enSubject": "fiction",
    "enQuery": "bestsellers",
    "foulaSlug": "literature"
  },
  {
    "id": "mystery_classics",
    "name": "الغموض والكلاسيكيات",
    "sub": "بوليسية، غموض وروائع عالمية",
    "iconKey": "compass",
    "query": "Agatha Christie Sherlock Holmes",
    "arQuery": "أجاثا كريستي",
    "enSubject": "mystery_and_detective_stories",
    "enQuery": "Sherlock Holmes",
    "foulaSlug": "novels"
  },
  {
    "id": "psychology_habits",
    "name": "علم النفس والتأثير",
    "sub": "وعي ذاتي، عادات وصحة نفسية",
    "iconKey": "brain",
    "query": "psychology persuasion habits",
    "arQuery": "علم النفس",
    "enSubject": "psychology",
    "enQuery": "cognitive psychology",
    "foulaSlug": "psychology"
  },
  {
    "id": "medicine_neuro",
    "name": "الطب والأعصاب",
    "sub": "تشريح، أعصاب ومراجع إكلينيكية",
    "iconKey": "heartPulse",
    "query": "anatomy physiology neuroscience",
    "arQuery": "الطب والتشريح",
    "enSubject": "medicine",
    "enQuery": "clinical anatomy",
    "foulaSlug": "medical"
  },
  {
    "id": "marketing_strategy",
    "name": "التسويق والاستراتيجية",
    "sub": "تسويق، قيادة وإدارة أعمال",
    "iconKey": "briefcase",
    "query": "marketing strategy business",
    "arQuery": "التسويق والإدارة",
    "enSubject": "marketing",
    "enQuery": "business strategy",
    "foulaSlug": "business"
  },
  {
    "id": "arabic_novels",
    "name": "الأدب والرواية العربية",
    "sub": "روايات عربية، بلاغة وتراث",
    "iconKey": "feather",
    "query": "أحمد خالد توفيق نجيب محفوظ",
    "arQuery": "روايات عربية",
    "enSubject": "arabic_fiction",
    "enQuery": "Naguib Mahfouz",
    "foulaSlug": "arabic_literature"
  },
  {
    "id": "languages_skills",
    "name": "اللغات والمهارات",
    "sub": "تعلّم الألمانية واللغات الحية",
    "iconKey": "languages",
    "query": "German grammar learning",
    "arQuery": "تعلم الألمانية",
    "enSubject": "german_language",
    "enQuery": "German grammar",
    "foulaSlug": "languages"
  },
  {
    "id": "history_thought",
    "name": "التاريخ والفكر والسير",
    "sub": "فكر، فلسفة وتاريخ الحضارات",
    "iconKey": "scroll",
    "query": "world history philosophy",
    "arQuery": "تاريخ وفلسفة",
    "enSubject": "philosophy",
    "enQuery": "world history",
    "foulaSlug": "history"
  },
  {
    "id": "tech_ai",
    "name": "البرمجة والذكاء",
    "sub": "برمجة، ذكاء اصطناعي وهندسة",
    "iconKey": "code",
    "query": "Python algorithms software",
    "arQuery": "البرمجة",
    "enSubject": "computer_science",
    "enQuery": "Clean Code Python",
    "foulaSlug": "technology"
  }
];

  const TABLET_TASTE_SEED = {
  "cats": {
    "mystery_classics": 4.5,
    "psychology_habits": 4,
    "medicine_neuro": 3.5,
    "marketing_strategy": 2.8,
    "arabic_novels": 3.2
  },
  "tags": {
    "mystery": 3.5,
    "detective": 3.2,
    "classic": 3,
    "dystopia": 2.8,
    "psychology": 3.4,
    "persuasion": 2.8,
    "medicine": 3,
    "neuroscience": 2.6,
    "marketing": 2.5,
    "strategy": 2.2,
    "philosophy": 2
  },
  "authors": {
    "Agatha Christie": 2.5,
    "Arthur Conan Doyle": 2.5,
    "Keigo Higashino": 2.4,
    "Fyodor Dostoevsky": 2.4,
    "Daniel Kahneman": 2.2,
    "Robert Cialdini": 2,
    "أحمد خالد توفيق": 2.4
  }
};

  const CURATED = [
  {
    "id": "cur_duhigg_power_of_habit",
    "title": "قوة العادات — The Power of Habit",
    "author": "Charles Duhigg",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "قوة العادات تشارلز دويج The Power of Habit",
    "tags": [
      "habits",
      "psychology",
      "productivity",
      "behavior",
      "brain",
      "arabic"
    ],
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي",
      "علم نفس عملي"
    ],
    "tone": "light",
    "pages": 371,
    "fame": 98,
    "desc": "كيف تتشكل العادات داخل الدماغ وكيف تغيّر حلقة الإشارة والروتين والمكافأة في حياتك وعملك.",
    "toneLabel": "خفيف وسريع",
    "avgMinutes": 427
  },
  {
    "id": "cur_higashino_suspect_x",
    "title": "إخلاص المشتبه س — The Devotion of Suspect X",
    "author": "Keigo Higashino",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "",
    "query": "إخلاص المشتبه س كيجو هيغاشينو Devotion of Suspect X",
    "tags": [
      "mystery",
      "detective",
      "japanese",
      "thriller",
      "crime"
    ],
    "desc": "قمة ألغاز كيجو هيغاشينو النفسية — تكمّل شغفك بعد \"جلسة قهوة\" بتحدّي ذكاء بين فيزيائي وعبقري رياضيات.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 368,
    "avgMinutes": 423,
    "fame": 92
  },
  {
    "id": "cur_christie_ackroyd",
    "title": "مقتل روجر أكرويد — The Murder of Roger Ackroyd",
    "author": "Agatha Christie",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf",
    "cover": "https://archive.org/services/img/elshandawily5516",
    "query": "مقتل روجر أكرويد أجاثا كريستي",
    "tags": [
      "mystery",
      "detective",
      "classic",
      "crime",
      "poirot"
    ],
    "desc": "أشهر ألغاز أجاثا كريستي بقلب السرد البوليسي؛ تناسب من استمتع بـ \"ثم لم يبق أحد\" و\"جريمة في قطار الشرق\".",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 288,
    "avgMinutes": 331,
    "fame": 92
  },
  {
    "id": "cur_michaelides_silent",
    "title": "المريضة الصامتة — The Silent Patient",
    "author": "Alex Michaelides",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/kutub-pdf.net_202010",
    "query": "المريضة الصامتة Silent Patient Alex Michaelides",
    "tags": [
      "mystery",
      "psychology",
      "thriller",
      "crime"
    ],
    "desc": "مزيج أخّاذ بين التحليل النفسي ولغز جريمة صامتة لا تنطق بطلتها بكلمة واحدة.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 336,
    "avgMinutes": 386,
    "fame": 92
  },
  {
    "id": "cur_doyle_baskervilles",
    "title": "كلب آل باسكرفيل — The Hound of the Baskervilles",
    "author": "Arthur Conan Doyle",
    "lang": "en",
    "cat": "mystery_classics",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/olid/OL24364628M-M.jpg?default=false",
    "query": "The Hound of the Baskervilles Arthur Conan Doyle كلب آل باسكرفيل",
    "tags": [
      "mystery",
      "detective",
      "classic",
      "holmes"
    ],
    "desc": "أعظم روايات شيرلوك هولمز الطويلة وأكثرها توتراً وضبابية بين المستنقعات الإنجليزية.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 358,
    "avgMinutes": 412,
    "fame": 78
  },
  {
    "id": "cur_dostoevsky_karamazov",
    "title": "الإخوة كارامازوف — The Brothers Karamazov",
    "author": "Fyodor Dostoevsky",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/07/db/97/07db9797-d9be-2651-1773-eb246c9f1c97/1046246839.jpg/400x400bb.jpg",
    "query": "الإخوة كارامازوف دوستويفسكي",
    "tags": [
      "classic",
      "philosophy",
      "psychology",
      "crime",
      "russian"
    ],
    "desc": "ذروة الغوص الإنساني والنفسي عند دوستويفسكي بعد \"الجريمة والعقاب\": جريمة وضمير وإيمان.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 880,
    "avgMinutes": 1012,
    "fame": 92
  },
  {
    "id": "cur_huxley_brave_new",
    "title": "عالم جديد شجاع — Brave New World",
    "author": "Aldous Huxley",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/elshandawily4147",
    "query": "عالم جديد شجاع ألدوس هكسلي Brave New World",
    "tags": [
      "dystopia",
      "classic",
      "philosophy",
      "psychology"
    ],
    "desc": "الوجه الآخر المقابل لـ \"1984\": ديستوبيا تسيطر على البشر بالمتعة والتخدير لا بالقمع.",
    "subCat": "الرواية العالمية - ديستوبيا وفلسفة",
    "microTags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "أدب سياسي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 354,
    "avgMinutes": 478,
    "fame": 78
  },
  {
    "id": "cur_orwell_animal_farm",
    "title": "مزرعة الحيوان — Animal Farm",
    "author": "George Orwell",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/d9/d2/d7/d9d2d72e-73fa-829d-927a-364c59f35f34/1048937849.jpg/400x400bb.jpg",
    "query": "مزرعة الحيوان جورج أورويل Animal Farm",
    "tags": [
      "dystopia",
      "classic",
      "politics"
    ],
    "desc": "أمثولة سياسية لاذعة المكملة لروح \"1984\" في رصد تحوّل الشعارات إلى استبداد.",
    "subCat": "الرواية العالمية - ديستوبيا وفلسفة",
    "microTags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "أدب سياسي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 144,
    "avgMinutes": 194,
    "fame": 92
  },
  {
    "id": "cur_kafka_trial",
    "title": "المحاكمة — The Trial",
    "author": "Franz Kafka",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/bc/9e/82/bc9e8252-4ee8-3418-057d-c863be85b4ec/1046248421.jpg/400x400bb.jpg",
    "query": "المحاكمة فرانتس كافكا The Trial",
    "tags": [
      "classic",
      "philosophy",
      "dystopia",
      "psychology"
    ],
    "desc": "امتداد عبثي وجودي قريب من أجواء ألبير كامو \"الغريب\" وخوسيه ساراماجو \"العمى\".",
    "subCat": "الرواية العالمية - ديستوبيا وفلسفة",
    "microTags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "أدب سياسي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 410,
    "avgMinutes": 554,
    "fame": 78
  },
  {
    "id": "cur_zafon_shadow_wind",
    "title": "ظل الريح — The Shadow of the Wind",
    "author": "Carlos Ruiz Zafón",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/elshandawily4502",
    "query": "ظل الريح كارلوس زافون",
    "tags": [
      "mystery",
      "classic",
      "literature"
    ],
    "desc": "رسالة حب ساحرة للكتب والغموض في برشلونة؛ رواية تسحبك من أول صفحة للثالثة فجراً.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 407,
    "avgMinutes": 468,
    "fame": 78
  },
  {
    "id": "cur_kahneman_noise",
    "title": "ضجيج: عيب في الحكم البشري — Noise",
    "author": "Daniel Kahneman",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "Noise Daniel Kahneman ضجيج كانمان",
    "tags": [
      "psychology",
      "behavior",
      "thinking",
      "decision"
    ],
    "desc": "العمل التالي لمؤلف \"التفكير السريع والبطيء\" عن تباين أحكام الأطباء والقضاة والقرارات اليومية.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 464,
    "avgMinutes": 626,
    "fame": 92
  },
  {
    "id": "cur_clear_atomic_habits",
    "title": "العادات الذرية — Atomic Habits",
    "author": "James Clear",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/d9/36/9c/d9369cf8-bfee-682c-65a8-e6f6ba6419db/1063251902.jpg/400x400bb.jpg",
    "query": "العادات الذرية Atomic Habits James Clear",
    "tags": [
      "psychology",
      "habits",
      "productivity",
      "behavior"
    ],
    "desc": "الكتاب الأكثر عملية في هندسة العادات الصغيرة وبناء نظام يومي يغلب الاعتماد على الحماس المؤقت.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 320,
    "avgMinutes": 368,
    "fame": 92
  },
  {
    "id": "cur_voss_never_split",
    "title": "لا تساوم أبداً — Never Split the Difference",
    "author": "Chris Voss",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "Never Split the Difference Chris Voss لا تساوم ابدا",
    "tags": [
      "persuasion",
      "psychology",
      "communication",
      "influence"
    ],
    "desc": "تطبيق عملي لعلم نفس الإقناع والذكاء العاطفي في التفاوض، قريب جداً من روح \"التأثير\" و\"المحادثات الصعبة\".",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 204,
    "avgMinutes": 235,
    "fame": 78
  },
  {
    "id": "cur_greene_human_nature",
    "title": "قوانين الطبيعة البشرية — The Laws of Human Nature",
    "author": "Robert Greene",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/27/86/59/2786595b-2f1a-4c25-b70b-2c3497dc150e/1060213178.jpg/400x400bb.jpg",
    "query": "The Laws of Human Nature Robert Greene قوانين الطبيعة البشرية",
    "tags": [
      "psychology",
      "persuasion",
      "influence",
      "behavior"
    ],
    "desc": "أعمق كتب روبرت غرين في فهم الدوافع الخفية للناس وبناء البصيرة النفسية بهدوء وموضوعية.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 437,
    "avgMinutes": 590,
    "fame": 78
  },
  {
    "id": "cur_sacks_hat",
    "title": "الرجل الذي حسب زوجته قبعة",
    "author": "Oliver Sacks",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/61/cb/52/61cb525e-00a2-b6af-e2b1-b1361f62da32/1042053049.jpg/400x400bb.jpg",
    "query": "الرجل الذي حسب زوجته قبعة أوليفر ساكس",
    "tags": [
      "neuroscience",
      "medicine",
      "psychology",
      "brain"
    ],
    "desc": "تقاطع مذهل بين طب الأعصاب والأدب: حكايات إنسانية حقيقية لمرضى اضطرابات الدماغ المدهشة.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 272,
    "avgMinutes": 313,
    "fame": 92
  },
  {
    "id": "cur_walker_why_sleep",
    "title": "Why We Sleep — لماذا ننام (النسخة الأصلية)",
    "author": "Matthew Walker",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781501144318-M.jpg?default=false",
    "query": "Why We Sleep Matthew Walker",
    "tags": [
      "medicine",
      "neuroscience",
      "sleep",
      "science"
    ],
    "desc": "مرجع علم الأعصاب الحديث حول النوم والذاكرة والوقاية الصحية — النسخة الإنجليزية الكاملة المعمّقة.",
    "subCat": "ثقافة عامة - تبسيط علوم وطبية",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "سرد إنساني"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 368,
    "avgMinutes": 423,
    "fame": 92
  },
  {
    "id": "cur_dubin_ecg",
    "title": "Rapid Interpretation of EKG's",
    "author": "Dale Dubin",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780912912066-M.jpg?default=false",
    "query": "Rapid Interpretation of EKGs Dale Dubin ECG",
    "tags": [
      "medicine",
      "ecg",
      "cardiology",
      "clinical"
    ],
    "desc": "أوضح كتاب مرئي خطوة بخطوة لإتقان قراءة تخطيط القلب ECG وفهم إشاراته بسرعة ودقة.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 713,
    "avgMinutes": 1105,
    "fame": 78
  },
  {
    "id": "cur_guyton_phys",
    "title": "Guyton and Hall Textbook of Medical Physiology",
    "author": "John E. Hall",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780323597128-M.jpg?default=false",
    "query": "Guyton Hall Medical Physiology",
    "tags": [
      "medicine",
      "physiology",
      "cardiology",
      "clinical"
    ],
    "desc": "المرجع الذهبي الشامل لعلم وظائف الأعضاء السريري والضغط الشرياني والنتاج القلبي والأعصاب.",
    "subCat": "الطب والأعصاب - علم الدماغ",
    "microTags": [
      "علم الأعصاب",
      "عمل الدماغ",
      "علوم طبية",
      "مرجع إكلينيكي"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 1152,
    "avgMinutes": 1786,
    "fame": 92
  },
  {
    "id": "cur_gawande_mortal",
    "title": "أن تكون فانياً — Being Mortal",
    "author": "Atul Gawande",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "Being Mortal Atul Gawande الطب والموت",
    "tags": [
      "medicine",
      "philosophy",
      "psychology",
      "memoir"
    ],
    "desc": "طبيب جراح يتأمل فلسفة الطب الحديث وما يهم حقاً في جودة حياة الإنسان، على خطى الطبيب الأديب.",
    "subCat": "ثقافة عامة - تبسيط علوم وطبية",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "سرد إنساني"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 392,
    "avgMinutes": 451,
    "fame": 78
  },
  {
    "id": "cur_kalanithi_breath",
    "title": "عندما يصير النفس هواء — When Breath Becomes Air",
    "author": "Paul Kalanithi",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "When Breath Becomes Air عندما يصير النفس هواء",
    "tags": [
      "medicine",
      "neuroscience",
      "memoir",
      "philosophy"
    ],
    "desc": "سيرة جراح أعصاب يواجه المرض في أوج مسيرته؛ نص إنساني عميق يجمع الطب والفلسفة والأدب.",
    "subCat": "ثقافة عامة - تبسيط علوم وطبية",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "سرد إنساني"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 228,
    "avgMinutes": 262,
    "fame": 92
  },
  {
    "id": "cur_netter_atlas",
    "title": "Atlas of Human Anatomy (Netter)",
    "author": "Frank H. Netter",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780323393225-M.jpg?default=false",
    "query": "Atlas of Human Anatomy Frank Netter",
    "tags": [
      "medicine",
      "anatomy",
      "clinical"
    ],
    "desc": "الأطلس التشريحي الكلاسيكي برسوم نتر الدقيقة المكمل لكتاب Hansen Clinical Anatomy.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 640,
    "avgMinutes": 992,
    "fame": 92
  },
  {
    "id": "cur_tawfik_utopia",
    "title": "يوتوبيا",
    "author": "أحمد خالد توفيق",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/e6/9e/05/e69e051a-3fb5-7e23-87ef-bf02e27efa9a/yutubya.jpg/400x400bb.jpg",
    "query": "يوتوبيا أحمد خالد توفيق",
    "tags": [
      "dystopia",
      "arabic",
      "thriller",
      "medicine"
    ],
    "desc": "ديستوبيا مصرية لاذعة من مؤلف \"في ممر الفئران\" و\"مذكرات طبيب شاب\" تستشرف الانقسام الاجتماعي.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 214,
    "avgMinutes": 246,
    "fame": 78
  },
  {
    "id": "cur_tawfik_shaboh",
    "title": "شآبيب",
    "author": "أحمد خالد توفيق",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf",
    "cover": "https://archive.org/services/img/contact_ikra_20190528",
    "query": "شآبيب أحمد خالد توفيق",
    "tags": [
      "arabic",
      "mystery",
      "thriller"
    ],
    "desc": "آخر روايات الدكتور أحمد خالد توفيق المليئة بالخيال العلمي والسخرية الطبية والروح العربية.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 275,
    "avgMinutes": 316,
    "fame": 78
  },
  {
    "id": "cur_ashour_tantawi",
    "title": "الطنطورية",
    "author": "رضوى عاشور",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf",
    "cover": "https://archive.org/services/img/20200916_20200916_2024",
    "query": "الطنطورية رضوى عاشور",
    "tags": [
      "arabic",
      "history",
      "literature",
      "classic"
    ],
    "desc": "ملحمة إنسانية وتاريخية رفيعة اللغة تصوّر الذاكرة والتحوّلات الكبرى عبر أجيال.",
    "subCat": "الأدب العربي - رواية تاريخية",
    "microTags": [
      "تاريخ أندلسي",
      "رواية تاريخية",
      "أدب عربي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 358,
    "avgMinutes": 483,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_harafish",
    "title": "ملحمة الحرافيش",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication122/v4/92/47/f3/9247f3f8-bf10-19ed-1b1b-9e53be3eeda3/1044323234.jpg/400x400bb.jpg",
    "query": "ملحمة الحرافيش نجيب محفوظ",
    "tags": [
      "arabic",
      "classic",
      "philosophy",
      "literature"
    ],
    "desc": "أيقونة الأدب العربي الفائزة بنوبل عن الصراع الأزلي بين القوة والعدالة وذاكرة الحارة.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 290,
    "avgMinutes": 334,
    "fame": 78
  },
  {
    "id": "cur_thiel_zero_one",
    "title": "من الصفر إلى الواحد — Zero to One",
    "author": "Peter Thiel",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/b7/e3/e0/b7e3e058-43cf-0b4c-4b48-ef3a4ab266b2/0002831842.jpg/400x400bb.jpg",
    "query": "Zero to One Peter Thiel من الصفر إلى الواحد",
    "tags": [
      "marketing",
      "strategy",
      "business",
      "innovation"
    ],
    "desc": "كيف تصنع قيمة منفردة بدلاً من التنافس المكرر؛ رفيق مثالي لكتاب \"استراتيجية المحيط الأزرق\".",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 210,
    "avgMinutes": 241,
    "fame": 92
  },
  {
    "id": "cur_godin_purple_cow",
    "title": "البقرة الأرجوانية — Purple Cow",
    "author": "Seth Godin",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/1_20240325_20240325_1701",
    "query": "Purple Cow Seth Godin البقرة الأرجوانية",
    "tags": [
      "marketing",
      "strategy",
      "persuasion",
      "business"
    ],
    "desc": "التميز التسويقي الفارق الذي يكمل مبادئ فيليب كوتلر و\"22 قانوناً ثابتاً في التسويق\".",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 176,
    "avgMinutes": 202,
    "fame": 92
  },
  {
    "id": "cur_isaacson_davinci",
    "title": "ليوناردو دافنشي — Leonardo da Vinci",
    "author": "Walter Isaacson",
    "lang": "en",
    "cat": "marketing_strategy",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781501139154-M.jpg?default=false",
    "query": "Leonardo da Vinci Walter Isaacson",
    "tags": [
      "biography",
      "anatomy",
      "science",
      "history"
    ],
    "desc": "من نفس كاتب سيرة \"ستيف جوبز\": تقاطع التشريح والفن والفضول العلمي الاستثنائي لدى دافنشي.",
    "subCat": "تراجم وسير - سيرة ذاتية وابتكار",
    "microTags": [
      "سيرة ذاتية",
      "تبسيط علوم",
      "فلسفة الابتكار",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 313,
    "avgMinutes": 423,
    "fame": 78
  },
  {
    "id": "cur_gaarder_sophie",
    "title": "عالم صوفي — Sophie's World",
    "author": "Jostein Gaarder",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/68/6f/08/686f083e-6b92-c29a-c89c-eb1fd8d8c2ab/1045337217.jpg/400x400bb.jpg",
    "query": "عالم صوفي جوستاين غاردر",
    "tags": [
      "philosophy",
      "mystery",
      "classic",
      "history"
    ],
    "desc": "رسائل غامضة تتحول إلى رحلة سردية أخّاذة في تاريخ الفكر والفلسفة.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 544,
    "avgMinutes": 734,
    "fame": 92
  },
  {
    "id": "cur_harari_sapiens",
    "title": "العاقل: تاريخ مختصر للنوع البشري",
    "author": "Yuval Noah Harari",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/hsEM3XIsk9yatqSz9Z3ZNstvzkAxoIXTRzyVNJ1E-32lfejVJgL9B2V2bnVX8qIGcQ8Ruyxony2xaPjGMyorWSnDCglYQ-zVDYFOiYKazHpBLDizwcl2A4g0PLmTpyIIFSnMuWaKm3NC4qx_fUsIJAxRqyWTHxa8J_lTPzFmaX_n42m1tp8r0gc5-lOrIqVgbiM2tiF1suwCXmOcaHfELcjmxCTZotfM4ZXmgSQzCxDEExQWftYy95PNUeKgwNZQNCPsSSXP29QUKd04ht_uyoOQD_llteqpODMYCkTZaQ3fMVG2djxwQnzr1b3nR0jtTjNJS-r2wp-wFk8zTVjSSQ.jpg",
    "query": "Sapiens Yuval Noah Harari العاقل",
    "tags": [
      "history",
      "science",
      "psychology",
      "philosophy"
    ],
    "desc": "امتداد فكري طبيعي بعد \"موجز تاريخ العالم\" و\"الإلمام بالحقيقة\" في قصة تطور العقل البشري.",
    "subCat": "ثقافة عامة - تبسيط علوم",
    "microTags": [
      "تبسيط علوم",
      "ثقافة عامة",
      "فلسفة",
      "تاريخ العلوم"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 496,
    "avgMinutes": 670,
    "fame": 92
  },
  {
    "id": "cur_deutsch_grammatik",
    "title": "Grammatik aktiv A1–B1 (Deutsch als Fremdsprache)",
    "author": "Friederike Jin",
    "lang": "de",
    "cat": "languages_skills",
    "format": "pdf",
    "cover": "",
    "query": "Grammatik aktiv A1 B1 Cornelsen Deutsch",
    "tags": [
      "language",
      "german",
      "grammar"
    ],
    "desc": "أقوى كتاب تدريبي لقواعد الألمانية A1 إلى B1 يكمّل سلسلة Menschen وNetzwerk وSchritte.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 569,
    "avgMinutes": 882,
    "fame": 78
  },
  {
    "id": "cur_kleppmann_ddia",
    "title": "Designing Data-Intensive Applications",
    "author": "Martin Kleppmann",
    "lang": "en",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "https://covers.openlibrary.org/b/isbn/9781449373320-M.jpg?default=false",
    "query": "Designing Data Intensive Applications Kleppmann",
    "tags": [
      "tech",
      "programming",
      "architecture"
    ],
    "desc": "المرجع الهندسي الأول لبناء الأنظمة الموزعة وقواعد البيانات عالية الموثوقية.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 616,
    "avgMinutes": 955,
    "fame": 92
  },
  {
    "id": "cur_martin_clean_code",
    "title": "Clean Code: A Handbook of Agile Software Craftsmanship",
    "author": "Robert C. Martin",
    "lang": "en",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg?default=false",
    "query": "Clean Code Robert Martin",
    "tags": [
      "tech",
      "programming",
      "software"
    ],
    "desc": "كلاسيكية هندسة البرمجيات في كتابة كود نظيف قابل للصيانة والتوسع.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 464,
    "avgMinutes": 719,
    "fame": 92
  },
  {
    "id": "cur_higashino_malice",
    "title": "حقد — Malice",
    "author": "Keigo Higashino",
    "lang": "en",
    "cat": "mystery_classics",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781250035608-M.jpg?default=false",
    "query": "Malice Keigo Higashino حقد كيجو هيغاشينو",
    "tags": [
      "mystery",
      "detective",
      "japanese",
      "thriller"
    ],
    "desc": "لغز دافع الجريمة لا القاتل فقط؛ مواجهة ذهنية بارعة من مؤلف جلسة قهوة.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 263,
    "avgMinutes": 302,
    "fame": 78
  },
  {
    "id": "cur_christie_crooked",
    "title": "البيت المائل — Crooked House",
    "author": "Agatha Christie",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf",
    "cover": "",
    "query": "البيت المائل أجاثا كريستي Crooked House",
    "tags": [
      "mystery",
      "detective",
      "classic",
      "crime"
    ],
    "desc": "إحدى المفضلات الشخصية لأجاثا كريستي بنفس التشويق العائلي والشكوك المتشابكة.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 292,
    "avgMinutes": 336,
    "fame": 78
  },
  {
    "id": "cur_dostoevsky_idiot",
    "title": "الأبله — The Idiot",
    "author": "Fyodor Dostoevsky",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/55/66/e4/5566e4b9-547d-08bf-d7af-862b08c50dd3/1048938003.jpg/400x400bb.jpg",
    "query": "الأبله دوستويفسكي",
    "tags": [
      "classic",
      "philosophy",
      "psychology",
      "russian"
    ],
    "desc": "رواية البراءة المطلقة في مجتمع قاسٍ ومضطرب نفسياً بقلم دوستويفسكي.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 382,
    "avgMinutes": 516,
    "fame": 78
  },
  {
    "id": "cur_bradbury_f451",
    "title": "فهرنهايت 451 — Fahrenheit 451",
    "author": "Ray Bradbury",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/ahdgfx_hotmail_451",
    "query": "فهرنهايت 451 راي برادبري Fahrenheit 451",
    "tags": [
      "dystopia",
      "classic",
      "philosophy"
    ],
    "desc": "ديستوبيا حرق الكتب ومقاومة الذاكرة؛ تكمّل مثلث 1984 وعالم جديد شجاع.",
    "subCat": "الرواية العالمية - ديستوبيا وفلسفة",
    "microTags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "أدب سياسي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 475,
    "avgMinutes": 641,
    "fame": 78
  },
  {
    "id": "cur_murakami_kafka",
    "title": "كافكا على الشاطئ — Kafka on the Shore",
    "author": "Haruki Murakami",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/Www.jadidpdf.com_20180930",
    "query": "كافكا على الشاطئ هاروكي موراكامي",
    "tags": [
      "mystery",
      "classic",
      "literature",
      "japanese"
    ],
    "desc": "سرد ساحر بين الغموض والرمزية النفسية من أعظم أعمال الأدب الياباني المعاصر.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 375,
    "avgMinutes": 431,
    "fame": 78
  },
  {
    "id": "cur_ariely_irrational",
    "title": "لا عقلاني بشكل متوقع — Predictably Irrational",
    "author": "Dan Ariely",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "Predictably Irrational Dan Ariely لا عقلاني بشكل متوقع",
    "tags": [
      "psychology",
      "behavior",
      "decision",
      "persuasion"
    ],
    "desc": "تجارب نفسية مدهشة تكشف تحيزاتنا الخفية في الاختيار والتسعير والعلاقات.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 273,
    "avgMinutes": 314,
    "fame": 78
  },
  {
    "id": "cur_newport_deep_work",
    "title": "العمل العميق — Deep Work",
    "author": "Cal Newport",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/58/f7/10/58f7105e-a645-b1e4-9786-e9d8c4918e76/1042973923.jpg/400x400bb.jpg",
    "query": "Deep Work Cal Newport العمل العميق",
    "tags": [
      "psychology",
      "productivity",
      "habits",
      "focus"
    ],
    "desc": "قواعد التركيز الخارق وإتقان المهارات الصعبة في عصر التشتيت الرقمي.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 296,
    "avgMinutes": 340,
    "fame": 92
  },
  {
    "id": "cur_sapolsky_behave",
    "title": "تصرف: بيولوجيا البشر في أفضل وأسوأ حالاتنا — Behave",
    "author": "Robert Sapolsky",
    "lang": "en",
    "cat": "psychology_habits",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781594205071-M.jpg?default=false",
    "query": "Behave Robert Sapolsky",
    "tags": [
      "neuroscience",
      "psychology",
      "behavior",
      "medicine"
    ],
    "desc": "رحلة مذهلة من ثانية قبل الفعل داخل الدماغ إلى ملايين السنين من التطور والسلوك.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 445,
    "avgMinutes": 601,
    "fame": 78
  },
  {
    "id": "cur_mckeown_essentialism",
    "title": "الجوهرية — Essentialism",
    "author": "Greg McKeown",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/0c/06/fc/0c06fc72-8182-d92d-ef73-d149fda9b013/1042020915.jpg/400x400bb.jpg",
    "query": "Essentialism Greg McKeown الجوهرية",
    "tags": [
      "habits",
      "productivity",
      "strategy",
      "psychology"
    ],
    "desc": "السعي المنهجي للأقل لكن الأفضل لتركيز طاقتك على ما يصنع الفرق الحقيقي.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 272,
    "avgMinutes": 313,
    "fame": 92
  },
  {
    "id": "cur_davidson_med",
    "title": "Davidson's Principles and Practice of Medicine",
    "author": "Ian Penman",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780702083471-M.jpg?default=false",
    "query": "Davidson Principles Practice of Medicine",
    "tags": [
      "medicine",
      "clinical",
      "internal"
    ],
    "desc": "المرجع السريري الأشهر للباطنة والتشخيص التفريقي بلغة واضحة ومنظمة.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 706,
    "avgMinutes": 1094,
    "fame": 78
  },
  {
    "id": "cur_katzung_pharma",
    "title": "Basic & Clinical Pharmacology (Katzung)",
    "author": "Bertram G. Katzung",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781260452310-M.jpg?default=false",
    "query": "Basic Clinical Pharmacology Katzung",
    "tags": [
      "medicine",
      "pharmacology",
      "clinical"
    ],
    "desc": "المرجع الأساسي لعلم الأدوية السريري وآليات العمل والتفاعلات الدوائية.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 605,
    "avgMinutes": 938,
    "fame": 78
  },
  {
    "id": "cur_snell_neuro",
    "title": "Snell's Clinical Neuroanatomy",
    "author": "Ryan Splittgerber",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781496346759-M.jpg?default=false",
    "query": "Snell Clinical Neuroanatomy",
    "tags": [
      "medicine",
      "neuroscience",
      "anatomy"
    ],
    "desc": "تشريح الجهاز العصبي السريري المربوط بالحالات المرضية والربط التشخيصي.",
    "subCat": "الطب والأعصاب - علم الدماغ",
    "microTags": [
      "علم الأعصاب",
      "عمل الدماغ",
      "علوم طبية",
      "مرجع إكلينيكي"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 635,
    "avgMinutes": 984,
    "fame": 78
  },
  {
    "id": "cur_mukherjee_emperor",
    "title": "إمبراطور الأمراض — The Emperor of All Maladies",
    "author": "Siddhartha Mukherjee",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781439170915-M.jpg?default=false",
    "query": "The Emperor of All Maladies Mukherjee",
    "tags": [
      "medicine",
      "history",
      "science"
    ],
    "desc": "سيرة تاريخية وإنسانية ملحمية للسرطان والطب الحديث حائزة على جائزة بوليتزر.",
    "subCat": "ثقافة عامة - تبسيط علوم وطبية",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "سرد إنساني"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 252,
    "avgMinutes": 290,
    "fame": 78
  },
  {
    "id": "cur_amro_zikola",
    "title": "أرض زيكولا",
    "author": "عمرو عبد الحميد",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf",
    "cover": "https://cdn.abjjad.com/pub/a8ee6d49-d62d-4591-bb4a-ca8abd3d1e3b-192X290.png",
    "query": "أرض زيكولا عمرو عبد الحميد",
    "tags": [
      "arabic",
      "fantasy",
      "dystopia"
    ],
    "desc": "رواية فانتازيا عربية مشوّقة عن مدينة تتعامل بوحدات الذكاء بدلاً من النقود.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 261,
    "avgMinutes": 300,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_awlad",
    "title": "أولاد حارتنا",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/8e1ab827-923b-4f1d-b6cf-2b00d87712f3-192X290.png",
    "query": "أولاد حارتنا نجيب محفوظ",
    "tags": [
      "arabic",
      "classic",
      "philosophy"
    ],
    "desc": "رائعة نجيب محفوظ الرمزية الكبرى عن البحث عن العدالة والمعرفة.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 293,
    "avgMinutes": 337,
    "fame": 78
  },
  {
    "id": "cur_kanafani_sun",
    "title": "رجال في الشمس",
    "author": "غسان كنفاني",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/65/b2/3b/65b23b29-ae0a-865a-5d8e-65e0421c854b/1047531189.jpg/400x400bb.jpg",
    "query": "رجال في الشمس غسان كنفاني",
    "tags": [
      "arabic",
      "classic",
      "literature"
    ],
    "desc": "رواية قصيرة مكثفة القوة والأثر من قمم السرد العربي الحديث.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 337,
    "avgMinutes": 388,
    "fame": 78
  },
  {
    "id": "cur_ashour_granada",
    "title": "ثلاثية غرناطة",
    "author": "رضوى عاشور",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf",
    "cover": "https://archive.org/services/img/elshandawily8384",
    "query": "ثلاثية غرناطة رضوى عاشور",
    "tags": [
      "arabic",
      "history",
      "classic",
      "literature"
    ],
    "desc": "عمل أدبي وتاريخي مهيب يروي سقوط غرناطة عبر سيرة عائلة أبي جعفر الورّاق.",
    "subCat": "الأدب العربي - سيرة ذاتية",
    "microTags": [
      "سيرة ذاتية",
      "أدب عربي",
      "كلاسيكيات"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 386,
    "avgMinutes": 444,
    "fame": 78
  },
  {
    "id": "cur_ries_lean_startup",
    "title": "الشركة الناشئة المرنة — The Lean Startup",
    "author": "Eric Ries",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "",
    "query": "The Lean Startup Eric Ries",
    "tags": [
      "business",
      "strategy",
      "marketing",
      "innovation"
    ],
    "desc": "المنهج العملي لبناء المنتجات واختبار الفرضيات السوقية بأقل هدر ممكن.",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 193,
    "avgMinutes": 222,
    "fame": 78
  },
  {
    "id": "cur_horowitz_hard",
    "title": "الأشياء الصعبة في المواقف الصعبة — The Hard Thing About Hard Things",
    "author": "Ben Horowitz",
    "lang": "en",
    "cat": "marketing_strategy",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780062273208-M.jpg?default=false",
    "query": "The Hard Thing About Hard Things Ben Horowitz",
    "tags": [
      "business",
      "strategy",
      "leadership"
    ],
    "desc": "دروس واقعية جريئة في القيادة واتخاذ القرار تحت الضغط العالي.",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 227,
    "avgMinutes": 261,
    "fame": 78
  },
  {
    "id": "cur_isaacson_einstein",
    "title": "أينشتاين: حياته وعالمه — Einstein",
    "author": "Walter Isaacson",
    "lang": "en",
    "cat": "marketing_strategy",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780743264747-M.jpg?default=false",
    "query": "Einstein His Life and Universe Walter Isaacson",
    "tags": [
      "biography",
      "science",
      "history"
    ],
    "desc": "سيرة شاملة لألبرت أينشتاين وخياله العلمي المتمرد بقلم كاتب سيرة ستيف جوبز.",
    "subCat": "تراجم وسير - سيرة ذاتية وابتكار",
    "microTags": [
      "سيرة ذاتية",
      "تبسيط علوم",
      "فلسفة الابتكار",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 442,
    "avgMinutes": 597,
    "fame": 78
  },
  {
    "id": "cur_aurelius_meditations",
    "title": "التأملات — Meditations",
    "author": "Marcus Aurelius",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/13/51/37/135137ff-a1f1-761d-279c-52cd99ec68d4/1042348753.jpg/400x400bb.jpg",
    "query": "التأملات ماركوس أوريليوس Meditations",
    "tags": [
      "philosophy",
      "classic",
      "psychology",
      "stoicism"
    ],
    "desc": "يوميات الإمبراطور الرواقي في ضبط النفس والاتزان وسط أشد الأزمات.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 369,
    "avgMinutes": 498,
    "fame": 78
  },
  {
    "id": "cur_ibn_khaldun",
    "title": "مقدمة ابن خلدون",
    "author": "عبد الرحمن ابن خلدون",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/97/2f/9d/972f9d17-ae81-9aad-4afe-6b45f84e660c/1041782614.jpg/400x400bb.jpg",
    "query": "مقدمة ابن خلدون",
    "tags": [
      "history",
      "philosophy",
      "arabic",
      "classic"
    ],
    "desc": "العمل المؤسس لعلم الاجتماع وفلسفة التاريخ والعمران البشري.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 416,
    "avgMinutes": 562,
    "fame": 78
  },
  {
    "id": "cur_deutsch_b1_voc",
    "title": "Wortschatz & Grammatik B1–B2 (Hueber Deutsch)",
    "author": "Hueber Verlag",
    "lang": "de",
    "cat": "languages_skills",
    "format": "pdf",
    "cover": "",
    "query": "Hueber Deutsch B1 B2 Wortschatz Grammatik",
    "tags": [
      "language",
      "german",
      "grammar"
    ],
    "desc": "مرجع مفردات وتراكيب متقدم للانتقال السلس من مستوى A2 إلى B1 وB2.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 522,
    "avgMinutes": 809,
    "fame": 78
  },
  {
    "id": "cur_ar_med_ecg",
    "title": "أطلس تخطيط القلب الكهربائي السريري (بالعربية)",
    "author": "د. محمد فؤاد",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "تخطيط القلب الكهربائي ECG بالعربية",
    "tags": [
      "medicine",
      "ecg",
      "cardiology",
      "arabic"
    ],
    "desc": "شرح مبسط ومركّز لقراءة رسم القلب واضطرابات النظم والاحتشاء السريري بالعربية.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 459,
    "avgMinutes": 711,
    "fame": 78
  },
  {
    "id": "cur_ar_med_pharma",
    "title": "مختصر علم الأدوية السريرية — Pharmacology Notes",
    "author": "مجموعة أطباء",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "علم الأدوية السريرية بالعربي Pharmacology",
    "tags": [
      "medicine",
      "pharmacology",
      "clinical",
      "arabic"
    ],
    "desc": "ملخصات عملية للمضادات الحيوية وأدوية القلب والطوارئ بالعربية.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 449,
    "avgMinutes": 696,
    "fame": 78
  },
  {
    "id": "cur_ar_med_anatomy",
    "title": "أساسيات علم التشريح السريري والأعصاب",
    "author": "د. أحمد كمال",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "علم التشريح السريري والأعصاب",
    "tags": [
      "medicine",
      "anatomy",
      "neuroscience",
      "arabic"
    ],
    "desc": "مدخل منظم لتشريح الصدر والأعصاب القحفية والأطراف.",
    "subCat": "الطب والأعصاب - علم الدماغ",
    "microTags": [
      "علم الأعصاب",
      "عمل الدماغ",
      "علوم طبية",
      "مرجع إكلينيكي"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 577,
    "avgMinutes": 894,
    "fame": 78
  },
  {
    "id": "cur_ar_deutsch_a1",
    "title": "قواعد اللغة الألمانية المبسطة للمبتدئين والمتقدمين",
    "author": "دار اللغات",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf",
    "cover": "",
    "query": "قواعد اللغة الألمانية للمبتدئين بالعربية",
    "tags": [
      "language",
      "german",
      "grammar",
      "arabic"
    ],
    "desc": "شرح الحالات الإعرابية والأفعال المنفصلة والأزمنة في الألمانية بالعربية.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 404,
    "avgMinutes": 626,
    "fame": 78
  },
  {
    "id": "cur_en_german_stories",
    "title": "Short Stories in German for Beginners",
    "author": "Olly Richards",
    "lang": "en",
    "cat": "languages_skills",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9781473683372-M.jpg?default=false",
    "query": "Short Stories in German Olly Richards",
    "tags": [
      "language",
      "german",
      "reading"
    ],
    "desc": "قصص قصيرة متدرجة الصعوبة لتطوير مفردات الألمانية والفهم السياقي بسرعة.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 267,
    "avgMinutes": 307,
    "fame": 78
  },
  {
    "id": "cur_ar_python",
    "title": "البرمجة بلغة بايثون والذكاء الاصطناعي",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "",
    "query": "البرمجة بلغة بايثون حسوب",
    "tags": [
      "tech",
      "programming",
      "arabic",
      "python"
    ],
    "desc": "دليل عربي شامل لتعلّم بايثون وهياكل البيانات وتطبيقاتها العملية.",
    "subCat": "البرمجة والذكاء - الذكاء الاصطناعي",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 425,
    "avgMinutes": 659,
    "fame": 78
  },
  {
    "id": "cur_ar_algos",
    "title": "مدخل إلى الخوارزميات — Grokking Algorithms",
    "author": "Aditya Bhargava",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/01/42/70/014270c6-d160-37e4-e5cf-5f98603a9535/1067821858.jpg/400x400bb.jpg",
    "query": "Grokking Algorithms مدخل الى الخوارزميات",
    "tags": [
      "tech",
      "programming",
      "algorithms",
      "arabic"
    ],
    "desc": "أبسط شرح بصري للخوارزميات وهياكل البيانات والبحث.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 625,
    "avgMinutes": 969,
    "fame": 78
  },
  {
    "id": "cur_russell_philosophy",
    "title": "The Problems of Philosophy — مشاكل الفلسفة",
    "author": "Bertrand Russell",
    "lang": "en",
    "cat": "history_thought",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780192854230-M.jpg?default=false",
    "query": "The Problems of Philosophy Bertrand Russell",
    "tags": [
      "philosophy",
      "classic",
      "history"
    ],
    "desc": "مدخل كلاسيكي شديد الوضوح إلى المعرفة والمنطق ونظريات الحقيقة.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 401,
    "avgMinutes": 541,
    "fame": 78
  },
  {
    "id": "cur_gombrich_history",
    "title": "موجز تاريخ العالم — A Little History of the World",
    "author": "E. H. Gombrich",
    "lang": "en",
    "cat": "history_thought",
    "format": "epub / pdf",
    "cover": "https://covers.openlibrary.org/b/isbn/9780300143324-M.jpg?default=false",
    "query": "A Little History of the World Gombrich",
    "tags": [
      "history",
      "classic",
      "world"
    ],
    "desc": "سرد أدبي أخّاذ لقصة الحضارات الإنسانية من العصور القديمة حتى العصر الحديث.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 359,
    "avgMinutes": 485,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_bayn",
    "title": "بين القصرين — الثلاثية (الجزء الأول)",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/18/f2/d1/18f2d179-fefb-a156-8bd9-2e218bd6ef8d/cover.jpg/400x400bb.jpg",
    "query": "بين القصرين نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "literature",
      "egypt"
    ],
    "desc": "الجزء الأول من ثلاثية نجيب محفوظ الخالدة حول الحياة المصرية والتحولات الاجتماعية في القاهرة.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 358,
    "avgMinutes": 412,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_qasr_shawq",
    "title": "قصر الشوق — الثلاثية (الجزء الثاني)",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/b0/f8/29/b0f829a2-3509-fd51-cf1d-583e7323f6df/1044806196.jpg/400x400bb.jpg",
    "query": "قصر الشوق نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "literature"
    ],
    "desc": "استكمال مسيرة عائلة السيد أحمد عبد الجواد وصراع الأجيال والأفكار في مصر.",
    "subCat": "الأدب العربي - سيرة ذاتية",
    "microTags": [
      "سيرة ذاتية",
      "أدب عربي",
      "كلاسيكيات"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 374,
    "avgMinutes": 430,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_less",
    "title": "اللص والكلاب",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/bb/a7/ca/bba7caa2-dc69-5b28-781a-9ca9efc270a7/1044806022.jpg/400x400bb.jpg",
    "query": "اللص والكلاب نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "drama",
      "philosophy"
    ],
    "desc": "رواية رمزية مكثفة عن الخيانة والعدالة وسعي سعيد مهران للانتقام في عالم متغير.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 371,
    "avgMinutes": 427,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_zuqaq",
    "title": "زقاق المدق",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication122/v4/56/5a/43/565a43fa-c9b2-8048-f1f5-3fc266c9647b/1044323283.jpg/400x400bb.jpg",
    "query": "زقاق المدق نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "literature"
    ],
    "desc": "لوحة إنسانية حية لحارة شعبية مصرية خلال الحرب العالمية الثانية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 334,
    "avgMinutes": 384,
    "fame": 78
  },
  {
    "id": "cur_mahfouz_tharthara",
    "title": "ثرثرة فوق النيل",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/df/34/56/df345659-5d19-0000-735f-c21b90ab2656/1044806089.jpg/400x400bb.jpg",
    "query": "ثرثرة فوق النيل نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "philosophy",
      "classic"
    ],
    "desc": "تأملات عميقة في العبث والواقع داخل عوامة على النيل في ستينيات القرن العشرين.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 251,
    "avgMinutes": 289,
    "fame": 78
  },
  {
    "id": "cur_taha_ayam",
    "title": "الأيام (الأجزاء الثلاثة)",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/ad/7a/61/ad7a6132-4d80-e52a-b902-8c59b4e346b2/1041766856.jpg/400x400bb.jpg",
    "query": "الأيام طه حسين",
    "tags": [
      "arabic",
      "classic",
      "biography",
      "literature"
    ],
    "desc": "السيرة الذاتية الأدبية الأهم لعميد الأدب العربي ورحلته من القرية إلى الأزهر فالسوربون.",
    "subCat": "الأدب العربي - سيرة ذاتية",
    "microTags": [
      "سيرة ذاتية",
      "أدب عربي",
      "كلاسيكيات"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 290,
    "avgMinutes": 334,
    "fame": 92
  },
  {
    "id": "cur_taha_karawan",
    "title": "دعاء الكروان",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/51/f5/4b/51f54b3e-30db-25f0-5a86-b5f468c48fd4/1047530751.jpg/400x400bb.jpg",
    "query": "دعاء الكروان طه حسين",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "drama"
    ],
    "desc": "حكاية آمنة وثأر الشرف والحب الصامت بأسلوب طه حسين الموسيقي الآسر.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 325,
    "avgMinutes": 374,
    "fame": 78
  },
  {
    "id": "cur_hakim_yawmiyat",
    "title": "يوميات نائب في الأرياف",
    "author": "توفيق الحكيم",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/elshandawily13365",
    "query": "يوميات نائب في الأرياف توفيق الحكيم",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "satire"
    ],
    "desc": "نقد لاذع وطريف للبيروقراطية والقانون في الريف المصري بقلم توفيق الحكيم.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 257,
    "avgMinutes": 296,
    "fame": 78
  },
  {
    "id": "cur_hakim_awda",
    "title": "عودة الروح",
    "author": "توفيق الحكيم",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "",
    "query": "عودة الروح توفيق الحكيم",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "literature"
    ],
    "desc": "رواية النشأة والانتماء المصري والروح الجماعية عشية ثورة 1919.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 265,
    "avgMinutes": 305,
    "fame": 78
  },
  {
    "id": "cur_idris_haram",
    "title": "الحرام",
    "author": "يوسف إدريس",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/d7/27/3c/d7273cb0-0d11-4c93-cf85-21ad79441467/1041927201.jpg/400x400bb.jpg",
    "query": "الحرام يوسف إدريس",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "drama"
    ],
    "desc": "واحدة من أعظم الروايات العربية الواقعية حول عمال التراحيل والمعاناة الإنسانية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 390,
    "avgMinutes": 448,
    "fame": 78
  },
  {
    "id": "cur_kanafani_rijal",
    "title": "رجال في الشمس",
    "author": "غسان كنفاني",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/65/b2/3b/65b23b29-ae0a-865a-5d8e-65e0421c854b/1047531189.jpg/400x400bb.jpg",
    "query": "رجال في الشمس غسان كنفاني",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "drama"
    ],
    "desc": "رائعة غسان كنفاني المأساوية عن اللجوء والبحث عن الحياة داخل خزان صهريج ملتهب.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 365,
    "avgMinutes": 420,
    "fame": 78
  },
  {
    "id": "cur_kanafani_haifa",
    "title": "عائد إلى حيفا",
    "author": "غسان كنفاني",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/dc/01/f1/dc01f1e0-bf64-187e-ddfb-24abd460d8d0/1047531205.jpg/400x400bb.jpg",
    "query": "عائد إلى حيفا غسان كنفاني",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "literature"
    ],
    "desc": "مواجهة إنسانية وفلسفية مؤثرة حول الذاكرة والوطن والانتماء.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 340,
    "avgMinutes": 391,
    "fame": 78
  },
  {
    "id": "cur_tayeb_mawsim",
    "title": "موسم الهجرة إلى الشمال",
    "author": "الطيب صالح",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/dodylonging_gmail_20161205_2037",
    "query": "موسم الهجرة إلى الشمال الطيب صالح",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "philosophy"
    ],
    "desc": "من أهم الروايات العربية في القرن العشرين حول صدام الشرق والغرب وأزمة الهوية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 357,
    "avgMinutes": 411,
    "fame": 78
  },
  {
    "id": "cur_sanousi_bamboo",
    "title": "ساق البامبو",
    "author": "سعود السنعوسي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/dNpVGqWEBfpW5kCgme9Dv7JhygrcmSnzG-aq_w9ljHPNVbnCHRrWv5f8LYcA_71WcaqClEfYZOneDCchpkthh3SkT6sud5oT-m-xJG0cKxOIcUMjmBohvD1FP_GMJtjOm0igQDHor_sWwnbCfagMcfFaUrgRHyuq-fTsrOKhakI-6WtxNex4JkqIboa71iHbkGPqXd9ONgGvrH8HVAD4KyQLf2KPkkNULPbkFGXpcOTxnMDuN4UlKPOiZODZTDSGne429twYq3scWSpJ_wltAc3tfU7rnmDAlhiAAz9W3gEU-jI_3_Mgn5Is6WfevDB8yFlNk0eD6jK2zxGdrSChjQ.jpg",
    "query": "ساق البامبو سعود السنعوسي",
    "tags": [
      "arabic",
      "novel",
      "drama",
      "award"
    ],
    "desc": "الرواية الحائزة على البوكر العربية عن الهوية الممزقة بين الكويت والفلبين.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 404,
    "avgMinutes": 465,
    "fame": 78
  },
  {
    "id": "cur_khawla_ontha",
    "title": "في قلبي أنثى عبرية",
    "author": "خولة حمدي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/9b0395f9-09a2-4006-aa12-7505670aa01f-192X290.png",
    "query": "في قلبي أنثى عبرية خولة حمدي",
    "tags": [
      "arabic",
      "novel",
      "drama"
    ],
    "desc": "رواية إنسانية شهيرة مستوحاة من أحداث حقيقية عن التعايش والبحث عن الحق.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 340,
    "avgMinutes": 391,
    "fame": 78
  },
  {
    "id": "cur_atom_yasmaoon",
    "title": "يسمعون حسيسها",
    "author": "أيمن العتوم",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/ahisis19_gmail_1",
    "query": "يسمعون حسيسها أيمن العتوم",
    "tags": [
      "arabic",
      "novel",
      "drama",
      "history"
    ],
    "desc": "شهادة أدبية قاسية ومؤثرة عن الصمود الإنساني داخل السجون.",
    "subCat": "الأدب العربي - رواية تاريخية",
    "microTags": [
      "تاريخ أندلسي",
      "رواية تاريخية",
      "أدب عربي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 454,
    "avgMinutes": 613,
    "fame": 78
  },
  {
    "id": "cur_tawfik_firan",
    "title": "في ممر الفئران",
    "author": "أحمد خالد توفيق",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/pdf_20250120",
    "query": "في ممر الفئران أحمد خالد توفيق",
    "tags": [
      "arabic",
      "novel",
      "dystopia",
      "fiction"
    ],
    "desc": "عالم غريب بلا ضوء يرويه العراب في مزيج من الرعب النفسي والتأمل الفلسفي.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 264,
    "avgMinutes": 304,
    "fame": 78
  },
  {
    "id": "cur_gendi_ibn_ishaq",
    "title": "مخطوطة بن إسحاق — مدينة الموتى",
    "author": "حسن الجندي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/amgadcenter_hotmail_20160225_0907",
    "query": "مخطوطة بن إسحاق حسن الجندي",
    "tags": [
      "arabic",
      "novel",
      "mystery",
      "thriller"
    ],
    "desc": "سلسلة الإثارة والغموض والتراث العربي التي حققت انتشاراً واسعاً بين القراء.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 191,
    "avgMinutes": 220,
    "fame": 78
  },
  {
    "id": "cur_amr_zikola",
    "title": "أرض زيكولا",
    "author": "عمرو عبد الحميد",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/a8ee6d49-d62d-4591-bb4a-ca8abd3d1e3b-192X290.png",
    "query": "أرض زيكولا عمرو عبد الحميد",
    "tags": [
      "arabic",
      "novel",
      "fantasy"
    ],
    "desc": "عالم خيالي يتعامل أهله بوحدات الذكاء بدلاً من النقود في مغامرة مشوقة.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 240,
    "avgMinutes": 276,
    "fame": 78
  },
  {
    "id": "cur_hanan_ekadoli",
    "title": "إيكادولي (مملكة البلاغة)",
    "author": "حنان لاشين",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/20200416_20200416_1406",
    "query": "إيكادولي حنان لاشين",
    "tags": [
      "arabic",
      "novel",
      "fantasy",
      "literature"
    ],
    "desc": "ملحمة فانتازيا عربية تنطلق فيها الكتب لتصنع عوالم القيم والمعاني.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 257,
    "avgMinutes": 296,
    "fame": 78
  },
  {
    "id": "cur_sharkawi_qalbi",
    "title": "ليطمئن قلبي",
    "author": "أدهم شرقاوي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/TISh7YPd-q7CAPK0BpMLpK56Op69JgDI-ZqoIgKPU2QuAbfaeGWaI_WL4xPjC9sKlp2MEur7tRJG687iVxtiHqAiPoK3lBIkcuHUYKdcBvr2tfTk8_BnyT3G56xhzR2AP7rpUNyNHWTmfuWJ2gVhs54CBTOummYS0CVSlfvIthvH9_WWLdXaiN6yp70TvOMi6rjG2sev1-CzyA0e0VgXuZo33Ksoh7fVA2Ns2F6qmgwZQBFgwsHoBtVkmpqQ4zgZmvk0rXuA4Nc9D8R_9E4Dp9hNjqOSaGaYqOZtQzZtelWwREcvQnUgkUQgZFzE7JFNcLybIaeLXAOf9LGmT3VQtg.jpg",
    "query": "ليطمئن قلبي أدهم شرقاوي",
    "tags": [
      "arabic",
      "novel",
      "thought",
      "literature"
    ],
    "desc": "حوارات فكرية وإنسانية دافئة بين كريم وماهر في رحلة البحث عن اليقين.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 389,
    "avgMinutes": 447,
    "fame": 78
  },
  {
    "id": "cur_zidan_azazeel",
    "title": "عزازيل",
    "author": "يوسف زيدان",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/ac/4b/bf/ac4bbf4e-df0f-149b-06a6-be27e775e1ab/1069036489.jpg/400x400bb.jpg",
    "query": "عزازيل يوسف زيدان",
    "tags": [
      "arabic",
      "novel",
      "history",
      "philosophy"
    ],
    "desc": "مخطوطات الراهب هيبا في القرن الخامس الميلادي وصراعات الإيمان والعقل.",
    "subCat": "الأدب العربي - رواية تاريخية",
    "microTags": [
      "تاريخ أندلسي",
      "رواية تاريخية",
      "أدب عربي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 432,
    "avgMinutes": 583,
    "fame": 78
  },
  {
    "id": "cur_gibran_ajniha",
    "title": "الأجنحة المتكسرة",
    "author": "جبران خليل جبران",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/a28df145-57f7-422e-8e93-d581de29b48e-192X290.png",
    "query": "الأجنحة المتكسرة جبران خليل جبران",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "romance"
    ],
    "desc": "قصة حب شاعرية رفيعة تعبر عن التوق للحرية وكسر القيود الاجتماعية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 256,
    "avgMinutes": 294,
    "fame": 78
  },
  {
    "id": "cur_manfalouti_abarat",
    "title": "العبرات والنظرات",
    "author": "مصطفى لطفي المنفلوطي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "",
    "query": "العبرات مصطفى لطفي المنفلوطي",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "essays"
    ],
    "desc": "من أبلغ القصص والمقالات الوجدانية والأدبية في العصر الحديث.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 381,
    "avgMinutes": 438,
    "fame": 78
  },
  {
    "id": "cur_rafi_wahy",
    "title": "وحي القلم (الأجزاء الثلاثة)",
    "author": "مصطفى صادق الرافعي",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "cover": "",
    "query": "وحي القلم مصطفى صادق الرافعي",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "thought"
    ],
    "desc": "ذروة البيان العربي الحديث في مقالات الأدب والنقد الاجتماعي والتأملات.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 349,
    "avgMinutes": 401,
    "fame": 78
  },
  {
    "id": "cur_christie_orient_ar",
    "title": "جريمة في قطار الشرق السريع",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "",
    "query": "جريمة في قطار الشرق السريع أجاثا كريستي",
    "tags": [
      "mystery",
      "detective",
      "crime",
      "classic",
      "arabic"
    ],
    "desc": "أشهر ألغاز هيركيول بوارو داخل قطار عالق في الثلوج حيث كل راكب مشتبه به.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 256,
    "avgMinutes": 294,
    "fame": 92
  },
  {
    "id": "cur_christie_and_then_ar",
    "title": "ثم لم يبق أحد (عشرة عبيد صغار)",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "",
    "query": "ثم لم يبق أحد أجاثا كريستي",
    "tags": [
      "mystery",
      "detective",
      "thriller",
      "crime",
      "arabic"
    ],
    "desc": "عشرة غرباء في جزيرة معزولة يواجهون حكماً غامضاً واحداً تلو الآخر.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 272,
    "avgMinutes": 313,
    "fame": 92
  },
  {
    "id": "cur_christie_nile_ar",
    "title": "موت على النيل",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "",
    "query": "موت على النيل أجاثا كريستي",
    "tags": [
      "mystery",
      "detective",
      "crime",
      "egypt",
      "arabic"
    ],
    "desc": "رحلة نيلية فاخرة في مصر تتحول إلى لغز قتل معقد أمام عبقري التحقيق بوارو.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 279,
    "avgMinutes": 321,
    "fame": 78
  },
  {
    "id": "cur_doyle_sherlock_ar",
    "title": "مغامرات شيرلوك هولمز الكاملة (بالعربية)",
    "author": "آرثر كونان دويل",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "",
    "query": "مغامرات شيرلوك هولمز آرثر كونان دويل",
    "tags": [
      "mystery",
      "detective",
      "classic",
      "arabic"
    ],
    "desc": "التحقيقات الذكية والاستنتاجات المنطقية المدهشة لشيرلوك هولمز وواطسون بالعربية.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 396,
    "avgMinutes": 455,
    "fame": 78
  },
  {
    "id": "cur_doyle_baskerville_ar",
    "title": "كلب آل باسكرفيل",
    "author": "آرثر كونان دويل",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/arabicbooks_book_20260503_fe1558",
    "query": "كلب آل باسكرفيل آرثر كونان دويل",
    "tags": [
      "mystery",
      "detective",
      "crime",
      "classic",
      "arabic"
    ],
    "desc": "أشهر روايات شيرلوك هولمز في مواجهة لعنة عائلية غامضة وسط الضباب.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 389,
    "avgMinutes": 447,
    "fame": 78
  },
  {
    "id": "cur_dostoevsky_crime_ar",
    "title": "الجريمة والعقاب",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/06/1b/b7/061bb739-56a7-ffbd-712d-3d24dc58a4d2/1048938029.jpg/400x400bb.jpg",
    "query": "الجريمة والعقاب دوستويفسكي",
    "tags": [
      "classic",
      "psychology",
      "crime",
      "philosophy",
      "arabic"
    ],
    "desc": "التحفة النفسية والفلسفية الأعظم حول الضمير والذنب والصراع الداخلي لراسكولنيكوف.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 640,
    "avgMinutes": 736,
    "fame": 92
  },
  {
    "id": "cur_dostoevsky_white_ar",
    "title": "الليالي البيضاء",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/78/66/dc/7866dc2c-8704-ba11-19ac-80310091f9b2/1044145637.jpg/400x400bb.jpg",
    "query": "الليالي البيضاء دوستويفسكي",
    "tags": [
      "classic",
      "novel",
      "psychology",
      "arabic"
    ],
    "desc": "حكاية حالم وحيد يلتقي بناستينكا على مدى أربع ليالٍ ساهرة في بطرسبورغ.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 120,
    "avgMinutes": 162,
    "fame": 92
  },
  {
    "id": "cur_dostoevsky_gambler_ar",
    "title": "المقامر",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/noor-book.com-7-2",
    "query": "المقامر دوستويفسكي",
    "tags": [
      "classic",
      "psychology",
      "novel",
      "arabic"
    ],
    "desc": "تشريح نفسي مذهل لهوس المقامرة والاندفاع البشري.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 461,
    "avgMinutes": 622,
    "fame": 78
  },
  {
    "id": "cur_hugo_miserables_ar",
    "title": "البؤساء",
    "author": "فيكتور هوجو",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication128/v4/84/4d/53/844d532d-e803-7280-0792-200771d0b08f/cover.jpg/400x400bb.jpg",
    "query": "البؤساء فيكتور هوجو",
    "tags": [
      "classic",
      "novel",
      "history",
      "arabic"
    ],
    "desc": "ملحمة جان فالجان والعدالة والرحمة في قلب فرنسا القرن التاسع عشر.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 324,
    "avgMinutes": 437,
    "fame": 78
  },
  {
    "id": "cur_coelho_alchemist_ar",
    "title": "الخيميائي",
    "author": "باولو كويلو",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/40cee10c-4748-4815-8645-a896c6b5dd3f-192X290.png",
    "query": "الخيميائي باولو كويلو",
    "tags": [
      "classic",
      "novel",
      "philosophy",
      "arabic"
    ],
    "desc": "رحلة الراعي سانتياغو من الأندلس إلى أهرامات مصر بحثاً عن كنزه وأسطورته الشخصية.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 184,
    "avgMinutes": 248,
    "fame": 92
  },
  {
    "id": "cur_brown_davinci_ar",
    "title": "شيفرة دافنشي",
    "author": "دان براون",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/dalilalshahed1029",
    "query": "شيفرة دافنشي دان براون",
    "tags": [
      "mystery",
      "thriller",
      "crime",
      "history",
      "arabic"
    ],
    "desc": "مطاردة ألغاز فنية وتاريخية تبدأ بجريمة غامضة في متحف اللوفر.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 282,
    "avgMinutes": 324,
    "fame": 78
  },
  {
    "id": "cur_shafak_40_rules_ar",
    "title": "قواعد العشق الأربعون",
    "author": "إلف شفق",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://cdn.abjjad.com/pub/44a22888-7eea-4714-9c54-3dbf463eccdd-192X290.png",
    "query": "قواعد العشق الأربعون إليف شفق",
    "tags": [
      "novel",
      "philosophy",
      "classic",
      "arabic"
    ],
    "desc": "قصتان متوازيتان عبر الزمان تربطان بين إيلا وشمس التبريزي وجلال الدين الرومي.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 408,
    "avgMinutes": 551,
    "fame": 78
  },
  {
    "id": "cur_orwell_1984_ar",
    "title": "رواية 1984 (الترجمة العربية الكاملة)",
    "author": "جورج أورويل",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/moharram1965_gmail_1984_201706",
    "query": "1984 جورج أورويل",
    "tags": [
      "dystopia",
      "classic",
      "politics",
      "philosophy",
      "arabic"
    ],
    "desc": "الكلاسيكية الخالدة عن الأخ الأكبر والرقابة الشاملة وصراع الحرية الفردية.",
    "subCat": "الرواية العالمية - ديستوبيا وفلسفة",
    "microTags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "أدب سياسي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 340,
    "avgMinutes": 459,
    "fame": 92
  },
  {
    "id": "cur_marquez_solitude_ar",
    "title": "مئة عام من العزلة",
    "author": "غابرييل غارسيا ماركيز",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/contact_ikra_20190610_2150",
    "query": "مئة عام من العزلة ماركيز",
    "tags": [
      "classic",
      "novel",
      "literature",
      "arabic"
    ],
    "desc": "أعظم روايات الواقعية السحرية عن أجيال عائلة بوينديا في قرية ماكوندو.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 472,
    "avgMinutes": 637,
    "fame": 78
  },
  {
    "id": "cur_taha_relations",
    "title": "علاقات خطرة",
    "author": "د. محمد طه",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/J3-dwV1mJnxuUY7gCiVvzdaMLQNl_awmHWAN-nUT14JpNdUIfBiJXjOdhsTyGnmzRlY-20K05W1c9ezh7_s4Ht6OK5MwdaK5zj5I2Q3N7a-6besnrfpeiYFj110eUXOu6Wf80bwqeYNEDmtM1yvwL9LIYiYe0tW34IeJlMDZ2bCRLdhn9tI8Nui5VgvATBpyDKFOQ7zeq8jAQ-isY2a03MMpaR0FxeAbntLvTi4_HH9N9iCeKOvBs5UWw_zyPWlqjCQ4dFnwfyjSx9R5da8OcrRAqDaKobPryjl1-0DPsyEgobldg3qQAfcWrh_Msr-agMaMQGxBemSofbE7YSbdlQ.jpg",
    "query": "علاقات خطرة محمد طه",
    "tags": [
      "psychology",
      "arabic",
      "therapy",
      "relationships"
    ],
    "desc": "تشريح علمي وبسيط لأنماط العلاقات المؤذية والحدود النفسية الصحية.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 211,
    "avgMinutes": 243,
    "fame": 78
  },
  {
    "id": "cur_taha_khuruj",
    "title": "الخروج عن النص",
    "author": "د. محمد طه",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/NwEPypjTsvdMgwcy1bBu7AFy8bY97MWI6RJoeOltYZwNO-P4dIlGTKYiYuv2U3BSxF58gf7Ip4h4TY34EcFs3OWURVofHP_7-ho2VRVqh36bQcWuRl1mz2i6KvbgzzqPZOZ_9a4t22Q4d5TIbYlnUx3DgzW_YZ-9F9PV6sn8ncrbXTVVnRjQcH2R3SsZFfR-DGv9pvDpoWD_k1VkXMj8ESs9PgjHt5Q6LqC9zAeUD7NW1h4Jg-ngMO--Zhd4f7EgScRR5QSApXHLzoF-JqbH2q7OPjTucdat-kFkFVifvnIFuYXZhExDiq8N29Ud82niM63K62Ak2yZY1S-WWNHQQA.jpg",
    "query": "الخروج عن النص محمد طه",
    "tags": [
      "psychology",
      "arabic",
      "habits",
      "self"
    ],
    "desc": "دليل نفسي لاكتشاف الذات وفهم الجروح القديمة والتحرر من الأدوار المفروضة.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 259,
    "avgMinutes": 298,
    "fame": 78
  },
  {
    "id": "cur_taha_flamingo",
    "title": "لأ بطعم الفلامنكو",
    "author": "د. محمد طه",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://covers.openlibrary.org/b/id/10859875-M.jpg",
    "query": "لأ بطعم الفلامنكو محمد طه",
    "tags": [
      "psychology",
      "arabic",
      "boundaries",
      "self"
    ],
    "desc": "فن قول \"لا\" بوعي نفسي دون خوف أو جلد للذات.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 259,
    "avgMinutes": 298,
    "fame": 78
  },
  {
    "id": "cur_emad_faragh",
    "title": "ممتلئ بالفراغ",
    "author": "د. عماد رشاد عثمان",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/freebookar_20230920",
    "query": "ممتلئ بالفراغ عماد رشاد عثمان",
    "tags": [
      "psychology",
      "arabic",
      "therapy",
      "healing"
    ],
    "desc": "فهم الإدمان السلوكي والتعافي من الفراغ العاطفي بأسلوب علاجي عميق.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 204,
    "avgMinutes": 235,
    "fame": 78
  },
  {
    "id": "cur_emad_abi",
    "title": "أبي الذي أكره",
    "author": "د. عماد رشاد عثمان",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/DmnxwueeUgTnZPKgShNArj7Hd4jSoVjCXgVJSLNh2hbW_8RAqNV70jyat75yIrUG7h24jTDlwGtFxXW2WNzEp7zNRGf12_9RYMx25OWnd-H--s2a_DRZZu39RbXE7mljj4JeS9EPmRWG40BwbIqHLEsV2ean1CwCbwCHvGfBtFQpAo87mDzaDRw8VifEpRdUG6Z4CEmpm9XlsNyXNkwWTZkSK4PxXY5WdsbI56UPy1ScIyOgLuInlVj6q6jaQdMDe0H_Iy9Lsm9XUnF7GCKc7ytrpqhkE-RaK5I7ubqa4pNpiuDUbYDD5EvqMSaAOTMcUOV0EHf7KNmYLYTERTnMWg.jpg",
    "query": "أبي الذي أكره عماد رشاد عثمان",
    "tags": [
      "psychology",
      "arabic",
      "therapy",
      "trauma"
    ],
    "desc": "رحلة فهم جراح الطفولة والتعافي من العلاقات العائلية المؤلمة.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 247,
    "avgMinutes": 284,
    "fame": 78
  },
  {
    "id": "cur_huzaimi_strong",
    "title": "الشخصية القوية",
    "author": "ياسر الحزيمي",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/E4FVrxdg87qsDNUmh3gRnrkSAfnxANeXSEiAFUpTsjnItNT1VeH-48rBq0l2llB7Bnl_nHa44_TQMs3w93FhzyE-DPS0jRy9SvbtSOhTIjhE16ApYiusMV3HuFMkLcbpmxTphmUqp7T0qM2hCiQYw_ZwvGpewAtPfDQ_oPZ_uGYzMAq97Xmdo9CfeIsC2KSUJ8c16G1bbQ4gjHO0ceSiV022moy8_RZzT3SDAAspe7rwhPeUbzZjJdJJDYtyf-4GrEf4HiKjFYV0tZzewrZzcLTCGlJx7OTIGIFSw5LMzMsSJZji2GPWmPpJ1cjL6sgGUKPUKKZszg1ivCBDQupDpw.jpg",
    "query": "الشخصية القوية ياسر الحزيمي",
    "tags": [
      "psychology",
      "arabic",
      "persuasion",
      "confidence"
    ],
    "desc": "مفاتيح الاتزان النفسي وتطوير المهارات الاجتماعية والقيادية.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 248,
    "avgMinutes": 285,
    "fame": 78
  },
  {
    "id": "cur_fiqi_control",
    "title": "قوة التحكم في الذات",
    "author": "د. إبراهيم الفقي",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/jamal6565_googlemail_8_20140623",
    "query": "قوة التحكم في الذات إبراهيم الفقي",
    "tags": [
      "psychology",
      "arabic",
      "habits",
      "mindset"
    ],
    "desc": "كيف تعيد برمجة أفكارك ومشاعرك وتتحكم في مسار حياتك اليومية.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 194,
    "avgMinutes": 223,
    "fame": 78
  },
  {
    "id": "cur_wardi_khawariq",
    "title": "خوارق اللاشعور — أسرار الشخصية الناجحة",
    "author": "د. علي الوردي",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "https://archive.org/services/img/AAlexandrina-017590",
    "query": "خوارق اللاشعور علي الوردي",
    "tags": [
      "psychology",
      "arabic",
      "sociology",
      "philosophy"
    ],
    "desc": "دراسة رائدة لعالم الاجتماع علي الوردي حول العقل الباطن وتشكيل الشخصية.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 211,
    "avgMinutes": 243,
    "fame": 78
  },
  {
    "id": "cur_frankl_meaning_ar",
    "title": "الإنسان يبحث عن المعنى",
    "author": "فيكتور فرانكل",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "الإنسان يبحث عن المعنى فيكتور فرانكل",
    "tags": [
      "psychology",
      "philosophy",
      "therapy",
      "classic",
      "arabic"
    ],
    "desc": "الكتاب الخالد في العلاج بالمعنى وقدرة الإنسان على الصمود وسط أقسى الظروف.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 192,
    "avgMinutes": 221,
    "fame": 92
  },
  {
    "id": "cur_carnegie_friends_ar",
    "title": "كيف تكسب الأصدقاء وتؤثر في الناس",
    "author": "ديل كارنيجي",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "كيف تكسب الأصدقاء وتؤثر في الناس ديل كارنيجي",
    "tags": [
      "psychology",
      "persuasion",
      "communication",
      "arabic"
    ],
    "desc": "المرجع الكلاسيكي الأشهر في فنون التواصل وكسب محبة الناس وتأثيرهم.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 253,
    "avgMinutes": 291,
    "fame": 78
  },
  {
    "id": "cur_covey_7habits_ar",
    "title": "العادات السبع للناس الأكثر فعالية",
    "author": "ستيفن كوفي",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "العادات السبع للناس الأكثر فعالية ستيفن كوفي",
    "tags": [
      "psychology",
      "habits",
      "strategy",
      "arabic"
    ],
    "desc": "منظومة متكاملة لإدارة الذات والأولويات وبناء العلاقات والنجاح المستدام.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 432,
    "avgMinutes": 497,
    "fame": 92
  },
  {
    "id": "cur_cialdini_influence_ar",
    "title": "التأثير: علم نفس الإقناع",
    "author": "روبرت سيالديني",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "التأثير علم نفس الإقناع روبرت سيالديني",
    "tags": [
      "psychology",
      "persuasion",
      "marketing",
      "arabic"
    ],
    "desc": "المبادئ الستة العلمية التي تجعل الناس يقولون نعم وكيف تحمي نفسك منها.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 336,
    "avgMinutes": 386,
    "fame": 92
  },
  {
    "id": "cur_kahneman_fast_slow_ar",
    "title": "التفكير السريع والبطيء",
    "author": "دانيال كانمان",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "التفكير السريع والبطيء دانيال كانمان",
    "tags": [
      "psychology",
      "behavioral",
      "decision",
      "arabic"
    ],
    "desc": "نظاما التفكير البشري والتحيزات المعرفية في كتاب الحائز على نوبل دانيال كانمان.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 512,
    "avgMinutes": 691,
    "fame": 92
  },
  {
    "id": "cur_greene_48laws_ar",
    "title": "48 قانوناً للقوة والسطوة",
    "author": "روبرت غرين",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "48 قانونا للقوة روبرت غرين",
    "tags": [
      "psychology",
      "persuasion",
      "strategy",
      "arabic"
    ],
    "desc": "قراءة تاريخية ونفسية حادة لديناميكيات النفوذ والتخطيط الاستراتيجي.",
    "subCat": "علم النفس - التأثير والتواصل",
    "microTags": [
      "علم نفس عملي",
      "فن الإقناع",
      "مهارات تواصل",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 213,
    "avgMinutes": 245,
    "fame": 78
  },
  {
    "id": "cur_med_ar_anatomy",
    "title": "أطلس تشريح جسم الإنسان المصور بالعربية",
    "author": "د. سامي حنا / مراجع طبية عربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "أطلس تشريح جسم الإنسان بالعربية PDF",
    "tags": [
      "medicine",
      "anatomy",
      "arabic",
      "reference"
    ],
    "desc": "أطلس تشريحي مصور لأجهزة الجسم والعظام والعضلات والأعصاب بالمصطلحات العربية والإنجليزية.",
    "subCat": "الطب والأعصاب - علم الدماغ",
    "microTags": [
      "علم الأعصاب",
      "عمل الدماغ",
      "علوم طبية",
      "مرجع إكلينيكي"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 577,
    "avgMinutes": 894,
    "fame": 78
  },
  {
    "id": "cur_med_ar_physiology",
    "title": "أساسيات علم وظائف الأعضاء (الفيزيولوجيا الطبية)",
    "author": "مراجع الطب العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "علم وظائف الأعضاء فيزيولوجيا طبية عربي PDF",
    "tags": [
      "medicine",
      "physiology",
      "arabic"
    ],
    "desc": "شرح منظم لعمل القلب والكلى والجهاز العصبي والتنفس والغدد الصماء بالعربية.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 587,
    "avgMinutes": 910,
    "fame": 78
  },
  {
    "id": "cur_med_ar_ecg",
    "title": "الدليل السريع لقراءة تخطيط القلب الكهربائي (ECG)",
    "author": "مراجع أمراض القلب بالعربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "قراءة تخطيط القلب ECG بالعربية PDF",
    "tags": [
      "medicine",
      "cardiology",
      "ecg",
      "arabic"
    ],
    "desc": "خطوة بخطوة لفهم الموجات واضطرابات النظم والجلطات في تخطيط القلب.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 459,
    "avgMinutes": 711,
    "fame": 78
  },
  {
    "id": "cur_med_ar_pharma",
    "title": "مختصر علم الأدوية السريري (الفارماكولوجي بالعربية)",
    "author": "مراجع الصيدلة والطب العربي",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "علم الأدوية الفارماكولوجي بالعربية PDF",
    "tags": [
      "medicine",
      "pharmacology",
      "arabic"
    ],
    "desc": "تصنيفات الأدوية وآليات العمل والجرعات والتداخلات الدوائية لطلبة الطب والصيدلة.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 449,
    "avgMinutes": 696,
    "fame": 78
  },
  {
    "id": "cur_med_ar_firstaid",
    "title": "موسوعة الإسعافات الأولية والطوارئ الطبية",
    "author": "الهيئات الطبية العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "الإسعافات الأولية والطوارئ الطبية PDF",
    "tags": [
      "medicine",
      "clinical",
      "emergency",
      "arabic"
    ],
    "desc": "دليل عملي مصور للتعامل السريع مع الحالات الحرجة والإنعاش والكسور.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 670,
    "avgMinutes": 1038,
    "fame": 78
  },
  {
    "id": "cur_mustafa_loghz_mawt",
    "title": "لغز الموت ولغز الحياة",
    "author": "د. مصطفى محمود",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "لغز الموت مصطفى محمود",
    "tags": [
      "medicine",
      "philosophy",
      "science",
      "arabic"
    ],
    "desc": "تأملات علمية وفلسفية لدكتور مصطفى محمود في أسرار الجسد والوعي والحياة.",
    "subCat": "ثقافة عامة - تبسيط علوم وطبية",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "سرد إنساني"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 367,
    "avgMinutes": 422,
    "fame": 78
  },
  {
    "id": "cur_ibn_sina_qanun",
    "title": "القانون في الطب (مختارات النسخة العربية)",
    "author": "ابن سينا",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf",
    "cover": "",
    "query": "القانون في الطب ابن سينا PDF",
    "tags": [
      "medicine",
      "classic",
      "history",
      "arabic"
    ],
    "desc": "الموسوعة الطبية الخالدة التي اعتمدها الشرق والغرب قروناً في التشخيص والعلاج.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 582,
    "avgMinutes": 902,
    "fame": 78
  },
  {
    "id": "cur_med_ar_neuro",
    "title": "مدخل إلى علم الأعصاب ووظائف الدماغ",
    "author": "سلسلة الثقافة العلمية العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "علم الأعصاب والدماغ بالعربية PDF",
    "tags": [
      "medicine",
      "neuroscience",
      "brain",
      "arabic"
    ],
    "desc": "نظرة عربية واضحة على السيالات العصبية والذاكرة واللدونة الدماغية.",
    "subCat": "الطب والأعصاب - علم الدماغ",
    "microTags": [
      "علم الأعصاب",
      "عمل الدماغ",
      "علوم طبية",
      "مرجع إكلينيكي"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 709,
    "avgMinutes": 1099,
    "fame": 78
  },
  {
    "id": "cur_kiyosaki_rich_ar",
    "title": "الأب الغني والأب الفقير",
    "author": "روبرت كيوساكي",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/e7ogz91OyRe8eSNvzsc8txKDM9YQml343K1SnnxVvslFuIUYLOMLEUBbPlRJCZ7IqREDoG0AV9LAs6uuWW9WX7BlvV2VMjxzZzNRw0awhf6IDT7tIZpC3CQ2Z8Vqd8M_AJFXa96gZ1EPVMNZxPEOH0O4kwj-TlXi2see_Sqbml8aM-PBXeCKI8CH93oyTfYcRyD8IakdTKFbXk1_lurYkhmG2_vXN5NJlGXJNWFSAQQ3S6aygw8e4MgY6tKTXKT6Ciq0ixrMwuEXgobQlfw83jie3-NWrN8EhqPlLYHi7JVSlIaNZivI5HeGzsO30DJoxDZPpXaw7gwXiKtC2b2mzQ.jpg",
    "query": "الأب الغني والأب الفقير روبرت كيوساكي",
    "tags": [
      "finance",
      "business",
      "strategy",
      "arabic"
    ],
    "desc": "مبادئ الذكاء المالي والفارق الجوهري بين الأصول والالتزامات.",
    "subCat": "الأعمال والنجاح - ذكاء مالي",
    "microTags": [
      "ذكاء مالي",
      "استثمار وريادة",
      "تطوير الذات"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 240,
    "avgMinutes": 276,
    "fame": 92
  },
  {
    "id": "cur_clason_babylon_ar",
    "title": "أغنى رجل في بابل",
    "author": "جورج كلاسون",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/jjUgzJyyC-fbpJy4C9lnzNJN190fIgbV9JbyQa-uth9Il0pakavWNwl_2dFRdp8xCtf-q22JGXTIbyrhGkGej_k52WdNvrbhLTED6tk1gQWACh2CUFCNSDs0wsXCkNXHnB5tv1LHnwxidK03yZ7cGMQmlXWW2MUeDPEBO1reWc9gV389e28CJxZ9Ml3tARr9uGDs0Dw9yCGUYbRggJlyQaaXJfTLuK6Jg7ynO2YRt8G5GIo7_V9VmEoGKa8e3QLXQb6ATqX_j9sZB576I09chuJj91ObttefwEOY3dX5F2udblgYWR_bIm0Be9Ls7KzfEOozu1Qa7Q51G7LtQgGmdg.jpg",
    "query": "أغنى رجل في بابل جورج كلاسون",
    "tags": [
      "finance",
      "business",
      "classic",
      "arabic"
    ],
    "desc": "قواعد الادخار وتنمية الثروة مروية عبر حكايات بابل القديمة البسيطة.",
    "subCat": "الأعمال والنجاح - ذكاء مالي",
    "microTags": [
      "ذكاء مالي",
      "استثمار وريادة",
      "تطوير الذات"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 160,
    "avgMinutes": 184,
    "fame": 92
  },
  {
    "id": "cur_hill_think_grow_ar",
    "title": "فكر تصبح غنياً",
    "author": "نابليون هيل",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/Mc6ysi313gojr5gsW_OlO3PjGsyxZxM5j4-jcLExOe7oKA8NnMwJhpmRd1XtQ6Q0xZChmGmXiGgusIAUjZ7WdRNkj896Re-MrbCMkKDsc_hxl-5meA9388hUrBQAZewV6o5XRZwb1MWlmEkKd7VflZRGXr75ssKbpbOoG8xjo-fmsgmPueuyWiYtvrGQvyrwMWPl6oXwKRHm7L8aplv2JDl5RXg7uI8UXoE94qzx9Vlu8epNS5NFP9ipKfyJMGRWD1lXZyzYcenRwTHM_EDlIFwANRB944Ju1D6bQr2UhBwMz8WMMLFC4AsnX9DegFySOJYXXAeKv6jeeWNhbVnmew.jpg",
    "query": "فكر تصبح غنيا نابليون هيل",
    "tags": [
      "business",
      "mindset",
      "strategy",
      "arabic"
    ],
    "desc": "ثمرة سنوات من دراسة رواد الصناعة حول قوة الهدف والانضباط والتخطيط.",
    "subCat": "الأعمال والنجاح - ذكاء مالي",
    "microTags": [
      "ذكاء مالي",
      "استثمار وريادة",
      "تطوير الذات"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 275,
    "avgMinutes": 316,
    "fame": 78
  },
  {
    "id": "cur_suwaidan_leader",
    "title": "صناعة القائد",
    "author": "د. طارق السويدان",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/vj51VT4uVUkJf1Rpm4kFDKWJ8tidQ3u7n0eOE6O0oFFWi8lHrc1N-QrcomIYte6lDX_Vc1umAp4DTEppqkxPg_NxZJ_nvhh_TRmWE9f8yTnhKDGkC6nSSx7OQXKfHy-NXQ_uBCfmzBGFkGHZ562I5mq3qA0KBSA9ErOIKLrtJSXy8W5fb07MmCg3YdgBZMZPMlUuoD3eybghJU5AglEcHBLFReCe-XsbwfVjr7-_bN1CUm5fov3Zmg5kh_xPh7Zd4eNm2MZ1GX614a4sxCX5kDLk9OBQnJJ07XhT_2s6_WcqPdoyn1u-8mw-vqiHdcS0dmIIW3nBLbHnH06Ye8tHeA.jpg",
    "query": "صناعة القائد طارق السويدان",
    "tags": [
      "leadership",
      "strategy",
      "business",
      "arabic"
    ],
    "desc": "مهارات القيادة والتخطيط وبناء الفرق بأسلوب عربي عملي.",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 211,
    "avgMinutes": 243,
    "fame": 78
  },
  {
    "id": "cur_mkt_ar_blue_ocean",
    "title": "استراتيجية المحيط الأزرق",
    "author": "تشان كيم ورينيه موبورن",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "",
    "query": "استراتيجية المحيط الأزرق بالعربية PDF",
    "tags": [
      "marketing",
      "strategy",
      "business",
      "arabic"
    ],
    "desc": "كيف تبتكر مساحات سوقية جديدة بلا منافسة دموية.",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 225,
    "avgMinutes": 259,
    "fame": 78
  },
  {
    "id": "cur_suntzu_war_ar",
    "title": "فن الحرب (النسخة العربية المشروحة)",
    "author": "سون تزو",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "cover": "",
    "query": "فن الحرب سون تزو PDF",
    "tags": [
      "strategy",
      "classic",
      "business",
      "arabic"
    ],
    "desc": "قواعد التخطيط الاستراتيجي والانتصار بأقل خسائر في القيادة والأعمال.",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 243,
    "avgMinutes": 279,
    "fame": 78
  },
  {
    "id": "cur_khaldun_muqaddimah",
    "title": "مقدمة ابن خلدون",
    "author": "عبد الرحمن ابن خلدون",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/97/2f/9d/972f9d17-ae81-9aad-4afe-6b45f84e660c/1041782614.jpg/400x400bb.jpg",
    "query": "مقدمة ابن خلدون PDF",
    "tags": [
      "history",
      "philosophy",
      "sociology",
      "classic",
      "arabic"
    ],
    "desc": "الكتاب المؤسس لعلم الاجتماع وفلسفة التاريخ وقوانين صعود الأمم وسقوطها.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 314,
    "avgMinutes": 424,
    "fame": 78
  },
  {
    "id": "cur_ibn_hazm_tawq",
    "title": "طوق الحمامة في الألفة والألاف",
    "author": "ابن حزم الأندلسي",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "طوق الحمامة ابن حزم",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "psychology"
    ],
    "desc": "أدق دراسة أدبية ونفسية في التراث الأندلسي عن الحب والإنسان.",
    "subCat": "التاريخ والفكر - تاريخ أندلسي",
    "microTags": [
      "تاريخ أندلسي",
      "حضارة وتاريخ",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 180,
    "avgMinutes": 243,
    "fame": 92
  },
  {
    "id": "cur_bennabi_shuroot",
    "title": "شروط النهضة",
    "author": "مالك بن نبي",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "شروط النهضة مالك بن نبي",
    "tags": [
      "thought",
      "philosophy",
      "history",
      "arabic"
    ],
    "desc": "تحليل حضاري عميق لعناصر البناء الحضاري: الإنسان والتراب والوقت.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 447,
    "avgMinutes": 603,
    "fame": 78
  },
  {
    "id": "cur_izetbegovic_islam",
    "title": "الإسلام بين الشرق والغرب",
    "author": "علي عزت بيجوفيتش",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "https://cdn4.telesco.pe/file/ByL3yRj73DEC7VpfQeeKtN6O5OBQu56jQCHzVi_Om6ul6SyC0pQIefKxbK74-HZZO0hCS0EhWsmPlAuqtFjQ4ulWspa43Db6O_BfCxDkmasZohI7oYPBb2YSOCL7X_cr7WujDflO73e06IHrizc8Lzvl6Wb2oNSGDHuGI4iD9Fi-UHxKiAmStk34dDSRQiCXKTvTtbVZZwX7Sqpu1aB6O7e2E9vT6txiXK9NmP1f3y711gBLXxkQfgxRxWOXenfZfQYxKTUUjJNmkW3dYeuz-ruJ8N3fdb723G_vDXRI2c29tZxbYY7wOJQrHE921U3nw-gCfyBG6iEJSHgDd-LTmg.jpg",
    "query": "الإسلام بين الشرق والغرب علي عزت بيجوفيتش",
    "tags": [
      "philosophy",
      "thought",
      "history",
      "arabic"
    ],
    "desc": "دراسة فكرية نافذة لموقع الإنسان بين المادة والروح والدين والعلم والفن.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 443,
    "avgMinutes": 598,
    "fame": 78
  },
  {
    "id": "cur_messiri_rihlati",
    "title": "رحلتي الفكرية في البذور والجذور والثمر",
    "author": "د. عبد الوهاب المسيري",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "رحلتي الفكرية عبد الوهاب المسيري",
    "tags": [
      "philosophy",
      "biography",
      "thought",
      "arabic"
    ],
    "desc": "سيرة فكرية ونقدية غنية تكشف تطور المنهج والرؤية الحضارية للمسيري.",
    "subCat": "التاريخ والفكر - سيرة ذاتية وفكر",
    "microTags": [
      "سيرة ذاتية",
      "فلسفة",
      "فكر وتاريخ"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 453,
    "avgMinutes": 612,
    "fame": 78
  },
  {
    "id": "cur_aqqad_omar",
    "title": "عبقرية عمر",
    "author": "عباس محمود العقاد",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "عبقرية عمر عباس محمود العقاد",
    "tags": [
      "history",
      "biography",
      "classic",
      "arabic"
    ],
    "desc": "دراسة في الشخصية والقيادة والعدل في سيرة الفاروق عمر بن الخطاب.",
    "subCat": "التاريخ والفكر - سيرة ذاتية وفكر",
    "microTags": [
      "سيرة ذاتية",
      "فلسفة",
      "فكر وتاريخ"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 311,
    "avgMinutes": 420,
    "fame": 78
  },
  {
    "id": "cur_aqqad_tafkeer",
    "title": "التفكير فريضة إسلامية",
    "author": "عباس محمود العقاد",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "التفكير فريضة إسلامية العقاد",
    "tags": [
      "philosophy",
      "thought",
      "arabic"
    ],
    "desc": "كتاب كلاسيكي عميق في مكانة العقل والنظر والتفكر في الحضارة الإسلامية.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 408,
    "avgMinutes": 551,
    "fame": 78
  },
  {
    "id": "cur_ghazali_munqidh",
    "title": "المنقذ من الضلال",
    "author": "أبو حامد الغزالي",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "المنقذ من الضلال الغزالي",
    "tags": [
      "philosophy",
      "classic",
      "thought",
      "arabic"
    ],
    "desc": "الرحلة الفكرية للبحث عن اليقين المعرفي ومراجعة المذاهب الفلسفية.",
    "subCat": "التاريخ والفكر - سيرة ذاتية وفكر",
    "microTags": [
      "سيرة ذاتية",
      "فلسفة",
      "فكر وتاريخ"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 434,
    "avgMinutes": 586,
    "fame": 78
  },
  {
    "id": "cur_ghazali_m_jaddid",
    "title": "جدد حياتك",
    "author": "الشيخ محمد الغزالي",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "جدد حياتك محمد الغزالي",
    "tags": [
      "thought",
      "psychology",
      "self",
      "arabic"
    ],
    "desc": "حوار فكري رفيع بين التوجيه الروحي وعلم النفس العملي لعلاج القلق وبناء التفاؤل.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 488,
    "avgMinutes": 659,
    "fame": 78
  },
  {
    "id": "cur_serjani_andalus",
    "title": "قصة الأندلس من الفتح إلى السقوط",
    "author": "د. راغب السرجاني",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "قصة الأندلس راغب السرجاني",
    "tags": [
      "history",
      "andalus",
      "arabic"
    ],
    "desc": "سرد تاريخي شامل لثمانية قرون من الحضارة والعمران في الأندلس.",
    "subCat": "التاريخ والفكر - تاريخ أندلسي",
    "microTags": [
      "تاريخ أندلسي",
      "حضارة وتاريخ",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 620,
    "avgMinutes": 837,
    "fame": 92
  },
  {
    "id": "cur_ar_nahw_wadih",
    "title": "النحو الواضح في قواعد اللغة العربية",
    "author": "علي الجارم ومصطفى أمين",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf / epub",
    "cover": "",
    "query": "النحو الواضح علي الجارم ومصطفى أمين",
    "tags": [
      "arabic",
      "grammar",
      "language",
      "classic"
    ],
    "desc": "أسهل وأوضح كتاب لتعلم قواعد النحو العربي بالأمثلة والتدريبات المتدرجة.",
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة ونحو",
      "مهارات لغوية",
      "ثقافة عامة"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 461,
    "avgMinutes": 715,
    "fame": 78
  },
  {
    "id": "cur_ar_balagha_wadiha",
    "title": "البلاغة الواضحة (البيان والمعاني والبديع)",
    "author": "علي الجارم ومصطفى أمين",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf / epub",
    "cover": "",
    "query": "البلاغة الواضحة علي الجارم",
    "tags": [
      "arabic",
      "rhetoric",
      "literature",
      "language"
    ],
    "desc": "مدخل ممتع وعملي لتذوق الجمال الأسلوبي والتشبيه والاستعارة والبيان العربي.",
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة ونحو",
      "مهارات لغوية",
      "ثقافة عامة"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 492,
    "avgMinutes": 763,
    "fame": 78
  },
  {
    "id": "cur_ar_fiqh_lugha",
    "title": "فقه اللغة وسر العربية",
    "author": "أبو منصور الثعالبي",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf / epub",
    "cover": "",
    "query": "فقه اللغة وسر العربية الثعالبي",
    "tags": [
      "arabic",
      "language",
      "classic"
    ],
    "desc": "كنز لغوي يصنف دقائق المعاني والفروق اللفظية في اللغة العربية.",
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة ونحو",
      "مهارات لغوية",
      "ثقافة عامة"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 459,
    "avgMinutes": 711,
    "fame": 78
  },
  {
    "id": "cur_ar_jahiz_bayan",
    "title": "البيان والتبيين",
    "author": "أبو عثمان الجاحظ",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf / epub",
    "cover": "",
    "query": "البيان والتبيين الجاحظ",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "rhetoric"
    ],
    "desc": "أحد أمهات كتب الأدب والبلاغة والخطابة في التراث العربي.",
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة ونحو",
      "مهارات لغوية",
      "ثقافة عامة"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 563,
    "avgMinutes": 873,
    "fame": 78
  },
  {
    "id": "cur_ar_deutsch_guide",
    "title": "دليل تعلم الألمانية بالعربية (القواعد والمحادثة A1–B1)",
    "author": "مراجع اللغات العربية",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf",
    "cover": "",
    "query": "تعلم اللغة الألمانية للمبتدئين بالعربية PDF",
    "tags": [
      "german",
      "language",
      "arabic",
      "learning"
    ],
    "desc": "شرح مبسط بالعربية لقواعد اللغة الألمانية والأفعال والمحادثات اليومية.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 444,
    "avgMinutes": 688,
    "fame": 78
  },
  {
    "id": "cur_ar_english_grammar",
    "title": "الشامل في قواعد اللغة الإنجليزية بالشرح العربي",
    "author": "مراجع اللغات العربية",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf",
    "cover": "",
    "query": "قواعد اللغة الإنجليزية بالشرح العربي PDF",
    "tags": [
      "english",
      "grammar",
      "language",
      "arabic"
    ],
    "desc": "الأزمنة والتراكيب الشائعة مع أمثلة مترجمة وتمرينات عملية.",
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة ونحو",
      "مهارات لغوية",
      "ثقافة عامة"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 655,
    "avgMinutes": 1015,
    "fame": 78
  },
  {
    "id": "cur_ar_python_hsoub",
    "title": "البرمجة بلغة بايثون — الدليل الشامل بالعربية",
    "author": "سلسلة أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "",
    "query": "البرمجة بلغة بايثون حسوب PDF",
    "tags": [
      "programming",
      "python",
      "arabic",
      "tech"
    ],
    "desc": "مرجع عربي رصين ومنسق لتعلم بايثون من الأساسيات حتى البرمجة كائنية التوجه.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 385,
    "avgMinutes": 597,
    "fame": 78
  },
  {
    "id": "cur_ar_js_hsoub",
    "title": "مدخل إلى تطوير الويب وجافاسكربت بالعربية",
    "author": "سلسلة البرمجة العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "",
    "query": "تعلم جافاسكربت بالعربية حسوب PDF",
    "tags": [
      "programming",
      "javascript",
      "web",
      "arabic"
    ],
    "desc": "أساسيات البرمجة التفاعلية للويب والتعامل مع الواجهات بلغة عربية واضحة.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 612,
    "avgMinutes": 949,
    "fame": 78
  },
  {
    "id": "cur_ar_linux_cmd",
    "title": "سطر الأوامر في لينكس من البداية إلى الاحتراف بالعربية",
    "author": "المجتمع العربي للبرمجيات الحرة",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "",
    "query": "سطر أوامر لينكس بالعربية PDF",
    "tags": [
      "linux",
      "programming",
      "arabic",
      "tech"
    ],
    "desc": "دليل عربي مجاني شامل لإدارة الأنظمة والبرمجة بالصدفة (Bash) في لينكس.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 714,
    "avgMinutes": 1107,
    "fame": 78
  },
  {
    "id": "cur_ar_ai_ml",
    "title": "مقدمة في الذكاء الاصطناعي وتعلم الآلة بالعربية",
    "author": "مراجع التقنية العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf",
    "cover": "",
    "query": "مقدمة الذكاء الاصطناعي وتعلم الآلة بالعربية PDF",
    "tags": [
      "ai",
      "machine learning",
      "programming",
      "arabic"
    ],
    "desc": "المفاهيم الأساسية للشبكات العصبية وتعلم الآلة ومعالجة البيانات بالعربية.",
    "subCat": "البرمجة والذكاء - الذكاء الاصطناعي",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 605,
    "avgMinutes": 938,
    "fame": 78
  },
  {
    "id": "cur_ar_sql_db",
    "title": "أساسيات قواعد البيانات ولغة SQL بالعربية",
    "author": "سلسلة أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf / epub",
    "cover": "",
    "query": "قواعد البيانات SQL بالعربية حسوب PDF",
    "tags": [
      "sql",
      "database",
      "programming",
      "arabic"
    ],
    "desc": "تصميم الجداول والعلاقات والاستعلامات الاحترافية بالعربية.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 380,
    "avgMinutes": 589,
    "fame": 78
  },
  {
    "id": "cur_ar_cybersec",
    "title": "أساسيات الأمن السيبراني وحماية المعلومات بالعربية",
    "author": "مراجع الأمن السيبراني العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "format": "pdf",
    "cover": "",
    "query": "أساسيات الأمن السيبراني بالعربية PDF",
    "tags": [
      "security",
      "cybersecurity",
      "programming",
      "arabic"
    ],
    "desc": "مفاهيم الشبكات والتشفير وتأمين الأنظمة والتطبيقات للمبتدئين بالعربية.",
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 599,
    "avgMinutes": 928,
    "fame": 78
  },
  {
    "id": "cur_ar_monte_cristo",
    "title": "الكونت دي مونت كريستو",
    "author": "ألكسندر دوما",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "fame": 100,
    "cover": "",
    "query": "الكونت دي مونت كريستو ألكسندر دوما",
    "tags": [
      "classic",
      "mystery",
      "revenge",
      "novel"
    ],
    "desc": "أعظم روايات الانتقام والعدالة والمغامرة في الأدب العالمي بقلم ألكسندر دوما.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 363,
    "avgMinutes": 417
  },
  {
    "id": "cur_ar_metamorphosis",
    "title": "المسخ — The Metamorphosis",
    "author": "فرانس كافكا",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "fame": 99,
    "cover": "",
    "query": "رواية المسخ فرانس كافكا",
    "tags": [
      "classic",
      "philosophy",
      "kafka",
      "novel"
    ],
    "desc": "تحفة فرانس كافكا الأشهر حول الاغتراب الإنساني والتحول المفاجئ.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 112,
    "avgMinutes": 151
  },
  {
    "id": "cur_ar_stranger_camus",
    "title": "الغريب — The Stranger",
    "author": "ألبير كامو",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "fame": 99,
    "cover": "",
    "query": "رواية الغريب ألبير كامو",
    "tags": [
      "classic",
      "philosophy",
      "existential",
      "novel"
    ],
    "desc": "الرواية الحائزة على نوبل والتي رسّخت الأدب الفلسفي الوجودي في القرن العشرين.",
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "فلسفة",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 144,
    "avgMinutes": 194
  },
  {
    "id": "cur_ar_dorian_gray",
    "title": "صورة دوريان غراي",
    "author": "أوسكار وايلد",
    "lang": "ar",
    "cat": "mystery_classics",
    "format": "pdf / epub",
    "fame": 98,
    "cover": "",
    "query": "صورة دوريان غراي أوسكار وايلد",
    "tags": [
      "classic",
      "mystery",
      "gothic",
      "novel"
    ],
    "desc": "الرواية الكلاسيكية الشهيرة لأوسكار وايلد حول الجمال والضمير والازدواجية.",
    "subCat": "الغموض والإثارة - بوليسية وتحقيق",
    "microTags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "علم نفس عملي"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 388,
    "avgMinutes": 446
  },
  {
    "id": "cur_ar_khan_khalili",
    "title": "خان الخليلي",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "fame": 98,
    "cover": "",
    "query": "رواية خان الخليلي نجيب محفوظ",
    "tags": [
      "arabic",
      "novel",
      "classic",
      "cairo"
    ],
    "desc": "من أشهر روايات أديب نوبل نجيب محفوظ في قلب القاهرة الفاطمية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 308,
    "avgMinutes": 354
  },
  {
    "id": "cur_ar_torab_mas",
    "title": "تراب الماس",
    "author": "أحمد مراد",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "fame": 99,
    "cover": "",
    "query": "رواية تراب الماس أحمد مراد",
    "tags": [
      "arabic",
      "mystery",
      "thriller",
      "novel"
    ],
    "desc": "أكثر روايات التشويق والغموض العربية انتشاراً ومبيعاً في السنوات الأخيرة.",
    "subCat": "الأدب العربي - تشويق وخيال",
    "microTags": [
      "تشويق وغموض",
      "خيال معاصر",
      "سرد عربي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 253,
    "avgMinutes": 291
  },
  {
    "id": "cur_ar_muadhibun",
    "title": "المعذبون في الأرض",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf / epub",
    "fame": 98,
    "cover": "",
    "query": "المعذبون في الأرض طه حسين هنداوي",
    "tags": [
      "arabic",
      "classic",
      "literature",
      "hindawi"
    ],
    "desc": "روائع عميد الأدب العربي طه حسين في تصوير الريف المصري والعدالة الاجتماعية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 338,
    "avgMinutes": 389
  },
  {
    "id": "cur_ar_hepta",
    "title": "هيبتا",
    "author": "محمد صادق",
    "lang": "ar",
    "cat": "arabic_novels",
    "format": "pdf",
    "fame": 97,
    "cover": "",
    "query": "رواية هيبتا محمد صادق",
    "tags": [
      "arabic",
      "novel",
      "psychology",
      "drama"
    ],
    "desc": "رواية عربية شهيرة تستكشف المراحل السبع للعلاقات الإنسانية بزاوية نفسية.",
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "أدب عربي",
      "سرد إنساني",
      "ثقافة عامة"
    ],
    "tone": "narrative",
    "toneLabel": "سردي",
    "pages": 391,
    "avgMinutes": 450
  },
  {
    "id": "cur_ar_oqdak_nafsiya",
    "title": "عقدك النفسية سجنك الأبدي",
    "author": "يوسف الحسني",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "fame": 100,
    "cover": "",
    "query": "عقدك النفسية سجنك الأبدي يوسف الحسني",
    "tags": [
      "psychology",
      "arabic",
      "self-help",
      "mindset"
    ],
    "desc": "من أشهر كتب علم النفس العربية المعاصرة في تفكيك العقد النفسية وبناء الوعي الذاتي.",
    "subCat": "تطوير الذات - علم نفس عملي",
    "microTags": [
      "علم نفس عملي",
      "تطوير الذات",
      "صحة نفسية"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 221,
    "avgMinutes": 254
  },
  {
    "id": "cur_ar_power_of_now",
    "title": "قوة الآن — The Power of Now",
    "author": "إيكهارت تول",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "fame": 98,
    "cover": "",
    "query": "كتاب قوة الآن إيكهارت تول بالعربية",
    "tags": [
      "psychology",
      "mindfulness",
      "habits",
      "self-help"
    ],
    "desc": "الكتاب العالمي الأكثر مبيعاً في التحرر من القلق والعيش في اللحظة الحاضرة.",
    "subCat": "تطوير الذات - بناء العادات",
    "microTags": [
      "تطوير الذات",
      "بناء العادات",
      "إنتاجية",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 241,
    "avgMinutes": 277
  },
  {
    "id": "cur_ar_body_score",
    "title": "الجسد يتذكر كل شيء — The Body Keeps the Score",
    "author": "بيسل فان دير كولك",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "fame": 99,
    "cover": "",
    "query": "الجسد يتذكر كل شيء بيسل فان دير كولك",
    "tags": [
      "psychology",
      "neuroscience",
      "trauma",
      "healing"
    ],
    "desc": "المرجع العالمي الأشهر في فهم أثر الصدمات النفسية على الدماغ والجسد وطرق التعافي.",
    "subCat": "علم النفس - علم الأعصاب السلوكي",
    "microTags": [
      "علم نفس عملي",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 426,
    "avgMinutes": 575
  },
  {
    "id": "cur_ar_kawakibi_tyranny",
    "title": "طبائع الاستبداد ومصارع الاستعباد",
    "author": "عبد الرحمن الكواكبي",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "fame": 99,
    "cover": "",
    "query": "طبائع الاستبداد عبد الرحمن الكواكبي",
    "tags": [
      "history",
      "thought",
      "philosophy",
      "arabic"
    ],
    "desc": "أحد أعمدة الفكر العربي الحديث في تحليل أسباب النهضة والحرية وبناء المجتمعات.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 450,
    "avgMinutes": 608
  },
  {
    "id": "cur_ar_durant_civilization",
    "title": "قصة الحضارة (المختارات الكاملة)",
    "author": "ول ديورانت",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "fame": 100,
    "cover": "",
    "query": "قصة الحضارة ول ديورانت بالعربية",
    "tags": [
      "history",
      "civilization",
      "philosophy",
      "classic"
    ],
    "desc": "الموسوعة التاريخية الأشهر لتاريخ الحضارات البشرية والعلوم والفنون والفلسفة.",
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "فلسفة",
      "فكر وحضارة",
      "ثقافة عامة"
    ],
    "tone": "deep",
    "toneLabel": "عميق ودسم",
    "pages": 361,
    "avgMinutes": 487
  },
  {
    "id": "cur_ar_start_with_why",
    "title": "ابدأ بلماذا — Start With Why",
    "author": "سايمون سينك",
    "lang": "ar",
    "cat": "marketing_strategy",
    "format": "pdf / epub",
    "fame": 97,
    "cover": "",
    "query": "ابدأ بلماذا سايمون سينك بالعربية",
    "tags": [
      "marketing",
      "leadership",
      "strategy",
      "business"
    ],
    "desc": "كيف يصنع القادة والشركات العظيمة تأثيراً وإلهاماً يبدأ دائماً بسؤال: لماذا؟",
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "استراتيجية وتسويق",
      "ريادة أعمال",
      "قيادة وإدارة",
      "علم نفس عملي"
    ],
    "tone": "light",
    "toneLabel": "خفيف وسريع",
    "pages": 207,
    "avgMinutes": 238
  },
  {
    "id": "cur_ar_gray_anatomy_students",
    "title": "Gray's Anatomy for Students",
    "author": "Richard Drake",
    "lang": "en",
    "cat": "medicine_neuro",
    "format": "pdf",
    "fame": 99,
    "cover": "",
    "query": "Grays Anatomy for Students Drake PDF",
    "tags": [
      "medicine",
      "anatomy",
      "clinical",
      "medical"
    ],
    "desc": "المرجع الطبي العالمي الأشهر لتعلّم التشريح البشري برسوم واضحة وربط سريري.",
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "علوم طبية",
      "مرجع إكلينيكي",
      "تشريح وفسيولوجيا"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 667,
    "avgMinutes": 1034
  },
  {
    "id": "cur_ar_menschen_a1_guide",
    "title": "Menschen Deutsch A1–B1 الشامل بالعربية",
    "author": "Hueber / دلائل الألمانية",
    "lang": "ar",
    "cat": "languages_skills",
    "format": "pdf",
    "fame": 98,
    "cover": "",
    "query": "Menschen A1 A2 B1 Deutsch كتاب",
    "tags": [
      "german",
      "deutsch",
      "languages",
      "grammar"
    ],
    "desc": "السلسلة الأشهر عالمياً لتعلم اللغة الألمانية من الصفر حتى مستوى B1.",
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "تطوير الذات"
    ],
    "tone": "academic",
    "toneLabel": "أكاديمي",
    "pages": 442,
    "avgMinutes": 685
  },
  {
    "id": "cur_burnett_idiot_brain",
    "title": "المخ الأبله — The Idiot Brain",
    "author": "Dean Burnett",
    "lang": "ar",
    "cat": "medicine_neuro",
    "format": "pdf / epub",
    "cover": "",
    "query": "المخ الأبله دين برنيت The Idiot Brain",
    "tags": [
      "neuroscience",
      "brain",
      "science",
      "psychology",
      "popscience",
      "arabic"
    ],
    "subCat": "ثقافة عامة - تبسيط علوم",
    "microTags": [
      "تبسيط علوم",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس سلوكي",
      "علم نفس عملي",
      "سرد إنساني"
    ],
    "tone": "light",
    "pages": 318,
    "fame": 96,
    "desc": "جولة ساخرة ومبسطة داخل أسرار المخ البشري: لماذا ننسى، وكيف تتلاعب الذاكرة والانتباه وإدارة الوقت بقراراتنا.",
    "toneLabel": "خفيف وسريع",
    "avgMinutes": 366
  },
  {
    "id": "cur_hawking_brief_time",
    "title": "تاريخ موجز للزمان — A Brief History of Time",
    "author": "Stephen Hawking",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "تاريخ موجز للزمان ستيفن هوكينج Brief History of Time",
    "tags": [
      "science",
      "physics",
      "popscience",
      "philosophy",
      "classic",
      "arabic"
    ],
    "subCat": "ثقافة عامة - تبسيط علوم",
    "microTags": [
      "تبسيط علوم",
      "ثقافة عامة",
      "فلسفة",
      "تاريخ العلوم",
      "الكون والفيزياء"
    ],
    "tone": "deep",
    "pages": 256,
    "fame": 97,
    "desc": "الكتاب الكلاسيكي الأشهر في تبسيط علوم الكون والثقوب السوداء والزمن بأسلوب ممتع لغير المتخصصين.",
    "toneLabel": "عميق ودسم",
    "avgMinutes": 346
  },
  {
    "id": "cur_manson_subtle_art",
    "title": "فن اللامبالاة — The Subtle Art of Not Giving a F*ck",
    "author": "Mark Manson",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "فن اللامبالاة مارك مانسون",
    "tags": [
      "self-help",
      "psychology",
      "mindset",
      "habits",
      "arabic"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "تطوير الذات",
      "علم نفس عملي",
      "مرونة نفسية",
      "قراءة خفيفة",
      "بناء العادات",
      "إنتاجية"
    ],
    "tone": "light",
    "pages": 224,
    "fame": 96,
    "desc": "مقاربة واقعية وخفيفة لترتيب الأولويات والتعامل الذكي مع ضغوط الحياة بدلاً من مطاردة الإيجابية الزائفة.",
    "toneLabel": "خفيف وسريع",
    "avgMinutes": 258
  },
  {
    "id": "cur_tracy_eat_that_frog",
    "title": "ابدأ بالأهم ولو كان صعباً (إدارة الوقت) — Eat That Frog!",
    "author": "Brian Tracy",
    "lang": "ar",
    "cat": "psychology_habits",
    "format": "pdf / epub",
    "cover": "",
    "query": "ابدأ بالأهم ولو كان صعبا براين تريسي Eat That Frog إدارة الوقت",
    "tags": [
      "productivity",
      "time-management",
      "habits",
      "self-help",
      "arabic"
    ],
    "subCat": "تطوير الذات - إدارة الوقت",
    "microTags": [
      "إدارة الوقت",
      "إنتاجية",
      "بناء العادات",
      "تطوير الذات",
      "علم نفس عملي",
      "علم نفس سلوكي"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 92,
    "desc": "21 قاعدة عملية وسريعة للتغلب على التسويف وإدارة الوقت وإنجاز أهم مهامك بتركيز.",
    "toneLabel": "خفيف وسريع",
    "avgMinutes": 166
  },
  {
    "id": "cur_sagan_cosmos_ar",
    "title": "الكون — Cosmos (تبسيط العلوم والفضاء)",
    "author": "Carl Sagan",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf / epub",
    "cover": "",
    "query": "كتاب الكون كارل ساغان Cosmos",
    "tags": [
      "science",
      "popscience",
      "history",
      "philosophy",
      "classic",
      "arabic"
    ],
    "subCat": "ثقافة عامة - تبسيط علوم",
    "microTags": [
      "تبسيط علوم",
      "ثقافة عامة",
      "فلسفة",
      "تاريخ الحضارة",
      "تاريخ العلوم"
    ],
    "tone": "deep",
    "pages": 384,
    "fame": 94,
    "desc": "رحلة معرفية شيّقة تربط تاريخ الحضارة والعلم واكتشاف الكون بأسلوب سردي بديع.",
    "toneLabel": "عميق ودسم",
    "avgMinutes": 518
  },
  {
    "id": "cur_andalus_maqri_naf",
    "title": "الحضارة العربية في الأندلس والمغرب",
    "author": "د. حسين مؤنس",
    "lang": "ar",
    "cat": "history_thought",
    "format": "pdf",
    "cover": "",
    "query": "الأندلس حسين مؤنس فجر الأندلس معالم تاريخ المغرب والأندلس",
    "tags": [
      "history",
      "andalus",
      "arabic",
      "classic",
      "civilization"
    ],
    "subCat": "التاريخ والفكر - تاريخ أندلسي",
    "microTags": [
      "تاريخ أندلسي",
      "حضارة وتاريخ",
      "ثقافة عامة",
      "سرد تاريخي"
    ],
    "tone": "deep",
    "pages": 440,
    "fame": 88,
    "desc": "قراءة تاريخية معمّقة وممتعة في ازدهار الحضارة الأندلسية وتراثها العلمي والأدبي.",
    "toneLabel": "عميق ودسم",
    "avgMinutes": 594
  }
];

  const TELEGRAM_HUB = [
  {
    "handle": "lenaqra",
    "name": "لنقرأ معاً — روايات وكتب",
    "kind": "channel",
    "cat": "all",
    "webSearch": true,
    "badge": "بحث مباشر • روايات",
    "desc": "قناة متخصصة في نشر الروايات والكتب العربية والمترجمة PDF"
  },
  {
    "handle": "idont3forgetyou",
    "name": "رواية — مكتبة الكتب والروايات",
    "kind": "channel",
    "cat": "arabic_novels",
    "webSearch": true,
    "badge": "بحث مباشر • روايات",
    "desc": "روايات عربية وعالمية وملفات كتب متنوعة عبر تيليجرام"
  },
  {
    "handle": "GedoLibrary_bot",
    "name": "بوت مكتبة جدو للكتب",
    "kind": "bot",
    "cat": "all",
    "webSearch": false,
    "badge": "بوت فوري",
    "desc": "أرسل اسم الكتاب في التليغرام لتحصل على PDF / EPUB فوراً"
  },
  {
    "handle": "arabicbooks",
    "name": "مكتبة الكتب العربية",
    "kind": "channel",
    "cat": "arabic_novels",
    "webSearch": true,
    "badge": "بحث مباشر • 22K+",
    "desc": "إصدارات عربية وأغلفة أصلية وروابط تحميل مباشرة"
  },
  {
    "handle": "ketab_n",
    "name": "قناة كتب PDF",
    "kind": "channel",
    "cat": "arabic_novels",
    "webSearch": true,
    "badge": "بحث مباشر • 46K+",
    "desc": "أحدث الكتب والروايات العربية والمترجمة مع بيانات المؤلفين"
  },
  {
    "handle": "ahgeelpdf",
    "name": "مكتبة أهجيل PDF",
    "kind": "channel",
    "cat": "all",
    "webSearch": true,
    "badge": "بحث مباشر • 29K+",
    "desc": "ملفات PDF مرفوعة مباشرة داخل تيليغرام في كل المجالات"
  },
  {
    "handle": "kutub",
    "name": "قناة كتب وروابط",
    "kind": "channel",
    "cat": "psychology_habits",
    "webSearch": true,
    "badge": "بحث مباشر • 14K+",
    "desc": "علم نفس، أدب، فكر وروابط تحميل متعددة"
  },
  {
    "handle": "ahgeel",
    "name": "أرشيف أهجيل العام",
    "kind": "channel",
    "cat": "history_thought",
    "webSearch": true,
    "badge": "بحث مباشر • 18K+",
    "desc": "كتب التراث والفكر والتاريخ والروايات"
  },
  {
    "handle": "Arabic_Books_PDF",
    "name": "كتب عربية PDF",
    "kind": "channel",
    "cat": "psychology_habits",
    "webSearch": true,
    "badge": "بحث مباشر • 9.4K+",
    "desc": "روايات، تنمية بشرية، وعلم نفس بملفات خفيفة"
  },
  {
    "handle": "Gedo_Library",
    "name": "مكتبة جدو الكبرى",
    "kind": "channel",
    "cat": "all",
    "webSearch": false,
    "badge": "310K+ قارئ",
    "desc": "أكبر تجمع عربي للكتب والروايات على تيليغرام"
  },
  {
    "handle": "hindawi_books",
    "name": "كتب مؤسسة هنداوي",
    "kind": "channel",
    "cat": "arabic_novels",
    "webSearch": false,
    "badge": "36K+ • نسخ أصلية",
    "desc": "إصدارات هنداوي المنسقة PDF وEPUB بدون أخطاء مسح"
  },
  {
    "handle": "psycho_mh",
    "name": "مكتبة علم النفس والصحة النفسية",
    "kind": "channel",
    "cat": "psychology_habits",
    "webSearch": false,
    "badge": "27K+",
    "desc": "كتب العلاج النفسي والوعي الذاتي باللغة العربية"
  },
  {
    "handle": "EncyclopediaofSDB",
    "name": "موسوعة الكتب الطبية والعلمية",
    "kind": "channel",
    "cat": "medicine_neuro",
    "webSearch": false,
    "badge": "11K+",
    "desc": "مراجع طبية وأطالس وكتب علمية PDF"
  },
  {
    "handle": "Fi_Riyaadh_il_Adab_Al_Arabi",
    "name": "في رياض الأدب العربي",
    "kind": "channel",
    "cat": "arabic_novels",
    "webSearch": false,
    "badge": "أدب وتراث",
    "desc": "روائع البيان والشعر والنثر العربي الأصيل"
  },
  {
    "handle": "Books_of_Ancient_Civilizations",
    "name": "كتب التاريخ والحضارات",
    "kind": "channel",
    "cat": "history_thought",
    "webSearch": false,
    "badge": "تاريخ وسير",
    "desc": "دراسات ومؤلفات تاريخية وحضارية موثقة"
  },
  {
    "handle": "kindle_arabic_lib",
    "name": "مكتبة كيندل والكتب العربية EPUB/AZW3",
    "kind": "channel",
    "cat": "all",
    "webSearch": false,
    "badge": "EPUB / AZW3",
    "desc": "كتب منسقة خصيصاً للقارئ الداخلي والكيندل"
  },
  {
    "handle": "Arabic_audiobooks",
    "name": "مكتبة الكتب العربية المسموعة والمقروءة",
    "kind": "channel",
    "cat": "all",
    "webSearch": false,
    "badge": "36K+",
    "desc": "تشكيلة واسعة من الروايات وكتب الفكر والتاريخ"
  }
];

  const QUICK_PROMPTS = [
  "نجيب محفوظ",
  "أجاثا كريستي",
  "أحمد خالد توفيق",
  "د. محمد طه",
  "كيجو هيغاشينو",
  "دوستويفسكي",
  "غسان كنفاني",
  "طه حسين",
  "الأيام",
  "شيرلوك هولمز",
  "العادات الذرية",
  "الخيميائي",
  "الإنسان يبحث عن المعنى",
  "Netter Anatomy",
  "Menschen Deutsch"
];

  const SUBCATEGORIES = {
  "psychology_habits": [
    "تطوير الذات - بناء العادات",
    "تطوير الذات - إدارة الوقت",
    "علم النفس - التأثير والتواصل",
    "علم النفس - علم الأعصاب السلوكي",
    "تطوير الذات - وعي ومرونة نفسية"
  ],
  "medicine_neuro": [
    "ثقافة عامة - تبسيط علوم وطبية",
    "الطب والأعصاب - علم الدماغ",
    "الطب والأعصاب - مراجع إكلينيكية"
  ],
  "history_thought": [
    "ثقافة عامة - تبسيط علوم",
    "التاريخ والفكر - تاريخ أندلسي",
    "التاريخ والفكر - سيرة ذاتية وفكر",
    "التاريخ والفكر - فلسفة وحضارة"
  ],
  "marketing_strategy": [
    "الأعمال والنجاح - ذكاء مالي",
    "التسويق والإدارة - استراتيجية وقيادة",
    "تراجم وسير - سيرة ذاتية وابتكار"
  ],
  "mystery_classics": [
    "الغموض والإثارة - بوليسية وتحقيق",
    "الرواية العالمية - ديستوبيا وفلسفة",
    "الكلاسيكيات العالمية - أدب ونفس"
  ],
  "arabic_novels": [
    "الأدب العربي - رواية تاريخية",
    "الأدب العربي - سيرة ذاتية",
    "الأدب العربي - تشويق وخيال",
    "الأدب العربي - رواية وأدب كلاسيكي"
  ],
  "languages_skills": [
    "اللغات والمهارات - الألمانية",
    "اللغات والمهارات - البلاغة واللغات"
  ],
  "tech_ai": [
    "البرمجة والذكاء - الذكاء الاصطناعي",
    "البرمجة والذكاء - هندسة برمجيات"
  ]
};

  const CROSS_DOMAIN_BRIDGES = {
  "psychology_habits": [
    {
      "targetCat": "medicine_neuro",
      "targetTags": [
        "علم الأعصاب",
        "عمل الدماغ",
        "تبسيط علوم"
      ],
      "reason": "علم الأعصاب وعمل الدماغ (لربط العادات وإدارة الوقت بآليات المخ)"
    },
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تبسيط علوم",
        "فلسفة"
      ],
      "reason": "تبسيط العلوم والفلسفة العملية (لتوسيع الأفق الفكري)"
    },
    {
      "targetCat": "marketing_strategy",
      "targetTags": [
        "فن الإقناع",
        "ذكاء مالي"
      ],
      "reason": "الذكاء المالي واستراتيجيات التأثير"
    }
  ],
  "mystery_classics": [
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "علم نفس عملي",
        "علم نفس سلوكي"
      ],
      "reason": "علم النفس السلوكي وتحليل الدوافع"
    },
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تاريخ أندلسي",
        "فلسفة"
      ],
      "reason": "التاريخ والفلسفة خلف الروايات الكبرى"
    }
  ],
  "medicine_neuro": [
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تبسيط علوم",
        "فلسفة",
        "سيرة ذاتية"
      ],
      "reason": "تبسيط العلوم وتاريخ المعرفة الإنسانية"
    },
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "بناء العادات",
        "علم نفس عملي"
      ],
      "reason": "تطبيقات علم الأعصاب في العادات اليومية"
    }
  ],
  "marketing_strategy": [
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "فن الإقناع",
        "إدارة الوقت",
        "علم نفس عملي"
      ],
      "reason": "علم نفس القرارات وبناء عادات الإنجاز"
    },
    {
      "targetCat": "history_thought",
      "targetTags": [
        "سيرة ذاتية",
        "ثقافة عامة"
      ],
      "reason": "سير الرواد ودروس التاريخ الاقتصادي"
    }
  ],
  "arabic_novels": [
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تاريخ أندلسي",
        "فلسفة",
        "سيرة ذاتية"
      ],
      "reason": "الجذور التاريخية والأندلسية والسير الذاتية"
    },
    {
      "targetCat": "mystery_classics",
      "targetTags": [
        "تحليل نفسي",
        "كلاسيكيات عالمية"
      ],
      "reason": "روائع الأدب العالمي والتحليل النفسي"
    }
  ],
  "history_thought": [
    {
      "targetCat": "medicine_neuro",
      "targetTags": [
        "تبسيط علوم",
        "عمل الدماغ"
      ],
      "reason": "علم الأعصاب والعلوم الحديثة لتكامل الرؤية"
    },
    {
      "targetCat": "arabic_novels",
      "targetTags": [
        "رواية تاريخية",
        "أدب عربي"
      ],
      "reason": "التاريخ حيّاً في السرد الأدبي"
    }
  ],
  "languages_skills": [
    {
      "targetCat": "arabic_novels",
      "targetTags": [
        "أدب عربي",
        "سرد إنساني"
      ],
      "reason": "تذوق السرد والبلاغة في نصوص أدبية حية"
    },
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "بناء العادات",
        "إدارة الوقت"
      ],
      "reason": "عادات التعلم المستمر والتركيز العميق"
    }
  ],
  "tech_ai": [
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "إدارة الوقت",
        "إنتاجية",
        "عمل الدماغ"
      ],
      "reason": "العمل العميق وعلم الأعصاب الإدراكي"
    },
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تبسيط علوم",
        "فلسفة"
      ],
      "reason": "تبسيط علوم الفيزياء وفلسفة المعرفة"
    }
  ]
};

  const READER_COHORTS = [
  {
    "id": "cohort_habits_neuro",
    "label": "قرّاء بناء العادات وعلوم السلوك والدماغ",
    "desc": "قراء يجمعون بين تطوير الذات العملي، بناء العادات، وفهم الدماغ",
    "cats": [
      "psychology_habits",
      "medicine_neuro"
    ],
    "tags": [
      "بناء العادات",
      "إدارة الوقت",
      "علم الأعصاب",
      "عمل الدماغ",
      "علم نفس عملي"
    ],
    "books": [
      "cur_clear_atomic_habits",
      "cur_duhigg_power_of_habit",
      "cur_newport_deep_work",
      "cur_mckeown_essentialism",
      "cur_burnett_idiot_brain",
      "cur_walker_why_sleep",
      "cur_tracy_eat_that_frog",
      "cur_covey_7habits_ar",
      "cur_kahneman_fast_slow_ar"
    ]
  },
  {
    "id": "cohort_popscience_culture",
    "label": "عشّاق الثقافة العامة وتبسيط العلوم والفلسفة",
    "desc": "مهتمون بالعلوم المبسطة، تاريخ الحضارة، وتأملات العقل البشري",
    "cats": [
      "history_thought",
      "medicine_neuro"
    ],
    "tags": [
      "تبسيط علوم",
      "ثقافة عامة",
      "فلسفة",
      "عمل الدماغ"
    ],
    "books": [
      "cur_hawking_brief_time",
      "cur_sagan_cosmos_ar",
      "cur_burnett_idiot_brain",
      "cur_harari_sapiens",
      "cur_gaarder_sophie",
      "cur_walker_why_sleep",
      "cur_sacks_hat",
      "cur_mustafa_loghz_mawt"
    ]
  },
  {
    "id": "cohort_mystery_psych",
    "label": "محبّو ألغاز الجريمة والتحليل النفسي",
    "desc": "قراء أجاثا كريستي وهيغاشينو ودوستويفسكي والتحقيق النفسي",
    "cats": [
      "mystery_classics",
      "psychology_habits"
    ],
    "tags": [
      "ألغاز وتحقيق",
      "تشويق نفسي",
      "تحليل نفسي",
      "كلاسيكيات عالمية"
    ],
    "books": [
      "cur_christie_ackroyd",
      "cur_christie_orient_ar",
      "cur_christie_and_then_ar",
      "cur_higashino_suspect_x",
      "cur_michaelides_silent",
      "cur_doyle_baskervilles",
      "cur_dostoevsky_crime_ar",
      "cur_ar_torab_mas"
    ]
  },
  {
    "id": "cohort_business_influence",
    "label": "روّاد الذكاء المالي والتسويق وعلم نفس الإقناع",
    "desc": "قراء الاستراتيجية والقيادة وفن الإقناع والاستقلال المالي",
    "cats": [
      "marketing_strategy",
      "psychology_habits"
    ],
    "tags": [
      "ذكاء مالي",
      "استراتيجية وتسويق",
      "فن الإقناع",
      "قيادة وإدارة"
    ],
    "books": [
      "cur_kiyosaki_rich_ar",
      "cur_clason_babylon_ar",
      "cur_thiel_zero_one",
      "cur_godin_purple_cow",
      "cur_cialdini_influence_ar",
      "cur_voss_never_split",
      "cur_ar_start_with_why",
      "cur_mkt_ar_blue_ocean"
    ]
  },
  {
    "id": "cohort_arabic_andalus",
    "label": "قرّاء الأدب العربي والتاريخ الأندلسي والسير",
    "desc": "عشّاق الرواية العربية الكلاسيكية والتاريخ الأندلسي والتراجم",
    "cats": [
      "arabic_novels",
      "history_thought"
    ],
    "tags": [
      "تاريخ أندلسي",
      "أدب عربي",
      "سيرة ذاتية",
      "فلسفة"
    ],
    "books": [
      "cur_ashour_granada",
      "cur_serjani_andalus",
      "cur_ibn_hazm_tawq",
      "cur_andalus_maqri_naf",
      "cur_taha_ayam",
      "cur_mahfouz_harafish",
      "cur_zidan_azazeel",
      "cur_khaldun_muqaddimah"
    ]
  },
  {
    "id": "cohort_arabic_psych_healing",
    "label": "قرّاء الوعي النفسي والعلاقات بالعربية",
    "desc": "مهتمون بكتب العلاقات، التعافي النفسي، والوعي الذاتي العملي",
    "cats": [
      "psychology_habits",
      "arabic_novels"
    ],
    "tags": [
      "علم نفس عملي",
      "صحة نفسية",
      "مرونة نفسية",
      "تطوير الذات"
    ],
    "books": [
      "cur_taha_relations",
      "cur_taha_khuruj",
      "cur_taha_flamingo",
      "cur_emad_faragh",
      "cur_emad_abi",
      "cur_ar_oqdak_nafsiya",
      "cur_manson_subtle_art",
      "cur_frankl_meaning_ar"
    ]
  },
  {
    "id": "cohort_medical_deep",
    "label": "طلاب الطب وعشّاق الأعصاب والإنسانيات الطبية",
    "desc": "تجمع بين مراجع الأعصاب والتشريح والمذكرات الطبية العميقة",
    "cats": [
      "medicine_neuro"
    ],
    "tags": [
      "علوم طبية",
      "علم الأعصاب",
      "مرجع إكلينيكي",
      "سيرة ذاتية"
    ],
    "books": [
      "cur_netter_atlas",
      "cur_snell_neuro",
      "cur_guyton_phys",
      "cur_dubin_ecg",
      "cur_gawande_mortal",
      "cur_kalanithi_breath",
      "cur_mukherjee_emperor",
      "cur_med_ar_neuro"
    ]
  },
  {
    "id": "cohort_tech_systems",
    "label": "مهندسو البرمجيات والذكاء الاصطناعي والإنتاجية",
    "desc": "قراء العمارة البرمجية والخوارزميات والذكاء الاصطناعي والتركيز العميق",
    "cats": [
      "tech_ai",
      "psychology_habits"
    ],
    "tags": [
      "ذكاء اصطناعي",
      "برمجة وخوارزميات",
      "تقنية عملية",
      "إنتاجية"
    ],
    "books": [
      "cur_kleppmann_ddia",
      "cur_martin_clean_code",
      "cur_ar_python",
      "cur_ar_algos",
      "cur_ar_ai_ml",
      "cur_newport_deep_work",
      "cur_mckeown_essentialism"
    ]
  },
  {
    "id": "cohort_dystopia_philosophy",
    "label": "قرّاء الديستوبيا والفلسفة الوجودية",
    "desc": "مهتمون بروايات الأفكار الكبرى والوجودية ونقد المجتمعات",
    "cats": [
      "mystery_classics",
      "history_thought",
      "arabic_novels"
    ],
    "tags": [
      "فلسفة",
      "كلاسيكيات عالمية",
      "تحليل نفسي"
    ],
    "books": [
      "cur_orwell_1984_ar",
      "cur_orwell_animal_farm",
      "cur_huxley_brave_new",
      "cur_bradbury_f451",
      "cur_kafka_trial",
      "cur_ar_stranger_camus",
      "cur_tawfik_utopia",
      "cur_aurelius_meditations"
    ]
  },
  {
    "id": "cohort_german_polyglot",
    "label": "متعلمو اللغة الألمانية والبلاغة اللغوية",
    "desc": "متخصصون في إتقان الألمانية وقواعد اللغات والأسلوب",
    "cats": [
      "languages_skills"
    ],
    "tags": [
      "اللغة الألمانية",
      "قواعد ومحادثة",
      "بلاغة ونحو"
    ],
    "books": [
      "cur_deutsch_grammatik",
      "cur_deutsch_b1_voc",
      "cur_ar_deutsch_a1",
      "cur_en_german_stories",
      "cur_ar_deutsch_guide",
      "cur_ar_menschen_a1_guide",
      "cur_ar_nahw_wadih",
      "cur_ar_balagha_wadiha"
    ]
  }
];

  const COLD_START_BOOK_IDS = ["cur_clear_atomic_habits", "cur_duhigg_power_of_habit", "cur_burnett_idiot_brain", "cur_hawking_brief_time", "cur_christie_ackroyd", "cur_higashino_suspect_x", "cur_frankl_meaning_ar", "cur_ashour_granada", "cur_kiyosaki_rich_ar", "cur_newport_deep_work", "cur_taha_ayam", "cur_serjani_andalus", "cur_ar_python", "cur_ar_deutsch_guide"];

  const AUDIOBOOKS_CURATED = [
    {
      id: "ab_enjoy_life_ar",
      title: "استمتع بحياتك (كتاب مسموع كامل)",
      author: "د. محمد العريفي",
      lang: "ar",
      cat: "psychology_habits",
      source: "أرشيف الكتب المسموعة",
      audioType: "archive",
      iaId: "EnjoyYourLife_335",
      cover: "https://archive.org/services/img/EnjoyYourLife_335",
      tracksHint: "184 مقطعاً صوتياً",
      summary: "دروس وفنون التعامل مع الناس والسعادة اليومية — استماع مباشر أو تحميل للاستماع بدون إنترنت."
    },
    {
      id: "ab_ar_books_podcast",
      title: "كتب صوتية بالعربية — روائع الأدب والتاريخ",
      author: "مكتبة الصوت العربية",
      lang: "ar",
      cat: "history_thought",
      source: "مكتبة البث الصوتي العربية",
      audioType: "rss",
      feedUrl: "https://anchor.fm/s/44e9a6e4/podcast/rss",
      cover: "https://is1-ssl.mzstatic.com/image/thumb/Podcasts115/v4/1e/4a/a3/1e4aa3c8-8a6b-6f91-8b42-9c25b19b2d30/mza_16601609731983384579.jpg/400x400bb.jpg",
      tracksHint: "كتب وحلقات مسموعة",
      summary: "مجموعة مختارة من كتب فلسفة التاريخ والسير والأدب مسرودة بالعربية الفصحى بصوت واضح."
    },
    {
      id: "ab_asharq_books",
      title: "كتب غيّرتنا — مراجعات وقراءات صوتية",
      author: "الشرق بودكاست",
      lang: "ar",
      cat: "marketing_strategy",
      source: "الشرق • كتب مسموعة",
      audioType: "rss",
      feedUrl: "https://media.podeo.co/rss/MzA5ODg",
      cover: "",
      tracksHint: "43 كتاباً مسموعاً",
      summary: "قراءات ومراجعات مسموعة لأشهر كتب القيادة والأعمال وتطوير الذات مثل المبادئ: الحياة والعمل."
    },
    {
      id: "ab_mijobooks_ar",
      title: "مختارات مسموعة — أحمد رجب وروائع الأدب",
      author: "MijoBooks العربية",
      lang: "ar",
      cat: "arabic_novels",
      source: "أرشيف الكتب المسموعة",
      audioType: "archive",
      iaId: "mijobooks7",
      cover: "https://archive.org/services/img/mijobooks7",
      tracksHint: "26+ كتاباً ومقطوعة",
      summary: "نصوص ومؤلفات أدبية عربية خفيفة وممتعة جاهزة للاستماع المباشر أو الحفظ على جهازك."
    },
    {
      id: "ab_hdotah_ar",
      title: "حدوتة كتاب — روايات وكتب مسموعة",
      author: "حدوتة كتاب",
      lang: "ar",
      cat: "arabic_novels",
      source: "أرشيف الكتب المسموعة",
      audioType: "archive",
      iaId: "hdotahbook",
      cover: "https://archive.org/services/img/hdotahbook",
      tracksHint: "فصول متعددة",
      summary: "روايات وقصص عربية مختارة بأداء صوتي درامي ممتع."
    },
    {
      id: "ab_al_erth_ar",
      title: "كتب قيّمة مسموعة — أدب وفكر",
      author: "مكتبة التراث الصوتي",
      lang: "ar",
      cat: "history_thought",
      source: "بودكاست الكتب القيمة",
      audioType: "rss",
      feedUrl: "https://anchor.fm/s/555072b0/podcast/rss",
      cover: "",
      tracksHint: "40 تسجيلاً صوتياً",
      summary: "قراءات مسموعة في التراث والفكر والأدب والرقائق العربية."
    },
    {
      id: "ab_sherlock_holmes_en",
      title: "مغامرات شيرلوك هولمز — The Adventures of Sherlock Holmes",
      author: "Arthur Conan Doyle",
      lang: "en",
      cat: "mystery_classics",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "adventures_holmes",
      cover: "https://archive.org/services/img/adventures_holmes",
      tracksHint: "12 قصة مسموعة",
      summary: "التحقيقات البوليسية الكلاسيكية الأشهر عالمياً بصوت متقن من مكتبة LibriVox المفتوحة."
    },
    {
      id: "ab_art_of_war_en",
      title: "فن الحرب — The Art of War",
      author: "Sun Tzu",
      lang: "en",
      cat: "marketing_strategy",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "art_of_war_librivox",
      cover: "https://archive.org/services/img/art_of_war_librivox",
      tracksHint: "13 فصلاً مسموعاً",
      summary: "الكتاب الكلاسيكي الخالد في الاستراتيجية والقيادة والتخطيط بصيغة صوتية متكاملة."
    },
    {
      id: "ab_meditations_en",
      title: "التأملات — Meditations",
      author: "Marcus Aurelius",
      lang: "en",
      cat: "history_thought",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "meditations_0708_librivox",
      cover: "https://archive.org/services/img/meditations_0708_librivox",
      tracksHint: "12 باباً مسموعاً",
      summary: "تأملات الإمبراطور الرواقي ماركوس أوريليوس في الاتزان النفسي والحكمة اليومية."
    },
    {
      id: "ab_crime_punishment_en",
      title: "الجريمة والعقاب — Crime and Punishment",
      author: "Fyodor Dostoyevsky",
      lang: "en",
      cat: "mystery_classics",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "crime_and_punishment_0902_librivox",
      cover: "https://archive.org/services/img/crime_and_punishment_0902_librivox",
      tracksHint: "أكثر من 35 فصلاً",
      summary: "الرائعة الأدبية لدوستويفسكي كاملة للاستماع الفوري أو التنزيل فصلاً بفصل."
    },
    {
      id: "ab_tashani_books_ar",
      title: "كتب وروايات عربية مسموعة — عبدالبارئ الطشاني",
      author: "عبدالبارئ الطشاني",
      lang: "ar",
      cat: "arabic_novels",
      source: "مكتبة البث الصوتي",
      audioType: "rss",
      feedUrl: "https://anchor.fm/s/5f9f1744/podcast/rss",
      cover: "",
      tracksHint: "96 كتاباً ورواية",
      summary: "روايات وكتب فكرية وأدبية عربية مسرودة بالكامل بصوت واضح للتحميل أو البث المباشر."
    },
    {
      id: "ab_basaty_books_ar",
      title: "سلاسل الكتب العلمية المسموعة — عمرو البساطي",
      author: "عمرو البساطي",
      lang: "ar",
      cat: "history_thought",
      source: "مكتبة البث الصوتي",
      audioType: "rss",
      feedUrl: "https://feeds.redcircle.com/bdbe7d99-ae2e-47f1-9701-fa06933f735e",
      cover: "",
      tracksHint: "252 مقطعاً مرتباً",
      summary: "شروح وكتب مسموعة مقسمة بأجزاء متتابعة لسهولة المتابعة والتحميل."
    },
    {
      id: "ab_riyadh_salihin_ar",
      title: "رياض الصالحين (كتاب مسموع كامل)",
      author: "الإمام النووي",
      lang: "ar",
      cat: "history_thought",
      source: "المكتبة الصوتية التراثية",
      audioType: "rss",
      feedUrl: "https://mmm-91523080.podomatic.com/rss2.xml",
      cover: "",
      tracksHint: "254 باباً مسموعاً",
      summary: "قراءة صوتية كاملة ومنظمة لأبواب كتاب رياض الصالحين مع دعم الاستماع دون اتصال."
    },
    {
      id: "ab_origin_species_en",
      title: "أصل الأنواع — On the Origin of Species",
      author: "Charles Darwin",
      lang: "en",
      cat: "science_med",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "origin_species_librivox",
      cover: "https://archive.org/services/img/origin_species_librivox",
      tracksHint: "56 مقطعاً مسموعاً",
      summary: "من كلاسيكيات التاريخ الطبيعي والعلوم البيولوجية كاملة من مكتبة الملكية العامة LibriVox."
    },
    {
      id: "ab_as_a_man_thinketh_en",
      title: "كما يفكر الإنسان — As a Man Thinketh",
      author: "James Allen",
      lang: "en",
      cat: "psychology_habits",
      source: "LibriVox العالمية",
      audioType: "archive",
      iaId: "as_a_man_thinketh_mc_librivox",
      cover: "https://archive.org/services/img/as_a_man_thinketh_mc_librivox",
      tracksHint: "16 فصلاً مسموعاً",
      summary: "من أشهر كلاسيكيات الفكر وتطوير الذات وبناء العادات الإيجابية بصيغة صوتية مفتوحة ومجانية."
    }
  ];

  const AUDIOBOOKS_PLATFORMS = [
    {
      id: "plat_librivox",
      name: "LibriVox",
      lang: "عربي وعالمي",
      licenseType: "free_api",
      badge: "مجاني • API مفتوح",
      desc: "أكثر من 21 ألف كتاب صوتي من الملكية العامة مجاناً مع دعم الاستماع والتحميل داخل مداد.",
      url: "https://librivox.org/search/",
      searchPrefix: "https://librivox.org/search/title?primary_key=0&search_category=title&search_page=1&search_form=get_results&search_text="
    },
    {
      id: "plat_abjjad",
      name: "أبجد — Abjjad",
      lang: "عربي",
      licenseType: "licensed_store",
      badge: "منصة مرخصة • اشتراك",
      desc: "مكتبة عربية مرخصة تضم آلاف الكتب والروايات الصوتية والإلكترونية عبر المنصة الرسمية.",
      url: "https://www.abjjad.com/",
      searchPrefix: "https://www.abjjad.com/search?q="
    },
    {
      id: "plat_rufoof",
      name: "رفوف — Rufoof",
      lang: "عربي",
      licenseType: "licensed_store",
      badge: "منصة رسمية • اشتراك",
      desc: "كتب صوتية وإلكترونية وملخصات مع مزامنة القراءة والاستماع عبر موقع وتطبيق رفوف.",
      url: "https://rufoof.com/",
      searchPrefix: "https://rufoof.com/"
    },
    {
      id: "plat_iqraaly",
      name: "اقرأ لي — Iqraaly",
      lang: "عربي",
      licenseType: "licensed_store",
      badge: "منصة رسمية • مرخصة",
      desc: "أكثر من 2000 كتاب ورواية مسموعة بالتعاون مع أكثر من 80 دار نشر عربية.",
      url: "https://iqraaly.com/",
      searchPrefix: "https://iqraaly.com/"
    },
    {
      id: "plat_nashir",
      name: "ناشر — Nashir",
      lang: "عربي",
      licenseType: "licensed_store",
      badge: "منصة رسمية • مرخصة",
      desc: "كتب وملخصات ومقالات مسموعة عربية بالشراكة مع دور النشر والرواة.",
      url: "https://nashir.app/ar",
      searchPrefix: "https://nashir.app/ar"
    },
    {
      id: "plat_storytel",
      name: "Storytel",
      lang: "عربي وعالمي",
      licenseType: "licensed_store",
      badge: "اشتراك رسمي",
      desc: "مكتبة عربية وعالمية ضخمة للكتب الصوتية (تشمل محتوى كتاب صوتي سابقاً) متاحة في مصر.",
      url: "https://www.storytel.com/",
      searchPrefix: "https://www.storytel.com/search?query="
    },
    {
      id: "plat_apple_books",
      name: "Apple Books",
      lang: "عربي وعالمي",
      licenseType: "licensed_store",
      badge: "معاينة رسمية + متجر",
      desc: "اكتشاف الكتب الصوتية وسماع العينات الرسمية داخل مداد مع التوجيه للمتجر الرسمي.",
      url: "https://books.apple.com/",
      searchPrefix: "https://books.apple.com/search?term="
    },
    {
      id: "plat_audible",
      name: "Audible",
      lang: "عالمي",
      licenseType: "licensed_store",
      badge: "متجر واشتراك رسمي",
      desc: "مكتبة أمازون الضخمة للروايات والكلاسيكيات والكتب العلمية بالإنجليزية.",
      url: "https://www.audible.com/",
      searchPrefix: "https://www.audible.com/search?keywords="
    },
    {
      id: "plat_spotify",
      name: "Spotify Audiobooks",
      lang: "عربي وعالمي",
      licenseType: "licensed_store",
      badge: "منصة رسمية",
      desc: "كتب صوتية وبودكاست بلغات متعددة وفق شروط المنصة الرسمية.",
      url: "https://open.spotify.com/",
      searchPrefix: "https://open.spotify.com/search/"
    },
    {
      id: "plat_google_books",
      name: "Google Play Books",
      lang: "عربي وعالمي",
      licenseType: "licensed_store",
      badge: "شراء فردي رسمي",
      desc: "كتب صوتية وإلكترونية للشراء الفردي الرسمي دون اشتراك شهري.",
      url: "https://play.google.com/store/books",
      searchPrefix: "https://play.google.com/store/search?c=books&q="
    },
    {
      id: "plat_kobo",
      name: "Kobo Audiobooks",
      lang: "عالمي",
      licenseType: "licensed_store",
      badge: "متجر واشتراك رسمي",
      desc: "روايات وكتب صوتية عالمية بالشراء الفردي أو الاشتراك الرسمي.",
      url: "https://www.kobo.com/audiobooks",
      searchPrefix: "https://www.kobo.com/search?query="
    }
  ];

  window.KOTOB_CATALOG = {
    CATEGORIES,
    SUBCATEGORIES,
    CROSS_DOMAIN_BRIDGES,
    READER_COHORTS,
    COLD_START_BOOK_IDS,
    TABLET_TASTE_SEED,
    CURATED,
    TELEGRAM_HUB,
    QUICK_PROMPTS,
    AUDIOBOOKS_CURATED,
    AUDIOBOOKS_PLATFORMS,
  };
})();
