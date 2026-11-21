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
  },
  {
    "id": "comics_manga",
    "name": "كوميكس ومصورة",
    "sub": "قصص مصورة، ميكي، مارفل ودي سي",
    "iconKey": "comics",
    "query": "comics batman spider-man",
    "arQuery": "ميكي تان تان باتمان",
    "enSubject": "comic_books",
    "enQuery": "batman spider-man",
    "foulaSlug": ""
  },
  {
    "id": "islamic_heritage",
    "name": "التراث والفكر الإسلامي",
    "sub": "تفسير، سيرة نبوية، تزكية وفكر",
    "iconKey": "moonBook",
    "query": "السيرة النبوية تفسير ابن كثير فقه التزكية",
    "arQuery": "التراث الإسلامي السيرة النبوية",
    "enSubject": "islam",
    "enQuery": "Islamic history biography prophet",
    "foulaSlug": "islamic"
  },
  {
    "id": "scifi_fantasy",
    "name": "الخيال العلمي والفانتازيا",
    "sub": "عوالم مستقبلية وملاحم خيالية",
    "iconKey": "rocket",
    "query": "Dune Foundation Hobbit Sci-Fi Fantasy",
    "arQuery": "روايات خيال علمي فانتازيا كثيب",
    "enSubject": "science_fiction",
    "enQuery": "Dune Foundation sci-fi fantasy",
    "foulaSlug": "novels"
  },
  {
    "id": "science_cosmos",
    "name": "العلوم والفضاء والمعرفة",
    "sub": "فيزياء، فلك، أحياء وتبسيط علوم",
    "iconKey": "atom",
    "query": "physics cosmos astrophysics science",
    "arQuery": "تبسيط العلوم الفيزياء والفضاء",
    "enSubject": "physics",
    "enQuery": "astrophysics cosmos science",
    "foulaSlug": "science"
  },
  {
    "id": "philosophy_wisdom",
    "name": "الفلسفة والمنطق والاجتماع",
    "sub": "حكمة، منطق، أخلاق وفكر إنساني",
    "iconKey": "columns",
    "query": "philosophy logic stoicism Plato Aristotle",
    "arQuery": "الفلسفة والمنطق وعلم الاجتماع",
    "enSubject": "philosophy",
    "enQuery": "philosophy stoicism Plato",
    "foulaSlug": "philosophy"
  },
  {
    "id": "poetry_arts",
    "name": "الشعر والبلاغة والأدب",
    "sub": "دواوين خالدة، نقد وبلاغة عربية",
    "iconKey": "quill",
    "query": "ديوان المتنبي الشعر العربي الأدب والنقد",
    "arQuery": "دواوين الشعر العربي والبلاغة",
    "enSubject": "poetry",
    "enQuery": "poetry literature classics",
    "foulaSlug": "poetry"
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/11/cd/f8/11cdf853-8931-76e9-e4e3-68a93c023c63/9780679603856.d.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication60/v4/8d/f3/41/8df34116-a814-8f6d-b5bf-e35ffb28ad8e/9781429992312.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/d1/79/83/d179835e-a7ad-12fd-3edd-464d77c4c374/cover.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/8b/7a/1a/8b7a1ad8-bf54-7125-3875-3260b43ae1ec/9781250301710.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication125/v4/11/93/3e/11933ef8-8a03-deaf-baae-d0feedd81ca8/1034524528.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/07/db/97/07db9797-d9be-2651-1773-eb246c9f1c97/1046246839.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/5d/3d/7e/5d3d7ed2-2dc5-f1f8-c41d-0cc106f16304/1058039742.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/d9/d2/d7/d9d2d72e-73fa-829d-927a-364c59f35f34/1048937849.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/bc/9e/82/bc9e8252-4ee8-3418-057d-c863be85b4ec/1046248421.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication124/v4/b1/4e/48/b14e4885-0415-3e4b-32b1-e69dace9c908/9781101147061.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication112/v4/bd/0e/a2/bd0ea207-d88b-1ed0-364f-f41c034c8a65/9780316451383.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/d9/36/9c/d9369cf8-bfee-682c-65a8-e6f6ba6419db/1063251902.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication49/v4/b7/ba/69/b7ba69c6-d187-0fb8-e823-7d7641feb40c/9780062407818_marketingimage.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/27/86/59/2786595b-2f1a-4c25-b70b-2c3497dc150e/1060213178.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/61/cb/52/61cb525e-00a2-b6af-e2b1-b1361f62da32/1042053049.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication114/v4/d1/9d/4c/d19d4c34-2927-a349-878c-0dec2672134f/9781501144332.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication115/v4/cf/88/e1/cf88e1db-a619-c160-9472-c300842c6b74/9780429627903.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/28/52/15/2852158b-514c-5b60-d385-c31b4807de9f/1049788118.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication111/v4/67/52/cd/6752cdf4-f858-2fd0-754a-12542d923d2f/9781627790550.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication118/v4/d6/22/71/d6227198-baa0-7ac7-48a8-c23a85a2066b/9780812988413.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/f2/03/e1/f203e1b6-9a83-c1ef-99ba-8275ddbe16bb/9780323793759.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/e6/9e/05/e69e051a-3fb5-7e23-87ef-bf02e27efa9a/yutubya.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1516985982i/37911553.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1314481218i/8239301.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication122/v4/92/47/f3/9247f3f8-bf10-19ed-1b1b-9e53be3eeda3/1044323234.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/b7/e3/e0/b7e3e058-43cf-0b4c-4b48-ef3a4ab266b2/0002831842.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication49/v4/7c/47/e9/7c47e92d-4798-0caf-023d-203f5548b91b/9781785672644.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication118/v4/32/aa/cf/32aacf4a-6b80-377b-6882-44f8f0ad7d7b/9781501139178.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/68/6f/08/686f083e-6b92-c29a-c89c-eb1fd8d8c2ab/1045337217.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1704465594i/44166688.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/9a/e0/f4/9ae0f466-952e-1289-a9ae-d34749422ba3/1039550007.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/fc/84/ca/fc84ca89-4afb-14d1-f9f3-567cfd0c8768/9781098119027.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/3b/e5/c4/3be5c448-78d3-7bc4-e3d5-e471803eb028/9780135398548.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication6/v4/24/db/7a/24db7af1-e54d-0881-204c-98e702e21b09/9781250035615.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication122/v4/dd/b9/c0/ddb9c0e5-29b5-9bcd-f493-17e6ce7db051/Hum-Books-Cover.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/55/66/e4/5566e4b9-547d-08bf-d7af-862b08c50dd3/1048938003.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/db/81/85/db8185ce-8eb8-c9b6-7874-3c654326c07e/9781068859632.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/8e/42/a7/8e42a79c-a6ac-fe9e-eceb-b96611715e0f/9781400044818.d.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication6/v4/b0/bd/35/b0bd35f5-fbc6-925f-7662-69f899f18436/9781785671463.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/58/f7/10/58f7105e-a645-b1e4-9786-e9d8c4918e76/1042973923.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication71/v4/4e/5f/d4/4e5fd473-c854-9812-1e77-3aca9bdda4ff/9780735222786.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/0c/06/fc/0c06fc72-8182-d92d-ef73-d149fda9b013/1042020915.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/2e/80/f7/2e80f7f8-264f-42c0-28e8-5ba9529ac7fc/1049771544.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication128/v4/6c/fb/06/6cfb064f-4f80-1934-ac25-7cd6f0eedc62/9781259641169.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/45/dd/67/45dd6724-a2dd-84d0-d387-74c67ea19d75/9781975195953.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/93/97/47/9397474b-f6f8-ce6b-e81f-fecf5354f931/9781439181713.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/65/b2/3b/65b23b29-ae0a-865a-5d8e-65e0421c854b/1047531189.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1503755688i/3438000.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/af/93/9b/af939bd0-2d45-0616-3774-4518a50144e2/0001146507.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication118/v4/00/9e/f8/009ef80b-082d-4a91-deea-cad3dd56085f/9782100787975-001-X.jpeg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/eb/09/e4/eb09e4db-af4c-a6bd-41b9-8d60abca3523/9788499926407.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/13/51/37/135137ff-a1f1-761d-279c-52cd99ec68d4/1042348753.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/97/2f/9d/972f9d17-ae81-9aad-4afe-6b45f84e660c/1041782614.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1778058192i/251881036.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1388178978i/608211.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication/v4/17/2d/6a/172d6aa2-3dfb-e7f3-9cee-906f649384bb/177590009.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1527535135i/31151257.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1444115323i/26873826.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication113/v4/d9/1e/f2/d91ef2cb-4c5d-c721-3090-540d4c006f24/9781473683389.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1418768948i/22514127.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/01/42/70/014270c6-d160-37e4-e5cf-5f98603a9535/1067821858.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/48/17/66/48176644-dd21-c53e-5563-21dcd8f62686/cover.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/d2/8c/c3/d28cc3e4-7c49-eaf4-cad5-672538dc3805/9780300132076.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/18/f2/d1/18f2d179-fefb-a156-8bd9-2e218bd6ef8d/cover.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/b0/f8/29/b0f829a2-3509-fd51-cf1d-583e7323f6df/1044806196.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/bb/a7/ca/bba7caa2-dc69-5b28-781a-9ca9efc270a7/1044806022.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication122/v4/56/5a/43/565a43fa-c9b2-8048-f1f5-3fc266c9647b/1044323283.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/df/34/56/df345659-5d19-0000-735f-c21b90ab2656/1044806089.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/ad/7a/61/ad7a6132-4d80-e52a-b902-8c59b4e346b2/1041766856.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/51/f5/4b/51f54b3e-30db-25f0-5a86-b5f468c48fd4/1047530751.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1542769278i/42073133.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/d7/27/3c/d7273cb0-0d11-4c93-cf85-21ad79441467/1041927201.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/65/b2/3b/65b23b29-ae0a-865a-5d8e-65e0421c854b/1047531189.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/dc/01/f1/dc01f1e0-bf64-187e-ddfb-24abd460d8d0/1047531205.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication124/v4/63/8f/bb/638fbb8a-88de-587e-9803-4f5da3b4fabb/cover.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1336743682i/13637412.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1350916209i/16102159.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1465906318i/30612235.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1293877585i/10088913.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1485793018i/34068331.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1663359200i/53009768.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/ac/4b/bf/ac4bbf4e-df0f-149b-06a6-be27e775e1ab/1069036489.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1389106924i/17185260.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/b7/83/95/b7839574-ebce-cec1-830a-55749c2c6f7f/cover.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1636410084i/59573034.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1791591293i/260816653.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1415854240i/11552437.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1338199605i/14625225.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication221/v4/3e/8f/7c/3e8f7ccb-0974-086f-0c68-2e5a58be0d7f/1045715578.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/06/1b/b7/061bb739-56a7-ffbd-712d-3d24dc58a4d2/1048938029.jpg/600x600bb.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/78/66/dc/7866dc2c-8704-ba11-19ac-80310091f9b2/1044145637.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1778832437i/252243937.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication128/v4/84/4d/53/844d532d-e803-7280-0792-200771d0b08f/cover.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1322318973i/2318863.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1650529254i/60855179.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1520569183i/39087747.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1454879090i/28952411.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1547415363i/43444947.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1718265226i/78671406.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1580500755i/50641625.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1489735107i/34611830.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1346018455i/15850972.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1390995685i/6136509.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1521252502i/13121358.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1793728790i/263150411.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1382172100i/18688076.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1741271435i/228818974.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1544569080i/43199844.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1652255240i/61072928.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1657456735i/61418683.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1522855262i/39717373.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1181987628i/1219715.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1696233917i/156689044.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1348339554i/6171667.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1326463138i/3660324.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1631001036i/58941958.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1388202012i/334792.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1466682460i/2422577.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1269272837i/3217314.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1273293197i/8151187.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1258092549i/6886613.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1784353091i/34465816.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1614352781i/33123736.jpg",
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
    "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication116/v4/97/2f/9d/972f9d17-ae81-9aad-4afe-6b45f84e660c/1041782614.jpg/600x600bb.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1355776811i/17134365.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1305901069i/11363140.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1515658411i/6092250.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1234710628i/3831344.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1787663025i/257473002.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1320939609i/3335314.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1514576297i/37768402.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1295035637i/10222594.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1318926619i/12366539.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1343174413i/15768695.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1553812852i/6868758.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1484436029i/33859033.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1392823975i/6657370.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1622853713i/58262254.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1387702957i/1623567.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1418765169i/23241059.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1308260856i/8910666.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1344692678i/11724436.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1478536137i/32899495.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1694953661i/138613341.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1347415849i/1914619.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1731402004i/221448301.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1646444605i/485894.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1748803752i/5999226.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1605907620i/55967450.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1505513568i/5935144.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1265525892i/7704143.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1696917724i/145202155.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1403045796i/20317106.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1694742793i/58557356.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1305433310i/11371058.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1594559067i/18693771.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1327747042i/13432392.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1745919711i/214499094.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1616322597i/57476813.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1178682308i/821821.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1528148865i/24642354.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1615281612i/57357452.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1281217338i/8790777.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1518658875i/38469754.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1297858261i/10478965.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1323843925i/6905023.jpg",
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
    "cover": "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1389624636i/7872103.jpg",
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
  },
  {
    "id": "cur_comic_mickey_ar",
    "title": "مجلدات ميكي الكلاسيكية",
    "author": "أرشيف الكوميكس العربي",
    "lang": "ar",
    "cat": "comics_manga",
    "isComic": true,
    "format": "pdf",
    "cover": "https://archive.org/services/img/AlTaliaferroStories_201807",
    "query": "ميكي مجلدات ميكي",
    "tags": [
      "comics",
      "disney",
      "classic",
      "arabic"
    ],
    "subCat": "كوميكس - كلاسيكيات ديزني",
    "microTags": [
      "كوميكس عربي",
      "كلاسيكيات",
      "مغامرات",
      "ميكي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 92,
    "desc": "مجموعة نادرة من مغامرات ومجلدات ميكي الكلاسيكية باللغة العربية.",
    "toneLabel": "ممتع وخفيف",
    "avgMinutes": 75
  },
  {
    "id": "cur_comic_tintin_ar",
    "title": "مغامرات تان تان بالعربية",
    "author": "هيرجيه",
    "lang": "ar",
    "cat": "comics_manga",
    "isComic": true,
    "format": "pdf",
    "cover": "https://archive.org/services/img/helalhassanhelal_yahoo_18",
    "query": "تان تان مغامرات تان تان",
    "tags": [
      "comics",
      "adventure",
      "tintin",
      "arabic"
    ],
    "subCat": "كوميكس أوروبي - مغامرات",
    "microTags": [
      "تان تان",
      "كوميكس أوروبي",
      "تحقيق",
      "مغامرة"
    ],
    "tone": "captivating",
    "pages": 64,
    "fame": 91,
    "desc": "السلسلة الأوروبية الشهيرة «مغامرات تان تان» بترجمتها العربية الكلاسيكية.",
    "toneLabel": "مغامرة مشوّقة",
    "avgMinutes": 45
  },
  {
    "id": "cur_comic_majid_ar",
    "title": "أرشيف مجلة ماجد",
    "author": "إصدارات ماجد المصورة",
    "lang": "ar",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "cover": "https://archive.org/services/img/majid_magazine",
    "query": "مجلة ماجد Majid Magazine",
    "tags": [
      "comics",
      "arabic",
      "classic",
      "heritage"
    ],
    "subCat": "كوميكس عربي - مجلات",
    "microTags": [
      "ماجد",
      "قصص مصورة",
      "تراث عربي",
      "ذكريات"
    ],
    "tone": "light",
    "pages": 72,
    "fame": 89,
    "desc": "أعداد مختارة من مجلة ماجد المصورة بصيغتي CBZ وPDF.",
    "toneLabel": "تراث ممتع",
    "avgMinutes": 50
  },
  {
    "id": "cur_comic_batman_three_jokers_ar",
    "title": "باتمان: ثلاثة جوكرات",
    "author": "جيف جونز — جايسون فابوك",
    "lang": "ar",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "url": "https://www.ysk-comics.com/ar/comic/batman-thlath-gokrat-2020",
    "resolverType": "yskcomics",
    "extra": {
      "slug": "batman-thlath-gokrat-2020",
      "comicLang": "ar"
    },
    "cover": "https://cdn.ysk-comics.com/comics/1184/ar/LCEbTzhje6ky19uQ.webp",
    "query": "باتمان ثلاثة جوكرات Batman Three Jokers",
    "tags": [
      "comics",
      "batman",
      "dc",
      "mystery",
      "arabic"
    ],
    "subCat": "كوميكس دي سي - غموض",
    "microTags": [
      "باتمان",
      "دي سي",
      "غموض",
      "مترجم بالعربية"
    ],
    "tone": "dark",
    "pages": 150,
    "fame": 90,
    "desc": "واحدة من أشهر قصص باتمان الحديثة المترجمة للعربية حول لغز الجوكر الثلاثي.",
    "toneLabel": "غامض ومثير",
    "avgMinutes": 65
  },
  {
    "id": "cur_comic_batman_who_laughs_ar",
    "title": "باتمان الذي يضحك",
    "author": "سكوت سنايدر — جوك",
    "lang": "ar",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "url": "https://www.ysk-comics.com/ar/comic/batman-althy-ydhk-2018",
    "resolverType": "yskcomics",
    "extra": {
      "slug": "batman-althy-ydhk-2018",
      "comicLang": "ar"
    },
    "query": "باتمان الذي يضحك Batman Who Laughs",
    "tags": [
      "comics",
      "batman",
      "dc",
      "thriller",
      "arabic"
    ],
    "subCat": "كوميكس دي سي - إثارة",
    "microTags": [
      "باتمان",
      "تشويق",
      "دي سي",
      "كوميكس مترجم"
    ],
    "tone": "intense",
    "pages": 180,
    "fame": 88,
    "desc": "مواجهة نفسية ومظلمة تجمع أعتى نسخ باتمان في عالم دي سي متعدد الأكوان.",
    "toneLabel": "مكثف ومثير",
    "avgMinutes": 80
  },
  {
    "id": "cur_comic_spiderman_2018_en",
    "title": "The Amazing Spider-Man",
    "author": "Marvel Comics",
    "lang": "en",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "url": "https://www.ysk-comics.com/en/comic/The-amazing-spider-man-2018",
    "resolverType": "yskcomics",
    "extra": {
      "slug": "The-amazing-spider-man-2018",
      "comicLang": "en"
    },
    "query": "The Amazing Spider-Man",
    "tags": [
      "comics",
      "spiderman",
      "marvel",
      "action"
    ],
    "subCat": "Marvel Comics — Action",
    "microTags": [
      "Spider-Man",
      "Marvel",
      "Action",
      "CBZ"
    ],
    "tone": "captivating",
    "pages": 120,
    "fame": 93,
    "desc": "Modern Spider-Man comic run from Marvel Comics with crisp full-color pages in CBZ.",
    "toneLabel": "Fast & Dynamic",
    "avgMinutes": 55
  },
  {
    "id": "cur_comic_dark_knight_en",
    "title": "Batman: The Dark Knight Returns",
    "author": "Frank Miller",
    "lang": "en",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "cover": "https://archive.org/services/img/BatmanTheDarkKnightReturns03of041986",
    "query": "Batman The Dark Knight Returns Frank Miller",
    "tags": [
      "comics",
      "batman",
      "dc",
      "classic",
      "noir"
    ],
    "subCat": "DC Comics — Graphic Novel",
    "microTags": [
      "Batman",
      "Graphic Novel",
      "Noir",
      "Classic"
    ],
    "tone": "deep",
    "pages": 224,
    "fame": 95,
    "desc": "Frank Miller's landmark dystopian Batman graphic novel that redefined superhero comics.",
    "toneLabel": "Masterpiece",
    "avgMinutes": 110
  },
  {
    "id": "cur_comic_watchmen_en",
    "title": "Watchmen",
    "author": "Alan Moore — Dave Gibbons",
    "lang": "en",
    "cat": "comics_manga",
    "isComic": true,
    "format": "cbz",
    "query": "Watchmen Alan Moore",
    "tags": [
      "comics",
      "graphic_novel",
      "mystery",
      "dystopia"
    ],
    "subCat": "Graphic Novels — Mystery",
    "microTags": [
      "Watchmen",
      "Alan Moore",
      "Mystery",
      "Dystopia"
    ],
    "tone": "deep",
    "pages": 416,
    "fame": 96,
    "desc": "The acclaimed deconstructive mystery graphic novel by Alan Moore and Dave Gibbons.",
    "toneLabel": "Deep & Iconic",
    "avgMinutes": 180
  },
  {
    "id": "cur_mkt_cialdini_influence",
    "title": "Influence: The Psychology of Persuasion",
    "author": "Robert B. Cialdini",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "Influence: The Psychology of Persuasion Robert B. Cialdini",
    "tags": [
      "إقناع",
      "تسويق",
      "سلوك المستهلك"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "إقناع",
      "تسويق",
      "سلوك المستهلك"
    ],
    "tone": "deep",
    "pages": 336,
    "fame": 95,
    "desc": "المرجع الأشهر عالمياً في سيكولوجية الإقناع والمبادئ الستة للتأثير التجاري.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 369
  },
  {
    "id": "cur_mkt_collins_good_to_great",
    "title": "Good to Great: Why Some Companies Make the Leap",
    "author": "Jim Collins",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "Good to Great: Why Some Companies Make the Leap Jim Collins",
    "tags": [
      "قيادة",
      "إدارة",
      "نمو الشركات"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "قيادة",
      "إدارة",
      "نمو الشركات"
    ],
    "tone": "deep",
    "pages": 320,
    "fame": 94,
    "desc": "دراسة ميدانية تاريخية تكشف العوامل التي تحول الشركات الجيدة إلى شركات عظيمة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 352
  },
  {
    "id": "cur_mkt_housel_psych_money_ar",
    "title": "سيكولوجية المال — The Psychology of Money",
    "author": "مورجان هاوسل",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "سيكولوجية المال — The Psychology of Money مورجان هاوسل",
    "tags": [
      "ذكاء مالي",
      "استثمار",
      "سلوك مالي"
    ],
    "subCat": "الأعمال والنجاح - ذكاء مالي",
    "microTags": [
      "ذكاء مالي",
      "استثمار",
      "سلوك مالي"
    ],
    "tone": "light",
    "pages": 252,
    "fame": 96,
    "desc": "دروس خالدة عن الثروة والجشع والسعادة وكيف يحدد سلوكنا نتائجنا المالية.",
    "toneLabel": "Balanced",
    "avgMinutes": 277
  },
  {
    "id": "cur_mkt_kotler_a_to_z",
    "title": "التسويق من الألف إلى الياء — Marketing Insights from A to Z",
    "author": "فيليب كوتلر",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "التسويق من الألف إلى الياء — Marketing Insights from A to Z فيليب كوتلر",
    "tags": [
      "تسويق",
      "فيليب كوتلر",
      "استراتيجية"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "تسويق",
      "فيليب كوتلر",
      "استراتيجية"
    ],
    "tone": "balanced",
    "pages": 216,
    "fame": 92,
    "desc": "دليل مكثف من أب التسويق الحديث يشرح 80 مفهوماً جوهرياً لبناء العلامات التجارية.",
    "toneLabel": "Balanced",
    "avgMinutes": 237
  },
  {
    "id": "cur_mkt_eyal_hooked",
    "title": "Hooked: How to Build Habit-Forming Products",
    "author": "Nir Eyal",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "Hooked: How to Build Habit-Forming Products Nir Eyal",
    "tags": [
      "منتجات رقمية",
      "تصميم سلوكي",
      "ريادة أعمال"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "منتجات رقمية",
      "تصميم سلوكي",
      "ريادة أعمال"
    ],
    "tone": "balanced",
    "pages": 256,
    "fame": 90,
    "desc": "نموذج الرباعية الشهير لبناء منتجات وتطبيقات يرتبط بها المستخدمون يومياً.",
    "toneLabel": "Balanced",
    "avgMinutes": 281
  },
  {
    "id": "cur_mkt_ries_22laws",
    "title": "The 22 Immutable Laws of Marketing",
    "author": "Al Ries — Jack Trout",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "The 22 Immutable Laws of Marketing Al Ries — Jack Trout",
    "tags": [
      "تموضع",
      "علامة تجارية",
      "تسويق"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "تموضع",
      "علامة تجارية",
      "تسويق"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 91,
    "desc": "اثنان وعشرون قانوناً حاسماً لنجاح الحملات التسويقية وتجنب أخطاء السوق القاتلة.",
    "toneLabel": "Balanced",
    "avgMinutes": 158
  },
  {
    "id": "cur_mkt_graham_intelligent_inv_ar",
    "title": "المستثمر الذكي — The Intelligent Investor",
    "author": "بنيامين جراهام",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "المستثمر الذكي — The Intelligent Investor بنيامين جراهام",
    "tags": [
      "استثمار",
      "تخطيط مالي",
      "أسواق"
    ],
    "subCat": "الأعمال والنجاح - ذكاء مالي",
    "microTags": [
      "استثمار",
      "تخطيط مالي",
      "أسواق"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 93,
    "desc": "كتاب القيمة الأهم في الاستثمار طويل الأمد وإدارة المخاطر المالية بحكمة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_mkt_hormozi_100m",
    "title": "$100M Offers: How to Make Offers So Good People Feel Stupid Saying No",
    "author": "Alex Hormozi",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "$100M Offers: How to Make Offers So Good People Feel Stupid Saying No Alex Hormozi",
    "tags": [
      "عروض",
      "مبيعات",
      "نمو الأعمال"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "عروض",
      "مبيعات",
      "نمو الأعمال"
    ],
    "tone": "light",
    "pages": 220,
    "fame": 89,
    "desc": "دليل عملي لهندسة العروض التجارية وتسعير القيمة ومضاعفة المبيعات.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_mkt_berger_contagious",
    "title": "Contagious: Why Things Catch On",
    "author": "Jonah Berger",
    "lang": "en",
    "cat": "marketing_strategy",
    "query": "Contagious: Why Things Catch On Jonah Berger",
    "tags": [
      "تسويق فيروسي",
      "انتشار",
      "تواصل"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "تسويق فيروسي",
      "انتشار",
      "تواصل"
    ],
    "tone": "balanced",
    "pages": 244,
    "fame": 88,
    "desc": "لماذا تنتشر بعض الأفكار والمنتجات عبر حديث الناس بينما تختفي أخرى؟",
    "toneLabel": "Balanced",
    "avgMinutes": 268
  },
  {
    "id": "cur_lang_alfiyyah_ibn_malik",
    "title": "ألفية ابن مالك وشرح ابن عقيل",
    "author": "ابن مالك — ابن عقيل",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "ألفية ابن مالك وشرح ابن عقيل ابن مالك — ابن عقيل",
    "tags": [
      "نحو عربي",
      "ألفية ابن مالك",
      "تراث لغوي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "نحو عربي",
      "ألفية ابن مالك",
      "تراث لغوي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 95,
    "desc": "أشهر منظومة تعليمية في قواعد النحو والصرف العربي مع شرحها الميسّر المعتمد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_lang_mughni_labib",
    "title": "مغني اللبيب عن كتب الأعاريب",
    "author": "ابن هشام الأنصاري",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "مغني اللبيب عن كتب الأعاريب ابن هشام الأنصاري",
    "tags": [
      "نحو",
      "حروف المعاني",
      "لغة عربية"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "نحو",
      "حروف المعاني",
      "لغة عربية"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 92,
    "desc": "مرجع تأسيسي في دلالات الحروف وأسرار التركيب والإعراب في اللسان العربي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_lang_jawahir_balagha",
    "title": "جواهر البلاغة في المعاني والبيان والبديع",
    "author": "أحمد الهاشمي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "جواهر البلاغة في المعاني والبيان والبديع أحمد الهاشمي",
    "tags": [
      "بلاغة",
      "بيان",
      "بديع"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "بلاغة",
      "بيان",
      "بديع"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 91,
    "desc": "كتاب تعليمي جامع لعلوم البلاغة العربية بأمثلة شعرية ونثرية متدرجة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_lang_dalail_ijaz",
    "title": "دلائل الإعجاز في علم المعاني",
    "author": "عبد القاهر الجرجاني",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "دلائل الإعجاز في علم المعاني عبد القاهر الجرجاني",
    "tags": [
      "نظم",
      "بلاغة عربية",
      "نقد"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "نظم",
      "بلاغة عربية",
      "نقد"
    ],
    "tone": "deep",
    "pages": 510,
    "fame": 94,
    "desc": "الكتاب المؤسس لنظرية النظم والذائقة البلاغية في التراث النقدي العربي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 561
  },
  {
    "id": "cur_lang_murphy_english_grammar",
    "title": "English Grammar in Use (Intermediate & Reference)",
    "author": "Raymond Murphy",
    "lang": "en",
    "cat": "languages_skills",
    "query": "English Grammar in Use (Intermediate & Reference) Raymond Murphy",
    "tags": [
      "English",
      "Grammar",
      "ESL"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "English",
      "Grammar",
      "ESL"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 97,
    "desc": "الكتاب المرجعي الأكثر استخداماً عالمياً لإتقان قواعد اللغة الإنجليزية بمستوياتها.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_lang_word_power_lewis",
    "title": "Word Power Made Easy",
    "author": "Norman Lewis",
    "lang": "en",
    "cat": "languages_skills",
    "query": "Word Power Made Easy Norman Lewis",
    "tags": [
      "Vocabulary",
      "Etymology",
      "English"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "Vocabulary",
      "Etymology",
      "English"
    ],
    "tone": "balanced",
    "pages": 520,
    "fame": 94,
    "desc": "منهج عملي مشهور لتنمية حصيلة المفردات الإنجليزية وفهم جذور الكلمات.",
    "toneLabel": "Balanced",
    "avgMinutes": 572
  },
  {
    "id": "cur_lang_fluent_forever",
    "title": "Fluent Forever: How to Learn Any Language Fast",
    "author": "Gabriel Wyner",
    "lang": "en",
    "cat": "languages_skills",
    "query": "Fluent Forever: How to Learn Any Language Fast Gabriel Wyner",
    "tags": [
      "Language Learning",
      "Spaced Repetition",
      "Memory"
    ],
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "Language Learning",
      "Spaced Repetition",
      "Memory"
    ],
    "tone": "light",
    "pages": 336,
    "fame": 91,
    "desc": "منهج علمي متكامل لاكتساب أي لغة جديدة بسرعة عبر التكرار المتباعد والنطق.",
    "toneLabel": "Balanced",
    "avgMinutes": 369
  },
  {
    "id": "cur_lang_schritte_de",
    "title": "Schritte International Neu A1–B1 Deutsch Guide",
    "author": "Daniela Niebisch",
    "lang": "de",
    "cat": "languages_skills",
    "query": "Schritte International Neu A1–B1 Deutsch Guide Daniela Niebisch",
    "tags": [
      "Deutsch",
      "A1-B1",
      "German"
    ],
    "subCat": "اللغات والمهارات - الألمانية",
    "microTags": [
      "Deutsch",
      "A1-B1",
      "German"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "سلسلة شاملة لتعلم اللغة الألمانية بالمواقف اليومية والتدريبات السمعية.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_french_stories",
    "title": "Short Stories in French for Beginners",
    "author": "Olly Richards",
    "lang": "en",
    "cat": "languages_skills",
    "query": "Short Stories in French for Beginners Olly Richards",
    "tags": [
      "French",
      "Reading",
      "Beginners"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "French",
      "Reading",
      "Beginners"
    ],
    "tone": "light",
    "pages": 224,
    "fame": 87,
    "desc": "قصص قصيرة متدرجة الصعوبة لتطوير مهارة القراءة واكتساب مفردات الفرنسية.",
    "toneLabel": "Balanced",
    "avgMinutes": 246
  },
  {
    "id": "cur_lang_speed_reading_ar",
    "title": "القراءة السريعة وتنمية مهارات الاستيعاب",
    "author": "توني بوزان",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "القراءة السريعة وتنمية مهارات الاستيعاب توني بوزان",
    "tags": [
      "قراءة سريعة",
      "استيعاب",
      "تعلم ذاتي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "قراءة سريعة",
      "استيعاب",
      "تعلم ذاتي"
    ],
    "tone": "light",
    "pages": 230,
    "fame": 90,
    "desc": "تقنيات عملية لمضاعفة سرعة القراءة والحفاظ على تركيز الفهم والذاكرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_tech_clrs_algos",
    "title": "Introduction to Algorithms (CLRS)",
    "author": "Thomas H. Cormen — Charles Leiserson",
    "lang": "en",
    "cat": "tech_ai",
    "query": "Introduction to Algorithms (CLRS) Thomas H. Cormen — Charles Leiserson",
    "tags": [
      "Algorithms",
      "Data Structures",
      "CS"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "Algorithms",
      "Data Structures",
      "CS"
    ],
    "tone": "deep",
    "pages": 1292,
    "fame": 98,
    "desc": "المرجع الأكاديمي والهندسي الأشهر في الخوارزميات وبنى البيانات وتحليل التعقيد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1421
  },
  {
    "id": "cur_tech_pragmatic_prog",
    "title": "The Pragmatic Programmer",
    "author": "David Thomas — Andrew Hunt",
    "lang": "en",
    "cat": "tech_ai",
    "query": "The Pragmatic Programmer David Thomas — Andrew Hunt",
    "tags": [
      "Software Engineering",
      "Best Practices",
      "Architecture"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "Software Engineering",
      "Best Practices",
      "Architecture"
    ],
    "tone": "balanced",
    "pages": 352,
    "fame": 96,
    "desc": "حكمة عملية متكاملة للمبرمجين حول جودة الشيفرة والتفكير المعماري.",
    "toneLabel": "Balanced",
    "avgMinutes": 387
  },
  {
    "id": "cur_tech_design_patterns",
    "title": "Design Patterns: Elements of Reusable Object-Oriented Software",
    "author": "Erich Gamma — Gang of Four",
    "lang": "en",
    "cat": "tech_ai",
    "query": "Design Patterns: Elements of Reusable Object-Oriented Software Erich Gamma — Gang of Four",
    "tags": [
      "Design Patterns",
      "OOP",
      "Architecture"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "Design Patterns",
      "OOP",
      "Architecture"
    ],
    "tone": "deep",
    "pages": 395,
    "fame": 95,
    "desc": "الكتاب المرجعي الكلاسيكي لأنماط التصميم البرمجية الثلاثة والعشرين.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 434
  },
  {
    "id": "cur_tech_goodfellow_dl",
    "title": "Deep Learning (Adaptive Computation and Machine Learning)",
    "author": "Ian Goodfellow — Yoshua Bengio",
    "lang": "en",
    "cat": "tech_ai",
    "query": "Deep Learning (Adaptive Computation and Machine Learning) Ian Goodfellow — Yoshua Bengio",
    "tags": [
      "Deep Learning",
      "Neural Networks",
      "AI"
    ],
    "subCat": "البرمجة والذكاء - الذكاء الاصطناعي",
    "microTags": [
      "Deep Learning",
      "Neural Networks",
      "AI"
    ],
    "tone": "deep",
    "pages": 800,
    "fame": 95,
    "desc": "المرجع الرياضي والنظري الأبرز للتعلم العميق والشبكات العصبية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 880
  },
  {
    "id": "cur_tech_geron_homl",
    "title": "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow",
    "author": "Aurélien Géron",
    "lang": "en",
    "cat": "tech_ai",
    "query": "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow Aurélien Géron",
    "tags": [
      "Machine Learning",
      "Python",
      "TensorFlow"
    ],
    "subCat": "البرمجة والذكاء - الذكاء الاصطناعي",
    "microTags": [
      "Machine Learning",
      "Python",
      "TensorFlow"
    ],
    "tone": "deep",
    "pages": 856,
    "fame": 97,
    "desc": "دليل تطبيقي متدرج لبناء وتدريب نماذج تعلم الآلة والتعلم العميق ببايثون.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 941
  },
  {
    "id": "cur_tech_alexxu_sysdesign",
    "title": "System Design Interview – An Insider's Guide",
    "author": "Alex Xu",
    "lang": "en",
    "cat": "tech_ai",
    "query": "System Design Interview – An Insider's Guide Alex Xu",
    "tags": [
      "System Design",
      "Distributed Systems",
      "Scale"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "System Design",
      "Distributed Systems",
      "Scale"
    ],
    "tone": "balanced",
    "pages": 322,
    "fame": 94,
    "desc": "شرح مرئي وعملي لتصميم الأنظمة عالية التوسع وقواعد البيانات الموزعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 354
  },
  {
    "id": "cur_tech_cracking_coding",
    "title": "Cracking the Coding Interview",
    "author": "Gayle Laakmann McDowell",
    "lang": "en",
    "cat": "tech_ai",
    "query": "Cracking the Coding Interview Gayle Laakmann McDowell",
    "tags": [
      "Interviews",
      "Problem Solving",
      "Algorithms"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "Interviews",
      "Problem Solving",
      "Algorithms"
    ],
    "tone": "balanced",
    "pages": 706,
    "fame": 94,
    "desc": "مجموعة شاملة من مسائل الخوارزميات ومهارات مقابلات شركات التقنية الكبرى.",
    "toneLabel": "Balanced",
    "avgMinutes": 776
  },
  {
    "id": "cur_tech_ar_genai_prompts",
    "title": "الذكاء الاصطناعي التوليدي وهندسة الأوامر",
    "author": "مختارات التقنية العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "الذكاء الاصطناعي التوليدي وهندسة الأوامر مختارات التقنية العربية",
    "tags": [
      "ذكاء اصطناعي",
      "نماذج لغوية",
      "تقنية"
    ],
    "subCat": "البرمجة والذكاء - الذكاء الاصطناعي",
    "microTags": [
      "ذكاء اصطناعي",
      "نماذج لغوية",
      "تقنية"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 90,
    "desc": "مدخل عربي واضح لفهم النماذج اللغوية الكبيرة وتطبيقاتها الهندسية الحديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_tech_ar_networks",
    "title": "شبكات الحاسب وبروتوكولات الإنترنت بالعربية",
    "author": "مناهج الحاسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "شبكات الحاسب وبروتوكولات الإنترنت بالعربية مناهج الحاسوب",
    "tags": [
      "شبكات",
      "TCP/IP",
      "أنظمة"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "شبكات",
      "TCP/IP",
      "أنظمة"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 88,
    "desc": "شرح منظم لطبقات الشبكة والتوجيه وبروتوكولات الإنترنت وأمن الاتصالات.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_tech_ar_kotlin_android",
    "title": "تطوير تطبيقات أندرويد الحديثة بلغة كوتلن بالعربية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تطوير تطبيقات أندرويد الحديثة بلغة كوتلن بالعربية أكاديمية حسوب",
    "tags": [
      "أندرويد",
      "Kotlin",
      "تطوير تطبيقات"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "أندرويد",
      "Kotlin",
      "تطوير تطبيقات"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 89,
    "desc": "دليل عملي لبناء تطبيقات أندرويد متكاملة باستخدام Kotlin وواجهات حديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_tech_ar_oop_ds",
    "title": "البرمجة كائنية التوجه وبنى البيانات بالعربية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "البرمجة كائنية التوجه وبنى البيانات بالعربية أكاديمية حسوب",
    "tags": [
      "خوارزميات",
      "OOP",
      "برمجة"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "خوارزميات",
      "OOP",
      "برمجة"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 90,
    "desc": "مدخل تطبيقي لفهم الهياكل البرمجية والمكدس والطوابير والأشجار والرسوم البيانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_comic_spidey_homecoming_ar",
    "title": "سبايدرمان: رحلة العودة والتحدي",
    "author": "مارفل كوميكس بالعربية",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "سبايدرمان: رحلة العودة والتحدي مارفل كوميكس بالعربية",
    "tags": [
      "سبايدرمان",
      "مارفل",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "سبايدرمان",
      "مارفل",
      "كوميكس عربي"
    ],
    "tone": "light",
    "pages": 96,
    "fame": 94,
    "desc": "مغامرات الرجل العنكبوت المترجمة للعربية بأسلوب بصري ديناميكي مشوّق.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 43,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_joker_smile_ar",
    "title": "جوكر: العقل الإجرامي والضحكة الأخيرة",
    "author": "دي سي كوميكس بالعربية",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "جوكر: العقل الإجرامي والضحكة الأخيرة دي سي كوميكس بالعربية",
    "tags": [
      "جوكر",
      "دي سي",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "جوكر",
      "دي سي",
      "كوميكس عربي"
    ],
    "tone": "deep",
    "pages": 128,
    "fame": 93,
    "desc": "دراما نفسية مظلمة في شوارع جوثام تدور حول أخطر خصوم باتمان.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 57,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_flashpoint_ar",
    "title": "فلاش: نقطة الوميض (Flashpoint)",
    "author": "جيف جونز — أندي كوبرت",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "فلاش: نقطة الوميض (Flashpoint) جيف جونز — أندي كوبرت",
    "tags": [
      "فلاش",
      "دي سي",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "فلاش",
      "دي سي",
      "كوميكس عربي"
    ],
    "tone": "deep",
    "pages": 176,
    "fame": 93,
    "desc": "الحدث الكوني الأبرز في دي سي عندما يتغير خط الزمن بأكمله في لحظة واحدة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 79,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_avengers_ar",
    "title": "المنتقمون: غزو الكون وأسرار الشيلد",
    "author": "مارفل كوميكس بالعربية",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "المنتقمون: غزو الكون وأسرار الشيلد مارفل كوميكس بالعربية",
    "tags": [
      "أفنجرز",
      "مارفل",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "أفنجرز",
      "مارفل",
      "كوميكس عربي"
    ],
    "tone": "light",
    "pages": 112,
    "fame": 92,
    "desc": "اجتماع أبطال مارفل لمواجهة أخطر التهديدات الكونية في أعداد مصورة كاملة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 50,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_superman_redson_ar",
    "title": "سوبرمان: الابن الأحمر (Red Son)",
    "author": "مارك ميلار",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "سوبرمان: الابن الأحمر (Red Son) مارك ميلار",
    "tags": [
      "سوبرمان",
      "دي سي",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "سوبرمان",
      "دي سي",
      "كوميكس عربي"
    ],
    "tone": "deep",
    "pages": 160,
    "fame": 92,
    "desc": "ماذا لو سقطت مركبة سوبرمان في مكان آخر من العالم؟ تحفة دي سي البديلة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 72,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_venom_ar",
    "title": "فينوم: الحامي القاتل",
    "author": "ديفيد ميشيليني — مارك باجلي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "فينوم: الحامي القاتل ديفيد ميشيليني — مارك باجلي",
    "tags": [
      "فينوم",
      "مارفل",
      "كوميكس عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "فينوم",
      "مارفل",
      "كوميكس عربي"
    ],
    "tone": "light",
    "pages": 136,
    "fame": 91,
    "desc": "السلسلة الفردية الأولى لفينوم وهو يواجه قوى الظلام في سان فرانسيسكو.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 61,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_onepiece_ar",
    "title": "ون بيس — بداية المغامرة الكبرى",
    "author": "إييتشيرو أودا",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "ون بيس — بداية المغامرة الكبرى إييتشيرو أودا",
    "tags": [
      "ون بيس",
      "مانجا",
      "مغامرات"
    ],
    "subCat": "مانجا يابانية مترجمة",
    "microTags": [
      "ون بيس",
      "مانجا",
      "مغامرات"
    ],
    "tone": "light",
    "pages": 208,
    "fame": 97,
    "desc": "رحلة مونكي دي لوفي وطاقم قبعة القش نحو الكنز الأسطوري في الخط الكبير.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 93,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_naruto_ar",
    "title": "ناروتو — طريق النينجا الأول",
    "author": "ماساشي كيشيموتو",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "ناروتو — طريق النينجا الأول ماساشي كيشيموتو",
    "tags": [
      "ناروتو",
      "مانجا",
      "أكشن"
    ],
    "subCat": "مانجا يابانية مترجمة",
    "microTags": [
      "ناروتو",
      "مانجا",
      "أكشن"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 95,
    "desc": "انطلاقة فتى قرية الورق وطموحه ليصبح الهوكاجي الأقوى.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_donald_scrooge_ar",
    "title": "مغامرات بطوط والعم دهب الكلاسيكية",
    "author": "كارل باركس — دون روزا",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "مغامرات بطوط والعم دهب الكلاسيكية كارل باركس — دون روزا",
    "tags": [
      "بطوط",
      "عم دهب",
      "ديزني"
    ],
    "subCat": "مجلات كلاسيكية - ميكي وتان تان",
    "microTags": [
      "بطوط",
      "عم دهب",
      "ديزني"
    ],
    "tone": "light",
    "pages": 120,
    "fame": 93,
    "desc": "مغامرات البحث عن الكنوز والحكايات العائلية الفكاهية الأجمل.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 54,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_batman_year_one",
    "title": "Batman: Year One",
    "author": "Frank Miller — David Mazzucchelli",
    "lang": "en",
    "cat": "comics_manga",
    "query": "Batman: Year One Frank Miller — David Mazzucchelli",
    "tags": [
      "Batman",
      "DC Comics",
      "Origin"
    ],
    "subCat": "روايات مصورة عالمية - Graphic Novels",
    "microTags": [
      "Batman",
      "DC Comics",
      "Origin"
    ],
    "tone": "deep",
    "pages": 144,
    "fame": 96,
    "desc": "السنة الأولى الأسطورية لبروس واين والمحقق جوردون في مدينة جوثام.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 64,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_allstar_superman",
    "title": "All-Star Superman",
    "author": "Grant Morrison — Frank Quitely",
    "lang": "en",
    "cat": "comics_manga",
    "query": "All-Star Superman Grant Morrison — Frank Quitely",
    "tags": [
      "Superman",
      "DC Comics",
      "Classic"
    ],
    "subCat": "روايات مصورة عالمية - Graphic Novels",
    "microTags": [
      "Superman",
      "DC Comics",
      "Classic"
    ],
    "tone": "deep",
    "pages": 304,
    "fame": 95,
    "desc": "الرواية المصورة الحائزة على أرفع جوائز الكوميكس عن روح سوبرمان الخالدة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 136,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_kraven_last_hunt",
    "title": "Spider-Man: Kraven's Last Hunt",
    "author": "J. M. DeMatteis — Mike Zeck",
    "lang": "en",
    "cat": "comics_manga",
    "query": "Spider-Man: Kraven's Last Hunt J. M. DeMatteis — Mike Zeck",
    "tags": [
      "Spider-Man",
      "Marvel",
      "Thriller"
    ],
    "subCat": "روايات مصورة عالمية - Graphic Novels",
    "microTags": [
      "Spider-Man",
      "Marvel",
      "Thriller"
    ],
    "tone": "deep",
    "pages": 168,
    "fame": 94,
    "desc": "أحد أعمق وأشهر خطوط القصة الكلاسيكية للرجل العنكبوت في تاريخ مارفل.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 75,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_sandman_v1",
    "title": "The Sandman Vol. 1: Preludes & Nocturnes",
    "author": "Neil Gaiman",
    "lang": "en",
    "cat": "comics_manga",
    "query": "The Sandman Vol. 1: Preludes & Nocturnes Neil Gaiman",
    "tags": [
      "Sandman",
      "Fantasy",
      "Graphic Novel"
    ],
    "subCat": "روايات مصورة عالمية - Graphic Novels",
    "microTags": [
      "Sandman",
      "Fantasy",
      "Graphic Novel"
    ],
    "tone": "deep",
    "pages": 240,
    "fame": 95,
    "desc": "تحفة نيل جايمان الأدبية المصورة عن ملك الأحلام والأساطير.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 108,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comic_invincible_v1",
    "title": "Invincible: Family Matters (Vol. 1)",
    "author": "Robert Kirkman — Cory Walker",
    "lang": "en",
    "cat": "comics_manga",
    "query": "Invincible: Family Matters (Vol. 1) Robert Kirkman — Cory Walker",
    "tags": [
      "Invincible",
      "Superhero",
      "Action"
    ],
    "subCat": "روايات مصورة عالمية - Graphic Novels",
    "microTags": [
      "Invincible",
      "Superhero",
      "Action"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 93,
    "desc": "انطلاقة ملحمة الأبطال الخارقين الحديثة المليئة بالمفاجآت الدرامية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 64,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_isl_raheeq_makhtum",
    "title": "الرحيق المختوم (بحث في السيرة النبوية)",
    "author": "صفي الرحمن المباركفوري",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الرحيق المختوم (بحث في السيرة النبوية) صفي الرحمن المباركفوري",
    "tags": [
      "سيرة نبوية",
      "تراث إسلامي",
      "تاريخ"
    ],
    "subCat": "السيرة النبوية والتاريخ الإسلامي",
    "microTags": [
      "سيرة نبوية",
      "تراث إسلامي",
      "تاريخ"
    ],
    "tone": "balanced",
    "pages": 520,
    "fame": 98,
    "desc": "الكتاب الأول عالمياً في السيرة النبوية الموثقة بالترتيب الزمني والمصادر الأصيلة.",
    "toneLabel": "Balanced",
    "avgMinutes": 572
  },
  {
    "id": "cur_isl_fiqh_seerah_ghazali",
    "title": "فقه السيرة النبوية",
    "author": "الشيخ محمد الغزالي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "فقه السيرة النبوية الشيخ محمد الغزالي",
    "tags": [
      "فقه السيرة",
      "سيرة",
      "فكر إسلامي"
    ],
    "subCat": "السيرة النبوية والتاريخ الإسلامي",
    "microTags": [
      "فقه السيرة",
      "سيرة",
      "فكر إسلامي"
    ],
    "tone": "balanced",
    "pages": 480,
    "fame": 95,
    "desc": "قراءة تحليلية واستنباطية عميقة لمواقف السيرة النبوية ودروسها التربوية.",
    "toneLabel": "Balanced",
    "avgMinutes": 528
  },
  {
    "id": "cur_isl_suwar_sahaba",
    "title": "صور من حياة الصحابة",
    "author": "عبد الرحمن رأفت الباشا",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "صور من حياة الصحابة عبد الرحمن رأفت الباشا",
    "tags": [
      "تراجم",
      "سير",
      "تاريخ إسلامي"
    ],
    "subCat": "السيرة النبوية والتاريخ الإسلامي",
    "microTags": [
      "تراجم",
      "سير",
      "تاريخ إسلامي"
    ],
    "tone": "light",
    "pages": 590,
    "fame": 96,
    "desc": "عرض أدبي رفيع لسير أصحاب النبي ومواقفهم في الصبر والشجاعة والعطاء.",
    "toneLabel": "Balanced",
    "avgMinutes": 649
  },
  {
    "id": "cur_isl_mukhtasar_minhaj",
    "title": "مختصر منهاج القاصدين",
    "author": "ابن قدامة المقدسي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "مختصر منهاج القاصدين ابن قدامة المقدسي",
    "tags": [
      "تزكية",
      "أخلاق",
      "تراث"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "تزكية",
      "أخلاق",
      "تراث"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 94,
    "desc": "تهذيب جامع لخلاصة كتاب إحياء علوم الدين في تهذيب النفس والعبادات والمعاملات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_isl_daa_wa_dawaa",
    "title": "الداء والدواء (الجواب الكافي)",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الداء والدواء (الجواب الكافي) ابن قيم الجوزية",
    "tags": [
      "تزكية النفس",
      "أخلاق",
      "ابن القيم"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "تزكية النفس",
      "أخلاق",
      "ابن القيم"
    ],
    "tone": "deep",
    "pages": 360,
    "fame": 96,
    "desc": "تحليل نفسي وإيماني بديع لأمراض القلوب وطرق علاجها واستقامة السلوك.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 396
  },
  {
    "id": "cur_isl_madarij_salikeen",
    "title": "مدارج السالكين بين منازل إياك نعبد وإياك نستعين",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "مدارج السالكين بين منازل إياك نعبد وإياك نستعين ابن قيم الجوزية",
    "tags": [
      "تزكية",
      "فكر إسلامي",
      "ابن القيم"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "تزكية",
      "فكر إسلامي",
      "ابن القيم"
    ],
    "tone": "deep",
    "pages": 1100,
    "fame": 95,
    "desc": "موسوعة السلوك الروحي ومقامات الصبر والرضا والإخلاص في التراث الإسلامي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1210
  },
  {
    "id": "cur_isl_sayd_khatir",
    "title": "صيد الخاطر",
    "author": "ابن الجوزي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "صيد الخاطر ابن الجوزي",
    "tags": [
      "خواطر",
      "حكمة",
      "ابن الجوزي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "خواطر",
      "حكمة",
      "ابن الجوزي"
    ],
    "tone": "balanced",
    "pages": 450,
    "fame": 95,
    "desc": "تأملات نفيسة في النفس والحياة والعلم سجلها ابن الجوزي على مدار سنواته.",
    "toneLabel": "Balanced",
    "avgMinutes": 495
  },
  {
    "id": "cur_isl_tafsir_ibn_kathir",
    "title": "مختصر تفسير ابن كثير",
    "author": "الحافظ ابن كثير — تحقيق الصابوني",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "مختصر تفسير ابن كثير الحافظ ابن كثير — تحقيق الصابوني",
    "tags": [
      "تفسير",
      "قرآن كريم",
      "تراث"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "تفسير",
      "قرآن كريم",
      "تراث"
    ],
    "tone": "deep",
    "pages": 1800,
    "fame": 97,
    "desc": "أشهر التفاسير بالمأثور في صياغة ميسرة تحفظ المعنى والمأثور الصحيح.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1980
  },
  {
    "id": "cur_isl_safwat_tafasir",
    "title": "صفوة التفاسير (جامع لعيون التفاسير)",
    "author": "محمد علي الصابوني",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "صفوة التفاسير (جامع لعيون التفاسير) محمد علي الصابوني",
    "tags": [
      "تفسير",
      "بيان قرآني",
      "معرفة"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "تفسير",
      "بيان قرآني",
      "معرفة"
    ],
    "tone": "deep",
    "pages": 1600,
    "fame": 93,
    "desc": "تفسير جامع ميسر الأسلوب يجمع بين التفسير بالمأثور ووجوه البلاغة والإعراب.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1760
  },
  {
    "id": "cur_isl_riyad_salihin",
    "title": "رياض الصالحين من كلام سيد المرسلين",
    "author": "الإمام النووي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "رياض الصالحين من كلام سيد المرسلين الإمام النووي",
    "tags": [
      "حديث شريف",
      "أخلاق",
      "تزكية"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "حديث شريف",
      "أخلاق",
      "تزكية"
    ],
    "tone": "balanced",
    "pages": 640,
    "fame": 97,
    "desc": "أوسع كتب الأحاديث الأخلاقية والتربوية انتشاراً وقبولاً لدى القراء.",
    "toneLabel": "Balanced",
    "avgMinutes": 704
  },
  {
    "id": "cur_isl_arbaoon_nawawiyya",
    "title": "الأربعون النووية وشرحها الميسر",
    "author": "الإمام النووي — ابن رجب",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الأربعون النووية وشرحها الميسر الإمام النووي — ابن رجب",
    "tags": [
      "أربعون نووية",
      "حديث",
      "أصول"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "أربعون نووية",
      "حديث",
      "أصول"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 96,
    "desc": "متن جامع لأهم جوامع الكلم في الشريعة والأخلاق والآداب.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_isl_bidayah_nihayah",
    "title": "البداية والنهاية (مختصر التاريخ الإسلامي)",
    "author": "الحافظ ابن كثير",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "البداية والنهاية (مختصر التاريخ الإسلامي) الحافظ ابن كثير",
    "tags": [
      "تاريخ إسلامي",
      "حضارة",
      "تراث"
    ],
    "subCat": "السيرة النبوية والتاريخ الإسلامي",
    "microTags": [
      "تاريخ إسلامي",
      "حضارة",
      "تراث"
    ],
    "tone": "deep",
    "pages": 980,
    "fame": 94,
    "desc": "بانوراما تاريخية كبرى لتاريخ الأمم والأنبياء والخلافة الإسلامية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1078
  },
  {
    "id": "cur_isl_la_tahzan",
    "title": "لا تحزن",
    "author": "عائض القرني",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "لا تحزن عائض القرني",
    "tags": [
      "طمأنينة",
      "تفاؤل",
      "أدب إسلامي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "طمأنينة",
      "تفاؤل",
      "أدب إسلامي"
    ],
    "tone": "light",
    "pages": 540,
    "fame": 94,
    "desc": "معالجة وجدانية وأدبية للحزن والقلق مستلهمة من القرآن والسنة والحكمة الإنسانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 594
  },
  {
    "id": "cur_isl_naba_azim",
    "title": "النبأ العظيم — نظرات جديدة في القرآن الكريم",
    "author": "د. محمد عبد الله دراز",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "النبأ العظيم — نظرات جديدة في القرآن الكريم د. محمد عبد الله دراز",
    "tags": [
      "إعجاز القرآن",
      "فكر",
      "بيان"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "إعجاز القرآن",
      "فكر",
      "بيان"
    ],
    "tone": "deep",
    "pages": 256,
    "fame": 92,
    "desc": "دراسة فكرية وبلاغية عميقة حول الإعجاز البياني والتشريعي في النص القرآني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 281
  },
  {
    "id": "cur_isl_ihya_summary",
    "title": "إحياء علوم الدين — مختارات التزكية والأخلاق",
    "author": "أبو حامد الغزالي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "إحياء علوم الدين — مختارات التزكية والأخلاق أبو حامد الغزالي",
    "tags": [
      "الغزالي",
      "تزكية",
      "تراث"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "الغزالي",
      "تزكية",
      "تراث"
    ],
    "tone": "deep",
    "pages": 720,
    "fame": 95,
    "desc": "الموسوعة الروحية والأخلاقية الكبرى للإمام الغزالي في إصلاح القلب والنية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 792
  },
  {
    "id": "cur_isl_lings_muhammad",
    "title": "Muhammad: His Life Based on the Earliest Sources",
    "author": "Martin Lings",
    "lang": "en",
    "cat": "islamic_heritage",
    "query": "Muhammad: His Life Based on the Earliest Sources Martin Lings",
    "tags": [
      "Biography",
      "Islam",
      "Classics"
    ],
    "subCat": "كتب إسلامية بالإنجليزية",
    "microTags": [
      "Biography",
      "Islam",
      "Classics"
    ],
    "tone": "balanced",
    "pages": 384,
    "fame": 96,
    "desc": "أبدع سيرة نبوية مكتوبة بالإنجليزية بأسلوب أدبي رفيع معتمد على المصادر المبكرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 422
  },
  {
    "id": "cur_isl_ramadan_footsteps",
    "title": "In the Footsteps of the Prophet: Lessons from the Life of Muhammad",
    "author": "Tariq Ramadan",
    "lang": "en",
    "cat": "islamic_heritage",
    "query": "In the Footsteps of the Prophet: Lessons from the Life of Muhammad Tariq Ramadan",
    "tags": [
      "Spirituality",
      "Ethics",
      "Biography"
    ],
    "subCat": "كتب إسلامية بالإنجليزية",
    "microTags": [
      "Spirituality",
      "Ethics",
      "Biography"
    ],
    "tone": "balanced",
    "pages": 256,
    "fame": 91,
    "desc": "تأملات معاصرة في دروس الرحمة والعدل والقيادة من السيرة النبوية.",
    "toneLabel": "Balanced",
    "avgMinutes": 281
  },
  {
    "id": "cur_isl_sealed_nectar_en",
    "title": "The Sealed Nectar (Ar-Raheeq Al-Makhtum)",
    "author": "Safi-ur-Rahman al-Mubarakpuri",
    "lang": "en",
    "cat": "islamic_heritage",
    "query": "The Sealed Nectar (Ar-Raheeq Al-Makhtum) Safi-ur-Rahman al-Mubarakpuri",
    "tags": [
      "Seerah",
      "History",
      "English"
    ],
    "subCat": "كتب إسلامية بالإنجليزية",
    "microTags": [
      "Seerah",
      "History",
      "English"
    ],
    "tone": "balanced",
    "pages": 510,
    "fame": 94,
    "desc": "النسخة الإنجليزية المعتمدة من كتاب الرحيق المختوم في السيرة النبوية.",
    "toneLabel": "Balanced",
    "avgMinutes": 561
  },
  {
    "id": "cur_scifi_dune_ar",
    "title": "كثيب (Dune) — النسخة العربية",
    "author": "فرانك هربرت",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "كثيب (Dune) — النسخة العربية فرانك هربرت",
    "tags": [
      "خيال علمي",
      "كثيب",
      "ملحمة"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "خيال علمي",
      "كثيب",
      "ملحمة"
    ],
    "tone": "deep",
    "pages": 688,
    "fame": 98,
    "desc": "أعظم روايات الخيال العلمي على الإطلاق حول كوكب أراكيس والسياسة والبيئة والقدر.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 756
  },
  {
    "id": "cur_scifi_dune_en",
    "title": "Dune (Dune Chronicles #1)",
    "author": "Frank Herbert",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Dune (Dune Chronicles #1) Frank Herbert",
    "tags": [
      "Sci-Fi",
      "Classic",
      "Space Opera"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Sci-Fi",
      "Classic",
      "Space Opera"
    ],
    "tone": "deep",
    "pages": 658,
    "fame": 99,
    "desc": "Frank Herbert's landmark sci-fi epic of Paul Atreides, Arrakis, and interstellar politics.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 723
  },
  {
    "id": "cur_scifi_foundation_ar",
    "title": "المؤسسة (Foundation)",
    "author": "إسحق عظيموف",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "المؤسسة (Foundation) إسحق عظيموف",
    "tags": [
      "عظيموف",
      "خيال علمي",
      "مجرة"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "عظيموف",
      "خيال علمي",
      "مجرة"
    ],
    "tone": "deep",
    "pages": 320,
    "fame": 95,
    "desc": "علم التاريخ النفسي ومحاولة عالم رياضيات إنقاذ حضارة المجرة من العصور المظلمة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 352
  },
  {
    "id": "cur_scifi_foundation_en",
    "title": "Foundation (Foundation #1)",
    "author": "Isaac Asimov",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Foundation (Foundation #1) Isaac Asimov",
    "tags": [
      "Asimov",
      "Sci-Fi",
      "Galactic Empire"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Asimov",
      "Sci-Fi",
      "Galactic Empire"
    ],
    "tone": "deep",
    "pages": 296,
    "fame": 96,
    "desc": "Isaac Asimov's Hugo-winning trilogy opener about psychohistory and the fall of empire.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 325
  },
  {
    "id": "cur_scifi_hobbit_ar",
    "title": "الهوبيت (ذهاباً وعودة)",
    "author": "ج. ر. ر. تولكين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الهوبيت (ذهاباً وعودة) ج. ر. ر. تولكين",
    "tags": [
      "فانتازيا",
      "تولكين",
      "مغامرة"
    ],
    "subCat": "الفانتازيا والعوالم الملحمية",
    "microTags": [
      "فانتازيا",
      "تولكين",
      "مغامرة"
    ],
    "tone": "light",
    "pages": 340,
    "fame": 97,
    "desc": "مغامرة بيلبو باجنز الساحرة مع الأقزام والتنين سماوج في الأرض الوسطى.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_scifi_hobbit_en",
    "title": "The Hobbit",
    "author": "J. R. R. Tolkien",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "The Hobbit J. R. R. Tolkien",
    "tags": [
      "Fantasy",
      "Tolkien",
      "Adventure"
    ],
    "subCat": "الفانتازيا والعوالم الملحمية",
    "microTags": [
      "Fantasy",
      "Tolkien",
      "Adventure"
    ],
    "tone": "light",
    "pages": 310,
    "fame": 98,
    "desc": "Tolkien's timeless fantasy adventure through Middle-earth to the Lonely Mountain.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_scifi_lotr_fellowship_ar",
    "title": "سيد الخواتم: رفقة الخاتم",
    "author": "ج. ر. ر. تولكين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سيد الخواتم: رفقة الخاتم ج. ر. ر. تولكين",
    "tags": [
      "سيد الخواتم",
      "فانتازيا",
      "ملحمة"
    ],
    "subCat": "الفانتازيا والعوالم الملحمية",
    "microTags": [
      "سيد الخواتم",
      "فانتازيا",
      "ملحمة"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 97,
    "desc": "بداية الملحمة الخيالية الكبرى التي أسست أدب الفانتازيا الحديث في العالم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_scifi_three_body_ar",
    "title": "مشكلة الأجسام الثلاثة (The Three-Body Problem)",
    "author": "ليو تسي شين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "مشكلة الأجسام الثلاثة (The Three-Body Problem) ليو تسي شين",
    "tags": [
      "فيزياء",
      "خيال علمي",
      "اتصال فضائي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "فيزياء",
      "خيال علمي",
      "اتصال فضائي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 96,
    "desc": "رواية الخيال العلمي الصينية الفائزة بجائزة هوجو عن أول اتصال مع حضارة كونية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_scifi_martian_en",
    "title": "The Martian",
    "author": "Andy Weir",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "The Martian Andy Weir",
    "tags": [
      "Space",
      "Survival",
      "Hard Sci-Fi"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Space",
      "Survival",
      "Hard Sci-Fi"
    ],
    "tone": "light",
    "pages": 369,
    "fame": 96,
    "desc": "Mark Watney fights for survival on Mars using ingenuity, science, and humor.",
    "toneLabel": "Balanced",
    "avgMinutes": 405
  },
  {
    "id": "cur_scifi_hail_mary_en",
    "title": "Project Hail Mary",
    "author": "Andy Weir",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Project Hail Mary Andy Weir",
    "tags": [
      "Space",
      "Physics",
      "First Contact"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Space",
      "Physics",
      "First Contact"
    ],
    "tone": "balanced",
    "pages": 476,
    "fame": 97,
    "desc": "A lone astronaut wakes light-years from Earth on a mission to save the sun.",
    "toneLabel": "Balanced",
    "avgMinutes": 523
  },
  {
    "id": "cur_scifi_enders_game_en",
    "title": "Ender's Game",
    "author": "Orson Scott Card",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Ender's Game Orson Scott Card",
    "tags": [
      "Military Sci-Fi",
      "Strategy",
      "Classic"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Military Sci-Fi",
      "Strategy",
      "Classic"
    ],
    "tone": "balanced",
    "pages": 324,
    "fame": 94,
    "desc": "Young Ender Wiggin trains at Battle School to defend humanity against an alien threat.",
    "toneLabel": "Balanced",
    "avgMinutes": 356
  },
  {
    "id": "cur_scifi_fahrenheit451",
    "title": "Fahrenheit 451",
    "author": "Ray Bradbury",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Fahrenheit 451 Ray Bradbury",
    "tags": [
      "Dystopia",
      "Books",
      "Classic"
    ],
    "subCat": "ديستوبيا ومستقبل الإنسان",
    "microTags": [
      "Dystopia",
      "Books",
      "Classic"
    ],
    "tone": "deep",
    "pages": 249,
    "fame": 95,
    "desc": "Ray Bradbury's iconic dystopia where firemen burn books to control thought.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 273
  },
  {
    "id": "cur_scifi_brave_new_world",
    "title": "Brave New World",
    "author": "Aldous Huxley",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "Brave New World Aldous Huxley",
    "tags": [
      "Dystopia",
      "Philosophy",
      "Sci-Fi"
    ],
    "subCat": "ديستوبيا ومستقبل الإنسان",
    "microTags": [
      "Dystopia",
      "Philosophy",
      "Sci-Fi"
    ],
    "tone": "deep",
    "pages": 288,
    "fame": 95,
    "desc": "Aldous Huxley's chilling vision of genetically engineered society and pleasure control.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 316
  },
  {
    "id": "cur_scifi_time_machine",
    "title": "The Time Machine",
    "author": "H. G. Wells",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "The Time Machine H. G. Wells",
    "tags": [
      "Time Travel",
      "Classic Sci-Fi",
      "Wells"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "Time Travel",
      "Classic Sci-Fi",
      "Wells"
    ],
    "tone": "light",
    "pages": 118,
    "fame": 92,
    "desc": "H. G. Wells's pioneering novella of time travel to Earth's distant future.",
    "toneLabel": "Balanced",
    "avgMinutes": 129
  },
  {
    "id": "cur_scifi_space_odyssey",
    "title": "2001: A Space Odyssey",
    "author": "Arthur C. Clarke",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "2001: A Space Odyssey Arthur C. Clarke",
    "tags": [
      "AI",
      "Space",
      "Arthur Clarke"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "AI",
      "Space",
      "Arthur Clarke"
    ],
    "tone": "deep",
    "pages": 297,
    "fame": 93,
    "desc": "Arthur C. Clarke's classic voyage to Jupiter alongside the sentient computer HAL 9000.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 326
  },
  {
    "id": "cur_scifi_war_worlds_ar",
    "title": "حرب العوالم (The War of the Worlds)",
    "author": "هـ. ج. ويلز",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "حرب العوالم (The War of the Worlds) هـ. ج. ويلز",
    "tags": [
      "غزو فضائي",
      "كلاسيك",
      "خيال علمي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "غزو فضائي",
      "كلاسيك",
      "خيال علمي"
    ],
    "tone": "light",
    "pages": 220,
    "fame": 91,
    "desc": "أول وأشهر رواية عن غزو المريخ للأرض في التاريخ الأدبي العالمي.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_scifi_witcher_last_wish_ar",
    "title": "ذي ويتشر: الأمنية الأخيرة (عالم الساحر)",
    "author": "أندريه سابكوفسكي",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "ذي ويتشر: الأمنية الأخيرة (عالم الساحر) أندريه سابكوفسكي",
    "tags": [
      "فانتازيا",
      "ويتشر",
      "سحر"
    ],
    "subCat": "الفانتازيا والعوالم الملحمية",
    "microTags": [
      "فانتازيا",
      "ويتشر",
      "سحر"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 93,
    "desc": "حكايات جيرالت من ريفيا في عالم مليء بالوحوش والصراعات الأخلاقية الغامضة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_scifi_verne_20k_ar",
    "title": "عشرون ألف فرسخ تحت الماء",
    "author": "جول فيرن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "عشرون ألف فرسخ تحت الماء جول فيرن",
    "tags": [
      "جول فيرن",
      "مغامرة",
      "كلاسيك"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "جول فيرن",
      "مغامرة",
      "كلاسيك"
    ],
    "tone": "light",
    "pages": 390,
    "fame": 93,
    "desc": "رحلة الكابتن نيمو الأسطورية في غواصة نوتيلوس عبر أعماق المحيطات.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_scifi_verne_center_ar",
    "title": "رحلة إلى مركز الأرض",
    "author": "جول فيرن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "رحلة إلى مركز الأرض جول فيرن",
    "tags": [
      "مغامرة",
      "جيولوجيا",
      "كلاسيك"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "مغامرة",
      "جيولوجيا",
      "كلاسيك"
    ],
    "tone": "light",
    "pages": 260,
    "fame": 91,
    "desc": "بعثة البروفيسور ليدنبروك لاكتشاف عوالم مدهشة تحت سطح الأرض.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scifi_name_of_wind_en",
    "title": "The Name of the Wind (Kingkiller Chronicle #1)",
    "author": "Patrick Rothfuss",
    "lang": "en",
    "cat": "scifi_fantasy",
    "query": "The Name of the Wind (Kingkiller Chronicle #1) Patrick Rothfuss",
    "tags": [
      "Epic Fantasy",
      "Magic",
      "Adventure"
    ],
    "subCat": "الفانتازيا والعوالم الملحمية",
    "microTags": [
      "Epic Fantasy",
      "Magic",
      "Adventure"
    ],
    "tone": "deep",
    "pages": 662,
    "fame": 94,
    "desc": "Kvothe recounts his life from traveling troupe orphan to legendary arcanist.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 728
  },
  {
    "id": "cur_sci_grand_design_ar",
    "title": "التصميم العظيم (The Grand Design)",
    "author": "ستيفن هوكينج — ليونارد ملودينوف",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "التصميم العظيم (The Grand Design) ستيفن هوكينج — ليونارد ملودينوف",
    "tags": [
      "فيزياء",
      "هوكينج",
      "الكون"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "فيزياء",
      "هوكينج",
      "الكون"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 94,
    "desc": "رحلة في الفيزياء النظرية ونظرية الأوتار وتساؤلات نشأة الكون وقوانينه.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_sci_elegant_univ_ar",
    "title": "الكون الأنيق — نظرية الأوتار الفائقة",
    "author": "براين غرين",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الكون الأنيق — نظرية الأوتار الفائقة براين غرين",
    "tags": [
      "نسبية",
      "كم",
      "أوتار"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "نسبية",
      "كم",
      "أوتار"
    ],
    "tone": "deep",
    "pages": 490,
    "fame": 94,
    "desc": "تبسيط بديع لأعمق أفكار النسبية وميكانيكا الكم والسعي لنظرية كل شيء.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 539
  },
  {
    "id": "cur_sci_heisenberg_ar",
    "title": "الفيزياء والفلسفة (ثورة العلم الحديث)",
    "author": "فيرنر هايزنبرغ",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الفيزياء والفلسفة (ثورة العلم الحديث) فيرنر هايزنبرغ",
    "tags": [
      "ميكانيكا الكم",
      "فلسفة العلم",
      "فيزياء"
    ],
    "subCat": "تاريخ العلم وسير العلماء",
    "microTags": [
      "ميكانيكا الكم",
      "فلسفة العلم",
      "فيزياء"
    ],
    "tone": "deep",
    "pages": 230,
    "fame": 91,
    "desc": "شهادة أحد مؤسسي ميكانيكا الكم حول تأثير الفيزياء الذرية في مفهوم الواقع.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 253
  },
  {
    "id": "cur_sci_pale_blue_dot_ar",
    "title": "نقطة زرقاء باهتة (رؤية لمستقبل الإنسان في الفضاء)",
    "author": "كارل ساجان",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "نقطة زرقاء باهتة (رؤية لمستقبل الإنسان في الفضاء) كارل ساجان",
    "tags": [
      "كارل ساجان",
      "فضاء",
      "فلك"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "كارل ساجان",
      "فضاء",
      "فلك"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 95,
    "desc": "تأمل علمي وإنساني ملهم حول كوكبنا الأرض ومستقبل استكشاف المجموعة الشمسية.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_sci_nearly_everything_ar",
    "title": "تاريخ موجز لكل شيء تقريباً",
    "author": "بيل برايسون",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "تاريخ موجز لكل شيء تقريباً بيل برايسون",
    "tags": [
      "تاريخ العلم",
      "تبسيط علوم",
      "معرفة"
    ],
    "subCat": "تبسيط علوم وموسوعات",
    "microTags": [
      "تاريخ العلم",
      "تبسيط علوم",
      "معرفة"
    ],
    "tone": "light",
    "pages": 560,
    "fame": 96,
    "desc": "جولة ممتعة ومشوقة عبر علوم الكيمياء والجيولوجيا والأحياء والكون بلغة شائقة.",
    "toneLabel": "Balanced",
    "avgMinutes": 616
  },
  {
    "id": "cur_sci_gene_ar",
    "title": "الجين: تاريخ حميم",
    "author": "سيدهارتا موخيرجي",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الجين: تاريخ حميم سيدهارتا موخيرجي",
    "tags": [
      "وراثة",
      "جينا",
      "بيولوجيا"
    ],
    "subCat": "علوم الحياة والتطور وتبسيط العلوم",
    "microTags": [
      "وراثة",
      "جينا",
      "بيولوجيا"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 94,
    "desc": "سرد ملحمي لاكتشاف أسرار الوراثة والحمض النووي ومستقبل الهندسة الجينية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_sci_selfish_gene_ar",
    "title": "الجين الأناني (The Selfish Gene)",
    "author": "ريتشارد دوكينز",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الجين الأناني (The Selfish Gene) ريتشارد دوكينز",
    "tags": [
      "بيولوجيا",
      "تطور",
      "علوم الحياة"
    ],
    "subCat": "علوم الحياة والتطور وتبسيط العلوم",
    "microTags": [
      "بيولوجيا",
      "تطور",
      "علوم الحياة"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 92,
    "desc": "عرض كلاسيكي لنظريات التطور والانتخاب الطبيعي من منظور الوراثة الجينية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_sci_what_if_ar",
    "title": "ماذا لو؟ إجابات علمية جادة لأسئلة افتراضية عبثية",
    "author": "راندال مونرو",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "ماذا لو؟ إجابات علمية جادة لأسئلة افتراضية عبثية راندال مونرو",
    "tags": [
      "تبسيط علوم",
      "فيزياء",
      "متعة"
    ],
    "subCat": "علوم الحياة والتطور وتبسيط العلوم",
    "microTags": [
      "تبسيط علوم",
      "فيزياء",
      "متعة"
    ],
    "tone": "light",
    "pages": 320,
    "fame": 93,
    "desc": "عالم فيزياء ومبرمج ناسا السابق يجيب بالمعادلات عن أغرب الأسئلة الطريفة.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_sci_kaku_impossible_ar",
    "title": "فيزياء المستحيل",
    "author": "ميتشيو كاكو",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "فيزياء المستحيل ميتشيو كاكو",
    "tags": [
      "ميتشيو كاكو",
      "فيزياء",
      "مستقبل"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "ميتشيو كاكو",
      "فيزياء",
      "مستقبل"
    ],
    "tone": "light",
    "pages": 350,
    "fame": 93,
    "desc": "كيف تقرأ الفيزياء الحديثة تقنيات مثل الاختفاء والسفر عبر الزمن والانتقال الآني؟",
    "toneLabel": "Balanced",
    "avgMinutes": 385
  },
  {
    "id": "cur_sci_einstein_inf_ar",
    "title": "تطور الأفكار في الفيزياء",
    "author": "ألبرت أينشتاين — ليوبولد إنفلد",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "تطور الأفكار في الفيزياء ألبرت أينشتاين — ليوبولد إنفلد",
    "tags": [
      "أينشتاين",
      "فيزياء",
      "نسبية"
    ],
    "subCat": "تاريخ العلم وسير العلماء",
    "microTags": [
      "أينشتاين",
      "فيزياء",
      "نسبية"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 94,
    "desc": "رحلة من ميكانيكا نيوتن إلى النسبية والكم كتبها أينشتاين لغير المتخصصين.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_sci_tyson_astrophysics",
    "title": "Astrophysics for People in a Hurry",
    "author": "Neil deGrasse Tyson",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Astrophysics for People in a Hurry Neil deGrasse Tyson",
    "tags": [
      "Astrophysics",
      "Space",
      "Cosmos"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "Astrophysics",
      "Space",
      "Cosmos"
    ],
    "tone": "light",
    "pages": 224,
    "fame": 96,
    "desc": "Bite-sized, witty guide to the Big Bang, black holes, dark matter, and cosmos.",
    "toneLabel": "Balanced",
    "avgMinutes": 246
  },
  {
    "id": "cur_sci_bryson_nearly_everything",
    "title": "A Short History of Nearly Everything",
    "author": "Bill Bryson",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "A Short History of Nearly Everything Bill Bryson",
    "tags": [
      "Science History",
      "Popular Science",
      "Physics"
    ],
    "subCat": "تاريخ العلم وسير العلماء",
    "microTags": [
      "Science History",
      "Popular Science",
      "Physics"
    ],
    "tone": "light",
    "pages": 544,
    "fame": 97,
    "desc": "How scientists uncovered the age of the Earth, the atom, and life itself.",
    "toneLabel": "Balanced",
    "avgMinutes": 598
  },
  {
    "id": "cur_sci_greene_elegant",
    "title": "The Elegant Universe",
    "author": "Brian Greene",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "The Elegant Universe Brian Greene",
    "tags": [
      "String Theory",
      "Quantum",
      "Relativity"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "String Theory",
      "Quantum",
      "Relativity"
    ],
    "tone": "deep",
    "pages": 448,
    "fame": 95,
    "desc": "A lucid explanation of quantum mechanics, general relativity, and string theory.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 492
  },
  {
    "id": "cur_sci_feynman_six_easy",
    "title": "Six Easy Pieces: Essentials of Physics",
    "author": "Richard P. Feynman",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Six Easy Pieces: Essentials of Physics Richard P. Feynman",
    "tags": [
      "Feynman",
      "Physics",
      "Lectures"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "Feynman",
      "Physics",
      "Lectures"
    ],
    "tone": "balanced",
    "pages": 146,
    "fame": 96,
    "desc": "Feynman's clearest foundational lectures on atoms, energy, quantum behavior, and gravity.",
    "toneLabel": "Balanced",
    "avgMinutes": 160
  },
  {
    "id": "cur_sci_feynman_joking",
    "title": "Surely You're Joking, Mr. Feynman!",
    "author": "Richard P. Feynman",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Surely You're Joking, Mr. Feynman! Richard P. Feynman",
    "tags": [
      "Biography",
      "Physics",
      "Memoir"
    ],
    "subCat": "تاريخ العلم وسير العلماء",
    "microTags": [
      "Biography",
      "Physics",
      "Memoir"
    ],
    "tone": "light",
    "pages": 350,
    "fame": 97,
    "desc": "Witty, curious adventures of Nobel physicist Richard Feynman.",
    "toneLabel": "Balanced",
    "avgMinutes": 385
  },
  {
    "id": "cur_sci_sagan_pale_blue",
    "title": "Pale Blue Dot: A Vision of the Human Future in Space",
    "author": "Carl Sagan",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Pale Blue Dot: A Vision of the Human Future in Space Carl Sagan",
    "tags": [
      "Astronomy",
      "Space",
      "Carl Sagan"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "Astronomy",
      "Space",
      "Carl Sagan"
    ],
    "tone": "balanced",
    "pages": 429,
    "fame": 96,
    "desc": "Carl Sagan's poetic reflection on Earth as seen from Voyager and space exploration.",
    "toneLabel": "Balanced",
    "avgMinutes": 471
  },
  {
    "id": "cur_sci_hawking_big_q",
    "title": "Brief Answers to the Big Questions",
    "author": "Stephen Hawking",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Brief Answers to the Big Questions Stephen Hawking",
    "tags": [
      "Hawking",
      "Cosmos",
      "AI"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "Hawking",
      "Cosmos",
      "AI"
    ],
    "tone": "light",
    "pages": 256,
    "fame": 95,
    "desc": "Hawking's final book tackling black holes, time travel, AI, and humanity's future.",
    "toneLabel": "Balanced",
    "avgMinutes": 281
  },
  {
    "id": "cur_sci_darwin_origin",
    "title": "On the Origin of Species",
    "author": "Charles Darwin",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "On the Origin of Species Charles Darwin",
    "tags": [
      "Biology",
      "Evolution",
      "Science Classic"
    ],
    "subCat": "علوم الحياة والتطور وتبسيط العلوم",
    "microTags": [
      "Biology",
      "Evolution",
      "Science Classic"
    ],
    "tone": "deep",
    "pages": 502,
    "fame": 94,
    "desc": "The foundational text of evolutionary biology and natural selection.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 552
  },
  {
    "id": "cur_sci_einstein_relativity",
    "title": "Relativity: The Special and the General Theory",
    "author": "Albert Einstein",
    "lang": "en",
    "cat": "science_cosmos",
    "query": "Relativity: The Special and the General Theory Albert Einstein",
    "tags": [
      "Relativity",
      "Einstein",
      "Physics"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "Relativity",
      "Einstein",
      "Physics"
    ],
    "tone": "deep",
    "pages": 168,
    "fame": 95,
    "desc": "Albert Einstein's own accessible explanation of special and general relativity.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 184
  },
  {
    "id": "cur_sci_kaku_future_mind_ar",
    "title": "مستقبل العقل (The Future of the Mind)",
    "author": "ميتشيو كاكو",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "مستقبل العقل (The Future of the Mind) ميتشيو كاكو",
    "tags": [
      "عقل",
      "أعصاب",
      "مستقبل التقنية"
    ],
    "subCat": "علوم الحياة والتطور وتبسيط العلوم",
    "microTags": [
      "عقل",
      "أعصاب",
      "مستقبل التقنية"
    ],
    "tone": "balanced",
    "pages": 410,
    "fame": 92,
    "desc": "استكشاف علمي لأسرار الوعي والذاكرة وتخاطر الدماغ والذكاء الاصطناعي.",
    "toneLabel": "Balanced",
    "avgMinutes": 451
  },
  {
    "id": "cur_phil_plato_republic_ar",
    "title": "الجمهورية — أفلاطون",
    "author": "أفلاطون",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الجمهورية — أفلاطون أفلاطون",
    "tags": [
      "أفلاطون",
      "فلسفة يونانية",
      "العدالة"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "أفلاطون",
      "فلسفة يونانية",
      "العدالة"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 97,
    "desc": "الحوار الفلسفي الأبرز في التاريخ حول العدالة والدولة الفاضلة والمثل العليا.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_phil_plato_republic_en",
    "title": "The Republic",
    "author": "Plato",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "The Republic Plato",
    "tags": [
      "Plato",
      "Philosophy",
      "Ethics"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Plato",
      "Philosophy",
      "Ethics"
    ],
    "tone": "deep",
    "pages": 416,
    "fame": 97,
    "desc": "Plato's foundational Socratic dialogue on justice, truth, and the ideal city.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 457
  },
  {
    "id": "cur_phil_aristotle_ethics_ar",
    "title": "الأخلاق إلى نيقوماخوس",
    "author": "أرسطو طاليس",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الأخلاق إلى نيقوماخوس أرسطو طاليس",
    "tags": [
      "أرسطو",
      "أخلاق",
      "سعادة"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "أرسطو",
      "أخلاق",
      "سعادة"
    ],
    "tone": "deep",
    "pages": 380,
    "fame": 94,
    "desc": "دراسة أرسطو الكلاسيكية في الفضيلة والحكمة العملية وطريق السعادة الإنسانية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 418
  },
  {
    "id": "cur_phil_ghazali_tahafut",
    "title": "تهافت الفلاسفة",
    "author": "أبو حامد الغزالي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "تهافت الفلاسفة أبو حامد الغزالي",
    "tags": [
      "الغزالي",
      "فلسفة إسلامية",
      "منطق"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "الغزالي",
      "فلسفة إسلامية",
      "منطق"
    ],
    "tone": "deep",
    "pages": 320,
    "fame": 95,
    "desc": "النقد الفلسفي والمنطقي الشهير الذي أحدث تحولاً تاريخياً في الفكر والفلسفة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 352
  },
  {
    "id": "cur_phil_ibn_rushd_fasl",
    "title": "فصل المقال وتهافت التهافت (مختارات)",
    "author": "ابن رشد (أفيروس)",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "فصل المقال وتهافت التهافت (مختارات) ابن رشد (أفيروس)",
    "tags": [
      "ابن رشد",
      "عقل",
      "فكر أندلسي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "ابن رشد",
      "عقل",
      "فكر أندلسي"
    ],
    "tone": "deep",
    "pages": 240,
    "fame": 96,
    "desc": "رسالة ابن رشد الخالدة في التوفيق بين البرهان العقلي والنص الديني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 264
  },
  {
    "id": "cur_phil_seneca_letters_ar",
    "title": "رسائل من رواقي (Letters from a Stoic)",
    "author": "لوسيوس سينيكا",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "رسائل من رواقي (Letters from a Stoic) لوسيوس سينيكا",
    "tags": [
      "الرواقية",
      "حكمة",
      "سينيكا"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "الرواقية",
      "حكمة",
      "سينيكا"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 96,
    "desc": "رسائل خالدة في مواجهة الخوف وإدارة الوقت وحرية النفس والاتزان الداخلي.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_phil_seneca_letters_en",
    "title": "Letters from a Stoic",
    "author": "Seneca",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "Letters from a Stoic Seneca",
    "tags": [
      "Stoicism",
      "Seneca",
      "Wisdom"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Stoicism",
      "Seneca",
      "Wisdom"
    ],
    "tone": "balanced",
    "pages": 256,
    "fame": 96,
    "desc": "Timeless Roman stoic wisdom on resilience, simplicity, friendship, and mortality.",
    "toneLabel": "Balanced",
    "avgMinutes": 281
  },
  {
    "id": "cur_phil_debotton_consolations_ar",
    "title": "عزاءات الفلسفة (The Consolations of Philosophy)",
    "author": "آلان دو بوتون",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "عزاءات الفلسفة (The Consolations of Philosophy) آلان دو بوتون",
    "tags": [
      "فلسفة",
      "تطبيق عملي",
      "حكمة"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "فلسفة",
      "تطبيق عملي",
      "حكمة"
    ],
    "tone": "light",
    "pages": 280,
    "fame": 94,
    "desc": "كيف يساعدنا سقراط وإبيقور وسينيكا ونيتشه على تجاوز أزمات الحياة اليومية؟",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_phil_nietzsche_zarathustra_ar",
    "title": "هكذا تكلم زرادشت",
    "author": "فريدريك نيتشه",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "هكذا تكلم زرادشت فريدريك نيتشه",
    "tags": [
      "نيتشه",
      "فلسفة",
      "تأمل"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "نيتشه",
      "فلسفة",
      "تأمل"
    ],
    "tone": "deep",
    "pages": 350,
    "fame": 94,
    "desc": "العمل الفلسفي والأدبي الأشهر لنيتشه حول القيم والإرادة وتجاوز الذات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 385
  },
  {
    "id": "cur_phil_nietzsche_zarathustra_en",
    "title": "Thus Spoke Zarathustra",
    "author": "Friedrich Nietzsche",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "Thus Spoke Zarathustra Friedrich Nietzsche",
    "tags": [
      "Nietzsche",
      "Philosophy",
      "Classic"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Nietzsche",
      "Philosophy",
      "Classic"
    ],
    "tone": "deep",
    "pages": 352,
    "fame": 94,
    "desc": "Nietzsche's philosophical novel on values, creativity, and self-overcoming.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 387
  },
  {
    "id": "cur_phil_durant_story_ar",
    "title": "قصة الفلسفة",
    "author": "ويل ديورانت",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "قصة الفلسفة ويل ديورانت",
    "tags": [
      "تاريخ الفلسفة",
      "فكر",
      "ثقافة عامة"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "تاريخ الفلسفة",
      "فكر",
      "ثقافة عامة"
    ],
    "tone": "balanced",
    "pages": 640,
    "fame": 96,
    "desc": "أمتع مدخل شامل إلى حياة وأفكار فلاسفة العالم من سقراط حتى العصر الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 704
  },
  {
    "id": "cur_phil_durant_story_en",
    "title": "The Story of Philosophy",
    "author": "Will Durant",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "The Story of Philosophy Will Durant",
    "tags": [
      "Philosophy History",
      "Will Durant",
      "Ideas"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Philosophy History",
      "Will Durant",
      "Ideas"
    ],
    "tone": "balanced",
    "pages": 704,
    "fame": 95,
    "desc": "Accessible narrative portrait of the greatest Western thinkers and their ideas.",
    "toneLabel": "Balanced",
    "avgMinutes": 774
  },
  {
    "id": "cur_phil_descartes_method_ar",
    "title": "مقال في المنهج (Discourse on the Method)",
    "author": "رينيه ديكارت",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "مقال في المنهج (Discourse on the Method) رينيه ديكارت",
    "tags": [
      "منطق",
      "ديكارت",
      "منهج علمي"
    ],
    "subCat": "المنطق ونظرية المعرفة والاجتماع",
    "microTags": [
      "منطق",
      "ديكارت",
      "منهج علمي"
    ],
    "tone": "deep",
    "pages": 160,
    "fame": 93,
    "desc": "النص المؤسس للفلسفة الحديثة والشك المنهجي وقواعد التفكير الواضح.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 176
  },
  {
    "id": "cur_phil_rousseau_contract_ar",
    "title": "في العقد الاجتماعي (أو مبادئ الحقوق السياسية)",
    "author": "جان جاك روسو",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "في العقد الاجتماعي (أو مبادئ الحقوق السياسية) جان جاك روسو",
    "tags": [
      "فكر سياسي",
      "اجتماع",
      "روسو"
    ],
    "subCat": "المنطق ونظرية المعرفة والاجتماع",
    "microTags": [
      "فكر سياسي",
      "اجتماع",
      "روسو"
    ],
    "tone": "deep",
    "pages": 210,
    "fame": 92,
    "desc": "من أهم كتب الفلسفة السياسية الحديثة حول الإرادة العامة وحقوق المواطنة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 231
  },
  {
    "id": "cur_phil_kant_critique_ar",
    "title": "نقد العقل العملي ومدخل إلى الميتافيزيقا",
    "author": "إيمانويل كانط",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "نقد العقل العملي ومدخل إلى الميتافيزيقا إيمانويل كانط",
    "tags": [
      "كانط",
      "أخلاق",
      "فلسفة"
    ],
    "subCat": "المنطق ونظرية المعرفة والاجتماع",
    "microTags": [
      "كانط",
      "أخلاق",
      "فلسفة"
    ],
    "tone": "deep",
    "pages": 280,
    "fame": 91,
    "desc": "بحث في الأساس العقلي للواجب الأخلاقي والحرية الإرادية عند الإنسان.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 308
  },
  {
    "id": "cur_phil_zaki_naguib_positivism",
    "title": "نحو فلسفة علمية",
    "author": "د. زكي نجيب محمود",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "نحو فلسفة علمية د. زكي نجيب محمود",
    "tags": [
      "فكر عربي",
      "منطق",
      "زكي نجيب محمود"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "فكر عربي",
      "منطق",
      "زكي نجيب محمود"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 91,
    "desc": "مشروع فيلسوف الفكر العربي المعاصر لبناء لغة علمية واضحة ودقيقة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_phil_ibn_tufayl_hayy",
    "title": "حي بن يقظان (في أسرار الحكمة المشرقية)",
    "author": "ابن طفيل الأندلسي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "حي بن يقظان (في أسرار الحكمة المشرقية) ابن طفيل الأندلسي",
    "tags": [
      "فلسفة أندلسية",
      "أدب فلسفي",
      "تراث"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "فلسفة أندلسية",
      "أدب فلسفي",
      "تراث"
    ],
    "tone": "balanced",
    "pages": 180,
    "fame": 96,
    "desc": "الرواية الفلسفية العربية الخالدة عن الإنسان الذي يدرك الحقيقة بعقله وتأمله.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_phil_camus_sisyphus",
    "title": "The Myth of Sisyphus",
    "author": "Albert Camus",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "The Myth of Sisyphus Albert Camus",
    "tags": [
      "Existentialism",
      "Camus",
      "Philosophy"
    ],
    "subCat": "المنطق ونظرية المعرفة والاجتماع",
    "microTags": [
      "Existentialism",
      "Camus",
      "Philosophy"
    ],
    "tone": "deep",
    "pages": 212,
    "fame": 95,
    "desc": "Camus's classic philosophical essay on absurdity, meaning, and resilience.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 233
  },
  {
    "id": "cur_phil_epictetus_discourses",
    "title": "Discourses and Selected Writings",
    "author": "Epictetus",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "Discourses and Selected Writings Epictetus",
    "tags": [
      "Stoicism",
      "Epictetus",
      "Wisdom"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Stoicism",
      "Epictetus",
      "Wisdom"
    ],
    "tone": "balanced",
    "pages": 304,
    "fame": 94,
    "desc": "Practical Greek Stoic guide distinguishing what is within our control from what is not.",
    "toneLabel": "Balanced",
    "avgMinutes": 334
  },
  {
    "id": "cur_phil_aurelius_en",
    "title": "Meditations (Gregory Hays Translation)",
    "author": "Marcus Aurelius",
    "lang": "en",
    "cat": "philosophy_wisdom",
    "query": "Meditations (Gregory Hays Translation) Marcus Aurelius",
    "tags": [
      "Stoicism",
      "Marcus Aurelius",
      "Classic"
    ],
    "subCat": "الفلسفة الكلاسيكية والرواقية",
    "microTags": [
      "Stoicism",
      "Marcus Aurelius",
      "Classic"
    ],
    "tone": "balanced",
    "pages": 254,
    "fame": 98,
    "desc": "Private journals of the Roman Emperor on duty, calm, and rational self-mastery.",
    "toneLabel": "Balanced",
    "avgMinutes": 279
  },
  {
    "id": "cur_poet_mutanabbi_diwan",
    "title": "ديوان المتنبي (بشرح العكبري أو البرقوقي)",
    "author": "أبو الطيب المتنبي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان المتنبي (بشرح العكبري أو البرقوقي) أبو الطيب المتنبي",
    "tags": [
      "المتنبي",
      "شعر عربي",
      "تراث"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "المتنبي",
      "شعر عربي",
      "تراث"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 99,
    "desc": "قمة الشعر العربي في الحكمة والفخر والوصف مع شروح الألفاظ والمعاني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_poet_muallaqat_zawzani",
    "title": "شرح المعلقات السبع (أو العشر)",
    "author": "الحسين بن أحمد الزوزني",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "شرح المعلقات السبع (أو العشر) الحسين بن أحمد الزوزني",
    "tags": [
      "المعلقات",
      "شعر جاهلي",
      "تراث"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "المعلقات",
      "شعر جاهلي",
      "تراث"
    ],
    "tone": "deep",
    "pages": 360,
    "fame": 97,
    "desc": "عيون الشعر الجاهلي بشرح الزوزني الدقيق للغة والصورة الشعرية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 396
  },
  {
    "id": "cur_poet_antara_diwan",
    "title": "ديوان عنترة بن شداد",
    "author": "عنترة بن شداد",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان عنترة بن شداد عنترة بن شداد",
    "tags": [
      "شعر جاهلي",
      "فروسية",
      "غزل عفيف"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "شعر جاهلي",
      "فروسية",
      "غزل عفيف"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 93,
    "desc": "قصائد الفروسية والأنفة والحب الخالدة من أرقى ديوان الشعر العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_poet_imru_qais",
    "title": "ديوان امرئ القيس",
    "author": "امرؤ القيس الكندي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان امرئ القيس امرؤ القيس الكندي",
    "tags": [
      "شعر عربي",
      "جاهلي",
      "بلاغة"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "شعر عربي",
      "جاهلي",
      "بلاغة"
    ],
    "tone": "deep",
    "pages": 260,
    "fame": 94,
    "desc": "ديوان الملك الضليل رائد التصوير الشعري العربي الأول.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 286
  },
  {
    "id": "cur_poet_darwish_complete",
    "title": "الأعمال الشعرية الكاملة — محمود درويش",
    "author": "محمود درويش",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأعمال الشعرية الكاملة — محمود درويش محمود درويش",
    "tags": [
      "محمود درويش",
      "شعر حديث",
      "أدب"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "محمود درويش",
      "شعر حديث",
      "أدب"
    ],
    "tone": "balanced",
    "pages": 740,
    "fame": 97,
    "desc": "أبرز دواوين الشاعر العربي الكبير في الهوية والوطن والحنين والإنسان.",
    "toneLabel": "Balanced",
    "avgMinutes": 814
  },
  {
    "id": "cur_poet_darwish_jidariya",
    "title": "جدارية محمود درويش",
    "author": "محمود درويش",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "جدارية محمود درويش محمود درويش",
    "tags": [
      "جدارية",
      "شعر معاصر",
      "روائع"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "جدارية",
      "شعر معاصر",
      "روائع"
    ],
    "tone": "deep",
    "pages": 120,
    "fame": 94,
    "desc": "القصيدة الملحمية الطويلة التي كتبها درويش على تخوم الحياة والذاكرة واللغة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 132
  },
  {
    "id": "cur_poet_qabbani_diwan",
    "title": "الأعمال الشعرية الكاملة — نزار قباني",
    "author": "نزار قباني",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأعمال الشعرية الكاملة — نزار قباني نزار قباني",
    "tags": [
      "نزار قباني",
      "شعر",
      "أدب عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "نزار قباني",
      "شعر",
      "أدب عربي"
    ],
    "tone": "light",
    "pages": 680,
    "fame": 95,
    "desc": "نصوص شعرية سلسة ومؤثرة جددت لغة القصيدة العربية المعاصرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 748
  },
  {
    "id": "cur_poet_shawqi_diwan",
    "title": "الشوقيات — ديوان أحمد شوقي",
    "author": "أحمد شوقي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الشوقيات — ديوان أحمد شوقي أحمد شوقي",
    "tags": [
      "أمير الشعراء",
      "تاريخ",
      "قصائد"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "أمير الشعراء",
      "تاريخ",
      "قصائد"
    ],
    "tone": "balanced",
    "pages": 760,
    "fame": 96,
    "desc": "ديوان أمير الشعراء الذي يجمع روائع الوطنيات والتاريخ والأناشيد.",
    "toneLabel": "Balanced",
    "avgMinutes": 836
  },
  {
    "id": "cur_poet_shabi_diwan",
    "title": "أغاني الحياة — ديوان أبي القاسم الشابي",
    "author": "أبو القاسم الشابي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "أغاني الحياة — ديوان أبي القاسم الشابي أبو القاسم الشابي",
    "tags": [
      "الشابي",
      "رومانسية",
      "شعر"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "الشابي",
      "رومانسية",
      "شعر"
    ],
    "tone": "light",
    "pages": 280,
    "fame": 95,
    "desc": "ديوان إرادة الحياة والأمل والحرية لأحد أصفى شعراء العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_poet_abi_madi_khamail",
    "title": "الجداول والخمائل — ديوان إيليا أبو ماضي",
    "author": "إيليا أبو ماضي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الجداول والخمائل — ديوان إيليا أبو ماضي إيليا أبو ماضي",
    "tags": [
      "شعر مهجري",
      "فلسفة الحياة",
      "جمال"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "شعر مهجري",
      "فلسفة الحياة",
      "جمال"
    ],
    "tone": "light",
    "pages": 260,
    "fame": 93,
    "desc": "تأملات شعرية متفائلة في الجمال والطبيعة والتسامح والأمل.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_poet_kalila_wa_dimna",
    "title": "كليلة ودمنة",
    "author": "عبد الله بن المقفع",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "كليلة ودمنة عبد الله بن المقفع",
    "tags": [
      "نثر عربي",
      "حكمة",
      "ابن المقفع"
    ],
    "subCat": "البلاغة والنقد والبيان العربي",
    "microTags": [
      "نثر عربي",
      "حكمة",
      "ابن المقفع"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 98,
    "desc": "أشهر كتاب في الحكايات الرمزية والأمثال السياسية والأخلاقية بالنثر العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_poet_adab_saghir_kabir",
    "title": "الأدب الصغير والأدب الكبير",
    "author": "عبد الله بن المقفع",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأدب الصغير والأدب الكبير عبد الله بن المقفع",
    "tags": [
      "حكمة",
      "أدب",
      "نثر"
    ],
    "subCat": "البلاغة والنقد والبيان العربي",
    "microTags": [
      "حكمة",
      "أدب",
      "نثر"
    ],
    "tone": "light",
    "pages": 150,
    "fame": 94,
    "desc": "خلاصة الآداب السلطانية والاجتماعية وأخلاق الصداقة والحوار في النثر العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 165
  },
  {
    "id": "cur_poet_aghani_isfahani",
    "title": "الأغاني (مختارات أبي الفرج الأصفهاني)",
    "author": "أبو الفرج الأصفهاني",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأغاني (مختارات أبي الفرج الأصفهاني) أبو الفرج الأصفهاني",
    "tags": [
      "تراث أدبي",
      "شعر وموسيقى",
      "موسوعة"
    ],
    "subCat": "البلاغة والنقد والبيان العربي",
    "microTags": [
      "تراث أدبي",
      "شعر وموسيقى",
      "موسوعة"
    ],
    "tone": "deep",
    "pages": 650,
    "fame": 93,
    "desc": "الموسوعة الكبرى لأخبار الشعراء والمغنين وطرائف الأدب العربي القديم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 715
  },
  {
    "id": "cur_poet_amali_qali",
    "title": "الأمالي في الأدب واللغة",
    "author": "أبو علي القالي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأمالي في الأدب واللغة أبو علي القالي",
    "tags": [
      "نقد",
      "شعر",
      "لغة"
    ],
    "subCat": "البلاغة والنقد والبيان العربي",
    "microTags": [
      "نقد",
      "شعر",
      "لغة"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 91,
    "desc": "أحد الأركان الأربعة لعلم الأدب العربي بما يضمه من شعر ونوادر وحكم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_poet_khayyam_rubaiyat",
    "title": "رباعيات عمر الخيام (ترجمة أحمد رامي)",
    "author": "عمر الخيام — أحمد رامي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "رباعيات عمر الخيام (ترجمة أحمد رامي) عمر الخيام — أحمد رامي",
    "tags": [
      "رباعيات",
      "تأمل",
      "ترجمة شعرية"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "رباعيات",
      "تأمل",
      "ترجمة شعرية"
    ],
    "tone": "light",
    "pages": 140,
    "fame": 95,
    "desc": "الرباعيات الفلسفية والوجدانية الخالدة في أبدع صياغة شعرية عربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 154
  },
  {
    "id": "cur_poet_gibran_prophet_ar",
    "title": "النبي — The Prophet",
    "author": "جبران خليل جبران",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "النبي — The Prophet جبران خليل جبران",
    "tags": [
      "جبران",
      "حكمة",
      "أدب"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "جبران",
      "حكمة",
      "أدب"
    ],
    "tone": "light",
    "pages": 136,
    "fame": 97,
    "desc": "المقطوعات النثرية الشعرية الأشهر عالمياً في الحب والعمل والحرية والروح.",
    "toneLabel": "Balanced",
    "avgMinutes": 149
  },
  {
    "id": "cur_poet_gibran_prophet_en",
    "title": "The Prophet",
    "author": "Kahlil Gibran",
    "lang": "en",
    "cat": "poetry_arts",
    "query": "The Prophet Kahlil Gibran",
    "tags": [
      "Poetry",
      "Wisdom",
      "Classic"
    ],
    "subCat": "الشعر والفن العالمي",
    "microTags": [
      "Poetry",
      "Wisdom",
      "Classic"
    ],
    "tone": "light",
    "pages": 128,
    "fame": 97,
    "desc": "Kahlil Gibran's poetic essays on love, sorrow, work, and the human spirit.",
    "toneLabel": "Balanced",
    "avgMinutes": 140
  },
  {
    "id": "cur_poet_whitman_leaves",
    "title": "Leaves of Grass",
    "author": "Walt Whitman",
    "lang": "en",
    "cat": "poetry_arts",
    "query": "Leaves of Grass Walt Whitman",
    "tags": [
      "American Poetry",
      "Classic",
      "Verse"
    ],
    "subCat": "الشعر والفن العالمي",
    "microTags": [
      "American Poetry",
      "Classic",
      "Verse"
    ],
    "tone": "deep",
    "pages": 462,
    "fame": 94,
    "desc": "Walt Whitman's celebrated collection of free-verse poetry on nature and life.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 508
  },
  {
    "id": "cur_poet_kleon_steal_artist",
    "title": "Steal Like an Artist: 10 Things Nobody Told You About Being Creative",
    "author": "Austin Kleon",
    "lang": "en",
    "cat": "poetry_arts",
    "query": "Steal Like an Artist: 10 Things Nobody Told You About Being Creative Austin Kleon",
    "tags": [
      "Creativity",
      "Art",
      "Design"
    ],
    "subCat": "الشعر والفن العالمي",
    "microTags": [
      "Creativity",
      "Art",
      "Design"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 93,
    "desc": "A sharp, visual manifesto on creative influence, craft, and daily artistic habits.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_poet_berger_ways_seeing",
    "title": "Ways of Seeing",
    "author": "John Berger",
    "lang": "en",
    "cat": "poetry_arts",
    "query": "Ways of Seeing John Berger",
    "tags": [
      "Art Criticism",
      "Visual Culture",
      "Design"
    ],
    "subCat": "الشعر والفن العالمي",
    "microTags": [
      "Art Criticism",
      "Visual Culture",
      "Design"
    ],
    "tone": "balanced",
    "pages": 176,
    "fame": 93,
    "desc": "John Berger's influential classic on how images, art, and perspective shape meaning.",
    "toneLabel": "Balanced",
    "avgMinutes": 193
  },
  {
    "id": "cur_isl_tajrid_sarih",
    "title": "مختصر صحيح البخاري (التجريد الصريح لأحاديث الجامع الصحيح)",
    "author": "الإمام الزبيدي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "مختصر صحيح البخاري التجريد الصريح الزبيدي",
    "tags": [
      "صحيح البخاري",
      "حديث شريف",
      "تراث"
    ],
    "subCat": "التفسير وعلوم القرآن والحديث",
    "microTags": [
      "صحيح البخاري",
      "حديث شريف",
      "تراث"
    ],
    "tone": "balanced",
    "pages": 560,
    "fame": 97,
    "desc": "تجريد ميسر لأحاديث الجامع الصحيح دون الأسانيد وتكرار المتون لتيسير القراءة والمراجعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 616
  },
  {
    "id": "cur_isl_munqidh_min_dalal",
    "title": "المنقذ من الضلال والموصل إلى ذي العزة والجلال",
    "author": "أبو حامد الغزالي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "المنقذ من الضلال أبو حامد الغزالي",
    "tags": [
      "الغزالي",
      "سيرة فكرية",
      "تراث إسلامي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "الغزالي",
      "سيرة فكرية",
      "تراث إسلامي"
    ],
    "tone": "deep",
    "pages": 160,
    "fame": 95,
    "desc": "السيرة الفكرية والروحية الخالدة للإمام الغزالي في بحثه عن اليقين والمعرفة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 176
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
  },
  {
    "handle": "Comics_AR",
    "name": "كوميكس بالعربي — مجلات وقصص مصورة",
    "kind": "channel",
    "cat": "comics_manga",
    "webSearch": true,
    "badge": "كوميكس عربي",
    "desc": "إصدارات كوميكس مترجمة وعربية بصيغ PDF وCBZ"
  },
  {
    "handle": "arab_comics",
    "name": "عرب كوميكس — القصص المصورة",
    "kind": "channel",
    "cat": "comics_manga",
    "webSearch": true,
    "badge": "أرشيف مصور",
    "desc": "سلاسل مارفل ودي سي ومجلات الكوميكس الكلاسيكية"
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
  "Menschen Deutsch",
  "باتمان كوميكس",
  "ميكي و تان تان",
  "Spider-Man"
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
  ],
  "comics_manga": [
    "كوميكس عربي - مارفل ودي سي",
    "مجلات كلاسيكية - ميكي وتان تان",
    "مانجا يابانية مترجمة",
    "روايات مصورة عالمية - Graphic Novels"
  ],
  "islamic_heritage": [
    "السيرة النبوية والتاريخ الإسلامي",
    "التفسير وعلوم القرآن والحديث",
    "التزكية والأخلاق والفكر الإسلامي",
    "كتب إسلامية بالإنجليزية"
  ],
  "scifi_fantasy": [
    "ملاحم الخيال العلمي - Sci-Fi",
    "الفانتازيا والعوالم الملحمية",
    "ديستوبيا ومستقبل الإنسان"
  ],
  "science_cosmos": [
    "الفيزياء والكون والفضاء",
    "علوم الحياة والتطور وتبسيط العلوم",
    "تاريخ العلم وسير العلماء"
  ],
  "philosophy_wisdom": [
    "الفلسفة الإسلامية والفكر العربي",
    "الفلسفة الكلاسيكية والرواقية",
    "المنطق ونظرية المعرفة والاجتماع"
  ],
  "poetry_arts": [
    "دواوين الشعر العربي الكلاسيكي والحديث",
    "البلاغة والنقد والبيان العربي",
    "الشعر والفن العالمي"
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
  ],
  "comics_manga": [
    {
      "targetCat": "scifi_fantasy",
      "targetTags": [
        "خيال علمي",
        "فانتازيا"
      ],
      "reason": "ملاحم الخيال العلمي والفانتازيا المصورة والروائية"
    },
    {
      "targetCat": "mystery_classics",
      "targetTags": [
        "تشويق",
        "غموض"
      ],
      "reason": "قصص التحقيق والغموض الدرامي"
    }
  ],
  "islamic_heritage": [
    {
      "targetCat": "history_thought",
      "targetTags": [
        "تاريخ",
        "سير"
      ],
      "reason": "تاريخ الحضارات والتراجم والسير الفكرية"
    },
    {
      "targetCat": "philosophy_wisdom",
      "targetTags": [
        "حكمة",
        "أخلاق"
      ],
      "reason": "الفلسفة الإسلامية والمنطق والأخلاق"
    }
  ],
  "scifi_fantasy": [
    {
      "targetCat": "science_cosmos",
      "targetTags": [
        "فيزياء",
        "فضاء"
      ],
      "reason": "علوم الفضاء والفيزياء وراء الخيال العلمي"
    },
    {
      "targetCat": "mystery_classics",
      "targetTags": [
        "تشويق",
        "ديستوبيا"
      ],
      "reason": "أدب الديستوبيا والتشويق الفلسفي"
    }
  ],
  "science_cosmos": [
    {
      "targetCat": "scifi_fantasy",
      "targetTags": [
        "فضاء",
        "مستقبل"
      ],
      "reason": "عوالم الخيال العلمي المبني على الفيزياء"
    },
    {
      "targetCat": "medicine_neuro",
      "targetTags": [
        "علم الأعصاب",
        "أحياء"
      ],
      "reason": "علوم الدماغ والأحياء والطب"
    }
  ],
  "philosophy_wisdom": [
    {
      "targetCat": "psychology_habits",
      "targetTags": [
        "وعي",
        "تطوير الذات"
      ],
      "reason": "تطبيقات الحكمة والرواقية في السلوك اليومي"
    },
    {
      "targetCat": "islamic_heritage",
      "targetTags": [
        "فكر إسلامي",
        "أخلاق"
      ],
      "reason": "الفكر الإسلامي ومناهج التزكية والاجتماع"
    }
  ],
  "poetry_arts": [
    {
      "targetCat": "arabic_novels",
      "targetTags": [
        "أدب عربي",
        "سرد"
      ],
      "reason": "روائع الرواية والنثر العربي الحديث"
    },
    {
      "targetCat": "languages_skills",
      "targetTags": [
        "بلاغة",
        "نحو"
      ],
      "reason": "علوم البلاغة وفقه اللغة العربية"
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1419527659i/24074995.jpg",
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
      cover: "https://d3t3ozftmdmh3i.cloudfront.net/production/podcast_uploaded/11461633/11461633-1609002942631-e3e0a029c9457.jpg",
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
      cover: "https://media-r2.podeo.co/podcasts/3318d80544eec02be5d2e1bdf65e8d7d72d7d9b20867138dedf04266afd50999/1703fdf86d89e8023f9140ac0de140eae955dc062a7844dffc9eba3f993e19d4/ZxHMr_watermark.jpg",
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
      cover: "https://d3t3ozftmdmh3i.cloudfront.net/production/podcast_uploaded_nologo/14213356/14213356-1617468951018-2c5186343851b.jpg",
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
      cover: "https://is1-ssl.mzstatic.com/image/thumb/Publication126/v4/46/25/40/462540e8-e298-4abf-302d-637dbc87229e/cover.jpg/600x600bb.jpg",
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1780613486i/253127320.jpg",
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1750554861i/233411514.jpg",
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1284912947i/9346892.jpg",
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
      cover: "https://d3t3ozftmdmh3i.cloudfront.net/production/podcast_uploaded_nologo/15942617/15942617-1623623521414-21285479e7b9d.jpg",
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
      cover: "https://media.redcircle.com/images/2022/10/24/9/9f0f8977-fdb0-4617-ace5-d9724ee7ceaa_02-bdfa-3cb9e20fc642_photo_2022-10-18_13-55-32.jpg",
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
      cover: "https://assets.podomatic.net/ts/e9/f7/97/mmm-91523080/1400x1400_14791864.jpg",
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1464504082i/7107390.jpg",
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
      cover: "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1422282218i/24698686.jpg",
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
