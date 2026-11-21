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
  },
  {
    "id": "cur_myst_0_984074",
    "title": "مغامرات أرسين لوبين اللص الظريف",
    "author": "موريس لوبلان",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "مغامرات أرسين لوبين اللص الظريف موريس لوبلان",
    "tags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 94,
    "desc": "رواية بوليسية كلاسيكية عن أذكى لص ومغامر في باريس.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_myst_1_878484",
    "title": "إبرة الأجوف — أرسين لوبين",
    "author": "موريس لوبلان",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "إبرة الأجوف — أرسين لوبين موريس لوبلان",
    "tags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "أحد أشهر ألغاز أرسين لوبين أمام المحقق الشاب إيزيدور بوتريليه.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_myst_2_554905",
    "title": "الكونتيسة كاليوسترو",
    "author": "موريس لوبلان",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الكونتيسة كاليوسترو موريس لوبلان",
    "tags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "موريس لوبلان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 90,
    "desc": "مواجهة مبكرة غامضة بين أرسين لوبين والكونتيسة الغامضة.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_myst_3_167514",
    "title": "الأب جوريو",
    "author": "أونوريه دي بلزاك",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الأب جوريو أونوريه دي بلزاك",
    "tags": [
      "mystery classics",
      "أونوريه دي بلزاك",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "أونوريه دي بلزاك",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 92,
    "desc": "دراما إنسانية باريسية خالدة في التضحية والطموح والجشع.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_myst_4_280171",
    "title": "مدام بوفاري",
    "author": "جوستاف فلوبير",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "مدام بوفاري جوستاف فلوبير",
    "tags": [
      "mystery classics",
      "جوستاف فلوبير",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "جوستاف فلوبير",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 93,
    "desc": "من أعظم الروايات الواقعية العالمية في النفس الإنسانية وأوهامها.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_myst_5_749083",
    "title": "الأخضر والأحمر (الأحمر والأسود)",
    "author": "ستاندال",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الأخضر والأحمر (الأحمر والأسود) ستاندال",
    "tags": [
      "mystery classics",
      "ستاندال",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "ستاندال",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 91,
    "desc": "رواية نفسية وسياسية فرنسية عن طموح جوليان سوريل.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_myst_6_556629",
    "title": "آنا كارينينا",
    "author": "ليو تولستوي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "آنا كارينينا ليو تولستوي",
    "tags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 820,
    "fame": 97,
    "desc": "رائعة الأدب الروسي الخالدة في الحب والمجتمع والمصير.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 902
  },
  {
    "id": "cur_myst_7_687429",
    "title": "الحرب والسلام",
    "author": "ليو تولستوي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الحرب والسلام ليو تولستوي",
    "tags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 1200,
    "fame": 98,
    "desc": "أضخم ملحمة أدبية عالمية في التاريخ والمجتمع الإنساني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1320
  },
  {
    "id": "cur_myst_8_561557",
    "title": "موت إيفان إيليتش",
    "author": "ليو تولستوي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "موت إيفان إيليتش ليو تولستوي",
    "tags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "tone": "light",
    "pages": 130,
    "fame": 93,
    "desc": "رواية قصيرة عميقة في معنى الحياة والحقيقة عند لحظة النهاية.",
    "toneLabel": "Balanced",
    "avgMinutes": 143
  },
  {
    "id": "cur_myst_9_866422",
    "title": "الأب سيرجي",
    "author": "ليو تولستوي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الأب سيرجي ليو تولستوي",
    "tags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "ليو تولستوي",
      "عربي"
    ],
    "tone": "light",
    "pages": 120,
    "fame": 89,
    "desc": "حكاية روحية ونفسية عن البحث عن التواضع والسلام الداخلي.",
    "toneLabel": "Balanced",
    "avgMinutes": 132
  },
  {
    "id": "cur_myst_10_507344",
    "title": "ذكريات من بيت الموتى",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "ذكريات من بيت الموتى فيودور دوستويفسكي",
    "tags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 93,
    "desc": "تجربة دوستويفسكي السيبيرية وتأملاته في الحرية والكرامة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_myst_11_111902",
    "title": "الشياطين (الممسوسون)",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الشياطين (الممسوسون) فيودور دوستويفسكي",
    "tags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 680,
    "fame": 94,
    "desc": "رواية فكرية وتحقيق درامي عميق في الاضطراب الأيديولوجي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 748
  },
  {
    "id": "cur_myst_12_607454",
    "title": "الرسائل من تحت الأرض",
    "author": "فيودور دوستويفسكي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الرسائل من تحت الأرض فيودور دوستويفسكي",
    "tags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "فيودور دوستويفسكي",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 95,
    "desc": "العمل الوجودي والنفسي الأشهر الذي مهد لأدب القرن العشرين.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_myst_13_286506",
    "title": "المعطف والأنف — قصص قصيرة",
    "author": "نيقولاي غوغول",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "المعطف والأنف — قصص قصيرة نيقولاي غوغول",
    "tags": [
      "mystery classics",
      "نيقولاي غوغول",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "نيقولاي غوغول",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 91,
    "desc": "تحف الأدب الساخر والغموض النفسي الروسي.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_myst_14_215264",
    "title": "الأم — مكسيم غوركي",
    "author": "مكسيم غوركي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الأم — مكسيم غوركي مكسيم غوركي",
    "tags": [
      "mystery classics",
      "مكسيم غوركي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "مكسيم غوركي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 92,
    "desc": "كلاسيكية إنسانية مؤثرة عن الكفاح والوعي والأمل.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_myst_15_825321",
    "title": "قصة مدينتين",
    "author": "تشارلز ديكنز",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "قصة مدينتين تشارلز ديكنز",
    "tags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 96,
    "desc": "ملحمة إنسانية خالدة بين لندن وباريس إبان الثورة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_myst_16_827750",
    "title": "آمال عظيمة",
    "author": "تشارلز ديكنز",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "آمال عظيمة تشارلز ديكنز",
    "tags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "tone": "deep",
    "pages": 460,
    "fame": 95,
    "desc": "رحلة بيب من الفقر والغموض إلى النضج والحقيقة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 506
  },
  {
    "id": "cur_myst_17_540316",
    "title": "أوليفر تويست",
    "author": "تشارلز ديكنز",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "أوليفر تويست تشارلز ديكنز",
    "tags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 95,
    "desc": "تحفة الأدب الإنجليزي عن الطفولة والعدالة في شوارع لندن.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_myst_18_303499",
    "title": "ديفيد كوبرفيلد",
    "author": "تشارلز ديكنز",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "ديفيد كوبرفيلد تشارلز ديكنز",
    "tags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "تشارلز ديكنز",
      "عربي"
    ],
    "tone": "deep",
    "pages": 720,
    "fame": 94,
    "desc": "سيرة أدبية مفعمة بالإنسانية والشخصيات التي لا تُنسى.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 792
  },
  {
    "id": "cur_myst_19_947474",
    "title": "مرتفعات ويذرينغ",
    "author": "إيميلي برونتي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "مرتفعات ويذرينغ إيميلي برونتي",
    "tags": [
      "mystery classics",
      "إيميلي برونتي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "إيميلي برونتي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 95,
    "desc": "قصة غامضة وعاطفية آسرة في أجواء الريف الإنجليزي الموحش.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_myst_20_996280",
    "title": "جين أير",
    "author": "شارلوت برونتي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "جين أير شارلوت برونتي",
    "tags": [
      "mystery classics",
      "شارلوت برونتي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "شارلوت برونتي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 96,
    "desc": "رواية الاستقلال والكرامة والأسرار الخفية في قصر ثورنفيلد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_myst_21_680558",
    "title": "كبرياء وتحامل",
    "author": "جين أوستن",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "كبرياء وتحامل جين أوستن",
    "tags": [
      "mystery classics",
      "جين أوستن",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "جين أوستن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 97,
    "desc": "أشهر كلاسيكيات الأدب الإنجليزي في الذكاء الاجتماعي والأخلاق.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_myst_22_402183",
    "title": "العقل والعاطفة",
    "author": "جين أوستن",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "العقل والعاطفة جين أوستن",
    "tags": [
      "mystery classics",
      "جين أوستن",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "جين أوستن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 92,
    "desc": "دراسة أدبية بديعة للتوازن بين المشاعر والحكمة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_myst_23_243212",
    "title": "موبي ديك",
    "author": "هرمان ملفيل",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "موبي ديك هرمان ملفيل",
    "tags": [
      "mystery classics",
      "هرمان ملفيل",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "هرمان ملفيل",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 94,
    "desc": "المطاردة البحرية الأسطورية والهوس الإنساني بالمجهول.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_myst_24_480470",
    "title": "الشيخ والبحر",
    "author": "إرنست همنغواي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الشيخ والبحر إرنست همنغواي",
    "tags": [
      "mystery classics",
      "إرنست همنغواي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "إرنست همنغواي",
      "عربي"
    ],
    "tone": "light",
    "pages": 130,
    "fame": 97,
    "desc": "حكاية الصياد سانتياغو في الصراع مع البحر والإصرار.",
    "toneLabel": "Balanced",
    "avgMinutes": 143
  },
  {
    "id": "cur_myst_25_774595",
    "title": "لمن تقرع الأجراس",
    "author": "إرنست همنغواي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "لمن تقرع الأجراس إرنست همنغواي",
    "tags": [
      "mystery classics",
      "إرنست همنغواي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "إرنست همنغواي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 490,
    "fame": 93,
    "desc": "رواية عميقة في الشجاعة والتضامن الإنساني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 539
  },
  {
    "id": "cur_myst_26_539846",
    "title": "العجوزان والخدعة — سر القصر الغامض",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "العجوزان والخدعة — سر القصر الغامض أجاثا كريستي",
    "tags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 91,
    "desc": "ألغاز بوليسية محكمة لبوارو والآنسة ماربل.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_myst_27_124653",
    "title": "الستارة — القضية الأخيرة لبوارو",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "الستارة — القضية الأخيرة لبوارو أجاثا كريستي",
    "tags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 94,
    "desc": "الختام الدرامي العبقري لقضايا هيركيول بوارو.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_myst_28_150425",
    "title": "جثة في المكتبة",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "جثة في المكتبة أجاثا كريستي",
    "tags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 92,
    "desc": "من أشهر تحقيقات الآنسة ماربل الكلاسيكية.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_myst_29_193548",
    "title": "جريمة في القطار الأزرق",
    "author": "أجاثا كريستي",
    "lang": "ar",
    "cat": "mystery_classics",
    "query": "جريمة في القطار الأزرق أجاثا كريستي",
    "tags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "subCat": "الكلاسيكيات العالمية - أدب ونفس",
    "microTags": [
      "mystery classics",
      "أجاثا كريستي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 91,
    "desc": "تحقيق مثير في جريمة غامضة على متن القطار الفاخر.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_psyc_0_880344",
    "title": "سيكولوجية الجماهير",
    "author": "غوستاف لوبون",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "سيكولوجية الجماهير غوستاف لوبون",
    "tags": [
      "psychology habits",
      "غوستاف لوبون",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "غوستاف لوبون",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 95,
    "desc": "دراسة تأسيسية في سلوك الجموع وتأثر العقل الجمعي.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_psyc_1_170955",
    "title": "عقل جديد كلياً",
    "author": "دانيال بينك",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "عقل جديد كلياً دانيال بينك",
    "tags": [
      "psychology habits",
      "دانيال بينك",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "دانيال بينك",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 90,
    "desc": "كيف تقود مهارات التصميم والتعاطف والمعنى مستقبل العمل.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_psyc_2_871385",
    "title": "التدفق (Flow) — سيكولوجية السعادة",
    "author": "ميهالي شيكسنتميهالي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "التدفق (Flow) — سيكولوجية السعادة ميهالي شيكسنتميهالي",
    "tags": [
      "psychology habits",
      "ميهالي شيكسنتميهالي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "ميهالي شيكسنتميهالي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "أسرار الوصول إلى حالة التركيز التام والإبداع والسعادة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_psyc_3_820032",
    "title": "الذكاء العاطفي",
    "author": "دانيال جولمان",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "الذكاء العاطفي دانيال جولمان",
    "tags": [
      "psychology habits",
      "دانيال جولمان",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "دانيال جولمان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 96,
    "desc": "لماذا قد يفوق الذكاء العاطفي معامل الذكاء التقليدي في النجاح؟",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_psyc_4_512035",
    "title": "فن التفكير الواضح",
    "author": "رولف دوبيلي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "فن التفكير الواضح رولف دوبيلي",
    "tags": [
      "psychology habits",
      "رولف دوبيلي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "رولف دوبيلي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 95,
    "desc": "52 خطأً شائعاً في التفكير والقرارات وكيفية تجنبها يومياً.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_psyc_5_386677",
    "title": "فن الحياة الجيدة",
    "author": "رولف دوبيلي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "فن الحياة الجيدة رولف دوبيلي",
    "tags": [
      "psychology habits",
      "رولف دوبيلي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "رولف دوبيلي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 92,
    "desc": "52 قاعدة عملية للهدوء والرضا وتجنب التشتت.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_psyc_6_821978",
    "title": "محاط بالحمقى — فهم الأنماط الأربعة للشخصية",
    "author": "توماس إريكسون",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "محاط بالحمقى — فهم الأنماط الأربعة للشخصية توماس إريكسون",
    "tags": [
      "psychology habits",
      "توماس إريكسون",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "توماس إريكسون",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 95,
    "desc": "دليل مبسط لفهم أنماط التواصل البشري والتعامل مع كل شخصية.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_psyc_7_477530",
    "title": "الأبوان والمراهقون — تربية بلا صدام",
    "author": "كريم الشاذلي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "الأبوان والمراهقون — تربية بلا صدام كريم الشاذلي",
    "tags": [
      "psychology habits",
      "كريم الشاذلي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "كريم الشاذلي",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 89,
    "desc": "أفكار تربوية ونفسية عربية لبناء حوار دافئ داخل الأسرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_psyc_8_903098",
    "title": "أسرار عقل المليونير (بالعربية)",
    "author": "تي هارف إيكر",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "أسرار عقل المليونير (بالعربية) تي هارف إيكر",
    "tags": [
      "psychology habits",
      "تي هارف إيكر",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "تي هارف إيكر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 90,
    "desc": "تغيير المخطط الذهني والمالي تجاه النجاح والإنجاز.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_psyc_9_282982",
    "title": "شيفرة الموهبة",
    "author": "دانيال كويل",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "شيفرة الموهبة دانيال كويل",
    "tags": [
      "psychology habits",
      "دانيال كويل",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "دانيال كويل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 91,
    "desc": "كيف تنمو المهارة عبر التدريب العميق وبناء المسارات العصبية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_psyc_10_876931",
    "title": "الدماغ الخارق — توسيع القدرات العقلية",
    "author": "رودولف تانزي — ديباك شوبرا",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "الدماغ الخارق — توسيع القدرات العقلية رودولف تانزي — ديباك شوبرا",
    "tags": [
      "psychology habits",
      "رودولف تانزي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "رودولف تانزي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 90,
    "desc": "دليل عملي لتعزيز المرونة العصبية والذاكرة وصفاء الذهن.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_psyc_11_441163",
    "title": "لماذا يكذب الناس وكيف تكشف الخداع",
    "author": "آلان وباربرا بيز",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "لماذا يكذب الناس وكيف تكشف الخداع آلان وباربرا بيز",
    "tags": [
      "psychology habits",
      "آلان وباربرا بيز",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "آلان وباربرا بيز",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 91,
    "desc": "علم لغة الجسد وتفسير الإيماءات ونبرة الصوت في التواصل.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_psyc_12_841000",
    "title": "المرجع الأكيد في لغة الجسد",
    "author": "آلان وباربرا بيز",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "المرجع الأكيد في لغة الجسد آلان وباربرا بيز",
    "tags": [
      "psychology habits",
      "آلان وباربرا بيز",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "آلان وباربرا بيز",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "الموسوعة العملية الأشهر لقراءة لغة الجسد بدقة واحترافية.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_psyc_13_706413",
    "title": "نقطة التحول (The Tipping Point)",
    "author": "مالكوم جلادويل",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "نقطة التحول (The Tipping Point) مالكوم جلادويل",
    "tags": [
      "psychology habits",
      "مالكوم جلادويل",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "مالكوم جلادويل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 300,
    "fame": 93,
    "desc": "كيف تصنع الأشياء الصغيرة تغييراً اجتماعياً ونفسياً كبيراً.",
    "toneLabel": "Balanced",
    "avgMinutes": 330
  },
  {
    "id": "cur_psyc_14_179514",
    "title": "المتميزون (Outliers) — قصة النجاح",
    "author": "مالكوم جلادويل",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "المتميزون (Outliers) — قصة النجاح مالكوم جلادويل",
    "tags": [
      "psychology habits",
      "مالكوم جلادويل",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "مالكوم جلادويل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 96,
    "desc": "تحليل عميق لسر المهارة والفرص وعشر آلاف ساعة من الإتقان.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_psyc_15_444191",
    "title": "دع القلق وابدأ الحياة",
    "author": "ديل كارنيجي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "دع القلق وابدأ الحياة ديل كارنيجي",
    "tags": [
      "psychology habits",
      "ديل كارنيجي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "ديل كارنيجي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 98,
    "desc": "الكتاب الكلاسيكي الأشهر عالمياً في التغلب على القلق وبناء السكينة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_psyc_16_997594",
    "title": "كيف تتوقف عن إرضاء الآخرين",
    "author": "باتريك كينغ",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "كيف تتوقف عن إرضاء الآخرين باتريك كينغ",
    "tags": [
      "psychology habits",
      "باتريك كينغ",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "باتريك كينغ",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 90,
    "desc": "دليل عملي لرسم الحدود الصحية وبناء الثقة بالنفس.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_psyc_17_650560",
    "title": "عادات صغيرة (Tiny Habits)",
    "author": "بي جيه فوج",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "عادات صغيرة (Tiny Habits) بي جيه فوج",
    "tags": [
      "psychology habits",
      "بي جيه فوج",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "بي جيه فوج",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 93,
    "desc": "منهج جامعة ستانفورد في غرس العادات الإيجابية بلا مقاومة.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_psyc_18_178309",
    "title": "مرونة الدماغ والعقل الواعي",
    "author": "د. طارق سويدان",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "مرونة الدماغ والعقل الواعي د. طارق سويدان",
    "tags": [
      "psychology habits",
      "د. طارق سويدان",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "د. طارق سويدان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "أدوات عملية لتنظيم التفكير وتحديد الأهداف الشخصية.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_psyc_19_243278",
    "title": "أنت قوة مذهلة",
    "author": "جين سينسيرو",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "أنت قوة مذهلة جين سينسيرو",
    "tags": [
      "psychology habits",
      "جين سينسيرو",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "جين سينسيرو",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 90,
    "desc": "خطوات عملية لتجاوز الشك الذاتي وإطلاق الطاقة الإيجابية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_psyc_20_227134",
    "title": "الهدوء (Stillness Is the Key)",
    "author": "رايان هوليداي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "الهدوء (Stillness Is the Key) رايان هوليداي",
    "tags": [
      "psychology habits",
      "رايان هوليداي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "رايان هوليداي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 92,
    "desc": "كيف نصنع السكون الداخلي وسط ضوضاء العصر وضغوطه.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_psyc_21_161979",
    "title": "العقبة هي الطريق",
    "author": "رايان هوليداي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "العقبة هي الطريق رايان هوليداي",
    "tags": [
      "psychology habits",
      "رايان هوليداي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "رايان هوليداي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 93,
    "desc": "تحويل التحديات والأزمات إلى وقود للنمو النفسي والعملي.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_psyc_22_621507",
    "title": "كتاب الفشل — فن التعلم من الأخطاء",
    "author": "أحمد البقالي",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "كتاب الفشل — فن التعلم من الأخطاء أحمد البقالي",
    "tags": [
      "psychology habits",
      "أحمد البقالي",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "أحمد البقالي",
      "عربي"
    ],
    "tone": "light",
    "pages": 200,
    "fame": 88,
    "desc": "رؤية نفسية وعملية لإعادة تعريف الإخفاق كخطوة نحو الإنجاز.",
    "toneLabel": "Balanced",
    "avgMinutes": 220
  },
  {
    "id": "cur_psyc_23_399758",
    "title": "استرداد القلب — سيكولوجية التعافي",
    "author": "د. ياسمين مجاهد",
    "lang": "ar",
    "cat": "psychology_habits",
    "query": "استرداد القلب — سيكولوجية التعافي د. ياسمين مجاهد",
    "tags": [
      "psychology habits",
      "د. ياسمين مجاهد",
      "عربي"
    ],
    "subCat": "تطوير الذات - وعي ومرونة نفسية",
    "microTags": [
      "psychology habits",
      "د. ياسمين مجاهد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 94,
    "desc": "نصوص وتأملات نفسية عميقة في التوازن الداخلي والصمود.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_medi_0_440875",
    "title": "تغييرات الدماغ — المرونة العصبية المذهلة",
    "author": "نورمان دويدج",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "تغييرات الدماغ — المرونة العصبية المذهلة نورمان دويدج",
    "tags": [
      "medicine neuro",
      "نورمان دويدج",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "نورمان دويدج",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 94,
    "desc": "كيف يعيد الدماغ بناء نفسه ويعالج آثار الإصابات والعادات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_medi_1_766325",
    "title": "الدماغ: قصتك أنت",
    "author": "ديفيد إيجلمان",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الدماغ: قصتك أنت ديفيد إيجلمان",
    "tags": [
      "medicine neuro",
      "ديفيد إيجلمان",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "ديفيد إيجلمان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 95,
    "desc": "رحلة شيقة داخل تلافيف المخ والوعي والذاكرة واتخاذ القرار.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_medi_2_758317",
    "title": "متخفياً: الحياة السرية للدماغ",
    "author": "ديفيد إيجلمان",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "متخفياً: الحياة السرية للدماغ ديفيد إيجلمان",
    "tags": [
      "medicine neuro",
      "ديفيد إيجلمان",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "ديفيد إيجلمان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 94,
    "desc": "استكشاف مدهش للعمليات اللاواعية التي تحكم إدراكنا وتصرفاتنا.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_medi_3_331477",
    "title": "أساسيات علم الأمراض الباطنة للممارسين بالعربية",
    "author": "د. عبد الحميد العطار",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "أساسيات علم الأمراض الباطنة للممارسين بالعربية د. عبد الحميد العطار",
    "tags": [
      "medicine neuro",
      "د. عبد الحميد العطار",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. عبد الحميد العطار",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 89,
    "desc": "دليل عربي منظم لأهم متلازمات الباطنة والتشخيص السريري.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_medi_4_610396",
    "title": "علم النفس الفسيولوجي — الدماغ والسلوك",
    "author": "د. أحمد عكاشة",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "علم النفس الفسيولوجي — الدماغ والسلوك د. أحمد عكاشة",
    "tags": [
      "medicine neuro",
      "د. أحمد عكاشة",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. أحمد عكاشة",
      "عربي"
    ],
    "tone": "deep",
    "pages": 430,
    "fame": 93,
    "desc": "مرجع عربي رصين يربط بين علم الأعصاب السريري والصحة النفسية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 473
  },
  {
    "id": "cur_medi_5_487847",
    "title": "الطب النفسي المعاصر بالعربية",
    "author": "د. أحمد عكاشة",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الطب النفسي المعاصر بالعربية د. أحمد عكاشة",
    "tags": [
      "medicine neuro",
      "د. أحمد عكاشة",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. أحمد عكاشة",
      "عربي"
    ],
    "tone": "deep",
    "pages": 640,
    "fame": 96,
    "desc": "أشهر مرجع عربي في الطب النفسي والتشخيص والعلاج الدوائي والسلوكي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 704
  },
  {
    "id": "cur_medi_6_691763",
    "title": "غذاء العقل والجهاز العصبي",
    "author": "د. بيرلماتر",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "غذاء العقل والجهاز العصبي د. بيرلماتر",
    "tags": [
      "medicine neuro",
      "د. بيرلماتر",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. بيرلماتر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 91,
    "desc": "تأثير التغذية والنوم والالتهاب على صحة الدماغ والتركيز.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_medi_7_422134",
    "title": "تشريح وفسيولوجيا جسم الإنسان المبسطة بالعربية",
    "author": "د. محمود النعيمي",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "تشريح وفسيولوجيا جسم الإنسان المبسطة بالعربية د. محمود النعيمي",
    "tags": [
      "medicine neuro",
      "د. محمود النعيمي",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. محمود النعيمي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 90,
    "desc": "شرح وافٍ لأجهزة الجسم الكبرى بصور ورسوم توضيحية واضحة.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_medi_8_895330",
    "title": "مبادئ علم المناعة والعدوى بالعربية",
    "author": "سلسلة المراجع الطبية العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "مبادئ علم المناعة والعدوى بالعربية سلسلة المراجع الطبية العربية",
    "tags": [
      "medicine neuro",
      "سلسلة المراجع الطبية الع",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "سلسلة المراجع الطبية الع",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 89,
    "desc": "أساسيات الجهاز المناعي والاستجابة الالتهابية ومكافحة العدوى.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_medi_9_489135",
    "title": "مدخل إلى الطب السريري وفحص المريض",
    "author": "ترجمة نخبة الأطباء",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "مدخل إلى الطب السريري وفحص المريض ترجمة نخبة الأطباء",
    "tags": [
      "medicine neuro",
      "ترجمة نخبة الأطباء",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "ترجمة نخبة الأطباء",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 92,
    "desc": "خطوات أخذ القصة المرضية والفحص الجسدي المنظم بالعيادة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_medi_10_206810",
    "title": "كيف يعالج الجسم نفسه",
    "author": "د. مجدي يعقوب — دراسات طبية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "كيف يعالج الجسم نفسه د. مجدي يعقوب — دراسات طبية",
    "tags": [
      "medicine neuro",
      "د. مجدي يعقوب",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. مجدي يعقوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 91,
    "desc": "مبادئ القلب والأوعية الدموية والجراحة الحديثة والتعافي.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_medi_11_565527",
    "title": "صحة القلب والشرايين والوقاية المبكرة",
    "author": "موسوعة الصحة العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "صحة القلب والشرايين والوقاية المبكرة موسوعة الصحة العربية",
    "tags": [
      "medicine neuro",
      "موسوعة الصحة العربية",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "موسوعة الصحة العربية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "دليل علمي عملي لضغط الدم والكوليسترول وصحة القلب.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_medi_12_536329",
    "title": "علم السموم والأدوية الإسعافية",
    "author": "د. سامي الخضيري",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "علم السموم والأدوية الإسعافية د. سامي الخضيري",
    "tags": [
      "medicine neuro",
      "د. سامي الخضيري",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. سامي الخضيري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 300,
    "fame": 88,
    "desc": "مرجع مبسط لأشهر حالات التسمم والتداخلات الدوائية الطارئة.",
    "toneLabel": "Balanced",
    "avgMinutes": 330
  },
  {
    "id": "cur_medi_13_818498",
    "title": "أسرار النوم البيولوجي والإيقاع اليومي",
    "author": "مختارات علوم النوم",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "أسرار النوم البيولوجي والإيقاع اليومي مختارات علوم النوم",
    "tags": [
      "medicine neuro",
      "مختارات علوم النوم",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "مختارات علوم النوم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 90,
    "desc": "تأثير الساعة البيولوجية والميلاتونين على المناعة والذاكرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_medi_14_443485",
    "title": "قوة الميكروبيوم — كيف تحكم الأمعاء صحتك",
    "author": "د. إميرين ماير",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "قوة الميكروبيوم — كيف تحكم الأمعاء صحتك د. إميرين ماير",
    "tags": [
      "medicine neuro",
      "د. إميرين ماير",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. إميرين ماير",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 92,
    "desc": "العلاقة العلمية المذهلة بين بكتيريا الأمعاء والمناعة والدماغ.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_medi_15_807271",
    "title": "الجسم يتعافى بالحركة والوقاية",
    "author": "مختارات الطب الرياضي",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الجسم يتعافى بالحركة والوقاية مختارات الطب الرياضي",
    "tags": [
      "medicine neuro",
      "مختارات الطب الرياضي",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "مختارات الطب الرياضي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 88,
    "desc": "فهم إصابات العضلات والمفاصل والوقاية التأهيلية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_medi_16_938540",
    "title": "دليل التحاليل المخبرية الطبية وتفسيرها بالعربية",
    "author": "د. نبيل شرف",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "دليل التحاليل المخبرية الطبية وتفسيرها بالعربية د. نبيل شرف",
    "tags": [
      "medicine neuro",
      "د. نبيل شرف",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. نبيل شرف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 93,
    "desc": "شرح مبسط لقراءة صورة الدم ووظائف الكبد والكلى والغدد.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_medi_17_809790",
    "title": "قراءة الأشعة السينية والصدر للمبتدئين بالعربية",
    "author": "ترجمة فريق الطب السريري",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "قراءة الأشعة السينية والصدر للمبتدئين بالعربية ترجمة فريق الطب السريري",
    "tags": [
      "medicine neuro",
      "ترجمة فريق الطب السريري",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "ترجمة فريق الطب السريري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 91,
    "desc": "مدخل مصور ومنظم لقراءة صور الصدر والعظام الشائعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_medi_18_769829",
    "title": "مبادئ علم الأجنة والأنسجة البشري",
    "author": "مراجع الكليات الطبية العربية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "مبادئ علم الأجنة والأنسجة البشري مراجع الكليات الطبية العربية",
    "tags": [
      "medicine neuro",
      "مراجع الكليات الطبية الع",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "مراجع الكليات الطبية الع",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 370,
    "fame": 88,
    "desc": "تطور الأنسجة والأعضاء في مراحل التكوين الجنيني.",
    "toneLabel": "Balanced",
    "avgMinutes": 407
  },
  {
    "id": "cur_medi_19_216896",
    "title": "أساسيات الجراحة العامة والطوارئ بالعربية",
    "author": "نخبة أساتذة الجراحة",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "أساسيات الجراحة العامة والطوارئ بالعربية نخبة أساتذة الجراحة",
    "tags": [
      "medicine neuro",
      "نخبة أساتذة الجراحة",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "نخبة أساتذة الجراحة",
      "عربي"
    ],
    "tone": "deep",
    "pages": 450,
    "fame": 90,
    "desc": "قواعد التعامل مع الجروح والحالات الجراحية الحرجة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 495
  },
  {
    "id": "cur_medi_20_488084",
    "title": "أمراض السكري والغدد الصماء — دليل المريض والطبيب",
    "author": "د. حسام موافي",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "أمراض السكري والغدد الصماء — دليل المريض والطبيب د. حسام موافي",
    "tags": [
      "medicine neuro",
      "د. حسام موافي",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. حسام موافي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 92,
    "desc": "شرح واضح ومبسط لآليات الهرمونات واضطرابات التمثيل الغذائي.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_medi_21_787738",
    "title": "الطب النبوي — تحقيق وتنقيح طبي",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الطب النبوي — تحقيق وتنقيح طبي ابن قيم الجوزية",
    "tags": [
      "medicine neuro",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 94,
    "desc": "كتاب تراثي بارز في حفظ الصحة والتوازن الغذائي والنفسي.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_medi_22_182713",
    "title": "تاريخ الطب والحضارة الطبية عند العرب",
    "author": "د. بول غليونجي",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "تاريخ الطب والحضارة الطبية عند العرب د. بول غليونجي",
    "tags": [
      "medicine neuro",
      "د. بول غليونجي",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. بول غليونجي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 91,
    "desc": "توثيق علمي لإسهامات ابن سينا والرازي والزهراوي وابن النفيس.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_medi_23_667952",
    "title": "الجينوم البشري والطب الشخصي",
    "author": "د. فرنسيس كولينز",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الجينوم البشري والطب الشخصي د. فرنسيس كولينز",
    "tags": [
      "medicine neuro",
      "د. فرنسيس كولينز",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. فرنسيس كولينز",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 90,
    "desc": "كيف غيرت الخريطة الوراثية تشخيص الأمراض وتصميم الأدوية.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_medi_24_156375",
    "title": "حرب الأعصاب — الذاكرة والألم في الدماغ",
    "author": "مختارات علم الأعصاب",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "حرب الأعصاب — الذاكرة والألم في الدماغ مختارات علم الأعصاب",
    "tags": [
      "medicine neuro",
      "مختارات علم الأعصاب",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "مختارات علم الأعصاب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 89,
    "desc": "فهم مسارات الألم العصبي واستجابات الجهاز العصبي المركزي.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_medi_25_753237",
    "title": "الدليل العملي لرعاية الأم والطفل وطب الأطفال",
    "author": "نخبة أطباء الأطفال",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الدليل العملي لرعاية الأم والطفل وطب الأطفال نخبة أطباء الأطفال",
    "tags": [
      "medicine neuro",
      "نخبة أطباء الأطفال",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "نخبة أطباء الأطفال",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 350,
    "fame": 90,
    "desc": "أساسيات النمو والتغذية والتطعيمات وأمراض الطفولة الشائعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 385
  },
  {
    "id": "cur_medi_26_481602",
    "title": "الفيزيولوجيا العصبية — الإشارات والمشابك",
    "author": "مراجع العلوم العصبية",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الفيزيولوجيا العصبية — الإشارات والمشابك مراجع العلوم العصبية",
    "tags": [
      "medicine neuro",
      "مراجع العلوم العصبية",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "مراجع العلوم العصبية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 89,
    "desc": "تشريح الخلية العصبية والناقلات الكيميائية والانعكاسات الحركية.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_medi_27_102696",
    "title": "الصحة النفسية وتنظيم التوتر المزمن بالعربية",
    "author": "د. عادل صادق",
    "lang": "ar",
    "cat": "medicine_neuro",
    "query": "الصحة النفسية وتنظيم التوتر المزمن بالعربية د. عادل صادق",
    "tags": [
      "medicine neuro",
      "د. عادل صادق",
      "عربي"
    ],
    "subCat": "الطب والأعصاب - مراجع إكلينيكية",
    "microTags": [
      "medicine neuro",
      "د. عادل صادق",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 93,
    "desc": "رؤية طبية ونفسية لمواجهة القلق والاكتئاب واضطرابات النوم.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_mark_1_876938",
    "title": "أربع ساعات عمل في الأسبوع (بالعربية)",
    "author": "تيم فيريس",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "أربع ساعات عمل في الأسبوع (بالعربية) تيم فيريس",
    "tags": [
      "marketing strategy",
      "تيم فيريس",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "تيم فيريس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 94,
    "desc": "إعادة تصميم نمط العمل والأتمتة وبناء المشاريع المستقلة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_mark_2_769812",
    "title": "العادات الثماني للأثرياء العصاميين",
    "author": "ريتشارد سانت جون",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "العادات الثماني للأثرياء العصاميين ريتشارد سانت جون",
    "tags": [
      "marketing strategy",
      "ريتشارد سانت جون",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "ريتشارد سانت جون",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 90,
    "desc": "دراسة خلاصة مئات المقابلات مع أنجح رواد الأعمال.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_mark_3_578559",
    "title": "فن الوضوح — الاستراتيجية البسيطة للنجاح",
    "author": "د. رشاد فقيهة",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "فن الوضوح — الاستراتيجية البسيطة للنجاح د. رشاد فقيهة",
    "tags": [
      "marketing strategy",
      "د. رشاد فقيهة",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "د. رشاد فقيهة",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 88,
    "desc": "منهج عملي لتحديد الرؤية المالية وبناء المشروعات في السوق العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_mark_4_271620",
    "title": "المربع الرابع للأعمال — التدفقات النقدية",
    "author": "روبرت كيوساكي",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "المربع الرابع للأعمال — التدفقات النقدية روبرت كيوساكي",
    "tags": [
      "marketing strategy",
      "روبرت كيوساكي",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "روبرت كيوساكي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 95,
    "desc": "تحليل أنماط الدخل الأربعة وبناء الأصول والمشروعات.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_mark_5_438246",
    "title": "القيادة بالكاريزما والاتصال الاستراتيجي",
    "author": "جون سي ماكسويل",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "القيادة بالكاريزما والاتصال الاستراتيجي جون سي ماكسويل",
    "tags": [
      "marketing strategy",
      "جون سي ماكسويل",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "جون سي ماكسويل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 94,
    "desc": "21 قانوناً لا غنى عنها في القيادة وبناء الفرق الناجحة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_mark_6_576299",
    "title": "عقلية المؤسس — كيف تحافظ الشركات على مرونتها",
    "author": "كريس زوك — جيمس ألين",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "عقلية المؤسس — كيف تحافظ الشركات على مرونتها كريس زوك — جيمس ألين",
    "tags": [
      "marketing strategy",
      "كريس زوك",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "كريس زوك",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 89,
    "desc": "تجاوز أزمات التوسع والبيروقراطية أثناء نمو الشركات.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_mark_7_689444",
    "title": "التفاوض الفعال في عالم الأعمال",
    "author": "ترافيس هارفي",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "التفاوض الفعال في عالم الأعمال ترافيس هارفي",
    "tags": [
      "marketing strategy",
      "ترافيس هارفي",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "ترافيس هارفي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 90,
    "desc": "تقنيات عملية لعقد الصفقات والوصول إلى حلول رابحة للطرفين.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_mark_8_561178",
    "title": "بناء العلامة التجارية الشخصية (Personal Branding)",
    "author": "إياد الخطيب",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "بناء العلامة التجارية الشخصية (Personal Branding) إياد الخطيب",
    "tags": [
      "marketing strategy",
      "إياد الخطيب",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "إياد الخطيب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 89,
    "desc": "خطوات عملية لتسويق المهارات وبناء السمعة المهنية رقمياً.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_mark_9_980619",
    "title": "التسويق الرقمي وصناعة المحتوى المؤثر",
    "author": "خالد الأحمد",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "التسويق الرقمي وصناعة المحتوى المؤثر خالد الأحمد",
    "tags": [
      "marketing strategy",
      "خالد الأحمد",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "خالد الأحمد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 91,
    "desc": "استراتيجيات منصات التواصل ومحركات البحث وجذب العملاء.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_mark_10_644535",
    "title": "إدارة الوقت والمشاريع بأسلوب أجايل بالعربية",
    "author": "عمر عبد الرحمن",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "إدارة الوقت والمشاريع بأسلوب أجايل بالعربية عمر عبد الرحمن",
    "tags": [
      "marketing strategy",
      "عمر عبد الرحمن",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "عمر عبد الرحمن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "تنظيم الأولويات وسير العمل البرمجي والتجاري في فرق صغيرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_mark_11_264331",
    "title": "البيع الذكي — علم النفس وراء الشراء",
    "author": "برايان تريسي",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "البيع الذكي — علم النفس وراء الشراء برايان تريسي",
    "tags": [
      "marketing strategy",
      "برايان تريسي",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "برايان تريسي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "خطوات عملية لزيادة المبيعات وفهم احتياجات العملاء الحقيقية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_mark_12_877157",
    "title": "استراتيجية التسعير وبناء القيمة",
    "author": "هيرمان سيمون",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "استراتيجية التسعير وبناء القيمة هيرمان سيمون",
    "tags": [
      "marketing strategy",
      "هيرمان سيمون",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "هيرمان سيمون",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 88,
    "desc": "كيف تسعّر خدماتك ومنتجاتك بما يعكس قيمتها دون خسارة السوق.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_mark_13_193813",
    "title": "الأسد في التسويق — قواعد الإبداع التجاري",
    "author": "ستيفن برايس",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "الأسد في التسويق — قواعد الإبداع التجاري ستيفن برايس",
    "tags": [
      "marketing strategy",
      "ستيفن برايس",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "ستيفن برايس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 89,
    "desc": "أفكار غير تقليدية لصناعة حملات إعلانية لا تُنسى.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_mark_14_853019",
    "title": "قوة العلامة التجارية (Brand Thinking)",
    "author": "مارتي نيوماير",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "قوة العلامة التجارية (Brand Thinking) مارتي نيوماير",
    "tags": [
      "marketing strategy",
      "مارتي نيوماير",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "مارتي نيوماير",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 90,
    "desc": "الفرق بين الشعار الظاهري والصورة الذهنية الحقيقية لدى الجمهور.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_mark_15_618032",
    "title": "رأس المال الاجتماعي والشبكات المهنية",
    "author": "د. طارق سويدان",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "رأس المال الاجتماعي والشبكات المهنية د. طارق سويدان",
    "tags": [
      "marketing strategy",
      "د. طارق سويدان",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "د. طارق سويدان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 90,
    "desc": "صناعة التحالفات المهنية وبناء الثقة في بيئة الأعمال.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_mark_16_590083",
    "title": "التفكير التصميمي للابتكار (Design Thinking بالعربية)",
    "author": "تيم براون",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "التفكير التصميمي للابتكار (Design Thinking بالعربية) تيم براون",
    "tags": [
      "marketing strategy",
      "تيم براون",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "تيم براون",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 91,
    "desc": "منهجية تصميم المنتجات حول احتياجات الإنسان وحل مشكلات السوق.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_mark_17_919599",
    "title": "الانتقال من الفكرة إلى السوق (Go-To-Market)",
    "author": "طارق منصور",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "الانتقال من الفكرة إلى السوق (Go-To-Market) طارق منصور",
    "tags": [
      "marketing strategy",
      "طارق منصور",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "طارق منصور",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 89,
    "desc": "خارطة طريق عملية لإطلاق المشاريع التقنية والتجارية في المنطقة العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_mark_18_583567",
    "title": "كتاب المليونير التلقائي (بالعربية)",
    "author": "ديفيد باخ",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "كتاب المليونير التلقائي (بالعربية) ديفيد باخ",
    "tags": [
      "marketing strategy",
      "ديفيد باخ",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "ديفيد باخ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "أتمتة الادخار والاستثمار التراكمي بخطوات شهرية ثابتة.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_mark_19_204705",
    "title": "أثر الفراشة في الاقتصاد والسوق",
    "author": "د. محمد العريان",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "أثر الفراشة في الاقتصاد والسوق د. محمد العريان",
    "tags": [
      "marketing strategy",
      "د. محمد العريان",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "د. محمد العريان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 91,
    "desc": "فهم دورات الأسواق المالية وإدارة المخاطر في أوقات التحول.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_mark_20_939581",
    "title": "الاقتصاد للجميع — فهم الأسواق والنقود بوضوح",
    "author": "د. جلال أمين",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "الاقتصاد للجميع — فهم الأسواق والنقود بوضوح د. جلال أمين",
    "tags": [
      "marketing strategy",
      "د. جلال أمين",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "د. جلال أمين",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 93,
    "desc": "عرض عربي ممتع وسلس للمفاهيم الاقتصادية وتأثيرها في حياتنا.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_mark_21_470024",
    "title": "أزمة الرأسمالية وصعود ريادة الأعمال",
    "author": "د. عبد الوهاب المسيري — مختارات اقتصادية",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "أزمة الرأسمالية وصعود ريادة الأعمال د. عبد الوهاب المسيري — مختارات اقتصادية",
    "tags": [
      "marketing strategy",
      "د. عبد الوهاب المسيري",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "د. عبد الوهاب المسيري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "تأمل فكري في طبيعة الأسواق الاستهلاكية والاستقلالية الاقتصادية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_mark_22_952229",
    "title": "إدارة المشاريع الاحترافية (مدخل PMP بالعربية)",
    "author": "فادي الخطيب",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "إدارة المشاريع الاحترافية (مدخل PMP بالعربية) فادي الخطيب",
    "tags": [
      "marketing strategy",
      "فادي الخطيب",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "فادي الخطيب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 92,
    "desc": "تبسيط مجالات المعرفة العشرة لإدارة النطاق والزمن والتكلفة.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_mark_23_660175",
    "title": "سيكولوجية الثروة والحرية المالية",
    "author": "مختارات النجاح المالي",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "سيكولوجية الثروة والحرية المالية مختارات النجاح المالي",
    "tags": [
      "marketing strategy",
      "مختارات النجاح المالي",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "مختارات النجاح المالي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 90,
    "desc": "عادات الإنفاق الذكي ومصادر الدخل المتنوعة على المدى الطويل.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_mark_24_835156",
    "title": "فن الإقناع التجاري وكتابة الإعلان (Copywriting)",
    "author": "جوزيف شوجرمان",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "فن الإقناع التجاري وكتابة الإعلان (Copywriting) جوزيف شوجرمان",
    "tags": [
      "marketing strategy",
      "جوزيف شوجرمان",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "جوزيف شوجرمان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 93,
    "desc": "قواعد كتابة النصوص الإعلانية التي تشد الانتباه وتحول القراء لعملاء.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_mark_25_223820",
    "title": "شركة الشخص الواحد (Company of One)",
    "author": "بول جارفيس",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "شركة الشخص الواحد (Company of One) بول جارفيس",
    "tags": [
      "marketing strategy",
      "بول جارفيس",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "بول جارفيس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 91,
    "desc": "لماذا لا تحتاج دائماً لتضخم شركتك كي تحقق الربحية والحرية؟",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_mark_26_788616",
    "title": "البجعة السوداء — تداعيات الأحداث غير المتوقعة",
    "author": "نسيم نيكولاس طالب",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "البجعة السوداء — تداعيات الأحداث غير المتوقعة نسيم نيكولاس طالب",
    "tags": [
      "marketing strategy",
      "نسيم نيكولاس طالب",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "نسيم نيكولاس طالب",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 96,
    "desc": "فهم المفاجآت الكبرى في الأسواق وبناء أنظمة مرنة ضد الصدمات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_mark_27_910609",
    "title": "مضاد الهشاشة (Antifragile) بالعربية",
    "author": "نسيم نيكولاس طالب",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "مضاد الهشاشة (Antifragile) بالعربية نسيم نيكولاس طالب",
    "tags": [
      "marketing strategy",
      "نسيم نيكولاس طالب",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "نسيم نيكولاس طالب",
      "عربي"
    ],
    "tone": "deep",
    "pages": 510,
    "fame": 95,
    "desc": "كيف تستفيد المؤسسات والأفراد من التقلبات بدلاً من الانكسار.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 561
  },
  {
    "id": "cur_mark_28_668656",
    "title": "أرضية الأبطال — قصص شركات عربية ناشئة",
    "author": "مختارات ريادة الأعمال العربية",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "أرضية الأبطال — قصص شركات عربية ناشئة مختارات ريادة الأعمال العربية",
    "tags": [
      "marketing strategy",
      "مختارات ريادة الأعمال ال",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "مختارات ريادة الأعمال ال",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 88,
    "desc": "تجارب واقعية لتأسيس شركات تقنية وتجارية في العالم العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_mark_29_795435",
    "title": "نهاية العمل الروتيني — مستقبل الوظائف",
    "author": "مختارات الإدارة الحديثة",
    "lang": "ar",
    "cat": "marketing_strategy",
    "query": "نهاية العمل الروتيني — مستقبل الوظائف مختارات الإدارة الحديثة",
    "tags": [
      "marketing strategy",
      "مختارات الإدارة الحديثة",
      "عربي"
    ],
    "subCat": "التسويق والإدارة - استراتيجية وقيادة",
    "microTags": [
      "marketing strategy",
      "مختارات الإدارة الحديثة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 89,
    "desc": "التكيف مع الذكاء الاصطناعي والعمل عن بُعد وبناء المهارات المرنة.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_arab_0_958371",
    "title": "الثلاثية: السكرية (الجزء الثالث)",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الثلاثية: السكرية (الجزء الثالث) نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 97,
    "desc": "خاتمة ثلاثية القاهرة الشهيرة وتحولات الجيل الثالث.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_arab_1_128554",
    "title": "أفراح القبة",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "أفراح القبة نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 94,
    "desc": "رواية بارعة عن المسرح والذات وتعدد الروايات والحقائق.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_arab_2_465586",
    "title": "بداية ونهاية",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "بداية ونهاية نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 96,
    "desc": "مأساة أسرة مصرية تكافح بين الفقر والطموح في الأربعينيات.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_arab_3_393760",
    "title": "ميرامار",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "ميرامار نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 95,
    "desc": "لوحة اجتماعية عميقة للإسكندرية بأربع وجهات نظر مختلفة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_arab_4_825816",
    "title": "القاهرة الجديدة",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "القاهرة الجديدة نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 93,
    "desc": "نقد اجتماعي لاذع لصراعات الشباب والمبادئ في المدينة الكبرى.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_arab_5_820662",
    "title": "الكرنك",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الكرنك نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 94,
    "desc": "توثيق أدبي مكثف للذاكرة والعدالة في مقهى القاهرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_arab_6_705506",
    "title": "الشيطان يعظ وقصص أخرى",
    "author": "نجيب محفوظ",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الشيطان يعظ وقصص أخرى نجيب محفوظ",
    "tags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "نجيب محفوظ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 90,
    "desc": "مجموعة قصصية فلسفية رمزية من أبدع ما كتب محفوظ.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_arab_7_966419",
    "title": "قنديل أم هاشم",
    "author": "يحيى حقي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "قنديل أم هاشم يحيى حقي",
    "tags": [
      "arabic novels",
      "يحيى حقي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "يحيى حقي",
      "عربي"
    ],
    "tone": "light",
    "pages": 120,
    "fame": 96,
    "desc": "درة القصة العربية في الصراع بين العلم والتقليد والروح.",
    "toneLabel": "Balanced",
    "avgMinutes": 132
  },
  {
    "id": "cur_arab_8_688281",
    "title": "الأرض",
    "author": "عبد الرحمن الشرقاوي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الأرض عبد الرحمن الشرقاوي",
    "tags": [
      "arabic novels",
      "عبد الرحمن الشرقاوي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "عبد الرحمن الشرقاوي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 95,
    "desc": "ملحمة الفلاح المصري وعلاقته الصادقة بالأرض والكرامة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_arab_9_293975",
    "title": "لا أحد ينام في الإسكندرية",
    "author": "إبراهيم عبد المجيد",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "لا أحد ينام في الإسكندرية إبراهيم عبد المجيد",
    "tags": [
      "arabic novels",
      "إبراهيم عبد المجيد",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "إبراهيم عبد المجيد",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 94,
    "desc": "بانوراما أدبية فاتنة عن الإسكندرية والتعايش إبان الحرب.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_arab_10_666516",
    "title": "واحة الغروب",
    "author": "بهاء طاهر",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "واحة الغروب بهاء طاهر",
    "tags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 96,
    "desc": "الرواية الفائزة بأول جائزة بوكر عربية في البحث عن المعنى بسيوة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_arab_11_197594",
    "title": "خالتي صفية والدير",
    "author": "بهاء طاهر",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "خالتي صفية والدير بهاء طاهر",
    "tags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "tone": "light",
    "pages": 170,
    "fame": 94,
    "desc": "رواية إنسانية قصيرة بليغة عن الصعيد والتسامح والثأر.",
    "toneLabel": "Balanced",
    "avgMinutes": 187
  },
  {
    "id": "cur_arab_12_961989",
    "title": "الحب في المنفى",
    "author": "بهاء طاهر",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الحب في المنفى بهاء طاهر",
    "tags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "بهاء طاهر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "سرد إنساني شفيف عن الاغتراب والالتزام والمواقف.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_arab_13_506680",
    "title": "أطياف",
    "author": "رضوى عاشور",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "أطياف رضوى عاشور",
    "tags": [
      "arabic novels",
      "رضوى عاشور",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "رضوى عاشور",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 93,
    "desc": "مزيج مدهش بين الرواية والسيرة والذاكرة الأكاديمية والإنسانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_arab_14_552981",
    "title": "فرج",
    "author": "رضوى عاشور",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "فرج رضوى عاشور",
    "tags": [
      "arabic novels",
      "رضوى عاشور",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "رضوى عاشور",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "سرد إنساني حميم عن الذاكرة والوفاء والتاريخ المصري الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_arab_15_643265",
    "title": "الباب المفتوح",
    "author": "لطيفة الزيات",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الباب المفتوح لطيفة الزيات",
    "tags": [
      "arabic novels",
      "لطيفة الزيات",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "لطيفة الزيات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "كلاسيكية الأدب النسوي والوطني المصري في التحرر والنضج.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_arab_16_205810",
    "title": "الحب والصمت — مجموعة قصصية",
    "author": "علاء الديب",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "الحب والصمت — مجموعة قصصية علاء الديب",
    "tags": [
      "arabic novels",
      "علاء الديب",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "علاء الديب",
      "عربي"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 89,
    "desc": "نصوص أدبية عربية رهيفة الحس والتفاصيل.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_arab_17_668788",
    "title": "فئران أمي حصة",
    "author": "سعود السنعوسي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "فئران أمي حصة سعود السنعوسي",
    "tags": [
      "arabic novels",
      "سعود السنعوسي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "سعود السنعوسي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 94,
    "desc": "رواية مؤثرة عن الفتنة والتآخي والذاكرة في الكويت.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_arab_18_278302",
    "title": "شجرة البؤس",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "شجرة البؤس طه حسين",
    "tags": [
      "arabic novels",
      "طه حسين",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "طه حسين",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 92,
    "desc": "دراسة أدبية إنسانية مؤثرة لتحولات الريف والمدينة.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_arab_19_374943",
    "title": "دعاء على جبل قاسيون — حكايات شامية",
    "author": "ألفة الإدلبي — دمشق يا بسمة الحزن",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "دعاء على جبل قاسيون — حكايات شامية ألفة الإدلبي — دمشق يا بسمة الحزن",
    "tags": [
      "arabic novels",
      "ألفة الإدلبي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "ألفة الإدلبي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 93,
    "desc": "رواية دمشقية بديعة عن الذاكرة والحياة والمدينة العريقة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_arab_20_958037",
    "title": "ذاكرة الجسد",
    "author": "أحلام مستغانمي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "ذاكرة الجسد أحلام مستغانمي",
    "tags": [
      "arabic novels",
      "أحلام مستغانمي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "أحلام مستغانمي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 97,
    "desc": "الرواية الفائزة بجائزة نجيب محفوظ بأسلوبها الشعري المكثف.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_arab_21_271601",
    "title": "فوضى الحواس",
    "author": "أحلام مستغانمي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "فوضى الحواس أحلام مستغانمي",
    "tags": [
      "arabic novels",
      "أحلام مستغانمي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "أحلام مستغانمي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 94,
    "desc": "الجزء الثاني من ثلاثية مستغانمي في قسنطينة والكتابة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_arab_22_705540",
    "title": "سيدة القمر",
    "author": "جوخة الحارثي",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "سيدة القمر جوخة الحارثي",
    "tags": [
      "arabic novels",
      "جوخة الحارثي",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "جوخة الحارثي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 95,
    "desc": "الرواية العربية الفائزة بجائزة مان بوكر العالمية عن عُمان والتحولات.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_arab_23_577775",
    "title": "جمهورية كأن",
    "author": "علاء الأسواني",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "جمهورية كأن علاء الأسواني",
    "tags": [
      "arabic novels",
      "علاء الأسواني",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "علاء الأسواني",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 93,
    "desc": "سرد اجتماعي واسع لملامح الشارع المصري وتقلباته.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_arab_24_791171",
    "title": "عمارة يعقوبيان",
    "author": "علاء الأسواني",
    "lang": "ar",
    "cat": "arabic_novels",
    "query": "عمارة يعقوبيان علاء الأسواني",
    "tags": [
      "arabic novels",
      "علاء الأسواني",
      "عربي"
    ],
    "subCat": "الأدب العربي - رواية وأدب كلاسيكي",
    "microTags": [
      "arabic novels",
      "علاء الأسواني",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 96,
    "desc": "بانوراما اجتماعية شهيرة في قلب وسط القاهرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_lang_0_721306",
    "title": "المزهر في علوم اللغة وأنواعها",
    "author": "جلال الدين السيوطي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "المزهر في علوم اللغة وأنواعها جلال الدين السيوطي",
    "tags": [
      "languages skills",
      "جلال الدين السيوطي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "جلال الدين السيوطي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 680,
    "fame": 95,
    "desc": "موسوعة تراثية جامعة في فقه اللغة العربية ومفرداتها وتطورها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 748
  },
  {
    "id": "cur_lang_1_216587",
    "title": "الخصائص — أصول النحو وعلم اللغة",
    "author": "أبو الفتح عثمان بن جني",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الخصائص — أصول النحو وعلم اللغة أبو الفتح عثمان بن جني",
    "tags": [
      "languages skills",
      "أبو الفتح عثمان بن جني",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "أبو الفتح عثمان بن جني",
      "عربي"
    ],
    "tone": "deep",
    "pages": 740,
    "fame": 96,
    "desc": "أعمق كتاب تراثي في فلسفة اللغة العربية والقياس والاشتقاق.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 814
  },
  {
    "id": "cur_lang_2_156084",
    "title": "شذور الذهب في معرفة كلام العرب",
    "author": "ابن هشام الأنصاري",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "شذور الذهب في معرفة كلام العرب ابن هشام الأنصاري",
    "tags": [
      "languages skills",
      "ابن هشام الأنصاري",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ابن هشام الأنصاري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 94,
    "desc": "متن وشرح نحوي متقن يربط القواعد بالشواهد القرآنية والشعرية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_lang_3_169200",
    "title": "قطر الندى وبل الصدى",
    "author": "ابن هشام الأنصاري",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "قطر الندى وبل الصدى ابن هشام الأنصاري",
    "tags": [
      "languages skills",
      "ابن هشام الأنصاري",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ابن هشام الأنصاري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 95,
    "desc": "المدخل النموذجي المتوسط لدراسة النحو العربي بأسلوب ميسر.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_lang_4_277093",
    "title": "الأجرومية وشروحها الميسرة",
    "author": "ابن آجروم الصنهاجي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الأجرومية وشروحها الميسرة ابن آجروم الصنهاجي",
    "tags": [
      "languages skills",
      "ابن آجروم الصنهاجي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ابن آجروم الصنهاجي",
      "عربي"
    ],
    "tone": "light",
    "pages": 140,
    "fame": 97,
    "desc": "أشهر متن تأسيسي مختصر لحفظ وفهم قواعد النحو العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 154
  },
  {
    "id": "cur_lang_5_656075",
    "title": "أساس البلاغة",
    "author": "جار الله الزمخشري",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "أساس البلاغة جار الله الزمخشري",
    "tags": [
      "languages skills",
      "جار الله الزمخشري",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "جار الله الزمخشري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 650,
    "fame": 94,
    "desc": "معجم بلاغي فريد يفرق بين المعاني الحقيقية والمجازية للألفاظ.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 715
  },
  {
    "id": "cur_lang_6_450607",
    "title": "أدب الكاتب",
    "author": "ابن قتيبة الدينوري",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "أدب الكاتب ابن قتيبة الدينوري",
    "tags": [
      "languages skills",
      "ابن قتيبة الدينوري",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ابن قتيبة الدينوري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 460,
    "fame": 93,
    "desc": "دليل إتقان الكتابة العربية والإملاء واختيار الألفاظ الفصيحة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 506
  },
  {
    "id": "cur_lang_7_637257",
    "title": "الكامل في اللغة والأدب",
    "author": "أبو العباس المبرد",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الكامل في اللغة والأدب أبو العباس المبرد",
    "tags": [
      "languages skills",
      "أبو العباس المبرد",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "أبو العباس المبرد",
      "عربي"
    ],
    "tone": "deep",
    "pages": 760,
    "fame": 95,
    "desc": "من أركان الأدب واللغة الأربعة؛ نصوص وأخبار ونقد لغوي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 836
  },
  {
    "id": "cur_lang_8_559455",
    "title": "المعجم المفصل في الإملاء والترقيم العربي",
    "author": "ناصيف يوسف",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "المعجم المفصل في الإملاء والترقيم العربي ناصيف يوسف",
    "tags": [
      "languages skills",
      "ناصيف يوسف",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ناصيف يوسف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "مرجع تطبيقي شامل لقواعد الهمزات والألف اللينة وعلامات الترقيم.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_lang_9_135583",
    "title": "فن الكتابة والتعبير الأدبي بالعربية",
    "author": "د. مصطفى ناصف",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "فن الكتابة والتعبير الأدبي بالعربية د. مصطفى ناصف",
    "tags": [
      "languages skills",
      "د. مصطفى ناصف",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. مصطفى ناصف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "أدوات عملية لصياغة المقال والرسالة والأسلوب العربي السليم.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_10_468174",
    "title": "مهارات الإلقاء والخطابة أمام الجمهور",
    "author": "ديل كارنيجي — مترجم",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "مهارات الإلقاء والخطابة أمام الجمهور ديل كارنيجي — مترجم",
    "tags": [
      "languages skills",
      "ديل كارنيجي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "ديل كارنيجي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "قواعد الوقوف بثقة وتنظيم الأفكار والتأثير في المستمعين.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_lang_11_398955",
    "title": "الذاكرة الفائقة وتقنيات الحفظ السريع",
    "author": "توني بوزان",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الذاكرة الفائقة وتقنيات الحفظ السريع توني بوزان",
    "tags": [
      "languages skills",
      "توني بوزان",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "توني بوزان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 92,
    "desc": "خرائط العقل والربط الصوري لمضاعفة استبقاء المعلومات واللغات.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_12_687464",
    "title": "الخرائط الذهنية للتعلم السريع",
    "author": "توني بوزان",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الخرائط الذهنية للتعلم السريع توني بوزان",
    "tags": [
      "languages skills",
      "توني بوزان",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "توني بوزان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 95,
    "desc": "الأسلوب الأشهر عالمياً في التلخيص وتنظيم المذاكرة والمفاهيم.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_lang_13_801275",
    "title": "كيف تقرأ كتاباً (How to Read a Book بالعربية)",
    "author": "مورتيمر أدلر",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "كيف تقرأ كتاباً (How to Read a Book بالعربية) مورتيمر أدلر",
    "tags": [
      "languages skills",
      "مورتيمر أدلر",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "مورتيمر أدلر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 96,
    "desc": "الدليل الكلاسيكي للقراءة التحليلية والناقدة والمقارنة.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_lang_14_224619",
    "title": "استراتيجيات التعلم الذاتي وإتقان المهارات",
    "author": "جوش كوفمان — أول عشرين ساعة",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "استراتيجيات التعلم الذاتي وإتقان المهارات جوش كوفمان — أول عشرين ساعة",
    "tags": [
      "languages skills",
      "جوش كوفمان",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "جوش كوفمان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 94,
    "desc": "كيف تكتسب أي مهارة عملية أو لغة جديدة في عشرين ساعة مركزة.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_lang_15_428813",
    "title": "تعلّم كيف تتعلم (A Mind for Numbers بالعربية)",
    "author": "باربرا أوكلي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "تعلّم كيف تتعلم (A Mind for Numbers بالعربية) باربرا أوكلي",
    "tags": [
      "languages skills",
      "باربرا أوكلي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "باربرا أوكلي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 95,
    "desc": "أساليب علمية لتجاوز المماطلة وإتقان اللغات والرياضيات.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_lang_16_195108",
    "title": "المحادثة الإنجليزية اليومية — 1000 جملة وموقف",
    "author": "سلسلة إتقان الإنجليزية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "المحادثة الإنجليزية اليومية — 1000 جملة وموقف سلسلة إتقان الإنجليزية",
    "tags": [
      "languages skills",
      "سلسلة إتقان الإنجليزية",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "سلسلة إتقان الإنجليزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 93,
    "desc": "أهم التعبيرات اليومية والاصطلاحية الإنجليزية مع الترجمة العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_lang_17_971559",
    "title": "إتقان الأزمنة والتركيبات الإنجليزية بالعربية",
    "author": "د. حاتم الصغير",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "إتقان الأزمنة والتركيبات الإنجليزية بالعربية د. حاتم الصغير",
    "tags": [
      "languages skills",
      "د. حاتم الصغير",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. حاتم الصغير",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 91,
    "desc": "شرح تطبيقي مبسط لأزمنة اللغة الإنجليزية وجمل الشرط والمبني للمجهول.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_18_423653",
    "title": "قواعد اللغة الفرنسية الميسرة بالعربية A1–B1",
    "author": "منهل اللغات",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "قواعد اللغة الفرنسية الميسرة بالعربية A1–B1 منهل اللغات",
    "tags": [
      "languages skills",
      "منهل اللغات",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "منهل اللغات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "أساسيات النطق وتصريف الأفعال والمحادثة الفرنسية للناطقين بالعربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_lang_19_624037",
    "title": "قواعد اللغة التركية والعثمانية المبسطة",
    "author": "د. محمد حربي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "قواعد اللغة التركية والعثمانية المبسطة د. محمد حربي",
    "tags": [
      "languages skills",
      "د. محمد حربي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. محمد حربي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 88,
    "desc": "مدخل تعليمي واضح للغة التركية وقواعد اللواحق والمفردات المشتركة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_20_301808",
    "title": "تعلم اللغة الإسبانية للمبتدئين بالشرح العربي",
    "author": "دليل اللغات الحية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "تعلم اللغة الإسبانية للمبتدئين بالشرح العربي دليل اللغات الحية",
    "tags": [
      "languages skills",
      "دليل اللغات الحية",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "دليل اللغات الحية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 88,
    "desc": "الحوارات اليومية والقواعد الأساسية لاكتساب اللغة الإسبانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_lang_21_215183",
    "title": "تعلم الصرف العربي من البداية إلى الإتقان",
    "author": "د. عبده الراجحي — التطبيق الصرفي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "تعلم الصرف العربي من البداية إلى الإتقان د. عبده الراجحي — التطبيق الصرفي",
    "tags": [
      "languages skills",
      "د. عبده الراجحي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. عبده الراجحي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 95,
    "desc": "أفضل كتاب حديث لتطبيق الميزان الصرفي والأوزان والاشتقاق.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_lang_22_837774",
    "title": "التطبيق النحوي في الإعراب والتحليل",
    "author": "د. عبده الراجحي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "التطبيق النحوي في الإعراب والتحليل د. عبده الراجحي",
    "tags": [
      "languages skills",
      "د. عبده الراجحي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. عبده الراجحي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 96,
    "desc": "تدريب عملي تطبيقي على الإعراب وفهم الجملة العربية المعاصرة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_lang_23_657356",
    "title": "الشامل في قواعد اللغة الألمانية للمرحلة المتقدمة B1–B2",
    "author": "أحمد المنشاوي",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الشامل في قواعد اللغة الألمانية للمرحلة المتقدمة B1–B2 أحمد المنشاوي",
    "tags": [
      "languages skills",
      "أحمد المنشاوي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "أحمد المنشاوي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 91,
    "desc": "تكملة قواعد الروابط والمبني للمجهول والتعبير الألماني المتقدم.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_lang_24_243303",
    "title": "الأفعال والأدوات الشائعة في اللغة الألمانية",
    "author": "سلسلة Goethe Deutsch بالعربية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الأفعال والأدوات الشائعة في اللغة الألمانية سلسلة Goethe Deutsch بالعربية",
    "tags": [
      "languages skills",
      "سلسلة Goethe Deutsch بال",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "سلسلة Goethe Deutsch بال",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 90,
    "desc": "قائمة منظمة بأهم الأفعال الألمانية وتصاريفها مع أمثلة مترجمة.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_lang_25_907367",
    "title": "المفردات الأكاديمية للاختبارات الدولية IELTS وTOEFL",
    "author": "فريق اللغة الإنجليزية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "المفردات الأكاديمية للاختبارات الدولية IELTS وTOEFL فريق اللغة الإنجليزية",
    "tags": [
      "languages skills",
      "فريق اللغة الإنجليزية",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "فريق اللغة الإنجليزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 92,
    "desc": "تجميع ذكي لأهم مفردات القراءة والكتابة والاستماع الأكاديمي.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_lang_26_541262",
    "title": "الترجمة بين العربية والإنجليزية: أصول وتطبيقات",
    "author": "د. محمد عناني",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "الترجمة بين العربية والإنجليزية: أصول وتطبيقات د. محمد عناني",
    "tags": [
      "languages skills",
      "د. محمد عناني",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. محمد عناني",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 95,
    "desc": "المرجع العربي الرائد في فنون الترجمة الأدبية والعلمية والإعلامية.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_lang_27_133008",
    "title": "فنون التحرير الصحفي والإبداعي بالعربية",
    "author": "د. صلاح فضل",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "فنون التحرير الصحفي والإبداعي بالعربية د. صلاح فضل",
    "tags": [
      "languages skills",
      "د. صلاح فضل",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. صلاح فضل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 89,
    "desc": "قواعد التحرير وصياغة العناوين وسلاسة السرد غير الروائي.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_lang_28_962959",
    "title": "بلاغة الكلمة القرآنية وأسرار البيان",
    "author": "د. فاضل السامرائي — لمسات بيانية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "بلاغة الكلمة القرآنية وأسرار البيان د. فاضل السامرائي — لمسات بيانية",
    "tags": [
      "languages skills",
      "د. فاضل السامرائي",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "د. فاضل السامرائي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 97,
    "desc": "تذوق بديع للغة العربية ودقائق الفروق بين المفردات والتراكيب.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_lang_29_230093",
    "title": "التفكير النقدي وحل المشكلات المعقدة",
    "author": "مختارات المهارات الفكرية",
    "lang": "ar",
    "cat": "languages_skills",
    "query": "التفكير النقدي وحل المشكلات المعقدة مختارات المهارات الفكرية",
    "tags": [
      "languages skills",
      "مختارات المهارات الفكرية",
      "عربي"
    ],
    "subCat": "اللغات والمهارات - البلاغة واللغات",
    "microTags": [
      "languages skills",
      "مختارات المهارات الفكرية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 91,
    "desc": "تمييز المغالطات المنطقية وبناء الحجج السليمة في الكتابة والحوار.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_hist_0_423331",
    "title": "الكامل في التاريخ (مختارات التاريخ العام)",
    "author": "ابن الأثير",
    "lang": "ar",
    "cat": "history_thought",
    "query": "الكامل في التاريخ (مختارات التاريخ العام) ابن الأثير",
    "tags": [
      "history thought",
      "ابن الأثير",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "ابن الأثير",
      "عربي"
    ],
    "tone": "deep",
    "pages": 980,
    "fame": 96,
    "desc": "أعظم حوليات التاريخ الإسلامي والعالمي بأسلوب رصين مترابط.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1078
  },
  {
    "id": "cur_hist_1_692823",
    "title": "تاريخ الطبري — تاريخ الرسل والملوك (مختصر)",
    "author": "محمد بن جرير الطبري",
    "lang": "ar",
    "cat": "history_thought",
    "query": "تاريخ الطبري — تاريخ الرسل والملوك (مختصر) محمد بن جرير الطبري",
    "tags": [
      "history thought",
      "محمد بن جرير الطبري",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "محمد بن جرير الطبري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 920,
    "fame": 95,
    "desc": "المصدر الأم للتاريخ الإسلامي المبكر وحضارات الشرق القديم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1012
  },
  {
    "id": "cur_hist_2_755383",
    "title": "مروج الذهب ومعادن الجوهر",
    "author": "أبو الحسن المسعودي",
    "lang": "ar",
    "cat": "history_thought",
    "query": "مروج الذهب ومعادن الجوهر أبو الحسن المسعودي",
    "tags": [
      "history thought",
      "أبو الحسن المسعودي",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "أبو الحسن المسعودي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 780,
    "fame": 94,
    "desc": "جغرافيا وحضارات الشعوب وتاريخ العرب والعالم عند المسعودي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 858
  },
  {
    "id": "cur_hist_3_798940",
    "title": "نفح الطيب من غصن الأندلس الرطيب",
    "author": "أحمد بن محمد المقري",
    "lang": "ar",
    "cat": "history_thought",
    "query": "نفح الطيب من غصن الأندلس الرطيب أحمد بن محمد المقري",
    "tags": [
      "history thought",
      "أحمد بن محمد المقري",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "أحمد بن محمد المقري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 850,
    "fame": 93,
    "desc": "أشهر موسوعة في تاريخ الأندلس وحضارتها وأدبها وشخصياتها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 935
  },
  {
    "id": "cur_hist_4_106883",
    "title": "شخصية مصر — دراسة في عبقرية المكان",
    "author": "د. جمال حمدان",
    "lang": "ar",
    "cat": "history_thought",
    "query": "شخصية مصر — دراسة في عبقرية المكان د. جمال حمدان",
    "tags": [
      "history thought",
      "د. جمال حمدان",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. جمال حمدان",
      "عربي"
    ],
    "tone": "deep",
    "pages": 940,
    "fame": 98,
    "desc": "الموسوعة الجغرافية والتاريخية الخالدة عن تكوين مصر وحضارتها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1034
  },
  {
    "id": "cur_hist_5_295906",
    "title": "في الشعر الجاهلي وفي الأدب الجاهلي",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "history_thought",
    "query": "في الشعر الجاهلي وفي الأدب الجاهلي طه حسين",
    "tags": [
      "history thought",
      "طه حسين",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "طه حسين",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 95,
    "desc": "الكتاب الفكري والأدبي الذي أشعل أكبر حوار منهجي حديث في التراث.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_hist_6_236996",
    "title": "مستقبل الثقافة في مصر",
    "author": "طه حسين",
    "lang": "ar",
    "cat": "history_thought",
    "query": "مستقبل الثقافة في مصر طه حسين",
    "tags": [
      "history thought",
      "طه حسين",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "طه حسين",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 93,
    "desc": "رؤية طه حسين التعليمية والثقافية لنهضة المجتمع الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_hist_7_277041",
    "title": "فجر الإسلام وضحى الإسلام وظهر الإسلام (مختصر)",
    "author": "أحمد أمين",
    "lang": "ar",
    "cat": "history_thought",
    "query": "فجر الإسلام وضحى الإسلام وظهر الإسلام (مختصر) أحمد أمين",
    "tags": [
      "history thought",
      "أحمد أمين",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "أحمد أمين",
      "عربي"
    ],
    "tone": "deep",
    "pages": 760,
    "fame": 96,
    "desc": "سلسلة تاريخية ثقافية رائدة ترصد الحياة الفكرية العربية الإسلامية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 836
  },
  {
    "id": "cur_hist_8_789011",
    "title": "العبقريات — عبقرية الصديق وخالد وعلي",
    "author": "عباس محمود العقاد",
    "lang": "ar",
    "cat": "history_thought",
    "query": "العبقريات — عبقرية الصديق وخالد وعلي عباس محمود العقاد",
    "tags": [
      "history thought",
      "عباس محمود العقاد",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "عباس محمود العقاد",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 96,
    "desc": "قراءة نفسية وتاريخية بارعة لشخصيات صدر الإسلام العظيمة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_hist_9_977240",
    "title": "سقوط الحضارة — صراع القيم في التاريخ",
    "author": "ويل وإيريل ديورانت — دروس التاريخ",
    "lang": "ar",
    "cat": "history_thought",
    "query": "سقوط الحضارة — صراع القيم في التاريخ ويل وإيريل ديورانت — دروس التاريخ",
    "tags": [
      "history thought",
      "ويل وإيريل ديورانت",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "ويل وإيريل ديورانت",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 95,
    "desc": "عصارة موسوعة قصة الحضارة في قوانين صعود الأمم وأفولها.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_hist_10_889152",
    "title": "أصل الحضارة وقصة الكتابة في الشرق القديم",
    "author": "صموئيل كريمر — من ألواح سومر",
    "lang": "ar",
    "cat": "history_thought",
    "query": "أصل الحضارة وقصة الكتابة في الشرق القديم صموئيل كريمر — من ألواح سومر",
    "tags": [
      "history thought",
      "صموئيل كريمر",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "صموئيل كريمر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 350,
    "fame": 92,
    "desc": "تاريخ بلاد الرافدين وأول القوانين والأدب والتجارة الإنسانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 385
  },
  {
    "id": "cur_hist_11_279103",
    "title": "العرب وتحديات التحديث — أزمة الوعي التاريخي",
    "author": "د. عبد الله العروي",
    "lang": "ar",
    "cat": "history_thought",
    "query": "العرب وتحديات التحديث — أزمة الوعي التاريخي د. عبد الله العروي",
    "tags": [
      "history thought",
      "د. عبد الله العروي",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. عبد الله العروي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 91,
    "desc": "قراءة نقدية في الفكر العربي المعاصر ومنهج التاريخ.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_hist_12_262242",
    "title": "بنو أمية والخلافة في دمشق وقرطبة",
    "author": "د. راغب السرجاني",
    "lang": "ar",
    "cat": "history_thought",
    "query": "بنو أمية والخلافة في دمشق وقرطبة د. راغب السرجاني",
    "tags": [
      "history thought",
      "د. راغب السرجاني",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. راغب السرجاني",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 92,
    "desc": "سرد تاريخي ميسر لفتوحات ومؤسسات الدولة الأموية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_hist_13_475174",
    "title": "التاريخ الأوروبي الحديث من النهضة إلى العولمة",
    "author": "د. نور الدين حاطوم",
    "lang": "ar",
    "cat": "history_thought",
    "query": "التاريخ الأوروبي الحديث من النهضة إلى العولمة د. نور الدين حاطوم",
    "tags": [
      "history thought",
      "د. نور الدين حاطوم",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. نور الدين حاطوم",
      "عربي"
    ],
    "tone": "deep",
    "pages": 450,
    "fame": 90,
    "desc": "مدخل عربي واضح لتحولات أوروبا الفكرية والصناعية والسياسية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 495
  },
  {
    "id": "cur_hist_14_796460",
    "title": "صدام الحضارات وإعادة صنع النظام العالمي",
    "author": "صموئيل هنتنغتون — مترجم",
    "lang": "ar",
    "cat": "history_thought",
    "query": "صدام الحضارات وإعادة صنع النظام العالمي صموئيل هنتنغتون — مترجم",
    "tags": [
      "history thought",
      "صموئيل هنتنغتون",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "صموئيل هنتنغتون",
      "عربي"
    ],
    "tone": "deep",
    "pages": 460,
    "fame": 93,
    "desc": "كتاب الفكر السياسي الأشهر حول الهويات الثقافية في عالم ما بعد الحرب الباردة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 506
  },
  {
    "id": "cur_hist_15_406866",
    "title": "العولمة والهوية الثقافية",
    "author": "د. محمد عابد الجابري — مسألة الهوية",
    "lang": "ar",
    "cat": "history_thought",
    "query": "العولمة والهوية الثقافية د. محمد عابد الجابري — مسألة الهوية",
    "tags": [
      "history thought",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 90,
    "desc": "تأمل في الخصوصية الثقافية العربية في عالم متداخل.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_hist_16_418876",
    "title": "الحروب الصليبية كما رآها العرب",
    "author": "أمين معلوف",
    "lang": "ar",
    "cat": "history_thought",
    "query": "الحروب الصليبية كما رآها العرب أمين معلوف",
    "tags": [
      "history thought",
      "أمين معلوف",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "أمين معلوف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 97,
    "desc": "توثيق مذهل بأقلام المؤرخين العرب المعاصرين للأحداث.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_hist_17_140852",
    "title": "سير أعلام النبلاء (المختارات)",
    "author": "الإمام الذهبي",
    "lang": "ar",
    "cat": "history_thought",
    "query": "سير أعلام النبلاء (المختارات) الإمام الذهبي",
    "tags": [
      "history thought",
      "الإمام الذهبي",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "الإمام الذهبي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 890,
    "fame": 96,
    "desc": "أضخم موسوعة للتراجم والسير والشخصيات المؤثرة في التاريخ الإسلامي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 979
  },
  {
    "id": "cur_hist_18_150901",
    "title": "تجديد الفكر العربي",
    "author": "د. زكي نجيب محمود",
    "lang": "ar",
    "cat": "history_thought",
    "query": "تجديد الفكر العربي د. زكي نجيب محمود",
    "tags": [
      "history thought",
      "د. زكي نجيب محمود",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. زكي نجيب محمود",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 93,
    "desc": "دعوة رائدة للمواءمة بين أصالة التراث ومنهج العلم الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_hist_19_946799",
    "title": "الأندلس: التاريخ المصور",
    "author": "د. طارق سويدان",
    "lang": "ar",
    "cat": "history_thought",
    "query": "الأندلس: التاريخ المصور د. طارق سويدان",
    "tags": [
      "history thought",
      "د. طارق سويدان",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. طارق سويدان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 95,
    "desc": "بانوراما مرتبة وسهلة التتبع لأبرز مراحل الحكم الأندلسي.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_hist_20_737305",
    "title": "حضارة العرب في الجاهلية والإسلام",
    "author": "غوستاف لوبون — ترجمة عادل زعيتر",
    "lang": "ar",
    "cat": "history_thought",
    "query": "حضارة العرب في الجاهلية والإسلام غوستاف لوبون — ترجمة عادل زعيتر",
    "tags": [
      "history thought",
      "غوستاف لوبون",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "غوستاف لوبون",
      "عربي"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 96,
    "desc": "شهادة تاريخية شهيرة للمؤرخ الفرنسي عن الإنجاز العلمي والحضاري العربي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_hist_21_651768",
    "title": "أثر العرب العلمي في الحضارة الأوروبية",
    "author": "زيغريد هونكه — شمس الله تسطع على الغرب",
    "lang": "ar",
    "cat": "history_thought",
    "query": "أثر العرب العلمي في الحضارة الأوروبية زيغريد هونكه — شمس الله تسطع على الغرب",
    "tags": [
      "history thought",
      "زيغريد هونكه",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "زيغريد هونكه",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 97,
    "desc": "الكتاب الشهير الذي يوثق انتقال العلوم العربية إلى أوروبا.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_hist_22_379418",
    "title": "التاريخ السري للعالم القديم",
    "author": "د. خزعل الماجدي",
    "lang": "ar",
    "cat": "history_thought",
    "query": "التاريخ السري للعالم القديم د. خزعل الماجدي",
    "tags": [
      "history thought",
      "د. خزعل الماجدي",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. خزعل الماجدي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 91,
    "desc": "حفريات فكرية وأسطورية في حضارات الشرق الأدنى القديم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_hist_23_438902",
    "title": "فجر الحضارة المصرية في عصور ما قبل الأسرات",
    "author": "د. سليم حسن",
    "lang": "ar",
    "cat": "history_thought",
    "query": "فجر الحضارة المصرية في عصور ما قبل الأسرات د. سليم حسن",
    "tags": [
      "history thought",
      "د. سليم حسن",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. سليم حسن",
      "عربي"
    ],
    "tone": "deep",
    "pages": 440,
    "fame": 93,
    "desc": "خلاصة أبحاث رائد علم المصريات عن نشأة الدولة والفن المصري القديم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 484
  },
  {
    "id": "cur_hist_24_845690",
    "title": "مأساة الحلاج وصعود الفكر الصوفي",
    "author": "د. طه عبد الرحمن — مختارات فكرية",
    "lang": "ar",
    "cat": "history_thought",
    "query": "مأساة الحلاج وصعود الفكر الصوفي د. طه عبد الرحمن — مختارات فكرية",
    "tags": [
      "history thought",
      "د. طه عبد الرحمن",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. طه عبد الرحمن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "بحث في القيم الأخلاقية والروحية داخل التجربة التاريخية الإسلامية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_hist_25_568534",
    "title": "أعلام الفكر العربي الحديث",
    "author": "حسين مؤنس",
    "lang": "ar",
    "cat": "history_thought",
    "query": "أعلام الفكر العربي الحديث حسين مؤنس",
    "tags": [
      "history thought",
      "حسين مؤنس",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "حسين مؤنس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 300,
    "fame": 90,
    "desc": "بورتريهات تاريخية وأدبية لأبرز مجددي الثقافة العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 330
  },
  {
    "id": "cur_hist_26_757408",
    "title": "أيام العرب في الجاهلية",
    "author": "محمد أحمد جاد المولى",
    "lang": "ar",
    "cat": "history_thought",
    "query": "أيام العرب في الجاهلية محمد أحمد جاد المولى",
    "tags": [
      "history thought",
      "محمد أحمد جاد المولى",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "محمد أحمد جاد المولى",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 92,
    "desc": "تراث الحكاية التاريخية والشجاعة والشعر قبل الإسلام.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_hist_27_303711",
    "title": "الدولة العثمانية: عوامل النهوض وأسباب السقوط",
    "author": "د. علي محمد الصلابي",
    "lang": "ar",
    "cat": "history_thought",
    "query": "الدولة العثمانية: عوامل النهوض وأسباب السقوط د. علي محمد الصلابي",
    "tags": [
      "history thought",
      "د. علي محمد الصلابي",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. علي محمد الصلابي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 580,
    "fame": 93,
    "desc": "سرد تاريخي موسع لتاريخ الخلافة العثمانية وتحولاتها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 638
  },
  {
    "id": "cur_hist_28_419080",
    "title": "صفحات من التاريخ المنسي للأندلس وصقلية",
    "author": "د. محمد عبد الله عنان",
    "lang": "ar",
    "cat": "history_thought",
    "query": "صفحات من التاريخ المنسي للأندلس وصقلية د. محمد عبد الله عنان",
    "tags": [
      "history thought",
      "د. محمد عبد الله عنان",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "د. محمد عبد الله عنان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 92,
    "desc": "دراسات موثقة من رائد مؤرخي الأندلس العرب.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_hist_29_910627",
    "title": "نهاية التاريخ والإنسان الأخير",
    "author": "فرانسيس فوكوياما — مترجم",
    "lang": "ar",
    "cat": "history_thought",
    "query": "نهاية التاريخ والإنسان الأخير فرانسيس فوكوياما — مترجم",
    "tags": [
      "history thought",
      "فرانسيس فوكوياما",
      "عربي"
    ],
    "subCat": "التاريخ والفكر - فلسفة وحضارة",
    "microTags": [
      "history thought",
      "فرانسيس فوكوياما",
      "عربي"
    ],
    "tone": "deep",
    "pages": 430,
    "fame": 92,
    "desc": "عمل فكري مؤثر في فلسفة التاريخ والنظم السياسية الحديثة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 473
  },
  {
    "id": "cur_tech_0_181419",
    "title": "تطوير تطبيقات الويب باستخدام React وTypeScript بالعربية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تطوير تطبيقات الويب باستخدام React وTypeScript بالعربية أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 93,
    "desc": "بناء واجهات ويب تفاعلية حديثة وإدارة الحالة والمكونات القابلة لإعادة الاستخدام.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_tech_1_374700",
    "title": "البرمجة بلغة C++ وبناء الأنظمة بالعربية",
    "author": "د. محمد الدسوقي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "البرمجة بلغة C++ وبناء الأنظمة بالعربية د. محمد الدسوقي",
    "tags": [
      "tech ai",
      "د. محمد الدسوقي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "د. محمد الدسوقي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 92,
    "desc": "أساسيات الذاكرة والمؤشرات وهياكل البيانات باللغة العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_tech_2_173343",
    "title": "مدخل إلى لغة جافا Java والبرمجة الشيئية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "مدخل إلى لغة جافا Java والبرمجة الشيئية أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 350,
    "fame": 91,
    "desc": "تطوير البرمجيات المؤسسية والواجهات بلغة Java من الصفر.",
    "toneLabel": "Balanced",
    "avgMinutes": 385
  },
  {
    "id": "cur_tech_3_664121",
    "title": "تعلّم Git وGitHub وإدارة الإصدارات البرمجية بالعربية",
    "author": "فريق البرمجة العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تعلّم Git وGitHub وإدارة الإصدارات البرمجية بالعربية فريق البرمجة العربية",
    "tags": [
      "tech ai",
      "فريق البرمجة العربية",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "فريق البرمجة العربية",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 94,
    "desc": "دليل عملي للتعاون البرمجي وإدارة الفروع وحل التعارضات.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_tech_4_253917",
    "title": "أساسيات Docker والحاويات ونشر التطبيقات بالعربية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "أساسيات Docker والحاويات ونشر التطبيقات بالعربية أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 91,
    "desc": "بناء بيئات معزولة وتشغيل الخوادم السحابية باحتراف.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_tech_5_386707",
    "title": "البرمجة بلغة PHP وLaravel لبناء الواجهات الخلفية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "البرمجة بلغة PHP وLaravel لبناء الواجهات الخلفية أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 91,
    "desc": "تطوير المواقع وواجهات البرمجة وقواعد البيانات بأسلوب عملي.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_tech_6_593223",
    "title": "بايثون لتحليل البيانات (Pandas & NumPy) بالعربية",
    "author": "منصة علوم البيانات",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "بايثون لتحليل البيانات (Pandas & NumPy) بالعربية منصة علوم البيانات",
    "tags": [
      "tech ai",
      "منصة علوم البيانات",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "منصة علوم البيانات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "تنظيف البيانات وتحليلها واستخراج الرسوم الإحصائية باحتراف.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_tech_7_865252",
    "title": "الرؤية الحاسوبية والشبكات الالتفافية (CNN) بالعربية",
    "author": "مجمع الذكاء الاصطناعي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "الرؤية الحاسوبية والشبكات الالتفافية (CNN) بالعربية مجمع الذكاء الاصطناعي",
    "tags": [
      "tech ai",
      "مجمع الذكاء الاصطناعي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مجمع الذكاء الاصطناعي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "تطبيقات معالجة الصور والتعرف على الوجوه ببايثون.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_tech_8_509175",
    "title": "معالجة اللغات الطبيعية (NLP) والنماذج المحولة Transformers",
    "author": "أكاديمية البيانات",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "معالجة اللغات الطبيعية (NLP) والنماذج المحولة Transformers أكاديمية البيانات",
    "tags": [
      "tech ai",
      "أكاديمية البيانات",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية البيانات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 92,
    "desc": "فهم آليات الانتباه (Attention) والنماذج اللغوية الحديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_tech_9_760728",
    "title": "أساسيات الحوسبة السحابية وهندسة الخوادم (AWS / Cloud)",
    "author": "مبادرات التقنية العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "أساسيات الحوسبة السحابية وهندسة الخوادم (AWS / Cloud) مبادرات التقنية العربية",
    "tags": [
      "tech ai",
      "مبادرات التقنية العربية",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مبادرات التقنية العربية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 90,
    "desc": "تصميم البنية التحتية القابلة للتوسع وإدارة الموارد السحابية.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_tech_10_510095",
    "title": "مبادئ هندسة البرمجيات وتصميم الأنظمة النظيفة",
    "author": "ترجمة مجتمع المبرمجين",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "مبادئ هندسة البرمجيات وتصميم الأنظمة النظيفة ترجمة مجتمع المبرمجين",
    "tags": [
      "tech ai",
      "ترجمة مجتمع المبرمجين",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "ترجمة مجتمع المبرمجين",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 94,
    "desc": "مبادئ SOLID وفصل المسؤوليات واختبار الوحدات البرمجية.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_tech_11_860326",
    "title": "أمن التطبيقات واختبار الاختراق الأخلاقي بالعربية",
    "author": "إبراهيم حجازي — دليل الأمن السيبراني",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "أمن التطبيقات واختبار الاختراق الأخلاقي بالعربية إبراهيم حجازي — دليل الأمن السيبراني",
    "tags": [
      "tech ai",
      "إبراهيم حجازي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "إبراهيم حجازي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 95,
    "desc": "شرح ثغرات OWASP Top 10 وحماية المواقع والشبكات.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_tech_12_549761",
    "title": "تشفير البيانات وأمن المعلومات من الصفر",
    "author": "مكتبة الأمن الرقمي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تشفير البيانات وأمن المعلومات من الصفر مكتبة الأمن الرقمي",
    "tags": [
      "tech ai",
      "مكتبة الأمن الرقمي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مكتبة الأمن الرقمي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 90,
    "desc": "فهم التعمية المتماثلة وغير المتماثلة والتوقيع الرقمي والشهادات.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_tech_13_189059",
    "title": "مقدمة في هندسة قواعد البيانات العلائقية وPostgreSQL",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "مقدمة في هندسة قواعد البيانات العلائقية وPostgreSQL أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 300,
    "fame": 92,
    "desc": "تصميم الجداول والفهارس والاستعلامات المعقدة وتحسين الأداء.",
    "toneLabel": "Balanced",
    "avgMinutes": 330
  },
  {
    "id": "cur_tech_14_171472",
    "title": "NoSQL وMongoDB لبناء التطبيقات المرنة بالعربية",
    "author": "مجتمع الويب العربي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "NoSQL وMongoDB لبناء التطبيقات المرنة بالعربية مجتمع الويب العربي",
    "tags": [
      "tech ai",
      "مجتمع الويب العربي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مجتمع الويب العربي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 89,
    "desc": "إدارة البيانات الوثائقية وبناء واجهات REST وGraphQL.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_tech_15_717440",
    "title": "بناء تطبيقات الجوال العابرة للمنصات بـ Flutter وDart",
    "author": "سلسلة مطوري العرب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "بناء تطبيقات الجوال العابرة للمنصات بـ Flutter وDart سلسلة مطوري العرب",
    "tags": [
      "tech ai",
      "سلسلة مطوري العرب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "سلسلة مطوري العرب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 94,
    "desc": "تصميم واجهات جميلة وسلسة لأندرويد وآيفون بشيفرة واحدة.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_tech_16_437180",
    "title": "مدخل إلى إنترنت الأشياء (IoT) والأنظمة المدمجة",
    "author": "مكتبة الهندسة الإلكترونية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "مدخل إلى إنترنت الأشياء (IoT) والأنظمة المدمجة مكتبة الهندسة الإلكترونية",
    "tags": [
      "tech ai",
      "مكتبة الهندسة الإلكتروني",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مكتبة الهندسة الإلكتروني",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 88,
    "desc": "توصيل المستشعرات والمتحكمات الدقيقة بالسحابة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_tech_17_442181",
    "title": "أساسيات نظم التشغيل ومعمارية الحاسوب بالعربية",
    "author": "مراجع علوم الحاسب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "أساسيات نظم التشغيل ومعمارية الحاسوب بالعربية مراجع علوم الحاسب",
    "tags": [
      "tech ai",
      "مراجع علوم الحاسب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مراجع علوم الحاسب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 91,
    "desc": "فهم العمليات والخيوط وإدارة الذاكرة والمعالج.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_tech_18_820250",
    "title": "الرياضيات المنفصلة والجبر الخطي للذكاء الاصطناعي بالعربية",
    "author": "د. طارق العلي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "الرياضيات المنفصلة والجبر الخطي للذكاء الاصطناعي بالعربية د. طارق العلي",
    "tags": [
      "tech ai",
      "د. طارق العلي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "د. طارق العلي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 92,
    "desc": "الأساس الرياضي الحقيقي للمصفوفات والاحتمالات والمنطق البرمجي.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_tech_19_871845",
    "title": "تعلّم HTML5 وCSS3 وتصميم المواقع المتجاوبة من الصفر",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تعلّم HTML5 وCSS3 وتصميم المواقع المتجاوبة من الصفر أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 96,
    "desc": "أول خطوة عملية لإتقان تصميم صفحات الويب المتوافقة مع الهواتف.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_tech_20_640017",
    "title": "بناء واجهات برمجة التطبيقات (REST APIs) باحترافية",
    "author": "مطورو الويب العرب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "بناء واجهات برمجة التطبيقات (REST APIs) باحترافية مطورو الويب العرب",
    "tags": [
      "tech ai",
      "مطورو الويب العرب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مطورو الويب العرب",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 90,
    "desc": "التوثيق والمصادقة وحماية النقاط الطرفية في الباك إند.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_tech_21_265999",
    "title": "الخوارزميات الجينية والشبكات العصبية المبسطة",
    "author": "د. إياد قنيبي — مقدمات رقمية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "الخوارزميات الجينية والشبكات العصبية المبسطة د. إياد قنيبي — مقدمات رقمية",
    "tags": [
      "tech ai",
      "د. إياد قنيبي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "د. إياد قنيبي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 88,
    "desc": "تطبيقات ذكية للبحث والتحسين والتعلم الآلي.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_tech_22_306690",
    "title": "مبادئ تجربة المستخدم وتصميم الواجهات (UI/UX) بالعربية",
    "author": "أكاديمية حسوب",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "مبادئ تجربة المستخدم وتصميم الواجهات (UI/UX) بالعربية أكاديمية حسوب",
    "tags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "أكاديمية حسوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 94,
    "desc": "تطوير واجهات مريحة وسهلة الفهم مبنية على دراسة سلوك المستخدم.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_tech_23_459835",
    "title": "البرمجة بلغة Go للخدمات الموزعة عالية الأداء",
    "author": "سلسلة الأنظمة الحديثة",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "البرمجة بلغة Go للخدمات الموزعة عالية الأداء سلسلة الأنظمة الحديثة",
    "tags": [
      "tech ai",
      "سلسلة الأنظمة الحديثة",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "سلسلة الأنظمة الحديثة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 89,
    "desc": "الكتابة المتزامنة (Concurrency) وبناء الخدمات المصغرة بسرعة فائقة.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_tech_24_187608",
    "title": "البرمجة بلغة Rust والذاكرة الآمنة بالعربية",
    "author": "مجتمع الأنظمة الآمنة",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "البرمجة بلغة Rust والذاكرة الآمنة بالعربية مجتمع الأنظمة الآمنة",
    "tags": [
      "tech ai",
      "مجتمع الأنظمة الآمنة",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مجتمع الأنظمة الآمنة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 88,
    "desc": "مقدمة لتجنب أخطاء الذاكرة وبناء أدوات سطر أوامر فائقة السرعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_tech_25_199604",
    "title": "بايثون لأتمتة المهام المكتبية وجمع البيانات (Web Scraping)",
    "author": "ترجمة المجتمع التقني",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "بايثون لأتمتة المهام المكتبية وجمع البيانات (Web Scraping) ترجمة المجتمع التقني",
    "tags": [
      "tech ai",
      "ترجمة المجتمع التقني",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "ترجمة المجتمع التقني",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "استغلال بايثون لأتمتة الملفات والتقارير والمهام اليومية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_tech_26_314474",
    "title": "أساسيات تعلم الآلة باستخدام Scikit-Learn بالعربية",
    "author": "فريق علوم البيانات",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "أساسيات تعلم الآلة باستخدام Scikit-Learn بالعربية فريق علوم البيانات",
    "tags": [
      "tech ai",
      "فريق علوم البيانات",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "فريق علوم البيانات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 91,
    "desc": "بناء نماذج التصنيف والانحدار وتقييم دقتها بالأمثلة.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_tech_27_741253",
    "title": "المترجمات ولغات البرمجة: كيف يفهم الحاسوب الكود؟",
    "author": "مناهج علوم الحاسب العربية",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "المترجمات ولغات البرمجة: كيف يفهم الحاسوب الكود؟ مناهج علوم الحاسب العربية",
    "tags": [
      "tech ai",
      "مناهج علوم الحاسب العربي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مناهج علوم الحاسب العربي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 88,
    "desc": "رحلة من التحليل المعجمي إلى توليد الشيفرة التنفيذية.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_tech_28_941250",
    "title": "تصميم قواعد البيانات الموزعة والأنظمة السريعة",
    "author": "ترجمة هندسة البرمجيات",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "تصميم قواعد البيانات الموزعة والأنظمة السريعة ترجمة هندسة البرمجيات",
    "tags": [
      "tech ai",
      "ترجمة هندسة البرمجيات",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "ترجمة هندسة البرمجيات",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 90,
    "desc": "التقسيم والنسخ المتماثل والتخزين المؤقت Cache في المواقع الكبرى.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_tech_29_540225",
    "title": "دليل اختبار البرمجيات وضمان الجودة (QA Testing)",
    "author": "مجتمع الاختبار العربي",
    "lang": "ar",
    "cat": "tech_ai",
    "query": "دليل اختبار البرمجيات وضمان الجودة (QA Testing) مجتمع الاختبار العربي",
    "tags": [
      "tech ai",
      "مجتمع الاختبار العربي",
      "عربي"
    ],
    "subCat": "البرمجة والذكاء - هندسة برمجيات",
    "microTags": [
      "tech ai",
      "مجتمع الاختبار العربي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 89,
    "desc": "الاختبارات الآلية والوحدوية والتكاملية لضمان خلو التطبيقات من الأخطاء.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_comi_0_894331",
    "title": "لاكي لوك — مغامرات راعي البقر السريع بالعربية",
    "author": "موريس — رينيه جوسيني",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "لاكي لوك — مغامرات راعي البقر السريع بالعربية موريس — رينيه جوسيني",
    "tags": [
      "comics manga",
      "موريس",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "موريس",
      "عربي"
    ],
    "tone": "light",
    "pages": 96,
    "fame": 95,
    "desc": "مغامرات لاكي لوك الفكاهية الشهيرة في الغرب المتوحش ضد آل دالتون.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 43,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_1_665253",
    "title": "أستريكس الغالي — القرية التي لا تُقهر",
    "author": "ألبير أوديرزو — رينيه جوسيني",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "أستريكس الغالي — القرية التي لا تُقهر ألبير أوديرزو — رينيه جوسيني",
    "tags": [
      "comics manga",
      "ألبير أوديرزو",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "ألبير أوديرزو",
      "عربي"
    ],
    "tone": "light",
    "pages": 88,
    "fame": 95,
    "desc": "روائع الكوميكس الأوروبية الكلاسيكية بروح الدعابة والمغامرة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 39,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_2_522909",
    "title": "العم دهب: حياة وأوقات سكروج ماكدك",
    "author": "دون روزا",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "العم دهب: حياة وأوقات سكروج ماكدك دون روزا",
    "tags": [
      "comics manga",
      "دون روزا",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "دون روزا",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 96,
    "desc": "الملحمة المصورة الحائزة على جائزة آيزنر عن رحلة العم دهب الأسطورية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 108,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_3_188909",
    "title": "هجوم العمالقة — المجلد الأول بالعربية",
    "author": "هاجيمي إيساياما",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "هجوم العمالقة — المجلد الأول بالعربية هاجيمي إيساياما",
    "tags": [
      "comics manga",
      "هاجيمي إيساياما",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "هاجيمي إيساياما",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 98,
    "desc": "بداية الملحمة اليابانية الأبرز خلف الأسوار وصراع البقاء.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_4_454632",
    "title": "مذكرة الموت (Death Note) — المجلد الأول بالعربية",
    "author": "تسوجومي أوبا — تاكيشي أوباتا",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "مذكرة الموت (Death Note) — المجلد الأول بالعربية تسوجومي أوبا — تاكيشي أوباتا",
    "tags": [
      "comics manga",
      "تسوجومي أوبا",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "تسوجومي أوبا",
      "عربي"
    ],
    "tone": "light",
    "pages": 200,
    "fame": 98,
    "desc": "الصراع الذهني العبقري بين لايت ياجامي والمحقق الغامض إل.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 90,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_5_882686",
    "title": "دراغون بول — بداية رحلة الكرات السبع بالعربية",
    "author": "أكيرا تورياما",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "دراغون بول — بداية رحلة الكرات السبع بالعربية أكيرا تورياما",
    "tags": [
      "comics manga",
      "أكيرا تورياما",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "أكيرا تورياما",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 97,
    "desc": "انطلاقة سون غوكو الأسطورية في البحث عن كرات التنين.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_6_163818",
    "title": "المحقق كونان — الملفات الأولى بالعربية",
    "author": "غوشو أوياما",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "المحقق كونان — الملفات الأولى بالعربية غوشو أوياما",
    "tags": [
      "comics manga",
      "غوشو أوياما",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "غوشو أوياما",
      "عربي"
    ],
    "tone": "light",
    "pages": 188,
    "fame": 97,
    "desc": "بداية تحول شينتشي كودو وأذكى ألغاز الجريمة والتحقيق المصورة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 84,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_7_961968",
    "title": "قاتل الشياطين (Demon Slayer) — المجلد الأول بالعربية",
    "author": "كويوهارو غوتوغي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "قاتل الشياطين (Demon Slayer) — المجلد الأول بالعربية كويوهارو غوتوغي",
    "tags": [
      "comics manga",
      "كويوهارو غوتوغي",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "كويوهارو غوتوغي",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 95,
    "desc": "رحلة تانجيرو وإنقاذ شقيقته في عالم قاتلي الشياطين.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_8_262533",
    "title": "جوجوتسو كايسن — المجلد الأول بالعربية",
    "author": "غيجي أكوتامي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "جوجوتسو كايسن — المجلد الأول بالعربية غيجي أكوتامي",
    "tags": [
      "comics manga",
      "غيجي أكوتامي",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "غيجي أكوتامي",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 94,
    "desc": "بداية عالم السحرة واللعنات ومغامرات يوجي إيتادوري.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_9_752470",
    "title": "بليتش (Bleach) — المجلد الأول بالعربية",
    "author": "تايت كوبو",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "بليتش (Bleach) — المجلد الأول بالعربية تايت كوبو",
    "tags": [
      "comics manga",
      "تايت كوبو",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "تايت كوبو",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 94,
    "desc": "لقاء إيتشيغو كوروساكي بعالم الأرواح وانطلاق القوى القتالية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_10_595113",
    "title": "القناص (Hunter × Hunter) — اختبار الصيادين بالعربية",
    "author": "يوشيهيرو توغاشي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "القناص (Hunter × Hunter) — اختبار الصيادين بالعربية يوشيهيرو توغاشي",
    "tags": [
      "comics manga",
      "يوشيهيرو توغاشي",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "يوشيهيرو توغاشي",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 97,
    "desc": "رحلة غون فريكس وأصدقائه في أخطر اختبار صيادين بالعالم.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_11_126731",
    "title": "فول ميتال ألكيميست — الخيميائي الفولاذي بالعربية",
    "author": "هيرومو أراكاوا",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "فول ميتال ألكيميست — الخيميائي الفولاذي بالعربية هيرومو أراكاوا",
    "tags": [
      "comics manga",
      "هيرومو أراكاوا",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "هيرومو أراكاوا",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 96,
    "desc": "رحلة الشقيقين إدوارد وألفونس إلريك للبحث عن حجر الفلاسفة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_12_603140",
    "title": "مجلة سمير — أرشيف الكوميكس العربية الذهبية",
    "author": "دار الهلال — أرشيف المجلات",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "مجلة سمير — أرشيف الكوميكس العربية الذهبية دار الهلال — أرشيف المجلات",
    "tags": [
      "comics manga",
      "دار الهلال",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "دار الهلال",
      "عربي"
    ],
    "tone": "light",
    "pages": 110,
    "fame": 92,
    "desc": "مختارات من أشهر أعداد مجلة سمير والقصص المصورة الكلاسيكية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 49,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_13_283551",
    "title": "مجلة باسم — أرشيف القصص المصورة",
    "author": "الأرشيف العربي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "مجلة باسم — أرشيف القصص المصورة الأرشيف العربي",
    "tags": [
      "comics manga",
      "الأرشيف العربي",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "الأرشيف العربي",
      "عربي"
    ],
    "tone": "light",
    "pages": 96,
    "fame": 90,
    "desc": "حكايات مصورة ومغامرات عائلية تربت عليها أجيال عربية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 43,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_14_978411",
    "title": "ديدبول: القاتل المهرج — أعداد مترجمة بالعربية",
    "author": "مارفل كوميكس بالعربية",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "ديدبول: القاتل المهرج — أعداد مترجمة بالعربية مارفل كوميكس بالعربية",
    "tags": [
      "comics manga",
      "مارفل كوميكس بالعربية",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "مارفل كوميكس بالعربية",
      "عربي"
    ],
    "tone": "light",
    "pages": 128,
    "fame": 93,
    "desc": "سلسلة الكوميكس الكوميدية والقتالية الأشهر لشخصية ديدبول.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 57,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_15_630662",
    "title": "إكس من (X-Men): أيام المستقبل الماضي بالعربية",
    "author": "كريس كليرمونت — جون بيرن",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "إكس من (X-Men): أيام المستقبل الماضي بالعربية كريس كليرمونت — جون بيرن",
    "tags": [
      "comics manga",
      "كريس كليرمونت",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "كريس كليرمونت",
      "عربي"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 94,
    "desc": "أشهر ملحمة مصورة لرجال إكس وصراع التحيز والمستقبل.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 64,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_16_333121",
    "title": "أيرون مان: شيطان في الزجاجة بالعربية",
    "author": "ديفيد ميشيليني — بوب لايتون",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "أيرون مان: شيطان في الزجاجة بالعربية ديفيد ميشيليني — بوب لايتون",
    "tags": [
      "comics manga",
      "ديفيد ميشيليني",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "ديفيد ميشيليني",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 92,
    "desc": "القصة الكلاسيكية العميقة لتوني ستارك ومواجهة التحديات الشخصية.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 72,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_17_540316",
    "title": "كابتن أمريكا: جندي الشتاء بالعربية",
    "author": "إد بروبيكر",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "كابتن أمريكا: جندي الشتاء بالعربية إد بروبيكر",
    "tags": [
      "comics manga",
      "إد بروبيكر",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "إد بروبيكر",
      "عربي"
    ],
    "tone": "light",
    "pages": 192,
    "fame": 94,
    "desc": "عودة غامضة من الماضي في أحد أفضل خطوط قصص مارفل المصورة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 86,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_18_908091",
    "title": "هالك: كوكب هالك (Planet Hulk) بالعربية",
    "author": "جريج باك",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "هالك: كوكب هالك (Planet Hulk) بالعربية جريج باك",
    "tags": [
      "comics manga",
      "جريج باك",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "جريج باك",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 94,
    "desc": "ملحمة نفي بروس بانر إلى كوكب ساكار وصراعه كبطل مصارع.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 108,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_19_768633",
    "title": "ثور: جزار الآلهة بالعربية",
    "author": "جيسون آرون — إساد ريبيك",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "ثور: جزار الآلهة بالعربية جيسون آرون — إساد ريبيك",
    "tags": [
      "comics manga",
      "جيسون آرون",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "جيسون آرون",
      "عربي"
    ],
    "tone": "light",
    "pages": 176,
    "fame": 95,
    "desc": "ملحمة بصرية مذهلة تمتد عبر العصور في عوالم أسغارد.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 79,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_20_286058",
    "title": "ديرديفيل: ولد من جديد (Born Again) بالعربية",
    "author": "فرانك ميلر — ديفيد مازوكيلي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "ديرديفيل: ولد من جديد (Born Again) بالعربية فرانك ميلر — ديفيد مازوكيلي",
    "tags": [
      "comics manga",
      "فرانك ميلر",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "فرانك ميلر",
      "عربي"
    ],
    "tone": "light",
    "pages": 176,
    "fame": 95,
    "desc": "تحفة درامية مظلمة عن سقوط مات موردوك وعودته من جديد.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 79,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_21_323926",
    "title": "فارس القمر (Moon Knight): من الموت بالعربية",
    "author": "وارن إيليس",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "فارس القمر (Moon Knight): من الموت بالعربية وارن إيليس",
    "tags": [
      "comics manga",
      "وارن إيليس",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "وارن إيليس",
      "عربي"
    ],
    "tone": "light",
    "pages": 128,
    "fame": 91,
    "desc": "تحقيقات غامضة وأسلوب بصري خاطف في شوارع نيويورك.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 57,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_22_694037",
    "title": "دكتور سترينج: القسم (The Oath) بالعربية",
    "author": "برايان ك. فون",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "دكتور سترينج: القسم (The Oath) بالعربية برايان ك. فون",
    "tags": [
      "comics manga",
      "برايان ك. فون",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "برايان ك. فون",
      "عربي"
    ],
    "tone": "light",
    "pages": 136,
    "fame": 91,
    "desc": "مغامرة سحرية ذكية للطبيب ستيفن سترينج بين العلم والسحر.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 61,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_23_534229",
    "title": "فرقة العدالة: برج بابل (Tower of Babel) بالعربية",
    "author": "مارك وايد",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "فرقة العدالة: برج بابل (Tower of Babel) بالعربية مارك وايد",
    "tags": [
      "comics manga",
      "مارك وايد",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "مارك وايد",
      "عربي"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 94,
    "desc": "عندما تقع خطط باتمان الاحتياطية ضد أصدقائه في الأيدي الخطأ.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 64,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_24_726598",
    "title": "باتمان: هاش (Batman: Hush) بالعربية",
    "author": "جيف لوب — جيم لي",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "باتمان: هاش (Batman: Hush) بالعربية جيف لوب — جيم لي",
    "tags": [
      "comics manga",
      "جيف لوب",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "جيف لوب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 288,
    "fame": 97,
    "desc": "لغز بوليسي ضخم يجمع كل حلفاء وأعداء فارس الظلام في جوثام.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 129,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_25_449038",
    "title": "باتمان: محكمة البوم (Court of Owls) بالعربية",
    "author": "سكوت سنايدر — جريج كابولو",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "باتمان: محكمة البوم (Court of Owls) بالعربية سكوت سنايدر — جريج كابولو",
    "tags": [
      "comics manga",
      "سكوت سنايدر",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "سكوت سنايدر",
      "عربي"
    ],
    "tone": "light",
    "pages": 176,
    "fame": 97,
    "desc": "الاكتشاف المرعب لمنظمة سرية تحكم جوثام من الظلال.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 79,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_26_539724",
    "title": "باتمان: المزحة القاتلة (The Killing Joke) بالعربية",
    "author": "آلان مور — برايان بولاند",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "باتمان: المزحة القاتلة (The Killing Joke) بالعربية آلان مور — برايان بولاند",
    "tags": [
      "comics manga",
      "آلان مور",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "آلان مور",
      "عربي"
    ],
    "tone": "light",
    "pages": 64,
    "fame": 98,
    "desc": "الرواية المصورة الأشهر في علاقة باتمان والجوكر.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 35,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_27_615114",
    "title": "سبايدرمان الأزرق (Spider-Man: Blue) بالعربية",
    "author": "جيف لوب — تيم سيل",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "سبايدرمان الأزرق (Spider-Man: Blue) بالعربية جيف لوب — تيم سيل",
    "tags": [
      "comics manga",
      "جيف لوب",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "جيف لوب",
      "عربي"
    ],
    "tone": "light",
    "pages": 144,
    "fame": 93,
    "desc": "حكاية إنسانية شفيفة وعاطفية من ذكريات بيتر باركر المبكرة.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 64,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_28_227206",
    "title": "نايت وينج: قفزة في الضوء بالعربية",
    "author": "توم تايلور — برونو ريدوندو",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "نايت وينج: قفزة في الضوء بالعربية توم تايلور — برونو ريدوندو",
    "tags": [
      "comics manga",
      "توم تايلور",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "توم تايلور",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 93,
    "desc": "سلسلة كوميكس حديثة حائزة على الجوائز لـ ديك جرايسون في بلادهيفن.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 72,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_comi_29_755004",
    "title": "سولو ليفيلينج (Solo Leveling) — الويبتون المصور بالعربية",
    "author": "تشوغونغ — دبو (ريد آيس)",
    "lang": "ar",
    "cat": "comics_manga",
    "query": "سولو ليفيلينج (Solo Leveling) — الويبتون المصور بالعربية تشوغونغ — دبو (ريد آيس)",
    "tags": [
      "comics manga",
      "تشوغونغ",
      "عربي"
    ],
    "subCat": "كوميكس عربي - مارفل ودي سي",
    "microTags": [
      "comics manga",
      "تشوغونغ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 99,
    "desc": "الأشهر عالمياً في الويبتون الكوري عن صعود أضعف صياد في العالم.",
    "toneLabel": "Fast & Visual",
    "avgMinutes": 99,
    "isComic": true,
    "format": "cbz"
  },
  {
    "id": "cur_isla_0_994497",
    "title": "تفسير السعدي — تيسير الكريم الرحمن",
    "author": "الشيخ عبد الرحمن بن ناصر السعدي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "تفسير السعدي — تيسير الكريم الرحمن الشيخ عبد الرحمن بن ناصر السعدي",
    "tags": [
      "islamic heritage",
      "الشيخ عبد الرحمن بن ناصر",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الشيخ عبد الرحمن بن ناصر",
      "عربي"
    ],
    "tone": "deep",
    "pages": 980,
    "fame": 98,
    "desc": "أيسر وأوضح كتب التفسير المعاصرة وأجمعها للهدايات والإيمانيات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1078
  },
  {
    "id": "cur_isla_1_654219",
    "title": "تفسير الجلالين (الميسّر المختصر)",
    "author": "جلال الدين المحلي — جلال الدين السيوطي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "تفسير الجلالين (الميسّر المختصر) جلال الدين المحلي — جلال الدين السيوطي",
    "tags": [
      "islamic heritage",
      "جلال الدين المحلي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "جلال الدين المحلي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 96,
    "desc": "أوجز وأشهر تفسير كلاسيكي معتمد لحفظ القرآن وفهم معانيه.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_isla_2_977726",
    "title": "أيسر التفاسير لكلام العلي الكبير",
    "author": "أبو بكر جابر الجزائري",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "أيسر التفاسير لكلام العلي الكبير أبو بكر جابر الجزائري",
    "tags": [
      "islamic heritage",
      "أبو بكر جابر الجزائري",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "أبو بكر جابر الجزائري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 1400,
    "fame": 95,
    "desc": "شرح واضح ومباشر لكل آية مع معاني الكلمات وهداياتها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1540
  },
  {
    "id": "cur_isla_3_168626",
    "title": "التفسير الميسر — مجمع الملك فهد",
    "author": "نخبة من علماء التفسير",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "التفسير الميسر — مجمع الملك فهد نخبة من علماء التفسير",
    "tags": [
      "islamic heritage",
      "نخبة من علماء التفسير",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "نخبة من علماء التفسير",
      "عربي"
    ],
    "tone": "deep",
    "pages": 610,
    "fame": 97,
    "desc": "عبارة موجزة وواضحة للمعنى العام للآيات بإشراف علمي موثق.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 671
  },
  {
    "id": "cur_isla_4_346350",
    "title": "أسباب النزول",
    "author": "الإمام أبو الحسن الواحدي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "أسباب النزول الإمام أبو الحسن الواحدي",
    "tags": [
      "islamic heritage",
      "الإمام أبو الحسن الواحدي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام أبو الحسن الواحدي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 94,
    "desc": "أقدم وأشهر مصنف في معرفة مناسبات ووقائع نزول الآيات القرآنية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_isla_5_511314",
    "title": "الإتقان في علوم القرآن",
    "author": "الإمام جلال الدين السيوطي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الإتقان في علوم القرآن الإمام جلال الدين السيوطي",
    "tags": [
      "islamic heritage",
      "الإمام جلال الدين السيوط",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام جلال الدين السيوط",
      "عربي"
    ],
    "tone": "deep",
    "pages": 960,
    "fame": 96,
    "desc": "الموسوعة الشاملة الأولى في علوم القرآن وتاريخ الجمع والتفسير.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1056
  },
  {
    "id": "cur_isla_6_662905",
    "title": "البرهان في علوم القرآن",
    "author": "الإمام بدر الدين الزركشي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "البرهان في علوم القرآن الإمام بدر الدين الزركشي",
    "tags": [
      "islamic heritage",
      "الإمام بدر الدين الزركشي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام بدر الدين الزركشي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 890,
    "fame": 94,
    "desc": "مرجع تأسيسي رفيع في وجوه الإعجاز والبلاغة والتفسير.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 979
  },
  {
    "id": "cur_isla_7_776010",
    "title": "هذا الحبيب محمد صلى الله عليه وسلم يا محب",
    "author": "أبو بكر جابر الجزائري",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "هذا الحبيب محمد صلى الله عليه وسلم يا محب أبو بكر جابر الجزائري",
    "tags": [
      "islamic heritage",
      "أبو بكر جابر الجزائري",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "أبو بكر جابر الجزائري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 95,
    "desc": "سرد عاطفي وأدبي مؤثر لمواقف السيرة النبوية والدروس المستفادة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_isla_8_389179",
    "title": "الشمائل المحمدية",
    "author": "الإمام أبو عيسى الترمذي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الشمائل المحمدية الإمام أبو عيسى الترمذي",
    "tags": [
      "islamic heritage",
      "الإمام أبو عيسى الترمذي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام أبو عيسى الترمذي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 97,
    "desc": "توثيق مأثور لصفات النبي الكريم وأخلاقه وهديه اليومي.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_isla_9_749995",
    "title": "زاد المعاد في هدي خير العباد (مختصر)",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "زاد المعاد في هدي خير العباد (مختصر) ابن قيم الجوزية",
    "tags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "tone": "deep",
    "pages": 680,
    "fame": 96,
    "desc": "كتاب يجمع بين السيرة والفقه والأخلاق والطب النبوي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 748
  },
  {
    "id": "cur_isla_10_838142",
    "title": "الرسالة للشافعي — أصول الفقه",
    "author": "الإمام محمد بن إدريس الشافعي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الرسالة للشافعي — أصول الفقه الإمام محمد بن إدريس الشافعي",
    "tags": [
      "islamic heritage",
      "الإمام محمد بن إدريس الش",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام محمد بن إدريس الش",
      "عربي"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 95,
    "desc": "أول كتاب مؤلف في علم أصول الفقه ومناهج الاستنباط الشرعي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_isla_11_821764",
    "title": "الموافقات في أصول الشريعة (مختارات)",
    "author": "الإمام أبو إسحاق الشاطبي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الموافقات في أصول الشريعة (مختارات) الإمام أبو إسحاق الشاطبي",
    "tags": [
      "islamic heritage",
      "الإمام أبو إسحاق الشاطبي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام أبو إسحاق الشاطبي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 720,
    "fame": 95,
    "desc": "قمة التأصيل لمقاصد الشريعة الإسلامية ومصالح العباد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 792
  },
  {
    "id": "cur_isla_12_689563",
    "title": "قواعد الأحكام في مصالح الأنام",
    "author": "العز بن عبد السلام",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "قواعد الأحكام في مصالح الأنام العز بن عبد السلام",
    "tags": [
      "islamic heritage",
      "العز بن عبد السلام",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "العز بن عبد السلام",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 93,
    "desc": "تأصيل عميق لمقاصد الشريعة في جلب المصالح ودرء المفاسد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_isla_13_657148",
    "title": "الفوائد",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الفوائد ابن قيم الجوزية",
    "tags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 97,
    "desc": "درر إيمانية ولغوية وفكرية قصيرة في التدبر وتزكية القلب.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_isla_14_813688",
    "title": "الوابل الصيب من الكلم الطيب",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الوابل الصيب من الكلم الطيب ابن قيم الجوزية",
    "tags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 95,
    "desc": "أثر الذكر والعبادة في طمأنينة القلب وسلامة السلوك.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_isla_15_996745",
    "title": "عدة الصابرين وذخيرة الشاكرين",
    "author": "ابن قيم الجوزية",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "عدة الصابرين وذخيرة الشاكرين ابن قيم الجوزية",
    "tags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن قيم الجوزية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 94,
    "desc": "تأصيل عملي لفضيلة الصبر والشكر في مواجهة تقلبات الحياة.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_isla_16_189936",
    "title": "رسالة المسترشدين",
    "author": "الحارث المحاسبي — تحقيق عبد الفتاح أبو غدة",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "رسالة المسترشدين الحارث المحاسبي — تحقيق عبد الفتاح أبو غدة",
    "tags": [
      "islamic heritage",
      "الحارث المحاسبي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الحارث المحاسبي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 93,
    "desc": "من أقدم وأصفى رسائل التربية الروحية ومحاسبة النفس.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_isla_17_696913",
    "title": "الأذكار المنتخبة من كلام سيد الأبرار",
    "author": "الإمام النووي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الأذكار المنتخبة من كلام سيد الأبرار الإمام النووي",
    "tags": [
      "islamic heritage",
      "الإمام النووي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام النووي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 98,
    "desc": "الكتاب المعتمد لأدعية وأذكار اليوم والليلة والمناسبات.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_isla_18_719752",
    "title": "تذكرة السامع والمتكلم في أدب العالم والمتعلم",
    "author": "ابن جماعة الكناني",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "تذكرة السامع والمتكلم في أدب العالم والمتعلم ابن جماعة الكناني",
    "tags": [
      "islamic heritage",
      "ابن جماعة الكناني",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن جماعة الكناني",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 93,
    "desc": "آداب طلب العلم والمعلم والطالب في التراث التربوي الإسلامي.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_isla_19_918696",
    "title": "جامع العلوم والحكم في شرح خمسين حديثاً",
    "author": "ابن رجب الحنبلي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "جامع العلوم والحكم في شرح خمسين حديثاً ابن رجب الحنبلي",
    "tags": [
      "islamic heritage",
      "ابن رجب الحنبلي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن رجب الحنبلي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 780,
    "fame": 97,
    "desc": "أعظم شروح جوامع الكلم والأربعين النووية في العقيدة والأخلاق.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 858
  },
  {
    "id": "cur_isla_20_180464",
    "title": "حلية طالب العلم",
    "author": "الشيخ بكر أبو زيد",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "حلية طالب العلم الشيخ بكر أبو زيد",
    "tags": [
      "islamic heritage",
      "الشيخ بكر أبو زيد",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الشيخ بكر أبو زيد",
      "عربي"
    ],
    "tone": "light",
    "pages": 140,
    "fame": 96,
    "desc": "رسالة مركزة في أخلاقيات الباحث وطالب العلم المنهجي.",
    "toneLabel": "Balanced",
    "avgMinutes": 154
  },
  {
    "id": "cur_isla_21_619474",
    "title": "الإسلام يتحدى — مدخل علمي للإيمان",
    "author": "وحيد الدين خان",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الإسلام يتحدى — مدخل علمي للإيمان وحيد الدين خان",
    "tags": [
      "islamic heritage",
      "وحيد الدين خان",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "وحيد الدين خان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 94,
    "desc": "حوار فكري رصين يربط بين الحقائق العلمية الكونية والإيمان.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_isla_22_829149",
    "title": "الطريق إلى مكة",
    "author": "محمد أسد (ليوبولد فايس)",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الطريق إلى مكة محمد أسد (ليوبولد فايس)",
    "tags": [
      "islamic heritage",
      "محمد أسد (ليوبولد فايس)",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "محمد أسد (ليوبولد فايس)",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 96,
    "desc": "رحلة فكرية وروحية رائعة من قلب أوروبا إلى الجزيرة العربية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_isla_23_476570",
    "title": "الإسلام على مفترق الطرق",
    "author": "محمد أسد",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "الإسلام على مفترق الطرق محمد أسد",
    "tags": [
      "islamic heritage",
      "محمد أسد",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "محمد أسد",
      "عربي"
    ],
    "tone": "light",
    "pages": 170,
    "fame": 93,
    "desc": "تشخيص عميق لعلاقة الثقافة الإسلامية بالحضارة الغربية الحديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 187
  },
  {
    "id": "cur_isla_24_572948",
    "title": "خلق المسلم",
    "author": "الشيخ محمد الغزالي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "خلق المسلم الشيخ محمد الغزالي",
    "tags": [
      "islamic heritage",
      "الشيخ محمد الغزالي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الشيخ محمد الغزالي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 96,
    "desc": "كتاب تأسيسي في بناء الأخلاق العملية والصدق والأمانة والعزة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_isla_25_329483",
    "title": "تفسير سورة الفاتحة وقصار السور (الشعراوي)",
    "author": "الشيخ محمد متولي الشعراوي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "تفسير سورة الفاتحة وقصار السور (الشعراوي) الشيخ محمد متولي الشعراوي",
    "tags": [
      "islamic heritage",
      "الشيخ محمد متولي الشعراو",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الشيخ محمد متولي الشعراو",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 95,
    "desc": "خواطر بيانية سلسة مقربة لعموم القراء بأسلوبه المعروف.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_isla_26_765261",
    "title": "قصص الأنبياء",
    "author": "الحافظ ابن كثير",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "قصص الأنبياء الحافظ ابن كثير",
    "tags": [
      "islamic heritage",
      "الحافظ ابن كثير",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الحافظ ابن كثير",
      "عربي"
    ],
    "tone": "deep",
    "pages": 590,
    "fame": 98,
    "desc": "أصح وأشهر مصنف تاريخي لقصص الأنبياء في ضوء القرآن والسنة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 649
  },
  {
    "id": "cur_isla_28_763560",
    "title": "مختصر تاريخ الخلفاء",
    "author": "الإمام جلال الدين السيوطي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "مختصر تاريخ الخلفاء الإمام جلال الدين السيوطي",
    "tags": [
      "islamic heritage",
      "الإمام جلال الدين السيوط",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام جلال الدين السيوط",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 93,
    "desc": "سجل تاريخي جامع لتراجم الخلفاء الراشدين ومن بعدهم.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_isla_29_176682",
    "title": "أسد الغابة في معرفة الصحابة (مختارات)",
    "author": "ابن الأثير الجزري",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "أسد الغابة في معرفة الصحابة (مختارات) ابن الأثير الجزري",
    "tags": [
      "islamic heritage",
      "ابن الأثير الجزري",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "ابن الأثير الجزري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 640,
    "fame": 92,
    "desc": "لمحات من سير الصحابة ومواقفهم في بناء المجتمع الأول.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 704
  },
  {
    "id": "cur_isla_30_272695",
    "title": "التبيان في آداب حملة القرآن",
    "author": "الإمام النووي",
    "lang": "ar",
    "cat": "islamic_heritage",
    "query": "التبيان في آداب حملة القرآن الإمام النووي",
    "tags": [
      "islamic heritage",
      "الإمام النووي",
      "عربي"
    ],
    "subCat": "التزكية والأخلاق والفكر الإسلامي",
    "microTags": [
      "islamic heritage",
      "الإمام النووي",
      "عربي"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 96,
    "desc": "الدليل العملي لآداب قراءة القرآن وحفظه وتدبره.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_scif_0_735043",
    "title": "هاري بوتر وحجر الفيلسوف بالعربية",
    "author": "ج. ك. رولينج",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "هاري بوتر وحجر الفيلسوف بالعربية ج. ك. رولينج",
    "tags": [
      "scifi fantasy",
      "ج. ك. رولينج",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ج. ك. رولينج",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 99,
    "desc": "البداية الساحرة لسلسلة هاري بوتر في مدرسة هوجوورتس.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_scif_1_451776",
    "title": "هاري بوتر وسجين أزكابان بالعربية",
    "author": "ج. ك. رولينج",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "هاري بوتر وسجين أزكابان بالعربية ج. ك. رولينج",
    "tags": [
      "scifi fantasy",
      "ج. ك. رولينج",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ج. ك. رولينج",
      "عربي"
    ],
    "tone": "deep",
    "pages": 430,
    "fame": 98,
    "desc": "من أمتع أجزاء السلسلة المليئة بالأسرار والسفر عبر الزمن.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 473
  },
  {
    "id": "cur_scif_2_972872",
    "title": "لعبة العروش — أغنية الجليد والنار (الجزء الأول)",
    "author": "جورج ر. ر. مارتن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "لعبة العروش — أغنية الجليد والنار (الجزء الأول) جورج ر. ر. مارتن",
    "tags": [
      "scifi fantasy",
      "جورج ر. ر. مارتن",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "جورج ر. ر. مارتن",
      "عربي"
    ],
    "tone": "deep",
    "pages": 840,
    "fame": 99,
    "desc": "الملحمة الفانتازية الأضخم في السياسة والممالك السبع.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 924
  },
  {
    "id": "cur_scif_3_314635",
    "title": "صدام الملوك — أغنية الجليد والنار (الجزء الثاني)",
    "author": "جورج ر. ر. مارتن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "صدام الملوك — أغنية الجليد والنار (الجزء الثاني) جورج ر. ر. مارتن",
    "tags": [
      "scifi fantasy",
      "جورج ر. ر. مارتن",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "جورج ر. ر. مارتن",
      "عربي"
    ],
    "tone": "deep",
    "pages": 920,
    "fame": 96,
    "desc": "توسع الصراع في ويستروس ومفاجآت الفانتازيا الملحمية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 1012
  },
  {
    "id": "cur_scif_4_566317",
    "title": "الغابة المظلمة — ثلاثية الأجسام (الجزء الثاني)",
    "author": "ليو تسي شين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الغابة المظلمة — ثلاثية الأجسام (الجزء الثاني) ليو تسي شين",
    "tags": [
      "scifi fantasy",
      "ليو تسي شين",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ليو تسي شين",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 96,
    "desc": "التصعيد الكوني العبقرى لنظرية الغابة المظلمة في الخيال العلمي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_scif_5_382052",
    "title": "نهاية الموت — ثلاثية الأجسام (الجزء الثالث)",
    "author": "ليو تسي شين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "نهاية الموت — ثلاثية الأجسام (الجزء الثالث) ليو تسي شين",
    "tags": [
      "scifi fantasy",
      "ليو تسي شين",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ليو تسي شين",
      "عربي"
    ],
    "tone": "deep",
    "pages": 650,
    "fame": 95,
    "desc": "خاتمة كونية مدهشة للأبعاد الفيزيائية ومستقبل الكون.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 715
  },
  {
    "id": "cur_scif_6_939335",
    "title": "رجل من المريخ — قاهر الكوكب الأحمر",
    "author": "آندي وير",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "رجل من المريخ — قاهر الكوكب الأحمر آندي وير",
    "tags": [
      "scifi fantasy",
      "آندي وير",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "آندي وير",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 380,
    "fame": 96,
    "desc": "ترجمة عربية شائقة لكفاح رائد الفضاء مارك واتني للبقاء على المريخ.",
    "toneLabel": "Balanced",
    "avgMinutes": 418
  },
  {
    "id": "cur_scif_7_418392",
    "title": "لعبة إندر (Ender's Game) بالعربية",
    "author": "أورسون سكوت كارد",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "لعبة إندر (Ender's Game) بالعربية أورسون سكوت كارد",
    "tags": [
      "scifi fantasy",
      "أورسون سكوت كارد",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "أورسون سكوت كارد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "تدريب أذكى أطفال الأرض على استراتيجيات القتال الفضائي.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_scif_8_208880",
    "title": "سيد الخواتم: البرجان (الجزء الثاني)",
    "author": "ج. ر. ر. تولكين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سيد الخواتم: البرجان (الجزء الثاني) ج. ر. ر. تولكين",
    "tags": [
      "scifi fantasy",
      "ج. ر. ر. تولكين",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ج. ر. ر. تولكين",
      "عربي"
    ],
    "tone": "deep",
    "pages": 460,
    "fame": 96,
    "desc": "انقسام الرفقة واشتداد الصراع في الأرض الوسطى.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 506
  },
  {
    "id": "cur_scif_9_915402",
    "title": "سيد الخواتم: عودة الملك (الجزء الثالث)",
    "author": "ج. ر. ر. تولكين",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سيد الخواتم: عودة الملك (الجزء الثالث) ج. ر. ر. تولكين",
    "tags": [
      "scifi fantasy",
      "ج. ر. ر. تولكين",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ج. ر. ر. تولكين",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 97,
    "desc": "الخاتمة الملحمية لصراع الخاتم الأوحد.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_scif_10_603664",
    "title": "سجلات نارنيا: الأسد والساحرة وخزانة الملابس",
    "author": "سي. إس. لويس",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سجلات نارنيا: الأسد والساحرة وخزانة الملابس سي. إس. لويس",
    "tags": [
      "scifi fantasy",
      "سي. إس. لويس",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "سي. إس. لويس",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 95,
    "desc": "كلاسيكية فانتازية فاتنة عن بوابة عالم شتوي مسحور.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_scif_11_350404",
    "title": "قاهر الزمن",
    "author": "نهاد شريف",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "قاهر الزمن نهاد شريف",
    "tags": [
      "scifi fantasy",
      "نهاد شريف",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "نهاد شريف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 92,
    "desc": "من رواد روايات الخيال العلمي العربي في التبريد الحيوي والمستقبل.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_scif_12_908997",
    "title": "سكان العالم الثاني",
    "author": "نهاد شريف",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سكان العالم الثاني نهاد شريف",
    "tags": [
      "scifi fantasy",
      "نهاد شريف",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "نهاد شريف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 90,
    "desc": "رواية خيال علمي عربية شهيرة عن مدن الأعماق والتعاون العلمي.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_scif_13_651980",
    "title": "ملف المستقبل: أشعة الموت",
    "author": "د. نبيل فاروق",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "ملف المستقبل: أشعة الموت د. نبيل فاروق",
    "tags": [
      "scifi fantasy",
      "د. نبيل فاروق",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "د. نبيل فاروق",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 95,
    "desc": "بداية سلسلة الخيال العلمي العربية الأشهر مع الفريق نور الدين.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_scif_14_847852",
    "title": "خوف (الجزء الأول)",
    "author": "أسامة المسلم",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "خوف (الجزء الأول) أسامة المسلم",
    "tags": [
      "scifi fantasy",
      "أسامة المسلم",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "أسامة المسلم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 96,
    "desc": "فانتازيا عربية معاصرة واسعة الانتشار عن عوالم الجن والأفكار.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_scif_15_545003",
    "title": "بساتين عربستان (الجزء الأول)",
    "author": "أسامة المسلم",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "بساتين عربستان (الجزء الأول) أسامة المسلم",
    "tags": [
      "scifi fantasy",
      "أسامة المسلم",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "أسامة المسلم",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 96,
    "desc": "ملحمة فانتازية عربية تدور قبل الإسلام بين السحر والثأر.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_scif_16_124963",
    "title": "أماريتا — أرض زيكولا (الجزء الثاني)",
    "author": "عمرو عبد الحميد",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "أماريتا — أرض زيكولا (الجزء الثاني) عمرو عبد الحميد",
    "tags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 97,
    "desc": "تتمة مغامرة خالد وأسيل في مملكة قوانينها من ذهب وعقول.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_scif_17_557296",
    "title": "قواعد جارتين (الجزء الأول)",
    "author": "عمرو عبد الحميد",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "قواعد جارتين (الجزء الأول) عمرو عبد الحميد",
    "tags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 95,
    "desc": "فانتازيا عربية محكمة البناء عن قوانين المنفيين والعدالة.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_scif_18_599265",
    "title": "دقات الشامو — قواعد جارتين (الجزء الثاني)",
    "author": "عمرو عبد الحميد",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "دقات الشامو — قواعد جارتين (الجزء الثاني) عمرو عبد الحميد",
    "tags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "عمرو عبد الحميد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 94,
    "desc": "استكمال عالم جارتين وصراع الأسرار والمصير.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_scif_19_340136",
    "title": "أن نبقى — فانتازيا عربية",
    "author": "خولة حمدي",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "أن نبقى — فانتازيا عربية خولة حمدي",
    "tags": [
      "scifi fantasy",
      "خولة حمدي",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "خولة حمدي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 330,
    "fame": 91,
    "desc": "قراءة تخيلية مشوقة في عالم مزدحم بالتحديات الإنسانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 363
  },
  {
    "id": "cur_scif_20_938229",
    "title": "الغول — أسطورة النداهة",
    "author": "د. أحمد خالد توفيق",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الغول — أسطورة النداهة د. أحمد خالد توفيق",
    "tags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "tone": "light",
    "pages": 140,
    "fame": 96,
    "desc": "من أشهر حكايات سلسلة ما وراء الطبيعة لرفعت إسماعيل.",
    "toneLabel": "Balanced",
    "avgMinutes": 154
  },
  {
    "id": "cur_scif_21_759535",
    "title": "أسطورة آكل البشر — ما وراء الطبيعة",
    "author": "د. أحمد خالد توفيق",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "أسطورة آكل البشر — ما وراء الطبيعة د. أحمد خالد توفيق",
    "tags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "tone": "light",
    "pages": 135,
    "fame": 93,
    "desc": "مغامرة مشوقة تجمع الغموض الطبي والأساطير الماورائية.",
    "toneLabel": "Balanced",
    "avgMinutes": 148
  },
  {
    "id": "cur_scif_22_580358",
    "title": "أسطورة البيت — ما وراء الطبيعة",
    "author": "د. أحمد خالد توفيق",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "أسطورة البيت — ما وراء الطبيعة د. أحمد خالد توفيق",
    "tags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "د. أحمد خالد توفيق",
      "عربي"
    ],
    "tone": "light",
    "pages": 145,
    "fame": 95,
    "desc": "من أكثر أعداد ما وراء الطبيعة رعباً وتشويقاً في الأدب العربي.",
    "toneLabel": "Balanced",
    "avgMinutes": 159
  },
  {
    "id": "cur_scif_23_318757",
    "title": "فرانكشتاين — المخلوق والتجربة العلمية",
    "author": "ماري شيلي",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "فرانكشتاين — المخلوق والتجربة العلمية ماري شيلي",
    "tags": [
      "scifi fantasy",
      "ماري شيلي",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ماري شيلي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 96,
    "desc": "أول رواية خيال علمي في التاريخ عن حدود الطموح العلمي.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scif_24_924156",
    "title": "الجزيرة الغامضة",
    "author": "جول فيرن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الجزيرة الغامضة جول فيرن",
    "tags": [
      "scifi fantasy",
      "جول فيرن",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "جول فيرن",
      "عربي"
    ],
    "tone": "deep",
    "pages": 580,
    "fame": 92,
    "desc": "مغامرة هندسية وبقائية بارعة لمنبوذين يبنون حضارة على جزيرة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 638
  },
  {
    "id": "cur_scif_25_889819",
    "title": "من الأرض إلى القمر",
    "author": "جول فيرن",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "من الأرض إلى القمر جول فيرن",
    "tags": [
      "scifi fantasy",
      "جول فيرن",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "جول فيرن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 93,
    "desc": "النص الخيالي التنبؤي الشهير قبل وصول الإنسان للقمر بقرن كامل.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_scif_26_275190",
    "title": "الكتاب الأسود — الساحر والمصير",
    "author": "آندريه سابكوفسكي — سيف القدر",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الكتاب الأسود — الساحر والمصير آندريه سابكوفسكي — سيف القدر",
    "tags": [
      "scifi fantasy",
      "آندريه سابكوفسكي",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "آندريه سابكوفسكي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 93,
    "desc": "تتمة حكايات جيرالت من ريفيا في عالم الفانتازيا البولندية.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_scif_27_295664",
    "title": "الأنا والإنسان الآلي (I, Robot) بالعربية",
    "author": "إسحق عظيموف",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الأنا والإنسان الآلي (I, Robot) بالعربية إسحق عظيموف",
    "tags": [
      "scifi fantasy",
      "إسحق عظيموف",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "إسحق عظيموف",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 96,
    "desc": "قوانين الروبوتات الثلاثة في أمتع قصص الخيال العلمي التأسيسية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scif_28_117277",
    "title": "مسيح كثيب (Dune Messiah) بالعربية",
    "author": "فرانك هربرت",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "مسيح كثيب (Dune Messiah) بالعربية فرانك هربرت",
    "tags": [
      "scifi fantasy",
      "فرانك هربرت",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "فرانك هربرت",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 94,
    "desc": "الجزء الثاني من ملحمة كثيب حول تبعات السلطة والنبوءة.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_scif_29_778525",
    "title": "الرجل الخفي",
    "author": "هـ. ج. ويلز",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "الرجل الخفي هـ. ج. ويلز",
    "tags": [
      "scifi fantasy",
      "هـ. ج. ويلز",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "هـ. ج. ويلز",
      "عربي"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 93,
    "desc": "مأساة عالم ينجح في الاختفاء فيفقده التحكم بأخلاقه وإنسانيته.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_scif_30_975100",
    "title": "جزيرة الدكتور مورو",
    "author": "هـ. ج. ويلز",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "جزيرة الدكتور مورو هـ. ج. ويلز",
    "tags": [
      "scifi fantasy",
      "هـ. ج. ويلز",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "هـ. ج. ويلز",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 91,
    "desc": "كلاسيكية خيال علمي مثيرة حول التجارب البيولوجية وأخلاقيات العلم.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_scif_31_691708",
    "title": "سولاريس — الكوكب العاقل",
    "author": "ستانيسواف ليم",
    "lang": "ar",
    "cat": "scifi_fantasy",
    "query": "سولاريس — الكوكب العاقل ستانيسواف ليم",
    "tags": [
      "scifi fantasy",
      "ستانيسواف ليم",
      "عربي"
    ],
    "subCat": "ملاحم الخيال العلمي - Sci-Fi",
    "microTags": [
      "scifi fantasy",
      "ستانيسواف ليم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 94,
    "desc": "تحفة الخيال العلمي الفلسفي عن مواجهة وعي فضائي عصي على الفهم.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_scie_0_960307",
    "title": "حوار مع صديقي الملحد",
    "author": "د. مصطفى محمود",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "حوار مع صديقي الملحد د. مصطفى محمود",
    "tags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "tone": "light",
    "pages": 140,
    "fame": 98,
    "desc": "أشهر كتب المفكر والطبيب مصطفى محمود في الفلسفة والعلوم والإيمان.",
    "toneLabel": "Balanced",
    "avgMinutes": 154
  },
  {
    "id": "cur_scie_1_206002",
    "title": "رحلتي من الشك إلى الإيمان",
    "author": "د. مصطفى محمود",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "رحلتي من الشك إلى الإيمان د. مصطفى محمود",
    "tags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "tone": "light",
    "pages": 150,
    "fame": 98,
    "desc": "تأملات علمية وبيولوجية وكونية في أسرار الحياة والعقل.",
    "toneLabel": "Balanced",
    "avgMinutes": 165
  },
  {
    "id": "cur_scie_2_422358",
    "title": "العنكبوت — خيال علمي وتأمل",
    "author": "د. مصطفى محمود",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "العنكبوت — خيال علمي وتأمل د. مصطفى محمود",
    "tags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "tone": "light",
    "pages": 130,
    "fame": 94,
    "desc": "تأمل علمي وروائي بديع في أسرار الوعي والذاكرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 143
  },
  {
    "id": "cur_scie_3_479505",
    "title": "الله والإنسان والعلم",
    "author": "د. مصطفى محمود",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الله والإنسان والعلم د. مصطفى محمود",
    "tags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. مصطفى محمود",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 93,
    "desc": "نظرات في الفيزياء والأحياء وعلاقة العقل بالكون.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_scie_4_432152",
    "title": "عصر العلم",
    "author": "د. أحمد زويل",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "عصر العلم د. أحمد زويل",
    "tags": [
      "science cosmos",
      "د. أحمد زويل",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. أحمد زويل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 98,
    "desc": "سيرة علمية ملهمة لحائز نوبل في الكيمياء وتجربته مع الفيمتو ثانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_scie_5_377792",
    "title": "رحلة إلى الزمن — الفيمتو ثانية",
    "author": "د. أحمد زويل",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "رحلة إلى الزمن — الفيمتو ثانية د. أحمد زويل",
    "tags": [
      "science cosmos",
      "د. أحمد زويل",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. أحمد زويل",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 94,
    "desc": "شرح مبسط لكيفية رصد التفاعلات الذرية في جزء من مليون مليار من الثانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_scie_6_368159",
    "title": "النظرية النسبية: شرح مبسط بالعربية",
    "author": "د. علي مصطفى مشرفة",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "النظرية النسبية: شرح مبسط بالعربية د. علي مصطفى مشرفة",
    "tags": [
      "science cosmos",
      "د. علي مصطفى مشرفة",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. علي مصطفى مشرفة",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 97,
    "desc": "من أروع ما كتب عالم الفيزياء المصري الكبير لتبسيط النسبية للقارئ.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_scie_7_951233",
    "title": "الذرة والقنابل الذرية بالعربية",
    "author": "د. علي مصطفى مشرفة",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الذرة والقنابل الذرية بالعربية د. علي مصطفى مشرفة",
    "tags": [
      "science cosmos",
      "د. علي مصطفى مشرفة",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. علي مصطفى مشرفة",
      "عربي"
    ],
    "tone": "light",
    "pages": 170,
    "fame": 92,
    "desc": "مدخل علمي عربي واضح إلى فيزياء النواة والطاقة.",
    "toneLabel": "Balanced",
    "avgMinutes": 187
  },
  {
    "id": "cur_scie_8_398113",
    "title": "الكون في قشرة جوز (The Universe in a Nutshell)",
    "author": "ستيفن هوكينج",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الكون في قشرة جوز (The Universe in a Nutshell) ستيفن هوكينج",
    "tags": [
      "science cosmos",
      "ستيفن هوكينج",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "ستيفن هوكينج",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 96,
    "desc": "متابعة مصورة مبسطة لأسرار الثقوب السوداء والسفر عبر الزمن.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_scie_9_728961",
    "title": "الثقوب السوداء والأكوان الوليدة",
    "author": "ستيفن هوكينج",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الثقوب السوداء والأكوان الوليدة ستيفن هوكينج",
    "tags": [
      "science cosmos",
      "ستيفن هوكينج",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "ستيفن هوكينج",
      "عربي"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 94,
    "desc": "محاضرات ميسرة عن الزمكان ونهاية النجوم وأصل الكون.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_scie_10_737048",
    "title": "عالم تسكنه الشياطين — العلم شمعة في الظلام",
    "author": "كارل ساجان",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "عالم تسكنه الشياطين — العلم شمعة في الظلام كارل ساجان",
    "tags": [
      "science cosmos",
      "كارل ساجان",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "كارل ساجان",
      "عربي"
    ],
    "tone": "deep",
    "pages": 450,
    "fame": 96,
    "desc": "دفاع رائع عن المنهج العلمي والتفكير النقدي في مواجهة الخرافة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 495
  },
  {
    "id": "cur_scie_11_522068",
    "title": "تنين عدن — تأملات في تطور الذكاء البشري",
    "author": "كارل ساجان",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "تنين عدن — تأملات في تطور الذكاء البشري كارل ساجان",
    "tags": [
      "science cosmos",
      "كارل ساجان",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "كارل ساجان",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "كيف تطور الدماغ البشري واللغة والوعي على الأرض.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scie_12_114355",
    "title": "الأصول — رحلة إلى فجر الكون والأرض",
    "author": "نيل ديغراس تايسون — دونالد جولدسميث",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الأصول — رحلة إلى فجر الكون والأرض نيل ديغراس تايسون — دونالد جولدسميث",
    "tags": [
      "science cosmos",
      "نيل ديغراس تايسون",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "نيل ديغراس تايسون",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 93,
    "desc": "تبسيط مراحل تشكل المجرات والكواكب وبدايات الحياة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_scie_13_211547",
    "title": "المجرات والنجوم — أطلس الفضاء المبسط",
    "author": "د. نضال قسوم — تأملات فلكية",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "المجرات والنجوم — أطلس الفضاء المبسط د. نضال قسوم — تأملات فلكية",
    "tags": [
      "science cosmos",
      "د. نضال قسوم",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. نضال قسوم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 92,
    "desc": "تقديم علمي عربي دقيق لعلوم الفلك الحديثة وتاريخه في الحضارة العربية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_scie_14_638431",
    "title": "بوزون هيغز — البحث عن جسيم الكتلة",
    "author": "شون كارول — مترجم",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "بوزون هيغز — البحث عن جسيم الكتلة شون كارول — مترجم",
    "tags": [
      "science cosmos",
      "شون كارول",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "شون كارول",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 330,
    "fame": 90,
    "desc": "قصة أضخم تجربة فيزيائية في سيرن لاكتشاف مصدر كتلة المادة.",
    "toneLabel": "Balanced",
    "avgMinutes": 363
  },
  {
    "id": "cur_scie_15_398484",
    "title": "سبعة دروس موجزة في الفيزياء",
    "author": "كارلو روفيلي",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "سبعة دروس موجزة في الفيزياء كارلو روفيلي",
    "tags": [
      "science cosmos",
      "كارلو روفيلي",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "كارلو روفيلي",
      "عربي"
    ],
    "tone": "light",
    "pages": 110,
    "fame": 97,
    "desc": "أرقى وأقصر مقدمة شاعرية لميكانيكا الكم والنسبية والزمن.",
    "toneLabel": "Balanced",
    "avgMinutes": 121
  },
  {
    "id": "cur_scie_16_681554",
    "title": "نظام الزمن (The Order of Time)",
    "author": "كارلو روفيلي",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "نظام الزمن (The Order of Time) كارلو روفيلي",
    "tags": [
      "science cosmos",
      "كارلو روفيلي",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "كارلو روفيلي",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 94,
    "desc": "لماذا نشعر بسهم الزمن وما حقيقته في الفيزياء المعاصرة؟",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_scie_17_282062",
    "title": "تاريخ الرياضيات المبسطة — من فيثاغورس إلى التشفير",
    "author": "سلسلة عالم المعرفة",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "تاريخ الرياضيات المبسطة — من فيثاغورس إلى التشفير سلسلة عالم المعرفة",
    "tags": [
      "science cosmos",
      "سلسلة عالم المعرفة",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "سلسلة عالم المعرفة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 91,
    "desc": "رحلة ممتعة مع الأعداد والأشكال والهندسة والاحتمالات.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_scie_18_595685",
    "title": "أجمل عشر تجارب في الفيزياء",
    "author": "روبرت كريس",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "أجمل عشر تجارب في الفيزياء روبرت كريس",
    "tags": [
      "science cosmos",
      "روبرت كريس",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "روبرت كريس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "حكاية التجارب التي غيرت فهمنا للضوء والذرة والجاذبية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scie_19_237247",
    "title": "عالم الكم المدهش (Quantum Theory بالعربية)",
    "author": "فيل ماكواري",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "عالم الكم المدهش (Quantum Theory بالعربية) فيل ماكواري",
    "tags": [
      "science cosmos",
      "فيل ماكواري",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "فيل ماكواري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 220,
    "fame": 91,
    "desc": "تشرح التشابك الكمومي وازدواجية الموجة والجسيم بأسلوب خالٍ من التعقيد.",
    "toneLabel": "Balanced",
    "avgMinutes": 242
  },
  {
    "id": "cur_scie_20_993247",
    "title": "لماذا السماء زرقاء؟ أسئلة علمية يومية",
    "author": "مكتبة تبسيط العلوم",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "لماذا السماء زرقاء؟ أسئلة علمية يومية مكتبة تبسيط العلوم",
    "tags": [
      "science cosmos",
      "مكتبة تبسيط العلوم",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "مكتبة تبسيط العلوم",
      "عربي"
    ],
    "tone": "light",
    "pages": 190,
    "fame": 90,
    "desc": "تفسيرات فيزيائية وكيميائية دقيقة للظواهر الطبيعية حولنا.",
    "toneLabel": "Balanced",
    "avgMinutes": 209
  },
  {
    "id": "cur_scie_21_900822",
    "title": "الميكروبات: العالم الخفي الذي يدير الكوكب",
    "author": "إد يونغ — أحتوي الكون",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الميكروبات: العالم الخفي الذي يدير الكوكب إد يونغ — أحتوي الكون",
    "tags": [
      "science cosmos",
      "إد يونغ",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "إد يونغ",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 93,
    "desc": "كتاب رائع في علم الأحياء الدقيقة ودور الكائنات المجهرية في الطبيعة.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_scie_22_870574",
    "title": "تاريخ الكيمياء والمواد — من الخيمياء إلى النانو",
    "author": "سلسلة الثقافة العلمية",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "تاريخ الكيمياء والمواد — من الخيمياء إلى النانو سلسلة الثقافة العلمية",
    "tags": [
      "science cosmos",
      "سلسلة الثقافة العلمية",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "سلسلة الثقافة العلمية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "قصة اكتشاف العناصر والجدول الدوري وتطبيقاتها الحديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scie_23_182970",
    "title": "الدماغ والوعي: أحدث الاكتشافات العلمية",
    "author": "سوزان غرينفيلد",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الدماغ والوعي: أحدث الاكتشافات العلمية سوزان غرينفيلد",
    "tags": [
      "science cosmos",
      "سوزان غرينفيلد",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "سوزان غرينفيلد",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 90,
    "desc": "جولة علمية في كيمياء الفكر والذاكرة والإدراك البشري.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_scie_24_670806",
    "title": "جيولوجيا الأرض والزلازل والبراكين المبسطة",
    "author": "د. فاروق الباز — مقدمات علمية",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "جيولوجيا الأرض والزلازل والبراكين المبسطة د. فاروق الباز — مقدمات علمية",
    "tags": [
      "science cosmos",
      "د. فاروق الباز",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "د. فاروق الباز",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 92,
    "desc": "فهم تكوين القشرة الأرضية والمياه الجوفية والصحاري من الفضاء.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_scie_25_538794",
    "title": "رحلة الدم — قصة القلب والدورة الدموية",
    "author": "توماس رايت",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "رحلة الدم — قصة القلب والدورة الدموية توماس رايت",
    "tags": [
      "science cosmos",
      "توماس رايت",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "توماس رايت",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 91,
    "desc": "قصة اكتشاف الدورة الدموية لوليم هارفي وابن النفيس في تاريخ الطب والعلم.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_scie_26_183608",
    "title": "فيزياء المستقبل — كيف سيشكل العلم حياتنا",
    "author": "ميتشيو كاكو",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "فيزياء المستقبل — كيف سيشكل العلم حياتنا ميتشيو كاكو",
    "tags": [
      "science cosmos",
      "ميتشيو كاكو",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "ميتشيو كاكو",
      "عربي"
    ],
    "tone": "deep",
    "pages": 410,
    "fame": 95,
    "desc": "توقعات علمية موثقة للحوسبة الكمومية والفضاء والطب في القرن الحالي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 451
  },
  {
    "id": "cur_scie_27_161362",
    "title": "الكائنات الحية والتوازن البيئي والمناخ",
    "author": "بيل غيتس — كيف نتجنب الكارثة المناخية",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الكائنات الحية والتوازن البيئي والمناخ بيل غيتس — كيف نتجنب الكارثة المناخية",
    "tags": [
      "science cosmos",
      "بيل غيتس",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "بيل غيتس",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 92,
    "desc": "تحليل هندسي وعلمي لحلول الطاقة النظيفة ومستقبل الكوكب.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_scie_28_760468",
    "title": "الأرقام لا تكذب — قراءة العالم بالبيانات",
    "author": "فاتسلاف سميل",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الأرقام لا تكذب — قراءة العالم بالبيانات فاتسلاف سميل",
    "tags": [
      "science cosmos",
      "فاتسلاف سميل",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "فاتسلاف سميل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 270,
    "fame": 91,
    "desc": "حقائق علمية مفاجئة بالأرقام عن الطاقة والغذاء والتكنولوجيا.",
    "toneLabel": "Balanced",
    "avgMinutes": 297
  },
  {
    "id": "cur_scie_29_740377",
    "title": "الصورة الكاملة — الحياة والموت والكون",
    "author": "شون كارول",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "الصورة الكاملة — الحياة والموت والكون شون كارول",
    "tags": [
      "science cosmos",
      "شون كارول",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "شون كارول",
      "عربي"
    ],
    "tone": "deep",
    "pages": 430,
    "fame": 93,
    "desc": "ربط بديع بين قوانين الفيزياء العميقة والمعنى الإنساني.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 473
  },
  {
    "id": "cur_scie_30_740343",
    "title": "مدخل إلى علم الفيزياء الحيوية والإشعاع",
    "author": "المكتبة العلمية العربية",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "مدخل إلى علم الفيزياء الحيوية والإشعاع المكتبة العلمية العربية",
    "tags": [
      "science cosmos",
      "المكتبة العلمية العربية",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "المكتبة العلمية العربية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 88,
    "desc": "أساسيات الموجات والليزر وتطبيقات الفيزياء في الطب.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_scie_31_604955",
    "title": "أطلس الكواكب والمجموعة الشمسية بالعربية",
    "author": "نادي الفلك العربي",
    "lang": "ar",
    "cat": "science_cosmos",
    "query": "أطلس الكواكب والمجموعة الشمسية بالعربية نادي الفلك العربي",
    "tags": [
      "science cosmos",
      "نادي الفلك العربي",
      "عربي"
    ],
    "subCat": "الفيزياء والكون والفضاء",
    "microTags": [
      "science cosmos",
      "نادي الفلك العربي",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 91,
    "desc": "جولة علمية بالحقائق بين عطارد والمشتري وحزام كايبر.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_phil_0_453762",
    "title": "التصوف وحي بن يقظان — شروح الفلسفة المشرقية",
    "author": "ابن باجة الأندلسي — تدبير المتوحد",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "التصوف وحي بن يقظان — شروح الفلسفة المشرقية ابن باجة الأندلسي — تدبير المتوحد",
    "tags": [
      "philosophy wisdom",
      "ابن باجة الأندلسي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "ابن باجة الأندلسي",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 91,
    "desc": "فلسفة الإنسان الكامل والتفكير المستقل في المجتمع.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_phil_1_404737",
    "title": "المدينة الفاضلة (آراء أهل المدينة الفاضلة)",
    "author": "أبو نصر الفارابي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "المدينة الفاضلة (آراء أهل المدينة الفاضلة) أبو نصر الفارابي",
    "tags": [
      "philosophy wisdom",
      "أبو نصر الفارابي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "أبو نصر الفارابي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 96,
    "desc": "الرؤية الفلسفية والسياسية العربية الأبرز لتكوين المجتمع العادل.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_phil_2_320322",
    "title": "رسالة في الفلسفة الأولى",
    "author": "أبو يوسف يعقوب بن إسحاق الكندي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "رسالة في الفلسفة الأولى أبو يوسف يعقوب بن إسحاق الكندي",
    "tags": [
      "philosophy wisdom",
      "أبو يوسف يعقوب بن إسحاق ",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "أبو يوسف يعقوب بن إسحاق ",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 93,
    "desc": "بداية الفلسفة العربية الإسلامية والمنهج العقلي في البحث عن الحق.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_phil_3_123606",
    "title": "كتاب الشفاء — المنطق والمقولات (مختارات)",
    "author": "الشيخ الرئيس ابن سينا",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "كتاب الشفاء — المنطق والمقولات (مختارات) الشيخ الرئيس ابن سينا",
    "tags": [
      "philosophy wisdom",
      "الشيخ الرئيس ابن سينا",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "الشيخ الرئيس ابن سينا",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 95,
    "desc": "أعظم موسوعة فلسفية ومنطقية عربية في العصور الوسطى.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
  },
  {
    "id": "cur_phil_4_532411",
    "title": "الإشارات والتنبيهات في المنطق والحكمة",
    "author": "ابن سينا",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الإشارات والتنبيهات في المنطق والحكمة ابن سينا",
    "tags": [
      "philosophy wisdom",
      "ابن سينا",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "ابن سينا",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "أصفى خلاصة مركزة لفكر ابن سينا في البرهان والنفس والوجود.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_phil_5_255233",
    "title": "العدل الاجتماعي والإخاء عند فلاسفة العرب",
    "author": "د. عاطف العراقي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "العدل الاجتماعي والإخاء عند فلاسفة العرب د. عاطف العراقي",
    "tags": [
      "philosophy wisdom",
      "د. عاطف العراقي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. عاطف العراقي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 89,
    "desc": "دراسة في التيارات العقلانية في الفكر الأندلسي والمشرقي.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_phil_6_572088",
    "title": "تكوين العقل العربي",
    "author": "د. محمد عابد الجابري",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "تكوين العقل العربي د. محمد عابد الجابري",
    "tags": [
      "philosophy wisdom",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 420,
    "fame": 97,
    "desc": "المشروع الفلسفي الأشهر لتحليل بنية المعرفة البيانية والبرهانية العربية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 462
  },
  {
    "id": "cur_phil_7_770370",
    "title": "بنية العقل العربي",
    "author": "د. محمد عابد الجابري",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "بنية العقل العربي د. محمد عابد الجابري",
    "tags": [
      "philosophy wisdom",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. محمد عابد الجابري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 95,
    "desc": "استكمال التحليل المعرفي للنظام البرهاني والعرفاني العربي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_phil_8_391425",
    "title": "منطق التفكير العلمي في الحياة اليومية",
    "author": "د. فؤاد زكريا — التفكير العلمي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "منطق التفكير العلمي في الحياة اليومية د. فؤاد زكريا — التفكير العلمي",
    "tags": [
      "philosophy wisdom",
      "د. فؤاد زكريا",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. فؤاد زكريا",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 96,
    "desc": "كتاب رائع في تبسيط روح العلم والنقد الموضوعي وتجنب الخرافة.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_phil_9_215121",
    "title": "المادية والمثالية في الفلسفة العربية",
    "author": "د. حسن حنفي — مختارات",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "المادية والمثالية في الفلسفة العربية د. حسن حنفي — مختارات",
    "tags": [
      "philosophy wisdom",
      "د. حسن حنفي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. حسن حنفي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 89,
    "desc": "تأملات في المنهج وتجديد علم الأصول والحداثة الفكرية.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_phil_10_806005",
    "title": "خرافات ومفارقات اجتماعية — وعاظ السلاطين",
    "author": "د. علي الوردي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "خرافات ومفارقات اجتماعية — وعاظ السلاطين د. علي الوردي",
    "tags": [
      "philosophy wisdom",
      "د. علي الوردي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. علي الوردي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 97,
    "desc": "قراءة اجتماعية وفكرية جريئة لطبيعة السلوك البشري والمجتمع.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_phil_11_523682",
    "title": "مهزلة العقل البشري",
    "author": "د. علي الوردي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "مهزلة العقل البشري د. علي الوردي",
    "tags": [
      "philosophy wisdom",
      "د. علي الوردي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. علي الوردي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 96,
    "desc": "بحث نفسي واجتماعي رشيق في تناقضات النفس والمعتقد اليومي.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_phil_12_351664",
    "title": "خوارق اللاشعور في الاجتماع والفلسفة",
    "author": "مختارات د. علي الوردي — دراسة في طبيعة المجتمع العراقي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "خوارق اللاشعور في الاجتماع والفلسفة مختارات د. علي الوردي — دراسة في طبيعة المجتمع العراقي",
    "tags": [
      "philosophy wisdom",
      "مختارات د. علي الوردي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "مختارات د. علي الوردي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 94,
    "desc": "نظريات ابن خلدون الاجتماعية مطبقة بذكاء على المجتمع المعاصر.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_phil_13_436323",
    "title": "المجتمع العربي المعاصر: أزمة القيم والأخلاق",
    "author": "د. طه عبد الرحمن — روح الحداثة",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "المجتمع العربي المعاصر: أزمة القيم والأخلاق د. طه عبد الرحمن — روح الحداثة",
    "tags": [
      "philosophy wisdom",
      "د. طه عبد الرحمن",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. طه عبد الرحمن",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 94,
    "desc": "تأصيل فلسفي بديع للحداثة القائمة على الأخلاق والإبداع المحلي.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_phil_14_399676",
    "title": "الإنسان ذلك المجهول",
    "author": "ألكسيس كاريل",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الإنسان ذلك المجهول ألكسيس كاريل",
    "tags": [
      "philosophy wisdom",
      "ألكسيس كاريل",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "ألكسيس كاريل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 97,
    "desc": "كتاب فلسفي وعلمي عميق حائز على نوبل في الطبيعة الإنسانية.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_phil_15_107413",
    "title": "الأمير",
    "author": "نيقولا مكيافيلي — ترجمة مشروحة",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الأمير نيقولا مكيافيلي — ترجمة مشروحة",
    "tags": [
      "philosophy wisdom",
      "نيقولا مكيافيلي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "نيقولا مكيافيلي",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 97,
    "desc": "النص المؤسس لعلم السياسة الواقعية وفهم توازنات السلطة.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_phil_16_222558",
    "title": "الوجود والعدم — مدخل إلى الفلسفة الوجودية",
    "author": "جان بول سارتر — الوجودية مذهب إنساني",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الوجود والعدم — مدخل إلى الفلسفة الوجودية جان بول سارتر — الوجودية مذهب إنساني",
    "tags": [
      "philosophy wisdom",
      "جان بول سارتر",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "جان بول سارتر",
      "عربي"
    ],
    "tone": "light",
    "pages": 150,
    "fame": 94,
    "desc": "أوضح نص مختصر يشرح جوهر الحرية والمسؤولية عند سارتر.",
    "toneLabel": "Balanced",
    "avgMinutes": 165
  },
  {
    "id": "cur_phil_17_312373",
    "title": "ثورة العقل — نقد الأوهام والسلطة المعرفية",
    "author": "كارل بوبر — منطق الكشف العلمي",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "ثورة العقل — نقد الأوهام والسلطة المعرفية كارل بوبر — منطق الكشف العلمي",
    "tags": [
      "philosophy wisdom",
      "كارل بوبر",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "كارل بوبر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 390,
    "fame": 93,
    "desc": "معيار القابلية للتكذيب وحدود المعرفة العلمية السليمة.",
    "toneLabel": "Balanced",
    "avgMinutes": 429
  },
  {
    "id": "cur_phil_18_574431",
    "title": "الدولة والمجتمع المفتوح وأعداؤه",
    "author": "كارل بوبر — ترجمة عربية",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الدولة والمجتمع المفتوح وأعداؤه كارل بوبر — ترجمة عربية",
    "tags": [
      "philosophy wisdom",
      "كارل بوبر",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "كارل بوبر",
      "عربي"
    ],
    "tone": "deep",
    "pages": 460,
    "fame": 92,
    "desc": "دفاع فلسفي رصين عن الحرية الفردية والمساءلة الفكرية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 506
  },
  {
    "id": "cur_phil_19_560058",
    "title": "الحب والحكمة: رسالة السعادة في الفلسفة",
    "author": "برتراند راسل — غزو السعادة",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الحب والحكمة: رسالة السعادة في الفلسفة برتراند راسل — غزو السعادة",
    "tags": [
      "philosophy wisdom",
      "برتراند راسل",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "برتراند راسل",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 96,
    "desc": "تأملات بسيطة وعميقة في أسباب التعاسة ومفاتيح الطمأنينة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_phil_20_117068",
    "title": "تاريخ الفلسفة الغربية (مختارات المجلد الأول)",
    "author": "برتراند راسل",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "تاريخ الفلسفة الغربية (مختارات المجلد الأول) برتراند راسل",
    "tags": [
      "philosophy wisdom",
      "برتراند راسل",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "برتراند راسل",
      "عربي"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 94,
    "desc": "سرد تاريخي فكري لأثر الفلاسفة في النظم الاجتماعية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_phil_21_883293",
    "title": "نقد ملكة الحكم والجماليات",
    "author": "عبد الرحمن بدوي — مدخل إلى الفلسفة",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "نقد ملكة الحكم والجماليات عبد الرحمن بدوي — مدخل إلى الفلسفة",
    "tags": [
      "philosophy wisdom",
      "عبد الرحمن بدوي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "عبد الرحمن بدوي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 310,
    "fame": 91,
    "desc": "عرض عربي موسوعي لأهم تيارات الفكر الحديث والمنطق.",
    "toneLabel": "Balanced",
    "avgMinutes": 341
  },
  {
    "id": "cur_phil_22_100051",
    "title": "موقف الإنسان من الكون والحرية",
    "author": "محمود أمين العالم",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "موقف الإنسان من الكون والحرية محمود أمين العالم",
    "tags": [
      "philosophy wisdom",
      "محمود أمين العالم",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "محمود أمين العالم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 250,
    "fame": 88,
    "desc": "مقالات نقدية وفلسفية في الثقافة والإنسان.",
    "toneLabel": "Balanced",
    "avgMinutes": 275
  },
  {
    "id": "cur_phil_23_780235",
    "title": "المقدمة في المنطق الصوري والاستدلال",
    "author": "د. محمود قاسم",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "المقدمة في المنطق الصوري والاستدلال د. محمود قاسم",
    "tags": [
      "philosophy wisdom",
      "د. محمود قاسم",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. محمود قاسم",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 92,
    "desc": "مرجع جامعي عربي ميسر في مبادئ القياس والاستقراء.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_phil_24_886132",
    "title": "تأملات في الفلسفة الأولى",
    "author": "رينيه ديكارت",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "تأملات في الفلسفة الأولى رينيه ديكارت",
    "tags": [
      "philosophy wisdom",
      "رينيه ديكارت",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "رينيه ديكارت",
      "عربي"
    ],
    "tone": "light",
    "pages": 170,
    "fame": 93,
    "desc": "الخطوة الفلسفية العميقة خلف مقولة أنا أفكر إذن أنا موجود.",
    "toneLabel": "Balanced",
    "avgMinutes": 187
  },
  {
    "id": "cur_phil_25_749719",
    "title": "الفلسفة الرواقية في مواجهة القلق — دليل العيش",
    "author": "ماسيمو بيليوتشي — كيف تكون رواقياً",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الفلسفة الرواقية في مواجهة القلق — دليل العيش ماسيمو بيليوتشي — كيف تكون رواقياً",
    "tags": [
      "philosophy wisdom",
      "ماسيمو بيليوتشي",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "ماسيمو بيليوتشي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 94,
    "desc": "تطبيق حكمة ماركوس أوريليوس وإبكتيتوس على الحياة الحديثة.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_phil_26_736553",
    "title": "فن الوجود والحرية عند ابن عربي وجلال الدين الرومي",
    "author": "مختارات الحكمة الروحية",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "فن الوجود والحرية عند ابن عربي وجلال الدين الرومي مختارات الحكمة الروحية",
    "tags": [
      "philosophy wisdom",
      "مختارات الحكمة الروحية",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "مختارات الحكمة الروحية",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 92,
    "desc": "نصوص فلسفية صوفية راقية في المحبة والاتزان.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_phil_27_381434",
    "title": "الجمال والحرية والالتزام — في فلسفة الفن",
    "author": "د. أميرة حلمي مطر",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "الجمال والحرية والالتزام — في فلسفة الفن د. أميرة حلمي مطر",
    "tags": [
      "philosophy wisdom",
      "د. أميرة حلمي مطر",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "د. أميرة حلمي مطر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 230,
    "fame": 90,
    "desc": "دراسة عربية واضحة لمذاهب الجمال من أفلاطون إلى العصر الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 253
  },
  {
    "id": "cur_phil_28_935285",
    "title": "موت الإلهيات الكاذبة والأخلاق العملية",
    "author": "أماليا كيرك — مختارات علم الأخلاق",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "موت الإلهيات الكاذبة والأخلاق العملية أماليا كيرك — مختارات علم الأخلاق",
    "tags": [
      "philosophy wisdom",
      "أماليا كيرك",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "أماليا كيرك",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 89,
    "desc": "تأصيل فلسفي للقيم الأخلاقية العالمية والعدالة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_phil_29_136501",
    "title": "رسالة في التسامح والمنطق الاجتماعي",
    "author": "جون لوك",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "رسالة في التسامح والمنطق الاجتماعي جون لوك",
    "tags": [
      "philosophy wisdom",
      "جون لوك",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "جون لوك",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 92,
    "desc": "نصوص تأسيسية في حرية الضمير واحترام التنوع الفكري.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_phil_30_163782",
    "title": "ما وراء الخير والشر",
    "author": "فريدريك نيتشه",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "ما وراء الخير والشر فريدريك نيتشه",
    "tags": [
      "philosophy wisdom",
      "فريدريك نيتشه",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "فريدريك نيتشه",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 93,
    "desc": "نقد الفلاسفة وتفكيك المفاهيم الأخلاقية التقليدية بجرأة فكرية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_phil_31_730802",
    "title": "شوبنهاور: فن العيش وحكمة الدنيا",
    "author": "أرتور شوبنهاور",
    "lang": "ar",
    "cat": "philosophy_wisdom",
    "query": "شوبنهاور: فن العيش وحكمة الدنيا أرتور شوبنهاور",
    "tags": [
      "philosophy wisdom",
      "أرتور شوبنهاور",
      "عربي"
    ],
    "subCat": "الفلسفة الإسلامية والفكر العربي",
    "microTags": [
      "philosophy wisdom",
      "أرتور شوبنهاور",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 94,
    "desc": "نصائح عملية واقعية في تجنب الألم وبناء الاستقلال الداخلي.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_poet_0_424140",
    "title": "أنشودة المطر — ديوان بدر شاكر السياب",
    "author": "بدر شاكر السياب",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "أنشودة المطر — ديوان بدر شاكر السياب بدر شاكر السياب",
    "tags": [
      "poetry arts",
      "بدر شاكر السياب",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "بدر شاكر السياب",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 97,
    "desc": "أبرز دواوين رائد الشعر العربي الحر وصوره الأسطورية الغنية.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_poet_2_120603",
    "title": "شظايا ورماد — ديوان نازك الملائكة",
    "author": "نازك الملائكة",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "شظايا ورماد — ديوان نازك الملائكة نازك الملائكة",
    "tags": [
      "poetry arts",
      "نازك الملائكة",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "نازك الملائكة",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 94,
    "desc": "الديوان المؤسس لحركة التفعيلة في الشعر العربي الحديث.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_poet_3_148211",
    "title": "أحلام الفارس القديم — صلاح عبد الصبور",
    "author": "صلاح عبد الصبور",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "أحلام الفارس القديم — صلاح عبد الصبور صلاح عبد الصبور",
    "tags": [
      "poetry arts",
      "صلاح عبد الصبور",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "صلاح عبد الصبور",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 94,
    "desc": "تجربة شعرية ودرامية رائدة تجمع الموسيقى والهم الإنساني.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_poet_4_635810",
    "title": "لافتات — ديوان أحمد مطر",
    "author": "أحمد مطر",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "لافتات — ديوان أحمد مطر أحمد مطر",
    "tags": [
      "poetry arts",
      "أحمد مطر",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أحمد مطر",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 260,
    "fame": 96,
    "desc": "قصائد ساخرة موجزة ولاذعة في النقد الاجتماعي والإنساني.",
    "toneLabel": "Balanced",
    "avgMinutes": 286
  },
  {
    "id": "cur_poet_5_612646",
    "title": "مملكة الغرباء وطوق الياسمين — قصائد فاروق جويدة",
    "author": "فاروق جويدة",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "مملكة الغرباء وطوق الياسمين — قصائد فاروق جويدة فاروق جويدة",
    "tags": [
      "poetry arts",
      "فاروق جويدة",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "فاروق جويدة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 94,
    "desc": "من أصفى القصائد الوجدانية والوطنية في الشعر المصري المعاصر.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_poet_6_347886",
    "title": "ديوان الأخطل الصغير (بشارة الخوري)",
    "author": "بشارة الخوري",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان الأخطل الصغير (بشارة الخوري) بشارة الخوري",
    "tags": [
      "poetry arts",
      "بشارة الخوري",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "بشارة الخوري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 290,
    "fame": 93,
    "desc": "قصائد غنائية فاتنة جمعت رقة الغزل وعذوبة الإيقاع.",
    "toneLabel": "Balanced",
    "avgMinutes": 319
  },
  {
    "id": "cur_poet_7_927170",
    "title": "المواكب والدمعة والابتسامة",
    "author": "جبران خليل جبران",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "المواكب والدمعة والابتسامة جبران خليل جبران",
    "tags": [
      "poetry arts",
      "جبران خليل جبران",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "جبران خليل جبران",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 96,
    "desc": "أصفى نصوص جبران الشعرية والنثرية في الطبيعة والمحبة.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_poet_8_489825",
    "title": "ديوان تميم البرغوثي — في القدس وقصائد أخرى",
    "author": "تميم البرغوثي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان تميم البرغوثي — في القدس وقصائد أخرى تميم البرغوثي",
    "tags": [
      "poetry arts",
      "تميم البرغوثي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "تميم البرغوثي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 97,
    "desc": "شعر عمودي وتفعيلة حي يجمع الفصاحة والأصالة بالمعاصرة.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_poet_9_570207",
    "title": "قصائد هشام الجخ — التأشيرة وجحا",
    "author": "هشام الجخ",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "قصائد هشام الجخ — التأشيرة وجحا هشام الجخ",
    "tags": [
      "poetry arts",
      "هشام الجخ",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "هشام الجخ",
      "عربي"
    ],
    "tone": "light",
    "pages": 180,
    "fame": 92,
    "desc": "مختارات من أشهر القصائد الشعبية والفصحى الجماهيرية.",
    "toneLabel": "Balanced",
    "avgMinutes": 198
  },
  {
    "id": "cur_poet_10_764569",
    "title": "ديوان حافظ إبراهيم (شاعر النيل)",
    "author": "حافظ إبراهيم",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان حافظ إبراهيم (شاعر النيل) حافظ إبراهيم",
    "tags": [
      "poetry arts",
      "حافظ إبراهيم",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "حافظ إبراهيم",
      "عربي"
    ],
    "tone": "deep",
    "pages": 480,
    "fame": 95,
    "desc": "روائع القصائد الاجتماعية واللغوية مثل قصيدة اللغة العربية تنعى حظها.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 528
  },
  {
    "id": "cur_poet_11_262303",
    "title": "ديوان البارودي — رائد الإحياء الشعري",
    "author": "محمود سامي البارودي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان البارودي — رائد الإحياء الشعري محمود سامي البارودي",
    "tags": [
      "poetry arts",
      "محمود سامي البارودي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "محمود سامي البارودي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 95,
    "desc": "الديوان الذي أعاد للقصيدة العربية جزالتها وقوتها الكلاسيكية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_poet_12_642789",
    "title": "ديوان البحتري — السلاسة والموسيقى",
    "author": "أبو عبادة البحتري",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان البحتري — السلاسة والموسيقى أبو عبادة البحتري",
    "tags": [
      "poetry arts",
      "أبو عبادة البحتري",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو عبادة البحتري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 580,
    "fame": 94,
    "desc": "قمة الانسياب اللغوي والوصف البصري في الشعر العباسي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 638
  },
  {
    "id": "cur_poet_13_181822",
    "title": "ديوان أبي تمام — عمود الصنعة والحكمة",
    "author": "أبو تمام الطائي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان أبي تمام — عمود الصنعة والحكمة أبو تمام الطائي",
    "tags": [
      "poetry arts",
      "أبو تمام الطائي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو تمام الطائي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 95,
    "desc": "تحليل وجماليات البيان العباسي في أرقى صوره الذهنية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_poet_14_478073",
    "title": "ديوان الحماسة",
    "author": "اختيار أبي تمام",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان الحماسة اختيار أبي تمام",
    "tags": [
      "poetry arts",
      "اختيار أبي تمام",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "اختيار أبي تمام",
      "عربي"
    ],
    "tone": "deep",
    "pages": 490,
    "fame": 96,
    "desc": "أفضل ما انتقى العرب من أبيات الفروسية والحكمة والمروءة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 539
  },
  {
    "id": "cur_poet_15_475404",
    "title": "ديوان المعري — اللزوميات وسقط الزند",
    "author": "أبو العلاء المعري",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان المعري — اللزوميات وسقط الزند أبو العلاء المعري",
    "tags": [
      "poetry arts",
      "أبو العلاء المعري",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو العلاء المعري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 96,
    "desc": "أبيات فلسفية وتأملات عقلية متفردة لشاعر الفلاسفة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_poet_16_356217",
    "title": "رسالة الغفران",
    "author": "أبو العلاء المعري",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "رسالة الغفران أبو العلاء المعري",
    "tags": [
      "poetry arts",
      "أبو العلاء المعري",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو العلاء المعري",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 320,
    "fame": 97,
    "desc": "الرحلة الأدبية والخيالية البديعة في نقد الشعراء والأدب.",
    "toneLabel": "Balanced",
    "avgMinutes": 352
  },
  {
    "id": "cur_poet_17_696182",
    "title": "ديوان قيس بن الملوح (مجنون ليلى)",
    "author": "قيس بن الملوح",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان قيس بن الملوح (مجنون ليلى) قيس بن الملوح",
    "tags": [
      "poetry arts",
      "قيس بن الملوح",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "قيس بن الملوح",
      "عربي"
    ],
    "tone": "light",
    "pages": 210,
    "fame": 95,
    "desc": "أرقّ ما نُظم في الحب العذري والوجد الصادق.",
    "toneLabel": "Balanced",
    "avgMinutes": 231
  },
  {
    "id": "cur_poet_18_657636",
    "title": "ديوان عمر بن أبي ربيعة",
    "author": "عمر بن أبي ربيعة",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان عمر بن أبي ربيعة عمر بن أبي ربيعة",
    "tags": [
      "poetry arts",
      "عمر بن أبي ربيعة",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "عمر بن أبي ربيعة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 240,
    "fame": 92,
    "desc": "شعر الغزل الحضري القصصي الخفيف في الأدب الأموي.",
    "toneLabel": "Balanced",
    "avgMinutes": 264
  },
  {
    "id": "cur_poet_19_174636",
    "title": "ديوان الأعشى الكبير",
    "author": "ميمون بن قيس الأعشى",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان الأعشى الكبير ميمون بن قيس الأعشى",
    "tags": [
      "poetry arts",
      "ميمون بن قيس الأعشى",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "ميمون بن قيس الأعشى",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 91,
    "desc": "صناجة العرب ورائد الإيقاع الموسيقي في القصيدة الجاهلية.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_poet_20_236163",
    "title": "العمدة في محاسن الشعر وآدابه ونقده",
    "author": "ابن رشيق القيرواني",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "العمدة في محاسن الشعر وآدابه ونقده ابن رشيق القيرواني",
    "tags": [
      "poetry arts",
      "ابن رشيق القيرواني",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "ابن رشيق القيرواني",
      "عربي"
    ],
    "tone": "deep",
    "pages": 680,
    "fame": 96,
    "desc": "المرجع النقدي الأشهر في أوزان الشعر وبنيته ومذاهبه.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 748
  },
  {
    "id": "cur_poet_21_471629",
    "title": "الموازنة بين شعر أبي تمام والبحتري",
    "author": "أبو القاسم الآمدي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الموازنة بين شعر أبي تمام والبحتري أبو القاسم الآمدي",
    "tags": [
      "poetry arts",
      "أبو القاسم الآمدي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو القاسم الآمدي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 540,
    "fame": 93,
    "desc": "نموذج فذ في النقد التطبيقي والمقارنة البلاغية الدقيقة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 594
  },
  {
    "id": "cur_poet_22_402868",
    "title": "الشعر والشعراء",
    "author": "ابن قتيبة الدينوري",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الشعر والشعراء ابن قتيبة الدينوري",
    "tags": [
      "poetry arts",
      "ابن قتيبة الدينوري",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "ابن قتيبة الدينوري",
      "عربي"
    ],
    "tone": "deep",
    "pages": 620,
    "fame": 95,
    "desc": "مقدمة نقدية رائدة وتراجم لأبرز شعراء الجاهلية والإسلام.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 682
  },
  {
    "id": "cur_poet_23_138829",
    "title": "طبقات فحول الشعراء",
    "author": "محمد بن سلام الجمحي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "طبقات فحول الشعراء محمد بن سلام الجمحي",
    "tags": [
      "poetry arts",
      "محمد بن سلام الجمحي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "محمد بن سلام الجمحي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 560,
    "fame": 93,
    "desc": "أقدم كتاب نقدي مصنف في تاريخ الأدب العربي.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 616
  },
  {
    "id": "cur_poet_24_334344",
    "title": "البخلاء",
    "author": "أبو عثمان عمرو بن بحر الجاحظ",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "البخلاء أبو عثمان عمرو بن بحر الجاحظ",
    "tags": [
      "poetry arts",
      "أبو عثمان عمرو بن بحر ال",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أبو عثمان عمرو بن بحر ال",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 340,
    "fame": 98,
    "desc": "تحفة النثر الساخر والوصف النفسي الدقيق لطباع الناس عند الجاحظ.",
    "toneLabel": "Balanced",
    "avgMinutes": 374
  },
  {
    "id": "cur_poet_25_181262",
    "title": "الحيوان (مختارات الجاحظ)",
    "author": "الجاحظ",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الحيوان (مختارات الجاحظ) الجاحظ",
    "tags": [
      "poetry arts",
      "الجاحظ",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "الجاحظ",
      "عربي"
    ],
    "tone": "deep",
    "pages": 740,
    "fame": 95,
    "desc": "موسوعة أدبية وعلمية ولغوية فريدة بأسلوب الجاحظ الحي الساحر.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 814
  },
  {
    "id": "cur_poet_26_562090",
    "title": "الأدب والأخبار — التذكرة الحمدونية (مختارات)",
    "author": "ابن حمدون",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الأدب والأخبار — التذكرة الحمدونية (مختارات) ابن حمدون",
    "tags": [
      "poetry arts",
      "ابن حمدون",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "ابن حمدون",
      "عربي"
    ],
    "tone": "deep",
    "pages": 580,
    "fame": 91,
    "desc": "كنوز الطرائف والأمثال والأخبار البليغة في الثقافة العربية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 638
  },
  {
    "id": "cur_poet_27_487617",
    "title": "الفن والمجتمع عبر التاريخ",
    "author": "أرنولد هاوزر — ترجمة د. فؤاد زكريا",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "الفن والمجتمع عبر التاريخ أرنولد هاوزر — ترجمة د. فؤاد زكريا",
    "tags": [
      "poetry arts",
      "أرنولد هاوزر",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "أرنولد هاوزر",
      "عربي"
    ],
    "tone": "deep",
    "pages": 640,
    "fame": 94,
    "desc": "دراسة موسوعية لعلاقة الرسم والمعمار والأدب بالتحولات البشرية.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 704
  },
  {
    "id": "cur_poet_28_680102",
    "title": "تاريخ الخط العربي والفنون الإسلامية",
    "author": "د. عفيف بهنسي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "تاريخ الخط العربي والفنون الإسلامية د. عفيف بهنسي",
    "tags": [
      "poetry arts",
      "د. عفيف بهنسي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "د. عفيف بهنسي",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 280,
    "fame": 92,
    "desc": "مقدمة مرجعية لجماليات الزخرفة والرقعة والنسخ والعمارة.",
    "toneLabel": "Balanced",
    "avgMinutes": 308
  },
  {
    "id": "cur_poet_29_200739",
    "title": "علم الجمال وتاريخ الفن الحديث بالعربية",
    "author": "د. ثروت عكاشة",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "علم الجمال وتاريخ الفن الحديث بالعربية د. ثروت عكاشة",
    "tags": [
      "poetry arts",
      "د. ثروت عكاشة",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "د. ثروت عكاشة",
      "عربي"
    ],
    "tone": "balanced",
    "pages": 360,
    "fame": 94,
    "desc": "رحلة ثقافية راقية في المدارس التشكيلية والجمال البصري.",
    "toneLabel": "Balanced",
    "avgMinutes": 396
  },
  {
    "id": "cur_poet_30_760472",
    "title": "ديوان الإمام الشافعي",
    "author": "الإمام محمد بن إدريس الشافعي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "ديوان الإمام الشافعي الإمام محمد بن إدريس الشافعي",
    "tags": [
      "poetry arts",
      "الإمام محمد بن إدريس الش",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "الإمام محمد بن إدريس الش",
      "عربي"
    ],
    "tone": "light",
    "pages": 160,
    "fame": 99,
    "desc": "أبيات الحكمة والزهد والورع والهمة العالية السهلة الحفظ.",
    "toneLabel": "Balanced",
    "avgMinutes": 176
  },
  {
    "id": "cur_poet_31_276798",
    "title": "نهج البلاغة (مختارات الخطب والحكم)",
    "author": "الشريف الرضي",
    "lang": "ar",
    "cat": "poetry_arts",
    "query": "نهج البلاغة (مختارات الخطب والحكم) الشريف الرضي",
    "tags": [
      "poetry arts",
      "الشريف الرضي",
      "عربي"
    ],
    "subCat": "دواوين الشعر العربي الكلاسيكي والحديث",
    "microTags": [
      "poetry arts",
      "الشريف الرضي",
      "عربي"
    ],
    "tone": "deep",
    "pages": 520,
    "fame": 98,
    "desc": "قمة الفصاحة العربية في الخطب والوصايا والحكم البليغة.",
    "toneLabel": "Deep & Classic",
    "avgMinutes": 572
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
