# مداد | Midad (Private Source)

تطبيق قراءة واستماع أندرويد متكامل (`com.kotob.pro` — الإصدار `1.3`) يجمع بين قارئ PDF وEPUB وCBZ الداخلي، محرك ترشيحات محلي، 14 تصنيفاً متنوعاً (50+ كتاباً شهيراً في كل تصنيف مع تركيز غني على الكتب العربية)، مكتبة كتب مسموعة مع ويدجت للشاشة الرئيسية، وبحث موحّد ومترجم عبر المكتبات العربية والعالمية ومكتبات الكوميكس.

---

## أبرز المميزات
* **قارئ داخلي متقدم (`ReaderActivity`):** دعم ملفات PDF وEPUB وCBZ بالوضع الدافئ الافتراضي (`MODE_SEPIA`) أو الداكن والنهاري والمريح، مع أدوات القلم والتظليل والترجمة الفورية.
* **مكتبات الكوميكس والقصص المصورة والويبتون:** بحث ثنائي اللغة مع التحميل المباشر (`CBZ` / `CBR` / `PDF`) والقراءة الفورية داخل مداد من **بوابة الكوميكس (ComicsGate)** و**منتدى عرب كوميكس (Arab Comics)** و**YSK Comics** و**Comicverse** و**AZComics** و**WEBTOON** و**GlobalComix** و**Tapas** و**GetComics** و**Archive Comics** و**LibGen Comics**.
* **محرك ترشيحات محلي (`RecDatabaseHelper` + `recommender.js`):** ترشيحات مبنية على سجل القراءة والتقييمات والتصنيفات المفضلة باستخدام SQLite.
* **مكتبة الكتب المسموعة (`AudioPlaybackService` + `AudiobookWidgetProvider`):** استماع مباشر عبر الإنترنت أو تحميل الفصول للاستماع أوفلاين، مع ويدجت تحكم للشاشة الرئيسية.
* **عادات القراءة اليومية (`reading_habit.js` + `ReadingStreakWidgetProvider`):** متابعة سلسلة الأيام (`Streak`) والأهداف اليومية والتنبيهات.
* **طبقة حماية وتشفير متكاملة:**
  * تشفير واجهات الويب وحزم الموارد بـ `AES/GCM/NoPadding` داخل `assets/k_res.bin` (`SealVaultTool` + `VaultStore`).
  * فك التشفير في الذاكرة فقط مع ربط المفتاح ببصمة شهادة التوقيع (`AppGuard`).
  * تصغير وتعتيم الكود عبر **R8** وإزالة الرموز التصحيحية (`javac -g:none`).

---

## هيكل المشروع
* `assets/www/` — واجهة التطبيق، كتالوج الكتب، محركات البحث، ومحرك الترشيحات والمسموعات.
* `src/com/kotob/pro/` — كود أندرويد الأصلي (`MainActivity`, `ReaderActivity`, `AudioPlaybackService`, `DownloadService`, `AppGuard`, `VaultStore`, Widgets).
* `res/` — موارد أندرويد والأيقونات وتصميم الويدجت.
* `db/` — مخطط قاعدة بيانات الترشيحات (`recommendation_schema.sql`).
* `tools/` — سكربتات الحماية وتغليف الأصول (`protect_web.mjs`, `SealVaultTool.java`, `pack.py`, `devserver.py`).
* `build.ps1` — سكربت البناء والتشفير والتعتيم والتوقيع الكامل.
* `Preview_Web.bat` — معاينة سريعة للواجهة على الحاسوب.

---

## متطلبات البناء محلياً
1. Java JDK 17 وAndroid SDK (API 34 + Build Tools / `d8.jar` + `aapt2` + `zipalign` + `apksigner.jar`).
2. Node.js (لتشغيل `tools/protect_web.mjs` وفحص الصيغة `node --check`) وPython 3 (لتشغيل `tools/pack.py`).
3. إنشاء ملف المفاتيح الخاص بك داخل مجلد `keystore/` استناداً إلى `keystore/keystore.example.json`:
   ```json
   {
     "keystore": "midad-release.jks",
     "alias": "midad_release",
     "storePass": "YOUR_PASSWORD",
     "keyPass": "YOUR_PASSWORD"
   }
   ```
   *(مجلد `keystore/*.jks` و`keystore/keystore.json` مستثنيان تلقائياً عبر `.gitignore` لحماية مفاتيح الإصدار).*
4. تشغيل البناء عبر PowerShell:
   ```powershell
   powershell -ExecutionPolicy Bypass -File build.ps1
   ```
