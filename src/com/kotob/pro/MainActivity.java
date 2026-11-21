package com.kotob.pro;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.util.Base64;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsetsController;
import android.view.animation.DecelerateInterpolator;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Queue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Main Activity hosting the tablet-optimized WebView UI and asynchronous Java Bridge (Native)
 * for multi-threaded library search, Cloudflare WebView solving, native downloading, and 1DM+.
 */
public class MainActivity extends Activity {

    private static class CacheEntry {
        final String jsonEnvelope;
        final long ts;
        CacheEntry(String jsonEnvelope) { this.jsonEnvelope = jsonEnvelope; this.ts = System.currentTimeMillis(); }
    }

    private static class SolveTask {
        final String cbId, url, mode, script;
        SolveTask(String cbId, String url, String mode, String script) {
            this.cbId = cbId; this.url = url; this.mode = mode; this.script = script;
        }
    }

    private static final int REQ_PICK_BOOK = 7401;
    private static final int REQ_PICK_FOLDER = 7402;
    private static final int REQ_PICK_AUDIO = 7403;

    private FrameLayout rootBox;
    private WebView web;
    private FrameLayout solverBox;
    private WebView solverRv;
    private TextView solverHint;
    private WebSolver solver;
    private final Queue<SolveTask> solveQueue = new ConcurrentLinkedQueue<>();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile long lastScanTs = 0L;
    private volatile boolean hapticsEnabled = true;
    private final java.util.concurrent.atomic.AtomicInteger orientSeq = new java.util.concurrent.atomic.AtomicInteger(0);
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final ExecutorService coverPool = Executors.newSingleThreadExecutor();
    private final ExecutorService scanPool = Executors.newSingleThreadExecutor();
    private final ExecutorService dbPool = Executors.newSingleThreadExecutor();
    private final AtomicBoolean scanInFlight = new AtomicBoolean(false);
    private final Map<String, String> respStore = new ConcurrentHashMap<>();
    private final Map<String, CacheEntry> httpCache = java.util.Collections.synchronizedMap(
            new LinkedHashMap<String, CacheEntry>(80, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, CacheEntry> eldest) {
                    return size() > 80;
                }
            });

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!VaultStore.init(this)) {
            finishAndRemoveTask();
            return;
        }
        try { WebView.setWebContentsDebuggingEnabled(false); } catch (Throwable ignored) { }
        String initBarHex = "#141517";
        boolean initBarLight = false;
        try {
            SharedPreferences sp = getSharedPreferences("waraq_reader", MODE_PRIVATE);
            hapticsEnabled = sp.getBoolean("haptics_enabled", true);
            initBarHex = sp.getString("sys_bar_hex", "#141517");
            initBarLight = sp.getBoolean("sys_bar_light", false);
        } catch (Exception ignored) { }
        int initColor = Color.parseColor("#141517");
        try { initColor = Color.parseColor(initBarHex); } catch (Exception ignored) { initBarHex = "#141517"; }
        applySystemBarStyle(initBarHex, initBarLight);

        try { Http.userAgent = WebSettings.getDefaultUserAgent(this); } catch (Exception ignored) { }

        getWindow().getDecorView().setBackgroundColor(initColor);
        FrameLayout root = new FrameLayout(this);
        rootBox = root;
        root.setBackgroundColor(initColor);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setBackgroundColor(initColor);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                if (u.startsWith("file:///android_asset/")) {
                    byte[] data = VaultStore.getAsset(u);
                    if (data != null) {
                        int qIdx = u.indexOf('?');
                        int hIdx = u.indexOf('#');
                        int cut = (qIdx >= 0 && hIdx >= 0) ? Math.min(qIdx, hIdx) : Math.max(qIdx, hIdx);
                        String clean = (cut >= 0 ? u.substring(0, cut) : u).toLowerCase(Locale.US);
                        String mime = "application/octet-stream";
                        String enc = "UTF-8";
                        if (clean.endsWith(".html")) mime = "text/html";
                        else if (clean.endsWith(".js")) mime = "application/javascript";
                        else if (clean.endsWith(".css")) mime = "text/css";
                        else if (clean.endsWith(".json")) mime = "application/json";
                        else if (clean.endsWith(".svg")) mime = "image/svg+xml";
                        else if (clean.endsWith(".png")) { mime = "image/png"; enc = null; }
                        else if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) { mime = "image/jpeg"; enc = null; }
                        else if (clean.endsWith(".webp")) { mime = "image/webp"; enc = null; }
                        Map<String, String> hdr = new HashMap<>();
                        hdr.put("Cache-Control", "no-store, no-cache, must-revalidate");
                        hdr.put("Pragma", "no-cache");
                        return new WebResourceResponse(mime, enc, 200, "OK", hdr, new ByteArrayInputStream(data));
                    }
                    return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, new ByteArrayInputStream(new byte[0]));
                }
                WebResourceResponse proxied = Http.interceptRefererImage(u);
                if (proxied != null) return proxied;
                return super.shouldInterceptRequest(view, req);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                if (u.startsWith("file:///android_asset/") || "about:blank".equalsIgnoreCase(u)) return false;
                if (req == null || !req.isForMainFrame() || !req.hasGesture()) return true;
                if (u.startsWith("http://") || u.startsWith("https://")) openExternal(u);
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url != null && (url.startsWith("file:///android_asset/") || "about:blank".equalsIgnoreCase(url))) {
                    return false;
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req != null && req.isForMainFrame()) {
                    ui.postDelayed(() -> {
                        if (web != null && (web.getUrl() == null || !web.getUrl().startsWith("file:///android_asset/"))) {
                            web.loadUrl("file:///android_asset/www/index.html");
                        }
                    }, 350);
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                ui.post(() -> {
                    if (web != null) web.loadUrl("file:///android_asset/www/index.html");
                });
                return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Solver WebView overlay for Cloudflare & JS/timer book hosts
        solverBox = new FrameLayout(this);
        solverBox.setBackgroundColor(Color.parseColor("#141517"));
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);

        LinearLayout hdr = new LinearLayout(this);
        hdr.setOrientation(LinearLayout.HORIZONTAL);
        hdr.setBackgroundColor(Color.parseColor("#1b1c1f"));
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        int hPad = dp(12);
        hdr.setPadding(hPad, dp(10), hPad, dp(10));

        TextView hint = new TextView(this);
        hint.setText("متصفح مداد للتحميل التفاعلي — اضغط زر التحميل أو أكمل التحقق، وسيبدأ التنزيل تلقائياً");
        hint.setTextColor(Color.parseColor("#e2e8f0"));
        hint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        solverHint = hint;
        hdr.addView(hint, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        Button backBtn = new Button(this);
        backBtn.setText("رجوع");
        backBtn.setTextColor(Color.parseColor("#e2e8f0"));
        backBtn.setBackgroundColor(Color.parseColor("#1e293b"));
        int bPad = dp(10);
        backBtn.setPadding(bPad, dp(6), bPad, dp(6));
        LinearLayout.LayoutParams backLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        backLp.setMargins(0, 0, dp(8), 0);
        backBtn.setOnClickListener(v -> {
            if (solver != null && solver.canGoBack()) solver.goBack();
        });
        hdr.addView(backBtn, backLp);

        Button cancel = new Button(this);
        cancel.setText("إلغاء وإغلاق");
        cancel.setTextColor(Color.parseColor("#ffffff"));
        cancel.setBackgroundColor(Color.parseColor("#b91c1c"));
        cancel.setPadding(bPad, dp(6), bPad, dp(6));
        cancel.setOnClickListener(v -> {
            solveQueue.clear();
            solver.cancel();
        });
        hdr.addView(cancel);
        col.addView(hdr, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        solverRv = new WebView(this);
        col.addView(solverRv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        solverBox.addView(col, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        root.addView(solverBox, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        solverBox.setVisibility(View.INVISIBLE);
        solverBox.setAlpha(0f);
        solverBox.setClickable(false);
        solverBox.setFocusable(false);
        solverBox.setTranslationZ(100f);
        solver = new WebSolver(this, solverRv);

        setContentView(root);
        DownloadService.setListener(json -> event("jobs", json));
        AudioPlaybackService.setListener(json -> event("audioState", json));
        web.loadUrl("file:///android_asset/www/index.html");

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 11);
        }
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.READ_EXTERNAL_STORAGE}, 12);
        }
        handleIntent(getIntent());
        ReadingReminderReceiver.scheduleDaily(this);
        ReadingStreakWidgetProvider.updateAllWidgets(this);
        AudiobookWidgetProvider.updateAllWidgets(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleIntent(intent);
    }

    private void handleIntent(Intent i) {
        if (i == null) return;
        String openUri = i.getStringExtra("openUri");
        String fileName = i.getStringExtra("fileName");
        if (openUri != null && !openUri.isEmpty()) {
            BookStorage.openBookUri(this, openUri, fileName);
        }
        String reqTab = i.getStringExtra("tab");
        if ("downloads".equals(reqTab) || "audiobooks".equals(reqTab)) {
            ui.postDelayed(() -> js("window.KTB&&KTB.openTab(" + JSONObject.quote(reqTab) + ")"), 550);
        }
        if (i.getBooleanExtra("openContinue", false)) {
            ui.postDelayed(() -> js("window.dispatchEvent(new CustomEvent('kotob:openContinueReading'))"), 650);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        long now = System.currentTimeMillis();
        if (lastScanTs == 0L) {
            ui.postDelayed(this::refreshDeviceBooksAsync, 1200);
        } else if (now - lastScanTs > 15000L) {
            refreshDeviceBooksAsync();
        }
        if (web != null) {
            try {
                String tJson = getSharedPreferences("waraq_reader", MODE_PRIVATE).getString("telemetry_map", "{}");
                event("readerTelemetry", tJson);
                ReadingStreakWidgetProvider.updateAllWidgets(this);
            } catch (Exception ignored) { }
        }
    }

    @Override
    protected void onDestroy() {
        DownloadService.setListener(null);
        super.onDestroy();
    }

    private void refreshDeviceBooksAsync() {
        if (!scanInFlight.compareAndSet(false, true)) return;
        lastScanTs = System.currentTimeMillis();
        scanPool.execute(() -> {
            try {
                JSONArray found = BookStorage.scanDeviceBooks(MainActivity.this);
                event("deviceBooks", found.toString());
            } catch (Exception ignored) {
            } finally {
                scanInFlight.set(false);
            }
        });
    }

    @Override
    public void onBackPressed() {
        if (solver.isRunning() && solverBox.getVisibility() == View.VISIBLE) {
            if (solver.canGoBack()) {
                solver.goBack();
            } else {
                solveQueue.clear();
                solver.cancel();
            }
            return;
        }
        web.evaluateJavascript("window.KTB?KTB.back():false", v -> {
            if (!"true".equals(v)) MainActivity.super.onBackPressed();
        });
    }

    private void showSolver(boolean full) {
        solverBox.animate().cancel();
        solverBox.setClickable(full);
        solverBox.setFocusable(full);
        if (full) {
            solverBox.setVisibility(View.VISIBLE);
            solverBox.setTranslationY(dp(18));
            solverBox.setAlpha(0f);
            solverBox.bringToFront();
            solverBox.animate().alpha(1f).translationY(0f).setDuration(210).setInterpolator(new DecelerateInterpolator()).start();
            if (solverRv != null) {
                solverRv.setFocusableInTouchMode(true);
                solverRv.requestFocus();
            }
        } else {
            solverBox.setTranslationY(0f);
            solverBox.setVisibility(View.INVISIBLE);
            solverBox.setAlpha(0f);
        }
    }

    private void drainSolveQueue() {
        if (solver.isRunning()) return;
        SolveTask t = solveQueue.poll();
        if (t == null) return;
        if (solverHint != null) {
            solverHint.setText("متصفح مداد للتحميل التفاعلي — اضغط زر التحميل أو أكمل التحقق، وسيبدأ التنزيل تلقائياً");
        }
        solver.run(t.url, t.mode, t.script, new WebSolver.Callback() {
            @Override
            public void onNeedUser(boolean show) { showSolver(show); }

            @Override
            public void onStatus(String text) {
                if (text == null || text.isEmpty()) return;
                String cleanText = text;
                int prepPct = -1;
                int timerSec = 0;
                int sep = cleanText.indexOf("||");
                if (sep >= 0) {
                    String[] parts = cleanText.split("\\|\\|");
                    cleanText = parts[0];
                    if (parts.length > 1) {
                        try { prepPct = Integer.parseInt(parts[1].trim()); } catch (Throwable ignore) {}
                    }
                    if (parts.length > 2) {
                        try { timerSec = Integer.parseInt(parts[2].trim()); } catch (Throwable ignore) {}
                    }
                }
                if (solverHint != null && !cleanText.isEmpty()) solverHint.setText(cleanText);
                try {
                    JSONObject ev = new JSONObject();
                    ev.put("text", cleanText);
                    ev.put("prepPct", prepPct);
                    ev.put("timerSec", timerSec);
                    ev.put("url", t.url != null ? t.url : "");
                    event("solverStatus", ev.toString());
                } catch (Throwable ignore) {}
            }

            @Override
            public void onDone(JSONObject result) {
                respStore.put(t.cbId, result != null ? result.toString() : "{}");
                js("window.KTB&&KTB.cb(" + JSONObject.quote(t.cbId) + ",200)");
                drainSolveQueue();
            }
        });
    }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    void js(final String code) { ui.post(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

    void event(String type, String rawJsonOrStr) {
        js("window.KTB&&KTB.ev(" + JSONObject.quote(type) + "," + rawJsonOrStr + ")");
    }

    void toast(String m) { ui.post(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show()); }

    void openExternal(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(Intent.createChooser(i, "فتح الرابط بـ"));
        } catch (Exception e) {
            toast("تعذر فتح الرابط");
        }
    }

    private void launchInternalReader(String uriStr, String fileName, String title) {
        try {
            String targetUri = uriStr;
            if (targetUri != null && !targetUri.startsWith("scribd://") && !targetUri.startsWith("webreader://") && !BookStorage.uriExists(this, targetUri)) {
                Uri rep = BookStorage.repairBookUri(this, targetUri, fileName, title);
                if (rep != null) targetUri = rep.toString();
            }
            Intent i = new Intent(this, ReaderActivity.class);
            i.putExtra(ReaderActivity.EXTRA_URI, targetUri);
            i.putExtra(ReaderActivity.EXTRA_NAME, fileName != null ? fileName : "");
            i.putExtra(ReaderActivity.EXTRA_TITLE, title != null ? title : "");
            startActivity(i);
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
        } catch (Exception e) {
            toast("تعذر فتح القارئ الداخلي");
        }
    }

    private void applySystemBarStyle(String bgHex, boolean lightIcons) {
        try {
            int color = Color.parseColor(bgHex != null && !bgHex.isEmpty() ? bgHex : "#0f1215");
            Window w = getWindow();
            w.setStatusBarColor(color);
            w.setNavigationBarColor(color);
            View decor = w.getDecorView();
            if (decor != null) decor.setBackgroundColor(color);
            if (rootBox != null) rootBox.setBackgroundColor(color);
            if (web != null) web.setBackgroundColor(color);
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsetsController wic = decor != null ? decor.getWindowInsetsController() : null;
                if (wic != null) {
                    int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    wic.setSystemBarsAppearance(lightIcons ? mask : 0, mask);
                }
            } else if (Build.VERSION.SDK_INT >= 26 && decor != null) {
                int vis = decor.getSystemUiVisibility();
                int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                vis = lightIcons ? (vis | flags) : (vis & ~flags);
                decor.setSystemUiVisibility(vis);
            }
        } catch (Exception ignored) { }
    }

    private void performHapticSafe(String style) {
        if (!hapticsEnabled) return;
        ui.post(() -> {
            try {
                View target = rootBox != null ? rootBox : (getWindow() != null ? getWindow().getDecorView() : null);
                if (target == null) return;
                int code = HapticFeedbackConstants.KEYBOARD_TAP;
                if ("tick".equals(style)) code = HapticFeedbackConstants.CLOCK_TICK;
                else if ("heavy".equals(style)) code = HapticFeedbackConstants.LONG_PRESS;
                else if ("medium".equals(style) && Build.VERSION.SDK_INT >= 23) code = HapticFeedbackConstants.CONTEXT_CLICK;
                target.performHapticFeedback(code, HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING);
            } catch (Exception ignored) { }
        });
    }

    private String resolveDisplayName(Uri uri) {
        String name = null;
        try (Cursor c = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) name = c.getString(0);
        } catch (Exception ignored) { }
        if (name == null || name.trim().isEmpty()) {
            String seg = uri.getLastPathSegment();
            if (seg != null) {
                int idx = seg.lastIndexOf('/');
                name = idx >= 0 ? seg.substring(idx + 1) : seg;
            }
        }
        return name != null && !name.isEmpty() ? name : ("book_" + System.currentTimeMillis() + ".pdf");
    }

    private JSONObject saveLocalBookMeta(Uri uri, String name) {
        try {
            SharedPreferences sp = getSharedPreferences("waraq_local", MODE_PRIVATE);
            JSONArray arr = new JSONArray(sp.getString("books", "[]"));
            String uriStr = uri.toString();
            JSONArray next = new JSONArray();
            JSONObject entry = new JSONObject();
            entry.put("uri", uriStr);
            entry.put("fileName", name);
            String cleanTitle = name.replaceFirst("(?i)\\.(pdf|epub|mobi|prc|azw3|djvu|fb2|cbz|txt|md|html?|xhtml)$", "");
            String extFmt = "pdf";
            int dot = name.lastIndexOf('.');
            if (dot >= 0 && dot < name.length() - 1) extFmt = name.substring(dot + 1).toLowerCase();
            entry.put("title", cleanTitle);
            entry.put("format", extFmt);
            entry.put("addedAt", System.currentTimeMillis());
            next.put(entry);
            for (int i = 0; i < arr.length() && i < 60; i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && !uriStr.equals(o.optString("uri"))) next.put(o);
            }
            sp.edit().putString("books", next.toString()).apply();
            return entry;
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_PICK_BOOK && resultCode == RESULT_OK && data != null) {
            Uri uri = data.getData();
            if (uri != null) {
                try {
                    getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (Exception ignored) { }
                String name = resolveDisplayName(uri);
                JSONObject entry = saveLocalBookMeta(uri, name);
                if (entry != null) event("localBook", entry.toString());
                refreshDeviceBooksAsync();
                launchInternalReader(uri.toString(), name, name.replaceFirst("\\.[^.]+$", ""));
            }
        } else if (requestCode == REQ_PICK_FOLDER && resultCode == RESULT_OK && data != null) {
            Uri treeUri = data.getData();
            if (treeUri != null) {
                try {
                    final int flags = data.getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                    getContentResolver().takePersistableUriPermission(treeUri, flags == 0 ? Intent.FLAG_GRANT_READ_URI_PERMISSION : flags);
                } catch (Exception ignored) { }
                try {
                    SharedPreferences sp = getSharedPreferences("waraq_local", MODE_PRIVATE);
                    JSONArray arr = new JSONArray(sp.getString("treeUris", "[]"));
                    String ts = treeUri.toString();
                    boolean exists = false;
                    for (int i = 0; i < arr.length(); i++) if (ts.equals(arr.optString(i))) exists = true;
                    if (!exists) {
                        arr.put(ts);
                        sp.edit().putString("treeUris", arr.toString()).apply();
                    }
                } catch (Exception ignored) { }
                toast("جاري فحص الكتب داخل المجلد المحدد...");
                refreshDeviceBooksAsync();
            }
        } else if (requestCode == REQ_PICK_AUDIO && resultCode == RESULT_OK && data != null) {
            Uri uri = data.getData();
            if (uri != null) {
                try {
                    getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (Exception ignored) { }
                String name = resolveDisplayName(uri);
                JSONObject obj = new JSONObject();
                try {
                    obj.put("uri", uri.toString());
                    obj.put("fileName", name);
                    obj.put("title", name.replaceFirst("\\.[^.]+$", "").replaceAll("[_•|]+", " ").trim());
                    obj.put("addedAt", System.currentTimeMillis());
                } catch (Exception ignored) { }
                event("pickedAudio", obj.toString());
            }
        }
    }

    public class Bridge {
        @JavascriptInterface
        public void http(final String cbId, final String method, final String url, final String payload, final String headersJson) {
            boolean cacheable = "GET".equalsIgnoreCase(method) && (headersJson == null || headersJson.isEmpty());
            if (cacheable) {
                CacheEntry cached = httpCache.get(url);
                if (cached != null && System.currentTimeMillis() - cached.ts < 8 * 60 * 1000L) {
                    respStore.put(cbId, cached.jsonEnvelope);
                    js("window.KTB&&KTB.cb(" + JSONObject.quote(cbId) + ",200)");
                    return;
                }
            }
            pool.execute(() -> {
                JSONObject env = new JSONObject();
                int code = 0;
                try {
                    Http.Resp r = Http.request(method, url, payload, headersJson);
                    code = r.code;
                    env.put("code", r.code);
                    env.put("finalUrl", r.finalUrl);
                    env.put("contentType", r.contentType);
                    env.put("body", r.body);
                    if (cacheable && code >= 200 && code < 300 && r.body != null && !r.body.isEmpty()) {
                        httpCache.put(url, new CacheEntry(env.toString()));
                    }
                } catch (Exception e) {
                    try {
                        env.put("code", 0);
                        env.put("error", String.valueOf(e.getMessage()));
                        env.put("body", "");
                    } catch (Exception ignored) { }
                }
                respStore.put(cbId, env.toString());
                js("window.KTB&&KTB.cb(" + JSONObject.quote(cbId) + "," + code + ")");
            });
        }

        @JavascriptInterface
        public void solveWeb(final String cbId, final String url, final String mode, final String script) {
            ui.post(() -> {
                solveQueue.add(new SolveTask(cbId, url, mode, script));
                drainSolveQueue();
            });
        }

        @JavascriptInterface
        public void cancelSolve() { ui.post(() -> { solveQueue.clear(); solver.cancel(); }); }

        @JavascriptInterface
        public String takeResp(String cbId) {
            String v = respStore.remove(cbId);
            return v == null ? "{}" : v;
        }

        @JavascriptInterface
        public void clearCache() { httpCache.clear(); }

        @JavascriptInterface
        public void downloadNative(String jobJson) {
            try {
                JSONObject job = new JSONObject(jobJson);
                if (!job.has("id")) job.put("id", "dl_" + System.currentTimeMillis());
                job.put("status", "downloading");
                job.put("percent", -1);
                job.put("createdAt", System.currentTimeMillis());
                DownloadService.enqueue(MainActivity.this, job);
            } catch (Exception e) {
                toast("خطأ في التحميل: " + e.getMessage());
            }
        }

        @JavascriptInterface
        public void cancelDownload(String id) { DownloadService.cancel(MainActivity.this, id); }

        @JavascriptInterface
        public void registerSavedDownload(String jobJson) {
            try {
                JSONObject j = new JSONObject(jobJson);
                DownloadService.registerSavedBook(
                        MainActivity.this,
                        j.optString("id", "dl_" + System.currentTimeMillis()),
                        j.optString("title", "Book"),
                        j.optString("format", "pdf"),
                        j.optString("uri", ""),
                        j.optString("fileName", "book.pdf"),
                        j.optLong("bytes", 0L),
                        j.optString("source", "")
                );
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void removeDownload(String id) { DownloadService.remove(MainActivity.this, id); }

        @JavascriptInterface
        public String getDownloads() { return DownloadService.listJson(MainActivity.this); }

        @JavascriptInterface
        public boolean openBook(String uriStr, String fileName) {
            String low = ((fileName != null ? fileName : "") + " " + (uriStr != null ? uriStr : "")).toLowerCase();
            if (low.contains(".pdf") || low.contains(".epub") || low.contains(".azw3")
                    || low.contains(".mobi") || low.contains(".prc") || low.contains(".fb2")
                    || low.contains(".cbz") || low.contains(".txt") || low.contains(".html")
                    || low.contains(".htm") || low.startsWith("content://media/external/downloads")
                    || low.startsWith("scribd://") || low.startsWith("webreader://")) {
                ui.post(() -> launchInternalReader(uriStr, fileName, fileName));
                return true;
            }
            return openExternalReader(uriStr, fileName);
        }

        @JavascriptInterface
        public boolean openInternalReader(String uriStr, String fileName, String title) {
            if (uriStr == null || uriStr.isEmpty()) return false;
            ui.post(() -> launchInternalReader(uriStr, fileName, title));
            return true;
        }

        @JavascriptInterface
        public boolean openExternalReader(String uriStr, String fileName) {
            boolean ok = BookStorage.openBookUri(MainActivity.this, uriStr, fileName);
            if (!ok) toast("لا يوجد قارئ خارجي مثبت — يمكنك استخدام قارئ مداد الداخلي");
            return ok;
        }

        @JavascriptInterface
        public void pickLocalBook() {
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                    startActivityForResult(i, REQ_PICK_BOOK);
                } catch (Exception e) {
                    toast("تعذر فتح منتقي الملفات");
                }
            });
        }

        @JavascriptInterface
        public boolean hasStorageAccess() {
            return BookStorage.hasFullStorageAccess(MainActivity.this);
        }

        @JavascriptInterface
        public void requestStorageAccess() {
            ui.post(() -> {
                if (Build.VERSION.SDK_INT >= 30) {
                    try {
                        Intent i = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                                Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                        return;
                    } catch (Exception ignored) { }
                    try {
                        startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION));
                    } catch (Exception e) {
                        pickBookFolder();
                    }
                } else {
                    requestPermissions(new String[]{
                            Manifest.permission.READ_EXTERNAL_STORAGE,
                            Manifest.permission.WRITE_EXTERNAL_STORAGE
                    }, 12);
                }
            });
        }

        @JavascriptInterface
        public void pickBookFolder() {
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                    startActivityForResult(i, REQ_PICK_FOLDER);
                } catch (Exception e) {
                    toast("تعذر فتح منتقي المجلدات");
                }
            });
        }

        @JavascriptInterface
        public void scanDeviceBooks() {
            refreshDeviceBooksAsync();
        }

        @JavascriptInterface
        public String getLocalBooks() {
            return getSharedPreferences("waraq_local", MODE_PRIVATE).getString("books", "[]");
        }

        @JavascriptInterface
        public void removeLocalBook(String uriStr) {
            try {
                SharedPreferences sp = getSharedPreferences("waraq_local", MODE_PRIVATE);
                JSONArray arr = new JSONArray(sp.getString("books", "[]"));
                JSONArray next = new JSONArray();
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject o = arr.optJSONObject(i);
                    if (o != null && !uriStr.equals(o.optString("uri"))) next.put(o);
                }
                sp.edit().putString("books", next.toString()).apply();
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public boolean deleteBook(String uriStr, String dlId, String fileName, long sizeBytes, boolean fromDevice) {
            boolean ok = true;
            if (fromDevice) {
                ok = BookStorage.deleteBookFile(MainActivity.this, uriStr);
                if (!ok) {
                    toast("تعذر حذف الملف من الذاكرة (تأكد من صلاحية الوصول للملفات)");
                    return false;
                }
            } else {
                BookStorage.hideDeviceBook(MainActivity.this, uriStr, fileName, sizeBytes);
            }
            if (dlId != null && !dlId.isEmpty()) {
                DownloadService.remove(MainActivity.this, dlId);
            }
            if (uriStr != null && !uriStr.isEmpty()) {
                removeLocalBook(uriStr);
            }
            return true;
        }

        @JavascriptInterface
        public void restoreHiddenBooks() {
            BookStorage.unhideAllDeviceBooks(MainActivity.this);
            refreshDeviceBooksAsync();
        }

        @JavascriptInterface
        public boolean send1DM(String url, String filename, String referer) {
            String ck = Http.safeGetCookie(url);
            boolean sent = OneDM.sendSingle(MainActivity.this, url, filename, referer, ck);
            if (!sent) toast("برنامج 1DM غير مثبت — جاري استخدام التحميل المباشر");
            return sent;
        }

        @JavascriptInterface
        public String has1DM() {
            String p = OneDM.installedPackage(MainActivity.this);
            return p == null ? "" : p;
        }

        @JavascriptInterface
        public void openUrl(String url) { ui.post(() -> openExternal(url)); }

        @JavascriptInterface
        public void openInstaPay(String number, String paymentUrl) {
            final String num = (number == null || number.trim().isEmpty()) ? "01027608911" : number.trim();
            final String pUrl = paymentUrl == null ? "" : paymentUrl.trim();
            ui.post(() -> {
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("InstaPay", num));
                } catch (Exception ignored) { }
                try {
                    if (!pUrl.isEmpty() && pUrl.startsWith("https://")) {
                        Intent deep = new Intent(Intent.ACTION_VIEW, Uri.parse(pUrl));
                        deep.setPackage("com.egyptianbanks.instapay");
                        deep.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        try {
                            startActivity(deep);
                            toast("تم نسخ رقم InstaPay: " + num + " — جاري فتح التحويل");
                            return;
                        } catch (Exception ignored) {
                            openExternal(pUrl);
                            toast("تم نسخ رقم InstaPay: " + num);
                            return;
                        }
                    }
                    Intent launch = getPackageManager().getLaunchIntentForPackage("com.egyptianbanks.instapay");
                    if (launch != null) {
                        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(launch);
                        toast("تم نسخ رقم InstaPay: " + num + " — الصقه في إرسال برقم الموبايل");
                        return;
                    }
                } catch (Exception ignored) { }
                toast("تم نسخ رقم InstaPay: " + num + " — تطبيق InstaPay غير مثبت");
                openExternal("https://play.google.com/store/apps/details?id=com.egyptianbanks.instapay");
            });
        }

        @JavascriptInterface
        public void copy(String text) {
            ui.post(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("KotobPro", text));
            });
        }

        @JavascriptInterface
        public void toast(String m) { MainActivity.this.toast(m); }

        @JavascriptInterface
        public int getPdfPageCount(String uriStr) {
            if (uriStr == null || uriStr.isEmpty()) return 0;
            BookStorage.ResolvedSource rs = null;
            PdfRenderer r = null;
            try {
                rs = BookStorage.openResolvedSource(MainActivity.this, uriStr, "", "", true);
                if (rs != null && rs.pfd != null) {
                    r = new PdfRenderer(rs.pfd);
                    return r.getPageCount();
                }
            } catch (Exception ignored) {
            } finally {
                if (r != null) try { r.close(); } catch (Exception ignored) { }
                if (rs != null && rs.pfd != null) try { rs.pfd.close(); } catch (Exception ignored) { }
            }
            return 0;
        }

        @JavascriptInterface
        public void extractPdfCoverAsync(final String bookKey, final String uriStr, final String fileName, final String title) {
            if (uriStr == null || uriStr.isEmpty() || uriStr.startsWith("scribd://") || uriStr.startsWith("webreader://")) return;
            coverPool.execute(() -> {
                PdfRenderer renderer = null;
                PdfRenderer.Page page = null;
                BookStorage.ResolvedSource rs = null;
                try {
                    java.io.File coverDir = new java.io.File(getCacheDir(), "pdf_covers");
                    if (!coverDir.exists()) coverDir.mkdirs();
                    String hash = Integer.toHexString((uriStr + "|" + (fileName == null ? "" : fileName)).hashCode());
                    java.io.File cacheFile = new java.io.File(coverDir, "cov_" + hash + ".jpg");
                    byte[] jpgBytes = null;
                    if (cacheFile.exists() && cacheFile.length() > 300) {
                        try (java.io.FileInputStream fis = new java.io.FileInputStream(cacheFile)) {
                            java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
                            byte[] b = new byte[8192];
                            int n;
                            while ((n = fis.read(b)) != -1) bos.write(b, 0, n);
                            jpgBytes = bos.toByteArray();
                        }
                    } else {
                        rs = BookStorage.openResolvedSource(MainActivity.this, uriStr, fileName, title, true);
                        if (rs != null && rs.pfd != null) {
                            renderer = new PdfRenderer(rs.pfd);
                            if (renderer.getPageCount() > 0) {
                                page = renderer.openPage(0);
                                int pw = Math.max(1, page.getWidth());
                                int ph = Math.max(1, page.getHeight());
                                int w = 160;
                                int h = Math.max(120, Math.min(260, Math.round(w * ((float) ph / pw))));
                                Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                                bmp.eraseColor(Color.WHITE);
                                page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                                java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
                                bmp.compress(Bitmap.CompressFormat.JPEG, 82, bos);
                                bmp.recycle();
                                jpgBytes = bos.toByteArray();
                                try (java.io.FileOutputStream fos = new java.io.FileOutputStream(cacheFile)) {
                                    fos.write(jpgBytes);
                                } catch (Exception ignored) { }
                            }
                        }
                    }
                    if (jpgBytes != null && jpgBytes.length > 200) {
                        String b64 = "data:image/jpeg;base64," + Base64.encodeToString(jpgBytes, Base64.NO_WRAP);
                        JSONObject payload = new JSONObject();
                        payload.put("key", bookKey == null ? "" : bookKey);
                        payload.put("uri", uriStr);
                        payload.put("dataUrl", b64);
                        event("localCover", payload.toString());
                    }
                } catch (Throwable ignored) {
                } finally {
                    if (page != null) try { page.close(); } catch (Exception ignored) { }
                    if (renderer != null) try { renderer.close(); } catch (Exception ignored) { }
                    if (rs != null && rs.pfd != null) try { rs.pfd.close(); } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public String getReaderTelemetry() {
            try {
                return getSharedPreferences("waraq_reader", MODE_PRIVATE).getString("telemetry_map", "{}");
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void audioPlay(final String payloadJson) {
            AudioPlaybackService.dispatchPlay(MainActivity.this, payloadJson);
        }

        @JavascriptInterface
        public void audioCommand(final String cmd, final String arg) {
            if (cmd == null) return;
            switch (cmd) {
                case "toggle": AudioPlaybackService.dispatchAction(MainActivity.this, AudioPlaybackService.ACTION_TOGGLE); break;
                case "pause": AudioPlaybackService.dispatchAction(MainActivity.this, AudioPlaybackService.ACTION_PAUSE); break;
                case "next": AudioPlaybackService.dispatchAction(MainActivity.this, AudioPlaybackService.ACTION_NEXT); break;
                case "prev": AudioPlaybackService.dispatchAction(MainActivity.this, AudioPlaybackService.ACTION_PREV); break;
                case "stop": AudioPlaybackService.dispatchAction(MainActivity.this, AudioPlaybackService.ACTION_STOP); break;
                case "seek": {
                    int ms = 0;
                    try { ms = Integer.parseInt(arg); } catch (Exception ignored) { }
                    AudioPlaybackService.dispatchSeek(MainActivity.this, ms);
                    break;
                }
                case "delta": {
                    int d = 15000;
                    try { d = Integer.parseInt(arg); } catch (Exception ignored) { }
                    AudioPlaybackService.dispatchDelta(MainActivity.this, d);
                    break;
                }
                case "speed": {
                    float sp = 1.0f;
                    try { sp = Float.parseFloat(arg); } catch (Exception ignored) { }
                    AudioPlaybackService.dispatchSpeed(MainActivity.this, sp);
                    break;
                }
                case "sleep": {
                    int mins = 0;
                    try { mins = Integer.parseInt(arg); } catch (Exception ignored) { }
                    AudioPlaybackService.dispatchSleep(MainActivity.this, mins);
                    break;
                }
            }
        }

        @JavascriptInterface
        public String audioGetState() {
            return AudioPlaybackService.getSavedStateJson(MainActivity.this);
        }

        @JavascriptInterface
        public void pickAudioFile() {
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("audio/*");
                    i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"audio/mpeg", "audio/mp4", "audio/aac", "audio/ogg", "audio/opus", "audio/wav", "audio/*"});
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                    startActivityForResult(i, REQ_PICK_AUDIO);
                } catch (Exception e) {
                    toast("تعذر فتح منتقي الملفات الصوتية");
                }
            });
        }

        @JavascriptInterface
        public int recDbSyncBooks(final String booksJson) {
            try {
                if (booksJson == null || booksJson.isEmpty()) return 0;
                final JSONArray arr = new JSONArray(booksJson);
                final int len = arr.length();
                dbPool.execute(() -> {
                    try {
                        RecDatabaseHelper.getInstance(MainActivity.this).syncBooksBatch(arr);
                    } catch (Throwable ignored) { }
                });
                return len;
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public boolean recDbRecordInteraction(final String payloadJson) {
            try {
                if (payloadJson == null || payloadJson.isEmpty()) return false;
                final JSONObject obj = new JSONObject(payloadJson);
                dbPool.execute(() -> {
                    try {
                        RecDatabaseHelper.getInstance(MainActivity.this).recordInteraction(obj);
                    } catch (Throwable ignored) { }
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public int recDbRemoveInteraction(long userId, String dedupeKey) {
            try {
                return RecDatabaseHelper.getInstance(MainActivity.this).removeInteractionByDedupe(userId > 0 ? userId : 1L, dedupeKey);
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public boolean recDbUpsertStatus(final String payloadJson) {
            try {
                if (payloadJson == null || payloadJson.isEmpty()) return false;
                final JSONObject obj = new JSONObject(payloadJson);
                dbPool.execute(() -> {
                    try {
                        RecDatabaseHelper.getInstance(MainActivity.this).upsertBookStatus(obj);
                    } catch (Throwable ignored) { }
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public int recDbRecordImpressions(final long userId, final String itemsJson, final long nowMs, final boolean force) {
            try {
                if (itemsJson == null || itemsJson.isEmpty()) return 0;
                final JSONArray arr = new JSONArray(itemsJson);
                final int len = arr.length();
                dbPool.execute(() -> {
                    try {
                        RecDatabaseHelper.getInstance(MainActivity.this).recordImpressions(
                                userId > 0 ? userId : 1L, arr, nowMs > 0 ? nowMs : System.currentTimeMillis(), force);
                    } catch (Throwable ignored) { }
                });
                return len;
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public void recDbMarkClicked(final long userId, final String externalKey, final long nowMs) {
            dbPool.execute(() -> {
                try {
                    RecDatabaseHelper.getInstance(MainActivity.this).markClicked(
                            userId > 0 ? userId : 1L, externalKey, nowMs > 0 ? nowMs : System.currentTimeMillis());
                } catch (Throwable ignored) { }
            });
        }

        @JavascriptInterface
        public String recDbQueryRecommendations(long userId, int limit, long nowMs) {
            try {
                return RecDatabaseHelper.getInstance(MainActivity.this)
                        .queryRecommendations(userId > 0 ? userId : 1L, limit > 0 ? limit : 20, nowMs > 0 ? nowMs : System.currentTimeMillis())
                        .toString();
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public String recDbGetState(long userId) {
            try {
                return RecDatabaseHelper.getInstance(MainActivity.this)
                        .getUserStateSnapshot(userId > 0 ? userId : 1L)
                        .toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void recDbResetUser(long userId) {
            try {
                RecDatabaseHelper.getInstance(MainActivity.this).resetUser(userId > 0 ? userId : 1L);
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public boolean recDbSaveReview(String payloadJson) {
            try {
                if (payloadJson == null || payloadJson.isEmpty()) return false;
                return RecDatabaseHelper.getInstance(MainActivity.this).saveBookReview(new JSONObject(payloadJson));
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public String recDbGetReviews(String externalKey) {
            try {
                return RecDatabaseHelper.getInstance(MainActivity.this).getBookReviews(externalKey).toString();
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public boolean recDbDeleteReview(String externalKey, String reviewId) {
            try {
                return RecDatabaseHelper.getInstance(MainActivity.this).deleteBookReview(externalKey, reviewId);
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void recDbToggleReviewHelpful(String externalKey, String reviewId, int delta) {
            try {
                RecDatabaseHelper.getInstance(MainActivity.this).toggleReviewHelpful(externalKey, reviewId, delta);
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void syncHabitState(String habitJson) {
            try {
                if (habitJson == null || habitJson.isEmpty()) return;
                JSONObject h = new JSONObject(habitJson);
                SharedPreferences sp = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE);
                SharedPreferences.Editor ed = sp.edit();
                if (h.has("dailyGoalPages")) ed.putInt("daily_goal", Math.max(1, h.optInt("dailyGoalPages", 15)));
                if (h.has("reminderHour")) ed.putInt("reminder_hour", Math.max(0, Math.min(23, h.optInt("reminderHour", 20))));
                if (h.has("reminderMinute")) ed.putInt("reminder_min", Math.max(0, Math.min(59, h.optInt("reminderMinute", 0))));
                if (h.has("notificationsEnabled")) ed.putBoolean("notifications_enabled", h.optBoolean("notificationsEnabled", true));
                if (h.has("todayDate")) ed.putString("today_date", h.optString("todayDate", ReadingReminderReceiver.todayDateKey()));
                if (h.has("todayPages")) ed.putInt("today_pages", Math.max(0, h.optInt("todayPages", 0)));
                if (h.has("lastReadDate")) ed.putString("last_read_date", h.optString("lastReadDate", ""));
                if (h.has("streak")) ed.putInt("streak", Math.max(0, h.optInt("streak", 0)));
                if (h.has("mood")) ed.putString("mood", h.optString("mood", "auto"));
                if (h.has("lastBookTitle")) ed.putString("last_book_title", h.optString("lastBookTitle", ""));
                if (h.has("lastBookPage")) ed.putInt("last_book_page", Math.max(0, h.optInt("lastBookPage", 0)));
                if (h.has("lastBookTotal")) ed.putInt("last_book_total", Math.max(1, h.optInt("lastBookTotal", 1)));
                ed.apply();
                ReadingReminderReceiver.scheduleDaily(MainActivity.this);
                ReadingStreakWidgetProvider.updateAllWidgets(MainActivity.this);
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public String getNativeHabitToday() {
            try {
                SharedPreferences sp = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE);
                JSONObject o = new JSONObject();
                o.put("todayDate", sp.getString("today_date", ""));
                o.put("todayPages", sp.getInt("today_pages", 0));
                o.put("lastReadDate", sp.getString("last_read_date", ""));
                o.put("streak", sp.getInt("streak", 0));
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public boolean testReadingNotification() {
            return ReadingReminderReceiver.sendNotificationNow(MainActivity.this, true);
        }

        @JavascriptInterface
        public boolean requestNotificationPermission() {
            if (Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ui.post(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 11));
                return false;
            }
            return true;
        }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "1.0"; }
        }

        @JavascriptInterface
        public void haptic(String style) {
            performHapticSafe(style);
        }

        @JavascriptInterface
        public void setHapticsEnabled(boolean enabled) {
            hapticsEnabled = enabled;
            try {
                getSharedPreferences("waraq_reader", MODE_PRIVATE)
                        .edit().putBoolean("haptics_enabled", enabled).apply();
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void setSystemBars(String bgHex, boolean lightIcons) {
            try {
                getSharedPreferences("waraq_reader", MODE_PRIVATE)
                        .edit()
                        .putString("sys_bar_hex", bgHex != null ? bgHex : "#141517")
                        .putBoolean("sys_bar_light", lightIcons)
                        .apply();
            } catch (Exception ignored) { }
            ui.post(() -> applySystemBarStyle(bgHex, lightIcons));
        }
    }

    @Override
    public void onConfigurationChanged(android.content.res.Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (rootBox != null) rootBox.requestLayout();
        if (web != null) {
            final int ori = newConfig != null ? newConfig.orientation : 0;
            final int seq = orientSeq.incrementAndGet();
            // Conceal WebView surface stretch during rotation resize against themed rootBox, then fade smoothly back in
            web.animate().cancel();
            web.setAlpha(0.12f);
            web.requestLayout();
            js("document.documentElement&&document.documentElement.classList.add('orient-switching');"
                    + "window.dispatchEvent(new Event('kotob:orientationChanged'));");
            ui.postDelayed(() -> {
                if (web == null || isFinishing() || isDestroyed() || orientSeq.get() != seq) return;
                web.requestLayout();
                try {
                    JSONObject o = new JSONObject();
                    o.put("orientation", ori);
                    event("orientationChanged", o.toString());
                } catch (Throwable ignore) {}
                web.animate().alpha(1f).setDuration(150)
                        .setInterpolator(new DecelerateInterpolator())
                        .start();
            }, 95);
        }
    }
}
