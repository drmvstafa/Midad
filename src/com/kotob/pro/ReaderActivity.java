package com.kotob.pro;

import android.animation.ArgbEvaluator;
import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.text.InputType;
import android.text.TextUtils;
import android.util.LruCache;
import android.util.TypedValue;
import android.view.GestureDetector;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.animation.DecelerateInterpolator;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.AbsListView;
import android.widget.BaseAdapter;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParser;
import org.xmlpull.v1.XmlPullParserFactory;

import java.io.BufferedInputStream;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.StringReader;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Built-in high-performance multi-format reader for Midad:
 * PDF, EPUB, FB2, TXT/MD, HTML, CBZ, and DRM-free MOBI/PRC.
 * Supports persistent last-page/scroll resume, page bookmarks,
 * and persistent yellow/green/blue/pink sentence highlights.
 */
public class ReaderActivity extends Activity {
    public static final String EXTRA_URI = "uri";
    public static final String EXTRA_NAME = "name";
    public static final String EXTRA_TITLE = "title";

    private static final int MODE_DARK = 0;
    private static final int MODE_SEPIA = 1;
    private static final int MODE_LIGHT = 2;
    private static final int MODE_SAGE = 3;

    private static final int KIND_PDF = 0;
    private static final int KIND_WEB = 1; // EPUB, FB2, TXT, HTML, MOBI
    private static final int KIND_CBZ = 2;

    private String bookUriStr;
    private String bookName;
    private String bookTitle;
    private String bookKey;
    private SharedPreferences prefs;

    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ExecutorService renderPool = Executors.newSingleThreadExecutor();
    private final Object pdfLock = new Object();

    private int readMode = MODE_DARK;
    private int fontSizePx = 19;
    private int lineHeightIdx = 1; // 0=1.55, 1=1.9, 2=2.25
    private int marginIdx = 1;     // 0=14px, 1=26px, 2=44px
    private int fontStyleIdx = 0;  // 0=sans-serif, 1=serif (Naskh-like)
    private boolean justifyText = true;
    private int dimmerPct = 0;     // 0..70 night filter/dimmer
    private boolean cropPdfMargins = false;
    private boolean keepScreenAwake = true;
    private boolean volKeysNav = true;
    private boolean hapticsEnabled = true;
    private boolean smoothBarMotion = true;

    private float pdfScale = 1.0f;
    private float pdfTransX = 0f;
    private float pdfTransY = 0f;
    private ZoomPdfHost zoomHost;
    private boolean barsVisible = true;
    private int bookKind = KIND_PDF;
    private boolean isScribdStream = false;
    private boolean isWebStream = false;
    private boolean isWebtoonMode = false;
    private boolean isCbzWebtoonStrip = false;
    private String webStreamUrl = "";

    // Highlight, Pen Drawing & Bookmark state
    private boolean pdfHighlightMode = false;
    private boolean penMode = false;
    private String activeHighlightColor = "#fde047"; // Yellow default
    private String activePenTool = "pen"; // "pen" | "marker" | "eraser"
    private String activePenColor = "auto";
    private String activePenInkColor = "auto";
    private String activeMarkerColor = "#facc15";
    private int activePenSizeIdx = 1; // 0=thin, 1=medium, 2=thick
    private final JSONArray bookmarksArr = new JSONArray();
    private final JSONArray highlightsArr = new JSONArray();
    private final Map<Integer, List<HighlightStroke>> pdfHighlightsByPage = new HashMap<>();
    private final List<HighlightStroke> hlUndoOps = new ArrayList<>();
    private final List<HighlightStroke> hlRedoOps = new ArrayList<>();
    private final Map<Integer, List<PenStroke>> penStrokesByPage = new HashMap<>();
    private final Map<Integer, List<PenStroke>> penRedoByPage = new HashMap<>();
    private final List<PenOp> penUndoOps = new ArrayList<>();
    private final List<PenOp> penRedoOps = new ArrayList<>();
    private int webPenUndoCount = 0;
    private int webPenRedoCount = 0;
    private String webPenPayloadJson = "[]";

    // UI elements
    private FrameLayout root;
    private View dimmerOverlay;
    private LinearLayout topBar;
    private LinearLayout actionsRow;
    private LinearLayout hlPaletteBar;
    private VectorIconView hlUndoBtn, hlRedoBtn, hlDoneBtn;
    private final List<View> hlColorSwatches = new ArrayList<>();
    private LinearLayout penPaletteScroll;
    private LinearLayout penPaletteBar;
    private LinearLayout penRowTools;
    private LinearLayout penRowColors;
    private TextView penStatusTv;
    private LinearLayout botBar;
    private TextView titleTv;
    private TextView pageInfoTv;
    private TextView prevChapBtn;
    private TextView nextChapBtn;
    private SeekBar pageSeek;
    private TextView modeBtn;
    private TextView extraBtn;
    private TextView settingsBtn;
    private TextView searchBtn;
    private TextView bookmarkBtn;
    private TextView notesBtn;
    private TextView hlModeBtn;
    private TextView penModeBtn;
    private TextView markerQuickBtn;
    private TextView undoQuickBtn;
    private TextView redoQuickBtn;
    private TextView screenTrQuickBtn;
    private TextView ratingQuickBtn;
    private TextView shelfQuickBtn;
    private TextView shareQuickBtn;
    private TextView externalQuickBtn;
    private TextView detailsQuickBtn;
    private TextView sideToolQuickBtn;
    private TextView translateBtn;
    private TextView menuBtn;
    private final Map<String, TextView> toolbarBtnMap = new HashMap<>();
    private final List<String> pinnedTopTools = new ArrayList<>();
    private static final String DEFAULT_PINNED_TOOLS = "search,pen,translate,mode";
    private boolean readerRestrictComicWeb = false;
    private LinearLayout botChapRow;
    private TextView botChapTv;
    private FrameLayout sideEdgeWrap;
    private View sideEdgeBar;
    private View screenCropOverlay;
    private String sideToolAction = "pen";
    private boolean sideToolOnLeft = true;
    private float sideToolYFrac = 0.48f;
    private int lastChromeBg = Color.parseColor("#efe5cd");
    private int lastChromeBarBg = Color.parseColor("#F01b1c1f");
    private ValueAnimator themeBgAnim;
    private TextView loadingTv;
    private VectorIconView penToolPenBtn, penToolMarkerBtn, penToolEraserBtn;
    private VectorIconView penUndoBtn, penRedoBtn, penClearBtn, penDoneBtn;
    private final List<VectorIconView> penSizeBtns = new ArrayList<>();
    private final List<View> penColorSwatches = new ArrayList<>();

    // PDF / CBZ page list state
    private ParcelFileDescriptor pdfFd;
    private PdfRenderer pdfRenderer;
    private File pdfSourceFile;
    private SimplePdfTextExtractor pdfExtractor;
    private int pdfPageCount = 0;
    private int currentPdfPage = 0;
    private volatile int visFirst = 0;
    private volatile int visLast = 2;
    private float pdfAspectRatio = 1.38f;
    private final RectF pdfCropRect = new RectF(0f, 0f, 1f, 1f);
    private ListView pdfList;
    private PdfAdapter pdfAdapter;
    private LruCache<Integer, Bitmap> pageCache;
    private ColorMatrixColorFilter darkPdfFilter;
    private ColorMatrixColorFilter sepiaPdfFilter;
    private ColorMatrixColorFilter sagePdfFilter;
    private boolean userSeeking = false;
    private final List<File> cbzImages = new ArrayList<>();

    // Reflowable WebView state (EPUB, FB2, TXT, HTML, MOBI)
    private WebView epubWeb;
    private File workDir;
    private final List<ChapterEntry> chapters = new ArrayList<>();
    private int currentChapter = 0;
    private float pendingRestoreScrollPct = -1f;
    private String pendingSearchNeedle = "";
    private float currentScrollPct = 0f;
    private int webCurrentPage = 0;
    private int webTotalPages = 1;
    private final java.util.Set<Integer> sessionReadPages = new java.util.HashSet<>();
    private Runnable pendingSeekPrefetch;
    private Runnable pendingOrientSync;
    private boolean webChapterReady = false;
    private boolean continuousFlow = false;
    private File continuousFlowFile = null;
    private String targetTranslateLang = "ar";
    private boolean showingTranslatedBook = false;
    private File translatedFlowFile = null;
    private final ExecutorService translatePool = Executors.newSingleThreadExecutor();
    private final AtomicInteger trSessionSeq = new AtomicInteger(0);
    private volatile int priorityTrPage = -1;
    private final List<TrPageSlice> trSourcePages = new ArrayList<>();
    private final Map<Integer, String> trCompletedHtml = new ConcurrentHashMap<>();
    private volatile boolean pdfWasSwitchedToTranslatedWeb = false;
    private volatile int trTargetStartPage = -1;
    private volatile String trActiveLang = "ar";
    private TextView trLiveBannerTv;

    private static class TrPageSlice {
        final String title;
        final String sourceText;
        final int chapIdx;
        TrPageSlice(String t, String s, int c) { title = t; sourceText = s; chapIdx = c; }
    }

    private boolean isWebDisplaying() {
        return epubWeb != null && (bookKind == KIND_WEB || (showingTranslatedBook && pdfWasSwitchedToTranslatedWeb));
    }

    private static class ChapterEntry {
        String title;
        String filePath;
        ChapterEntry(String t, String f) { title = t; filePath = f; }
    }

    private static class HighlightStroke {
        String id;
        int page;
        float x1, y1, x2, y2;
        String color;
    }

    private static class PenStroke {
        String id;
        int page;
        String tool; // "pen" or "marker"
        String color; // "auto" or "#RRGGBB"
        float widthNorm;
        final List<Float> pts = new ArrayList<>(); // interleaved x, y normalized [0..1]
        transient Path cachedPath;
        transient float cachedW = -1f;
        transient float cachedH = -1f;
        transient float cachedL = 0f;
        transient float cachedT = 0f;
    }

    private static class PenOp {
        static final int ADD = 1;
        static final int ERASE = 2;
        static final int CLEAR = 3;
        int type;
        int page;
        final List<PenStroke> strokes = new ArrayList<>();

        PenOp(int t, int p, List<PenStroke> list) {
            type = t;
            page = p;
            if (list != null) strokes.addAll(list);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!AppGuard.quickCheck(this)) {
            finishAndRemoveTask();
            return;
        }
        prefs = getSharedPreferences("waraq_reader", MODE_PRIVATE);
        readMode = prefs.getInt("mode", MODE_SEPIA);
        fontSizePx = prefs.getInt("epub_font", 19);
        lineHeightIdx = Math.max(0, Math.min(2, prefs.getInt("line_h", 1)));
        marginIdx = Math.max(0, Math.min(2, prefs.getInt("margin_idx", 1)));
        fontStyleIdx = Math.max(0, Math.min(1, prefs.getInt("font_style", 0)));
        justifyText = prefs.getBoolean("justify", true);
        dimmerPct = Math.max(0, Math.min(70, prefs.getInt("dimmer_pct", 0)));
        cropPdfMargins = prefs.getBoolean("crop_pdf", false);
        keepScreenAwake = prefs.getBoolean("keep_awake", true);
        volKeysNav = prefs.getBoolean("vol_keys", true);
        hapticsEnabled = prefs.getBoolean("haptics_enabled", true);
        smoothBarMotion = prefs.getBoolean("smooth_motion", true);
        sideToolAction = prefs.getString("side_tool_action", "pen");
        sideToolOnLeft = prefs.getBoolean("side_tool_left", true);
        sideToolYFrac = Math.max(0.14f, Math.min(0.84f, prefs.getFloat("side_tool_y", 0.48f)));
        activePenInkColor = prefs.getString("pen_ink_color", "auto");
        activeMarkerColor = prefs.getString("pen_marker_color", "#facc15");
        activePenColor = activePenInkColor;
        loadPinnedTopTools();

        Intent it = getIntent();
        bookUriStr = it.getStringExtra(EXTRA_URI);
        bookName = it.getStringExtra(EXTRA_NAME);
        bookTitle = it.getStringExtra(EXTRA_TITLE);
        if (TextUtils.isEmpty(bookTitle)) bookTitle = !TextUtils.isEmpty(bookName) ? bookName : "قارئ مداد";
        bookKey = String.valueOf((bookUriStr == null ? "" : bookUriStr).hashCode());

        Window w = getWindow();
        int preBg = readMode == MODE_DARK ? Color.parseColor("#141517") : (readMode == MODE_SEPIA ? Color.parseColor("#efe5cd") : (readMode == MODE_SAGE ? Color.parseColor("#e3ece4") : Color.parseColor("#f1f5f9")));
        lastChromeBg = preBg;
        lastChromeBarBg = readMode == MODE_DARK ? Color.parseColor("#F01b1c1f") : preBg;
        w.setStatusBarColor(preBg);
        w.setNavigationBarColor(preBg);

        loadAnnotations();
        targetTranslateLang = prefs != null ? prefs.getString("tr_target_lang", "ar") : "ar";
        initFilters();
        buildUi();
        applyWindowFlags();

        if (TextUtils.isEmpty(bookUriStr)) {
            showError("لا يوجد ملف للقراءة");
            return;
        }

        openByDetectedFormat();
        applyThemeChrome();
        if (smoothBarMotion && root != null) {
            root.setAlpha(0f);
            root.setScaleX(0.98f);
            root.setScaleY(0.98f);
            root.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(220)
                    .setInterpolator(new DecelerateInterpolator()).start();
        }
    }

    private void openByDetectedFormat() {
        String rawUri = bookUriStr == null ? "" : bookUriStr.trim();
        if (rawUri.startsWith("webtoon://") || (rawUri.startsWith("webreader://") && rawUri.toLowerCase(Locale.ROOT).contains("webtoons.com/"))) {
            String target = rawUri.startsWith("webtoon://")
                    ? rawUri.substring("webtoon://".length()).trim()
                    : rawUri.substring("webreader://".length()).trim();
            if (target.startsWith("http://") || target.startsWith("https://")) {
                isWebtoonMode = true;
                isWebStream = false;
                isScribdStream = false;
                webStreamUrl = target;
                bookKind = KIND_WEB;
                setupWebtoonReaderMode(target);
                return;
            }
        }
        if (rawUri.startsWith("webreader://")) {
            String target = rawUri.substring("webreader://".length()).trim();
            if (target.startsWith("http://") || target.startsWith("https://")) {
                isWebStream = true;
                isScribdStream = true;
                webStreamUrl = target;
                bookKind = KIND_WEB;
                setupWebStreamReaderMode(target, false);
                return;
            }
        }
        if (rawUri.startsWith("scribd://") || rawUri.toLowerCase(Locale.ROOT).contains("scribd.com/")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d{6,12})").matcher(rawUri);
            if (m.find()) {
                isScribdStream = true;
                bookKind = KIND_WEB;
                setupWebStreamReaderMode(m.group(1), true);
                return;
            }
        }
        String lower = ((bookName == null ? "" : bookName) + " " + bookUriStr).toLowerCase(Locale.ROOT);
        if (lower.contains(".cbz")) {
            bookKind = KIND_CBZ;
            setupCbzMode();
        } else if (lower.contains(".epub")) {
            bookKind = KIND_WEB;
            setupWebBookMode("epub");
        } else if (lower.contains(".fb2")) {
            bookKind = KIND_WEB;
            setupWebBookMode("fb2");
        } else if (lower.contains(".txt") || lower.contains(".md")) {
            bookKind = KIND_WEB;
            setupWebBookMode("txt");
        } else if (lower.contains(".html") || lower.contains(".htm") || lower.contains(".xhtml")) {
            bookKind = KIND_WEB;
            setupWebBookMode("html");
        } else if (lower.contains(".mobi") || lower.contains(".prc") || lower.contains(".azw3")) {
            bookKind = KIND_WEB;
            setupWebBookMode(lower.contains(".azw3") ? "azw3" : "mobi");
        } else if (lower.contains(".djvu")) {
            showUnsupportedOfferExternal("صيغة هذا الكتاب (DjVu) خاصة.\nيمكنك فتحه مباشرة بقارئ خارجي مثبت على التابلت.");
        } else if (lower.contains(".pdf")) {
            bookKind = KIND_PDF;
            setupPdfMode();
        } else {
            // Sniff magic bytes cleanly for content:// URIs without clear extension
            renderPool.execute(() -> {
                String detected = sniffFormat();
                ui.post(() -> {
                    if ("epub".equals(detected) || "fb2".equals(detected) || "html".equals(detected)
                            || "txt".equals(detected) || "mobi".equals(detected)) {
                        bookKind = KIND_WEB;
                        setupWebBookMode(detected);
                    } else if ("cbz".equals(detected)) {
                        bookKind = KIND_CBZ;
                        setupCbzMode();
                    } else {
                        bookKind = KIND_PDF;
                        setupPdfMode();
                    }
                    applyThemeChrome();
                });
            });
        }
    }

    private String sniffFormat() {
        try (InputStream in = openUriStream()) {
            if (in == null) return "pdf";
            byte[] head = new byte[128];
            int n = in.read(head);
            if (n <= 0) return "pdf";
            String s = new String(head, 0, n, StandardCharsets.ISO_8859_1);
            if (s.startsWith("%PDF")) return "pdf";
            if (n >= 68 && new String(head, 60, 8, StandardCharsets.ISO_8859_1).equals("BOOKMOBI")) return "mobi";
            if (head[0] == 'P' && head[1] == 'K') {
                return s.contains("mimetype") || s.contains("epub") ? "epub" : "cbz";
            }
            String trim = s.trim().toLowerCase(Locale.ROOT);
            if (trim.contains("<fictionbook")) return "fb2";
            if (trim.contains("<html") || trim.contains("<!doctype html")) return "html";
            int printable = 0;
            for (int i = 0; i < n; i++) {
                int b = head[i] & 0xFF;
                if (b == 9 || b == 10 || b == 13 || b >= 32) printable++;
            }
            if (printable > (n * 85) / 100) return "txt";
        } catch (Exception ignored) { }
        return "pdf";
    }

    private void showUnsupportedOfferExternal(String msg) {
        loadingTv.setText(msg + "\n\nاضغط هنا لفتح الكتاب في قارئ خارجي");
        loadingTv.setTextColor(Color.parseColor("#34d399"));
        loadingTv.setVisibility(View.VISIBLE);
        loadingTv.setOnClickListener(v -> {
            if (!BookStorage.openBookUri(ReaderActivity.this, bookUriStr, bookName)) {
                Toast.makeText(ReaderActivity.this, "لا يوجد قارئ خارجي مثبت", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void initFilters() {
        ColorMatrix dark = new ColorMatrix(new float[]{
                -0.753f, 0f, 0f, 0f, 214f,
                0f, -0.737f, 0f, 0f, 210f,
                0f, 0f, -0.690f, 0f, 200f,
                0f, 0f, 0f, 1f, 0f
        });
        darkPdfFilter = new ColorMatrixColorFilter(dark);

        ColorMatrix sepia = new ColorMatrix(new float[]{
                0.96f, 0f, 0f, 0f, 0f,
                0f, 0.92f, 0f, 0f, 0f,
                0f, 0f, 0.83f, 0f, 0f,
                0f, 0f, 0f, 1f, 0f
        });
        sepiaPdfFilter = new ColorMatrixColorFilter(sepia);

        ColorMatrix sage = new ColorMatrix(new float[]{
                0.85f, 0f, 0f, 0f, 4f,
                0f, 0.92f, 0f, 0f, 6f,
                0f, 0f, 0.86f, 0f, 2f,
                0f, 0f, 0f, 1f, 0f
        });
        sagePdfFilter = new ColorMatrixColorFilter(sage);

        int maxMemKb = (int) (Runtime.getRuntime().maxMemory() / 1024);
        int cacheKb = Math.min(72 * 1024, Math.max(20 * 1024, maxMemKb / 3));
        pageCache = new LruCache<Integer, Bitmap>(cacheKb) {
            @Override
            protected int sizeOf(Integer key, Bitmap bmp) {
                return bmp.getByteCount() / 1024;
            }
        };
    }

    private void applyWindowFlags() {
        Window w = getWindow();
        if (w != null) {
            if (keepScreenAwake) w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
        applyImmersiveFullscreen();
        if (dimmerOverlay != null) {
            int alpha = dimmerPct <= 0 ? 0 : Math.min(185, Math.round(dimmerPct * 2.3f));
            dimmerOverlay.setBackgroundColor(Color.argb(alpha, 0, 0, 0));
            dimmerOverlay.setVisibility(alpha > 0 ? View.VISIBLE : View.GONE);
        }
    }

    @SuppressWarnings("deprecation")
    private void applyImmersiveFullscreen() {
        try {
            Window w = getWindow();
            if (w == null) return;
            w.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            if (Build.VERSION.SDK_INT >= 28) {
                WindowManager.LayoutParams lp = w.getAttributes();
                if (lp.layoutInDisplayCutoutMode != WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES) {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                    w.setAttributes(lp);
                }
            }
            View decor = w.getDecorView();
            if (decor == null) return;
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsetsController ic = decor.getWindowInsetsController();
                if (ic != null) {
                    ic.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    if (!barsVisible) {
                        ic.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    } else {
                        ic.hide(WindowInsets.Type.statusBars());
                        ic.show(WindowInsets.Type.navigationBars());
                    }
                }
            }
            int vis = decor.getSystemUiVisibility();
            vis |= View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            if (!barsVisible) {
                vis |= View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            } else {
                vis &= ~View.SYSTEM_UI_FLAG_HIDE_NAVIGATION;
            }
            decor.setSystemUiVisibility(vis);
        } catch (Exception ignored) { }
    }

    private void applyResponsiveBarSizing(Configuration cfg) {
        boolean isLand = cfg != null
                ? cfg.orientation == Configuration.ORIENTATION_LANDSCAPE
                : getResources().getDisplayMetrics().widthPixels > getResources().getDisplayMetrics().heightPixels;
        if (topBar != null) {
            topBar.setPadding(dp(10), dp(isLand ? 5 : 8), dp(10), dp(isLand ? 5 : 8));
        }
        if (botBar != null) {
            botBar.setPadding(dp(12), dp(isLand ? 5 : 9), dp(12), dp(isLand ? 6 : 11));
        }
    }

    private void buildUi() {
        root = new FrameLayout(this);

        loadingTv = new TextView(this);
        loadingTv.setText("جاري فتح الكتاب...");
        loadingTv.setTextColor(Color.parseColor("#94a3b8"));
        loadingTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        loadingTv.setGravity(Gravity.CENTER);
        loadingTv.setPadding(dp(24), dp(24), dp(24), dp(24));
        root.addView(loadingTv, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Soft hardware-accelerated dimmer overlay (dims book content only, never touches menus)
        dimmerOverlay = new View(this);
        dimmerOverlay.setClickable(false);
        dimmerOverlay.setFocusable(false);
        dimmerOverlay.setVisibility(View.GONE);
        root.addView(dimmerOverlay, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Top container holding main bar + collapsible PDF highlight palette
        LinearLayout topWrap = new LinearLayout(this);
        topWrap.setOrientation(LinearLayout.VERTICAL);

        topBar = new LinearLayout(this);
        topBar.setOrientation(LinearLayout.HORIZONTAL);
        topBar.setGravity(Gravity.CENTER_VERTICAL);
        topBar.setPadding(dp(10), dp(8), dp(10), dp(8));

        TextView backBtn = makePillBtn("رجوع", v -> finish());
        topBar.addView(backBtn);

        titleTv = new TextView(this);
        titleTv.setText(bookTitle);
        titleTv.setSingleLine(true);
        titleTv.setEllipsize(TextUtils.TruncateAt.END);
        titleTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        titleTv.setTypeface(null, Typeface.BOLD);
        titleTv.setPadding(dp(10), 0, dp(10), 0);
        titleTv.setOnClickListener(v -> showBookDetailsDialog());
        topBar.addView(titleTv, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        HorizontalScrollView actionsScroll = new HorizontalScrollView(this);
        actionsScroll.setHorizontalScrollBarEnabled(false);
        actionsRow = new LinearLayout(this);
        actionsRow.setOrientation(LinearLayout.HORIZONTAL);
        actionsRow.setGravity(Gravity.CENTER_VERTICAL);

        bookmarkBtn = makePillBtn("تعليم", v -> toggleCurrentBookmark());
        notesBtn = makePillBtn("الإشارات", v -> showAnnotationsDialog());
        searchBtn = makePillBtn("بحث", v -> showInBookSearchDialog());
        hlModeBtn = makePillBtn("تظليل", v -> togglePdfHighlightMode());
        penModeBtn = makePillBtn("قلم", v -> togglePenModeFor("pen"));
        markerQuickBtn = makePillBtn("ماركر", v -> togglePenModeFor("marker"));
        undoQuickBtn = makePillBtn("↩ تراجع", v -> performSmartUndo());
        redoQuickBtn = makePillBtn("↪ إعادة", v -> performSmartRedo());
        translateBtn = makePillBtn("ترجمة", v -> showTranslateMenuDialog(""));
        screenTrQuickBtn = makePillBtn("ترجمة شاشة", v -> startCropTranslateFlow(true));
        settingsBtn = makePillBtn("خصائص Aa", v -> showReaderSettingsDialog());
        extraBtn = makePillBtn("الفصول", v -> handleExtraAction());
        modeBtn = makePillBtn("داكن", v -> cycleMode());
        ratingQuickBtn = makePillBtn("تقييم", v -> showRatingDialog());
        shelfQuickBtn = makePillBtn("قوائمي", v -> showShelfSubmenuDialog());
        shareQuickBtn = makePillBtn("مشاركة", v -> shareBookFile());
        externalQuickBtn = makePillBtn("قارئ خارجي", v -> {
            if (!BookStorage.openBookUri(ReaderActivity.this, bookUriStr, bookName)) {
                Toast.makeText(ReaderActivity.this, "لا يوجد قارئ خارجي مثبت", Toast.LENGTH_SHORT).show();
            }
        });
        detailsQuickBtn = makePillBtn("حول", v -> showBookDetailsDialog());
        sideToolQuickBtn = makePillBtn("الأداة الجانبية", v -> showSideToolPickerDialog());
        menuBtn = makePillBtn("⋮ القائمة", v -> showReaderMainMenuDialog());

        toolbarBtnMap.clear();
        toolbarBtnMap.put("search", searchBtn);
        toolbarBtnMap.put("pen", penModeBtn);
        toolbarBtnMap.put("marker", markerQuickBtn);
        toolbarBtnMap.put("undo", undoQuickBtn);
        toolbarBtnMap.put("redo", redoQuickBtn);
        toolbarBtnMap.put("hl", hlModeBtn);
        toolbarBtnMap.put("translate", translateBtn);
        toolbarBtnMap.put("screenshot_tr", screenTrQuickBtn);
        toolbarBtnMap.put("mode", modeBtn);
        toolbarBtnMap.put("bookmark", bookmarkBtn);
        toolbarBtnMap.put("notes", notesBtn);
        toolbarBtnMap.put("settings", settingsBtn);
        toolbarBtnMap.put("chapters", extraBtn);
        toolbarBtnMap.put("rating", ratingQuickBtn);
        toolbarBtnMap.put("shelf", shelfQuickBtn);
        toolbarBtnMap.put("share", shareQuickBtn);
        toolbarBtnMap.put("external", externalQuickBtn);
        toolbarBtnMap.put("details", detailsQuickBtn);
        toolbarBtnMap.put("side_tool", sideToolQuickBtn);
        for (Map.Entry<String, TextView> en : toolbarBtnMap.entrySet()) {
            final String tid = en.getKey();
            en.getValue().setOnLongClickListener(v -> {
                hapticTap(v);
                showToolQuickPlacementDialog(tid);
                return true;
            });
        }

        rebuildTopToolbarActions();
        actionsScroll.addView(actionsRow);
        topBar.addView(actionsScroll);
        topWrap.addView(topBar);

        // Highlight palette bar (compact centered vector icons + color dots, fits screen width)
        hlPaletteBar = new LinearLayout(this);
        hlPaletteBar.setOrientation(LinearLayout.HORIZONTAL);
        hlPaletteBar.setGravity(Gravity.CENTER);
        hlPaletteBar.setPadding(dp(10), dp(6), dp(10), dp(8));
        hlPaletteBar.setVisibility(View.GONE);

        hlColorSwatches.clear();
        addColorSwatch(hlPaletteBar, "أصفر", "#fde047");
        addColorSwatch(hlPaletteBar, "أخضر", "#86efac");
        addColorSwatch(hlPaletteBar, "أزرق", "#93c5fd");
        addColorSwatch(hlPaletteBar, "وردي", "#f9a8d4");

        LinearLayout.LayoutParams ulp = new LinearLayout.LayoutParams(dp(34), dp(32));
        ulp.setMarginStart(dp(8));
        hlUndoBtn = makeIconBtn("undo", "تراجع عن التظليل", v -> undoLastPdfHighlight());
        hlPaletteBar.addView(hlUndoBtn, ulp);
        LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(dp(34), dp(32));
        rlp.setMarginStart(dp(6));
        hlRedoBtn = makeIconBtn("redo", "إعادة التظليل", v -> redoLastPdfHighlight());
        hlPaletteBar.addView(hlRedoBtn, rlp);
        hlDoneBtn = makeIconBtn("check", "إنهاء التظليل", v -> togglePdfHighlightMode());
        hlPaletteBar.addView(hlDoneBtn, rlp);
        topWrap.addView(hlPaletteBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        buildPenPaletteBar(topWrap);

        trLiveBannerTv = new TextView(this);
        trLiveBannerTv.setVisibility(View.GONE);
        trLiveBannerTv.setGravity(Gravity.CENTER);
        trLiveBannerTv.setTextColor(Color.parseColor("#ecfdf5"));
        trLiveBannerTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        trLiveBannerTv.setTypeface(null, Typeface.BOLD);
        trLiveBannerTv.setPadding(dp(14), dp(6), dp(14), dp(6));
        trLiveBannerTv.setBackgroundColor(Color.parseColor("#CC065f46"));
        trLiveBannerTv.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                    .setTitle("الترجمة البلاغية في الخلفية")
                    .setMessage("تتم ترجمة باقي صفحات الكتاب تلقائياً أولاً بأول دون مقاطعة القراءة.\nهل تريد إيقاف الترجمة في الخلفية؟")
                    .setPositiveButton("إيقاف", (d, w) -> {
                        trSessionSeq.incrementAndGet();
                        trLiveBannerTv.setVisibility(View.GONE);
                    })
                    .setNegativeButton("متابعة القراءة", null)
                    .show();
        });
        topWrap.addView(trLiveBannerTv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        root.addView(topWrap, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP));

        // Bottom control bar with dynamic Chapter TOC strip + Prev / Jumpable Page Info / SeekBar / Next
        botBar = new LinearLayout(this);
        botBar.setOrientation(LinearLayout.VERTICAL);
        botBar.setPadding(dp(12), dp(7), dp(12), dp(10));

        botChapRow = new LinearLayout(this);
        botChapRow.setOrientation(LinearLayout.HORIZONTAL);
        botChapRow.setGravity(Gravity.CENTER_VERTICAL);
        botChapRow.setPadding(dp(10), dp(4), dp(10), dp(6));
        botChapRow.setVisibility(View.GONE);
        botChapRow.setOnClickListener(v -> showChapterDialog());

        botChapTv = new TextView(this);
        botChapTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        botChapTv.setTypeface(null, Typeface.BOLD);
        botChapTv.setSingleLine(true);
        botChapTv.setEllipsize(TextUtils.TruncateAt.END);
        botChapRow.addView(botChapTv, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView chapOpenTag = new TextView(this);
        chapOpenTag.setText("الفصول ▾");
        chapOpenTag.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f);
        chapOpenTag.setTypeface(null, Typeface.BOLD);
        chapOpenTag.setPadding(dp(8), dp(2), dp(8), dp(2));
        botChapRow.addView(chapOpenTag);
        botBar.addView(botChapRow, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        LinearLayout botNavRow = new LinearLayout(this);
        botNavRow.setOrientation(LinearLayout.HORIZONTAL);
        botNavRow.setGravity(Gravity.CENTER_VERTICAL);

        prevChapBtn = makePillBtn("‹", v -> stepLocation(-1));
        prevChapBtn.setPadding(dp(11), dp(5), dp(11), dp(5));
        botNavRow.addView(prevChapBtn);

        pageInfoTv = new TextView(this);
        pageInfoTv.setText("0 / 0");
        pageInfoTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        pageInfoTv.setTypeface(null, Typeface.BOLD);
        pageInfoTv.setPadding(dp(10), dp(4), dp(8), dp(4));
        pageInfoTv.setOnClickListener(v -> showJumpToPageDialog());
        botNavRow.addView(pageInfoTv);

        pageSeek = new SeekBar(this);
        pageSeek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (!fromUser) return;
                int tot = isWebDisplaying()
                        ? Math.max(1, webTotalPages > 1 ? webTotalPages : Math.max(1, chapters.size()))
                        : Math.max(1, pdfPageCount);
                updatePageLabel(progress, tot);
                if (isWebDisplaying()) {
                    if (epubWeb != null && webChapterReady && webTotalPages > 1) {
                        if (pendingSeekPrefetch != null) ui.removeCallbacks(pendingSeekPrefetch);
                        final int targetPg = progress;
                        pendingSeekPrefetch = () -> {
                            if (epubWeb != null && webChapterReady) {
                                epubWeb.evaluateJavascript("window._mdGoPage&&window._mdGoPage(" + targetPg + ",true);", null);
                            }
                        };
                        ui.postDelayed(pendingSeekPrefetch, 45);
                    }
                } else if (bookKind == KIND_PDF && progress >= 0 && progress < pdfPageCount) {
                    if (pendingSeekPrefetch != null) ui.removeCallbacks(pendingSeekPrefetch);
                    pendingSeekPrefetch = () -> {
                        if (pageCache.get(progress) == null) {
                            renderPool.execute(() -> renderPdfPage(progress));
                        }
                    };
                    ui.postDelayed(pendingSeekPrefetch, 40);
                }
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) { userSeeking = true; }

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {
                userSeeking = false;
                if (pendingSeekPrefetch != null) ui.removeCallbacks(pendingSeekPrefetch);
                int pIdx = seekBar.getProgress();
                jumpToLocation(pIdx, 0f);
            }
        });
        botNavRow.addView(pageSeek, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        nextChapBtn = makePillBtn("›", v -> stepLocation(1));
        nextChapBtn.setPadding(dp(11), dp(5), dp(11), dp(5));
        botNavRow.addView(nextChapBtn);
        botBar.addView(botNavRow, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        root.addView(botBar, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));

        buildFloatingSideAssistant();

        applyResponsiveBarSizing(getResources().getConfiguration());
        setContentView(root);
        applyImmersiveFullscreen();
    }

    private void updatePageLabel(int idx, int total) {
        int safeTotal = Math.max(1, total);
        int safeIdx = Math.max(0, Math.min(safeTotal - 1, idx));
        int pct = safeTotal <= 1 ? 100 : Math.round(((safeIdx + 1) * 100f) / safeTotal);
        if (pageInfoTv != null) pageInfoTv.setText((safeIdx + 1) + " / " + safeTotal + " • " + pct + "%");
        if (prevChapBtn != null) prevChapBtn.setAlpha(safeIdx > 0 ? 1f : 0.42f);
        if (nextChapBtn != null) nextChapBtn.setAlpha(safeIdx < safeTotal - 1 ? 1f : 0.42f);
        updateBottomChapterBar();
    }

    private int resolveActiveChapterIndex() {
        if (chapters.isEmpty()) return -1;
        if (bookKind == KIND_PDF) {
            int active = 0;
            for (int i = 0; i < chapters.size(); i++) {
                try {
                    int pIdx = Integer.parseInt(chapters.get(i).filePath);
                    if (pIdx <= currentPdfPage) active = i;
                    else break;
                } catch (Exception ignored) { }
            }
            return active;
        }
        return Math.max(0, Math.min(chapters.size() - 1, currentChapter));
    }

    private void updateBottomChapterBar() {
        if (botChapRow == null || botChapTv == null) return;
        boolean hasRealChapters = !isScribdStream && (chapters.size() > 1 || (bookKind == KIND_WEB && chapters.size() == 1 && !TextUtils.isEmpty(chapters.get(0).title) && !chapters.get(0).title.equals(bookTitle)));
        if (!hasRealChapters) {
            botChapRow.setVisibility(View.GONE);
            return;
        }
        int activeIdx = resolveActiveChapterIndex();
        if (activeIdx < 0 || activeIdx >= chapters.size()) {
            botChapRow.setVisibility(View.GONE);
            return;
        }
        botChapRow.setVisibility(View.VISIBLE);
        String cTitle = chapters.get(activeIdx).title;
        botChapTv.setText("الفصل (" + (activeIdx + 1) + "/" + chapters.size() + "): " + cTitle);
    }

    private void stepLocation(int delta) {
        if (isWebDisplaying()) {
            if (webTotalPages > 1) {
                int nxtPage = Math.max(0, Math.min(webTotalPages - 1, webCurrentPage + delta));
                jumpToLocation(nxtPage, 0f);
            } else if (!showingTranslatedBook) {
                int nxt = currentChapter + delta;
                if (nxt >= 0 && nxt < chapters.size()) {
                    pendingRestoreScrollPct = 0f;
                    loadWebChapter(nxt);
                }
            }
        } else if (pdfList != null) {
            int nxt = Math.max(0, Math.min(pdfPageCount - 1, currentPdfPage + delta));
            jumpToLocation(nxt, 0f);
        }
    }

    private int[] getReaderThemePalette() {
        if (readMode == MODE_DARK) {
            return new int[]{
                    Color.parseColor("#141517"),
                    Color.parseColor("#F21b1c1f"),
                    Color.parseColor("#e5e2d8"),
                    Color.parseColor("#27292e"),
                    Color.parseColor("#34d399")
            };
        } else if (readMode == MODE_SEPIA) {
            return new int[]{
                    Color.parseColor("#efe5cd"),
                    Color.parseColor("#F5eadbbb"),
                    Color.parseColor("#3d2f1e"),
                    Color.parseColor("#dfd1b0"),
                    Color.parseColor("#9a540d")
            };
        } else if (readMode == MODE_SAGE) {
            return new int[]{
                    Color.parseColor("#e3ece4"),
                    Color.parseColor("#F5d5e4d7"),
                    Color.parseColor("#1b2d22"),
                    Color.parseColor("#c6dac9"),
                    Color.parseColor("#047857")
            };
        }
        return new int[]{
                Color.parseColor("#f1f5f9"),
                Color.parseColor("#F5ffffff"),
                Color.parseColor("#0f172a"),
                Color.parseColor("#e2e8f0"),
                Color.parseColor("#059669")
        };
    }

    private AlertDialog.Builder newThemedDialogBuilder() {
        int themeRes = readMode == MODE_DARK
                ? android.R.style.Theme_DeviceDefault_Dialog_Alert
                : android.R.style.Theme_DeviceDefault_Light_Dialog_Alert;
        return new AlertDialog.Builder(this, themeRes);
    }

    private static final String[] ALL_DOCKABLE_TOOL_IDS = new String[]{
            "search", "pen", "marker", "undo", "redo", "hl",
            "translate", "screenshot_tr", "mode", "bookmark", "notes",
            "settings", "chapters", "rating", "shelf", "share", "external", "details", "side_tool"
    };

    private String getDockableToolLabel(String id) {
        if ("search".equals(id)) return "بحث في الكتاب";
        if ("pen".equals(id)) return "قلم حبر / رسم";
        if ("marker".equals(id)) return "ماركر تظليل ملون";
        if ("undo".equals(id)) return "↩ تراجع (قلم / تظليل)";
        if ("redo".equals(id)) return "↪ إعادة الخط المُتراجع عنه";
        if ("hl".equals(id)) return "تظليل سطور PDF بالمستطيل";
        if ("translate".equals(id)) return "ترجمة (فوري / صفحة)";
        if ("screenshot_tr".equals(id)) return "لقطة شاشة ← Google Translate";
        if ("mode".equals(id)) return "المظهر (داكن/دافئ/مريح/نهاري)";
        if ("bookmark".equals(id)) return "تعليم الصفحة بإشارة";
        if ("notes".equals(id)) return "الإشارات والملاحظات والتظليلات";
        if ("settings".equals(id)) return "خصائص القراءة والمظهر (Aa)";
        if ("chapters".equals(id)) return "فهرس الفصول / التكبير";
        if ("rating".equals(id)) return "تقييمي للكتاب";
        if ("shelf".equals(id)) return "إضافة إلى القوائم...";
        if ("share".equals(id)) return "مشاركة الملف";
        if ("external".equals(id)) return "فتح في قارئ خارجي";
        if ("details".equals(id)) return "حول المستند والكتاب";
        if ("side_tool".equals(id)) return "تخصيص الأداة الجانبية";
        return id;
    }

    private void loadPinnedTopTools() {
        pinnedTopTools.clear();
        String raw = prefs != null ? prefs.getString("reader_pinned_tools", DEFAULT_PINNED_TOOLS) : DEFAULT_PINNED_TOOLS;
        if (!TextUtils.isEmpty(raw)) {
            for (String s : raw.split(",")) {
                String k = s.trim();
                if (!k.isEmpty() && !pinnedTopTools.contains(k) && toolbarBtnExistsOrValid(k)) {
                    pinnedTopTools.add(k);
                }
            }
        }
    }

    private boolean toolbarBtnExistsOrValid(String id) {
        for (String t : ALL_DOCKABLE_TOOL_IDS) if (t.equals(id)) return true;
        return false;
    }

    private void savePinnedTopTools() {
        if (prefs == null) return;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < pinnedTopTools.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(pinnedTopTools.get(i));
        }
        prefs.edit().putString("reader_pinned_tools", sb.toString()).apply();
    }

    private boolean isToolVisibleForBookFormat(String id) {
        if ("hl".equals(id)) return bookKind == KIND_PDF;
        if (readerRestrictComicWeb) {
            return !"hl".equals(id) && !"pen".equals(id) && !"marker".equals(id)
                    && !"undo".equals(id) && !"redo".equals(id) && !"translate".equals(id) && !"search".equals(id);
        }
        return true;
    }

    private void rebuildTopToolbarActions() {
        if (actionsRow == null) return;
        actionsRow.removeAllViews();
        boolean first = true;
        for (String id : pinnedTopTools) {
            if (!isToolVisibleForBookFormat(id)) continue;
            TextView btn = toolbarBtnMap.get(id);
            if (btn == null) continue;
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            if (!first) lp.setMarginStart(dp(6));
            first = false;
            btn.setVisibility(View.VISIBLE);
            actionsRow.addView(btn, lp);
        }
        if (menuBtn != null) {
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            if (!first) lp.setMarginStart(dp(6));
            actionsRow.addView(menuBtn, lp);
        }
        if (topBar != null) {
            int[] p = getReaderThemePalette();
            styleBtnContainer(topBar, p[3], p[2], p[4]);
            updateBookmarkBtnState();
            updateUndoRedoVisuals();
        }
    }

    private void showToolQuickPlacementDialog(final String toolId) {
        boolean isPinned = pinnedTopTools.contains(toolId);
        String label = getDockableToolLabel(toolId);
        String[] opts = new String[]{
                isPinned ? "نقل «" + label + "» إلى داخل القائمة (إخفاء من الشريط)" : "إظهار «" + label + "» في الشريط العلوي",
                "تخصيص كل أزرار الشريط والقائمة..."
        };
        newThemedDialogBuilder()
                .setTitle("مكان الأداة: " + label)
                .setItems(opts, (d, which) -> {
                    if (which == 0) {
                        if (isPinned) pinnedTopTools.remove(toolId);
                        else if (!pinnedTopTools.contains(toolId)) pinnedTopTools.add(toolId);
                        savePinnedTopTools();
                        rebuildTopToolbarActions();
                        Toast.makeText(this, isPinned ? "تم نقلها إلى داخل القائمة" : "تم إظهارها في الشريط العلوي", Toast.LENGTH_SHORT).show();
                    } else {
                        showCustomizeToolbarDialog();
                    }
                })
                .setNegativeButton("إغلاق", null)
                .show();
    }

    private class VectorIconView extends View {
        String kind;
        int iconColor = Color.WHITE;
        int secondaryColor = Color.DKGRAY;
        final Paint pStroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        final Paint pFill = new Paint(Paint.ANTI_ALIAS_FLAG);
        final Path path = new Path();

        VectorIconView(String kind) {
            super(ReaderActivity.this);
            this.kind = kind;
            pStroke.setStyle(Paint.Style.STROKE);
            pStroke.setStrokeCap(Paint.Cap.ROUND);
            pStroke.setStrokeJoin(Paint.Join.ROUND);
            pFill.setStyle(Paint.Style.FILL);
        }

        void setColors(int primary, int secondary) {
            this.iconColor = primary;
            this.secondaryColor = secondary;
            invalidate();
        }

        @Override
        protected void onDraw(Canvas c) {
            super.onDraw(c);
            float w = getWidth(), h = getHeight();
            if (w <= 0 || h <= 0) return;
            float s = Math.min(w, h) * 0.56f;
            float cx = w * 0.5f, cy = h * 0.5f;
            float sw = Math.max(1.8f, s * 0.115f);
            pStroke.setColor(iconColor);
            pStroke.setStrokeWidth(sw);
            pFill.setColor(iconColor);

            float u = s / 24f;
            float ox = cx - s * 0.5f;
            float oy = cy - s * 0.5f;

            if ("size0".equals(kind) || "size1".equals(kind) || "size2".equals(kind)) {
                float dens = getResources().getDisplayMetrics().density;
                float r = ("size0".equals(kind) ? 2.2f : ("size2".equals(kind) ? 5.4f : 3.7f)) * dens;
                c.drawCircle(cx, cy, r, pFill);
                return;
            }
            if ("dot_auto".equals(kind)) {
                float r = Math.min(w, h) * 0.34f;
                pFill.setColor(iconColor);
                c.drawArc(new RectF(cx - r, cy - r, cx + r, cy + r), 90f, 180f, true, pFill);
                pFill.setColor(secondaryColor);
                c.drawArc(new RectF(cx - r, cy - r, cx + r, cy + r), -90f, 180f, true, pFill);
                return;
            }
            if ("pen".equals(kind)) {
                path.reset();
                path.moveTo(ox + 17 * u, oy + 3 * u);
                path.lineTo(ox + 21 * u, oy + 7 * u);
                path.lineTo(ox + 8 * u, oy + 20 * u);
                path.lineTo(ox + 3 * u, oy + 21 * u);
                path.lineTo(ox + 4 * u, oy + 16 * u);
                path.close();
                c.drawPath(path, pStroke);
                c.drawLine(ox + 14.5f * u, oy + 5.5f * u, ox + 18.5f * u, oy + 9.5f * u, pStroke);
            } else if ("marker".equals(kind)) {
                path.reset();
                path.moveTo(ox + 9 * u, oy + 11 * u);
                path.lineTo(ox + 15 * u, oy + 5 * u);
                path.lineTo(ox + 20 * u, oy + 10 * u);
                path.lineTo(ox + 14 * u, oy + 16 * u);
                path.close();
                c.drawPath(path, pStroke);
                path.reset();
                path.moveTo(ox + 10 * u, oy + 12 * u);
                path.lineTo(ox + 6 * u, oy + 16 * u);
                path.lineTo(ox + 4 * u, oy + 20 * u);
                path.lineTo(ox + 9 * u, oy + 19 * u);
                path.lineTo(ox + 13 * u, oy + 15 * u);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 4 * u, oy + 21 * u, ox + 20 * u, oy + 21 * u, pStroke);
            } else if ("eraser".equals(kind)) {
                path.reset();
                path.moveTo(ox + 14 * u, oy + 4 * u);
                path.lineTo(ox + 21 * u, oy + 11 * u);
                path.lineTo(ox + 11 * u, oy + 20 * u);
                path.lineTo(ox + 5 * u, oy + 20 * u);
                path.lineTo(ox + 3 * u, oy + 18 * u);
                path.lineTo(ox + 14 * u, oy + 4 * u);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 9 * u, oy + 10 * u, ox + 16 * u, oy + 16 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 20 * u, ox + 21 * u, oy + 20 * u, pStroke);
            } else if ("undo".equals(kind)) {
                path.reset();
                path.moveTo(ox + 9 * u, oy + 14 * u);
                path.lineTo(ox + 4 * u, oy + 9 * u);
                path.lineTo(ox + 9 * u, oy + 4 * u);
                c.drawPath(path, pStroke);
                path.reset();
                path.moveTo(ox + 4 * u, oy + 9 * u);
                path.lineTo(ox + 14.5f * u, oy + 9 * u);
                path.quadTo(ox + 20 * u, oy + 9 * u, ox + 20 * u, oy + 14.5f * u);
                path.quadTo(ox + 20 * u, oy + 20 * u, ox + 14.5f * u, oy + 20 * u);
                path.lineTo(ox + 11 * u, oy + 20 * u);
                c.drawPath(path, pStroke);
            } else if ("redo".equals(kind)) {
                path.reset();
                path.moveTo(ox + 15 * u, oy + 14 * u);
                path.lineTo(ox + 20 * u, oy + 9 * u);
                path.lineTo(ox + 15 * u, oy + 4 * u);
                c.drawPath(path, pStroke);
                path.reset();
                path.moveTo(ox + 20 * u, oy + 9 * u);
                path.lineTo(ox + 9.5f * u, oy + 9 * u);
                path.quadTo(ox + 4 * u, oy + 9 * u, ox + 4 * u, oy + 14.5f * u);
                path.quadTo(ox + 4 * u, oy + 20 * u, ox + 9.5f * u, oy + 20 * u);
                path.lineTo(ox + 13 * u, oy + 20 * u);
                c.drawPath(path, pStroke);
            } else if ("trash".equals(kind)) {
                c.drawLine(ox + 4 * u, oy + 7 * u, ox + 20 * u, oy + 7 * u, pStroke);
                c.drawLine(ox + 9 * u, oy + 4 * u, ox + 15 * u, oy + 4 * u, pStroke);
                path.reset();
                path.moveTo(ox + 6 * u, oy + 7 * u);
                path.lineTo(ox + 7.5f * u, oy + 20 * u);
                path.lineTo(ox + 16.5f * u, oy + 20 * u);
                path.lineTo(ox + 18 * u, oy + 7 * u);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 10 * u, oy + 11 * u, ox + 10 * u, oy + 16 * u, pStroke);
                c.drawLine(ox + 14 * u, oy + 11 * u, ox + 14 * u, oy + 16 * u, pStroke);
            } else if ("check".equals(kind)) {
                path.reset();
                path.moveTo(ox + 5 * u, oy + 12.5f * u);
                path.lineTo(ox + 10 * u, oy + 17.5f * u);
                path.lineTo(ox + 19.5f * u, oy + 7 * u);
                c.drawPath(path, pStroke);
            } else if ("close".equals(kind)) {
                c.drawLine(ox + 6 * u, oy + 6 * u, ox + 18 * u, oy + 18 * u, pStroke);
                c.drawLine(ox + 18 * u, oy + 6 * u, ox + 6 * u, oy + 18 * u, pStroke);
            } else if ("pin".equals(kind) || "pin_off".equals(kind)) {
                boolean filled = "pin".equals(kind);
                path.reset();
                path.moveTo(ox + 9 * u, oy + 4 * u);
                path.lineTo(ox + 15 * u, oy + 4 * u);
                path.lineTo(ox + 14 * u, oy + 10 * u);
                path.lineTo(ox + 18 * u, oy + 13.5f * u);
                path.lineTo(ox + 6 * u, oy + 13.5f * u);
                path.lineTo(ox + 10 * u, oy + 10 * u);
                path.close();
                if (filled) c.drawPath(path, pFill);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 12 * u, oy + 13.5f * u, ox + 12 * u, oy + 21 * u, pStroke);
            } else if ("hl".equals(kind)) {
                c.drawRect(ox + 4 * u, oy + 6 * u, ox + 17 * u, oy + 11 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 16 * u, ox + 20 * u, oy + 16 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 20 * u, ox + 15 * u, oy + 20 * u, pStroke);
            } else if ("search".equals(kind)) {
                c.drawCircle(ox + 10.5f * u, oy + 10.5f * u, 6.2f * u, pStroke);
                c.drawLine(ox + 15 * u, oy + 15 * u, ox + 20 * u, oy + 20 * u, pStroke);
            } else if ("translate".equals(kind)) {
                c.drawLine(ox + 4 * u, oy + 6 * u, ox + 14 * u, oy + 6 * u, pStroke);
                c.drawLine(ox + 9 * u, oy + 4 * u, ox + 9 * u, oy + 6 * u, pStroke);
                c.drawLine(ox + 6 * u, oy + 13 * u, ox + 12 * u, oy + 6 * u, pStroke);
                path.reset();
                path.moveTo(ox + 13 * u, oy + 20 * u);
                path.lineTo(ox + 16.5f * u, oy + 11 * u);
                path.lineTo(ox + 20 * u, oy + 20 * u);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 14.5f * u, oy + 17 * u, ox + 18.5f * u, oy + 17 * u, pStroke);
            } else if ("screenshot_tr".equals(kind)) {
                c.drawLine(ox + 4 * u, oy + 8 * u, ox + 4 * u, oy + 4 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 4 * u, ox + 8 * u, oy + 4 * u, pStroke);
                c.drawLine(ox + 16 * u, oy + 4 * u, ox + 20 * u, oy + 4 * u, pStroke);
                c.drawLine(ox + 20 * u, oy + 4 * u, ox + 20 * u, oy + 8 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 16 * u, ox + 4 * u, oy + 20 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 20 * u, ox + 8 * u, oy + 20 * u, pStroke);
                c.drawLine(ox + 16 * u, oy + 20 * u, ox + 20 * u, oy + 20 * u, pStroke);
                c.drawLine(ox + 20 * u, oy + 20 * u, ox + 20 * u, oy + 16 * u, pStroke);
                c.drawCircle(cx, cy, 3 * u, pStroke);
            } else if ("mode".equals(kind)) {
                c.drawCircle(cx, cy, 7.5f * u, pStroke);
                pFill.setColor(iconColor);
                c.drawArc(new RectF(cx - 4.2f * u, cy - 4.2f * u, cx + 4.2f * u, cy + 4.2f * u), -90f, 180f, true, pFill);
            } else if ("bookmark".equals(kind)) {
                path.reset();
                path.moveTo(ox + 6 * u, oy + 4 * u);
                path.lineTo(ox + 18 * u, oy + 4 * u);
                path.lineTo(ox + 18 * u, oy + 20 * u);
                path.lineTo(ox + 12 * u, oy + 15.5f * u);
                path.lineTo(ox + 6 * u, oy + 20 * u);
                path.close();
                c.drawPath(path, pStroke);
            } else if ("notes".equals(kind)) {
                c.drawRoundRect(new RectF(ox + 5 * u, oy + 4 * u, ox + 19 * u, oy + 20 * u), 2.5f * u, 2.5f * u, pStroke);
                c.drawLine(ox + 8.5f * u, oy + 9 * u, ox + 15.5f * u, oy + 9 * u, pStroke);
                c.drawLine(ox + 8.5f * u, oy + 13 * u, ox + 15.5f * u, oy + 13 * u, pStroke);
                c.drawLine(ox + 8.5f * u, oy + 17 * u, ox + 13 * u, oy + 17 * u, pStroke);
            } else if ("settings".equals(kind)) {
                c.drawLine(ox + 4 * u, oy + 7 * u, ox + 20 * u, oy + 7 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 12 * u, ox + 20 * u, oy + 12 * u, pStroke);
                c.drawLine(ox + 4 * u, oy + 17 * u, ox + 20 * u, oy + 17 * u, pStroke);
                pFill.setColor(iconColor);
                c.drawCircle(ox + 9 * u, oy + 7 * u, 2.2f * u, pFill);
                c.drawCircle(ox + 15 * u, oy + 12 * u, 2.2f * u, pFill);
                c.drawCircle(ox + 10 * u, oy + 17 * u, 2.2f * u, pFill);
            } else if ("chapters".equals(kind)) {
                for (float y : new float[]{7f, 12f, 17f}) {
                    c.drawCircle(ox + 5.5f * u, oy + y * u, 1.3f * u, pFill);
                    c.drawLine(ox + 9.5f * u, oy + y * u, ox + 19.5f * u, oy + y * u, pStroke);
                }
            } else if ("rating".equals(kind)) {
                path.reset();
                for (int i = 0; i < 10; i++) {
                    double ang = Math.toRadians(-90 + i * 36);
                    float r = (i % 2 == 0) ? 8.5f * u : 3.8f * u;
                    float px = cx + (float) (Math.cos(ang) * r);
                    float py = cy + (float) (Math.sin(ang) * r);
                    if (i == 0) path.moveTo(px, py); else path.lineTo(px, py);
                }
                path.close();
                c.drawPath(path, pStroke);
            } else if ("shelf".equals(kind)) {
                path.reset();
                path.moveTo(ox + 4 * u, oy + 6 * u);
                path.lineTo(ox + 10 * u, oy + 6 * u);
                path.lineTo(ox + 12 * u, oy + 8.5f * u);
                path.lineTo(ox + 20 * u, oy + 8.5f * u);
                path.lineTo(ox + 20 * u, oy + 19 * u);
                path.lineTo(ox + 4 * u, oy + 19 * u);
                path.close();
                c.drawPath(path, pStroke);
            } else if ("side_tool".equals(kind)) {
                c.drawRoundRect(new RectF(ox + 9.5f * u, oy + 4 * u, ox + 14.5f * u, oy + 20 * u), 2.5f * u, 2.5f * u, pFill);
            } else if ("share".equals(kind)) {
                c.drawCircle(ox + 17 * u, oy + 6 * u, 2.5f * u, pStroke);
                c.drawCircle(ox + 7 * u, oy + 12 * u, 2.5f * u, pStroke);
                c.drawCircle(ox + 17 * u, oy + 18 * u, 2.5f * u, pStroke);
                c.drawLine(ox + 9.2f * u, oy + 10.8f * u, ox + 14.8f * u, oy + 7.2f * u, pStroke);
                c.drawLine(ox + 9.2f * u, oy + 13.2f * u, ox + 14.8f * u, oy + 16.8f * u, pStroke);
            } else if ("external".equals(kind)) {
                path.reset();
                path.moveTo(ox + 13 * u, oy + 5 * u);
                path.lineTo(ox + 19 * u, oy + 5 * u);
                path.lineTo(ox + 19 * u, oy + 11 * u);
                c.drawPath(path, pStroke);
                c.drawLine(ox + 11 * u, oy + 13 * u, ox + 19 * u, oy + 5 * u, pStroke);
                path.reset();
                path.moveTo(ox + 10 * u, oy + 6 * u);
                path.lineTo(ox + 5 * u, oy + 6 * u);
                path.lineTo(ox + 5 * u, oy + 19 * u);
                path.lineTo(ox + 18 * u, oy + 19 * u);
                path.lineTo(ox + 18 * u, oy + 14 * u);
                c.drawPath(path, pStroke);
            } else {
                // "details" or default info circle
                c.drawCircle(cx, cy, 8 * u, pStroke);
                c.drawCircle(cx, oy + 8.5f * u, 1.1f * u, pFill);
                c.drawLine(cx, oy + 11.5f * u, cx, oy + 16.5f * u, pStroke);
            }
        }
    }

    private VectorIconView makeIconBtn(String kind, String contentDesc, View.OnClickListener onClick) {
        VectorIconView iv = new VectorIconView(kind);
        iv.setContentDescription(contentDesc);
        iv.setOnClickListener(v -> {
            hapticTap(v);
            if (smoothBarMotion) {
                v.animate().cancel();
                v.animate().scaleX(0.90f).scaleY(0.90f).setDuration(60)
                        .withEndAction(() -> v.animate().scaleX(1f).scaleY(1f).setDuration(90).start())
                        .start();
            }
            if (onClick != null) onClick.onClick(v);
        });
        return iv;
    }

    private void addColorSwatch(LinearLayout parent, String label, String hex) {
        View sw = new View(this);
        sw.setContentDescription(label);
        sw.setTag(hex);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(26), dp(26));
        lp.setMarginStart(dp(6));
        sw.setOnClickListener(v -> {
            hapticTap(v);
            activeHighlightColor = hex;
            syncHlPaletteUi();
            Toast.makeText(this, "لون التظليل: " + label, Toast.LENGTH_SHORT).show();
        });
        hlColorSwatches.add(sw);
        parent.addView(sw, lp);
    }

    private void syncHlPaletteUi() {
        if (hlPaletteBar == null) return;
        int[] p = getReaderThemePalette();
        int barBg = p[1], fg = p[2], btnBg = p[3], accent = p[4];
        int strokeClr = Color.argb(55, Color.red(fg), Color.green(fg), Color.blue(fg));
        hlPaletteBar.setBackgroundColor(barBg);
        for (View sw : hlColorSwatches) {
            String hex = String.valueOf(sw.getTag());
            boolean on = hex.equalsIgnoreCase(activeHighlightColor);
            GradientDrawable gd = new GradientDrawable();
            try { gd.setColor(Color.parseColor(hex)); } catch (Exception e) { gd.setColor(Color.YELLOW); }
            gd.setShape(GradientDrawable.OVAL);
            gd.setStroke(dp(on ? 3 : 1), on ? fg : strokeClr);
            sw.setBackground(gd);
            sw.setScaleX(on ? 1.12f : 1f);
            sw.setScaleY(on ? 1.12f : 1f);
        }
        styleIconPill(hlUndoBtn, btnBg, fg, strokeClr);
        styleIconPill(hlRedoBtn, btnBg, fg, strokeClr);
        styleIconPill(hlDoneBtn, accent, readMode == MODE_DARK ? Color.parseColor("#0f172a") : Color.WHITE, accent);
        updateUndoRedoVisuals();
    }

    private void styleIconPill(VectorIconView v, int fill, int fg, int stroke) {
        if (v == null) return;
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(fill);
        gd.setCornerRadius(dp(9));
        gd.setStroke(dp(1), stroke);
        v.setBackground(gd);
        v.setColors(fg, stroke);
    }

    private void buildPenPaletteBar(LinearLayout topWrap) {
        penPaletteScroll = new LinearLayout(this);
        penPaletteScroll.setOrientation(LinearLayout.VERTICAL);
        penPaletteScroll.setGravity(Gravity.CENTER_HORIZONTAL);
        penPaletteScroll.setVisibility(View.GONE);
        penPaletteScroll.setPadding(dp(8), dp(4), dp(8), dp(6));

        penPaletteBar = penPaletteScroll;

        // Row 1: Compact Icon Tools | Thickness Dots | Undo / Redo / Clear / Done (fits cleanly on 360dp+ width)
        penRowTools = new LinearLayout(this);
        penRowTools.setOrientation(LinearLayout.HORIZONTAL);
        penRowTools.setGravity(Gravity.CENTER);

        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(30), dp(30));
        LinearLayout.LayoutParams iconGap = new LinearLayout.LayoutParams(dp(30), dp(30));
        iconGap.setMarginStart(dp(4));

        penToolPenBtn = makeIconBtn("pen", "قلم حبر", v -> setPenTool("pen"));
        penToolMarkerBtn = makeIconBtn("marker", "ماركر", v -> setPenTool("marker"));
        penToolEraserBtn = makeIconBtn("eraser", "ممحاة", v -> setPenTool("eraser"));
        penRowTools.addView(penToolPenBtn, iconLp);
        penRowTools.addView(penToolMarkerBtn, iconGap);
        penRowTools.addView(penToolEraserBtn, iconGap);

        View div1 = new View(this);
        LinearLayout.LayoutParams dLp = new LinearLayout.LayoutParams(dp(1), dp(18));
        dLp.setMarginStart(dp(6));
        dLp.setMarginEnd(dp(2));
        div1.setBackgroundColor(Color.argb(60, 148, 163, 184));
        penRowTools.addView(div1, dLp);

        LinearLayout.LayoutParams dotLp = new LinearLayout.LayoutParams(dp(24), dp(28));
        dotLp.setMarginStart(dp(3));
        penSizeBtns.clear();
        for (int i = 0; i < 3; i++) {
            final int sIdx = i;
            VectorIconView sb = makeIconBtn("size" + i, i == 0 ? "رفيع" : (i == 1 ? "وسط" : "عريض"), v -> {
                activePenSizeIdx = sIdx;
                syncPenPaletteUi();
                pushPenStateToWeb();
            });
            penSizeBtns.add(sb);
            penRowTools.addView(sb, dotLp);
        }

        View div2 = new View(this);
        penRowTools.addView(div2, dLp);

        penUndoBtn = makeIconBtn("undo", "تراجع", v -> undoLastPenStroke());
        penRedoBtn = makeIconBtn("redo", "إعادة", v -> redoLastPenStroke());
        penClearBtn = makeIconBtn("trash", "مسح الصفحة", v -> confirmClearPagePen());
        penDoneBtn = makeIconBtn("check", "تم", v -> togglePenMode());
        penRowTools.addView(penUndoBtn, iconGap);
        penRowTools.addView(penRedoBtn, iconGap);
        penRowTools.addView(penClearBtn, iconGap);
        penRowTools.addView(penDoneBtn, iconGap);
        penPaletteScroll.addView(penRowTools, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // Row 2: Compact Circular Color Swatches + mini status tag
        penRowColors = new LinearLayout(this);
        penRowColors.setOrientation(LinearLayout.HORIZONTAL);
        penRowColors.setGravity(Gravity.CENTER);
        penRowColors.setPadding(0, dp(5), 0, dp(1));

        penStatusTv = new TextView(this);
        penStatusTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f);
        penStatusTv.setTypeface(null, Typeface.BOLD);
        penStatusTv.setPadding(dp(4), 0, dp(8), 0);
        penRowColors.addView(penStatusTv);

        String[][] colors = new String[][]{
                {"auto", "حبر متكيّف"},
                {"#facc15", "أصفر"},
                {"#10b981", "أخضر"},
                {"#3b82f6", "أزرق"},
                {"#ef4444", "أحمر"},
                {"#a855f7", "بنفسجي"}
        };
        penColorSwatches.clear();
        for (String[] col : colors) {
            final String cHex = col[0];
            View sw = "auto".equals(cHex) ? new VectorIconView("dot_auto") : new View(this);
            sw.setContentDescription(col[1]);
            sw.setTag(cHex);
            LinearLayout.LayoutParams swLp = new LinearLayout.LayoutParams(dp(23), dp(23));
            swLp.setMarginStart(dp(7));
            sw.setOnClickListener(v -> {
                hapticTap(v);
                if ("eraser".equals(activePenTool)) activePenTool = "pen";
                if ("marker".equals(activePenTool)) {
                    activeMarkerColor = cHex;
                    if (prefs != null) prefs.edit().putString("pen_marker_color", cHex).apply();
                } else {
                    activePenInkColor = cHex;
                    if (prefs != null) prefs.edit().putString("pen_ink_color", cHex).apply();
                }
                activePenColor = cHex;
                syncPenPaletteUi();
                syncSideToolUi();
                pushPenStateToWeb();
            });
            penColorSwatches.add(sw);
            penRowColors.addView(sw, swLp);
        }
        penPaletteScroll.addView(penRowColors, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        topWrap.addView(penPaletteScroll, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        syncPenPaletteUi();
    }

    private void setPenTool(String tool) {
        activePenTool = tool;
        if ("marker".equals(tool)) {
            activePenColor = activeMarkerColor;
        } else if ("pen".equals(tool)) {
            activePenColor = activePenInkColor;
        }
        syncPenPaletteUi();
        syncSideToolUi();
        pushPenStateToWeb();
        if (topBar != null) {
            int[] p = getReaderThemePalette();
            styleBtnContainer(topBar, p[3], p[2], p[4]);
        }
    }

    private float getActivePenWidthNorm() {
        float base = activePenSizeIdx == 0 ? 0.0040f : (activePenSizeIdx == 2 ? 0.0140f : 0.0076f);
        return "marker".equals(activePenTool) ? base * 2.85f : base;
    }

    private int resolvePenColorArgb(String colorKey, boolean forWebCanvas) {
        if (colorKey == null || "auto".equalsIgnoreCase(colorKey)) {
            if (readMode == MODE_DARK) return Color.parseColor("#e5e2d8");
            if (readMode == MODE_SEPIA) return Color.parseColor("#3d2f1e");
            if (readMode == MODE_SAGE) return Color.parseColor("#1b2d22");
            return Color.parseColor("#0f172a");
        }
        try { return Color.parseColor(colorKey); } catch (Exception e) { return Color.parseColor("#268663"); }
    }

    private void syncPenPaletteUi() {
        if (penPaletteBar == null) return;
        int[] p = getReaderThemePalette();
        int barBg = p[1], idleFg = p[2], idleFill = p[3], activeFill = p[4];
        int strokeClr = Color.argb(46, Color.red(idleFg), Color.green(idleFg), Color.blue(idleFg));
        int autoInkFill = resolvePenColorArgb("auto", false);
        int markerBgFill = Color.parseColor("#eab308");
        int onDarkFg = Color.parseColor("#0f172a");
        int activeIconFg = (readMode == MODE_DARK) ? onDarkFg : Color.WHITE;

        if (penPaletteScroll != null) {
            penPaletteScroll.setBackgroundColor(barBg);
        }

        if (penStatusTv != null) {
            String tLabel = "marker".equals(activePenTool) ? "ماركر" : ("eraser".equals(activePenTool) ? "ممحاة" : "قلم");
            String sLabel = activePenSizeIdx == 0 ? "رفيع" : (activePenSizeIdx == 2 ? "عريض" : "وسط");
            penStatusTv.setText(tLabel + " • " + sLabel);
            penStatusTv.setTextColor(idleFg);
            penStatusTv.setAlpha(0.78f);
        }

        VectorIconView[] toolBtns = new VectorIconView[]{penToolPenBtn, penToolMarkerBtn, penToolEraserBtn};
        String[] toolKeys = new String[]{"pen", "marker", "eraser"};
        for (int i = 0; i < toolBtns.length; i++) {
            VectorIconView btn = toolBtns[i];
            if (btn == null) continue;
            boolean on = toolKeys[i].equals(activePenTool);
            int bgFill = on ? ("marker".equals(toolKeys[i]) ? markerBgFill : activeFill) : idleFill;
            int fgClr = on ? ("marker".equals(toolKeys[i]) ? onDarkFg : activeIconFg) : idleFg;
            styleIconPill(btn, bgFill, fgClr, on ? bgFill : strokeClr);
        }

        for (int si = 0; si < penSizeBtns.size(); si++) {
            VectorIconView sb = penSizeBtns.get(si);
            boolean on = (si == activePenSizeIdx);
            styleIconPill(sb, on ? activeFill : idleFill, on ? activeIconFg : idleFg, on ? activeFill : strokeClr);
        }

        styleIconPill(penUndoBtn, idleFill, idleFg, strokeClr);
        styleIconPill(penRedoBtn, idleFill, idleFg, strokeClr);
        styleIconPill(penClearBtn, idleFill, Color.parseColor("#ef4444"), strokeClr);
        styleIconPill(penDoneBtn, activeFill, activeIconFg, activeFill);

        for (View sw : penColorSwatches) {
            Object tag = sw.getTag();
            if (!(tag instanceof String)) continue;
            String cKey = (String) tag;
            boolean on = cKey.equalsIgnoreCase(activePenColor) && !"eraser".equals(activePenTool);
            if ("auto".equals(cKey) && sw instanceof VectorIconView) {
                GradientDrawable gd = new GradientDrawable();
                gd.setShape(GradientDrawable.OVAL);
                gd.setColor(Color.TRANSPARENT);
                gd.setStroke(dp(on ? 3 : 1), on ? activeFill : strokeClr);
                sw.setBackground(gd);
                ((VectorIconView) sw).setColors(Color.parseColor("#111827"), Color.parseColor("#f1f5f9"));
            } else {
                int fill = Color.parseColor(cKey);
                GradientDrawable gd = new GradientDrawable();
                gd.setColor(fill);
                gd.setShape(GradientDrawable.OVAL);
                gd.setStroke(dp(on ? 3 : 1), on ? idleFg : strokeClr);
                sw.setBackground(gd);
            }
            sw.setScaleX(on ? 1.14f : 1.0f);
            sw.setScaleY(on ? 1.14f : 1.0f);
            sw.setAlpha(on ? 1.0f : 0.88f);
        }
        updateUndoRedoVisuals();
    }

    private void updateUndoRedoVisuals() {
        boolean canUndoPen = isWebDisplaying() ? (webPenUndoCount > 0) : !penUndoOps.isEmpty();
        boolean canRedoPen = isWebDisplaying() ? (webPenRedoCount > 0) : !penRedoOps.isEmpty();
        boolean canUndoHl = !hlUndoOps.isEmpty();
        boolean canRedoHl = !hlRedoOps.isEmpty();
        if (penUndoBtn != null) penUndoBtn.setAlpha(canUndoPen ? 1.0f : 0.44f);
        if (penRedoBtn != null) penRedoBtn.setAlpha(canRedoPen ? 1.0f : 0.44f);
        if (hlUndoBtn != null) hlUndoBtn.setAlpha(canUndoHl ? 1.0f : 0.44f);
        if (hlRedoBtn != null) hlRedoBtn.setAlpha(canRedoHl ? 1.0f : 0.44f);
        if (undoQuickBtn != null) undoQuickBtn.setAlpha((canUndoPen || canUndoHl) ? 1.0f : 0.50f);
        if (redoQuickBtn != null) redoQuickBtn.setAlpha((canRedoPen || canRedoHl) ? 1.0f : 0.50f);
    }

    private void pushPenStateToWeb() {
        if (!isWebDisplaying() || epubWeb == null) return;
        String logicalColor = ("auto".equalsIgnoreCase(activePenColor) || TextUtils.isEmpty(activePenColor))
                ? "auto" : activePenColor;
        int autoArgb = resolvePenColorArgb("auto", true);
        String autoHex = String.format(Locale.US, "#%06X", (0xFFFFFF & autoArgb));
        float wNorm = getActivePenWidthNorm();
        epubWeb.evaluateJavascript(
                "window._mdPenAutoColor=" + JSONObject.quote(autoHex) + ";"
                        + "window._mdPenDarkBg=" + (readMode == MODE_DARK ? "true" : "false") + ";"
                        + "window._mdSetPenState&&window._mdSetPenState(" + (penMode ? "true" : "false")
                        + "," + JSONObject.quote(activePenTool)
                        + "," + JSONObject.quote(logicalColor)
                        + "," + wNorm + ");",
                null);
    }

    private void togglePenMode() {
        togglePenModeFor(activePenTool);
    }

    private void togglePenModeFor(String requestedTool) {
        if (pdfHighlightMode) {
            pdfHighlightMode = false;
            if (hlPaletteBar != null) hlPaletteBar.setVisibility(View.GONE);
        }
        String wantTool = TextUtils.isEmpty(requestedTool) ? "pen" : requestedTool;
        if (!penMode) {
            activePenTool = wantTool;
            activePenColor = "marker".equals(wantTool) ? activeMarkerColor : activePenInkColor;
            penMode = true;
        } else if (!wantTool.equals(activePenTool)) {
            setPenTool(wantTool);
            return;
        } else {
            penMode = false;
        }
        if (penPaletteScroll != null) penPaletteScroll.setVisibility(penMode ? View.VISIBLE : View.GONE);
        if (penMode) {
            barsVisible = true;
            if (topBar != null) topBar.setVisibility(View.VISIBLE);
            if (botBar != null) botBar.setVisibility(View.VISIBLE);
            Toast.makeText(this, "marker".equals(activePenTool)
                    ? "وضع الماركر مفعّل — مرر على النص للتظليل (وبأصبعين للتمرير)"
                    : "وضع القلم مفعّل — اكتب أو ارسم مباشرة (وبأصبعين للتكبير والتمرير)", Toast.LENGTH_SHORT).show();
        }
        syncPenPaletteUi();
        syncSideToolUi();
        applyThemeChrome();
        pushPenStateToWeb();
    }

    private void refreshPdfOverlaysNoFlicker() {
        if (pdfList == null) return;
        for (int i = 0; i < pdfList.getChildCount(); i++) {
            View ch = pdfList.getChildAt(i);
            if (ch instanceof HighlightPageContainer) {
                ((HighlightPageContainer) ch).overlay.invalidate();
            }
        }
    }

    private void undoLastPenStroke() {
        if (isWebDisplaying() && epubWeb != null) {
            epubWeb.evaluateJavascript(
                    "(function(){if(!window._mdPenUndo){return '0';} return window._mdPenUndo()?'1':'0';})();",
                    res -> {
                        if (res == null || !res.contains("1")) {
                            Toast.makeText(ReaderActivity.this, "لا يوجد رسم للتراجع عنه حالياً", Toast.LENGTH_SHORT).show();
                        }
                    });
            return;
        }
        if (penUndoOps.isEmpty()) {
            Toast.makeText(this, "لا يوجد رسم للتراجع عنه", Toast.LENGTH_SHORT).show();
            return;
        }
        int pickIdx = penUndoOps.size() - 1;
        for (int i = penUndoOps.size() - 1; i >= 0; i--) {
            if (penUndoOps.get(i).page == currentPdfPage) { pickIdx = i; break; }
        }
        PenOp op = penUndoOps.remove(pickIdx);
        List<PenStroke> pageList = penStrokesByPage.get(op.page);
        if (pageList == null) {
            pageList = new ArrayList<>();
            penStrokesByPage.put(op.page, pageList);
        }
        if (op.type == PenOp.ADD) {
            for (PenStroke s : op.strokes) {
                for (int j = pageList.size() - 1; j >= 0; j--) {
                    if (s.id != null && s.id.equals(pageList.get(j).id)) {
                        pageList.remove(j);
                        break;
                    }
                }
            }
        } else {
            // Restore erased or cleared strokes
            for (PenStroke s : op.strokes) {
                boolean exists = false;
                for (PenStroke cur : pageList) {
                    if (s.id != null && s.id.equals(cur.id)) { exists = true; break; }
                }
                if (!exists) pageList.add(s);
            }
        }
        penRedoOps.add(op);
        savePenAnnotations();
        refreshPdfOverlaysNoFlicker();
        updateUndoRedoVisuals();
        if (op.page != currentPdfPage) {
            Toast.makeText(this, "تم التراجع في صفحة " + (op.page + 1), Toast.LENGTH_SHORT).show();
        }
    }

    private void redoLastPenStroke() {
        if (isWebDisplaying() && epubWeb != null) {
            epubWeb.evaluateJavascript(
                    "(function(){if(!window._mdPenRedo){return '0';} return window._mdPenRedo()?'1':'0';})();",
                    res -> {
                        if (res == null || !res.contains("1")) {
                            Toast.makeText(ReaderActivity.this, "لا يوجد خط للإعادة حالياً", Toast.LENGTH_SHORT).show();
                        }
                    });
            return;
        }
        if (penRedoOps.isEmpty()) {
            Toast.makeText(this, "لا يوجد خط للإعادة", Toast.LENGTH_SHORT).show();
            return;
        }
        int pickIdx = penRedoOps.size() - 1;
        for (int i = penRedoOps.size() - 1; i >= 0; i--) {
            if (penRedoOps.get(i).page == currentPdfPage) { pickIdx = i; break; }
        }
        PenOp op = penRedoOps.remove(pickIdx);
        List<PenStroke> pageList = penStrokesByPage.get(op.page);
        if (pageList == null) {
            pageList = new ArrayList<>();
            penStrokesByPage.put(op.page, pageList);
        }
        if (op.type == PenOp.ADD) {
            for (PenStroke s : op.strokes) pageList.add(s);
        } else {
            for (PenStroke s : op.strokes) {
                for (int j = pageList.size() - 1; j >= 0; j--) {
                    if (s.id != null && s.id.equals(pageList.get(j).id)) {
                        pageList.remove(j);
                        break;
                    }
                }
            }
        }
        penUndoOps.add(op);
        savePenAnnotations();
        refreshPdfOverlaysNoFlicker();
        updateUndoRedoVisuals();
    }

    private void performSmartUndo() {
        if (isWebDisplaying()) {
            undoLastPenStroke();
            return;
        }
        if (pdfHighlightMode || (penUndoOps.isEmpty() && !hlUndoOps.isEmpty())) {
            undoLastPdfHighlight();
        } else {
            undoLastPenStroke();
        }
    }

    private void performSmartRedo() {
        if (isWebDisplaying()) {
            redoLastPenStroke();
            return;
        }
        if (pdfHighlightMode || (penRedoOps.isEmpty() && !hlRedoOps.isEmpty())) {
            redoLastPdfHighlight();
        } else {
            redoLastPenStroke();
        }
    }

    private void confirmClearPagePen() {
        if (isWebDisplaying() && epubWeb != null) {
            newThemedDialogBuilder()
                    .setTitle("مسح رسومات القلم والماركر")
                    .setMessage("هل تريد مسح جميع رسومات الصفحة الحالية؟ (يمكنك التراجع عن المسح بعد ذلك)")
                    .setPositiveButton("مسح", (d, w) -> epubWeb.evaluateJavascript("window._mdPenClear&&window._mdPenClear();", null))
                    .setNegativeButton("إلغاء", null)
                    .show();
            return;
        }
        List<PenStroke> list = penStrokesByPage.get(currentPdfPage);
        if (list == null || list.isEmpty()) {
            Toast.makeText(this, "هذه الصفحة خالية من الرسومات", Toast.LENGTH_SHORT).show();
            return;
        }
        newThemedDialogBuilder()
                .setTitle("مسح رسومات الصفحة")
                .setMessage("هل تريد مسح جميع خطوط القلم والماركر من الصفحة " + (currentPdfPage + 1) + "؟")
                .setPositiveButton("مسح", (d, w) -> {
                    penUndoOps.add(new PenOp(PenOp.CLEAR, currentPdfPage, list));
                    penRedoOps.clear();
                    list.clear();
                    penRedoByPage.remove(currentPdfPage);
                    savePenAnnotations();
                    refreshPdfOverlaysNoFlicker();
                    updateUndoRedoVisuals();
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    private void hapticTap(View v) {
        if (!hapticsEnabled) return;
        try {
            View target = v != null ? v : root;
            if (target != null) {
                target.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK, HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING);
            }
        } catch (Exception ignored) { }
    }

    private TextView makePillBtn(String text, View.OnClickListener onClick) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        tv.setTypeface(null, Typeface.BOLD);
        tv.setPadding(dp(11), dp(7), dp(11), dp(7));
        tv.setOnClickListener(v -> {
            hapticTap(v);
            if (smoothBarMotion) {
                v.animate().cancel();
                v.animate().scaleX(0.93f).scaleY(0.93f).setDuration(65)
                        .withEndAction(() -> v.animate().scaleX(1f).scaleY(1f).setDuration(95).start())
                        .start();
            }
            if (onClick != null) onClick.onClick(v);
        });
        return tv;
    }

    private boolean animateThemeNext = false;

    private void applyThemeChrome() {
        final boolean animateThemeNow = animateThemeNext;
        int[] p = getReaderThemePalette();
        final int bg = p[0], barBg = p[1], fg = p[2], btnBg = p[3], btnFg = p[4];
        if (readMode == MODE_DARK) modeBtn.setText("داكن");
        else if (readMode == MODE_SEPIA) modeBtn.setText("دافئ");
        else if (readMode == MODE_SAGE) modeBtn.setText("مريح");
        else modeBtn.setText("نهاري");

        try {
            Window w = getWindow();
            int barSolid = Color.rgb(Color.red(barBg), Color.green(barBg), Color.blue(barBg));
            w.setStatusBarColor(barSolid);
            w.setNavigationBarColor(barSolid);
            boolean lightIcons = (readMode != MODE_DARK);
            View decor = w.getDecorView();
            if (Build.VERSION.SDK_INT >= 30 && decor != null && decor.getWindowInsetsController() != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                decor.getWindowInsetsController().setSystemBarsAppearance(lightIcons ? mask : 0, mask);
            } else if (Build.VERSION.SDK_INT >= 26 && decor != null) {
                int vis = decor.getSystemUiVisibility();
                int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                decor.setSystemUiVisibility(lightIcons ? (vis | flags) : (vis & ~flags));
            }
            if (decor != null) decor.setBackgroundColor(bg);
        } catch (Exception ignored) { }
        applyImmersiveFullscreen();
        titleTv.setTextColor(fg);
        pageInfoTv.setTextColor(fg);

        if (themeBgAnim != null) themeBgAnim.cancel();
        if (animateThemeNow && smoothBarMotion && lastChromeBg != bg) {
            final int fromBg = lastChromeBg;
            final int fromBar = lastChromeBarBg;
            final ArgbEvaluator eval = new ArgbEvaluator();
            themeBgAnim = ValueAnimator.ofFloat(0f, 1f);
            themeBgAnim.setDuration(260);
            themeBgAnim.setInterpolator(new DecelerateInterpolator());
            themeBgAnim.addUpdateListener(anim -> {
                float f = (Float) anim.getAnimatedValue();
                int curBg = (Integer) eval.evaluate(f, fromBg, bg);
                int curBar = (Integer) eval.evaluate(f, fromBar, barBg);
                root.setBackgroundColor(curBg);
                topBar.setBackgroundColor(curBar);
                botBar.setBackgroundColor(curBar);
                if (pdfList != null) pdfList.setBackgroundColor(curBg);
                if (epubWeb != null && isWebDisplaying()) epubWeb.setBackgroundColor(curBg);
            });
            themeBgAnim.start();
        } else {
            root.setBackgroundColor(bg);
            topBar.setBackgroundColor(barBg);
            botBar.setBackgroundColor(barBg);
            if (pdfList != null) pdfList.setBackgroundColor(bg);
            if (epubWeb != null && isWebDisplaying()) epubWeb.setBackgroundColor(bg);
        }
        lastChromeBg = bg;
        lastChromeBarBg = barBg;

        styleBtnContainer(topBar, btnBg, fg, btnFg);
        styleBtnContainer(botBar, btnBg, fg, btnFg);
        if (botChapRow != null && botChapTv != null) {
            GradientDrawable chapBg = new GradientDrawable();
            chapBg.setColor(Color.argb(46, Color.red(btnFg), Color.green(btnFg), Color.blue(btnFg)));
            chapBg.setCornerRadius(dp(9));
            chapBg.setStroke(dp(1), Color.argb(60, Color.red(btnFg), Color.green(btnFg), Color.blue(btnFg)));
            botChapRow.setBackground(chapBg);
            botChapTv.setTextColor(fg);
            for (int i = 0; i < botChapRow.getChildCount(); i++) {
                View ch = botChapRow.getChildAt(i);
                if (ch instanceof TextView && ch != botChapTv) {
                    ((TextView) ch).setTextColor(btnFg);
                }
            }
        }
        syncSideToolUi();
        syncPenPaletteUi();
        syncHlPaletteUi();
        updateBookmarkBtnState();

        if (pdfList != null && pdfAdapter != null) {
            pdfAdapter.notifyDataSetChanged();
        }
        if (epubWeb != null && isWebDisplaying()) {
            injectEpubTheme();
            pushPenStateToWeb();
        }
    }

    private void styleBtnContainer(ViewGroup parent, int btnBg, int fg, int accent) {
        int strokeClr = Color.argb(38, Color.red(fg), Color.green(fg), Color.blue(fg));
        for (int i = 0; i < parent.getChildCount(); i++) {
            View child = parent.getChildAt(i);
            if (child == botChapRow) continue;
            if (child instanceof ViewGroup) {
                styleBtnContainer((ViewGroup) child, btnBg, fg, accent);
            } else if (child instanceof TextView && child != titleTv && child != pageInfoTv && child != botChapTv) {
                TextView tv = (TextView) child;
                boolean hlActive = (child == hlModeBtn && pdfHighlightMode);
                boolean penActive = (child == penModeBtn && penMode && !"marker".equals(activePenTool));
                boolean markerActive = (child == markerQuickBtn && penMode && "marker".equals(activePenTool));
                GradientDrawable gd = new GradientDrawable();
                gd.setColor(hlActive || markerActive ? Color.parseColor("#eab308") : (penActive ? accent : btnBg));
                gd.setStroke(dp(1), (hlActive || markerActive || penActive) ? accent : strokeClr);
                gd.setCornerRadius(dp(11));
                tv.setBackground(gd);
                if (hlActive || markerActive) {
                    tv.setTextColor(Color.parseColor("#0f172a"));
                } else if (penActive) {
                    tv.setTextColor(readMode == MODE_DARK ? Color.parseColor("#0f172a") : Color.WHITE);
                } else {
                    tv.setTextColor(child == modeBtn ? accent : fg);
                }
            }
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private void buildFloatingSideAssistant() {
        if (root == null) return;
        sideEdgeWrap = new FrameLayout(this);
        sideEdgeBar = new View(this);
        FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(dp(5), dp(54), Gravity.CENTER_VERTICAL | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT));
        barLp.leftMargin = dp(2);
        barLp.rightMargin = dp(2);
        sideEdgeWrap.addView(sideEdgeBar, barLp);

        int initRootH = getResources().getDisplayMetrics().heightPixels;
        int initTop = Math.max(dp(56), Math.round(sideToolYFrac * Math.max(dp(240), initRootH) - dp(37)));
        FrameLayout.LayoutParams wrapLp = new FrameLayout.LayoutParams(dp(26), dp(74), Gravity.TOP | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT));
        wrapLp.topMargin = initTop;
        root.addView(sideEdgeWrap, wrapLp);

        final float[] touchStart = new float[2];
        final int[] startMargins = new int[1];
        final boolean[] dragState = new boolean[2]; // [0]=dragging, [1]=longFired
        final Runnable longPressRun = () -> {
            if (!dragState[0] && sideEdgeWrap != null) {
                dragState[1] = true;
                hapticTap(sideEdgeWrap);
                showSideToolPickerDialog();
            }
        };

        sideEdgeWrap.setOnTouchListener((v, ev) -> {
            int rw = root.getWidth() > 0 ? root.getWidth() : getResources().getDisplayMetrics().widthPixels;
            int rh = root.getHeight() > 0 ? root.getHeight() : getResources().getDisplayMetrics().heightPixels;
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) sideEdgeWrap.getLayoutParams();
            switch (ev.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    touchStart[0] = ev.getRawX();
                    touchStart[1] = ev.getRawY();
                    startMargins[0] = lp.topMargin;
                    dragState[0] = false;
                    dragState[1] = false;
                    sideEdgeWrap.animate().scaleX(1.25f).scaleY(1.08f).setDuration(90).start();
                    ui.removeCallbacks(longPressRun);
                    ui.postDelayed(longPressRun, 460);
                    return true;
                case MotionEvent.ACTION_MOVE: {
                    float dx = ev.getRawX() - touchStart[0];
                    float dy = ev.getRawY() - touchStart[1];
                    if (!dragState[0] && (Math.abs(dx) > dp(10) || Math.abs(dy) > dp(10))) {
                        dragState[0] = true;
                        ui.removeCallbacks(longPressRun);
                    }
                    if (dragState[0]) {
                        int minTop = dp(52);
                        int maxTop = Math.max(minTop + dp(40), rh - dp(120));
                        int nextTop = Math.max(minTop, Math.min(maxTop, Math.round(startMargins[0] + dy)));
                        lp.topMargin = nextTop;
                        boolean wantLeft = ev.getRawX() < rw * 0.5f;
                        if (wantLeft != sideToolOnLeft) {
                            sideToolOnLeft = wantLeft;
                            hapticTap(sideEdgeWrap);
                        }
                        lp.gravity = Gravity.TOP | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT);
                        sideEdgeWrap.setLayoutParams(lp);
                        FrameLayout.LayoutParams bLp = (FrameLayout.LayoutParams) sideEdgeBar.getLayoutParams();
                        bLp.gravity = Gravity.CENTER_VERTICAL | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT);
                        sideEdgeBar.setLayoutParams(bLp);
                    }
                    return true;
                }
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    ui.removeCallbacks(longPressRun);
                    sideEdgeWrap.animate().scaleX(1f).scaleY(1f).setDuration(110).start();
                    if (dragState[1]) return true;
                    if (dragState[0]) {
                        sideToolYFrac = Math.max(0.14f, Math.min(0.84f, (lp.topMargin + dp(37)) / (float) Math.max(dp(240), rh)));
                        prefs.edit()
                                .putFloat("side_tool_y", sideToolYFrac)
                                .putBoolean("side_tool_left", sideToolOnLeft)
                                .apply();
                        syncSideToolUi();
                    } else if (ev.getActionMasked() == MotionEvent.ACTION_UP) {
                        hapticTap(v);
                        executeSideToolAction();
                    }
                    return true;
            }
            return false;
        });

        root.post(this::syncSideToolUi);
        syncSideToolUi();
    }

    private void syncSideToolUi() {
        if (sideEdgeWrap == null || sideEdgeBar == null) return;
        if ("none".equals(sideToolAction)) {
            sideEdgeWrap.setVisibility(View.GONE);
            return;
        }
        sideEdgeWrap.setVisibility(View.VISIBLE);
        int rh = (root != null && root.getHeight() > 0) ? root.getHeight() : getResources().getDisplayMetrics().heightPixels;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) sideEdgeWrap.getLayoutParams();
        if (lp != null) {
            int desiredTop = Math.max(dp(52), Math.min(Math.max(dp(92), rh - dp(120)), Math.round(sideToolYFrac * Math.max(dp(240), rh) - dp(37))));
            int nextGrav = Gravity.TOP | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT);
            if (lp.gravity != nextGrav || Math.abs(lp.topMargin - desiredTop) > dp(2)) {
                lp.gravity = nextGrav;
                lp.topMargin = desiredTop;
                sideEdgeWrap.setLayoutParams(lp);
            }
        }
        FrameLayout.LayoutParams bLp = (FrameLayout.LayoutParams) sideEdgeBar.getLayoutParams();
        if (bLp != null) {
            int bgGrav = Gravity.CENTER_VERTICAL | (sideToolOnLeft ? Gravity.LEFT : Gravity.RIGHT);
            if (bLp.gravity != bgGrav) {
                bLp.gravity = bgGrav;
                sideEdgeBar.setLayoutParams(bLp);
            }
        }

        boolean active = false;
        if ("marker".equals(sideToolAction)) {
            active = (penMode && "marker".equals(activePenTool)) || pdfHighlightMode;
        } else if ("pen".equals(sideToolAction)) {
            active = penMode && !"marker".equals(activePenTool);
        } else if ("bookmark".equals(sideToolAction)) {
            int curIdx = bookKind == KIND_WEB ? currentChapter : currentPdfPage;
            for (int i = 0; i < bookmarksArr.length(); i++) {
                JSONObject o = bookmarksArr.optJSONObject(i);
                if (o != null && o.optInt("idx", -1) == curIdx) { active = true; break; }
            }
        }

        int fill = active
                ? Color.parseColor("#58b892")
                : (readMode == MODE_DARK ? Color.parseColor("#889b968d")
                : (readMode == MODE_SEPIA ? Color.parseColor("#997c4a12")
                : (readMode == MODE_SAGE ? Color.parseColor("#99047857") : Color.parseColor("#88475569"))));
        int stroke = active
                ? Color.parseColor("#a7f3d0")
                : (readMode == MODE_DARK ? Color.parseColor("#44dedad0") : Color.parseColor("#330f172a"));
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(fill);
        gd.setCornerRadius(dp(99));
        gd.setStroke(dp(1), stroke);
        sideEdgeBar.setBackground(gd);
    }

    private void executeSideToolAction() {
        if ("pen".equals(sideToolAction)) {
            if (!penMode) {
                activePenTool = "pen";
                togglePenMode();
            } else if (!"pen".equals(activePenTool)) {
                setPenTool("pen");
            } else {
                togglePenMode();
            }
        } else if ("marker".equals(sideToolAction)) {
            if (!penMode) {
                activePenTool = "marker";
                togglePenMode();
            } else if (!"marker".equals(activePenTool)) {
                setPenTool("marker");
            } else {
                togglePenMode();
            }
        } else if ("screenshot_tr".equals(sideToolAction)) {
            startCropTranslateFlow(true);
        } else if ("bookmark".equals(sideToolAction)) {
            toggleCurrentBookmark();
        } else if ("mode".equals(sideToolAction)) {
            cycleMode();
        } else if ("menu".equals(sideToolAction)) {
            showReaderMainMenuDialog();
        }
    }

    private void showSideToolPickerDialog() {
        final String[] ids = {"pen", "marker", "screenshot_tr", "bookmark", "mode", "menu", "flip_side", "none"};
        final String[] names = {
                "قلم كتابة ورسم" + ("pen".equals(sideToolAction) ? " (مفعّل)" : ""),
                "ماركر تظليل ملون" + ("marker".equals(sideToolAction) ? " (مفعّل)" : ""),
                "لقطة شاشة → Google Translate" + ("screenshot_tr".equals(sideToolAction) ? " (مفعّل)" : ""),
                "تعليم الصفحة بإشارة" + ("bookmark".equals(sideToolAction) ? " (مفعّل)" : ""),
                "تبديل المظهر (داكن/دافئ/فاتح)" + ("mode".equals(sideToolAction) ? " (مفعّل)" : ""),
                "فتح قائمة القارئ المنظمة" + ("menu".equals(sideToolAction) ? " (مفعّل)" : ""),
                sideToolOnLeft ? "نقل الأداة إلى الجانب الأيمن" : "نقل الأداة إلى الجانب الأيسر",
                "إخفاء الأداة الجانبية"
        };
        newThemedDialogBuilder()
                .setTitle("تخصيص الأداة الجانبية السريعة\n(اضغط مطولاً عليها للتغيير بأي وقت)")
                .setItems(names, (d, which) -> {
                    String sel = ids[which];
                    if ("flip_side".equals(sel)) {
                        sideToolOnLeft = !sideToolOnLeft;
                        prefs.edit().putBoolean("side_tool_left", sideToolOnLeft).apply();
                        syncSideToolUi();
                        return;
                    }
                    sideToolAction = sel;
                    prefs.edit().putString("side_tool_action", sel).apply();
                    syncSideToolUi();
                    Toast.makeText(this, "تم ضبط الأداة الجانبية", Toast.LENGTH_SHORT).show();
                })
                .setNegativeButton("إغلاق", null)
                .show();
    }

    private void runDockableToolById(String id) {
        if ("search".equals(id)) showInBookSearchDialog();
        else if ("pen".equals(id)) togglePenModeFor("pen");
        else if ("marker".equals(id)) togglePenModeFor("marker");
        else if ("undo".equals(id)) performSmartUndo();
        else if ("redo".equals(id)) performSmartRedo();
        else if ("hl".equals(id)) togglePdfHighlightMode();
        else if ("translate".equals(id)) showTranslateMenuDialog("");
        else if ("screenshot_tr".equals(id)) startCropTranslateFlow(true);
        else if ("mode".equals(id)) cycleMode();
        else if ("bookmark".equals(id)) toggleCurrentBookmark();
        else if ("notes".equals(id)) showAnnotationsDialog();
        else if ("settings".equals(id)) showReaderSettingsDialog();
        else if ("chapters".equals(id)) handleExtraAction();
        else if ("rating".equals(id)) showRatingDialog();
        else if ("shelf".equals(id)) showShelfSubmenuDialog();
        else if ("share".equals(id)) shareBookFile();
        else if ("external".equals(id)) {
            if (!BookStorage.openBookUri(ReaderActivity.this, bookUriStr, bookName)) {
                Toast.makeText(ReaderActivity.this, "لا يوجد قارئ خارجي مثبت", Toast.LENGTH_SHORT).show();
            }
        } else if ("details".equals(id)) showBookDetailsDialog();
        else if ("side_tool".equals(id)) showSideToolPickerDialog();
    }

    private void showCustomizeToolbarDialog() {
        final List<String> availableIds = new ArrayList<>();
        final List<String> labels = new ArrayList<>();
        for (String id : ALL_DOCKABLE_TOOL_IDS) {
            if (!isToolVisibleForBookFormat(id)) continue;
            availableIds.add(id);
            labels.add(getDockableToolLabel(id));
        }
        final boolean[] checked = new boolean[availableIds.size()];
        for (int i = 0; i < availableIds.size(); i++) {
            checked[i] = pinnedTopTools.contains(availableIds.get(i));
        }
        newThemedDialogBuilder()
                .setTitle("تخصيص الشريط العلوي\nحدّد الأدوات الظاهرة مباشرة في الشريط العلوي")
                .setMultiChoiceItems(labels.toArray(new String[0]), checked, (d, which, isChecked) -> {
                    checked[which] = isChecked;
                    pinnedTopTools.clear();
                    for (int i = 0; i < availableIds.size(); i++) {
                        if (checked[i]) pinnedTopTools.add(availableIds.get(i));
                    }
                    savePinnedTopTools();
                    rebuildTopToolbarActions();
                })
                .setNeutralButton("استعادة الافتراضي", (d, w) -> {
                    prefs.edit().putString("reader_pinned_tools", DEFAULT_PINNED_TOOLS).apply();
                    loadPinnedTopTools();
                    rebuildTopToolbarActions();
                    Toast.makeText(this, "تمت استعادة الأزرار الافتراضية", Toast.LENGTH_SHORT).show();
                })
                .setPositiveButton("تم", null)
                .show();
    }

    private void showReaderMainMenuDialog() {
        final int curStars = prefs != null ? prefs.getInt("rating_" + bookKey, 0) : 0;
        final boolean hasBm = isPageBookmarked(currentLocIndex());
        final int[] p = getReaderThemePalette();
        final int bg = p[0], barBg = p[1], fg = p[2], btnBg = p[3], accent = p[4];
        final int solidCard = Color.rgb(Color.red(barBg), Color.green(barBg), Color.blue(barBg));
        final int mutedFg = Color.argb(155, Color.red(fg), Color.green(fg), Color.blue(fg));
        final int lineClr = Color.argb(30, Color.red(fg), Color.green(fg), Color.blue(fg));
        final int accentTint = Color.argb(34, Color.red(accent), Color.green(accent), Color.blue(accent));

        final Dialog dlg = new Dialog(this);
        dlg.requestWindowFeature(Window.FEATURE_NO_TITLE);

        LinearLayout sheet = new LinearLayout(this);
        sheet.setOrientation(LinearLayout.VERTICAL);
        sheet.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        GradientDrawable sheetBg = new GradientDrawable();
        sheetBg.setColor(solidCard);
        sheetBg.setCornerRadius(dp(18));
        sheetBg.setStroke(dp(1), lineClr);
        sheet.setBackground(sheetBg);

        // Sleek header bar
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.setPadding(dp(16), dp(14), dp(12), dp(10));

        LinearLayout titleCol = new LinearLayout(this);
        titleCol.setOrientation(LinearLayout.VERTICAL);
        TextView hTitle = new TextView(this);
        hTitle.setText("أدوات القراءة والتحرير");
        hTitle.setTextColor(fg);
        hTitle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f);
        hTitle.setTypeface(null, Typeface.BOLD);
        TextView hSub = new TextView(this);
        hSub.setText("اضغط أي خيار للتنفيذ • أو أيقونة الدبوس لتثبيته بالشريط العلوي");
        hSub.setTextColor(mutedFg);
        hSub.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f);
        hSub.setPadding(0, dp(2), 0, 0);
        titleCol.addView(hTitle);
        titleCol.addView(hSub);
        head.addView(titleCol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        VectorIconView closeIv = makeIconBtn("close", "إغلاق", v -> dlg.dismiss());
        GradientDrawable closeBg = new GradientDrawable();
        closeBg.setColor(btnBg);
        closeBg.setShape(GradientDrawable.OVAL);
        closeIv.setBackground(closeBg);
        closeIv.setColors(fg, mutedFg);
        head.addView(closeIv, new LinearLayout.LayoutParams(dp(32), dp(32)));
        sheet.addView(head);

        View topDiv = new View(this);
        topDiv.setBackgroundColor(lineClr);
        sheet.addView(topDiv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(1)));

        ScrollView sv = new ScrollView(this);
        sv.setVerticalScrollBarEnabled(false);
        LinearLayout listWrap = new LinearLayout(this);
        listWrap.setOrientation(LinearLayout.VERTICAL);
        listWrap.setPadding(dp(12), dp(8), dp(12), dp(14));

        final class MenuHelper {
            void addSection(String title) {
                TextView st = new TextView(ReaderActivity.this);
                st.setText(title);
                st.setTextColor(accent);
                st.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
                st.setTypeface(null, Typeface.BOLD);
                st.setPadding(dp(6), dp(10), dp(6), dp(4));
                listWrap.addView(st);
            }

            void addItem(final String toolId, String iconKind, String label, String sub, final Runnable action) {
                LinearLayout row = new LinearLayout(ReaderActivity.this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(Gravity.CENTER_VERTICAL);
                row.setPadding(dp(10), dp(8), dp(8), dp(8));
                GradientDrawable rBg = new GradientDrawable();
                rBg.setColor(Color.argb(110, Color.red(bg), Color.green(bg), Color.blue(bg)));
                rBg.setCornerRadius(dp(12));
                rBg.setStroke(dp(1), lineClr);
                row.setBackground(rBg);

                VectorIconView icView = new VectorIconView(iconKind);
                GradientDrawable icBg = new GradientDrawable();
                icBg.setColor(accentTint);
                icBg.setCornerRadius(dp(10));
                icView.setBackground(icBg);
                icView.setColors(accent, mutedFg);
                row.addView(icView, new LinearLayout.LayoutParams(dp(34), dp(34)));

                LinearLayout txtCol = new LinearLayout(ReaderActivity.this);
                txtCol.setOrientation(LinearLayout.VERTICAL);
                txtCol.setPadding(dp(10), 0, dp(10), 0);
                TextView tvLbl = new TextView(ReaderActivity.this);
                tvLbl.setText(label);
                tvLbl.setTextColor(fg);
                tvLbl.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
                tvLbl.setTypeface(null, Typeface.BOLD);
                txtCol.addView(tvLbl);
                if (!TextUtils.isEmpty(sub)) {
                    TextView tvSub = new TextView(ReaderActivity.this);
                    tvSub.setText(sub);
                    tvSub.setTextColor(mutedFg);
                    tvSub.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f);
                    txtCol.addView(tvSub);
                }
                row.addView(txtCol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

                if (!TextUtils.isEmpty(toolId) && toolbarBtnMap.containsKey(toolId)) {
                    final VectorIconView pinIv = new VectorIconView(pinnedTopTools.contains(toolId) ? "pin" : "pin_off");
                    final Runnable syncPinStyle = () -> {
                        boolean pinned = pinnedTopTools.contains(toolId);
                        pinIv.kind = pinned ? "pin" : "pin_off";
                        GradientDrawable pBg = new GradientDrawable();
                        pBg.setColor(pinned ? accentTint : btnBg);
                        pBg.setCornerRadius(dp(9));
                        pBg.setStroke(dp(1), pinned ? accent : lineClr);
                        pinIv.setBackground(pBg);
                        pinIv.setColors(pinned ? accent : mutedFg, mutedFg);
                    };
                    syncPinStyle.run();
                    pinIv.setOnClickListener(v -> {
                        hapticTap(v);
                        if (pinnedTopTools.contains(toolId)) {
                            pinnedTopTools.remove(toolId);
                            Toast.makeText(ReaderActivity.this, "تم نقله إلى القائمة فقط", Toast.LENGTH_SHORT).show();
                        } else {
                            pinnedTopTools.add(toolId);
                            Toast.makeText(ReaderActivity.this, "تم تثبيته في الشريط العلوي", Toast.LENGTH_SHORT).show();
                        }
                        savePinnedTopTools();
                        rebuildTopToolbarActions();
                        syncPinStyle.run();
                    });
                    row.addView(pinIv, new LinearLayout.LayoutParams(dp(32), dp(32)));
                }

                row.setOnClickListener(v -> {
                    hapticTap(v);
                    dlg.dismiss();
                    if (action != null) action.run();
                });

                LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                rLp.setMargins(0, dp(3), 0, dp(3));
                listWrap.addView(row, rLp);
            }
        }

        MenuHelper mh = new MenuHelper();
        mh.addSection("التدوين والرسم والتراجع");
        mh.addItem("undo", "undo", "تراجع عن آخر خطوة", "إلغاء آخر رسم أو مسح أو تظليل", this::performSmartUndo);
        mh.addItem("redo", "redo", "إعادة الخطوة المتراجع عنها", "استعادة آخر حركة تم التراجع عنها", this::performSmartRedo);
        if (!readerRestrictComicWeb) {
            mh.addItem("pen", "pen", "قلم الحبر والكتابة", "كتابة وملاحظات يدوية على الصفحات", () -> togglePenModeFor("pen"));
            mh.addItem("marker", "marker", "الماركر الملون", "تظليل مرن بألوان متعددة فوق السطور", () -> togglePenModeFor("marker"));
        }
        if (bookKind == KIND_PDF) {
            mh.addItem("hl", "hl", "تظليل سطور PDF", "تحديد منظم للأسطر وحفظه في الملاحظات", this::togglePdfHighlightMode);
        }

        mh.addSection("القراءة والبحث والترجمة");
        mh.addItem("search", "search", "البحث داخل الكتاب", "الوصول السريع لأي كلمة أو فقرة", this::showInBookSearchDialog);
        if (!readerRestrictComicWeb) {
            mh.addItem("translate", "translate", "الترجمة الفورية والصفحة الكاملة", "ترجمة فورية مع الحفاظ على التنسيق", () -> showTranslateMenuDialog(""));
        }
        mh.addItem("screenshot_tr", "screenshot_tr", "ترجمة جزء من الشاشة", "التقاط منطقة من الصفحة عبر Google Translate", () -> startCropTranslateFlow(true));
        mh.addItem("mode", "mode", "تبديل المظهر والألوان", "نهاري، ورق دافئ، مريح للعين، داكن", this::cycleMode);
        mh.addItem("settings", "settings", "الخط وإعدادات العرض (Aa)", "تعديل الحجم، التباعد، الهوامش والسطوع", this::showReaderSettingsDialog);

        mh.addSection("الفهرس والعلامات");
        mh.addItem("chapters", "chapters", "فهرس الفصول والتنقل", !chapters.isEmpty() ? (chapters.size() + " فصل متاح") : "التنقل السريع في الصفحات", this::showChapterDialog);
        mh.addItem("bookmark", "bookmark", hasBm ? "إزالة إشارة هذه الصفحة" : "تعليم الصفحة بإشارة مرجعية", "حفظ الموضع الحالي للعودة إليه لاحقاً", this::toggleCurrentBookmark);
        mh.addItem("notes", "notes", "سجل الإشارات والتظليلات", "استعراض كافة الملاحظات والعلامات", this::showAnnotationsDialog);

        mh.addSection("المكتبة وإدارة الملف");
        mh.addItem("rating", "rating", "تقييمي للكتاب", curStars > 0 ? ("تقييمك الحالي: " + curStars + " / 5") : "أضف تقييمك لتحسين التوصيات", this::showRatingDialog);
        mh.addItem("shelf", "shelf", "إضافة إلى القوائم", "المفضلة، القراءة لاحقاً، المجموعات", this::showShelfSubmenuDialog);
        mh.addItem("side_tool", "side_tool", "الأداة الجانبية العائمة", "تخصيص الزر الجانبي السريع", this::showSideToolPickerDialog);
        mh.addItem("share", "share", "مشاركة ملف الكتاب", "إرسال عبر التطبيقات أو الحفظ", this::shareBookFile);
        mh.addItem("external", "external", "فتح في قارئ خارجي", "تشغيل الملف بتطبيق آخر على جهازك", () -> {
            if (!BookStorage.openBookUri(ReaderActivity.this, bookUriStr, bookName)) {
                Toast.makeText(ReaderActivity.this, "لا يوجد قارئ خارجي مثبت", Toast.LENGTH_SHORT).show();
            }
        });
        mh.addItem("details", "details", "تفاصيل المستند", "الصيغة والحجم وإحصائيات القراءة", this::showBookDetailsDialog);
        mh.addItem("", "settings", "ترتيب وتخصيص الشريط الكامل", "إدارة جماعية لجميع أزرار الشريط العلوي", () -> showCustomizeToolbarDialog());

        sv.addView(listWrap);
        LinearLayout.LayoutParams svLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
        sheet.addView(sv, svLp);

        dlg.setContentView(sheet);
        if (dlg.getWindow() != null) {
            dlg.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            int maxW = Math.min(dp(440), Math.round(getResources().getDisplayMetrics().widthPixels * 0.93f));
            int maxH = Math.round(getResources().getDisplayMetrics().heightPixels * 0.84f);
            dlg.getWindow().setLayout(maxW, maxH);
        }
        dlg.show();
    }

    private void showRatingDialog() {
        int cur = prefs.getInt("rating_" + bookKey, 0);
        String[] stars = {
                "1 نجمة — دون المستوى" + (cur == 1 ? " (الحالي)" : ""),
                "2 نجمة — مقبول" + (cur == 2 ? " (الحالي)" : ""),
                "3 نجوم — جيد" + (cur == 3 ? " (الحالي)" : ""),
                "4 نجوم — ممتاز" + (cur == 4 ? " (الحالي)" : ""),
                "5 نجوم — استثنائي" + (cur == 5 ? " (الحالي)" : ""),
                "إزالة التقييم"
        };
        newThemedDialogBuilder()
                .setTitle("تقييمي لـ: " + bookTitle)
                .setItems(stars, (d, which) -> {
                    int val = which < 5 ? (which + 1) : 0;
                    prefs.edit().putInt("rating_" + bookKey, val).apply();
                    Toast.makeText(this, val > 0 ? ("تم حفظ تقييمك: " + val + " / 5") : "تم إزالة التقييم", Toast.LENGTH_SHORT).show();
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    private void showShelfSubmenuDialog() {
        final String[] keys = {"shelf_fav_", "shelf_later_", "shelf_done_", "shelf_grp_"};
        final String[] labels = {"المفضلة", "القراءة لاحقاً", "المقروء مسبقاً", "المجموعات"};
        boolean[] checked = new boolean[keys.length];
        for (int i = 0; i < keys.length; i++) {
            checked[i] = prefs.getBoolean(keys[i] + bookKey, false);
        }
        newThemedDialogBuilder()
                .setTitle("إضافة إلى...")
                .setMultiChoiceItems(labels, checked, (d, which, isChecked) -> {
                    checked[which] = isChecked;
                    prefs.edit().putBoolean(keys[which] + bookKey, isChecked).apply();
                })
                .setPositiveButton("حفظ", (d, w) -> Toast.makeText(this, "تم تحديث القوائم", Toast.LENGTH_SHORT).show())
                .show();
    }

    private void shareBookFile() {
        try {
            Uri shareUri = null;
            if (pdfSourceFile != null && pdfSourceFile.exists()) {
                shareUri = BookFileProvider.uriFor(pdfSourceFile);
            } else if (!TextUtils.isEmpty(bookUriStr)) {
                Uri raw = Uri.parse(bookUriStr);
                if ("file".equalsIgnoreCase(raw.getScheme()) && raw.getPath() != null) {
                    shareUri = BookFileProvider.uriFor(new File(raw.getPath()));
                } else {
                    shareUri = raw;
                }
            }
            if (shareUri == null) {
                Toast.makeText(this, "تعذر العثور على مسار الملف للمشاركة", Toast.LENGTH_SHORT).show();
                return;
            }
            Intent s = new Intent(Intent.ACTION_SEND);
            s.setType(BookStorage.mimeForName(bookName != null ? bookName : "book.pdf"));
            s.putExtra(Intent.EXTRA_STREAM, shareUri);
            s.putExtra(Intent.EXTRA_SUBJECT, bookTitle);
            s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(Intent.createChooser(s, "مشاركة الكتاب"));
        } catch (Exception e) {
            Toast.makeText(this, "تعذر مشاركة الملف: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void showBookDetailsDialog() {
        String fmt = BookStorage.extractExt(bookName != null ? bookName : bookUriStr).toUpperCase(Locale.ROOT);
        String sizeStr = "غير معروف";
        try {
            if (pdfSourceFile != null && pdfSourceFile.exists()) {
                long b = pdfSourceFile.length();
                sizeStr = b >= 1048576 ? String.format(Locale.US, "%.2f MB", b / 1048576f) : Math.max(1, b / 1024) + " KB";
            }
        } catch (Exception ignored) { }
        int totalUnits = isWebDisplaying() ? Math.max(1, chapters.size()) : Math.max(1, pdfPageCount);
        int curUnit = isWebDisplaying() ? (currentChapter + 1) : (currentPdfPage + 1);
        int rating = prefs.getInt("rating_" + bookKey, 0);
        StringBuilder msg = new StringBuilder();
        msg.append("العنوان: ").append(bookTitle).append("\n");
        if (!TextUtils.isEmpty(bookName)) msg.append("اسم الملف: ").append(bookName).append("\n");
        msg.append("الصيغة: ").append(fmt).append("\n");
        msg.append("الحجم: ").append(sizeStr).append("\n");
        msg.append(isWebDisplaying() ? "الفصل الحالي: " : "الصفحة الحالية: ").append(curUnit).append(" من ").append(totalUnits).append("\n");
        if (!chapters.isEmpty()) msg.append("عدد الفصول المكتشفة: ").append(chapters.size()).append("\n");
        if (rating > 0) msg.append("تقييمك: ").append(rating).append(" / 5\n");
        new AlertDialog.Builder(this)
                .setTitle("حول المستند")
                .setMessage(msg.toString().trim())
                .setPositiveButton("موافق", null)
                .show();
    }

    private void cycleMode() {
        readMode = (readMode + 1) % 4;
        prefs.edit().putInt("mode", readMode).apply();
        animateThemeNext = true;
        applyThemeChrome();
        animateThemeNext = false;
        hapticTap(modeBtn);
        if (modeBtn != null && smoothBarMotion) {
            modeBtn.animate().cancel();
            modeBtn.setScaleX(0.86f);
            modeBtn.setScaleY(0.86f);
            modeBtn.setRotation(-10f);
            modeBtn.animate().scaleX(1f).scaleY(1f).rotation(0f)
                    .setDuration(260)
                    .setInterpolator(new android.view.animation.OvershootInterpolator(2.0f))
                    .start();
        }
    }

    private void handleExtraAction() {
        if (showingTranslatedBook && pdfWasSwitchedToTranslatedWeb) {
            restoreOriginalWebBook();
            return;
        }
        if (isWebDisplaying()) {
            if (isScribdStream) {
                int[] sizes = {19, 24, 28};
                int nextIdx = 0;
                for (int i = 0; i < sizes.length; i++) {
                    if (fontSizePx >= sizes[i]) nextIdx = (i + 1) % sizes.length;
                }
                fontSizePx = sizes[nextIdx];
                prefs.edit().putInt("epub_font", fontSizePx).apply();
                if (extraBtn != null) extraBtn.setText(Math.round((fontSizePx / 19.0f) * 100f) + "%");
                injectEpubTheme();
            } else {
                showChapterDialog();
            }
        } else if (zoomHost != null) {
            if (pdfScale > 1.05f) zoomHost.animateZoom(1.0f);
            else zoomHost.animateZoom(1.55f);
        }
    }

    private void toggleBars() {
        if (pdfHighlightMode || penMode) return;
        barsVisible = !barsVisible;
        hapticTap(root);
        if (topBar != null) topBar.animate().cancel();
        if (botBar != null) botBar.animate().cancel();
        int topShift = -dp(18);
        int botShift = dp(18);
        if (barsVisible) {
            topBar.setVisibility(View.VISIBLE);
            botBar.setVisibility(View.VISIBLE);
            if (smoothBarMotion) {
                topBar.setAlpha(0f);
                botBar.setAlpha(0f);
                topBar.setTranslationY(topShift);
                botBar.setTranslationY(botShift);
                DecelerateInterpolator dec = new DecelerateInterpolator();
                topBar.animate().alpha(1f).translationY(0f).setDuration(190).setInterpolator(dec).start();
                botBar.animate().alpha(1f).translationY(0f).setDuration(190).setInterpolator(dec).start();
            } else {
                topBar.setAlpha(1f);
                botBar.setAlpha(1f);
                topBar.setTranslationY(0f);
                botBar.setTranslationY(0f);
            }
        } else {
            if (smoothBarMotion) {
                DecelerateInterpolator dec = new DecelerateInterpolator();
                topBar.animate().alpha(0f).translationY(topShift).setDuration(165).setInterpolator(dec)
                        .withEndAction(() -> topBar.setVisibility(View.GONE)).start();
                botBar.animate().alpha(0f).translationY(botShift).setDuration(165).setInterpolator(dec)
                        .withEndAction(() -> botBar.setVisibility(View.GONE)).start();
            } else {
                topBar.setVisibility(View.GONE);
                botBar.setVisibility(View.GONE);
            }
        }
        if (isWebDisplaying() && epubWeb != null) {
            epubWeb.evaluateJavascript("window._mdBarsVis=" + (barsVisible ? 1 : 0) + ";", null);
        }
        if (sideEdgeWrap != null && !"none".equals(sideToolAction)) {
            sideEdgeWrap.animate().alpha(barsVisible ? 1f : 0.7f).setDuration(180).start();
        }
        applyImmersiveFullscreen();
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (volKeysNav && (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN || keyCode == KeyEvent.KEYCODE_VOLUME_UP)) {
            boolean down = (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN);
            if (isWebDisplaying() && epubWeb != null) {
                int dir = down ? 1 : -1;
                epubWeb.evaluateJavascript("if(window._mdVolStep){window._mdVolStep(" + dir + ");}", null);
            } else if (pdfList != null) {
                int topClear = (barsVisible && topBar != null && topBar.getHeight() > 0) ? topBar.getHeight() : pdfList.getPaddingTop();
                int botClear = (barsVisible && botBar != null && botBar.getHeight() > 0) ? botBar.getHeight() : pdfList.getPaddingBottom();
                int visH = Math.max(dp(180), pdfList.getHeight() - topClear - botClear);
                int step = Math.max(dp(140), visH - dp(40));
                pdfList.smoothScrollBy(down ? step : -step, 220);
            }
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    public boolean onKeyUp(int keyCode, KeyEvent event) {
        if (volKeysNav && (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN || keyCode == KeyEvent.KEYCODE_VOLUME_UP)) {
            return true;
        }
        return super.onKeyUp(keyCode, event);
    }

    private void togglePdfHighlightMode() {
        if (isWebDisplaying()) {
            Toast.makeText(this, "حدد أي جملة بالإصبع المطول لاختيار لون التظليل", Toast.LENGTH_LONG).show();
            return;
        }
        if (penMode) {
            penMode = false;
            if (penPaletteScroll != null) penPaletteScroll.setVisibility(View.GONE);
        }
        pdfHighlightMode = !pdfHighlightMode;
        hlPaletteBar.setVisibility(pdfHighlightMode ? View.VISIBLE : View.GONE);
        if (pdfHighlightMode && pdfList != null) {
            barsVisible = true;
            topBar.setVisibility(View.VISIBLE);
            botBar.setVisibility(View.VISIBLE);
        }
        syncHlPaletteUi();
        applyThemeChrome();
    }

    // =========================================================================
    // PERSISTENT BOOKMARKS ("تعليم الصفحة") & HIGHLIGHTS ("تظليل الجمل")
    // =========================================================================

    private void loadAnnotations() {
        try {
            String bmRaw = prefs.getString("bm_" + bookKey, "[]");
            JSONArray ba = new JSONArray(bmRaw);
            for (int i = 0; i < ba.length(); i++) {
                JSONObject o = ba.optJSONObject(i);
                if (o != null) bookmarksArr.put(o);
            }
        } catch (Exception ignored) { }

        try {
            String hlRaw = prefs.getString("hl_" + bookKey, "[]");
            JSONArray ha = new JSONArray(hlRaw);
            for (int i = 0; i < ha.length(); i++) {
                JSONObject o = ha.optJSONObject(i);
                if (o == null) continue;
                highlightsArr.put(o);
                if ("pdf".equals(o.optString("type"))) {
                    HighlightStroke st = new HighlightStroke();
                    st.id = o.optString("id");
                    st.page = o.optInt("page", 0);
                    st.x1 = (float) o.optDouble("x1", 0);
                    st.y1 = (float) o.optDouble("y1", 0);
                    st.x2 = (float) o.optDouble("x2", 0);
                    st.y2 = (float) o.optDouble("y2", 0);
                    st.color = o.optString("color", "#fde047");
                    List<HighlightStroke> list = pdfHighlightsByPage.get(st.page);
                    if (list == null) {
                        list = new ArrayList<>();
                        pdfHighlightsByPage.put(st.page, list);
                    }
                    list.add(st);
                }
            }
        } catch (Exception ignored) { }

        penStrokesByPage.clear();
        penRedoByPage.clear();
        try {
            String penRaw = prefs.getString("pen_" + bookKey, "[]");
            JSONArray pa = new JSONArray(penRaw);
            for (int i = 0; i < pa.length(); i++) {
                JSONObject o = pa.optJSONObject(i);
                if (o == null) continue;
                PenStroke ps = new PenStroke();
                ps.id = o.optString("id", "pen_" + i);
                ps.page = o.optInt("p", 0);
                ps.tool = o.optString("tool", "pen");
                ps.color = o.optString("c", "auto");
                ps.widthNorm = (float) o.optDouble("w", 0.008);
                JSONArray pts = o.optJSONArray("pts");
                if (pts != null) {
                    for (int j = 0; j < pts.length(); j++) {
                        ps.pts.add((float) pts.optDouble(j, 0));
                    }
                }
                if (ps.pts.size() >= 2) {
                    List<PenStroke> list = penStrokesByPage.get(ps.page);
                    if (list == null) {
                        list = new ArrayList<>();
                        penStrokesByPage.put(ps.page, list);
                    }
                    list.add(ps);
                }
            }
        } catch (Exception ignored) { }

        try {
            webPenPayloadJson = prefs.getString("web_pen_" + bookKey, "[]");
            if (webPenPayloadJson == null || webPenPayloadJson.isEmpty()) webPenPayloadJson = "[]";
        } catch (Exception ignored) {
            webPenPayloadJson = "[]";
        }
    }

    private void savePenAnnotations() {
        if (prefs == null) return;
        try {
            JSONArray out = new JSONArray();
            for (Map.Entry<Integer, List<PenStroke>> e : penStrokesByPage.entrySet()) {
                for (PenStroke ps : e.getValue()) {
                    if (ps == null || ps.pts.size() < 2) continue;
                    JSONObject o = new JSONObject();
                    o.put("id", ps.id);
                    o.put("p", ps.page);
                    o.put("tool", ps.tool);
                    o.put("c", ps.color);
                    o.put("w", Math.round(ps.widthNorm * 10000f) / 10000.0);
                    JSONArray pts = new JSONArray();
                    for (int i = 0; i < ps.pts.size(); i++) {
                        pts.put(Math.round(ps.pts.get(i) * 10000f) / 10000.0);
                    }
                    o.put("pts", pts);
                    out.put(o);
                }
            }
            prefs.edit().putString("pen_" + bookKey, out.toString()).apply();
        } catch (Exception ignored) { }
    }

    private void saveAnnotations() {
        if (prefs == null) return;
        prefs.edit()
                .putString("bm_" + bookKey, bookmarksArr.toString())
                .putString("hl_" + bookKey, highlightsArr.toString())
                .apply();
        updateTelemetrySnapshot(false);
    }

    private int currentLocIndex() {
        return bookKind == KIND_WEB ? currentChapter : currentPdfPage;
    }

    private boolean isPageBookmarked(int idx) {
        for (int i = 0; i < bookmarksArr.length(); i++) {
            JSONObject o = bookmarksArr.optJSONObject(i);
            if (o != null && o.optInt("idx", -1) == idx) return true;
        }
        return false;
    }

    private void updateBookmarkBtnState() {
        if (bookmarkBtn == null) return;
        boolean marked = isPageBookmarked(currentLocIndex());
        bookmarkBtn.setText(marked ? "★ مُعلّمة" : "☆ تعليم");
        if (marked) bookmarkBtn.setTextColor(Color.parseColor("#fbbf24"));
    }

    private void toggleCurrentBookmark() {
        int idx = currentLocIndex();
        for (int i = 0; i < bookmarksArr.length(); i++) {
            JSONObject o = bookmarksArr.optJSONObject(i);
            if (o != null && o.optInt("idx", -1) == idx) {
                bookmarksArr.remove(i);
                saveAnnotations();
                updateBookmarkBtnState();
                Toast.makeText(this, "تم إزالة علامة الصفحة", Toast.LENGTH_SHORT).show();
                return;
            }
        }
        try {
            JSONObject o = new JSONObject();
            o.put("idx", idx);
            o.put("scroll", currentScrollPct);
            String label = bookKind == KIND_WEB
                    ? ((idx + 1 < 1 || idx >= chapters.size()) ? ("الفصل " + (idx + 1)) : chapters.get(idx).title)
                    : ("صفحة " + (idx + 1));
            o.put("label", label);
            o.put("ts", System.currentTimeMillis());
            bookmarksArr.put(o);
            saveAnnotations();
            updateBookmarkBtnState();
            Toast.makeText(this, "تم تعليم: " + label, Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) { }
    }

    private void showAnnotationsDialog() {
        final List<String> labels = new ArrayList<>();
        final List<Runnable> actions = new ArrayList<>();
        final List<Runnable> deleters = new ArrayList<>();
        final List<JSONObject> objects = new ArrayList<>();

        for (int i = 0; i < bookmarksArr.length(); i++) {
            final int pos = i;
            final JSONObject bm = bookmarksArr.optJSONObject(i);
            if (bm == null) continue;
            final int idx = bm.optInt("idx", 0);
            final float sc = (float) bm.optDouble("scroll", 0);
            String note = bm.optString("note", "");
            String lbl = "★ " + bm.optString("label", "صفحة " + (idx + 1));
            if (!note.isEmpty()) lbl += "\n   ✎ " + note;
            labels.add(lbl);
            objects.add(bm);
            actions.add(() -> jumpToLocation(idx, sc));
            deleters.add(() -> {
                bookmarksArr.remove(pos);
                saveAnnotations();
                updateBookmarkBtnState();
            });
        }

        for (int i = 0; i < highlightsArr.length(); i++) {
            final JSONObject hl = highlightsArr.optJSONObject(i);
            if (hl == null) continue;
            final String id = hl.optString("id");
            final String txt = hl.optString("text", "");
            final String note = hl.optString("note", "");
            final int pageIdx = "pdf".equals(hl.optString("type")) ? hl.optInt("page", 0) : hl.optInt("chap", 0);
            String colorName = colorArabicName(hl.optString("color", "#fde047"));
            String desc = !txt.isEmpty()
                    ? ("[" + colorName + "] \"" + (txt.length() > 48 ? txt.substring(0, 48) + "..." : txt) + "\" — فصل " + (pageIdx + 1))
                    : ("[" + colorName + "] تظليل يدوي — صفحة " + (pageIdx + 1));
            if (!note.isEmpty()) desc += "\n   ✎ " + note;
            labels.add(desc);
            objects.add(hl);
            actions.add(() -> jumpToLocation(pageIdx, 0f));
            deleters.add(() -> {
                removeHighlightById(id);
                if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                if (epubWeb != null) injectEpubTheme();
            });
        }

        if (labels.isEmpty()) {
            new AlertDialog.Builder(this)
                    .setTitle("العلامات والملاحظات")
                    .setMessage("لا توجد علامات أو تظليلات لهذا الكتاب بعد.\nيمكنك تعليم الصفحة الحالية أو إضافة ملاحظة سريعة الآن.")
                    .setPositiveButton("أضف ملاحظة هنا", (d, w) -> promptQuickPageNote())
                    .setNegativeButton("إغلاق", null)
                    .show();
            return;
        }

        new AlertDialog.Builder(this)
                .setTitle("العلامات والتظليلات (" + labels.size() + ")")
                .setItems(labels.toArray(new String[0]), (d, which) -> {
                    String[] opts = {"الانتقال للموضع", "إضافة / تعديل ملاحظة", "حذف هذا العنصر"};
                    new AlertDialog.Builder(this)
                            .setItems(opts, (d2, actIdx) -> {
                                if (actIdx == 0) {
                                    actions.get(which).run();
                                } else if (actIdx == 1) {
                                    promptEditAnnotationNote(objects.get(which));
                                } else {
                                    deleters.get(which).run();
                                    Toast.makeText(this, "تم الحذف", Toast.LENGTH_SHORT).show();
                                }
                            })
                            .show();
                })
                .setPositiveButton("+ ملاحظة", (d, w) -> promptQuickPageNote())
                .setNeutralButton("مسح الكل", (d, w) -> {
                    new AlertDialog.Builder(this)
                            .setMessage("هل تريد مسح جميع العلامات والتظليلات لهذا الكتاب؟")
                            .setPositiveButton("نعم، امسح", (d2, w2) -> {
                                while (bookmarksArr.length() > 0) bookmarksArr.remove(0);
                                while (highlightsArr.length() > 0) highlightsArr.remove(0);
                                pdfHighlightsByPage.clear();
                                saveAnnotations();
                                updateBookmarkBtnState();
                                if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                                if (epubWeb != null) epubWeb.reload();
                            })
                            .setNegativeButton("إلغاء", null)
                            .show();
                })
                .setNegativeButton("إغلاق", null)
                .show();
    }

    private void promptEditAnnotationNote(JSONObject target) {
        final EditText et = new EditText(this);
        et.setHint("اكتب ملاحظتك هنا...");
        et.setText(target.optString("note", ""));
        et.setPadding(dp(16), dp(12), dp(16), dp(12));
        new AlertDialog.Builder(this)
                .setTitle("ملاحظة القارئ")
                .setView(et)
                .setPositiveButton("حفظ", (d, w) -> {
                    try {
                        target.put("note", et.getText().toString().trim());
                        saveAnnotations();
                        Toast.makeText(this, "تم حفظ الملاحظة", Toast.LENGTH_SHORT).show();
                    } catch (Exception ignored) { }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }


    private void promptQuickPageNote() {
        final EditText et = new EditText(this);
        et.setHint("ملاحظة مرتبطة بهذه الصفحة...");
        et.setPadding(dp(16), dp(12), dp(16), dp(12));
        new AlertDialog.Builder(this)
                .setTitle("إضافة ملاحظة في " + (bookKind == KIND_WEB ? ("الفصل " + (currentChapter + 1)) : ("صفحة " + (currentPdfPage + 1))))
                .setView(et)
                .setPositiveButton("حفظ", (d, w) -> {
                    String note = et.getText().toString().trim();
                    if (note.isEmpty()) return;
                    try {
                        int idx = currentLocIndex();
                        JSONObject bm = new JSONObject();
                        bm.put("idx", idx);
                        bm.put("scroll", bookKind == KIND_WEB ? currentScrollPct : 0f);
                        bm.put("label", bookKind == KIND_WEB
                                ? ((idx < chapters.size() ? chapters.get(idx).title : ("فصل " + (idx + 1))))
                                : ("صفحة " + (idx + 1)));
                        bm.put("note", note);
                        bookmarksArr.put(bm);
                        saveAnnotations();
                        updateBookmarkBtnState();
                        Toast.makeText(this, "تم حفظ العلامة والملاحظة", Toast.LENGTH_SHORT).show();
                    } catch (Exception ignored) { }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }


    private String colorArabicName(String hex) {
        if ("#86efac".equalsIgnoreCase(hex)) return "أخضر";
        if ("#93c5fd".equalsIgnoreCase(hex)) return "أزرق";
        if ("#f9a8d4".equalsIgnoreCase(hex)) return "وردي";
        return "أصفر";
    }

    private void jumpToLocation(int idx, float scrollPct) {
        if (isWebDisplaying()) {
            if (showingTranslatedBook && epubWeb != null && webChapterReady) {
                int tot = Math.max(1, webTotalPages);
                int target = Math.max(0, Math.min(tot - 1, idx));
                webCurrentPage = target;
                priorityTrPage = target;
                updatePageLabel(target, tot);
                pageSeek.setProgress(target);
                epubWeb.evaluateJavascript("window._mdGoPage&&window._mdGoPage(" + target + ");", null);
                saveProgress();
            } else if (isScribdStream && epubWeb != null && webChapterReady) {
                if (scrollPct > 0.001f) {
                    epubWeb.evaluateJavascript(
                            "(function(){var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;var mx=Math.max(0,(el.scrollHeight||0)-(el.clientHeight||window.innerHeight||0));if(mx>0){if(el===document.scrollingElement||el===document.documentElement)window.scrollTo(0,Math.round(" + scrollPct + "*mx));else el.scrollTop=Math.round(" + scrollPct + "*mx);}if(window._mdReportMetrics)window._mdReportMetrics();})();",
                            null);
                } else {
                    int tot = Math.max(1, webTotalPages);
                    int target = Math.max(0, Math.min(tot - 1, idx));
                    webCurrentPage = target;
                    updatePageLabel(target, tot);
                    pageSeek.setProgress(target);
                    epubWeb.evaluateJavascript("window._mdGoPage&&window._mdGoPage(" + target + ");", null);
                }
                saveProgress();
            } else if (scrollPct <= 0.001f && webTotalPages > 1 && idx >= 0 && idx < webTotalPages && epubWeb != null && webChapterReady) {
                webCurrentPage = idx;
                updatePageLabel(idx, webTotalPages);
                pageSeek.setProgress(idx);
                epubWeb.evaluateJavascript("window._mdGoPage&&window._mdGoPage(" + idx + ");", null);
                saveProgress();
            } else {
                pendingRestoreScrollPct = scrollPct;
                loadWebChapter(Math.max(0, Math.min(Math.max(0, chapters.size() - 1), idx)));
            }
        } else if (pdfList != null && idx >= 0 && idx < pdfPageCount) {
            preRenderAndJumpPdf(idx);
        }
    }

    private void preRenderAndJumpPdf(final int idx) {
        if (pdfList == null || idx < 0 || idx >= pdfPageCount) return;
        currentPdfPage = idx;
        visFirst = Math.max(0, idx - 1);
        visLast = Math.min(pdfPageCount - 1, idx + 2);
        updatePageLabel(idx, pdfPageCount);
        pageSeek.setProgress(idx);
        updateBookmarkBtnState();

        if (bookKind == KIND_CBZ) {
            if (pageCache.get(idx) != null) {
                pdfList.setSelectionFromTop(idx, dp(56));
                prefetchPage(idx + 1);
                prefetchPage(idx - 1);
                saveProgress();
            } else {
                renderPool.execute(() -> {
                    decodeCbzBitmap(idx);
                    ui.post(() -> {
                        if (pdfList != null) pdfList.setSelectionFromTop(idx, dp(56));
                        prefetchPage(idx + 1);
                        prefetchPage(idx - 1);
                        saveProgress();
                    });
                });
            }
            return;
        }

        if (pageCache.get(idx) != null) {
            pdfList.setSelectionFromTop(idx, dp(56));
            prefetchPage(idx + 1);
            prefetchPage(idx - 1);
            saveProgress();
        } else {
            // Render exact selected page BEFORE jumping so the user sees the rendered page immediately without blank flash
            renderPool.execute(() -> {
                renderPdfPage(idx);
                ui.post(() -> {
                    if (pdfList != null) pdfList.setSelectionFromTop(idx, dp(56));
                    prefetchPage(idx + 1);
                    prefetchPage(idx - 1);
                    prefetchPage(idx + 2);
                    saveProgress();
                });
            });
        }
    }

    private void addPdfHighlight(int page, float x1, float y1, float x2, float y2) {
        if (Math.abs(x2 - x1) < 0.02f) return;
        float topY = Math.min(y1, y2);
        float botY = Math.max(y1, y2);
        if (botY - topY < 0.022f) {
            float mid = (topY + botY) * 0.5f;
            topY = Math.max(0f, mid - 0.013f);
            botY = Math.min(1f, mid + 0.013f);
        }
        HighlightStroke st = new HighlightStroke();
        st.id = "phl_" + System.currentTimeMillis();
        st.page = page;
        st.x1 = Math.max(0f, Math.min(1f, Math.min(x1, x2)));
        st.y1 = Math.max(0f, Math.min(1f, topY));
        st.x2 = Math.max(0f, Math.min(1f, Math.max(x1, x2)));
        st.y2 = Math.max(0f, Math.min(1f, botY));
        st.color = activeHighlightColor;

        List<HighlightStroke> list = pdfHighlightsByPage.get(page);
        if (list == null) {
            list = new ArrayList<>();
            pdfHighlightsByPage.put(page, list);
        }
        list.add(st);
        hlUndoOps.add(st);
        hlRedoOps.clear();

        try {
            JSONObject o = new JSONObject();
            o.put("id", st.id);
            o.put("type", "pdf");
            o.put("page", page);
            o.put("x1", st.x1);
            o.put("y1", st.y1);
            o.put("x2", st.x2);
            o.put("y2", st.y2);
            o.put("color", st.color);
            highlightsArr.put(o);
            saveAnnotations();
        } catch (Exception ignored) { }
        updateUndoRedoVisuals();
    }

    private void undoLastPdfHighlight() {
        HighlightStroke removed = null;
        if (!hlUndoOps.isEmpty()) {
            int pick = hlUndoOps.size() - 1;
            for (int i = hlUndoOps.size() - 1; i >= 0; i--) {
                if (hlUndoOps.get(i).page == currentPdfPage) { pick = i; break; }
            }
            removed = hlUndoOps.remove(pick);
        } else {
            List<HighlightStroke> list = pdfHighlightsByPage.get(currentPdfPage);
            if (list != null && !list.isEmpty()) {
                removed = list.get(list.size() - 1);
            }
        }
        if (removed == null) {
            Toast.makeText(this, "لا يوجد تظليل للتراجع عنه", Toast.LENGTH_SHORT).show();
            return;
        }
        hlRedoOps.add(removed);
        removeHighlightById(removed.id);
        refreshPdfOverlaysNoFlicker();
        updateUndoRedoVisuals();
    }

    private void redoLastPdfHighlight() {
        if (hlRedoOps.isEmpty()) {
            Toast.makeText(this, "لا يوجد تظليل للإعادة", Toast.LENGTH_SHORT).show();
            return;
        }
        int pick = hlRedoOps.size() - 1;
        for (int i = hlRedoOps.size() - 1; i >= 0; i--) {
            if (hlRedoOps.get(i).page == currentPdfPage) { pick = i; break; }
        }
        HighlightStroke st = hlRedoOps.remove(pick);
        List<HighlightStroke> list = pdfHighlightsByPage.get(st.page);
        if (list == null) {
            list = new ArrayList<>();
            pdfHighlightsByPage.put(st.page, list);
        }
        list.add(st);
        hlUndoOps.add(st);
        try {
            JSONObject o = new JSONObject();
            o.put("id", st.id);
            o.put("type", "pdf");
            o.put("page", st.page);
            o.put("x1", st.x1);
            o.put("y1", st.y1);
            o.put("x2", st.x2);
            o.put("y2", st.y2);
            o.put("color", st.color);
            highlightsArr.put(o);
            saveAnnotations();
        } catch (Exception ignored) { }
        refreshPdfOverlaysNoFlicker();
        updateUndoRedoVisuals();
    }

    private void removeHighlightById(String id) {
        if (TextUtils.isEmpty(id)) return;
        for (int i = highlightsArr.length() - 1; i >= 0; i--) {
            JSONObject o = highlightsArr.optJSONObject(i);
            if (o != null && id.equals(o.optString("id"))) {
                highlightsArr.remove(i);
            }
        }
        for (List<HighlightStroke> list : pdfHighlightsByPage.values()) {
            for (int j = list.size() - 1; j >= 0; j--) {
                if (id.equals(list.get(j).id)) list.remove(j);
            }
        }
        saveAnnotations();
    }

    // =========================================================================
    // PDF MODE (Silky Smooth Native PdfRenderer + Pre-Computed Aspect + Highlights)
    // =========================================================================

    private void setupPdfMode() {
        readerRestrictComicWeb = false;
        rebuildTopToolbarActions();
        extraBtn.setText("100%");

        initPageListView();

        renderPool.execute(() -> {
            try {
                BookStorage.ResolvedSource rs = BookStorage.openResolvedSource(ReaderActivity.this, bookUriStr, bookName, bookTitle, true);
                if (rs != null) {
                    if (rs.file != null) pdfSourceFile = rs.file;
                    if (rs.resolvedUri != null) bookUriStr = rs.resolvedUri.toString();
                    pdfFd = rs.pfd;
                }
                if (pdfFd == null) {
                    // Fallback: spool non-seekable content:// stream to cache so PdfRenderer always has a seekable FD
                    File spool = new File(getCacheDir(), "pdf_" + bookKey + ".tmp");
                    try (InputStream in = openUriStream(); FileOutputStream fos = new FileOutputStream(spool)) {
                        if (in == null) {
                            throw new Exception("MISSING_BOOK_FILE");
                        }
                        byte[] buf = new byte[16384];
                        int r;
                        while ((r = in.read(buf)) != -1) fos.write(buf, 0, r);
                    }
                    pdfSourceFile = spool;
                    pdfFd = ParcelFileDescriptor.open(spool, ParcelFileDescriptor.MODE_READ_ONLY);
                }
                if (pdfFd == null) throw new Exception("MISSING_BOOK_FILE");
                synchronized (pdfLock) {
                    try {
                        pdfRenderer = new PdfRenderer(pdfFd);
                    } catch (Throwable openErr) {
                        // Retry from spooled seekable file if direct content:// FD wasn't seekable
                        try { pdfFd.close(); } catch (Exception ignored) { }
                        File spool = new File(getCacheDir(), "pdf_" + bookKey + ".tmp");
                        try (InputStream in = openUriStream(); FileOutputStream fos = new FileOutputStream(spool)) {
                            if (in == null) throw openErr;
                            byte[] buf = new byte[16384];
                            int r;
                            while ((r = in.read(buf)) != -1) fos.write(buf, 0, r);
                        }
                        pdfSourceFile = spool;
                        pdfFd = ParcelFileDescriptor.open(spool, ParcelFileDescriptor.MODE_READ_ONLY);
                        pdfRenderer = new PdfRenderer(pdfFd);
                    }
                    pdfPageCount = pdfRenderer.getPageCount();
                    if (pdfPageCount > 0) {
                        PdfRenderer.Page p0 = pdfRenderer.openPage(0);
                        pdfAspectRatio = Math.max(0.6f, Math.min(2.2f, (float) p0.getHeight() / Math.max(1, p0.getWidth())));
                        p0.close();
                    }
                    if (cropPdfMargins) detectPdfCropBoundsLocked();
                }
                if (pdfPageCount <= 0) throw new Exception("الملف فارغ من الصفحات");
                int saved = Math.max(0, Math.min(pdfPageCount - 1, prefs.getInt("page_" + bookKey, 0)));
                int savedY = prefs.getInt("pageY_" + bookKey, dp(56));
                visFirst = Math.max(0, saved - 1);
                visLast = Math.min(pdfPageCount - 1, saved + 2);

                // Pre-render saved page immediately so first paint is instant
                renderPdfPage(saved);

                ui.post(() -> {
                    loadingTv.setVisibility(View.GONE);
                    pageSeek.setMax(Math.max(1, pdfPageCount - 1));
                    currentPdfPage = saved;
                    pdfAdapter = new PdfAdapter();
                    pdfList.setAdapter(pdfAdapter);
                    pdfList.setSelectionFromTop(saved, savedY);
                    updatePageLabel(saved, pdfPageCount);
                    pageSeek.setProgress(saved);
                    updateBookmarkBtnState();
                    if (saved > 0) {
                        Toast.makeText(this, "تم الاستكمال من صفحة " + (saved + 1), Toast.LENGTH_SHORT).show();
                    }
                    extractPdfChaptersAsync();
                });
            } catch (Exception e) {
                String rawMsg = e.getMessage() != null ? e.getMessage() : "";
                final String friendly = ("MISSING_BOOK_FILE".equals(rawMsg)
                        || e instanceof java.io.FileNotFoundException
                        || rawMsg.contains("No item at")
                        || rawMsg.contains("ENOENT"))
                        ? "ملف هذا الكتاب لم يعد متوفراً في ذاكرة الجهاز (قد يكون نُقل أو حُذف من مجلد التنزيلات).\n\nاضغط هنا للعودة إلى المكتبة أو إعادة تحميله."
                        : ("تعذر فتح ملف PDF داخل التطبيق:\n" + rawMsg);
                ui.post(() -> showError(friendly));
            }
        });
    }

    private void applyPdfListPadding() {
        if (pdfList == null) return;
        android.util.DisplayMetrics dm = getResources().getDisplayMetrics();
        int screenW = pdfList.getWidth() > 0 ? pdfList.getWidth() : dm.widthPixels;
        int screenH = pdfList.getHeight() > 0 ? pdfList.getHeight() : dm.heightPixels;
        boolean isLand = screenW > screenH;
        int sidePad = isCbzWebtoonStrip
                ? (isLand && screenW > dp(760) ? Math.max(0, (screenW - Math.round(screenH * 0.86f)) / 2) : 0)
                : (marginIdx == 0 ? 0 : (marginIdx == 2 ? dp(14) : dp(4)));
        if (!isCbzWebtoonStrip && isLand && screenW > dp(760)) {
            int maxColW = Math.round(screenH * (marginIdx == 0 ? 1.48f : (marginIdx == 2 ? 0.98f : 1.22f)));
            if (screenW > maxColW + dp(32)) {
                sidePad = Math.max(sidePad, (screenW - maxColW) / 2);
            }
        }
        int padTop = isLand ? dp(44) : dp(52);
        int padBot = isLand ? dp(46) : dp(56);
        pdfList.setPadding(sidePad, padTop, sidePad, padBot);
        if (isCbzWebtoonStrip) pdfList.setDividerHeight(0);
    }

    private void initPageListView() {
        pdfList = new ListView(this);
        pdfList.setDividerHeight(dp(8));
        pdfList.setFastScrollEnabled(false);
        pdfList.setVerticalScrollBarEnabled(false);
        pdfList.setHorizontalScrollBarEnabled(false);
        pdfList.setScrollingCacheEnabled(false);
        pdfList.setAnimationCacheEnabled(false);
        pdfList.setClipToPadding(false);
        applyPdfListPadding();

        zoomHost = new ZoomPdfHost(pdfList);
        root.addView(zoomHost, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        pdfList.setOnItemClickListener((parent, view, position, id) -> toggleBars());
        pdfList.setOnScrollListener(new AbsListView.OnScrollListener() {
            @Override
            public void onScrollStateChanged(AbsListView view, int scrollState) {
                if (scrollState == SCROLL_STATE_IDLE) saveProgress();
            }

            @Override
            public void onScroll(AbsListView view, int firstVisibleItem, int visibleItemCount, int totalItemCount) {
                visFirst = firstVisibleItem;
                visLast = firstVisibleItem + Math.max(1, visibleItemCount);
                if (totalItemCount > 0 && !userSeeking) {
                    int centerIdx = firstVisibleItem;
                    if (visibleItemCount > 1 && view.getChildCount() > 0) {
                        View c0 = view.getChildAt(0);
                        if (c0 != null && c0.getBottom() < view.getHeight() / 3 && firstVisibleItem + 1 < totalItemCount) {
                            centerIdx = firstVisibleItem + 1;
                        }
                    }
                    if (centerIdx != currentPdfPage) {
                        currentPdfPage = centerIdx;
                        updateBookmarkBtnState();
                    }
                    updatePageLabel(currentPdfPage, totalItemCount);
                    pageSeek.setProgress(currentPdfPage);
                }
            }
        });
    }

    private class HighlightPageContainer extends FrameLayout {
        final ImageView iv;
        final View overlay;
        int pageIndex = -1;
        private float dragStartX, dragStartY, dragCurrX, dragCurrY;
        private boolean dragging = false;
        private PenStroke livePenStroke = null;
        private final Path livePenPath = new Path();
        private float lastPenX, lastPenY;
        private final Paint hlPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint penPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.DITHER_FLAG);
        private final RectF bmpBounds = new RectF();

        HighlightPageContainer() {
            super(ReaderActivity.this);
            iv = new ImageView(ReaderActivity.this);
            iv.setAdjustViewBounds(true);
            iv.setScaleType(ImageView.ScaleType.FIT_CENTER);
            addView(iv, new LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

            penPaint.setStyle(Paint.Style.STROKE);
            penPaint.setStrokeCap(Paint.Cap.ROUND);
            penPaint.setStrokeJoin(Paint.Join.ROUND);

            overlay = new View(ReaderActivity.this) {
                @Override
                protected void onDraw(Canvas canvas) {
                    super.onDraw(canvas);
                    computeBitmapRect(bmpBounds);
                    if (bmpBounds.width() <= 1f || bmpBounds.height() <= 1f) return;

                    List<HighlightStroke> strokes = pdfHighlightsByPage.get(pageIndex);
                    if (strokes != null) {
                        for (HighlightStroke st : strokes) {
                            drawStroke(canvas, st.x1, st.y1, st.x2, st.y2, st.color);
                        }
                    }
                    if (dragging) {
                        float nx1 = (dragStartX - bmpBounds.left) / bmpBounds.width();
                        float ny1 = (dragStartY - bmpBounds.top) / bmpBounds.height();
                        float nx2 = (dragCurrX - bmpBounds.left) / bmpBounds.width();
                        float ny2 = (dragCurrY - bmpBounds.top) / bmpBounds.height();
                        drawStroke(canvas, Math.min(nx1, nx2), Math.min(ny1, ny2), Math.max(nx1, nx2), Math.max(ny1, ny2), activeHighlightColor);
                    }

                    List<PenStroke> pStrokes = penStrokesByPage.get(pageIndex);
                    if (pStrokes != null) {
                        for (PenStroke ps : pStrokes) {
                            drawPenStroke(canvas, ps);
                        }
                    }
                    if (livePenStroke != null) {
                        drawPenStroke(canvas, livePenStroke);
                    }
                }
            };
            addView(overlay, new LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }

        private void drawPenStroke(Canvas c, PenStroke ps) {
            if (ps == null || ps.pts.size() < 2) return;
            int rawClr = resolvePenColorArgb(ps.color, false);
            boolean isMarker = "marker".equals(ps.tool);
            int alpha = isMarker ? (readMode == MODE_DARK ? 96 : 112) : 255;
            penPaint.setColor(Color.argb(alpha, Color.red(rawClr), Color.green(rawClr), Color.blue(rawClr)));
            penPaint.setStrokeWidth(Math.max(1.8f, ps.widthNorm * bmpBounds.width()));

            if (ps.pts.size() == 2) {
                float px = bmpBounds.left + ps.pts.get(0) * bmpBounds.width();
                float py = bmpBounds.top + ps.pts.get(1) * bmpBounds.height();
                c.drawPoint(px, py, penPaint);
                return;
            }
            if (ps == livePenStroke) {
                c.drawPath(livePenPath, penPaint);
                return;
            }
            if (ps.cachedPath == null || Math.abs(ps.cachedW - bmpBounds.width()) > 0.5f
                    || Math.abs(ps.cachedH - bmpBounds.height()) > 0.5f
                    || Math.abs(ps.cachedL - bmpBounds.left) > 0.5f
                    || Math.abs(ps.cachedT - bmpBounds.top) > 0.5f) {
                buildSmoothPath(ps, bmpBounds);
            }
            c.drawPath(ps.cachedPath, penPaint);
        }

        private void buildSmoothPath(PenStroke ps, RectF bounds) {
            if (ps.cachedPath == null) ps.cachedPath = new Path();
            else ps.cachedPath.reset();
            int n = ps.pts.size();
            if (n < 2) return;
            float x0 = bounds.left + ps.pts.get(0) * bounds.width();
            float y0 = bounds.top + ps.pts.get(1) * bounds.height();
            ps.cachedPath.moveTo(x0, y0);
            float lx = x0, ly = y0;
            for (int i = 2; i + 1 < n; i += 2) {
                float cx = bounds.left + ps.pts.get(i) * bounds.width();
                float cy = bounds.top + ps.pts.get(i + 1) * bounds.height();
                ps.cachedPath.quadTo(lx, ly, (lx + cx) * 0.5f, (ly + cy) * 0.5f);
                lx = cx;
                ly = cy;
            }
            ps.cachedPath.lineTo(lx, ly);
            ps.cachedW = bounds.width();
            ps.cachedH = bounds.height();
            ps.cachedL = bounds.left;
            ps.cachedT = bounds.top;
        }

        private final List<PenStroke> erasedInGesture = new ArrayList<>();

        private boolean erasePenNear(float nx, float ny) {
            List<PenStroke> pStrokes = penStrokesByPage.get(pageIndex);
            if (pStrokes == null || pStrokes.isEmpty()) return false;
            float threshSq = 0.032f * 0.032f;
            boolean removed = false;
            for (int idx = pStrokes.size() - 1; idx >= 0; idx--) {
                PenStroke ps = pStrokes.get(idx);
                for (int j = 0; j + 1 < ps.pts.size(); j += 2) {
                    float dx = ps.pts.get(j) - nx;
                    float dy = ps.pts.get(j + 1) - ny;
                    if (dx * dx + dy * dy <= threshSq) {
                        erasedInGesture.add(pStrokes.remove(idx));
                        removed = true;
                        break;
                    }
                }
            }
            return removed;
        }

        private void drawStroke(Canvas c, float x1, float y1, float x2, float y2, String colorHex) {
            int col;
            try { col = Color.parseColor(colorHex); } catch (Exception e) { col = Color.YELLOW; }
            int alpha = readMode == MODE_DARK ? 92 : 120;
            hlPaint.setColor(Color.argb(alpha, Color.red(col), Color.green(col), Color.blue(col)));
            float l = bmpBounds.left + x1 * bmpBounds.width();
            float t = bmpBounds.top + y1 * bmpBounds.height();
            float r = bmpBounds.left + x2 * bmpBounds.width();
            float b = bmpBounds.top + y2 * bmpBounds.height();
            c.drawRoundRect(new RectF(l, t, r, b), dp(4), dp(4), hlPaint);
        }

        private void computeBitmapRect(RectF out) {
            if (iv.getDrawable() == null) {
                out.set(0f, 0f, getWidth(), getHeight());
                return;
            }
            int bw = iv.getDrawable().getIntrinsicWidth();
            int bh = iv.getDrawable().getIntrinsicHeight();
            int vw = iv.getWidth();
            int vh = iv.getHeight();
            if (bw <= 0 || bh <= 0 || vw <= 0 || vh <= 0) {
                out.set(0f, 0f, vw, vh);
                return;
            }
            float scale = Math.min((float) vw / bw, (float) vh / bh);
            float dw = bw * scale;
            float dh = bh * scale;
            float left = (vw - dw) * 0.5f;
            float top = (vh - dh) * 0.5f;
            out.set(left, top, left + dw, top + dh);
        }

        @SuppressLint("ClickableViewAccessibility")
        @Override
        public boolean onTouchEvent(MotionEvent ev) {
            if (ev.getPointerCount() > 1 || ev.getActionMasked() == MotionEvent.ACTION_POINTER_DOWN) {
                if (livePenStroke != null) {
                    livePenStroke = null;
                    livePenPath.reset();
                    overlay.invalidate();
                }
                dragging = false;
                if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(false);
                return false;
            }
            if ((bookKind != KIND_PDF && bookKind != KIND_CBZ) || (!pdfHighlightMode && !penMode)) {
                return super.onTouchEvent(ev);
            }
            if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(true);
            computeBitmapRect(bmpBounds);
            if (bmpBounds.width() <= 10f || bmpBounds.height() <= 10f) return true;

            if (penMode) {
                switch (ev.getActionMasked()) {
                    case MotionEvent.ACTION_DOWN: {
                        float x = ev.getX();
                        float y = ev.getY();
                        float nx = Math.max(0f, Math.min(1f, (x - bmpBounds.left) / bmpBounds.width()));
                        float ny = Math.max(0f, Math.min(1f, (y - bmpBounds.top) / bmpBounds.height()));
                        if ("eraser".equals(activePenTool)) {
                            erasedInGesture.clear();
                            if (erasePenNear(nx, ny)) {
                                savePenAnnotations();
                                overlay.invalidate();
                            }
                            return true;
                        }
                        livePenStroke = new PenStroke();
                        livePenStroke.id = "pen_" + System.currentTimeMillis();
                        livePenStroke.page = pageIndex;
                        livePenStroke.tool = activePenTool;
                        livePenStroke.color = activePenColor;
                        livePenStroke.widthNorm = getActivePenWidthNorm();
                        livePenStroke.pts.add(nx);
                        livePenStroke.pts.add(ny);
                        livePenPath.reset();
                        livePenPath.moveTo(x, y);
                        lastPenX = x;
                        lastPenY = y;
                        overlay.invalidate();
                        return true;
                    }
                    case MotionEvent.ACTION_MOVE: {
                        if ("eraser".equals(activePenTool)) {
                            boolean erasedAny = false;
                            for (int h = 0; h < ev.getHistorySize(); h++) {
                                float hnx = Math.max(0f, Math.min(1f, (ev.getHistoricalX(h) - bmpBounds.left) / bmpBounds.width()));
                                float hny = Math.max(0f, Math.min(1f, (ev.getHistoricalY(h) - bmpBounds.top) / bmpBounds.height()));
                                if (erasePenNear(hnx, hny)) erasedAny = true;
                            }
                            float nx = Math.max(0f, Math.min(1f, (ev.getX() - bmpBounds.left) / bmpBounds.width()));
                            float ny = Math.max(0f, Math.min(1f, (ev.getY() - bmpBounds.top) / bmpBounds.height()));
                            if (erasePenNear(nx, ny)) erasedAny = true;
                            if (erasedAny) overlay.invalidate();
                            return true;
                        }
                        if (livePenStroke != null) {
                            for (int h = 0; h < ev.getHistorySize(); h++) {
                                float hx = ev.getHistoricalX(h);
                                float hy = ev.getHistoricalY(h);
                                if (Math.abs(hx - lastPenX) + Math.abs(hy - lastPenY) >= 2.2f) {
                                    livePenPath.quadTo(lastPenX, lastPenY, (lastPenX + hx) * 0.5f, (lastPenY + hy) * 0.5f);
                                    livePenStroke.pts.add(Math.max(0f, Math.min(1f, (hx - bmpBounds.left) / bmpBounds.width())));
                                    livePenStroke.pts.add(Math.max(0f, Math.min(1f, (hy - bmpBounds.top) / bmpBounds.height())));
                                    lastPenX = hx;
                                    lastPenY = hy;
                                }
                            }
                            float x = ev.getX();
                            float y = ev.getY();
                            if (Math.abs(x - lastPenX) + Math.abs(y - lastPenY) >= 1.5f) {
                                livePenPath.quadTo(lastPenX, lastPenY, (lastPenX + x) * 0.5f, (lastPenY + y) * 0.5f);
                                livePenStroke.pts.add(Math.max(0f, Math.min(1f, (x - bmpBounds.left) / bmpBounds.width())));
                                livePenStroke.pts.add(Math.max(0f, Math.min(1f, (y - bmpBounds.top) / bmpBounds.height())));
                                lastPenX = x;
                                lastPenY = y;
                            }
                            overlay.invalidate();
                        }
                        return true;
                    }
                    case MotionEvent.ACTION_CANCEL: {
                        // Discard uncommitted stroke when gesture is handed over to parent for 2-finger scroll/zoom
                        livePenStroke = null;
                        livePenPath.reset();
                        overlay.invalidate();
                        if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(false);
                        return true;
                    }
                    case MotionEvent.ACTION_UP: {
                        if ("eraser".equals(activePenTool)) {
                            if (!erasedInGesture.isEmpty()) {
                                penUndoOps.add(new PenOp(PenOp.ERASE, pageIndex, erasedInGesture));
                                penRedoOps.clear();
                                erasedInGesture.clear();
                            }
                            savePenAnnotations();
                            updateUndoRedoVisuals();
                        } else if (livePenStroke != null) {
                            float x = ev.getX();
                            float y = ev.getY();
                            livePenPath.lineTo(x, y);
                            livePenStroke.pts.add(Math.max(0f, Math.min(1f, (x - bmpBounds.left) / bmpBounds.width())));
                            livePenStroke.pts.add(Math.max(0f, Math.min(1f, (y - bmpBounds.top) / bmpBounds.height())));
                            List<PenStroke> pageList = penStrokesByPage.get(pageIndex);
                            if (pageList == null) {
                                pageList = new ArrayList<>();
                                penStrokesByPage.put(pageIndex, pageList);
                            }
                            pageList.add(livePenStroke);
                            penUndoOps.add(new PenOp(PenOp.ADD, pageIndex, Collections.singletonList(livePenStroke)));
                            penRedoOps.clear();
                            penRedoByPage.remove(pageIndex);
                            livePenStroke = null;
                            livePenPath.reset();
                            savePenAnnotations();
                            updateUndoRedoVisuals();
                        }
                        overlay.invalidate();
                        if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(false);
                        return true;
                    }
                }
                return true;
            }

            switch (ev.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    dragStartX = ev.getX();
                    dragStartY = ev.getY();
                    dragCurrX = dragStartX;
                    dragCurrY = dragStartY;
                    dragging = true;
                    overlay.invalidate();
                    return true;
                case MotionEvent.ACTION_MOVE:
                    if (dragging) {
                        dragCurrX = ev.getX();
                        dragCurrY = ev.getY();
                        overlay.invalidate();
                    }
                    return true;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    if (dragging && bmpBounds.width() > 10f && bmpBounds.height() > 10f) {
                        float nx1 = (dragStartX - bmpBounds.left) / bmpBounds.width();
                        float ny1 = (dragStartY - bmpBounds.top) / bmpBounds.height();
                        float nx2 = (ev.getX() - bmpBounds.left) / bmpBounds.width();
                        float ny2 = (ev.getY() - bmpBounds.top) / bmpBounds.height();
                        addPdfHighlight(pageIndex, nx1, ny1, nx2, ny2);
                    }
                    dragging = false;
                    overlay.invalidate();
                    if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(false);
                    return true;
            }
            return super.onTouchEvent(ev);
        }
    }

    private class PdfAdapter extends BaseAdapter {
        @Override public int getCount() { return pdfPageCount; }
        @Override public Object getItem(int position) { return position; }
        @Override public long getItemId(int position) { return position; }

        @Override
        public View getView(int position, View convertView, ViewGroup parent) {
            HighlightPageContainer box;
            if (convertView instanceof HighlightPageContainer) {
                box = (HighlightPageContainer) convertView;
            } else {
                box = new HighlightPageContainer();
            }
            ImageView iv = box.iv;

            if (readMode == MODE_DARK && bookKind == KIND_PDF) iv.setColorFilter(darkPdfFilter);
            else if (readMode == MODE_SEPIA && bookKind == KIND_PDF) iv.setColorFilter(sepiaPdfFilter);
            else if (readMode == MODE_SAGE && bookKind == KIND_PDF) iv.setColorFilter(sagePdfFilter);
            else iv.clearColorFilter();

            int padLR = parent != null ? (parent.getPaddingLeft() + parent.getPaddingRight()) : 0;
            int rawW = parent != null && parent.getWidth() > 0 ? parent.getWidth() : getResources().getDisplayMetrics().widthPixels;
            int viewW = Math.max(dp(240), rawW - padLR);
            int minH = isCbzWebtoonStrip ? dp(12) : Math.max(dp(240), (int) (viewW * pdfAspectRatio));
            iv.setMinimumHeight(minH);
            box.pageIndex = position;
            iv.setTag(position);

            Bitmap cached = pageCache.get(position);
            if (cached != null && !cached.isRecycled()) {
                iv.animate().cancel();
                iv.setBackgroundColor(Color.TRANSPARENT);
                iv.setAlpha(1f);
                iv.setImageBitmap(cached);
                box.overlay.invalidate();
                prefetchPage(position + 1);
                prefetchPage(position + 2);
                prefetchPage(position - 1);
                return box;
            }

            iv.animate().cancel();
            iv.setImageBitmap(null);
            iv.setAlpha(1f);
            iv.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#141517")
                    : (readMode == MODE_SEPIA ? Color.parseColor("#ebe0c5")
                    : (readMode == MODE_SAGE ? Color.parseColor("#dae6dc") : Color.parseColor("#f8fafc"))));

            renderPool.execute(() -> {
                if (Math.abs(position - currentPdfPage) > 4 && (position < visFirst - 2 || position > visLast + 2)) return;
                Bitmap bmp = bookKind == KIND_CBZ ? decodeCbzBitmap(position) : renderPdfPage(position);
                if (bmp != null) {
                    ui.post(() -> {
                        if (iv.getTag() instanceof Integer && ((Integer) iv.getTag()) == position) {
                            iv.animate().cancel();
                            iv.setBackgroundColor(Color.TRANSPARENT);
                            iv.setAlpha(1f);
                            iv.setImageBitmap(bmp);
                            box.overlay.invalidate();
                        }
                    });
                }
            });
            return box;
        }
    }

    private void detectPdfCropBoundsLocked() {
        pdfCropRect.set(0f, 0f, 1f, 1f);
        if (pdfRenderer == null || pdfPageCount <= 0) return;
        int sampleIdx = pdfPageCount > 2 ? 1 : 0;
        PdfRenderer.Page page = null;
        try {
            page = pdfRenderer.openPage(sampleIdx);
            int sw = 200;
            int sh = Math.max(60, Math.min(400, Math.round(sw * ((float) page.getHeight() / Math.max(1, page.getWidth())))));
            Bitmap probe = Bitmap.createBitmap(sw, sh, Bitmap.Config.ARGB_8888);
            probe.eraseColor(Color.WHITE);
            page.render(probe, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            int minX = sw, minY = sh, maxX = -1, maxY = -1;
            int[] px = new int[sw * sh];
            probe.getPixels(px, 0, sw, 0, 0, sw, sh);
            probe.recycle();
            for (int y = 2; y < sh - 2; y++) {
                int rowOff = y * sw;
                for (int x = 2; x < sw - 2; x++) {
                    int c = px[rowOff + x];
                    int lum = (((c >> 16) & 0xff) + ((c >> 8) & 0xff) + (c & 0xff)) / 3;
                    if (lum < 238) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            if (maxX > minX && maxY > minY) {
                float l = Math.max(0f, (minX / (float) sw) - 0.03f);
                float t = Math.max(0f, (minY / (float) sh) - 0.03f);
                float r = Math.min(1f, (maxX / (float) sw) + 0.03f);
                float b = Math.min(1f, (maxY / (float) sh) + 0.03f);
                if (r - l >= 0.45f && b - t >= 0.45f) {
                    pdfCropRect.set(l, t, r, b);
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (page != null) try { page.close(); } catch (Exception ignored) { }
        }
    }

    private Bitmap renderPdfPage(int pageIndex) {
        Bitmap existing = pageCache.get(pageIndex);
        if (existing != null && !existing.isRecycled()) return existing;
        synchronized (pdfLock) {
            if (pdfRenderer == null || pageIndex < 0 || pageIndex >= pdfPageCount) return null;
            PdfRenderer.Page page = null;
            try {
                page = pdfRenderer.openPage(pageIndex);
                int pw = Math.max(1, page.getWidth());
                int ph = Math.max(1, page.getHeight());
                int listPad = pdfList != null ? (pdfList.getPaddingLeft() + pdfList.getPaddingRight()) : 0;
                int rawW = (pdfList != null && pdfList.getWidth() > listPad) ? pdfList.getWidth() : getResources().getDisplayMetrics().widthPixels;
                int screenW = Math.max(640, rawW - listPad);
                float sharpMult = pdfScale > 1.35f ? 1.38f : 1.0f;
                int targetW = Math.min(1800, Math.round(screenW * sharpMult));
                boolean doCrop = cropPdfMargins && (pdfCropRect.width() < 0.96f || pdfCropRect.height() < 0.96f);
                float effW = doCrop ? (pw * pdfCropRect.width()) : pw;
                float effH = doCrop ? (ph * pdfCropRect.height()) : ph;
                float ratio = effH / Math.max(1f, effW);
                int targetH = Math.max(100, Math.min(2400, Math.round(targetW * ratio)));
                // Android PdfRenderer.Page.render strictly requires Bitmap.Config.ARGB_8888
                Bitmap bmp = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888);
                bmp.eraseColor(Color.WHITE);
                if (doCrop) {
                    Matrix m = new Matrix();
                    float sx = (float) targetW / Math.max(1f, effW);
                    float sy = (float) targetH / Math.max(1f, effH);
                    m.setScale(sx, sy);
                    m.preTranslate(-pdfCropRect.left * pw, -pdfCropRect.top * ph);
                    page.render(bmp, null, m, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                } else {
                    page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                }
                pageCache.put(pageIndex, bmp);
                return bmp;
            } catch (Throwable err) {
                android.util.Log.e("MidadReader", "renderPdfPage(" + pageIndex + ") failed", err);
                return null;
            } finally {
                if (page != null) try { page.close(); } catch (Exception ignored) { }
            }
        }
    }

    private Bitmap decodeCbzBitmap(int pageIndex) {
        Bitmap existing = pageCache.get(pageIndex);
        if (existing != null && !existing.isRecycled()) return existing;
        if (pageIndex < 0 || pageIndex >= cbzImages.size()) return null;
        try {
            File f = cbzImages.get(pageIndex);
            BitmapFactory.Options opts = new BitmapFactory.Options();
            opts.inJustDecodeBounds = true;
            BitmapFactory.decodeFile(f.getAbsolutePath(), opts);
            int maxDim = 1850;
            int sample = 1;
            while (opts.outWidth / sample > maxDim || opts.outHeight / sample > maxDim) sample *= 2;
            BitmapFactory.Options real = new BitmapFactory.Options();
            real.inSampleSize = sample;
            real.inPreferredConfig = Bitmap.Config.RGB_565;
            Bitmap bmp = BitmapFactory.decodeFile(f.getAbsolutePath(), real);
            if (bmp != null) pageCache.put(pageIndex, bmp);
            return bmp;
        } catch (Throwable ignored) {
            return null;
        }
    }

    private void prefetchPage(int idx) {
        if (idx >= Math.max(0, visFirst - 2) && idx <= Math.min(pdfPageCount - 1, visLast + 2)
                && pageCache.get(idx) == null) {
            renderPool.execute(() -> {
                if (idx < visFirst - 3 || idx > visLast + 3) return;
                if (bookKind == KIND_CBZ) decodeCbzBitmap(idx);
                else renderPdfPage(idx);
            });
        }
    }

    // =========================================================================
    // CBZ MODE (Comic/Image Zip Reader)
    // =========================================================================

    private void setupCbzMode() {
        readerRestrictComicWeb = false;
        rebuildTopToolbarActions();
        extraBtn.setText("100%");

        initPageListView();

        renderPool.execute(() -> {
            try {
                workDir = new File(getCacheDir(), "cbz_" + bookKey);
                pruneOldBookCaches(workDir);
                cbzImages.clear();
                if (workDir.exists()) collectImageFiles(workDir, cbzImages);
                if (cbzImages.isEmpty()) {
                    deleteDir(workDir);
                    workDir.mkdirs();
                    extractZip(Uri.parse(bookUriStr), workDir);
                    collectImageFiles(workDir, cbzImages);
                }
                Collections.sort(cbzImages, naturalPathCompare());
                if (cbzImages.isEmpty()) throw new Exception("لا توجد صور داخل ملف CBZ");
                pdfPageCount = cbzImages.size();

                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inJustDecodeBounds = true;
                BitmapFactory.decodeFile(cbzImages.get(0).getAbsolutePath(), opts);
                if (opts.outWidth > 0 && opts.outHeight > 0) {
                    pdfAspectRatio = Math.max(0.5f, Math.min(2.4f, (float) opts.outHeight / opts.outWidth));
                }
                String lcMeta = ((bookTitle == null ? "" : bookTitle) + " " + (bookName == null ? "" : bookName)).toLowerCase(Locale.ROOT);
                isCbzWebtoonStrip = lcMeta.contains("webtoon") || lcMeta.contains("episode") || cbzImages.size() >= 35
                        || (opts.outWidth > 0 && opts.outHeight > 0 && ((float) opts.outHeight / opts.outWidth) >= 1.35f);

                int saved = Math.max(0, Math.min(pdfPageCount - 1, prefs.getInt("page_" + bookKey, 0)));
                visFirst = Math.max(0, saved - 1);
                visLast = Math.min(pdfPageCount - 1, saved + 2);
                decodeCbzBitmap(saved);

                ui.post(() -> {
                    loadingTv.setVisibility(View.GONE);
                    if (isCbzWebtoonStrip) applyPdfListPadding();
                    pageSeek.setMax(Math.max(1, pdfPageCount - 1));
                    currentPdfPage = saved;
                    pdfAdapter = new PdfAdapter();
                    pdfList.setAdapter(pdfAdapter);
                    pdfList.setSelection(saved);
                    updatePageLabel(saved, pdfPageCount);
                    pageSeek.setProgress(saved);
                    updateBookmarkBtnState();
                    if (saved > 0) {
                        Toast.makeText(this, "تم الاستكمال من صفحة " + (saved + 1), Toast.LENGTH_SHORT).show();
                    }
                });
            } catch (Exception e) {
                ui.post(() -> showError("تعذر قراءة ملف CBZ:\n" + e.getMessage()));
            }
        });
    }

    private void collectImageFiles(File dir, List<File> out) {
        File[] list = dir.listFiles();
        if (list == null) return;
        for (File f : list) {
            if (f.isDirectory()) collectImageFiles(f, out);
            else {
                String n = f.getName().toLowerCase(Locale.ROOT);
                if (n.endsWith(".jpg") || n.endsWith(".jpeg") || n.endsWith(".png") || n.endsWith(".webp") || n.endsWith(".gif")) {
                    out.add(f);
                }
            }
        }
    }

    private Comparator<File> naturalPathCompare() {
        return (a, b) -> {
            String sa = a.getAbsolutePath().toLowerCase(Locale.ROOT);
            String sb = b.getAbsolutePath().toLowerCase(Locale.ROOT);
            int ia = 0, ib = 0;
            while (ia < sa.length() && ib < sb.length()) {
                char ca = sa.charAt(ia), cb = sb.charAt(ib);
                if (Character.isDigit(ca) && Character.isDigit(cb)) {
                    long na = 0, nb = 0;
                    while (ia < sa.length() && Character.isDigit(sa.charAt(ia))) na = na * 10 + (sa.charAt(ia++) - '0');
                    while (ib < sb.length() && Character.isDigit(sb.charAt(ib))) nb = nb * 10 + (sb.charAt(ib++) - '0');
                    if (na != nb) return Long.compare(na, nb);
                } else {
                    if (ca != cb) return Character.compare(ca, cb);
                    ia++; ib++;
                }
            }
            return Integer.compare(sa.length(), sb.length());
        };
    }

    private class ZoomPdfHost extends FrameLayout {
        private final View target;
        private final ScaleGestureDetector scaleDet;
        private final GestureDetector tapDet;
        private float downX, downY;
        private ValueAnimator zoomAnim;

        ZoomPdfHost(View child) {
            super(ReaderActivity.this);
            this.target = child;
            addView(child, new LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

            scaleDet = new ScaleGestureDetector(ReaderActivity.this, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
                @Override
                public boolean onScale(ScaleGestureDetector d) {
                    setZoom(pdfScale * d.getScaleFactor());
                    return true;
                }
            });

            tapDet = new GestureDetector(ReaderActivity.this, new GestureDetector.SimpleOnGestureListener() {
                @Override
                public boolean onDoubleTap(MotionEvent e) {
                    if (pdfHighlightMode || penMode) return false;
                    animateZoom(pdfScale > 1.15f ? 1.0f : 1.75f);
                    return true;
                }
            });
        }

        void animateZoom(float targetScale) {
            if (zoomAnim != null) zoomAnim.cancel();
            final float startScale = pdfScale;
            zoomAnim = ValueAnimator.ofFloat(startScale, Math.max(1.0f, Math.min(3.0f, targetScale)));
            zoomAnim.setDuration(170);
            zoomAnim.addUpdateListener(a -> setZoom((Float) a.getAnimatedValue()));
            zoomAnim.start();
        }

        void onOrientationChangedLayout() {
            int w = getWidth();
            int h = getHeight();
            if (w > 0 && h > 0) {
                target.setPivotX(w * 0.5f);
                target.setPivotY(h * 0.5f);
            }
            if (pdfScale <= 1.03f) {
                pdfScale = 1.0f;
                pdfTransX = 0f;
                pdfTransY = 0f;
                target.setScaleX(1f);
                target.setScaleY(1f);
                target.setTranslationX(0f);
                target.setTranslationY(0f);
            } else {
                clampPan();
            }
        }

        void setZoom(float next) {
            pdfScale = Math.max(1.0f, Math.min(3.0f, next));
            target.setPivotX(getWidth() * 0.5f);
            target.setPivotY(getHeight() * 0.5f);
            target.setScaleX(pdfScale);
            target.setScaleY(pdfScale);
            clampPan();
            if (extraBtn != null) extraBtn.setText(Math.round(pdfScale * 100) + "%");
        }

        private void clampPan() {
            float maxX = Math.max(0f, getWidth() * (pdfScale - 1f) * 0.5f);
            float maxY = Math.max(0f, getHeight() * (pdfScale - 1f) * 0.5f);
            if (pdfScale <= 1.02f) {
                pdfTransX = 0f;
                pdfTransY = 0f;
            } else {
                pdfTransX = Math.max(-maxX, Math.min(maxX, pdfTransX));
                pdfTransY = Math.max(-maxY, Math.min(maxY, pdfTransY));
            }
            target.setTranslationX(pdfTransX);
            target.setTranslationY(pdfTransY);
        }

        private float twoMidX, twoMidY;
        private boolean twoPanActive = false;

        @Override
        public boolean onInterceptTouchEvent(MotionEvent ev) {
            if (ev.getPointerCount() >= 2) {
                twoPanActive = true;
                twoMidX = (ev.getX(0) + ev.getX(1)) * 0.5f;
                twoMidY = (ev.getY(0) + ev.getY(1)) * 0.5f;
                scaleDet.onTouchEvent(ev);
                return true;
            }
            if (ev.getActionMasked() == MotionEvent.ACTION_DOWN || ev.getActionMasked() == MotionEvent.ACTION_UP || ev.getActionMasked() == MotionEvent.ACTION_CANCEL) {
                twoPanActive = false;
            }
            if ((pdfHighlightMode || penMode) && ev.getPointerCount() == 1) return false;
            scaleDet.onTouchEvent(ev);
            tapDet.onTouchEvent(ev);
            if (scaleDet.isInProgress()) return true;
            if (pdfScale > 1.03f) {
                if (ev.getActionMasked() == MotionEvent.ACTION_DOWN) {
                    downX = ev.getX();
                    downY = ev.getY();
                } else if (ev.getActionMasked() == MotionEvent.ACTION_MOVE) {
                    float dx = Math.abs(ev.getX() - downX);
                    float dy = Math.abs(ev.getY() - downY);
                    if (dx > dp(8) && dx > dy * 1.15f) return true;
                }
            }
            return false;
        }

        @SuppressLint("ClickableViewAccessibility")
        @Override
        public boolean onTouchEvent(MotionEvent ev) {
            scaleDet.onTouchEvent(ev);
            tapDet.onTouchEvent(ev);
            if (ev.getPointerCount() >= 2) {
                float mx = (ev.getX(0) + ev.getX(1)) * 0.5f;
                float my = (ev.getY(0) + ev.getY(1)) * 0.5f;
                if (!twoPanActive || ev.getActionMasked() == MotionEvent.ACTION_POINTER_DOWN) {
                    twoPanActive = true;
                    twoMidX = mx;
                    twoMidY = my;
                } else if (ev.getActionMasked() == MotionEvent.ACTION_MOVE) {
                    float dx = mx - twoMidX;
                    float dy = my - twoMidY;
                    twoMidX = mx;
                    twoMidY = my;
                    if (pdfScale > 1.03f) {
                        float prevY = pdfTransY;
                        pdfTransX += dx;
                        pdfTransY += dy;
                        clampPan();
                        float consumedY = pdfTransY - prevY;
                        float remY = dy - consumedY;
                        if (Math.abs(remY) > 0.5f && target instanceof ListView) {
                            ((ListView) target).scrollListBy(Math.round(-remY / Math.max(1f, pdfScale)));
                        }
                    } else if (Math.abs(dy) > 0.5f && target instanceof ListView) {
                        ((ListView) target).scrollListBy(Math.round(-dy));
                    }
                }
                return true;
            }
            if (ev.getActionMasked() == MotionEvent.ACTION_UP || ev.getActionMasked() == MotionEvent.ACTION_CANCEL) {
                twoPanActive = false;
            }
            if (ev.getPointerCount() == 1 && pdfScale > 1.03f && !scaleDet.isInProgress() && !twoPanActive) {
                if (ev.getActionMasked() == MotionEvent.ACTION_DOWN) {
                    downX = ev.getX();
                    downY = ev.getY();
                } else if (ev.getActionMasked() == MotionEvent.ACTION_MOVE) {
                    float dx = ev.getX() - downX;
                    float dy = ev.getY() - downY;
                    downX = ev.getX();
                    downY = ev.getY();
                    pdfTransX += dx;
                    pdfTransY += dy;
                    clampPan();
                }
            }
            return true;
        }
    }

    // =========================================================================
    // REFLOWABLE WEB READER MODE (EPUB, FB2, TXT/MD, HTML, MOBI/PRC)
    // + Exact Scroll Restore + Floating Sentence Highlighter
    // =========================================================================

    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebStreamReaderMode(final String targetOrDocId, final boolean scribdMode) {
        readerRestrictComicWeb = false;
        rebuildTopToolbarActions();
        if (botBar != null) botBar.setVisibility(View.VISIBLE);
        extraBtn.setText(Math.round((fontSizePx / 19.0f) * 100f) + "%");
        loadingTv.setText(scribdMode ? "جاري فتح وضع القراءة الكامل..." : "جاري فتح القارئ داخل مداد...");
        loadingTv.setVisibility(View.VISIBLE);

        epubWeb = new WebView(this);
        epubWeb.setVerticalScrollBarEnabled(false);
        epubWeb.setHorizontalScrollBarEnabled(false);
        epubWeb.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#141517")
                : (readMode == MODE_SEPIA ? Color.parseColor("#efe5cd")
                : (readMode == MODE_SAGE ? Color.parseColor("#e3ece4") : Color.parseColor("#ffffff"))));
        WebSettings ws = epubWeb.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        ws.setUserAgentString(Http.userAgent);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(epubWeb, true);
        epubWeb.addJavascriptInterface(new WebReaderBridge(), "WaraqReader");

        final float savedPct = prefs != null ? prefs.getFloat("scrollPct_" + bookKey, 0f) : 0f;
        pendingRestoreScrollPct = savedPct;
        chapters.clear();
        chapters.add(new ChapterEntry(scribdMode ? "قراءة Scribd" : (bookTitle != null && !bookTitle.isEmpty() ? bookTitle : "قراءة أونلاين"), targetOrDocId));

        epubWeb.setDownloadListener((dlUrl, userAgent, contentDisposition, mimetype, contentLength) -> {
            if (dlUrl == null || dlUrl.isEmpty()) return;
            try {
                String guessTitle = (bookTitle != null && !bookTitle.isEmpty()) ? bookTitle : "Midad_Comic";
                String fmt = (dlUrl.toLowerCase(Locale.ROOT).contains(".cbz") || (contentDisposition != null && contentDisposition.toLowerCase(Locale.ROOT).contains(".cbz"))) ? "cbz"
                        : ((dlUrl.toLowerCase(Locale.ROOT).contains(".cbr") || (contentDisposition != null && contentDisposition.toLowerCase(Locale.ROOT).contains(".cbr"))) ? "cbr" : "pdf");
                JSONObject job = new JSONObject();
                job.put("id", "webreq_" + Math.abs(dlUrl.hashCode()));
                job.put("title", guessTitle);
                job.put("url", dlUrl);
                job.put("format", fmt);
                job.put("source", "قارئ مداد");
                job.put("status", "queued");
                job.put("referer", epubWeb.getUrl() != null ? epubWeb.getUrl() : targetOrDocId);
                DownloadService.enqueue(ReaderActivity.this, job);
                Toast.makeText(this, "جاري تحميل الملف إلى مكتبتك...", Toast.LENGTH_SHORT).show();
            } catch (Exception ignored) { }
        });

        epubWeb.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                String ul = u.toLowerCase(Locale.ROOT);
                if (scribdMode) {
                    if (ul.contains("/login") || ul.contains("/signup") || ul.contains("/subscribe") || ul.contains("/oauth")) {
                        return true;
                    }
                    if (ul.contains("scribd.com/embeds/") || ul.contains("scribdassets.com")
                            || ul.contains("scribd.com/doc") || ul.contains("scribd.com/read")) {
                        return false;
                    }
                    return true;
                }
                if (ul.startsWith("http://") || ul.startsWith("https://")) {
                    if (ul.contains("doubleclick.net") || ul.contains("googlesyndication") || ul.contains("adsterra") || ul.contains("popads")) {
                        return true;
                    }
                    return false;
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                webChapterReady = true;
                loadingTv.setVisibility(View.GONE);
                epubWeb.setVisibility(View.VISIBLE);
                injectEpubTheme();
                ui.postDelayed(() -> {
                    if (!isFinishing() && !showingTranslatedBook && isScribdStream) {
                        injectEpubTheme();
                    }
                }, 450);
                ui.postDelayed(() -> {
                    if (!isFinishing() && !showingTranslatedBook && isScribdStream) {
                        injectEpubTheme();
                    }
                }, 1100);
                updatePageLabel(0, 1);
            }
        });
        root.addView(epubWeb, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        String initUrl = scribdMode
                ? ("https://www.scribd.com/embeds/" + targetOrDocId + "/content?start_page=1&view_mode=scroll&access_key=key-fFexxf7r1bzEfWu3HKwf")
                : targetOrDocId;
        epubWeb.loadUrl(initUrl);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebtoonReaderMode(final String initialUrl) {
        readerRestrictComicWeb = true;
        rebuildTopToolbarActions();
        extraBtn.setText("الحلقات");
        loadingTv.setText("جاري تجهيز حلقات وصفحات WEBTOON...");
        loadingTv.setVisibility(View.VISIBLE);

        epubWeb = new WebView(this);
        epubWeb.setVerticalScrollBarEnabled(false);
        epubWeb.setHorizontalScrollBarEnabled(false);
        epubWeb.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#0b0d12")
                : (readMode == MODE_SEPIA ? Color.parseColor("#efe5cd")
                : (readMode == MODE_SAGE ? Color.parseColor("#e3ece4") : Color.parseColor("#ffffff"))));
        WebSettings ws = epubWeb.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        ws.setUserAgentString(Http.userAgent);
        epubWeb.addJavascriptInterface(new WebReaderBridge(), "WaraqReader");

        epubWeb.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                WebResourceResponse proxied = Http.interceptRefererImage(u);
                if (proxied != null) return proxied;
                return super.shouldInterceptRequest(view, req);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                return !(u.startsWith("file://") || u.startsWith("about:") || u.startsWith("data:"));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                webChapterReady = true;
                loadingTv.setVisibility(View.GONE);
                epubWeb.setVisibility(View.VISIBLE);
                injectEpubTheme();
            }
        });
        root.addView(epubWeb, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        renderPool.execute(() -> {
            try {
                chapters.clear();
                webTotalPages = 1;
                boolean isDirectViewer = initialUrl.toLowerCase(Locale.ROOT).contains("viewer?");
                Http.Resp firstResp = Http.request("GET", initialUrl, null, Http.webtoonHeadersJson());
                if (firstResp.code < 200 || firstResp.code >= 400 || TextUtils.isEmpty(firstResp.body)) {
                    throw new Exception("تعذر الاتصال بـ WEBTOON (" + firstResp.code + ")");
                }

                String activeViewerHtml = isDirectViewer ? firstResp.body : null;
                String activeViewerUrl = isDirectViewer ? initialUrl : "";

                if (!isDirectViewer) {
                    parseWebtoonEpisodesFromHtml(firstResp.body);
                    // Locate first episode URL (#_btnEpisode) so #_bottomEpisodeList yields ALL episodes 1..N
                    java.util.regex.Matcher btnM = java.util.regex.Pattern.compile("id=\"_btnEpisode\"[^>]*href=\"([^\"]+)\"", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(firstResp.body);
                    if (!btnM.find()) {
                        btnM = java.util.regex.Pattern.compile("href=\"([^\"]*viewer\\?title_no=\\d+[^\"]*episode_no=1[^\"]*)\"", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(firstResp.body);
                    }
                    String seedViewer = btnM.find() ? absWebtoonUrl(btnM.group(1)) : (!chapters.isEmpty() ? chapters.get(0).filePath : "");
                    if (TextUtils.isEmpty(seedViewer)) throw new Exception("لم يُعثر على حلقات متاحة لهذا العمل");

                    Http.Resp vResp = Http.request("GET", seedViewer, null, Http.webtoonHeadersJson());
                    if (vResp.code >= 200 && vResp.code < 400 && !TextUtils.isEmpty(vResp.body)) {
                        List<ChapterEntry> fullEps = extractWebtoonEpisodesList(vResp.body);
                        if (fullEps.size() >= chapters.size()) {
                            chapters.clear();
                            chapters.addAll(fullEps);
                        }
                        int savedEp = Math.max(0, Math.min(chapters.size() - 1, prefs.getInt("chap_" + bookKey, 0)));
                        String targetEpUrl = chapters.isEmpty() ? seedViewer : chapters.get(savedEp).filePath;
                        if (targetEpUrl.equals(seedViewer)) {
                            activeViewerHtml = vResp.body;
                            activeViewerUrl = seedViewer;
                            currentChapter = savedEp;
                        } else {
                            Http.Resp targetResp = Http.request("GET", targetEpUrl, null, Http.webtoonHeadersJson());
                            activeViewerHtml = targetResp.body;
                            activeViewerUrl = targetEpUrl;
                            currentChapter = savedEp;
                        }
                    }
                } else {
                    parseWebtoonEpisodesFromHtml(firstResp.body);
                    int targetEpNo = extractIntParam(initialUrl, "episode_no");
                    int foundIdx = 0;
                    for (int i = 0; i < chapters.size(); i++) {
                        if (extractIntParam(chapters.get(i).filePath, "episode_no") == targetEpNo && targetEpNo > 0) {
                            foundIdx = i;
                            break;
                        }
                    }
                    if (chapters.isEmpty()) {
                        chapters.add(new ChapterEntry(bookTitle != null && !bookTitle.isEmpty() ? bookTitle : "الحلقة", initialUrl));
                    }
                    currentChapter = foundIdx;
                }

                if (TextUtils.isEmpty(activeViewerHtml)) throw new Exception("تعذر تحميل صفحات الحلقة");
                final List<String> panels = Http.extractWebtoonPanelUrls(activeViewerHtml);
                if (panels.isEmpty()) throw new Exception("لم يُعثر على صور صفحات داخل الحلقة");
                final int initIdx = Math.max(0, Math.min(chapters.size() - 1, currentChapter));
                final float savedPct = prefs != null ? prefs.getFloat("scrollPct_" + bookKey, 0f) : 0f;
                pendingRestoreScrollPct = isDirectViewer ? 0f : savedPct;
                final String epTitle = chapters.get(initIdx).title;
                final String html = buildWebtoonStripHtml(bookTitle != null ? bookTitle : "WEBTOON", epTitle, initIdx, chapters.size(), panels);

                ui.post(() -> {
                    if (isFinishing() || isDestroyed() || epubWeb == null) return;
                    currentChapter = initIdx;
                    pageSeek.setMax(Math.max(1, chapters.size() - 1));
                    pageSeek.setProgress(initIdx);
                    updatePageLabel(initIdx, chapters.size());
                    updateBookmarkBtnState();
                    webChapterReady = false;
                    epubWeb.loadDataWithBaseURL("https://www.webtoons.com/", html, "text/html", "UTF-8", null);
                    if (!isDirectViewer && (initIdx > 0 || savedPct > 0.03f)) {
                        Toast.makeText(this, "استكمال: " + epTitle, Toast.LENGTH_SHORT).show();
                    }
                });
            } catch (Throwable e) {
                ui.post(() -> showError("تعذر فتح قارئ WEBTOON:\n" + (e.getMessage() != null ? e.getMessage() : "خطأ اتصال")));
            }
        });
    }

    private void loadWebtoonEpisode(final int epIdx, final float restorePct) {
        if (epIdx < 0 || epIdx >= chapters.size() || epubWeb == null) return;
        currentChapter = epIdx;
        pendingRestoreScrollPct = Math.max(0f, restorePct);
        loadingTv.setText("جاري تحميل " + chapters.get(epIdx).title + "...");
        loadingTv.setVisibility(View.VISIBLE);
        final String epUrl = chapters.get(epIdx).filePath;
        final String epTitle = chapters.get(epIdx).title;
        renderPool.execute(() -> {
            try {
                Http.Resp resp = Http.request("GET", epUrl, null, Http.webtoonHeadersJson());
                if (resp.code < 200 || resp.code >= 400 || TextUtils.isEmpty(resp.body)) {
                    throw new Exception("فشل تحميل الحلقة (" + resp.code + ")");
                }
                List<String> panels = Http.extractWebtoonPanelUrls(resp.body);
                if (panels.isEmpty()) throw new Exception("لا توجد صفحات متاحة في هذه الحلقة");
                final String html = buildWebtoonStripHtml(bookTitle != null ? bookTitle : "WEBTOON", epTitle, epIdx, chapters.size(), panels);
                ui.post(() -> {
                    if (isFinishing() || isDestroyed() || epubWeb == null) return;
                    updatePageLabel(epIdx, chapters.size());
                    pageSeek.setProgress(epIdx);
                    updateBookmarkBtnState();
                    saveProgress();
                    webChapterReady = false;
                    epubWeb.loadDataWithBaseURL("https://www.webtoons.com/", html, "text/html", "UTF-8", null);
                });
            } catch (Throwable e) {
                ui.post(() -> {
                    loadingTv.setVisibility(View.GONE);
                    Toast.makeText(this, "تعذر تحميل الحلقة: " + (e.getMessage() != null ? e.getMessage() : ""), Toast.LENGTH_SHORT).show();
                });
            }
        });
    }

    private String absWebtoonUrl(String raw) {
        if (raw == null) return "";
        String u = raw.replace("&amp;", "&").trim();
        if (u.startsWith("//")) return "https:" + u;
        if (u.startsWith("/")) return "https://www.webtoons.com" + u;
        return u;
    }

    private int extractIntParam(String url, String key) {
        if (url == null) return -1;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:\\?|&)" + key + "=(\\d+)").matcher(url);
        if (m.find()) {
            try { return Integer.parseInt(m.group(1)); } catch (Exception ignored) { }
        }
        return -1;
    }

    private void parseWebtoonEpisodesFromHtml(String html) {
        chapters.clear();
        chapters.addAll(extractWebtoonEpisodesList(html));
    }

    private List<ChapterEntry> extractWebtoonEpisodesList(String html) {
        List<ChapterEntry> list = new ArrayList<>();
        if (html == null || html.isEmpty()) return list;
        String scope = html;
        int botIdx = html.indexOf("id=\"_bottomEpisodeList\"");
        if (botIdx >= 0) {
            int botEnd = html.indexOf("</ul>", botIdx);
            if (botEnd > botIdx) scope = html.substring(botIdx, botEnd);
        }
        java.util.regex.Pattern liPat = java.util.regex.Pattern.compile("<li[^>]*data-episode-no=\"(\\d+)\"[^>]*>[\\s\\S]*?href=\"([^\"]*viewer\\?[^\"]+)\"[\\s\\S]*?(?:alt=\"([^\"]*)\"|class=\"subj\"[^>]*>[\\s\\S]*?<span[^>]*>([^<]*)<)", java.util.regex.Pattern.CASE_INSENSITIVE);
        java.util.regex.Matcher m = liPat.matcher(scope);
        java.util.LinkedHashMap<Integer, ChapterEntry> byNo = new java.util.LinkedHashMap<>();
        while (m.find()) {
            int no = 0;
            try { no = Integer.parseInt(m.group(1)); } catch (Exception ignored) { }
            String href = absWebtoonUrl(m.group(2));
            String rawName = m.group(3) != null && !m.group(3).trim().isEmpty() ? m.group(3) : m.group(4);
            String title = rawName != null ? rawName.replaceAll("<[^>]+>", "").trim() : ("Episode " + no);
            if (no > 0 && !href.isEmpty() && !byNo.containsKey(no)) {
                byNo.put(no, new ChapterEntry(title, href));
            }
        }
        if (byNo.isEmpty()) {
            java.util.regex.Matcher am = java.util.regex.Pattern.compile("href=\"([^\"]*viewer\\?title_no=\\d+[^\"]*episode_no=(\\d+)[^\"]*)\"", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(html);
            while (am.find()) {
                int no = 0;
                try { no = Integer.parseInt(am.group(2)); } catch (Exception ignored) { }
                String href = absWebtoonUrl(am.group(1));
                if (no > 0 && !byNo.containsKey(no)) {
                    byNo.put(no, new ChapterEntry("Episode " + no, href));
                }
            }
        }
        List<Integer> keys = new ArrayList<>(byNo.keySet());
        Collections.sort(keys);
        for (Integer k : keys) list.add(byNo.get(k));
        return list;
    }

    private String buildWebtoonStripHtml(String seriesTitle, String epTitle, int epIdx, int epTotal, List<String> panels) {
        StringBuilder imgs = new StringBuilder();
        for (int i = 0; i < panels.size(); i++) {
            String u = TextUtils.htmlEncode(panels.get(i));
            imgs.append("<img class='wt-panel' loading='eager' decoding='async' src='").append(u).append("' alt='p").append(i + 1).append("'>\n");
        }
        String bg = readMode == MODE_DARK ? "#0b0d12" : (readMode == MODE_SEPIA ? "#efe5cd" : (readMode == MODE_SAGE ? "#e3ece4" : "#ffffff"));
        String fg = readMode == MODE_DARK ? "#e2e8f0" : "#1e293b";
        String prevDis = epIdx <= 0 ? " disabled" : "";
        String nextDis = epIdx >= epTotal - 1 ? " disabled" : "";
        return "<!doctype html><html dir='rtl' lang='ar'><head><meta charset='utf-8'>"
                + "<meta name='viewport' content='width=device-width,initial-scale=1,maximum-scale=4,user-scalable=yes'>"
                + "<style>"
                + "*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}"
                + "html,body{margin:0;padding:0;background:" + bg + ";color:" + fg + ";font-family:sans-serif;overflow-x:hidden;}"
                + "::-webkit-scrollbar{display:none;}"
                + ".wt-wrap{width:100%;max-width:860px;margin:0 auto;padding:52px 0 76px;transition:max-width .15s ease;}"
                + ".wt-head{padding:10px 14px 12px;text-align:center;border-bottom:1px solid rgba(148,163,184,0.18);margin-bottom:2px;}"
                + ".wt-head small{display:block;opacity:.7;font-size:11.5px;margin-bottom:3px;}"
                + ".wt-head strong{font-size:15px;display:block;}"
                + ".wt-panel{display:block;width:100%;height:auto;margin:0;padding:0;border:0;min-height:180px;background:rgba(148,163,184,0.08);}"
                + ".wt-foot{padding:18px 14px 28px;display:flex;flex-direction:column;gap:10px;align-items:center;border-top:1px solid rgba(148,163,184,0.2);margin-top:8px;}"
                + ".wt-nav{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;}"
                + ".wt-btn{border:1px solid rgba(148,163,184,0.32);background:rgba(15,23,42,0.55);color:#f8fafc;padding:9px 14px;border-radius:12px;font-size:13px;font-weight:700;cursor:pointer;}"
                + ".wt-btn.pri{background:#059669;border-color:#10b981;color:#fff;}"
                + ".wt-btn:disabled{opacity:0.38;}"
                + "</style></head><body>"
                + "<div class='wt-wrap' id='wtWrap'>"
                + "<div class='wt-head'><small>" + TextUtils.htmlEncode(seriesTitle) + " • " + (epIdx + 1) + " / " + Math.max(1, epTotal) + "</small>"
                + "<strong>" + TextUtils.htmlEncode(epTitle) + " (" + panels.size() + " صفحة)</strong></div>"
                + imgs.toString()
                + "<div class='wt-foot'>"
                + "<div class='wt-nav'>"
                + "<button class='wt-btn' onclick='event.stopPropagation();WaraqReader.goWebtoonEpisode(" + (epIdx - 1) + ")'" + prevDis + ">‹ الحلقة السابقة</button>"
                + "<button class='wt-btn' onclick='event.stopPropagation();WaraqReader.openChapters()'>قائمة الحلقات (" + Math.max(1, epTotal) + ")</button>"
                + "<button class='wt-btn pri' onclick='event.stopPropagation();WaraqReader.goWebtoonEpisode(" + (epIdx + 1) + ")'" + nextDis + ">الحلقة التالية ›</button>"
                + "</div>"
                + "<button class='wt-btn' onclick='event.stopPropagation();WaraqReader.downloadCurrentWebtoonEpisode()'>⬇ تحميل هذه الحلقة أوفلاين (CBZ)</button>"
                + "</div></div>"
                + "<script>"
                + "document.body.addEventListener('click',function(e){if(!e.target.closest('button'))WaraqReader.toggle();});"
                + "var _tm=null;window.addEventListener('scroll',function(){if(_tm)return;_tm=setTimeout(function(){_tm=null;var el=document.scrollingElement||document.documentElement;var mx=Math.max(1,(el.scrollHeight||0)-(window.innerHeight||0));WaraqReader.onScrollPct((window.scrollY||0)/mx);},180);},{passive:true});"
                + "window._wtApplyTheme=function(bg,fg,maxW){document.documentElement.style.background=bg;document.body.style.background=bg;document.body.style.color=fg;var w=document.getElementById('wtWrap');if(w&&maxW)w.style.maxWidth=maxW;};"
                + "</script></body></html>";
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebBookMode(String kind) {
        hlModeBtn.setVisibility(View.VISIBLE);
        extraBtn.setText("الفصول");

        epubWeb = new WebView(this);
        epubWeb.setOverScrollMode(View.OVER_SCROLL_NEVER);
        epubWeb.setVerticalScrollBarEnabled(false);
        epubWeb.setHorizontalScrollBarEnabled(false);
        epubWeb.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#141517")
                : (readMode == MODE_SEPIA ? Color.parseColor("#efe5cd")
                : (readMode == MODE_SAGE ? Color.parseColor("#e3ece4") : Color.parseColor("#ffffff"))));
        WebSettings ws = epubWeb.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setTextZoom(100);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        epubWeb.addJavascriptInterface(new WebReaderBridge(), "WaraqReader");
        epubWeb.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                if (u.startsWith("file://") || u.startsWith("#")) return false;
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                webChapterReady = true;
                injectEpubTheme();
                syncCompletedTranslatedPagesOnLoad(url);
                ui.postDelayed(() -> {
                    if (!isFinishing() && !isDestroyed() && isWebDisplaying()) {
                        injectEpubTheme();
                    }
                }, 260);
            }
        });
        root.addView(epubWeb, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        renderPool.execute(() -> {
            try {
                workDir = new File(getCacheDir(), "book_" + bookKey);
                pruneOldBookCaches(workDir);
                chapters.clear();
                continuousFlow = false;
                continuousFlowFile = null;

                // Fast disk chapter-index cache hit check: reopens EPUB/AZW3/FB2/TXT in milliseconds!
                String srcSig = getBookSourceSignature();
                File sigFile = new File(workDir, "cache_sig.txt");
                File idxFile = new File(workDir, "chapters.idx");
                File flowFile = new File(workDir, "flow_book.html");
                boolean cacheLoaded = false;
                if (sigFile.exists() && idxFile.exists() && srcSig.equals(readText(sigFile).trim())) {
                    try {
                        JSONArray arr = new JSONArray(readText(idxFile));
                        for (int i = 0; i < arr.length(); i++) {
                            JSONObject o = arr.optJSONObject(i);
                            if (o == null) continue;
                            String fp = o.optString("f");
                            if (!fp.isEmpty() && new File(workDir, fp).exists()) {
                                chapters.add(new ChapterEntry(o.optString("t", "فصل " + (i + 1)), fp));
                            }
                        }
                        if (!chapters.isEmpty()) cacheLoaded = true;
                    } catch (Exception ignored) { chapters.clear(); }
                }

                if (!cacheLoaded) {
                    deleteDir(workDir);
                    workDir.mkdirs();

                    if ("epub".equals(kind)) {
                        extractZip(Uri.parse(bookUriStr), workDir);
                        parseOpfSpine(workDir);
                    } else if ("fb2".equals(kind)) {
                        buildFb2Chapters(workDir);
                    } else if ("html".equals(kind)) {
                        buildHtmlChapters(workDir);
                    } else if ("mobi".equals(kind) || "azw3".equals(kind)) {
                        buildMobiChapters(workDir);
                    } else {
                        buildTextChapters(workDir);
                    }

                    if (chapters.size() >= 1) {
                        buildContinuousFlowHtml(workDir, flowFile);
                    }

                    if (!chapters.isEmpty()) {
                        try {
                            JSONArray arr = new JSONArray();
                            for (ChapterEntry ch : chapters) {
                                JSONObject o = new JSONObject();
                                o.put("t", ch.title);
                                o.put("f", ch.filePath);
                                arr.put(o);
                            }
                            try (FileOutputStream fos = new FileOutputStream(idxFile)) {
                                fos.write(arr.toString().getBytes(StandardCharsets.UTF_8));
                            }
                            try (FileOutputStream fos = new FileOutputStream(sigFile)) {
                                fos.write(srcSig.getBytes(StandardCharsets.UTF_8));
                            }
                        } catch (Exception ignored) { }
                    }
                } else if (chapters.size() >= 1 && !flowFile.exists()) {
                    buildContinuousFlowHtml(workDir, flowFile);
                }

                if (chapters.size() >= 1 && flowFile.exists() && flowFile.length() > 80) {
                    continuousFlow = true;
                    continuousFlowFile = flowFile;
                }

                if (chapters.isEmpty()) throw new Exception("لم يتم العثور على محتوى مقروء داخل الكتاب");
                int saved = Math.max(0, Math.min(chapters.size() - 1, prefs.getInt("chap_" + bookKey, 0)));
                float savedPct = prefs.getFloat("scrollPct_" + bookKey, 0f);
                pendingRestoreScrollPct = savedPct;

                ui.post(() -> {
                    loadingTv.setVisibility(View.GONE);
                    pageSeek.setMax(Math.max(1, chapters.size() - 1));
                    loadWebChapter(saved);
                    if (saved > 0 || savedPct > 0.03f) {
                        Toast.makeText(this, "تم الاستكمال من الفصل " + (saved + 1), Toast.LENGTH_SHORT).show();
                    }
                });
            } catch (Exception e) {
                ui.post(() -> showUnsupportedOfferExternal("تعذر تحليل ملف " + kind.toUpperCase(Locale.ROOT) + ":\n" + e.getMessage()));
            }
        });
    }

    private String getBookSourceSignature() {
        try {
            Uri uri = Uri.parse(bookUriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                File f = new File(uri.getPath());
                return f.length() + ":" + f.lastModified();
            }
        } catch (Exception ignored) { }
        return bookUriStr == null ? "" : bookUriStr;
    }

    private void pruneOldBookCaches(File currentKeep) {
        try {
            File dir = getCacheDir();
            if (dir == null) return;
            File[] children = dir.listFiles((d, name) -> name.startsWith("book_") || name.startsWith("cbz_"));
            if (children == null || children.length <= 6) return;
            Arrays.sort(children, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
            int toRemove = children.length - 6;
            for (File f : children) {
                if (toRemove <= 0) break;
                if (currentKeep != null && f.equals(currentKeep)) continue;
                deleteDir(f);
                toRemove--;
            }
        } catch (Exception ignored) { }
    }

    private class WebReaderBridge {
        @JavascriptInterface
        public void toggle() {
            ui.post(() -> toggleBars());
        }

        @JavascriptInterface
        public void onScrollPct(float pct) {
            currentScrollPct = Math.max(0f, Math.min(1f, pct));
        }

        @JavascriptInterface
        public void onChapVisible(int chapIdx, float totalPct) {
            currentScrollPct = Math.max(0f, Math.min(1f, totalPct));
            if (chapIdx >= 0 && chapIdx < chapters.size() && chapIdx != currentChapter) {
                currentChapter = chapIdx;
                ui.post(() -> {
                    if (webTotalPages <= 1) {
                        if (!userSeeking) {
                            pageSeek.setProgress(currentChapter);
                        }
                        updatePageLabel(currentChapter, chapters.size());
                    }
                    updateBookmarkBtnState();
                });
            }
        }

        @JavascriptInterface
        public void onWebMetrics(int curPage, int totalPages, int chapIdx, float totalPct) {
            currentScrollPct = Math.max(0f, Math.min(1f, totalPct));
            webTotalPages = Math.max(1, totalPages);
            webCurrentPage = Math.max(0, Math.min(webTotalPages - 1, curPage));
            if (chapIdx >= 0 && chapIdx < chapters.size()) {
                currentChapter = chapIdx;
            }
            ui.post(() -> {
                if (!isWebDisplaying()) return;
                if (!userSeeking) {
                    pageSeek.setMax(Math.max(1, webTotalPages - 1));
                    pageSeek.setProgress(webCurrentPage);
                    updatePageLabel(webCurrentPage, webTotalPages);
                }
                updateBookmarkBtnState();
            });
        }

        @JavascriptInterface
        public void onTrPageVisible(int pageIdx) {
            if (pageIdx >= 0) {
                priorityTrPage = pageIdx;
            }
        }

        @JavascriptInterface
        public void copyText(String txt) {
            ui.post(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null && txt != null) {
                    cm.setPrimaryClip(ClipData.newPlainText("Midad Quote", txt));
                    Toast.makeText(ReaderActivity.this, "تم نسخ النص المحدد", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void translateSentence(String txt) {
            ui.post(() -> {
                String clean = txt == null ? "" : txt.trim();
                if (!clean.isEmpty()) {
                    translateSentenceAsync(clean, targetTranslateLang);
                }
            });
        }

        @JavascriptInterface
        public void addHighlight(String id, int chap, String text, String prefix, String suffix, String color) {
            ui.post(() -> saveWebHighlight(id, chap, text, prefix, suffix, color, ""));
        }

        @JavascriptInterface
        public void addHighlightWithNote(String id, int chap, String text, String prefix, String suffix, String color) {
            ui.post(() -> {
                final EditText et = new EditText(ReaderActivity.this);
                et.setHint("اكتب ملاحظتك على هذه الجملة...");
                et.setPadding(dp(16), dp(12), dp(16), dp(12));
                new AlertDialog.Builder(ReaderActivity.this)
                        .setTitle("إضافة ملاحظة على التظليل")
                        .setView(et)
                        .setPositiveButton("حفظ", (d, w) -> saveWebHighlight(id, chap, text, prefix, suffix, color, et.getText().toString().trim()))
                        .setNegativeButton("بدون ملاحظة", (d, w) -> saveWebHighlight(id, chap, text, prefix, suffix, color, ""))
                        .show();
            });
        }

        @JavascriptInterface
        public void removeHighlight(String id) {
            ui.post(() -> {
                removeHighlightById(id);
                Toast.makeText(ReaderActivity.this, "تم إزالة التظليل", Toast.LENGTH_SHORT).show();
            });
        }

        @JavascriptInterface
        public void saveWebPenStrokes(String jsonStr) {
            webPenPayloadJson = (jsonStr != null && !jsonStr.isEmpty()) ? jsonStr : "[]";
            if (prefs != null) {
                prefs.edit().putString("web_pen_" + bookKey, webPenPayloadJson).apply();
            }
        }

        @JavascriptInterface
        public void onWebPenUndoState(int undoCnt, int redoCnt) {
            ui.post(() -> {
                webPenUndoCount = Math.max(0, undoCnt);
                webPenRedoCount = Math.max(0, redoCnt);
                updateUndoRedoVisuals();
            });
        }

        @JavascriptInterface
        public void goWebtoonEpisode(int epIdx) {
            ui.post(() -> {
                if (!isWebtoonMode) return;
                pendingRestoreScrollPct = 0f;
                loadWebtoonEpisode(epIdx, 0f);
            });
        }

        @JavascriptInterface
        public void openChapters() {
            ui.post(() -> showChapterDialog());
        }

        @JavascriptInterface
        public void downloadCurrentWebtoonEpisode() {
            ui.post(() -> {
                if (!isWebtoonMode || currentChapter < 0 || currentChapter >= chapters.size()) return;
                ChapterEntry ep = chapters.get(currentChapter);
                if (ep == null || TextUtils.isEmpty(ep.filePath)) return;
                try {
                    String epNoStr = String.valueOf(extractIntParam(ep.filePath, "episode_no"));
                    JSONObject job = new JSONObject();
                    job.put("id", "wt_" + Math.abs(ep.filePath.hashCode()) + "_cbz");
                    job.put("title", (bookTitle != null && !bookTitle.isEmpty() ? bookTitle : "WEBTOON") + " - " + ep.title);
                    job.put("url", ep.filePath);
                    job.put("imagesApiUrl", ep.filePath);
                    job.put("kind", "cbz_images");
                    job.put("format", "cbz");
                    job.put("source", "WEBTOON");
                    job.put("status", "queued");
                    job.put("referer", "https://www.webtoons.com/");
                    DownloadService.enqueue(ReaderActivity.this, job);
                    Toast.makeText(ReaderActivity.this, "بدأ تحميل " + ep.title + " أوفلاين (CBZ)..." + ("-1".equals(epNoStr) ? "" : ""), Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(ReaderActivity.this, "تعذر بدء تحميل الحلقة", Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    private void saveWebHighlight(String id, int chap, String text, String prefix, String suffix, String color, String note) {
        try {
            JSONObject o = new JSONObject();
            o.put("id", id);
            o.put("type", "web");
            o.put("chap", chap);
            o.put("text", text);
            o.put("prefix", prefix);
            o.put("suffix", suffix);
            o.put("color", color);
            if (!TextUtils.isEmpty(note)) o.put("note", note);
            highlightsArr.put(o);
            saveAnnotations();
            Toast.makeText(ReaderActivity.this, TextUtils.isEmpty(note)
                    ? ("تم تظليل الجملة (" + colorArabicName(color) + ")")
                    : "تم حفظ التظليل مع الملاحظة", Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) { }
    }

    private void loadWebChapter(int idx) {
        if (idx < 0 || idx >= chapters.size() || epubWeb == null) return;
        if (isWebtoonMode) {
            loadWebtoonEpisode(idx, pendingRestoreScrollPct);
            return;
        }
        currentChapter = idx;
        if (continuousFlow && continuousFlowFile != null && continuousFlowFile.exists()) {
            String targetUrl = "file://" + continuousFlowFile.getAbsolutePath();
            String curUrl = epubWeb.getUrl();
            if (webChapterReady && curUrl != null && curUrl.startsWith(targetUrl)) {
                float pct = pendingRestoreScrollPct;
                pendingRestoreScrollPct = -1f;
                String needle = pendingSearchNeedle;
                pendingSearchNeedle = "";
                epubWeb.evaluateJavascript(
                        "window._mdGoChap&&window._mdGoChap(" + idx + "," + pct + ");"
                                + (!TextUtils.isEmpty(needle) ? ("window._mdHighlightNeedle&&window._mdHighlightNeedle(" + JSONObject.quote(needle) + "," + idx + ");") : ""),
                        null);
                if (webTotalPages <= 1 && !showingTranslatedBook) {
                    updatePageLabel(idx, chapters.size());
                    pageSeek.setProgress(idx);
                }
                updateBookmarkBtnState();
                saveProgress();
                return;
            }
            webChapterReady = false;
            epubWeb.loadUrl(targetUrl);
            if (webTotalPages <= 1 && !showingTranslatedBook) {
                updatePageLabel(idx, chapters.size());
                pageSeek.setProgress(idx);
            }
            updateBookmarkBtnState();
            saveProgress();
            return;
        }
        webChapterReady = false;
        ChapterEntry ch = chapters.get(idx);
        File f = new File(workDir, ch.filePath);
        epubWeb.loadUrl("file://" + f.getAbsolutePath());
        if (webTotalPages <= 1 && !showingTranslatedBook) {
            updatePageLabel(idx, chapters.size());
            pageSeek.setProgress(idx);
        }
        updateBookmarkBtnState();
        saveProgress();
    }

    private void injectEpubTheme() {
        if (epubWeb == null || !webChapterReady) return;
        if (isWebtoonMode && !showingTranslatedBook) {
            float restorePct = pendingRestoreScrollPct;
            pendingRestoreScrollPct = -1f;
            String bg = readMode == MODE_DARK ? "#0b0d12"
                    : (readMode == MODE_SEPIA ? "#efe5cd"
                    : (readMode == MODE_SAGE ? "#e3ece4" : "#ffffff"));
            String fg = readMode == MODE_DARK ? "#e5e7eb" : "#1f2937";
            String maxW = marginIdx == 0 ? "100%" : (marginIdx == 1 ? "860px" : "680px");
            String wtJs = "(function(){"
                    + "if(window._wtApplyTheme)window._wtApplyTheme(" + JSONObject.quote(bg) + "," + JSONObject.quote(fg) + "," + JSONObject.quote(maxW) + ");"
                    + "if(" + restorePct + ">0.01){setTimeout(function(){var el=document.scrollingElement||document.documentElement;var mx=Math.max(0,(el.scrollHeight||0)-(window.innerHeight||0));if(mx>0)window.scrollTo(0,Math.round(" + restorePct + "*mx));},260);}"
                    + "})();";
            epubWeb.evaluateJavascript(wtJs, null);
            return;
        }
        if (isWebStream && !showingTranslatedBook) {
            float restorePct = pendingRestoreScrollPct;
            pendingRestoreScrollPct = -1f;
            float zoomFactor = Math.max(0.85f, Math.min(2.2f, fontSizePx / 19.0f));
            String zoomStr = String.format(java.util.Locale.US, "%.2f", zoomFactor);
            String wJs = "(function(){"
                    + "var st=document.getElementById('wq-web-style');"
                    + "if(!st){st=document.createElement('style');st.id='wq-web-style';document.head&&document.head.appendChild(st);}"
                    + "if(st){st.textContent='body{padding-top:46px !important;padding-bottom:64px !important;zoom:" + zoomStr + ";overflow-x:hidden !important;} ::-webkit-scrollbar{display:none !important;}';}"
                    + "if(" + restorePct + ">0.01){setTimeout(function(){var el=document.scrollingElement||document.documentElement;var mx=Math.max(0,(el.scrollHeight||0)-(window.innerHeight||0));if(mx>0)window.scrollTo(0,Math.round(" + restorePct + "*mx));},250);}"
                    + "})();";
            epubWeb.evaluateJavascript(wJs, null);
            return;
        }
        if (isScribdStream && !showingTranslatedBook) {
            String bg = readMode == MODE_DARK ? "#141517"
                    : (readMode == MODE_SEPIA ? "#f4ebd3"
                    : (readMode == MODE_SAGE ? "#e3ece4" : "#f8fafc"));
            float restorePct = pendingRestoreScrollPct;
            pendingRestoreScrollPct = -1f;
            float zoomFactor = Math.max(0.85f, Math.min(2.2f, fontSizePx / 19.0f));
            String zoomStr = String.format(java.util.Locale.US, "%.2f", zoomFactor);
            String filterCss = readMode == MODE_DARK
                    ? "filter:invert(0.86) sepia(0.08) hue-rotate(180deg) contrast(0.92);"
                    : (readMode == MODE_SEPIA ? "filter:sepia(0.28);"
                    : (readMode == MODE_SAGE ? "filter:sepia(0.14) hue-rotate(72deg) saturate(0.85);" : ""));
            String sJs = "(function(){"
                    + "var st=document.getElementById('wq-scribd-style');"
                    + "if(!st){st=document.createElement('style');st.id='wq-scribd-style';document.head.appendChild(st);}"
                    + "st.textContent='html,body{background:" + bg + " !important;margin:0 !important;padding:0 !important;overflow-x:hidden !important;visibility:visible !important;opacity:1 !important;scrollbar-width:none !important;-ms-overflow-style:none !important;} "
                    + "::-webkit-scrollbar{display:none !important;width:0 !important;height:0 !important;} "
                    + ".document_scroller,#doc_container,.outer_page_container,.outer_page,.newpage{visibility:visible !important;opacity:1 !important;} "
                    + ".scribd_embed_header,.mobile_header,.promo_banner,.toolbar_top,.toolbar_bottom,"
                    + ".autogen_class_views_pdfs_topbar,.autogen_class_views_pdfs_footer,"
                    + ".autogen_class_views_shared_embeds_header,.autogen_class_views_shared_embeds_footer,"
                    + ".embed_footer,.view_on_scribd,.social_buttons,.scribd_logo,"
                    + "[class*=\"topbar\"],[class*=\"bottombar\"],[class*=\"view_on\"],[class*=\"ViewOn\"]{"
                    + "display:none !important;visibility:hidden !important;height:0 !important;max-height:0 !important;opacity:0 !important;pointer-events:none !important;overflow:hidden !important;} "
                    + ".document_scroller{top:0 !important;bottom:0 !important;padding-top:54px !important;padding-bottom:66px !important;background:" + bg + " !important;} "
                    + ".outer_page_container{zoom:" + zoomStr + ";} "
                    + ".outer_page,.newpage,.page{" + filterCss + "margin:10px auto !important;} "
                    + "mark.md-find{background:#fb923c !important;color:#0f172a !important;padding:2px 4px;border-radius:4px;outline:2px solid #f97316;}';"
                    + "window._wqScrubScribd=function(){"
                    + "  try{"
                    + "    var bTxt=(document.body&&document.body.innerText)||'';"
                    + "    var m=bTxt.match(/(\\d+)\\s+of\\s+(\\d+)/i);"
                    + "    if(m&&parseInt(m[2],10)>1){window._wqScribdTotPages=parseInt(m[2],10);window._wqScribdCurPage=Math.max(1,parseInt(m[1],10));}"
                    + "    document.querySelectorAll('a,button,div,span,header,footer').forEach(function(el){"
                    + "      if(el===document.body||el===document.documentElement) return;"
                    + "      if(el.closest('.outer_page_container,.outer_page,.newpage')) return;"
                    + "      if(el.querySelector('.outer_page_container,.outer_page,.newpage,.document_scroller,#doc_container,canvas,img')) return;"
                    + "      var t=(el.innerText||el.getAttribute('aria-label')||'').trim();"
                    + "      var hr=(el.getAttribute('href')||'').toLowerCase();"
                    + "      var small=(el.children.length<=3&&el.offsetHeight<=110&&t.length<=70);"
                    + "      if(small&&(/view\\s+on\\s+scribd|عرض\\s+في\\s+scribd|^\\[?scribd\\]?$/i.test(t)||hr.indexOf('scribd.com/doc')>=0||hr.indexOf('scribd.com/document')>=0)){"
                    + "        el.style.setProperty('display','none','important');"
                    + "        var pe=el.parentElement;"
                    + "        if(pe&&pe!==document.body&&pe!==document.documentElement&&!pe.querySelector('.outer_page_container,.outer_page,.newpage,.document_scroller,#doc_container')){"
                    + "          var cs=getComputedStyle(pe);"
                    + "          if(cs.position==='fixed'||cs.position==='sticky'||(pe.offsetHeight>0&&pe.offsetHeight<95)){"
                    + "            pe.style.setProperty('display','none','important');"
                    + "          }"
                    + "        }"
                    + "      }"
                    + "    });"
                    + "  }catch(_){}"
                    + "};"
                    + "window._mdGetVisibleText=function(){"
                    + "  var pgs=document.querySelectorAll('.outer_page,.newpage');"
                    + "  if(pgs&&pgs.length){"
                    + "    var mid=window.innerHeight*0.42;"
                    + "    for(var i=0;i<pgs.length;i++){var r=pgs[i].getBoundingClientRect();if(r.bottom>=80&&r.top<=mid+260){var tx=(pgs[i].innerText||'').trim();if(tx.length>15)return tx.slice(0,2800);}}"
                    + "  }"
                    + "  var all=(document.body&&document.body.innerText||'').replace(/\\d+\\s+of\\s+\\d+/gi,'').trim();"
                    + "  var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;"
                    + "  var mx=Math.max(1,(el.scrollHeight||1)-(el.clientHeight||window.innerHeight||1));"
                    + "  var r=Math.max(0,Math.min(1,(el.scrollTop||window.scrollY||0)/mx));"
                    + "  var stPos=Math.max(0,Math.floor(all.length*r)-120);"
                    + "  return all.slice(stPos,stPos+2400);"
                    + "};"
                    + "window._mdExtractScribdPages=function(){"
                    + "  var pgs=document.querySelectorAll('.outer_page,.newpage');"
                    + "  var out=[];"
                    + "  if(pgs&&pgs.length){"
                    + "    for(var i=0;i<pgs.length;i++){"
                    + "      var tx=(pgs[i].innerText||'').replace(/\\s+\\n/g,'\\n').trim();"
                    + "      if(tx.length>12) out.push(tx);"
                    + "    }"
                    + "  }"
                    + "  if(!out.length){"
                    + "    var all=(document.body&&document.body.innerText||'').replace(/\\d+\\s+of\\s+\\d+/gi,'').trim();"
                    + "    for(var j=0;j<all.length;j+=1700){var part=all.slice(j,j+1700).trim();if(part)out.push(part);}"
                    + "  }"
                    + "  return JSON.stringify(out);"
                    + "};"
                    + "window._mdHighlightNeedle=function(needle){"
                    + "  if(!needle)return;"
                    + "  var low=needle.toLowerCase();var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false);var nd;"
                    + "  while((nd=w.nextNode())){if(nd.parentElement&&nd.parentElement.closest('script,style'))continue;"
                    + "    var v=nd.nodeValue||'';var i=v.toLowerCase().indexOf(low);if(i>=0){"
                    + "      try{var r=document.createRange();r.setStart(nd,i);r.setEnd(nd,i+needle.length);var mk=document.createElement('mark');mk.className='md-find';r.surroundContents(mk);mk.scrollIntoView({behavior:'smooth',block:'center'});}catch(_){if(nd.parentElement)nd.parentElement.scrollIntoView({behavior:'smooth',block:'center'});}"
                    + "      break;"
                    + "    }}"
                    + "};"
                    + "window._mdReportMetrics=function(){"
                    + "  try{"
                    + "    var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;"
                    + "    var mx=Math.max(1,(el.scrollHeight||0)-(el.clientHeight||window.innerHeight||1));"
                    + "    var pct=Math.max(0,Math.min(1,(el.scrollTop||window.scrollY||0)/mx));"
                    + "    var pgs=document.querySelectorAll('.outer_page,.newpage');"
                    + "    var totP=Math.max(window._wqScribdTotPages||0,pgs?pgs.length:0);"
                    + "    if(totP<1) totP=Math.max(1,Math.ceil((el.scrollHeight||720)/Math.max(360,Math.round(window.innerHeight*0.85))));"
                    + "    var curP=Math.max(0,Math.min(totP-1,Math.round(pct*(totP-1))));"
                    + "    if(pgs&&pgs.length>1){"
                    + "      var mid=window.innerHeight*0.35;"
                    + "      for(var k=0;k<pgs.length;k++){var pr=pgs[k].getBoundingClientRect();if(pr.top<=mid)curP=Math.min(totP-1,k);else break;}"
                    + "    }"
                    + "    if(window.WaraqReader&&WaraqReader.onWebMetrics) WaraqReader.onWebMetrics(curP,totP,0,pct);"
                    + "    else if(window.WaraqReader) WaraqReader.onScrollPct(pct);"
                    + "  }catch(_){}"
                    + "};"
                    + "window._mdGoPage=function(pIdx,quiet){"
                    + "  var pgs=document.querySelectorAll('.outer_page,.newpage');"
                    + "  if(pgs&&pgs.length>1&&pIdx>=0&&pIdx<pgs.length){"
                    + "    pgs[pIdx].scrollIntoView({behavior:'auto',block:'start'});"
                    + "  }else{"
                    + "    var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;"
                    + "    var totP=Math.max(2,window._wqScribdTotPages||pgs.length||2);"
                    + "    var mx=Math.max(0,(el.scrollHeight||0)-(el.clientHeight||window.innerHeight||0));"
                    + "    var targetY=Math.round((Math.max(0,Math.min(totP-1,pIdx))/(totP-1))*mx);"
                    + "    if(el===document.scrollingElement||el===document.documentElement)window.scrollTo(0,targetY);else el.scrollTop=targetY;"
                    + "  }"
                    + "  if(!quiet) setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},60);"
                    + "};"
                    + "window._mdVolCancel=function(){if(window._mdVolRaf){cancelAnimationFrame(window._mdVolRaf);window._mdVolRaf=0;}window._mdVolTargetY=null;};"
                    + "window._mdVolStep=function(dir){"
                    + "  var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;"
                    + "  var vh=(el===document.scrollingElement||el===document.documentElement)?(window.innerHeight||720):(el.clientHeight||window.innerHeight||720);"
                    + "  var maxS=Math.max(0,(el.scrollHeight||0)-vh);if(maxS<=2)return;"
                    + "  var step=Math.max(180,vh-110);"
                    + "  var curY=(window._mdVolRaf&&window._mdVolTargetY!=null)?window._mdVolTargetY:(el===document.scrollingElement||el===document.documentElement?window.scrollY:el.scrollTop);"
                    + "  var goal=Math.max(0,Math.min(maxS,Math.round(curY+(dir>=0?step:-step))));"
                    + "  window._mdVolTargetY=goal;"
                    + "  var startY=(el===document.scrollingElement||el===document.documentElement?window.scrollY:el.scrollTop),diff=goal-startY;"
                    + "  if(Math.abs(diff)<2){window._mdVolTargetY=null;window._mdReportMetrics&&window._mdReportMetrics();return;}"
                    + "  if(window._mdVolRaf)cancelAnimationFrame(window._mdVolRaf);"
                    + "  var t0=performance.now(),dur=200;"
                    + "  var tick=function(now){var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3),ny=Math.round(startY+diff*e);"
                    + "    if(el===document.scrollingElement||el===document.documentElement)window.scrollTo(0,ny);else el.scrollTop=ny;"
                    + "    if(p<1)window._mdVolRaf=requestAnimationFrame(tick);else{window._mdVolRaf=0;window._mdVolTargetY=null;window._mdReportMetrics&&window._mdReportMetrics();}};"
                    + "  window._mdVolRaf=requestAnimationFrame(tick);"
                    + "};"
                    + "if(!window._wqScribdInit){window._wqScribdInit=1;"
                    + "  var _scEl=document.querySelector('.document_scroller')||window;"
                    + "  var _timer=0;var _onSc=function(){clearTimeout(_timer);_timer=setTimeout(function(){window._wqScrubScribd();window._mdReportMetrics();},70);};"
                    + "  _scEl.addEventListener('scroll',_onSc,{passive:true});"
                    + "  window.addEventListener('scroll',_onSc,{passive:true});"
                    + "  document.addEventListener('click',function(e){if(!e.target.closest('a,button,input')){if(window.WaraqReader)WaraqReader.toggle();}});"
                    + "  var _moT=0;if(typeof MutationObserver!=='undefined'){new MutationObserver(function(){clearTimeout(_moT);_moT=setTimeout(function(){window._wqScrubScribd();},180);}).observe(document.documentElement,{childList:true,subtree:true});}"
                    + "}"
                    + "window._wqScrubScribd();"
                    + "setTimeout(function(){window._wqScrubScribd();window._mdReportMetrics();},250);"
                    + "setTimeout(function(){window._wqScrubScribd();window._mdReportMetrics();},950);"
                    + (restorePct > 0.01f ? "setTimeout(function(){var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;var mx=Math.max(0,(el.scrollHeight||0)-(el.clientHeight||window.innerHeight||0));if(mx>0){if(el===document.scrollingElement||el===document.documentElement)window.scrollTo(0,Math.round(" + restorePct + "*mx));else el.scrollTop=Math.round(" + restorePct + "*mx);}window._mdReportMetrics();},450);" : "")
                    + "})();";
            epubWeb.evaluateJavascript(sJs, null);
            return;
        }
        String bg = readMode == MODE_DARK ? "#141517"
                : (readMode == MODE_SEPIA ? "#f4ebd3"
                : (readMode == MODE_SAGE ? "#e6efe7" : "#ffffff"));
        String fg = readMode == MODE_DARK ? "#dedad0"
                : (readMode == MODE_SEPIA ? "#3b2e1d"
                : (readMode == MODE_SAGE ? "#1b2d22" : "#18181b"));
        String divClr = readMode == MODE_DARK ? "rgba(222,218,208,0.18)" : "rgba(15,23,42,0.16)";
        float lh = lineHeightIdx == 0 ? 1.58f : (lineHeightIdx == 2 ? 2.25f : 1.90f);
        android.util.DisplayMetrics dm = getResources().getDisplayMetrics();
        boolean isLand = dm.widthPixels > dm.heightPixels;
        int screenDpW = Math.round(dm.widthPixels / Math.max(1f, dm.density));
        int padX = screenDpW < 520
                ? (marginIdx == 0 ? 12 : (marginIdx == 2 ? 28 : 18))
                : (marginIdx == 0 ? 18 : (marginIdx == 2 ? 44 : 28));
        int padTop = isLand ? 48 : 60;
        int padBot = isLand ? 58 : 76;
        int colMaxPx = isLand
                ? (marginIdx == 0 ? 1040 : (marginIdx == 2 ? 760 : 880))
                : (marginIdx == 0 ? 960 : (marginIdx == 2 ? 700 : 820));
        String fontFam = fontStyleIdx == 1
                ? "Georgia, 'Noto Naskh Arabic', 'Amiri', 'Times New Roman', serif"
                : "system-ui, -apple-system, 'Noto Sans Arabic', sans-serif";
        String alignCss = justifyText ? "justify" : "start";

        float restorePct = pendingRestoreScrollPct;
        pendingRestoreScrollPct = -1f;
        String searchNeedle = pendingSearchNeedle;
        pendingSearchNeedle = "";

        JSONArray chapHls = new JSONArray();
        for (int i = 0; i < highlightsArr.length(); i++) {
            JSONObject o = highlightsArr.optJSONObject(i);
            if (o != null && "web".equals(o.optString("type")) && (continuousFlow || o.optInt("chap", -1) == currentChapter)) {
                chapHls.put(o);
            }
        }
        String hlJson = chapHls.toString();

        String cssText = "html{background:" + bg + " !important;width:100% !important;min-height:100% !important;margin:0 !important;padding:0 !important;box-sizing:border-box !important;overflow-x:hidden !important;-webkit-user-select:text !important;user-select:text !important;scrollbar-width:none !important;-ms-overflow-style:none !important;} "
                + "::-webkit-scrollbar{display:none !important;width:0 !important;height:0 !important;} "
                + "body{background:" + bg + " !important;color:" + fg + " !important;font-size:" + fontSizePx + "px !important;line-height:" + lh + " !important;padding:" + padTop + "px " + padX + "px " + padBot + "px !important;max-width:" + colMaxPx + "px !important;width:100% !important;min-height:100% !important;margin:0 auto !important;box-sizing:border-box !important;font-family:" + fontFam + " !important;text-align:" + alignCss + " !important;word-wrap:break-word !important;overflow-x:hidden !important;-webkit-font-smoothing:antialiased;-webkit-user-select:text !important;user-select:text !important;} "
                + "section,article,main,div,p,span,h1,h2,h3,h4,h5,h6,li,blockquote,td,th{color:" + fg + " !important;background:transparent !important;line-height:" + lh + " !important;max-width:100% !important;box-sizing:border-box !important;-webkit-user-select:text !important;user-select:text !important;} "
                + "p,h1,h2,h3,h4,h5,h6,li,blockquote,td,th,div,span{unicode-bidi:plaintext !important;} "
                + "p,.p,div.md-chap-body>div:not(.md-chap-head),li{margin:0 0 0.85em 0 !important;} "
                + "h1,h2,h3,h4{margin:1.25em 0 0.6em 0 !important;font-weight:800 !important;line-height:1.4 !important;} "
                + "blockquote{margin:1em 0 !important;padding:8px 14px !important;border-inline-start:3px solid #10b981 !important;opacity:0.92;} "
                + "hr{border:0 !important;border-top:1px dashed " + divClr + " !important;margin:22px auto !important;width:65% !important;} "
                + ".md-chap{margin:0 0 38px 0 !important;padding:14px 0 30px 0 !important;border-bottom:1.5px dashed " + divClr + " !important;} "
                + ".md-chap:last-child{border-bottom:none !important;} "
                + ".md-chap-head{display:flex !important;align-items:center;justify-content:space-between;gap:8px;margin:4px 0 20px 0 !important;padding:8px 14px !important;border-radius:10px;background:rgba(16,185,129,0.12) !important;font-size:13px !important;font-weight:800 !important;opacity:0.92;} "
                + "@keyframes mdPulse{0%,100%{opacity:0.55;}50%{opacity:0.95;}} "
                + ".md-tr-page{margin:0 0 30px 0 !important;padding:10px 0 22px 0 !important;border-bottom:1.5px dashed " + divClr + " !important;min-height:110px;} "
                + ".md-tr-head{display:flex;justify-content:space-between;align-items:center;margin:4px 0 14px;padding:7px 12px;border-radius:10px;background:rgba(16,185,129,0.12) !important;font-size:12.5px !important;font-weight:700;opacity:0.92;} "
                + ".md-tr-pending{padding:18px 14px;border-radius:10px;border:1px dashed " + divClr + ";opacity:0.75;font-size:13px !important;text-align:center;animation:mdPulse 1.6s ease-in-out infinite;} "
                + "mark.md-hl{color:#0f172a !important;padding:1px 3px;border-radius:4px;} "
                + "mark.md-find{background:#fb923c !important;color:#0f172a !important;padding:2px 4px;border-radius:4px;outline:2px solid #f97316;} "
                + "#md-sel-bar{position:fixed;bottom:76px;left:50%;transform:translateX(-50%);z-index:99999;display:none;gap:5px;align-items:center;padding:8px 10px;border-radius:16px;background:rgba(15,23,42,.96) !important;border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 28px rgba(0,0,0,.45);flex-wrap:wrap;max-width:94vw;user-select:none !important;-webkit-user-select:none !important;} "
                + "#md-sel-bar button{border:0;border-radius:9px;padding:7px 10px;font-weight:700;font-size:12px;cursor:pointer;color:#0f172a;white-space:nowrap;user-select:none !important;-webkit-user-select:none !important;} "
                + "img,svg{max-width:100% !important;height:auto !important;display:block;margin:14px auto !important;}";

        String js = "(function(){"
                + "if(document.head&&!document.querySelector('meta[name=\"viewport\"]')){var mv=document.createElement('meta');mv.name='viewport';mv.content='width=device-width,initial-scale=1.0,maximum-scale=3.0';document.head.appendChild(mv);}"
                + "window._mdBarsVis=" + (barsVisible ? 1 : 0) + ";"
                + "var s=document.getElementById('wq-style');if(!s){s=document.createElement('style');s.id='wq-style';document.head.appendChild(s);}"
                + "s.textContent=" + JSONObject.quote(cssText) + ";"
                + "if(!window._wqInit){window._wqInit=1;"
                + "window._mdSelText='';window._mdSelRange=null;window._mdHadSelOnDown=false;"
                + "document.addEventListener('touchstart',function(){window._mdVolCancel&&window._mdVolCancel();var s=window.getSelection();window._mdHadSelOnDown=!!(s&&s.toString().trim().length>=2);},{passive:true});"
                + "window.addEventListener('wheel',function(){window._mdVolCancel&&window._mdVolCancel();},{passive:true});"
                + "document.addEventListener('mousedown',function(){var s=window.getSelection();window._mdHadSelOnDown=!!(s&&s.toString().trim().length>=2);},{passive:true});"
                + "document.addEventListener('click',function(e){"
                + "  var mk=e.target.closest('mark.md-hl');"
                + "  if(mk){e.stopPropagation();if(confirm('إزالة التظليل عن هذه الجملة؟')){var id=mk.dataset.hlId;var p=mk.parentNode;while(mk.firstChild)p.insertBefore(mk.firstChild,mk);p.removeChild(mk);p.normalize();if(window.WaraqReader)WaraqReader.removeHighlight(id);}return;}"
                + "  if(e.target.closest('a[href],button,input,select,textarea,#md-sel-bar')){window._mdHadSelOnDown=false;return;}"
                + "  if(window._mdHadSelOnDown){window._mdHadSelOnDown=false;return;}"
                + "  var sel=window.getSelection();if(!sel||sel.toString().trim().length<2){if(window.WaraqReader)WaraqReader.toggle();}"
                + "});"
                + "var bar=document.createElement('div');bar.id='md-sel-bar';"
                + "var _bindBtn=function(el,fn){"
                + "  el.ontouchstart=function(ev){ev.preventDefault();ev.stopPropagation();};"
                + "  el.onmousedown=function(ev){ev.preventDefault();ev.stopPropagation();};"
                + "  el.onclick=function(ev){ev.preventDefault();ev.stopPropagation();fn();};"
                + "};"
                + "[['أصفر','#fde047'],['أخضر','#86efac'],['أزرق','#93c5fd'],['وردي','#f9a8d4']].forEach(function(c){"
                + "  var b=document.createElement('button');b.textContent=c[0];b.style.background=c[1];"
                + "  _bindBtn(b,function(){window._mdApplySel(c[1],false);});"
                + "  bar.appendChild(b);"
                + "});"
                + "var nb=document.createElement('button');nb.textContent='+ ملاحظة';nb.style.cssText='background:#10b981;color:#fff;';"
                + "_bindBtn(nb,function(){window._mdApplySel('#fde047',true);});bar.appendChild(nb);"
                + "var cb=document.createElement('button');cb.textContent='نسخ';cb.style.cssText='background:#334155;color:#f8fafc;';"
                + "_bindBtn(cb,function(){var s=window.getSelection();var t=(s&&s.toString().trim().length>=2)?s.toString().trim():(window._mdSelText||'');if(t&&window.WaraqReader)WaraqReader.copyText(t);if(s)s.removeAllRanges();window._mdSelText='';window._mdSelRange=null;bar.style.display='none';});bar.appendChild(cb);"
                + "var tb=document.createElement('button');tb.textContent='ترجمة';tb.style.cssText='background:#38bdf8;color:#0f172a;';"
                + "_bindBtn(tb,function(){var s=window.getSelection();var t=(s&&s.toString().trim().length>=2)?s.toString().trim():(window._mdSelText||'');if(t&&window.WaraqReader&&WaraqReader.translateSentence)WaraqReader.translateSentence(t);if(s)s.removeAllRanges();window._mdSelText='';window._mdSelRange=null;bar.style.display='none';});bar.appendChild(tb);"
                + "document.body.appendChild(bar);"
                + "window._mdGetVisibleText=function(){"
                + "  var vh=window.innerHeight||720;var els=document.querySelectorAll('p,h1,h2,h3,h4,li,blockquote,td,th');"
                + "  var lines=[];var seen=new Set();"
                + "  for(var i=0;i<els.length;i++){var el=els[i];if(el.closest('#md-sel-bar'))continue;var r=el.getBoundingClientRect();"
                + "    if(r.bottom>=0&&r.top<=vh){var txt=(el.innerText||'').trim();if(txt.length>=2&&!seen.has(txt)){seen.add(txt);lines.push(txt);}}}"
                + "  if(lines.length)return lines.join('\\n\\n');"
                + "  var all=(document.body.innerText||'').trim();var totH=Math.max(vh,document.documentElement.scrollHeight);"
                + "  var ratio=Math.max(0,Math.min(1,window.scrollY/totH));var start=Math.max(0,Math.floor(all.length*ratio)-120);"
                + "  return all.slice(start,start+2400);"
                + "};"
                + "var _syncSelBar=function(){"
                + "  var s=window.getSelection();var t=s?s.toString().trim():'';"
                + "  if(t.length>=2){"
                + "    window._mdSelText=t;"
                + "    try{if(s.rangeCount>0)window._mdSelRange=s.getRangeAt(0).cloneRange();}catch(_){}"
                + "    bar.style.display='flex';"
                + "  }else{"
                + "    bar.style.display='none';"
                + "  }"
                + "};"
                + "document.addEventListener('selectionchange',_syncSelBar);"
                + "document.addEventListener('touchend',function(){setTimeout(_syncSelBar,65);},{passive:true});"
                + "window._mdApplySel=function(col,askNote){"
                + "  var sel=window.getSelection();"
                + "  var hasLive=sel&&sel.rangeCount>0&&sel.toString().trim().length>=2;"
                + "  var rng=hasLive?sel.getRangeAt(0):window._mdSelRange;"
                + "  var txt=hasLive?sel.toString().trim():(window._mdSelText||'');"
                + "  if(!rng||txt.length<2)return;"
                + "  var scNode=rng.startContainer;"
                + "  var sec=scNode&&scNode.parentElement?scNode.parentElement.closest('.md-chap'):null;"
                + "  var chNum=sec&&sec.dataset&&sec.dataset.chap!==undefined?parseInt(sec.dataset.chap,10):" + currentChapter + ";"
                + "  var id='whl_'+Date.now()+'_'+Math.floor(Math.random()*999);"
                + "  var full=document.body.innerText||'';var pos=full.indexOf(txt);"
                + "  var pre=pos>0?full.slice(Math.max(0,pos-20),pos):'';var suf=pos>=0?full.slice(pos+txt.length,pos+txt.length+20):'';"
                + "  try{var mk=document.createElement('mark');mk.className='md-hl';mk.dataset.hlId=id;mk.style.setProperty('background',col,'important');rng.surroundContents(mk);}catch(_){window._mdWrapByText(txt,col,id,'md-hl',sec);}"
                + "  if(sel)sel.removeAllRanges();window._mdSelText='';window._mdSelRange=null;bar.style.display='none';"
                + "  if(window.WaraqReader){if(askNote)WaraqReader.addHighlightWithNote(id,chNum,txt,pre,suf,col);else WaraqReader.addHighlight(id,chNum,txt,pre,suf,col);}"
                + "};"
                + "window._mdWrapByText=function(needle,col,id,cls,scopeEl){"
                + "  if(!needle)return null;var low=needle.toLowerCase();var w=document.createTreeWalker(scopeEl||document.body,NodeFilter.SHOW_TEXT,null,false);var nd;"
                + "  while((nd=w.nextNode())){if(nd.parentElement&&nd.parentElement.closest('#md-sel-bar,mark.md-hl,script,style'))continue;"
                + "    var v=nd.nodeValue||'';var i=v.toLowerCase().indexOf(low);if(i>=0){var r=document.createRange();r.setStart(nd,i);r.setEnd(nd,i+needle.length);var mk=document.createElement('mark');mk.className=cls||'md-hl';if(id)mk.dataset.hlId=id;if(col)mk.style.setProperty('background',col,'important');r.surroundContents(mk);return mk;}}"
                + "  return null;"
                + "};"
                + "window._mdInjectTrPage=function(idx,innerHtml){"
                + "  var el=document.getElementById('md-tr-page-'+idx);"
                + "  if(!el)return;"
                + "  var oldTop=el.getBoundingClientRect().top;"
                + "  var oldH=el.offsetHeight||0;"
                + "  el.innerHTML=innerHtml;"
                + "  el.classList.add('md-tr-done');"
                + "  var newH=el.offsetHeight||0;"
                + "  if(oldTop<-40&&newH!==oldH){window.scrollBy(0,newH-oldH);}"
                + "  window._mdReportMetrics&&window._mdReportMetrics();"
                + "};"
                + "window._mdLinePx=function(){var cs=document.body?getComputedStyle(document.body):null;var fs=cs?(parseFloat(cs.fontSize)||19):19;var lh=cs?parseFloat(cs.lineHeight):NaN;return(!isNaN(lh)&&lh>8)?lh:Math.round(fs*1.85);};"
                + "window._mdStepH=function(){var vh=Math.max(240,window.innerHeight||720);var lp=window._mdLinePx();var br=(window._mdBarsVis===0)?28:128;var band=Math.max(200,vh-br);return Math.max(140,Math.round(band-lp*2.0));};"
                + "window._mdPageH=window._mdStepH;"
                + "window._mdVolCancel=function(){if(window._mdVolRaf){cancelAnimationFrame(window._mdVolRaf);window._mdVolRaf=0;}window._mdVolTargetY=null;};"
                + "window._mdVolStep=function(dir){"
                + "  var vh=Math.max(240,window.innerHeight||720);"
                + "  var totH=Math.max(vh,document.documentElement.scrollHeight||vh);"
                + "  var maxS=Math.max(0,totH-vh);if(maxS<=2)return;"
                + "  var step=window._mdStepH();"
                + "  var cur=(window._mdVolRaf&&window._mdVolTargetY!=null)?window._mdVolTargetY:window.scrollY;"
                + "  var goal=Math.max(0,Math.min(maxS,Math.round(cur+(dir>=0?step:-step))));"
                + "  window._mdVolTargetY=goal;"
                + "  var startY=window.scrollY,diff=goal-startY;"
                + "  if(Math.abs(diff)<2){window._mdVolTargetY=null;window._mdReportMetrics&&window._mdReportMetrics();return;}"
                + "  if(window._mdVolRaf)cancelAnimationFrame(window._mdVolRaf);"
                + "  var t0=performance.now(),dur=200;"
                + "  var tick=function(now){var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);window.scrollTo(0,Math.round(startY+diff*e));"
                + "    if(p<1)window._mdVolRaf=requestAnimationFrame(tick);else{window._mdVolRaf=0;window._mdVolTargetY=null;window._mdReportMetrics&&window._mdReportMetrics();}};"
                + "  window._mdVolRaf=requestAnimationFrame(tick);"
                + "};"
                + "window._mdGoPage=function(pIdx,quiet){"
                + "  var trPgs=document.querySelectorAll('.md-tr-page');"
                + "  if(trPgs&&trPgs.length>0&&pIdx>=0&&pIdx<trPgs.length){"
                + "    trPgs[pIdx].scrollIntoView({behavior:'auto',block:'start'});"
                + "    window.scrollBy(0,-58);"
                + "    if(window.WaraqReader&&WaraqReader.onTrPageVisible) WaraqReader.onTrPageVisible(pIdx);"
                + "    if(!quiet) setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},45);"
                + "    return;"
                + "  }"
                + "  var vh=Math.max(240,window.innerHeight||720);"
                + "  var totH=Math.max(vh,document.documentElement.scrollHeight||vh);"
                + "  var maxS=Math.max(0,totH-vh);"
                + "  var stepH=window._mdStepH();"
                + "  var totP=maxS<=16?1:Math.max(2,Math.ceil(maxS/stepH)+1);"
                + "  var safeIdx=Math.max(0,Math.min(totP-1,pIdx));"
                + "  var ty=totP<=1?0:Math.min(maxS,Math.round((safeIdx/(totP-1))*maxS));"
                + "  window.scrollTo({top:ty,behavior:'auto'});"
                + "  if(!quiet) setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},45);"
                + "};"
                + "window._mdReportMetrics=function(){"
                + "  var trPgs=document.querySelectorAll('.md-tr-page');"
                + "  if(trPgs&&trPgs.length>0){"
                + "    var midT=window.innerHeight*0.42;var curT=0;"
                + "    for(var i=0;i<trPgs.length;i++){var rr=trPgs[i].getBoundingClientRect();if(rr.top<=midT)curT=i;else break;}"
                + "    var maxT=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);"
                + "    var pctT=Math.max(0,Math.min(1,window.scrollY/maxT));"
                + "    if(window.WaraqReader&&WaraqReader.onTrPageVisible) WaraqReader.onTrPageVisible(curT);"
                + "    if(window.WaraqReader&&WaraqReader.onWebMetrics) WaraqReader.onWebMetrics(curT,trPgs.length,curT,pctT);"
                + "    return;"
                + "  }"
                + "  var vh=Math.max(240,window.innerHeight||720);"
                + "  var totH=Math.max(vh,document.documentElement.scrollHeight||vh);"
                + "  var maxS=Math.max(0,totH-vh);"
                + "  var pct=maxS<=0?1:Math.max(0,Math.min(1,window.scrollY/maxS));"
                + "  var stepH=window._mdStepH();"
                + "  var totP=maxS<=16?1:Math.max(2,Math.ceil(maxS/stepH)+1);"
                + "  var curP=totP<=1?0:Math.max(0,Math.min(totP-1,Math.round(pct*(totP-1))));"
                + "  var secs=document.querySelectorAll('section.md-chap');"
                + "  var active=0;"
                + "  if(secs.length){var midY=window.innerHeight*0.28;for(var k=0;k<secs.length;k++){var r=secs[k].getBoundingClientRect();if(r.top<=midY)active=parseInt(secs[k].dataset.chap||k,10);else break;}}"
                + "  if(window.WaraqReader&&WaraqReader.onWebMetrics){WaraqReader.onWebMetrics(curP,totP,active,pct);}"
                + "  else if(secs.length&&window.WaraqReader&&WaraqReader.onChapVisible){WaraqReader.onChapVisible(active,pct);}"
                + "  else if(window.WaraqReader){WaraqReader.onScrollPct(pct);}"
                + "};"
                + "window._mdRecalcPages=function(){window._mdReportMetrics&&window._mdReportMetrics();};"
                + "window._mdGoChap=function(idx,pct){"
                + "  var trEl=document.getElementById('md-tr-page-'+idx);"
                + "  if(trEl){trEl.scrollIntoView({behavior:'auto',block:'start'});window.scrollBy(0,-58);setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},60);return;}"
                + "  var el=document.getElementById('md-chap-'+idx);"
                + "  if(el){el.scrollIntoView({behavior:'auto',block:'start'});window.scrollBy(0,-58);}"
                + "  else if(pct>0.01){var h=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);window.scrollTo(0,Math.round(h*pct));}"
                + "  setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},60);"
                + "};"
                + "window._mdHighlightNeedle=function(needle,chIdx){"
                + "  document.querySelectorAll('mark.md-find').forEach(function(m){var p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize();});"
                + "  var scope=chIdx>=0?document.getElementById('md-chap-'+chIdx):document.body;"
                + "  var fm=window._mdWrapByText(needle,'#fb923c','','md-find',scope||document.body);"
                + "  if(fm)setTimeout(function(){fm.scrollIntoView({behavior:'smooth',block:'center'});},80);"
                + "};"
                + "var _st=0;window.addEventListener('scroll',function(){clearTimeout(_st);_st=setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},60);},{passive:true});"
                + "window.addEventListener('resize',function(){setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},100);},{passive:true});"
                + "}"
                + "var list=" + hlJson + ";if(Array.isArray(list)&&window._mdWrapByText){list.forEach(function(h){if(!document.querySelector('[data-hl-id=\"'+h.id+'\"]')){var sc=" + (continuousFlow ? "document.getElementById('md-chap-'+h.chap)||document.body" : "document.body") + ";window._mdWrapByText(h.text,h.color,h.id,'md-hl',sc);}});}"
                + (!TextUtils.isEmpty(searchNeedle)
                    ? ("if(window._mdHighlightNeedle){window._mdHighlightNeedle(" + JSONObject.quote(searchNeedle) + "," + (continuousFlow ? currentChapter : -1) + ");}")
                    : "")
                + (continuousFlow
                    ? (restorePct > 0.01f
                        ? ("setTimeout(function(){var h=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);window.scrollTo(0,Math.round(h*" + restorePct + "));window._mdReportMetrics&&window._mdReportMetrics();},80);")
                        : (currentChapter > 0 ? ("setTimeout(function(){window._mdGoChap&&window._mdGoChap(" + currentChapter + ",0);},80);") : ""))
                    : (restorePct > 0.01f ? "setTimeout(function(){var h=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);window.scrollTo(0,Math.round(h*" + restorePct + "));window._mdReportMetrics&&window._mdReportMetrics();},80);" : ""))
                + "setTimeout(function(){window._mdRecalcPages&&window._mdRecalcPages();},60);"
                + "setTimeout(function(){window._mdRecalcPages&&window._mdRecalcPages();},280);"
                + "setTimeout(function(){window._mdRecalcPages&&window._mdRecalcPages();},800);"
                + "setTimeout(function(){window._mdRecalcPages&&window._mdRecalcPages();},1500);"
                + "if(!window._mdPenInit){window._mdPenInit=1;"
                + "  var cv=document.createElement('canvas');cv.id='_mdPenCanvas';"
                + "  cv.style.cssText='position:absolute;top:0;left:0;width:100%;pointer-events:none;z-index:9990;touch-action:none;';"
                + "  document.body.appendChild(cv);"
                + "  var ctx=cv.getContext('2d');"
                + "  window._mdPenAutoColor=" + JSONObject.quote(String.format(Locale.US, "#%06X", 0xFFFFFF & resolvePenColorArgb("auto", true))) + ";"
                + "  window._mdPenDarkBg=" + (readMode == MODE_DARK ? "true" : "false") + ";"
                + "  window._mdPenState={on:false,tool:'pen',color:'auto',w:0.008};"
                + "  try{window._mdPenStrokes=JSON.parse(" + JSONObject.quote(webPenPayloadJson) + "||'[]')||[];}catch(_){window._mdPenStrokes=[];}"
                + "  window._mdPenUndoOps=window._mdPenStrokes.map(function(s){return {type:'add',items:[s]};});"
                + "  window._mdPenRedoOps=[];var curSt=null,eraseBatch=[],lx=0,ly=0,twoPan=false,twoMidY=0;"
                + "  var notifyUndo=function(){if(window.WaraqReader&&WaraqReader.onWebPenUndoState){try{WaraqReader.onWebPenUndoState(window._mdPenUndoOps.length,window._mdPenRedoOps.length);}catch(_){}}};"
                + "  var syncSize=function(){var w=Math.max(300,document.documentElement.clientWidth||window.innerWidth||360);var h=Math.max(window.innerHeight||720,document.documentElement.scrollHeight||720);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;cv.style.height=h+'px';}};"
                + "  var drawOne=function(st){if(!st||!st.pts||st.pts.length<2)return;var w=cv.width,h=cv.height;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';"
                + "    var resolvedClr=(!st.color||st.color==='auto')?(window._mdPenAutoColor||'#10b981'):st.color;"
                + "    ctx.globalAlpha=st.tool==='marker'?(window._mdPenDarkBg?0.42:0.36):1.0;ctx.strokeStyle=resolvedClr;ctx.lineWidth=Math.max(2,(st.w||0.008)*w);"
                + "    ctx.beginPath();var x0=st.pts[0]*w,y0=st.pts[1]*h;ctx.moveTo(x0,y0);"
                + "    if(st.pts.length===2){ctx.lineTo(x0+0.5,y0+0.5);}else{var px=x0,py=y0;for(var i=2;i+1<st.pts.length;i+=2){var cx=st.pts[i]*w,cy=st.pts[i+1]*h;ctx.quadraticCurveTo(px,py,(px+cx)/2,(py+cy)/2);px=cx;py=cy;}ctx.lineTo(px,py);}"
                + "    ctx.stroke();ctx.restore();};"
                + "  window._mdPenRedraw=function(){syncSize();ctx.clearRect(0,0,cv.width,cv.height);(window._mdPenStrokes||[]).forEach(drawOne);if(curSt)drawOne(curSt);};"
                + "  var persistWebPen=function(){if(window.WaraqReader&&WaraqReader.saveWebPenStrokes){try{WaraqReader.saveWebPenStrokes(JSON.stringify(window._mdPenStrokes||[]));}catch(_){}}notifyUndo();};"
                + "  var eraseAt=function(nx,ny){var r=0.03*cv.width,rSq=r*r,hit=false;var w=cv.width,h=cv.height,tx=nx*w,ty=ny*h;"
                + "    for(var i=window._mdPenStrokes.length-1;i>=0;i--){var ps=window._mdPenStrokes[i].pts||[];for(var j=0;j+1<ps.length;j+=2){var dx=ps[j]*w-tx,dy=ps[j+1]*h-ty;if(dx*dx+dy*dy<=rSq){eraseBatch.push(window._mdPenStrokes.splice(i,1)[0]);hit=true;break;}}}"
                + "    return hit;};"
                + "  cv.addEventListener('touchstart',function(ev){if(!window._mdPenState.on)return;if(ev.touches.length>=2){if(curSt&&(!curSt.pts||curSt.pts.length<=6)){curSt=null;window._mdPenRedraw();}twoPan=true;twoMidY=(ev.touches[0].clientY+ev.touches[1].clientY)*0.5;ev.preventDefault();return;}if(ev.touches.length!==1)return;twoPan=false;ev.preventDefault();ev.stopPropagation();syncSize();var t=ev.touches[0],r=cv.getBoundingClientRect();"
                + "    var x=t.clientX-r.left,y=t.clientY-r.top,nx=x/cv.width,ny=y/cv.height;"
                + "    if(window._mdPenState.tool==='eraser'){eraseBatch=[];if(eraseAt(nx,ny)){window._mdPenRedraw();}return;}"
                + "    curSt={id:'wp_'+Date.now(),tool:window._mdPenState.tool,color:window._mdPenState.color,w:window._mdPenState.w,pts:[nx,ny]};lx=x;ly=y;window._mdPenRedraw();},{passive:false});"
                + "  cv.addEventListener('touchmove',function(ev){if(!window._mdPenState.on)return;if(ev.touches.length>=2){ev.preventDefault();var my=(ev.touches[0].clientY+ev.touches[1].clientY)*0.5;if(twoPan){var dy=my-twoMidY;if(Math.abs(dy)>0.5)window.scrollBy(0,-dy);}twoPan=true;twoMidY=my;return;}if(twoPan||ev.touches.length!==1)return;ev.preventDefault();ev.stopPropagation();var t=ev.touches[0],r=cv.getBoundingClientRect();"
                + "    var x=t.clientX-r.left,y=t.clientY-r.top,nx=x/cv.width,ny=y/cv.height;"
                + "    if(window._mdPenState.tool==='eraser'){if(eraseAt(nx,ny))window._mdPenRedraw();return;}"
                + "    if(curSt&&Math.abs(x-lx)+Math.abs(y-ly)>=2){curSt.pts.push(Math.round(nx*10000)/10000,Math.round(ny*10000)/10000);lx=x;ly=y;window._mdPenRedraw();}},{passive:false});"
                + "  var endDraw=function(ev){if(ev&&ev.touches&&ev.touches.length>0)return;twoPan=false;if(window._mdPenState.tool==='eraser'){if(eraseBatch.length){window._mdPenUndoOps.push({type:'erase',items:eraseBatch});eraseBatch=[];window._mdPenRedoOps=[];}persistWebPen();return;}if(curSt){window._mdPenStrokes.push(curSt);window._mdPenUndoOps.push({type:'add',items:[curSt]});window._mdPenRedoOps=[];curSt=null;window._mdPenRedraw();persistWebPen();}};"
                + "  cv.addEventListener('touchend',endDraw,{passive:true});cv.addEventListener('touchcancel',endDraw,{passive:true});"
                + "  window._mdSetPenState=function(on,tool,clr,wNorm){window._mdPenState={on:!!on,tool:tool||'pen',color:clr||'auto',w:wNorm||0.008};cv.style.pointerEvents=on?'auto':'none';cv.style.touchAction=on?'none':'auto';window._mdPenRedraw();notifyUndo();};"
                + "  window._mdPenUndo=function(){if(!window._mdPenUndoOps.length)return false;var op=window._mdPenUndoOps.pop();if(op.type==='add'){op.items.forEach(function(s){var idx=window._mdPenStrokes.findIndex(function(x){return x.id===s.id;});if(idx>=0)window._mdPenStrokes.splice(idx,1);else if(window._mdPenStrokes.length)window._mdPenStrokes.pop();});}else{op.items.forEach(function(s){window._mdPenStrokes.push(s);});}window._mdPenRedoOps.push(op);window._mdPenRedraw();persistWebPen();return true;};"
                + "  window._mdPenRedo=function(){if(!window._mdPenRedoOps.length)return false;var op=window._mdPenRedoOps.pop();if(op.type==='add'){op.items.forEach(function(s){window._mdPenStrokes.push(s);});}else{op.items.forEach(function(s){var idx=window._mdPenStrokes.findIndex(function(x){return x.id===s.id;});if(idx>=0)window._mdPenStrokes.splice(idx,1);});}window._mdPenUndoOps.push(op);window._mdPenRedraw();persistWebPen();return true;};"
                + "  window._mdPenClear=function(){if(!window._mdPenStrokes.length)return;window._mdPenUndoOps.push({type:'clear',items:window._mdPenStrokes.slice()});window._mdPenStrokes=[];window._mdPenRedoOps=[];window._mdPenRedraw();persistWebPen();};"
                + "  setTimeout(function(){window._mdPenRedraw();notifyUndo();},180);window.addEventListener('resize',window._mdPenRedraw);"
                + "}"
                + "window._mdPenAutoColor=" + JSONObject.quote(String.format(Locale.US, "#%06X", 0xFFFFFF & resolvePenColorArgb("auto", true))) + ";"
                + "window._mdPenDarkBg=" + (readMode == MODE_DARK ? "true" : "false") + ";"
                + "window._mdSetPenState&&window._mdSetPenState(" + (penMode ? "true" : "false") + "," + JSONObject.quote(activePenTool) + "," + JSONObject.quote("auto".equalsIgnoreCase(activePenColor) ? "auto" : activePenColor) + "," + getActivePenWidthNorm() + ");"
                + "})();";
        epubWeb.evaluateJavascript(js, null);
    }

    // -------------------------------------------------------------------------
    // Rich Lightweight Settings (Aa), In-Book Search, Jump-to-Page Modals
    // -------------------------------------------------------------------------

    private void showReaderSettingsDialog() {
        ScrollView sv = new ScrollView(this);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(18), dp(14), dp(18), dp(10));

        if (isWebDisplaying()) {
            final TextView fLbl = makeDialogSectionLabel("حجم الخط: " + fontSizePx + "px");
            panel.addView(fLbl);
            panel.addView(makeChoiceRow(
                    new String[]{"A− أصغر", "A+ أكبر"},
                    -1,
                    i -> {
                        fontSizePx = Math.max(14, Math.min(34, fontSizePx + (i == 0 ? -2 : 2)));
                        prefs.edit().putInt("epub_font", fontSizePx).apply();
                        fLbl.setText("حجم الخط: " + fontSizePx + "px");
                        injectEpubTheme();
                    }));

            panel.addView(makeDialogSectionLabel("تباعد الأسطر"));
            panel.addView(makeChoiceRow(
                    new String[]{"مضغوط", "متوازن", "واسع"},
                    lineHeightIdx,
                    i -> {
                        lineHeightIdx = i;
                        prefs.edit().putInt("line_h", i).apply();
                        injectEpubTheme();
                    }));

            panel.addView(makeDialogSectionLabel("الهوامش الجانبية"));
            panel.addView(makeChoiceRow(
                    new String[]{"ضيقة", "متوسطة", "عريضة"},
                    marginIdx,
                    i -> {
                        marginIdx = i;
                        prefs.edit().putInt("margin_idx", i).apply();
                        injectEpubTheme();
                    }));

            panel.addView(makeDialogSectionLabel("نوع الخط"));
            panel.addView(makeChoiceRow(
                    new String[]{"عصري (Sans)", "أدبي (Serif)"},
                    fontStyleIdx,
                    i -> {
                        fontStyleIdx = i;
                        prefs.edit().putInt("font_style", i).apply();
                        injectEpubTheme();
                    }));

            CheckBox justCb = new CheckBox(this);
            justCb.setText("ضبط محاذاة الفقرات تلقائياً (Justify)");
            justCb.setChecked(justifyText);
            justCb.setOnCheckedChangeListener((b, ch) -> {
                justifyText = ch;
                prefs.edit().putBoolean("justify", ch).apply();
                injectEpubTheme();
            });
            panel.addView(justCb);
        } else {
            final TextView zLbl = makeDialogSectionLabel("التكبير: " + Math.round(pdfScale * 100) + "%");
            panel.addView(zLbl);
            panel.addView(makeChoiceRow(
                    new String[]{"100%", "130%", "165%", "200%"},
                    -1,
                    i -> {
                        float[] zVals = {1.0f, 1.3f, 1.65f, 2.0f};
                        if (zoomHost != null) zoomHost.animateZoom(zVals[i]);
                        zLbl.setText("التكبير: " + Math.round(zVals[i] * 100) + "%");
                    }));

            if (bookKind == KIND_PDF) {
                CheckBox cropCb = new CheckBox(this);
                cropCb.setText("قص الهوامش البيضاء الفارغة لـ PDF");
                cropCb.setChecked(cropPdfMargins);
                cropCb.setOnCheckedChangeListener((b, ch) -> {
                    cropPdfMargins = ch;
                    prefs.edit().putBoolean("crop_pdf", ch).apply();
                    pageCache.evictAll();
                    if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                    Toast.makeText(this, ch ? "تم تفعيل قص الهوامش البيضاء" : "تم استعادة العرض الكامل", Toast.LENGTH_SHORT).show();
                });
                panel.addView(cropCb);
            }
        }

        final TextView dimLbl = makeDialogSectionLabel("خافت الإضاءة الليلي: " + dimmerPct + "%");
        panel.addView(dimLbl);
        SeekBar dimSeek = new SeekBar(this);
        dimSeek.setMax(70);
        dimSeek.setProgress(dimmerPct);
        dimSeek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar sb, int prog, boolean fromUser) {
                dimmerPct = prog;
                dimLbl.setText("خافت الإضاءة الليلي: " + dimmerPct + "%");
                applyWindowFlags();
            }
            @Override public void onStartTrackingTouch(SeekBar sb) {}
            @Override public void onStopTrackingTouch(SeekBar sb) {
                prefs.edit().putInt("dimmer_pct", dimmerPct).apply();
            }
        });
        panel.addView(dimSeek);

        CheckBox volCb = new CheckBox(this);
        volCb.setText("تقليب الصفحات بأزرار الصوت (+ / −)");
        volCb.setChecked(volKeysNav);
        volCb.setOnCheckedChangeListener((b, ch) -> {
            volKeysNav = ch;
            prefs.edit().putBoolean("vol_keys", ch).apply();
        });
        panel.addView(volCb);

        CheckBox awakeCb = new CheckBox(this);
        awakeCb.setText("إبقاء الشاشة مضيئة أثناء القراءة");
        awakeCb.setChecked(keepScreenAwake);
        awakeCb.setOnCheckedChangeListener((b, ch) -> {
            keepScreenAwake = ch;
            prefs.edit().putBoolean("keep_awake", ch).apply();
            applyWindowFlags();
        });
        panel.addView(awakeCb);

        CheckBox motionCb = new CheckBox(this);
        motionCb.setText("حركات وتلاشي القراءة السلسة");
        motionCb.setChecked(smoothBarMotion);
        motionCb.setOnCheckedChangeListener((b, ch) -> {
            smoothBarMotion = ch;
            prefs.edit().putBoolean("smooth_motion", ch).apply();
        });
        panel.addView(motionCb);

        CheckBox hapCb = new CheckBox(this);
        hapCb.setText("الاهتزاز اللمسي الخفيف عند التفاعل");
        hapCb.setChecked(hapticsEnabled);
        hapCb.setOnCheckedChangeListener((b, ch) -> {
            hapticsEnabled = ch;
            prefs.edit().putBoolean("haptics_enabled", ch).apply();
            if (ch) hapticTap(b);
        });
        panel.addView(hapCb);

        sv.addView(panel);
        new AlertDialog.Builder(this)
                .setTitle("خصائص القراءة والعرض (Aa)")
                .setView(sv)
                .setPositiveButton("تم", null)
                .show();
    }

    private TextView makeDialogSectionLabel(String txt) {
        TextView tv = new TextView(this);
        tv.setText(txt);
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        tv.setTypeface(null, Typeface.BOLD);
        tv.setPadding(0, dp(10), 0, dp(4));
        return tv;
    }

    private interface IntChoice { void onPick(int idx); }

    private LinearLayout makeChoiceRow(String[] labels, final int activeIdx, IntChoice onPick) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setPadding(0, dp(2), 0, dp(4));
        final TextView[] btns = new TextView[labels.length];
        for (int i = 0; i < labels.length; i++) {
            final int idx = i;
            TextView tv = new TextView(this);
            tv.setText(labels[i]);
            tv.setGravity(Gravity.CENTER);
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
            tv.setTypeface(null, Typeface.BOLD);
            tv.setPadding(dp(8), dp(8), dp(8), dp(8));
            applyChoiceStyle(tv, idx == activeIdx);
            tv.setOnClickListener(v -> {
                if (activeIdx >= 0) {
                    for (int j = 0; j < btns.length; j++) applyChoiceStyle(btns[j], j == idx);
                }
                onPick.onPick(idx);
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            lp.setMarginEnd(dp(5));
            row.addView(tv, lp);
            btns[i] = tv;
        }
        return row;
    }

    private void applyChoiceStyle(TextView tv, boolean on) {
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(on ? Color.parseColor("#10b981") : Color.parseColor("#e2e8f0"));
        gd.setCornerRadius(dp(8));
        tv.setBackground(gd);
        tv.setTextColor(on ? Color.WHITE : Color.parseColor("#0f172a"));
    }

    private void showJumpToPageDialog() {
        int total = isWebDisplaying()
                ? Math.max(1, webTotalPages > 1 ? webTotalPages : chapters.size())
                : pdfPageCount;
        if (total <= 1) {
            Toast.makeText(this, "هذا الكتاب مكوّن من صفحة واحدة فقط", Toast.LENGTH_SHORT).show();
            return;
        }
        int curDisp = isWebDisplaying()
                ? (webTotalPages > 1 ? webCurrentPage : currentChapter)
                : currentPdfPage;
        final EditText et = new EditText(this);
        et.setInputType(InputType.TYPE_CLASS_NUMBER);
        et.setHint("أدخل رقم من 1 إلى " + total);
        et.setText(String.valueOf(Math.max(1, Math.min(total, curDisp + 1))));
        et.setSelection(et.getText().length());
        et.setPadding(dp(18), dp(12), dp(18), dp(12));
        new AlertDialog.Builder(this)
                .setTitle("انتقال إلى صفحة (1 - " + total + ")")
                .setView(et)
                .setPositiveButton("انتقال", (d, w) -> {
                    try {
                        int n = Integer.parseInt(et.getText().toString().trim());
                        int idx = Math.max(0, Math.min(total - 1, n - 1));
                        jumpToLocation(idx, 0f);
                    } catch (Exception ignored) { }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }


    private void showInBookSearchDialog() {
        if (!isWebDisplaying()) {
            showJumpToPageDialog();
            return;
        }
        final EditText et = new EditText(this);
        et.setHint("اكتب كلمة أو جملة للبحث داخل الكتاب...");
        et.setPadding(dp(18), dp(12), dp(18), dp(12));
        new AlertDialog.Builder(this)
                .setTitle("بحث داخل صفحات الكتاب")
                .setView(et)
                .setPositiveButton("بحث", (d, w) -> {
                    final String q = et.getText().toString().trim();
                    if (q.length() < 2) {
                        Toast.makeText(this, "أدخل كلمتين أو حرفين على الأقل", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    if ((isScribdStream || showingTranslatedBook) && epubWeb != null) {
                        epubWeb.evaluateJavascript("window._mdHighlightNeedle&&window._mdHighlightNeedle(" + JSONObject.quote(q) + ");", null);
                    } else {
                        runWebBookSearch(q);
                    }
                })
                .setNegativeButton("إلغاء", null)
                .show();
    }

    private void runWebBookSearch(final String needle) {
        Toast.makeText(this, "جاري البحث داخل الفصول...", Toast.LENGTH_SHORT).show();
        renderPool.execute(() -> {
            final List<String> labels = new ArrayList<>();
            final List<Integer> matchChaps = new ArrayList<>();
            String lowNeedle = needle.toLowerCase(Locale.ROOT);
            for (int i = 0; i < chapters.size() && labels.size() < 40; i++) {
                try {
                    File f = new File(workDir, chapters.get(i).filePath);
                    String raw = readText(f);
                    String plain = raw.replaceAll("(?s)<style.*?</style>|<script.*?</script>|<[^>]+>", " ").replaceAll("\\s+", " ");
                    int hit = plain.toLowerCase(Locale.ROOT).indexOf(lowNeedle);
                    if (hit >= 0) {
                        int s = Math.max(0, hit - 28);
                        int e = Math.min(plain.length(), hit + needle.length() + 44);
                        String snip = (s > 0 ? "..." : "") + plain.substring(s, e).trim() + (e < plain.length() ? "..." : "");
                        labels.add((i + 1) + ". " + chapters.get(i).title + "\n" + snip);
                        matchChaps.add(i);
                    }
                } catch (Exception ignored) { }
            }
            ui.post(() -> {
                if (matchChaps.isEmpty()) {
                    Toast.makeText(this, "لم يتم العثور على \"" + needle + "\" في الكتاب", Toast.LENGTH_SHORT).show();
                    return;
                }
                new AlertDialog.Builder(this)
                        .setTitle("نتائج البحث (" + matchChaps.size() + ")")
                        .setItems(labels.toArray(new String[0]), (d, which) -> {
                            int targetChap = matchChaps.get(which);
                            pendingSearchNeedle = needle;
                            if (targetChap == currentChapter && webChapterReady) {
                                injectEpubTheme();
                            } else {
                                pendingRestoreScrollPct = 0f;
                                loadWebChapter(targetChap);
                            }
                        })
                        .setNegativeButton("إغلاق", null)
                        .show();
            });
        });
    }

    private void extractPdfChaptersAsync() {
        if (pdfSourceFile == null || !pdfSourceFile.exists() || pdfPageCount < 2) return;
        final File srcFile = pdfSourceFile;
        final int maxPages = pdfPageCount;
        renderPool.execute(() -> {
            final List<ChapterEntry> found = new ArrayList<>();
            try {
                long len = srcFile.length();
                int cap = (int) Math.min(len, 1800000L);
                byte[] buf = new byte[cap];
                try (java.io.RandomAccessFile raf = new java.io.RandomAccessFile(srcFile, "r")) {
                    raf.readFully(buf, 0, Math.min(cap, (int) len));
                }
                String raw = new String(buf, StandardCharsets.ISO_8859_1);
                // Map PDF /Pages object numbers -> page index in document order when uncompressed
                List<Integer> pageObjs = new ArrayList<>();
                java.util.regex.Matcher pm = java.util.regex.Pattern.compile("(\\d+)\\s+0\\s+obj\\s*<<[^>]*?/Type\\s*/Page(?!s)\\b").matcher(raw);
                while (pm.find() && pageObjs.size() < maxPages + 20) {
                    try { pageObjs.add(Integer.parseInt(pm.group(1))); } catch (Exception ignored) { }
                }
                java.util.Map<Integer, Integer> objToIdx = new HashMap<>();
                for (int i = 0; i < pageObjs.size(); i++) objToIdx.put(pageObjs.get(i), i);

                java.util.regex.Matcher om = java.util.regex.Pattern.compile(
                        "<<[^>]*?/Title\\s*\\(([^)]{2,90})\\)[^>]*?/(?:Dest|A\\s*<<[^>]*?/D)\\s*\\[\\s*(\\d+)\\s+0\\s+R").matcher(raw);
                while (om.find() && found.size() < 60) {
                    String rawT = om.group(1);
                    int objId = Integer.parseInt(om.group(2));
                    Integer pIdx = objToIdx.get(objId);
                    if (pIdx == null) continue;
                    String cleanT = decodePdfStringLiteral(rawT).trim();
                    if (cleanT.length() >= 2) {
                        found.add(new ChapterEntry(cleanT, String.valueOf(Math.max(0, Math.min(maxPages - 1, pIdx)))));
                    }
                }
            } catch (Throwable ignored) { }
            if (found.size() >= 2 && !isFinishing() && !isDestroyed()) {
                Collections.sort(found, (a, b) -> {
                    try { return Integer.compare(Integer.parseInt(a.filePath), Integer.parseInt(b.filePath)); }
                    catch (Exception e) { return 0; }
                });
                ui.post(() -> {
                    if (bookKind == KIND_PDF && chapters.isEmpty()) {
                        chapters.addAll(found);
                        updateBottomChapterBar();
                    }
                });
            }
        });
    }

    private static String decodePdfStringLiteral(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char nxt = s.charAt(++i);
                if (nxt == 'n') sb.append(' ');
                else if (nxt == 'r' || nxt == 't') sb.append(' ');
                else sb.append(nxt);
            } else if (c >= 32) {
                sb.append(c);
            }
        }
        return sb.toString().replaceAll("\\s+", " ").trim();
    }

    private void showChapterDialog() {
        if (chapters.isEmpty()) {
            Toast.makeText(this, "لا توجد فصول إضافية في هذا الكتاب", Toast.LENGTH_SHORT).show();
            return;
        }
        int active = resolveActiveChapterIndex();
        String[] names = new String[chapters.size()];
        for (int i = 0; i < chapters.size(); i++) {
            names[i] = (i == active ? "» " : "") + (i + 1) + ". " + chapters.get(i).title;
        }
        new AlertDialog.Builder(this)
                .setTitle("فهرس الفصول (" + chapters.size() + ")")
                .setItems(names, (d, which) -> {
                    if (bookKind == KIND_PDF && !showingTranslatedBook) {
                        try {
                            int targetPage = Integer.parseInt(chapters.get(which).filePath);
                            jumpToLocation(targetPage, 0f);
                        } catch (Exception ignored) { }
                        return;
                    }
                    if (showingTranslatedBook && epubWeb != null) {
                        epubWeb.evaluateJavascript("window._mdGoChap&&window._mdGoChap(" + which + ",0);", null);
                        return;
                    }
                    pendingRestoreScrollPct = 0f;
                    loadWebChapter(which);
                })
                .setNegativeButton("إغلاق", null)
                .show();
    }

    // -------------------------------------------------------------------------
    // Format Builders (TXT/MD, HTML, FB2, MOBI/PalmDOC) -> Clean HTML Chapters
    // -------------------------------------------------------------------------

    private void buildTextChapters(File dir) throws Exception {
        byte[] raw = readAllBytes(openUriStream());
        String txt = decodeSmartText(raw);
        if (txt.trim().isEmpty()) throw new Exception("الملف النصي فارغ");
        String[] paras = txt.replace("\r\n", "\n").split("\n{2,}");
        List<String> chunk = new ArrayList<>();
        int charAcc = 0;
        int chapIdx = 1;
        for (String p : paras) {
            String trimmed = p.trim();
            if (trimmed.isEmpty()) continue;
            chunk.add(escapeHtml(trimmed).replace("\n", "<br/>"));
            charAcc += trimmed.length();
            if (charAcc >= 14000) {
                writeHtmlChapter(dir, "chap_" + chapIdx + ".html", "الجزء " + chapIdx, chunk);
                chapIdx++;
                chunk.clear();
                charAcc = 0;
            }
        }
        if (!chunk.isEmpty() || chapIdx == 1) {
            writeHtmlChapter(dir, "chap_" + chapIdx + ".html", "الجزء " + chapIdx, chunk);
        }
    }

    private void buildHtmlChapters(File dir) throws Exception {
        byte[] raw = readAllBytes(openUriStream());
        String html = decodeSmartText(raw);
        File out = new File(dir, "book.html");
        try (FileOutputStream fos = new FileOutputStream(out)) {
            fos.write(html.getBytes(StandardCharsets.UTF_8));
        }
        chapters.add(new ChapterEntry(bookTitle, "book.html"));
    }

    private void buildFb2Chapters(File dir) throws Exception {
        byte[] raw = readAllBytes(openUriStream());
        String xml = decodeSmartText(raw);
        XmlPullParser xp = XmlPullParserFactory.newInstance().newPullParser();
        xp.setInput(new StringReader(xml));

        List<String> currentParas = new ArrayList<>();
        String currentTitle = "الفصل 1";
        int sectionDepth = 0;
        int chapIdx = 1;
        boolean inTitle = false;
        StringBuilder sb = new StringBuilder();

        int ev = xp.getEventType();
        while (ev != XmlPullParser.END_DOCUMENT) {
            if (ev == XmlPullParser.START_TAG) {
                String tag = xp.getName() == null ? "" : xp.getName().toLowerCase(Locale.ROOT);
                if ("section".equals(tag)) {
                    sectionDepth++;
                    if (sectionDepth == 1 && !currentParas.isEmpty()) {
                        writeHtmlChapter(dir, "fb_" + chapIdx + ".html", currentTitle, currentParas);
                        chapIdx++;
                        currentParas.clear();
                        currentTitle = "الفصل " + chapIdx;
                    }
                } else if ("title".equals(tag)) {
                    inTitle = true;
                    sb.setLength(0);
                } else if ("p".equals(tag) || "subtitle".equals(tag) || "v".equals(tag)) {
                    sb.setLength(0);
                }
            } else if (ev == XmlPullParser.TEXT) {
                sb.append(xp.getText());
            } else if (ev == XmlPullParser.END_TAG) {
                String tag = xp.getName() == null ? "" : xp.getName().toLowerCase(Locale.ROOT);
                if ("title".equals(tag)) {
                    inTitle = false;
                    String t = sb.toString().trim();
                    if (!t.isEmpty()) {
                        if (sectionDepth <= 1 && currentParas.isEmpty()) currentTitle = t;
                        currentParas.add("<h2>" + escapeHtml(t) + "</h2>");
                    }
                    sb.setLength(0);
                } else if ("p".equals(tag) || "subtitle".equals(tag) || "v".equals(tag)) {
                    String p = sb.toString().trim();
                    if (!p.isEmpty()) {
                        if (inTitle) {
                            if (sectionDepth <= 1 && currentParas.isEmpty()) currentTitle = p;
                            currentParas.add("<h2>" + escapeHtml(p) + "</h2>");
                        } else {
                            currentParas.add("<p>" + escapeHtml(p) + "</p>");
                        }
                    }
                    sb.setLength(0);
                } else if ("section".equals(tag)) {
                    sectionDepth = Math.max(0, sectionDepth - 1);
                }
            }
            ev = xp.next();
        }
        if (!currentParas.isEmpty()) {
            writeHtmlChapter(dir, "fb_" + chapIdx + ".html", currentTitle, currentParas);
        }
    }

    private void buildMobiChapters(File dir) throws Exception {
        byte[] data = readAllBytes(openUriStream());
        if (data.length < 86) throw new Exception("ملف الكتاب غير صالح");
        int numRecords = u16(data, 76);
        if (numRecords < 2 || 78 + numRecords * 8 > data.length) throw new Exception("ترويسة PalmDB تالفة");

        int[] offsets = new int[numRecords + 1];
        for (int i = 0; i < numRecords; i++) {
            offsets[i] = u32(data, 78 + i * 8);
        }
        offsets[numRecords] = data.length;

        int hdrRec = 0;
        // Detect combo MOBI + KF8(AZW3): check EXTH tag 121 for KF8 boundary record index
        int kf8Rec = findKf8BoundaryRecord(data, offsets[0], offsets[1]);
        if (kf8Rec > 0 && kf8Rec < numRecords - 1 && offsets[kf8Rec] + 32 < data.length) {
            int kOff = offsets[kf8Rec];
            if (kOff + 20 < data.length && data[kOff + 16] == 'M' && data[kOff + 17] == 'O' && data[kOff + 18] == 'B' && data[kOff + 19] == 'I') {
                hdrRec = kf8Rec;
            }
        }

        int recOff = offsets[hdrRec];
        int recEnd = Math.min(data.length, offsets[hdrRec + 1]);
        if (recOff + 16 > recEnd) throw new Exception("بيانات الكتاب مفقودة");
        int compression = u16(data, recOff);
        int textRecordCount = u16(data, recOff + 8);
        int encryption = u16(data, recOff + 12);
        if (encryption != 0) throw new Exception("الملف محمي بتشفير DRM من أمازون");

        int textEncoding = 65001;
        int extraFlags = 0;
        int huffOffset = 0;
        int huffCount = 0;
        if (recOff + 32 <= recEnd && data[recOff + 16] == 'M' && data[recOff + 17] == 'O') {
            int mobiHdrLen = u32(data, recOff + 20);
            if (recOff + 32 <= recEnd) textEncoding = u32(data, recOff + 28);
            if (mobiHdrLen >= 0x78 && recOff + 120 <= recEnd) {
                huffOffset = u32(data, recOff + 112);
                huffCount = u32(data, recOff + 116);
            }
            if (mobiHdrLen >= 0xE8 && recOff + 244 <= recEnd) {
                extraFlags = u16(data, recOff + 242);
            }
        }

        HuffDecoder huff = null;
        if (compression == 17480) {
            if (huffOffset <= 0 || huffOffset >= numRecords || huffCount < 2) {
                throw new Exception("جدول ضغط Huff/CDIC غير صالح");
            }
            huff = new HuffDecoder(data, offsets, huffOffset, huffCount);
        } else if (compression != 1 && compression != 2) {
            throw new Exception("نوع الضغط غير مدعوم داخلياً (" + compression + ")");
        }

        ByteArrayOutputStream rawText = new ByteArrayOutputStream();
        int firstTextRec = hdrRec + 1;
        int lastTextRec = Math.min(numRecords - 1, hdrRec + textRecordCount);
        for (int r = firstTextRec; r <= lastTextRec; r++) {
            int start = offsets[r];
            int end = trimPalmTrailing(data, start, Math.min(data.length, offsets[r + 1]), extraFlags);
            if (start >= end || start < 0) continue;
            if (compression == 1) {
                rawText.write(data, start, end - start);
            } else if (compression == 2) {
                decompressPalmDoc(data, start, end, rawText);
            } else if (huff != null) {
                huff.decompress(data, start, end, rawText);
            }
        }

        byte[] decoded = rawText.toByteArray();
        Charset cs = (textEncoding == 1252 || textEncoding == 1256) ? Charset.forName("windows-" + textEncoding) : StandardCharsets.UTF_8;
        String html = textEncoding == 65001 ? new String(decoded, StandardCharsets.UTF_8) : decodeSmartText(decoded);
        if (html.trim().isEmpty()) throw new Exception("محتوى الكتاب فارغ");

        // Ensure clean RTL auto-direction & split very large HTML into smooth chapters
        html = html.replaceAll("(?i)<mbp:pagebreak\\s*/?>", "<hr/>");
        if (html.length() <= 140000) {
            if (!html.toLowerCase(Locale.ROOT).contains("<html")) {
                html = "<!doctype html><html><head><meta charset=\"utf-8\"></head><body dir=\"auto\">" + html + "</body></html>";
            }
            File out = new File(dir, "azw_1.html");
            try (FileOutputStream fos = new FileOutputStream(out)) {
                fos.write(html.getBytes(StandardCharsets.UTF_8));
            }
            chapters.add(new ChapterEntry(bookTitle, "azw_1.html"));
        } else {
            String body = html;
            int bStart = html.toLowerCase(Locale.ROOT).indexOf("<body");
            if (bStart >= 0) {
                int gt = html.indexOf('>', bStart);
                int bEnd = html.toLowerCase(Locale.ROOT).lastIndexOf("</body>");
                if (gt > 0) body = bEnd > gt ? html.substring(gt + 1, bEnd) : html.substring(gt + 1);
            }
            int pos = 0, part = 1;
            int step = 85000;
            while (pos < body.length()) {
                int cut = Math.min(body.length(), pos + step);
                if (cut < body.length()) {
                    int pEnd = body.indexOf("</p>", cut);
                    if (pEnd > cut && pEnd - cut < 8000) cut = pEnd + 4;
                }
                String chunk = "<!doctype html><html><head><meta charset=\"utf-8\"></head><body dir=\"auto\">"
                        + body.substring(pos, cut) + "</body></html>";
                String fn = "azw_" + part + ".html";
                try (FileOutputStream fos = new FileOutputStream(new File(dir, fn))) {
                    fos.write(chunk.getBytes(StandardCharsets.UTF_8));
                }
                chapters.add(new ChapterEntry("الجزء " + part, fn));
                part++;
                pos = cut;
            }
        }
    }

    private int findKf8BoundaryRecord(byte[] data, int recStart, int recEnd) {
        try {
            if (recStart + 24 > recEnd) return -1;
            int mobiHdrLen = u32(data, recStart + 20);
            int exthFlags = recStart + 132 <= recEnd ? u32(data, recStart + 128) : 0;
            if ((exthFlags & 0x40) == 0) return -1;
            int exthOff = recStart + 16 + mobiHdrLen;
            if (exthOff + 12 > recEnd) return -1;
            if (data[exthOff] != 'E' || data[exthOff + 1] != 'X' || data[exthOff + 2] != 'T' || data[exthOff + 3] != 'H') return -1;
            int count = u32(data, exthOff + 8);
            int p = exthOff + 12;
            for (int i = 0; i < count && p + 8 <= recEnd; i++) {
                int type = u32(data, p);
                int len = u32(data, p + 4);
                if (len < 8 || p + len > recEnd) break;
                if (type == 121 && len >= 12) {
                    int val = u32(data, p + 8);
                    if (val > 0 && val < 0x100000) return val;
                }
                p += len;
            }
        } catch (Exception ignored) { }
        return -1;
    }

    private int trimPalmTrailing(byte[] data, int start, int end, int flags) {
        if (flags == 0 || end <= start) return end;
        int e = end;
        for (int bit = 15; bit >= 1; bit--) {
            if ((flags & (1 << bit)) != 0 && e > start) {
                int size = 0, shift = 0;
                int idx = e - 1;
                while (idx >= start) {
                    int v = data[idx--] & 0xFF;
                    size |= (v & 0x7F) << shift;
                    shift += 7;
                    if ((v & 0x80) != 0) break;
                    if (shift >= 28) break;
                }
                if (size > 0 && e - size >= start) e -= size;
            }
        }
        if ((flags & 1) != 0 && e > start) {
            int mb = (data[e - 1] & 0x03) + 1;
            if (e - mb >= start) e -= mb;
        }
        return e;
    }

    private static class HuffDecoder {
        private final int[] dict1CodeLen = new int[256];
        private final int[] dict1Term = new int[256];
        private final int[] dict1Val = new int[256];
        private final long[] minCode = new long[33];
        private final long[] maxCode = new long[33];
        private final byte[][] cdics;
        private final boolean[] cdicUncompressed;
        private int depth = 0;

        HuffDecoder(byte[] data, int[] offsets, int huffOffset, int huffCount) throws Exception {
            int hs = offsets[huffOffset];
            int he = Math.min(data.length, offsets[huffOffset + 1]);
            if (he - hs < 24 || data[hs] != 'H' || data[hs + 1] != 'U') throw new Exception("ترويسة HUFF غير صالحة");
            int off1 = ((data[hs + 8] & 0xFF) << 24) | ((data[hs + 9] & 0xFF) << 16) | ((data[hs + 10] & 0xFF) << 8) | (data[hs + 11] & 0xFF);
            int off2 = ((data[hs + 12] & 0xFF) << 24) | ((data[hs + 13] & 0xFF) << 16) | ((data[hs + 14] & 0xFF) << 8) | (data[hs + 15] & 0xFF);
            for (int i = 0; i < 256; i++) {
                int p = hs + off1 + i * 4;
                if (p + 4 > he) break;
                long v = ((data[p] & 0xFFL) << 24) | ((data[p + 1] & 0xFFL) << 16) | ((data[p + 2] & 0xFFL) << 8) | (data[p + 3] & 0xFFL);
                dict1CodeLen[i] = (int) (v & 0x1F);
                dict1Term[i] = (int) ((v >> 7) & 1);
                dict1Val[i] = (int) (v >> 8);
            }
            for (int i = 1; i <= 32; i++) {
                int p = hs + off2 + (i - 1) * 8;
                if (p + 8 > he) break;
                long mn = ((data[p] & 0xFFL) << 24) | ((data[p + 1] & 0xFFL) << 16) | ((data[p + 2] & 0xFFL) << 8) | (data[p + 3] & 0xFFL);
                long mx = ((data[p + 4] & 0xFFL) << 24) | ((data[p + 5] & 0xFFL) << 16) | ((data[p + 6] & 0xFFL) << 8) | (data[p + 7] & 0xFFL);
                minCode[i] = mn << (32 - i);
                maxCode[i] = ((mx + 1L) << (32 - i)) - 1L;
            }
            int cCount = Math.min(32, huffCount - 1);
            List<byte[]> slices = new ArrayList<>();
            List<Boolean> rawFlags = new ArrayList<>();
            for (int c = 1; c <= cCount; c++) {
                int cs = offsets[huffOffset + c];
                int ce = Math.min(data.length, offsets[huffOffset + c + 1]);
                if (ce - cs < 16 || data[cs] != 'C' || data[cs + 1] != 'D') continue;
                int numPhrases = ((data[cs + 8] & 0xFF) << 24) | ((data[cs + 9] & 0xFF) << 16) | ((data[cs + 10] & 0xFF) << 8) | (data[cs + 11] & 0xFF);
                int cLen = ((data[cs + 12] & 0xFF) << 24) | ((data[cs + 13] & 0xFF) << 16) | ((data[cs + 14] & 0xFF) << 8) | (data[cs + 15] & 0xFF);
                int sliceCount = Math.min(numPhrases, 1 << Math.min(16, cLen));
                for (int j = 0; j < sliceCount; j++) {
                    int idxPos = cs + 16 + j * 2;
                    if (idxPos + 2 > ce) break;
                    int rel = ((data[idxPos] & 0xFF) << 8) | (data[idxPos + 1] & 0xFF);
                    int abs = cs + 16 + rel;
                    if (abs + 2 > ce) break;
                    int bl = ((data[abs] & 0xFF) << 8) | (data[abs + 1] & 0xFF);
                    boolean isRaw = (bl & 0x8000) != 0;
                    int strLen = bl & 0x7FFF;
                    if (abs + 2 + strLen > ce) strLen = Math.max(0, ce - abs - 2);
                    byte[] copy = new byte[strLen];
                    System.arraycopy(data, abs + 2, copy, 0, strLen);
                    slices.add(copy);
                    rawFlags.add(isRaw);
                }
            }
            this.cdics = slices.toArray(new byte[0][]);
            this.cdicUncompressed = new boolean[rawFlags.size()];
            for (int i = 0; i < rawFlags.size(); i++) this.cdicUncompressed[i] = rawFlags.get(i);
        }

        void decompress(byte[] buf, int start, int end, ByteArrayOutputStream out) {
            depth = 0;
            decodeBits(buf, start, (end - start) * 8, out);
        }

        private void decodeBits(byte[] buf, int base, int totalBits, ByteArrayOutputStream out) {
            if (depth > 32) return;
            depth++;
            int bitPos = 0;
            while (bitPos < totalBits) {
                long code = 0;
                for (int i = 0; i < 32; i++) {
                    int bIdx = base + ((bitPos + i) >> 3);
                    int b = bIdx < buf.length ? ((buf[bIdx] >> (7 - ((bitPos + i) & 7))) & 1) : 0;
                    code = (code << 1) | b;
                }
                int b8 = (int) ((code >> 24) & 0xFF);
                int cLen = dict1CodeLen[b8];
                int term = dict1Term[b8];
                long maxCd = (((long) dict1Val[b8] + 1L) << (32 - Math.max(1, cLen))) - 1L;
                if (term == 0) {
                    int cl = Math.max(1, cLen);
                    while (cl <= 32 && code < minCode[cl]) cl++;
                    if (cl > 32) { bitPos += 8; continue; }
                    cLen = cl;
                    maxCd = maxCode[cl];
                }
                if (cLen <= 0) cLen = 1;
                if (bitPos + cLen > totalBits) break;
                bitPos += cLen;
                int sliceIdx = (int) ((maxCd - code) >>> (32 - cLen));
                if (sliceIdx >= 0 && sliceIdx < cdics.length) {
                    if (cdicUncompressed[sliceIdx]) {
                        out.write(cdics[sliceIdx], 0, cdics[sliceIdx].length);
                    } else {
                        ByteArrayOutputStream sub = new ByteArrayOutputStream();
                        decodeBits(cdics[sliceIdx], 0, cdics[sliceIdx].length * 8, sub);
                        byte[] flat = sub.toByteArray();
                        cdics[sliceIdx] = flat;
                        cdicUncompressed[sliceIdx] = true;
                        out.write(flat, 0, flat.length);
                    }
                }
            }
            depth--;
        }
    }

    private void decompressPalmDoc(byte[] buf, int start, int end, ByteArrayOutputStream out) {
        ByteArrayOutputStream seg = new ByteArrayOutputStream();
        int p = start;
        while (p < end) {
            int c = buf[p++] & 0xFF;
            if (c == 0) {
                seg.write(c);
            } else if (c <= 8) {
                for (int k = 0; k < c && p < end; k++) seg.write(buf[p++]);
            } else if (c <= 0x7F) {
                seg.write(c);
            } else if (c >= 0xC0) {
                seg.write(' ');
                seg.write(c ^ 0x80);
            } else {
                if (p >= end) break;
                int c2 = buf[p++] & 0xFF;
                int pair = (c << 8) | c2;
                int dist = (pair >> 3) & 0x07FF;
                int len = (pair & 0x07) + 3;
                byte[] cur = seg.toByteArray();
                if (dist <= 0 || dist > cur.length) continue;
                int copyStart = cur.length - dist;
                for (int k = 0; k < len; k++) {
                    byte b = copyStart + k < cur.length ? cur[copyStart + k] : seg.toByteArray()[seg.size() - dist];
                    seg.write(b);
                }
            }
        }
        byte[] b = seg.toByteArray();
        out.write(b, 0, b.length);
    }

    private int u16(byte[] b, int off) {
        return ((b[off] & 0xFF) << 8) | (b[off + 1] & 0xFF);
    }

    private int u32(byte[] b, int off) {
        return ((b[off] & 0xFF) << 24) | ((b[off + 1] & 0xFF) << 16) | ((b[off + 2] & 0xFF) << 8) | (b[off + 3] & 0xFF);
    }

    private void writeHtmlChapter(File dir, String filename, String title, List<String> paras) throws Exception {
        StringBuilder sb = new StringBuilder();
        sb.append("<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head><body dir=\"auto\">");
        for (String p : paras) {
            if (p.startsWith("<")) sb.append(p);
            else sb.append("<p>").append(p).append("</p>");
        }
        sb.append("</body></html>");
        try (FileOutputStream fos = new FileOutputStream(new File(dir, filename))) {
            fos.write(sb.toString().getBytes(StandardCharsets.UTF_8));
        }
        chapters.add(new ChapterEntry(title, filename));
    }

    private String decodeSmartText(byte[] bytes) {
        String utf8 = new String(bytes, StandardCharsets.UTF_8);
        int bad = 0;
        for (int i = 0; i < Math.min(utf8.length(), 4000); i++) {
            if (utf8.charAt(i) == '\uFFFD') bad++;
        }
        if (bad > 4) {
            try { return new String(bytes, Charset.forName("windows-1256")); } catch (Exception ignored) { }
        }
        return utf8;
    }

    private String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private InputStream openUriStream() throws Exception {
        BookStorage.ResolvedSource rs = BookStorage.openResolvedSource(ReaderActivity.this, bookUriStr, bookName, bookTitle, false);
        if (rs != null && rs.stream != null) {
            if (rs.resolvedUri != null) bookUriStr = rs.resolvedUri.toString();
            return rs.stream;
        }
        return null;
    }

    private byte[] readAllBytes(InputStream in) throws Exception {
        if (in == null) throw new Exception("تعذر فتح مسار الملف");
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (InputStream s = in) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = s.read(buf)) != -1) out.write(buf, 0, n);
        }
        return out.toByteArray();
    }

    private void extractZip(Uri uri, File destDir) throws Exception {
        InputStream in = openUriStream();
        if (in == null) throw new Exception("تعذر فتح مسار الكتاب");
        String canonicalDest = destDir.getCanonicalPath() + File.separator;
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(in))) {
            ZipEntry entry;
            byte[] buf = new byte[16384];
            while ((entry = zis.getNextEntry()) != null) {
                if (entry.isDirectory()) continue;
                File outFile = new File(destDir, entry.getName());
                if (!outFile.getCanonicalPath().startsWith(canonicalDest)) continue;
                File parent = outFile.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    int n;
                    while ((n = zis.read(buf)) != -1) fos.write(buf, 0, n);
                }
            }
        }
    }

    private void parseOpfSpine(File dir) throws Exception {
        chapters.clear();
        String opfRel = null;
        File cont = new File(dir, "META-INF/container.xml");
        if (cont.exists()) {
            XmlPullParser xp = XmlPullParserFactory.newInstance().newPullParser();
            xp.setInput(new StringReader(readText(cont)));
            int ev = xp.getEventType();
            while (ev != XmlPullParser.END_DOCUMENT) {
                if (ev == XmlPullParser.START_TAG && "rootfile".equalsIgnoreCase(xp.getName())) {
                    opfRel = xp.getAttributeValue(null, "full-path");
                    if (!TextUtils.isEmpty(opfRel)) break;
                }
                ev = xp.next();
            }
        }
        if (TextUtils.isEmpty(opfRel)) {
            File found = findFirstOpf(dir);
            if (found != null) opfRel = dir.toURI().relativize(found.toURI()).getPath();
        }
        if (TextUtils.isEmpty(opfRel)) return;

        File opfFile = new File(dir, opfRel);
        String baseRel = "";
        int slash = opfRel.lastIndexOf('/');
        if (slash >= 0) baseRel = opfRel.substring(0, slash + 1);

        Map<String, String> idToHref = new HashMap<>();
        List<String> spineIds = new ArrayList<>();
        XmlPullParser xp = XmlPullParserFactory.newInstance().newPullParser();
        xp.setInput(new StringReader(readText(opfFile)));
        int ev = xp.getEventType();
        while (ev != XmlPullParser.END_DOCUMENT) {
            if (ev == XmlPullParser.START_TAG) {
                String tag = xp.getName();
                if ("item".equalsIgnoreCase(tag) || tag.endsWith(":item")) {
                    String id = xp.getAttributeValue(null, "id");
                    String href = xp.getAttributeValue(null, "href");
                    if (id != null && href != null) idToHref.put(id, href);
                } else if ("itemref".equalsIgnoreCase(tag) || tag.endsWith(":itemref")) {
                    String idref = xp.getAttributeValue(null, "idref");
                    if (idref != null) spineIds.add(idref);
                }
            }
            ev = xp.next();
        }

        int num = 1;
        for (String id : spineIds) {
            String href = idToHref.get(id);
            if (href == null) continue;
            String decoded = Uri.decode(href);
            String fullRel = baseRel + decoded;
            File cf = new File(dir, fullRel);
            if (cf.exists()) {
                String chapTitle = extractHtmlTitle(cf, "الفصل " + num);
                chapters.add(new ChapterEntry(chapTitle, fullRel));
                num++;
            }
        }
        if (chapters.isEmpty()) {
            List<File> htmls = new ArrayList<>();
            collectHtmlFiles(dir, htmls);
            Collections.sort(htmls, naturalPathCompare());
            String baseAbs = dir.getCanonicalPath() + File.separator;
            for (File f : htmls) {
                String fp = f.getCanonicalPath();
                if (!fp.startsWith(baseAbs)) continue;
                String rel = fp.substring(baseAbs.length()).replace('\\', '/');
                if ("flow_book.html".equalsIgnoreCase(rel)) continue;
                chapters.add(new ChapterEntry(extractHtmlTitle(f, "الفصل " + num), rel));
                num++;
            }
        }
    }

    private void collectHtmlFiles(File dir, List<File> out) {
        File[] list = dir.listFiles();
        if (list == null) return;
        for (File f : list) {
            if (f.isDirectory()) collectHtmlFiles(f, out);
            else {
                String n = f.getName().toLowerCase(Locale.ROOT);
                if (n.endsWith(".xhtml") || n.endsWith(".html") || n.endsWith(".htm")) out.add(f);
            }
        }
    }

    private String extractHtmlTitle(File f, String fallback) {
        try {
            String raw = readText(f);
            String head = raw.length() > 8000 ? raw.substring(0, 8000) : raw;
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?is)<(?:h1|h2|h3|title)[^>]*>(.*?)</(?:h1|h2|h3|title)>").matcher(head);
            while (m.find()) {
                String t = m.group(1).replaceAll("(?s)<[^>]+>", " ").replaceAll("\\s+", " ").trim();
                if (t.length() >= 2 && t.length() <= 72 && !t.equalsIgnoreCase("cover") && !t.equalsIgnoreCase("toc")) {
                    return t;
                }
            }
        } catch (Exception ignored) { }
        return fallback;
    }

    private void buildContinuousFlowHtml(File workDir, File outFile) {
        try {
            long totalBytes = 0;
            for (ChapterEntry ch : chapters) {
                File f = new File(workDir, ch.filePath);
                if (f.exists()) totalBytes += f.length();
            }
            if (totalBytes > 4_800_000L) return; // Ultra-massive multi-volume archives use fast chapter-by-chapter streaming

            StringBuilder out = new StringBuilder((int) Math.min(2_000_000L, totalBytes + 32768));
            out.append("<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head><body dir=\"auto\">");
            java.util.regex.Pattern bodyPat = java.util.regex.Pattern.compile("(?is)<body[^>]*>(.*)</body>");
            java.util.regex.Pattern attrPat = java.util.regex.Pattern.compile("(?i)(src|xlink:href)\\s*=\\s*([\"'])([^\"']+)\\2");
            java.util.regex.Pattern svgImgPat = java.util.regex.Pattern.compile("(?is)<image\\b[^>]*?(?:xlink:href|href)\\s*=\\s*([\"'])([^\"']+)\\1[^>]*/?>");

            for (int i = 0; i < chapters.size(); i++) {
                ChapterEntry ch = chapters.get(i);
                File cf = new File(workDir, ch.filePath);
                if (!cf.exists()) continue;
                String raw = readText(cf);
                String body = raw;
                java.util.regex.Matcher bm = bodyPat.matcher(raw);
                if (bm.find()) {
                    body = bm.group(1);
                } else {
                    body = body.replaceAll("(?is)<\\?xml[^>]*\\?>", "")
                            .replaceAll("(?is)<!doctype[^>]*>", "")
                            .replaceAll("(?is)<head[^>]*>.*?</head>", "")
                            .replaceAll("(?is)</?html[^>]*>", "")
                            .replaceAll("(?is)</?body[^>]*>", "");
                }
                body = body.replaceAll("(?is)<script[^>]*>.*?</script>", "")
                        .replaceAll("(?is)<style[^>]*>.*?</style>", "");
                // Convert inline EPUB SVG <image xlink:href="..."> to native <img> so cover illustrations always display
                body = svgImgPat.matcher(body).replaceAll("<img src=\"$2\" alt=\"\" />");

                String subDir = "";
                int sl = ch.filePath.lastIndexOf('/');
                if (sl >= 0) subDir = ch.filePath.substring(0, sl + 1);
                if (!subDir.isEmpty()) {
                    java.util.regex.Matcher am = attrPat.matcher(body);
                    StringBuffer sb = new StringBuffer();
                    while (am.find()) {
                        String attr = am.group(1);
                        String q = am.group(2);
                        String ref = am.group(3).trim();
                        String rewritten = resolveRelativePath(subDir, ref);
                        am.appendReplacement(sb, java.util.regex.Matcher.quoteReplacement(attr + "=" + q + rewritten + q));
                    }
                    am.appendTail(sb);
                    body = sb.toString();
                }

                // Detect minimal plain text + image existence so blank XML stubs don't clutter flow
                String plainCheck = body.replaceAll("(?s)<[^>]+>", "").trim();
                boolean hasMedia = body.toLowerCase(Locale.ROOT).contains("<img");
                if (plainCheck.isEmpty() && !hasMedia) continue;

                String dirAttr = containsArabic(plainCheck) ? "rtl" : "auto";
                out.append("<section class=\"md-chap\" id=\"md-chap-").append(i).append("\" data-chap=\"").append(i).append("\">");
                if (i > 0 || !plainCheck.startsWith(ch.title)) {
                    out.append("<div class=\"md-chap-head\"><span>").append(escapeHtml(ch.title)).append("</span></div>");
                }
                out.append("<div class=\"md-chap-body\" dir=\"").append(dirAttr).append("\">").append(body).append("</div></section>");
            }
            out.append("</body></html>");
            try (java.io.BufferedOutputStream bos = new java.io.BufferedOutputStream(new FileOutputStream(outFile))) {
                bos.write(out.toString().getBytes(StandardCharsets.UTF_8));
            }
        } catch (Throwable err) {
            android.util.Log.e("MidadReader", "buildContinuousFlowHtml failed", err);
            try { outFile.delete(); } catch (Exception ignored) { }
        }
    }

    private String resolveRelativePath(String subDir, String ref) {
        String low = ref.toLowerCase(Locale.ROOT);
        if (ref.isEmpty() || low.startsWith("http://") || low.startsWith("https://")
                || low.startsWith("data:") || low.startsWith("#") || low.startsWith("/")) {
            return ref;
        }
        try {
            java.net.URI base = new java.net.URI("http://local/" + subDir.replace(" ", "%20"));
            java.net.URI resolved = base.resolve(ref.replace(" ", "%20"));
            String p = resolved.getPath();
            if (p != null && p.startsWith("/")) p = p.substring(1);
            return p != null ? p : (subDir + ref);
        } catch (Exception e) {
            return subDir + ref;
        }
    }

    private boolean containsArabic(String s) {
        int limit = Math.min(s.length(), 400);
        for (int i = 0; i < limit; i++) {
            char c = s.charAt(i);
            if (c >= '\u0600' && c <= '\u06FF') return true;
        }
        return false;
    }

    private File findFirstOpf(File dir) {
        File[] list = dir.listFiles();
        if (list == null) return null;
        for (File f : list) {
            if (f.isDirectory()) {
                File r = findFirstOpf(f);
                if (r != null) return r;
            } else if (f.getName().toLowerCase(Locale.ROOT).endsWith(".opf")) {
                return f;
            }
        }
        return null;
    }

    private String readText(File f) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (FileInputStream fis = new FileInputStream(f)) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = fis.read(buf)) != -1) out.write(buf, 0, n);
        }
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
    }

    private void deleteDir(File dir) {
        if (dir == null || !dir.exists()) return;
        File[] files = dir.listFiles();
        if (files != null) {
            for (File f : files) deleteDir(f);
        }
        dir.delete();
    }

    // =========================================================================
    // Instant Reader Translation (Sentence / Current Page / Whole Book)
    // =========================================================================

    private String jsonDecodeJsResult(String raw) {
        if (raw == null || "null".equals(raw)) return "";
        try { return new JSONArray("[" + raw + "]").optString(0, ""); } catch (Exception e) { return raw; }
    }

    private SimplePdfTextExtractor getOrBuildPdfExtractor() throws Exception {
        if (pdfExtractor != null) return pdfExtractor;
        if (pdfSourceFile == null || !pdfSourceFile.exists()) {
            File spool = new File(getCacheDir(), "pdf_tr_" + bookKey + ".tmp");
            try (InputStream in = openUriStream(); FileOutputStream fos = new FileOutputStream(spool)) {
                if (in == null) throw new Exception("تعذر الوصول إلى ملف PDF للترجمة");
                byte[] buf = new byte[16384];
                int r;
                while ((r = in.read(buf)) != -1) fos.write(buf, 0, r);
            }
            pdfSourceFile = spool;
        }
        pdfExtractor = new SimplePdfTextExtractor(pdfSourceFile);
        return pdfExtractor;
    }

    private void showTranslateMenuDialog(String prefillText) {
        ScrollView sv = new ScrollView(this);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(18), dp(14), dp(18), dp(12));

        panel.addView(makeDialogSectionLabel("ترجمة إلى اللغة (الأهم 4 لغات):"));
        LinearLayout langRow = new LinearLayout(this);
        langRow.setOrientation(LinearLayout.HORIZONTAL);
        TextView[] langBtns = new TextView[ReaderTranslator.PRIMARY_LANGS.length];
        for (int i = 0; i < ReaderTranslator.PRIMARY_LANGS.length; i++) {
            final String code = ReaderTranslator.PRIMARY_LANGS[i][0];
            final String label = ReaderTranslator.PRIMARY_LANGS[i][1];
            TextView tv = new TextView(this);
            tv.setText(label);
            tv.setGravity(Gravity.CENTER);
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            tv.setTypeface(null, Typeface.BOLD);
            tv.setPadding(dp(6), dp(10), dp(6), dp(10));
            applyChoiceStyle(tv, code.equalsIgnoreCase(targetTranslateLang));
            tv.setOnClickListener(v -> {
                targetTranslateLang = code;
                prefs.edit().putString("tr_target_lang", code).apply();
                for (int j = 0; j < langBtns.length; j++) {
                    applyChoiceStyle(langBtns[j], ReaderTranslator.PRIMARY_LANGS[j][0].equalsIgnoreCase(code));
                }
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            lp.setMarginEnd(dp(5));
            langRow.addView(tv, lp);
            langBtns[i] = tv;
        }
        panel.addView(langRow);

        TextView moreLangBtn = new TextView(this);
        moreLangBtn.setText("اختيار لغة أخرى (الحالية: " + ReaderTranslator.langDisplayName(targetTranslateLang) + ")");
        moreLangBtn.setGravity(Gravity.CENTER);
        moreLangBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f);
        moreLangBtn.setTextColor(Color.parseColor("#268663"));
        moreLangBtn.setPadding(dp(8), dp(8), dp(8), dp(8));
        moreLangBtn.setOnClickListener(v -> showExtraLanguagesPicker(moreLangBtn, langBtns));
        panel.addView(moreLangBtn);

        panel.addView(makeDialogSectionLabel("1) ترجمة باللقطة (حتى لصفحات PDF المصورة) عبر Google Translate:"));
        LinearLayout shotRow = new LinearLayout(this);
        shotRow.setOrientation(LinearLayout.HORIZONTAL);
        shotRow.setPadding(0, dp(4), 0, dp(6));
        TextView cropShotBtn = makeActionChipBtn("تحديد جزء للترجمة", "#268663", "#ffffff", null);
        TextView fullShotBtn = makeActionChipBtn("الصفحة كصورة فوراً", "#0284c7", "#ffffff", null);
        LinearLayout.LayoutParams shLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        shLp.setMarginEnd(dp(6));
        shotRow.addView(cropShotBtn, shLp);
        shotRow.addView(fullShotBtn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        panel.addView(shotRow);

        panel.addView(makeDialogSectionLabel("2) ترجمة جملة محددة أو نص:"));
        final EditText sentenceEt = new EditText(this);
        sentenceEt.setHint("اكتب أو الصق الجملة (أو حدّدها في الصفحة واضغط ترجمة)...");
        sentenceEt.setMinLines(2);
        sentenceEt.setMaxLines(4);
        sentenceEt.setPadding(dp(12), dp(10), dp(12), dp(10));
        if (!TextUtils.isEmpty(prefillText)) sentenceEt.setText(prefillText);
        panel.addView(sentenceEt);

        LinearLayout sentAct = new LinearLayout(this);
        sentAct.setOrientation(LinearLayout.HORIZONTAL);
        sentAct.setPadding(0, dp(6), 0, dp(6));
        TextView pasteBtn = makeActionChipBtn("لصق من الحافظة", "#334155", "#f8fafc", v -> {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip().getItemCount() > 0) {
                CharSequence txt = cm.getPrimaryClip().getItemAt(0).coerceToText(this);
                if (txt != null) sentenceEt.setText(txt.toString().trim());
            }
        });
        TextView goSentBtn = makeActionChipBtn("ترجمة الجملة الآن", "#268663", "#ffffff", null);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        slp.setMarginEnd(dp(6));
        sentAct.addView(pasteBtn, slp);
        sentAct.addView(goSentBtn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        panel.addView(sentAct);

        if (bookKind != KIND_CBZ) {
            panel.addView(makeDialogSectionLabel("3) ترجمة الصفحة أو الكتاب بالكامل:"));
            TextView trPageBtn = makeActionChipBtn("ترجمة نص الصفحة الحالية", "#0284c7", "#ffffff", null);
            LinearLayout.LayoutParams fullLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            fullLp.topMargin = dp(4);
            panel.addView(trPageBtn, fullLp);

            TextView trBookBtn = makeActionChipBtn(
                    showingTranslatedBook ? "العودة إلى النص الأصلي للكتاب" : "ترجمة الكتاب بالكامل إلى " + ReaderTranslator.langDisplayName(targetTranslateLang),
                    showingTranslatedBook ? "#f59e0b" : "#0f766e",
                    "#ffffff", null);
            LinearLayout.LayoutParams fullLp2 = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            fullLp2.topMargin = dp(8);
            panel.addView(trBookBtn, fullLp2);

            sv.addView(panel);
            AlertDialog dlg = new AlertDialog.Builder(this)
                    .setTitle("الترجمة الفورية أثناء القراءة")
                    .setView(sv)
                    .setNegativeButton("إغلاق", null)
                    .create();

            cropShotBtn.setOnClickListener(v -> { dlg.dismiss(); startCropTranslateFlow(true); });
            fullShotBtn.setOnClickListener(v -> { dlg.dismiss(); startCropTranslateFlow(false); });
            goSentBtn.setOnClickListener(v -> {
                String txt = sentenceEt.getText().toString().trim();
                if (txt.isEmpty()) {
                    Toast.makeText(this, "اكتب أو الصق الجملة أولاً", Toast.LENGTH_SHORT).show();
                    return;
                }
                dlg.dismiss();
                translateSentenceAsync(txt, targetTranslateLang);
            });
            trPageBtn.setOnClickListener(v -> {
                dlg.dismiss();
                translateCurrentPage(targetTranslateLang);
            });
            trBookBtn.setOnClickListener(v -> {
                dlg.dismiss();
                if (showingTranslatedBook) {
                    restoreOriginalWebBook();
                } else {
                    translateWholeBook(targetTranslateLang);
                }
            });
            dlg.show();
            return;
        }

        sv.addView(panel);
        AlertDialog dlg = new AlertDialog.Builder(this)
                .setTitle("الترجمة الفورية باللقطة")
                .setView(sv)
                .setNegativeButton("إغلاق", null)
                .create();
        cropShotBtn.setOnClickListener(v -> { dlg.dismiss(); startCropTranslateFlow(true); });
        fullShotBtn.setOnClickListener(v -> { dlg.dismiss(); startCropTranslateFlow(false); });
        goSentBtn.setOnClickListener(v -> {
            String txt = sentenceEt.getText().toString().trim();
            if (txt.isEmpty()) return;
            dlg.dismiss();
            translateSentenceAsync(txt, targetTranslateLang);
        });
        dlg.show();
    }

    private void startCropTranslateFlow(boolean withCropSelector) {
        if (root == null) return;
        if (!withCropSelector) {
            captureAndSendToGoogleTranslate(null);
            return;
        }
        if (screenCropOverlay != null) {
            root.removeView(screenCropOverlay);
            screenCropOverlay = null;
        }
        final RectF sel = new RectF();
        final boolean[] hasRect = {false};
        final FrameLayout cropWrap = new FrameLayout(this);
        cropWrap.setClickable(true);

        final View drawLayer = new View(this) {
            private final Paint dimPaint = new Paint();
            private final Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            {
                dimPaint.setColor(Color.parseColor("#99000000"));
                borderPaint.setStyle(Paint.Style.STROKE);
                borderPaint.setColor(Color.parseColor("#58b892"));
                borderPaint.setStrokeWidth(dp(2));
            }
            @Override
            protected void onDraw(Canvas c) {
                super.onDraw(c);
                int w = getWidth(), h = getHeight();
                if (!hasRect[0] || sel.width() < dp(12) || sel.height() < dp(12)) {
                    c.drawRect(0, 0, w, h, dimPaint);
                    return;
                }
                c.drawRect(0, 0, w, sel.top, dimPaint);
                c.drawRect(0, sel.top, sel.left, sel.bottom, dimPaint);
                c.drawRect(sel.right, sel.top, w, sel.bottom, dimPaint);
                c.drawRect(0, sel.bottom, w, h, dimPaint);
                c.drawRoundRect(sel, dp(6), dp(6), borderPaint);
            }
        };
        final float[] downPt = new float[2];
        drawLayer.setOnTouchListener((v, ev) -> {
            switch (ev.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downPt[0] = ev.getX();
                    downPt[1] = ev.getY();
                    hasRect[0] = true;
                    sel.set(downPt[0], downPt[1], downPt[0], downPt[1]);
                    v.invalidate();
                    return true;
                case MotionEvent.ACTION_MOVE:
                    sel.set(
                            Math.min(downPt[0], ev.getX()),
                            Math.min(downPt[1], ev.getY()),
                            Math.max(downPt[0], ev.getX()),
                            Math.max(downPt[1], ev.getY())
                    );
                    v.invalidate();
                    return true;
                case MotionEvent.ACTION_UP:
                    if (sel.width() >= dp(28) && sel.height() >= dp(24)) {
                        Rect outR = new Rect(Math.round(sel.left), Math.round(sel.top), Math.round(sel.right), Math.round(sel.bottom));
                        root.removeView(cropWrap);
                        screenCropOverlay = null;
                        captureAndSendToGoogleTranslate(outR);
                    }
                    return true;
            }
            return false;
        });
        cropWrap.addView(drawLayer, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout hintBar = new LinearLayout(this);
        hintBar.setOrientation(LinearLayout.HORIZONTAL);
        hintBar.setGravity(Gravity.CENTER_VERTICAL);
        hintBar.setPadding(dp(12), dp(10), dp(12), dp(10));
        hintBar.setBackgroundColor(Color.parseColor("#E61b1c1f"));

        TextView msgTv = new TextView(this);
        msgTv.setText("اسحب بالإصبع لتحديد النص أو المنطقة للترجمة");
        msgTv.setTextColor(Color.parseColor("#dedad0"));
        msgTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        msgTv.setTypeface(null, Typeface.BOLD);
        hintBar.addView(msgTv, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView fullBtn = makePillBtn("الصفحة كاملة", v -> {
            root.removeView(cropWrap);
            screenCropOverlay = null;
            captureAndSendToGoogleTranslate(null);
        });
        fullBtn.setTextColor(Color.WHITE);
        GradientDrawable fGd = new GradientDrawable();
        fGd.setColor(Color.parseColor("#268663"));
        fGd.setCornerRadius(dp(10));
        fullBtn.setBackground(fGd);
        LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        flp.setMarginStart(dp(6));
        hintBar.addView(fullBtn, flp);

        TextView cancelBtn = makePillBtn("إلغاء", v -> {
            root.removeView(cropWrap);
            screenCropOverlay = null;
        });
        cancelBtn.setTextColor(Color.parseColor("#dedad0"));
        GradientDrawable cGd = new GradientDrawable();
        cGd.setColor(Color.parseColor("#334155"));
        cGd.setCornerRadius(dp(10));
        cancelBtn.setBackground(cGd);
        hintBar.addView(cancelBtn, flp);

        cropWrap.addView(hintBar, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP));
        screenCropOverlay = cropWrap;
        root.addView(cropWrap, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void captureAndSendToGoogleTranslate(final Rect cropInRoot) {
        try {
            View srcView = isWebDisplaying() ? epubWeb : (zoomHost != null ? zoomHost : root);
            if (srcView == null || srcView.getWidth() <= 0 || srcView.getHeight() <= 0) {
                Toast.makeText(this, "الصفحة غير جاهزة للالتقاط بعد", Toast.LENGTH_SHORT).show();
                return;
            }
            // Temporarily capture crisp high-contrast content without night filter so Google Translate OCR reads accurately
            boolean hidTop = topBar != null && topBar.getVisibility() == View.VISIBLE;
            boolean hidBot = botBar != null && botBar.getVisibility() == View.VISIBLE;
            boolean hidSide = sideEdgeWrap != null && sideEdgeWrap.getVisibility() == View.VISIBLE;
            if (cropInRoot == null && bookKind == KIND_PDF && !isWebDisplaying()) {
                Bitmap directPage = renderPdfPage(currentPdfPage);
                if (directPage != null && !directPage.isRecycled()) {
                    sendBitmapToGoogleTranslate(directPage);
                    return;
                }
            }
            if (hidTop) topBar.setVisibility(View.INVISIBLE);
            if (hidBot) botBar.setVisibility(View.INVISIBLE);
            if (hidSide) sideEdgeWrap.setVisibility(View.INVISIBLE);
            List<ImageView> clearedFilters = new ArrayList<>();
            if (bookKind == KIND_PDF && readMode == MODE_DARK && pdfList != null) {
                for (int i = 0; i < pdfList.getChildCount(); i++) {
                    View ch = pdfList.getChildAt(i);
                    if (ch instanceof HighlightPageContainer) {
                        ImageView iv = ((HighlightPageContainer) ch).iv;
                        if (iv.getColorFilter() != null) {
                            iv.clearColorFilter();
                            clearedFilters.add(iv);
                        }
                    }
                }
            }
            Bitmap fullBmp = Bitmap.createBitmap(srcView.getWidth(), srcView.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(fullBmp);
            srcView.draw(canvas);
            for (ImageView iv : clearedFilters) iv.setColorFilter(darkPdfFilter);
            if (hidTop) topBar.setVisibility(View.VISIBLE);
            if (hidBot) botBar.setVisibility(View.VISIBLE);
            if (hidSide) sideEdgeWrap.setVisibility(View.VISIBLE);

            Bitmap finalBmp = fullBmp;
            if (cropInRoot != null) {
                int[] loc = new int[2];
                srcView.getLocationInWindow(loc);
                int[] rLoc = new int[2];
                root.getLocationInWindow(rLoc);
                int offX = loc[0] - rLoc[0];
                int offY = loc[1] - rLoc[1];
                int l = Math.max(0, cropInRoot.left - offX);
                int t = Math.max(0, cropInRoot.top - offY);
                int r = Math.min(fullBmp.getWidth(), cropInRoot.right - offX);
                int b = Math.min(fullBmp.getHeight(), cropInRoot.bottom - offY);
                if (r - l >= 20 && b - t >= 20) {
                    finalBmp = Bitmap.createBitmap(fullBmp, l, t, r - l, b - t);
                    fullBmp.recycle();
                }
            }
            sendBitmapToGoogleTranslate(finalBmp);
        } catch (Throwable err) {
            Toast.makeText(this, "تعذر التقاط الصورة للترجمة: " + err.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void sendBitmapToGoogleTranslate(final Bitmap bmp) {
        translatePool.execute(() -> {
            try {
                File dir = new File(getCacheDir(), "share");
                if (!dir.exists()) dir.mkdirs();
                File out = new File(dir, "midad_tr_capture.png");
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    bmp.compress(Bitmap.CompressFormat.PNG, 96, fos);
                }
                final Uri uri = BookFileProvider.uriForCacheShare(this, out);
                ui.post(() -> {
                    Intent sendIntent = new Intent(Intent.ACTION_SEND);
                    sendIntent.setType("image/png");
                    sendIntent.putExtra(Intent.EXTRA_STREAM, uri);
                    sendIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    String[] preferred = {
                            "com.google.android.apps.translate",
                            "com.google.ar.lens",
                            "com.google.android.googlequicksearchbox"
                    };
                    for (String pkg : preferred) {
                        try {
                            Intent targeted = new Intent(sendIntent);
                            targeted.setPackage(pkg);
                            if (targeted.resolveActivity(getPackageManager()) != null) {
                                startActivity(targeted);
                                return;
                            }
                        } catch (Exception ignored) { }
                    }
                    try {
                        startActivity(Intent.createChooser(sendIntent, "ترجمة اللقطة عبر Google Translate"));
                    } catch (Exception e) {
                        Toast.makeText(this, "ثبّت تطبيق Google Translate لترجمة اللقطات مباشرة", Toast.LENGTH_LONG).show();
                    }
                });
            } catch (Exception e) {
                ui.post(() -> Toast.makeText(this, "تعذر حفظ اللقطة للترجمة", Toast.LENGTH_SHORT).show());
            }
        });
    }

    private TextView makeActionChipBtn(String label, String bgHex, String fgHex, View.OnClickListener click) {
        TextView tv = new TextView(this);
        tv.setText(label);
        tv.setGravity(Gravity.CENTER);
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f);
        tv.setTypeface(null, Typeface.BOLD);
        tv.setTextColor(Color.parseColor(fgHex));
        tv.setPadding(dp(12), dp(11), dp(12), dp(11));
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(Color.parseColor(bgHex));
        gd.setCornerRadius(dp(10));
        tv.setBackground(gd);
        if (click != null) tv.setOnClickListener(click);
        return tv;
    }

    private void showExtraLanguagesPicker(TextView statusTv, TextView[] primaryBtns) {
        String[] labels = new String[ReaderTranslator.ALL_LANGS.length];
        for (int i = 0; i < labels.length; i++) labels[i] = ReaderTranslator.ALL_LANGS[i][1];
        new AlertDialog.Builder(this)
                .setTitle("اختر لغة الترجمة")
                .setItems(labels, (d, which) -> {
                    targetTranslateLang = ReaderTranslator.ALL_LANGS[which][0];
                    prefs.edit().putString("tr_target_lang", targetTranslateLang).apply();
                    statusTv.setText("اختيار لغة أخرى (الحالية: " + ReaderTranslator.langDisplayName(targetTranslateLang) + ")");
                    for (int j = 0; j < primaryBtns.length; j++) {
                        applyChoiceStyle(primaryBtns[j], ReaderTranslator.PRIMARY_LANGS[j][0].equalsIgnoreCase(targetTranslateLang));
                    }
                })
                .show();
    }

    private void translateSentenceAsync(final String text, final String langCode) {
        Toast.makeText(this, "جاري الترجمة إلى " + ReaderTranslator.langDisplayName(langCode) + "...", Toast.LENGTH_SHORT).show();
        translatePool.execute(() -> {
            try {
                String out = ReaderTranslator.translate(text, langCode, null, null);
                ui.post(() -> showTranslatedTextSheet("ترجمة الجملة", text, out, langCode, true));
            } catch (Exception e) {
                ui.post(() -> Toast.makeText(this, e.getMessage() != null ? e.getMessage() : "فشلت الترجمة — تحقق من الاتصال بالإنترنت", Toast.LENGTH_LONG).show());
            }
        });
    }

    private void translateCurrentPage(final String langCode) {
        if (isWebDisplaying() && epubWeb != null) {
            epubWeb.evaluateJavascript("window._mdGetVisibleText&&window._mdGetVisibleText();", raw -> {
                final String visible = jsonDecodeJsResult(raw).trim();
                if (visible.isEmpty()) {
                    Toast.makeText(this, "لا يوجد نص ظاهر في هذه الصفحة للترجمة", Toast.LENGTH_SHORT).show();
                    return;
                }
                Toast.makeText(this, "جاري ترجمة الصفحة إلى " + ReaderTranslator.langDisplayName(langCode) + "...", Toast.LENGTH_SHORT).show();
                translatePool.execute(() -> {
                    try {
                        String tr = ReaderTranslator.translate(visible, langCode, null, null);
                        ui.post(() -> showTranslatedTextSheet(
                                "ترجمة الصفحة " + (Math.max(1, webCurrentPage + 1)),
                                visible, tr, langCode, false));
                    } catch (Exception e) {
                        ui.post(() -> Toast.makeText(this, e.getMessage() != null ? e.getMessage() : "تعذر الاتصال بخدمة الترجمة", Toast.LENGTH_LONG).show());
                    }
                });
            });
            return;
        }
        if (bookKind == KIND_PDF) {
            final int pageIdx = currentPdfPage;
            Toast.makeText(this, "جاري استخراج وترجمة الصفحة " + (pageIdx + 1) + "...", Toast.LENGTH_SHORT).show();
            translatePool.execute(() -> {
                try {
                    SimplePdfTextExtractor ext = getOrBuildPdfExtractor();
                    String txt = ext.extractPageText(pageIdx);
                    if (txt.trim().isEmpty()) {
                        ui.post(() -> new AlertDialog.Builder(this)
                                .setTitle("صفحة مصورة")
                                .setMessage("الصفحة " + (pageIdx + 1) + " عبارة عن صورة مسح ضوئي لا تحتوي نصاً رقمياً.\n\nيمكنك التقاطها وإرسالها فوراً لترجمة Google Translate، أو تحديد جزء منها.")
                                .setPositiveButton("ترجمة الصفحة في Google Translate", (d, w) -> startCropTranslateFlow(false))
                                .setNeutralButton("تحديد جزء للترجمة", (d, w) -> startCropTranslateFlow(true))
                                .setNegativeButton("ترجمة جملة يدوياً", (d, w) -> showTranslateMenuDialog(""))
                                .show());
                        return;
                    }
                    String tr = ReaderTranslator.translate(txt, langCode, null, null);
                    ui.post(() -> showTranslatedTextSheet("ترجمة الصفحة " + (pageIdx + 1), txt, tr, langCode, false));
                } catch (Exception e) {
                    ui.post(() -> Toast.makeText(this, "تعذر ترجمة الصفحة: " + e.getMessage(), Toast.LENGTH_LONG).show());
                }
            });
        }
    }

    private String readFileUtf8(File f) throws Exception {
        try (InputStream in = new FileInputStream(f); ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
            return new String(bos.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void ensureTranslatedWebView() {
        if (epubWeb != null) return;
        epubWeb = new WebView(this);
        epubWeb.setOverScrollMode(View.OVER_SCROLL_NEVER);
        epubWeb.setVerticalScrollBarEnabled(false);
        epubWeb.setHorizontalScrollBarEnabled(false);
        epubWeb.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#141517")
                : (readMode == MODE_SEPIA ? Color.parseColor("#efe5cd")
                : (readMode == MODE_SAGE ? Color.parseColor("#e3ece4") : Color.parseColor("#ffffff"))));
        WebSettings ws = epubWeb.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setTextZoom(100);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        epubWeb.addJavascriptInterface(new WebReaderBridge(), "WaraqReader");
        epubWeb.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                if (u.startsWith("file://") || u.startsWith("#")) return false;
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                webChapterReady = true;
                injectEpubTheme();
                syncCompletedTranslatedPagesOnLoad(url);
                ui.postDelayed(() -> {
                    if (!isFinishing() && !isDestroyed() && isWebDisplaying()) {
                        injectEpubTheme();
                    }
                }, 260);
            }
        });
        root.addView(epubWeb, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void syncCompletedTranslatedPagesOnLoad(final String url) {
        if (!showingTranslatedBook || translatedFlowFile == null || epubWeb == null || url == null) return;
        if (!url.contains(translatedFlowFile.getName())) return;
        for (Map.Entry<Integer, String> en : trCompletedHtml.entrySet()) {
            final int pi = en.getKey();
            final String ih = en.getValue();
            epubWeb.evaluateJavascript("window._mdInjectTrPage&&window._mdInjectTrPage(" + pi + "," + JSONObject.quote(ih) + ");", null);
        }
        if (trTargetStartPage > 0) {
            final int jmp = trTargetStartPage;
            trTargetStartPage = -1;
            epubWeb.evaluateJavascript("setTimeout(function(){window._mdGoPage&&window._mdGoPage(" + jmp + ");},130);", null);
        } else {
            epubWeb.evaluateJavascript("setTimeout(function(){window._mdReportMetrics&&window._mdReportMetrics();},140);", null);
        }
    }

    private void sliceTextToPages(String chapTitle, String plainText, int chapIdx, int maxChars, List<TrPageSlice> out) {
        String clean = plainText == null ? "" : plainText.replace("\r\n", "\n").trim();
        if (clean.isEmpty()) return;
        String baseTitle = !TextUtils.isEmpty(chapTitle) ? chapTitle.trim() : ("الفصل " + (chapIdx + 1));
        if (clean.length() <= maxChars) {
            out.add(new TrPageSlice(baseTitle, clean, chapIdx));
            return;
        }
        int pos = 0;
        int part = 1;
        while (pos < clean.length()) {
            int end = Math.min(clean.length(), pos + maxChars);
            if (end < clean.length()) {
                int cut = clean.lastIndexOf('\n', end);
                if (cut <= pos + (maxChars / 3)) cut = clean.lastIndexOf(". ", end);
                if (cut <= pos + (maxChars / 3)) cut = clean.lastIndexOf("؟ ", end);
                if (cut <= pos + (maxChars / 3)) cut = clean.lastIndexOf(' ', end);
                if (cut > pos + 200) end = cut + 1;
            }
            String piece = clean.substring(pos, end).trim();
            if (!piece.isEmpty()) {
                out.add(new TrPageSlice(part == 1 ? baseTitle : (baseTitle + " — جزء " + part), piece, chapIdx));
                part++;
            }
            pos = Math.max(pos + 1, end);
        }
    }

    private String buildTrPageInnerHtml(int pageIdx, int totalPages, String title, String translatedBody) {
        StringBuilder sb = new StringBuilder();
        String safeTitle = TextUtils.isEmpty(title) ? ("صفحة " + (pageIdx + 1)) : escapeHtml(title);
        sb.append("<div class=\"md-tr-head\"><span>").append(safeTitle).append("</span><span>")
          .append(pageIdx + 1).append(" / ").append(totalPages).append("</span></div>");
        String body = translatedBody == null ? "" : translatedBody.trim();
        for (String para : body.split("\n+")) {
            String p = para.trim();
            if (!p.isEmpty()) {
                sb.append("<p>").append(escapeHtml(p)).append("</p>");
            }
        }
        return sb.toString();
    }

    private void writeLiveTranslatedHtmlFile(File outFile, List<TrPageSlice> slices, Map<Integer, String> completedMap) throws Exception {
        StringBuilder html = new StringBuilder(Math.max(4096, slices.size() * 256));
        html.append("<!doctype html><html><head><meta charset=\"utf-8\">")
            .append("<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"></head><body>");
        int total = slices.size();
        for (int i = 0; i < total; i++) {
            TrPageSlice sl = slices.get(i);
            html.append("<section class=\"md-tr-page md-chap\" id=\"md-tr-page-").append(i)
                .append("\" data-tr-page=\"").append(i).append("\" data-chap=\"").append(sl.chapIdx).append("\">");
            String ready = completedMap.get(i);
            if (ready != null) {
                html.append(ready);
            } else {
                String safeTitle = TextUtils.isEmpty(sl.title) ? ("صفحة " + (i + 1)) : escapeHtml(sl.title);
                html.append("<div class=\"md-tr-head\"><span>").append(safeTitle).append("</span><span>")
                    .append(i + 1).append(" / ").append(total).append("</span></div>")
                    .append("<div class=\"md-tr-pending\">جاري استكمال ترجمة هذه الصفحة تلقائياً في الخلفية...</div>");
            }
            html.append("</section>");
        }
        html.append("</body></html>");
        try (FileOutputStream fos = new FileOutputStream(outFile)) {
            fos.write(html.toString().getBytes(StandardCharsets.UTF_8));
        }
    }

    private String resolveTrSliceSource(TrPageSlice sl, SimplePdfTextExtractor pdfExt) {
        if (sl.sourceText != null) return sl.sourceText;
        if (pdfExt != null && sl.chapIdx >= 0) {
            try {
                return pdfExt.extractPageText(sl.chapIdx);
            } catch (Exception ignored) { }
        }
        return "";
    }

    private void translateWholeBook(final String langCode) {
        if (isScribdStream && epubWeb != null && !showingTranslatedBook) {
            Toast.makeText(this, "جاري استخراج صفحات Scribd للترجمة...", Toast.LENGTH_SHORT).show();
            epubWeb.evaluateJavascript("window._mdExtractScribdPages&&window._mdExtractScribdPages();", raw -> {
                List<TrPageSlice> scribdSlices = new ArrayList<>();
                try {
                    String decoded = jsonDecodeJsResult(raw);
                    if (!TextUtils.isEmpty(decoded) && decoded.startsWith("[")) {
                        JSONArray arr = new JSONArray(decoded);
                        for (int i = 0; i < arr.length(); i++) {
                            String txt = arr.optString(i, "").trim();
                            if (!txt.isEmpty()) {
                                scribdSlices.add(new TrPageSlice("صفحة " + (scribdSlices.size() + 1), txt, scribdSlices.size()));
                            }
                        }
                    }
                } catch (Exception ignored) { }
                if (scribdSlices.isEmpty()) {
                    epubWeb.evaluateJavascript("window._mdGetVisibleText&&window._mdGetVisibleText();", vRaw -> {
                        String vis = jsonDecodeJsResult(vRaw).trim();
                        if (vis.isEmpty()) {
                            Toast.makeText(this, "مرّر الصفحات لتحميل النص من Scribd أولاً ثم أعد المحاولة", Toast.LENGTH_LONG).show();
                            return;
                        }
                        List<TrPageSlice> fallback = new ArrayList<>();
                        sliceTextToPages("صفحات Scribd المحمّلة", vis, 0, 1750, fallback);
                        startProgressiveTranslation(langCode, fallback, 0);
                    });
                    return;
                }
                int start = Math.max(0, Math.min(scribdSlices.size() - 1, webCurrentPage));
                startProgressiveTranslation(langCode, scribdSlices, start);
            });
            return;
        }
        startProgressiveTranslation(langCode, null, -1);
    }

    private void startProgressiveTranslation(final String langCode, final List<TrPageSlice> presetSlices, final int presetStartIdx) {
        final int sessionId = trSessionSeq.incrementAndGet();
        final AtomicBoolean cancelFlag = new AtomicBoolean(false);
        trActiveLang = langCode;
        priorityTrPage = -1;

        LinearLayout progWrap = new LinearLayout(this);
        progWrap.setOrientation(LinearLayout.VERTICAL);
        progWrap.setPadding(dp(20), dp(14), dp(20), dp(10));
        final TextView statusTv = new TextView(this);
        statusTv.setText("جاري ترجمة الصفحة الأولى بأسلوب أدبي احترافي إلى " + ReaderTranslator.langDisplayName(langCode) + "...");
        statusTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        progWrap.addView(statusTv);

        final ProgressBar pb = new ProgressBar(this);
        LinearLayout.LayoutParams pblp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        pblp.gravity = Gravity.CENTER_HORIZONTAL;
        pblp.topMargin = dp(12);
        progWrap.addView(pb, pblp);

        final AlertDialog dlg = new AlertDialog.Builder(this)
                .setTitle("الترجمة الفورية الاحترافية")
                .setView(progWrap)
                .setCancelable(false)
                .setNegativeButton("إلغاء", (d, w) -> {
                    cancelFlag.set(true);
                    if (trSessionSeq.get() == sessionId) trSessionSeq.incrementAndGet();
                })
                .create();
        dlg.show();

        translatePool.execute(() -> {
            SimplePdfTextExtractor pdfExt = null;
            try {
                if (trSessionSeq.get() != sessionId || cancelFlag.get()) return;
                List<TrPageSlice> slices = new ArrayList<>();
                int startIdx = Math.max(0, presetStartIdx);

                if (presetSlices != null && !presetSlices.isEmpty()) {
                    slices.addAll(presetSlices);
                    startIdx = Math.max(0, Math.min(slices.size() - 1, presetStartIdx));
                } else if (bookKind == KIND_WEB) {
                    if (workDir == null || chapters.isEmpty()) {
                        throw new Exception("لا توجد فصول جاهزة للترجمة");
                    }
                    startIdx = 0;
                    for (int i = 0; i < chapters.size(); i++) {
                        if (trSessionSeq.get() != sessionId || cancelFlag.get()) throw new InterruptedException("cancelled");
                        if (i == currentChapter) startIdx = slices.size();
                        ChapterEntry ch = chapters.get(i);
                        File cf = new File(workDir, ch.filePath);
                        if (!cf.exists()) continue;
                        String rawHtml = readFileUtf8(cf);
                        String plain = android.text.Html.fromHtml(
                                rawHtml.replaceAll("(?is)<(script|style|head)[^>]*>.*?</\\1>", " "),
                                android.text.Html.FROM_HTML_MODE_LEGACY).toString().trim();
                        if (plain.isEmpty()) continue;
                        sliceTextToPages(ch.title, plain, i, 1750, slices);
                    }
                    if (slices.isEmpty()) throw new Exception("لم يتم العثور على نص رقمي قابل للترجمة");
                    startIdx = Math.max(0, Math.min(slices.size() - 1, startIdx));
                } else if (bookKind == KIND_PDF) {
                    pdfExt = getOrBuildPdfExtractor();
                    int total = Math.max(pdfPageCount, pdfExt.getPageCount());
                    if (total <= 0) throw new Exception("تعذر قراءة صفحات ملف PDF");
                    int firstCheck = Math.max(0, Math.min(total - 1, currentPdfPage));
                    boolean hasTextSample = !pdfExt.extractPageText(firstCheck).trim().isEmpty();
                    if (!hasTextSample) {
                        for (int p = 0; p < Math.min(total, 10); p++) {
                            if (!pdfExt.extractPageText(p).trim().isEmpty()) {
                                hasTextSample = true;
                                break;
                            }
                        }
                    }
                    if (!hasTextSample) {
                        for (int p = Math.max(0, firstCheck - 2); p <= Math.min(total - 1, firstCheck + 4); p++) {
                            if (!pdfExt.extractPageText(p).trim().isEmpty()) {
                                hasTextSample = true;
                                break;
                            }
                        }
                    }
                    if (!hasTextSample) {
                        throw new Exception("هذا الـ PDF ممسوح ضوئياً كصور ولا يحتوي على نص رقمي قابل للترجمة");
                    }
                    for (int p = 0; p < total; p++) {
                        slices.add(new TrPageSlice("صفحة " + (p + 1), null, p));
                    }
                    startIdx = firstCheck;
                } else {
                    throw new Exception("صيغة هذا الملف لا تدعم استخراج النص للترجمة");
                }

                final int totalPages = slices.size();
                final int openIdx = startIdx;
                trCompletedHtml.clear();
                trSourcePages.clear();
                trSourcePages.addAll(slices);

                String firstSrc = resolveTrSliceSource(slices.get(openIdx), pdfExt).trim();
                String firstTrBody;
                if (firstSrc.isEmpty()) {
                    firstTrBody = "— صفحة مصورة بدون نص رقمي —";
                } else {
                    firstTrBody = ReaderTranslator.translate(firstSrc, langCode, null, cancelFlag);
                }
                trCompletedHtml.put(openIdx, buildTrPageInnerHtml(openIdx, totalPages, slices.get(openIdx).title, firstTrBody));

                // If opening page on PDF is an empty cover image, also translate the first nearby text page before opening
                int initialDone = 1;
                if (firstSrc.isEmpty() && totalPages > 1) {
                    for (int probe = 0; probe < Math.min(totalPages, openIdx + 6); probe++) {
                        if (probe == openIdx) continue;
                        String pSrc = resolveTrSliceSource(slices.get(probe), pdfExt).trim();
                        if (!pSrc.isEmpty()) {
                            String pTr = ReaderTranslator.translate(pSrc, langCode, null, cancelFlag);
                            trCompletedHtml.put(probe, buildTrPageInnerHtml(probe, totalPages, slices.get(probe).title, pTr));
                            initialDone++;
                            break;
                        }
                    }
                }

                if (trSessionSeq.get() != sessionId || cancelFlag.get()) throw new InterruptedException("cancelled");

                File targetDir = workDir != null ? workDir : new File(getCacheDir(), "tr_" + bookKey);
                if (!targetDir.exists()) targetDir.mkdirs();
                final File outHtml = new File(targetDir, "trans_live_" + langCode + ".html");
                writeLiveTranslatedHtmlFile(outHtml, slices, trCompletedHtml);
                translatedFlowFile = outHtml;

                final int readyOnOpen = initialDone;
                ui.post(() -> {
                    if (dlg.isShowing()) dlg.dismiss();
                    if (trSessionSeq.get() != sessionId || isFinishing() || isDestroyed()) return;
                    if (bookKind == KIND_PDF) {
                        ensureTranslatedWebView();
                        if (zoomHost != null) zoomHost.setVisibility(View.GONE);
                        if (pdfList != null) pdfList.setVisibility(View.GONE);
                        epubWeb.setVisibility(View.VISIBLE);
                        pdfWasSwitchedToTranslatedWeb = true;
                        extraBtn.setText("PDF الأصلي");
                        if (hlModeBtn != null) hlModeBtn.setVisibility(View.GONE);
                    }
                    if (epubWeb != null) {
                        showingTranslatedBook = true;
                        translateBtn.setText("الأصل");
                        trTargetStartPage = openIdx;
                        webChapterReady = false;
                        pendingRestoreScrollPct = 0f;
                        webTotalPages = totalPages;
                        webCurrentPage = openIdx;
                        pageSeek.setMax(Math.max(1, totalPages - 1));
                        pageSeek.setProgress(openIdx);
                        updatePageLabel(openIdx, totalPages);
                        if (trLiveBannerTv != null) {
                            trLiveBannerTv.setText(totalPages > 1
                                    ? ("ترجمة حية: " + readyOnOpen + " / " + totalPages + " صفحة — باقي الصفحات تُترجم في الخلفية")
                                    : "تمت ترجمة الصفحة بنجاح");
                            trLiveBannerTv.setVisibility(View.VISIBLE);
                        }
                        epubWeb.loadUrl("file://" + outHtml.getAbsolutePath());
                    }
                });

                // Background sequential loop with immediate priority for whichever page the user views
                int doneCnt = initialDone;
                int cursor = (openIdx + 1) % totalPages;
                while (doneCnt < totalPages) {
                    if (trSessionSeq.get() != sessionId || cancelFlag.get() || isFinishing() || isDestroyed()) break;
                    int nextIdx = -1;
                    int pref = priorityTrPage;
                    if (pref >= 0 && pref < totalPages && !trCompletedHtml.containsKey(pref)) {
                        nextIdx = pref;
                    } else {
                        for (int step = 0; step < totalPages; step++) {
                            int cand = (cursor + step) % totalPages;
                            if (!trCompletedHtml.containsKey(cand)) {
                                nextIdx = cand;
                                cursor = (cand + 1) % totalPages;
                                break;
                            }
                        }
                    }
                    if (nextIdx < 0) break;

                    TrPageSlice slice = slices.get(nextIdx);
                    String src = resolveTrSliceSource(slice, pdfExt).trim();
                    String trText;
                    if (src.isEmpty()) {
                        trText = "— صفحة خالية من النص الرقمي —";
                    } else {
                        try {
                            trText = ReaderTranslator.translate(src, langCode, null, cancelFlag);
                        } catch (Exception firstErr) {
                            if (trSessionSeq.get() != sessionId || cancelFlag.get()) break;
                            try { Thread.sleep(380); } catch (InterruptedException ignored) { break; }
                            try {
                                trText = ReaderTranslator.translate(src, langCode, null, cancelFlag);
                            } catch (Exception secondErr) {
                                trText = "تعذر الاتصال بترجمة هذه الصفحة مؤقتاً (" + (nextIdx + 1) + ").";
                            }
                        }
                    }
                    if (trSessionSeq.get() != sessionId || cancelFlag.get()) break;

                    final int donePageIdx = nextIdx;
                    final String innerHtml = buildTrPageInnerHtml(nextIdx, totalPages, slice.title, trText);
                    trCompletedHtml.put(donePageIdx, innerHtml);
                    doneCnt++;
                    final int doneNow = doneCnt;

                    if (doneNow % 6 == 0 || doneNow >= totalPages) {
                        try { writeLiveTranslatedHtmlFile(outHtml, slices, trCompletedHtml); } catch (Exception ignored) { }
                    }

                    ui.post(() -> {
                        if (trSessionSeq.get() != sessionId || !showingTranslatedBook || epubWeb == null || isFinishing() || isDestroyed()) return;
                        epubWeb.evaluateJavascript("window._mdInjectTrPage&&window._mdInjectTrPage(" + donePageIdx + "," + JSONObject.quote(innerHtml) + ");", null);
                        if (trLiveBannerTv != null) {
                            if (doneNow < totalPages) {
                                int pct = Math.max(1, Math.min(99, Math.round((doneNow * 100f) / totalPages)));
                                trLiveBannerTv.setText("ترجمة بالخلفية: " + doneNow + " / " + totalPages + " صفحة (" + pct + "%)");
                                trLiveBannerTv.setVisibility(View.VISIBLE);
                            } else {
                                trLiveBannerTv.setText("اكتملت ترجمة الكتاب بالكامل (" + totalPages + " صفحة)");
                                trLiveBannerTv.setVisibility(View.VISIBLE);
                                ui.postDelayed(() -> {
                                    if (trSessionSeq.get() == sessionId && trLiveBannerTv != null) {
                                        trLiveBannerTv.setVisibility(View.GONE);
                                    }
                                }, 3500);
                            }
                        }
                    });

                    if (doneCnt < totalPages) {
                        try { Thread.sleep(110); } catch (InterruptedException ie) { break; }
                    }
                }
            } catch (InterruptedException ie) {
                ui.post(() -> {
                    if (dlg.isShowing()) dlg.dismiss();
                    Toast.makeText(this, "تم إلغاء ترجمة الكتاب", Toast.LENGTH_SHORT).show();
                });
            } catch (Exception e) {
                ui.post(() -> {
                    if (dlg.isShowing()) dlg.dismiss();
                    Toast.makeText(this, e.getMessage() != null ? e.getMessage() : "فشلت ترجمة الكتاب", Toast.LENGTH_LONG).show();
                });
            }
        });
    }

    private void restoreOriginalWebBook() {
        trSessionSeq.incrementAndGet();
        showingTranslatedBook = false;
        trSourcePages.clear();
        trCompletedHtml.clear();
        trTargetStartPage = -1;
        priorityTrPage = -1;
        if (trLiveBannerTv != null) trLiveBannerTv.setVisibility(View.GONE);
        translateBtn.setText("ترجمة");
        if (bookKind == KIND_PDF && pdfWasSwitchedToTranslatedWeb) {
            pdfWasSwitchedToTranslatedWeb = false;
            if (epubWeb != null) epubWeb.setVisibility(View.GONE);
            if (zoomHost != null) zoomHost.setVisibility(View.VISIBLE);
            if (pdfList != null) pdfList.setVisibility(View.VISIBLE);
            if (extraBtn != null) extraBtn.setText("تكبير");
            if (hlModeBtn != null) hlModeBtn.setVisibility(View.VISIBLE);
            pageSeek.setMax(Math.max(1, pdfPageCount - 1));
            pageSeek.setProgress(Math.max(0, Math.min(pdfPageCount - 1, currentPdfPage)));
            updatePageLabel(currentPdfPage, pdfPageCount);
            updateBookmarkBtnState();
            Toast.makeText(this, "تمت العودة إلى ملف PDF الأصلي", Toast.LENGTH_SHORT).show();
            return;
        }
        if (epubWeb != null) epubWeb.setVisibility(View.VISIBLE);
        webChapterReady = false;
        if (isWebStream && !webStreamUrl.isEmpty()) {
            epubWeb.loadUrl(webStreamUrl);
        } else if (isScribdStream && !chapters.isEmpty()) {
            if (extraBtn != null) extraBtn.setText(Math.round((fontSizePx / 19.0f) * 100f) + "%");
            epubWeb.loadUrl("https://www.scribd.com/embeds/" + chapters.get(0).filePath + "/content?start_page=1&view_mode=scroll&access_key=key-fFexxf7r1bzEfWu3HKwf");
        } else if (continuousFlow && continuousFlowFile != null && continuousFlowFile.exists()) {
            epubWeb.loadUrl("file://" + continuousFlowFile.getAbsolutePath());
        } else {
            loadWebChapter(currentChapter);
        }
        Toast.makeText(this, "تمت استعادة النص الأصلي للكتاب", Toast.LENGTH_SHORT).show();
    }

    private void showTranslatedTextSheet(final String sheetTitle, final String origText, final String initialTrText, final String initialLang, final boolean allowNote) {
        final String[] curLang = {initialLang};
        final String[] curTr = {initialTrText};

        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setPadding(dp(16), dp(12), dp(16), dp(10));

        // Quick 4-language switcher bar right inside the result sheet
        LinearLayout swRow = new LinearLayout(this);
        swRow.setOrientation(LinearLayout.HORIZONTAL);
        TextView[] swBtns = new TextView[ReaderTranslator.PRIMARY_LANGS.length];

        ScrollView sv = new ScrollView(this);
        LinearLayout contentCol = new LinearLayout(this);
        contentCol.setOrientation(LinearLayout.VERTICAL);

        final TextView bodyTv = new TextView(this);
        bodyTv.setTextIsSelectable(true);
        bodyTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f);
        bodyTv.setLineSpacing(dp(4), 1.25f);
        bodyTv.setPadding(dp(10), dp(10), dp(10), dp(10));
        bodyTv.setTextColor(readMode == MODE_DARK ? Color.parseColor("#dedad0") : Color.parseColor("#1E293B"));
        bodyTv.setBackgroundColor(readMode == MODE_DARK ? Color.parseColor("#141517") : (readMode == MODE_SEPIA ? Color.parseColor("#FAF4E8") : Color.parseColor("#F8FAFC")));

        Runnable refreshView = () -> {
            boolean rtl = ReaderTranslator.isRtl(curLang[0]);
            bodyTv.setGravity(rtl ? Gravity.RIGHT : Gravity.LEFT);
            bodyTv.setText(curTr[0]);
        };
        refreshView.run();

        for (int i = 0; i < ReaderTranslator.PRIMARY_LANGS.length; i++) {
            final String cCode = ReaderTranslator.PRIMARY_LANGS[i][0];
            final String cLbl = ReaderTranslator.PRIMARY_LANGS[i][1];
            TextView tv = new TextView(this);
            tv.setText(cLbl);
            tv.setGravity(Gravity.CENTER);
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f);
            tv.setTypeface(null, Typeface.BOLD);
            tv.setPadding(dp(4), dp(8), dp(4), dp(8));
            applyChoiceStyle(tv, cCode.equalsIgnoreCase(curLang[0]));
            tv.setOnClickListener(v -> {
                String srcToTr = !TextUtils.isEmpty(origText) ? origText : curTr[0];
                curLang[0] = cCode;
                targetTranslateLang = cCode;
                prefs.edit().putString("tr_target_lang", cCode).apply();
                for (int j = 0; j < swBtns.length; j++) {
                    applyChoiceStyle(swBtns[j], ReaderTranslator.PRIMARY_LANGS[j][0].equalsIgnoreCase(cCode));
                }
                bodyTv.setText("جاري الترجمة إلى " + cLbl + "...");
                translatePool.execute(() -> {
                    try {
                        String nextTr = ReaderTranslator.translate(srcToTr, cCode, null, null);
                        curTr[0] = nextTr;
                        ui.post(refreshView);
                    } catch (Exception e) {
                        ui.post(() -> bodyTv.setText("تعذر التبديل: " + e.getMessage()));
                    }
                });
            });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            lp.setMarginEnd(dp(4));
            swRow.addView(tv, lp);
            swBtns[i] = tv;
        }
        wrap.addView(swRow);

        if (!TextUtils.isEmpty(origText) && origText.length() <= 320) {
            TextView origTv = new TextView(this);
            origTv.setText("الأصل: " + origText);
            origTv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            origTv.setTextColor(Color.parseColor("#64748b"));
            origTv.setPadding(dp(4), dp(8), dp(4), dp(6));
            contentCol.addView(origTv);
        }
        contentCol.addView(bodyTv);
        sv.addView(contentCol);
        LinearLayout.LayoutParams svLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(320));
        svLp.topMargin = dp(8);
        wrap.addView(sv, svLp);

        AlertDialog.Builder b = new AlertDialog.Builder(this)
                .setTitle(sheetTitle)
                .setView(wrap)
                .setPositiveButton("نسخ الترجمة", (d, w) -> {
                    ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("Midad Translation", curTr[0]));
                        Toast.makeText(this, "تم نسخ الترجمة", Toast.LENGTH_SHORT).show();
                    }
                })
                .setNegativeButton("إغلاق", null);
        if (allowNote && !TextUtils.isEmpty(origText)) {
            b.setNeutralButton("+ حفظ كملاحظة", (d, w) -> saveWebHighlight(
                    "whl_tr_" + System.currentTimeMillis(),
                    currentChapter,
                    origText.length() > 140 ? origText.substring(0, 140) : origText,
                    "", "", "#93c5fd", curTr[0]));
        } else if (!allowNote && !showingTranslatedBook) {
            b.setNeutralButton("ترجمة الكتاب بالكامل", (d, w) -> translateWholeBook(curLang[0]));
        }
        b.show();
    }

    private void showError(String msg) {
        loadingTv.setText(msg);
        loadingTv.setTextColor(Color.parseColor("#fca5a5"));
        loadingTv.setVisibility(View.VISIBLE);
        loadingTv.setOnClickListener(v -> finish());
        Toast.makeText(this, "ملف الكتاب غير موجود أو تعذر فتحه", Toast.LENGTH_SHORT).show();
    }

    private void saveProgress() {
        if (prefs == null || TextUtils.isEmpty(bookKey)) return;
        SharedPreferences.Editor ed = prefs.edit();
        if (bookKind == KIND_WEB) {
            ed.putInt("chap_" + bookKey, currentChapter);
            ed.putFloat("scrollPct_" + bookKey, currentScrollPct);
        } else {
            ed.putInt("page_" + bookKey, currentPdfPage);
            if (pdfList != null && pdfList.getChildCount() > 0) {
                View first = pdfList.getChildAt(0);
                if (first != null) ed.putInt("pageY_" + bookKey, first.getTop());
            }
        }
        if (currentPdfPage > 0 || currentChapter > 0 || currentScrollPct > 0.01f || isScribdStream || isWebtoonMode) {
            ed.putLong("lastReadAt_" + bookKey, System.currentTimeMillis());
        }
        ed.apply();
        updateTelemetrySnapshot(true);
    }

    private void updateTelemetrySnapshot(boolean touchTimestamp) {
        if (prefs == null || TextUtils.isEmpty(bookKey)) return;
        try {
            int curPage = 1;
            int totPages = 1;
            float pct = 0f;
            if (bookKind == KIND_WEB) {
                if (chapters.size() > 1) {
                    totPages = Math.max(chapters.size() * 12, webTotalPages);
                    float rawFrac = (currentChapter + Math.min(1f, Math.max(0f, currentScrollPct))) / (float) chapters.size();
                    pct = Math.max(0f, Math.min(1f, rawFrac));
                    curPage = Math.max(1, Math.round(pct * totPages));
                } else {
                    totPages = Math.max(1, webTotalPages);
                    curPage = totPages > 1 ? Math.max(1, Math.min(totPages, webCurrentPage + 1))
                            : Math.max(1, Math.round(Math.max(0f, currentScrollPct) * 100f));
                    float frac = totPages > 1 ? ((float) curPage / (float) totPages) : Math.max(0f, currentScrollPct);
                    pct = Math.max(0f, Math.min(1f, Math.max(frac, currentScrollPct)));
                }
            } else {
                totPages = Math.max(1, pdfPageCount);
                curPage = Math.max(1, Math.min(totPages, currentPdfPage + 1));
                pct = totPages <= 1 ? (currentPdfPage > 0 ? 1f : 0f) : Math.max(0f, Math.min(1f, (float) curPage / (float) totPages));
            }
            String mapKey = !TextUtils.isEmpty(bookUriStr) ? bookUriStr : ("k:" + bookKey);
            String raw = prefs.getString("telemetry_map", "{}");
            JSONObject map = new JSONObject(raw);
            JSONObject entry = map.optJSONObject(mapKey);
            if (entry == null) entry = new JSONObject();
            long now = System.currentTimeMillis();
            if (!entry.has("firstReadAt") || entry.optLong("firstReadAt", 0L) <= 0L) {
                entry.put("firstReadAt", now);
            }
            int prevMaxPage = entry.optInt("maxPage", 0);
            double prevMaxPct = entry.optDouble("maxPct", 0.0);
            entry.put("uri", bookUriStr == null ? "" : bookUriStr);
            entry.put("title", bookTitle == null ? (bookName == null ? "" : bookName) : bookTitle);
            entry.put("bookKey", bookKey);
            entry.put("page", curPage);
            entry.put("totalPages", totPages);
            entry.put("maxPage", Math.max(prevMaxPage, curPage));
            entry.put("pct", Math.round(pct * 1000.0) / 1000.0);
            entry.put("maxPct", Math.round(Math.max(prevMaxPct, (double) pct) * 1000.0) / 1000.0);
            entry.put("bmCount", bookmarksArr.length());
            entry.put("hlCount", highlightsArr.length());
            if (touchTimestamp || !entry.has("lastReadAt")) {
                entry.put("lastReadAt", now);
            }
            map.put(mapKey, entry);
            prefs.edit().putString("telemetry_map", map.toString()).apply();
            if (touchTimestamp && curPage > 0) {
                recordHabitProgress(curPage, totPages);
            }
        } catch (Throwable ignored) { }
    }

    private void recordHabitProgress(int curPage, int totPages) {
        try {
            boolean firstInSession = sessionReadPages.isEmpty();
            boolean isNewPage = sessionReadPages.add(curPage);
            SharedPreferences hb = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE);
            String today = ReadingReminderReceiver.todayDateKey();
            String prevDate = hb.getString("today_date", "");
            int prevPages = today.equals(prevDate) ? hb.getInt("today_pages", 0) : 0;
            int nextPages = prevPages + (!firstInSession && isNewPage ? 1 : 0);
            SharedPreferences.Editor ed = hb.edit();
            ed.putString("today_date", today);
            ed.putInt("today_pages", nextPages);
            if (!firstInSession && isNewPage) {
                ed.putString("last_read_date", today);
            }
            String t = bookTitle == null || bookTitle.isEmpty() ? (bookName == null ? "" : bookName) : bookTitle;
            if (!t.isEmpty()) ed.putString("last_book_title", t);
            ed.putInt("last_book_page", curPage);
            ed.putInt("last_book_total", Math.max(1, totPages));
            ed.apply();
            if (!firstInSession && isNewPage) {
                ReadingStreakWidgetProvider.updateAllWidgets(this);
            }
        } catch (Throwable ignored) { }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applyResponsiveBarSizing(newConfig);
        applyImmersiveFullscreen();
        if (pendingOrientSync != null) {
            ui.removeCallbacks(pendingOrientSync);
            pendingOrientSync = null;
        }
        if (root != null) root.requestLayout();
        final int targetPage = (pdfList != null && pdfList.getCount() > 0)
                ? Math.max(0, pdfList.getFirstVisiblePosition())
                : Math.max(0, currentPdfPage);
        View firstChild = (pdfList != null && pdfList.getChildCount() > 0) ? pdfList.getChildAt(0) : null;
        final float topRatio = (firstChild != null && firstChild.getHeight() > 0)
                ? ((float) firstChild.getTop() / (float) firstChild.getHeight())
                : 0f;
        final float targetScrollPct = Math.max(0f, currentScrollPct);
        final AtomicBoolean ran = new AtomicBoolean(false);
        if (isWebDisplaying() && epubWeb != null) {
            epubWeb.requestLayout();
            pendingOrientSync = () -> {
                if (!ran.compareAndSet(false, true)) return;
                if (epubWeb == null || isFinishing() || isDestroyed()) return;
                injectEpubTheme();
                String js = "(function(){requestAnimationFrame(function(){"
                        + "var el=document.querySelector('.document_scroller')||document.scrollingElement||document.documentElement;"
                        + "var mx=Math.max(0,(el.scrollHeight||0)-(el.clientHeight||window.innerHeight||0));"
                        + "if(mx>0&&" + targetScrollPct + ">0.01){"
                        + "  if(el===document.scrollingElement||el===document.documentElement)window.scrollTo(0,Math.round(" + targetScrollPct + "*mx));"
                        + "  else el.scrollTop=Math.round(" + targetScrollPct + "*mx);"
                        + "}"
                        + "if(window._mdReportMetrics)window._mdReportMetrics();"
                        + "});})();";
                epubWeb.evaluateJavascript(js, null);
            };
            epubWeb.getViewTreeObserver().addOnGlobalLayoutListener(new android.view.ViewTreeObserver.OnGlobalLayoutListener() {
                @Override
                public void onGlobalLayout() {
                    if (epubWeb != null) {
                        epubWeb.getViewTreeObserver().removeOnGlobalLayoutListener(this);
                    }
                    if (pendingOrientSync != null) {
                        ui.removeCallbacks(pendingOrientSync);
                        pendingOrientSync.run();
                    }
                }
            });
            ui.postDelayed(pendingOrientSync, 75);
        } else if ((bookKind == KIND_PDF || bookKind == KIND_CBZ) && pdfList != null) {
            if (zoomHost != null) zoomHost.requestLayout();
            pdfList.requestLayout();
            pendingOrientSync = () -> {
                if (!ran.compareAndSet(false, true)) return;
                if (pdfList == null || isFinishing() || isDestroyed()) return;
                applyPdfListPadding();
                if (zoomHost != null) zoomHost.onOrientationChangedLayout();
                if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                if (targetPage < pdfPageCount) {
                    int padLR = pdfList.getPaddingLeft() + pdfList.getPaddingRight();
                    int viewW = Math.max(dp(240), (pdfList.getWidth() > padLR ? pdfList.getWidth() : getResources().getDisplayMetrics().widthPixels) - padLR);
                    int estItemH = Math.max(dp(240), (int) (viewW * pdfAspectRatio));
                    int restoredTop = Math.round(topRatio * estItemH);
                    pdfList.setSelectionFromTop(targetPage, restoredTop);
                }
                if (bookKind == KIND_PDF) {
                    int padLR = pdfList.getPaddingLeft() + pdfList.getPaddingRight();
                    final int newScreenW = Math.max(640, (pdfList.getWidth() > padLR ? pdfList.getWidth() : getResources().getDisplayMetrics().widthPixels) - padLR);
                    final int targetBmpW = Math.min(1800, newScreenW);
                    renderPool.execute(() -> {
                        Bitmap curMain = pageCache.get(targetPage);
                        if (curMain == null || Math.abs(curMain.getWidth() - targetBmpW) > 160) {
                            pageCache.remove(targetPage);
                            renderPdfPage(targetPage);
                            ui.post(() -> {
                                if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                            });
                        }
                        int[] neighbors = new int[]{targetPage + 1, targetPage - 1};
                        boolean nUpdated = false;
                        for (int p : neighbors) {
                            if (p < 0 || p >= pdfPageCount) continue;
                            Bitmap cur = pageCache.get(p);
                            if (cur == null || Math.abs(cur.getWidth() - targetBmpW) > 160) {
                                pageCache.remove(p);
                                renderPdfPage(p);
                                nUpdated = true;
                            }
                        }
                        if (nUpdated) {
                            ui.post(() -> {
                                if (pdfAdapter != null) pdfAdapter.notifyDataSetChanged();
                            });
                        }
                    });
                }
            };
            pdfList.getViewTreeObserver().addOnGlobalLayoutListener(new android.view.ViewTreeObserver.OnGlobalLayoutListener() {
                @Override
                public void onGlobalLayout() {
                    if (pdfList != null) {
                        pdfList.getViewTreeObserver().removeOnGlobalLayoutListener(this);
                    }
                    if (pendingOrientSync != null) {
                        ui.removeCallbacks(pendingOrientSync);
                        pendingOrientSync.run();
                    }
                }
            });
            ui.postDelayed(pendingOrientSync, 55);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyImmersiveFullscreen();
    }

    @Override
    protected void onResume() {
        super.onResume();
        applyImmersiveFullscreen();
    }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    @Override
    public void finish() {
        super.finish();
        overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
    }

    @Override
    protected void onPause() {
        saveProgress();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        trSessionSeq.incrementAndGet();
        saveProgress();
        synchronized (pdfLock) {
            if (pdfRenderer != null) try { pdfRenderer.close(); } catch (Exception ignored) { }
            if (pdfFd != null) try { pdfFd.close(); } catch (Exception ignored) { }
        }
        if (pageCache != null) pageCache.evictAll();
        // Keep extracted workDir cached on disk (up to 6 books) for instant reopen
        if (workDir != null && workDir.exists()) workDir.setLastModified(System.currentTimeMillis());
        renderPool.shutdownNow();
        translatePool.shutdownNow();
        super.onDestroy();
    }
}
