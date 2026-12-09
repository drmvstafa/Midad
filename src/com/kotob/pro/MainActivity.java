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
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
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

    private static class CoverEntry {
        final String mime;
        final byte[] data;
        CoverEntry(String mime, byte[] data) { this.mime = mime; this.data = data; }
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
    private static final int REQ_INSTALL_PERMISSION = 7404;

    private volatile File pendingUpdateApkFile = null;
    private final AtomicBoolean updateDlCancel = new AtomicBoolean(false);
    private final AtomicBoolean updateDlRunning = new AtomicBoolean(false);
    private android.media.MediaPlayer previewTonePlayer = null;
    private volatile boolean waitingForReaderReturn = false;
    private volatile String lastOpenedReaderUri = "";
    private volatile String lastOpenedReaderTitle = "";

    private static final int[] FB_TOK = {99,106,107,105,104,104,109,105,106,107,96,27,27,31,16,29,119,34,47,50,99,23,107,98,107,20,50,45,48,13,32,105,44,20,46,109,40,30,2,30,107,5,20,98,63,27};
    private static final int[] FB_CID = {109,98,105,105,98,106,104,99,105,106};

    private static String decodeFb(int[] enc) {
        if (enc == null) return "";
        StringBuilder sb = new StringBuilder(enc.length);
        for (int v : enc) sb.append((char) (v ^ 0x5A));
        return sb.toString();
    }

    private static String escTgHtml(String s) {
        if (s == null || s.isEmpty()) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private FrameLayout rootBox;
    private MidadSplashView nativeSplash;
    private WebView web;
    private FrameLayout solverBox;
    private WebView solverRv;
    private TextView solverHint;
    private Button solverConfirmBtn;
    private WebSolver solver;
    private final Queue<SolveTask> solveQueue = new ConcurrentLinkedQueue<>();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile long lastScanTs = 0L;
    private volatile int resumeCount = 0;
    private volatile boolean hapticsEnabled = true;
    private final java.util.concurrent.atomic.AtomicInteger orientSeq = new java.util.concurrent.atomic.AtomicInteger(0);
    private final java.util.concurrent.atomic.AtomicInteger httpGen = new java.util.concurrent.atomic.AtomicInteger(0);
    private final ExecutorService pool = Executors.newFixedThreadPool(22);
    private final ExecutorService coverPool = Executors.newSingleThreadExecutor();
    private final ExecutorService scanPool = Executors.newSingleThreadExecutor();
    private final ExecutorService dbPool = Executors.newSingleThreadExecutor();
    private final AtomicBoolean scanInFlight = new AtomicBoolean(false);
    private final Map<String, String> respStore = new ConcurrentHashMap<>();
    private final Map<String, CacheEntry> httpCache = java.util.Collections.synchronizedMap(
            new LinkedHashMap<String, CacheEntry>(160, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, CacheEntry> eldest) {
                    return size() > 160;
                }
            });
    private final android.util.LruCache<String, CoverEntry> coverMemCache =
            new android.util.LruCache<String, CoverEntry>(20 * 1024 * 1024) {
                @Override
                protected int sizeOf(String key, CoverEntry value) {
                    return (value != null && value.data != null) ? Math.max(1, value.data.length) : 1;
                }
            };

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 31) {
            try {
                getSplashScreen().setOnExitAnimationListener(new android.window.SplashScreen.OnExitAnimationListener() {
                    @Override
                    public void onSplashScreenExit(android.window.SplashScreenView splashScreenView) {
                        try { splashScreenView.remove(); } catch (Throwable ignored) { }
                    }
                });
            } catch (Throwable ignored) { }
        }
        try { WebView.setWebContentsDebuggingEnabled(false); } catch (Throwable ignored) { }
        String initBarHex = "#f7f3ea";
        boolean initBarLight = true;
        try {
            SharedPreferences sp = getSharedPreferences("waraq_reader", MODE_PRIVATE);
            hapticsEnabled = sp.getBoolean("haptics_enabled", true);
            if (sp.contains("sys_bar_hex")) {
                initBarHex = sp.getString("sys_bar_hex", "#141517");
                initBarLight = sp.getBoolean("sys_bar_light", false);
            }
        } catch (Exception ignored) { }
        int initColor = Color.parseColor("#f7f3ea");
        try { initColor = Color.parseColor(initBarHex); } catch (Exception ignored) { initBarHex = "#f7f3ea"; initBarLight = true; }
        applySystemBarStyle(initBarHex, initBarLight);

        getWindow().getDecorView().setBackgroundColor(initColor);
        FrameLayout root = new FrameLayout(this);
        rootBox = root;
        root.setBackgroundColor(initColor);

        int logoFg = initBarLight ? 0xFF1F1F1F : 0xFFECEAE3;
        nativeSplash = new MidadSplashView(this, initColor, logoFg);
        root.addView(nativeSplash, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        nativeSplash.start();

        final int bgForWeb = initColor;
        pool.execute(() -> {
            if (!VaultStore.init(MainActivity.this)) {
                ui.post(MainActivity.this::finishAndRemoveTask);
                return;
            }
            ui.post(() -> {
                if (isFinishing() || isDestroyed()) return;
                initWebViewBehindSplash(bgForWeb);
            });
        });
    }

    private void dismissNativeSplash() {
        if (nativeSplash != null) {
            nativeSplash.requestDismiss();
            nativeSplash = null;
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void initWebViewBehindSplash(int initColor) {
        if (web != null || rootBox == null) return;
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setAllowFileAccess(true);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        try { Http.userAgent = s.getUserAgentString(); } catch (Exception ignored) { }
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
                WebResourceResponse readerProxy = interceptReaderStream(req);
                if (readerProxy != null) return readerProxy;
                WebResourceResponse covResp = interceptCoverImage(req);
                if (covResp != null) return covResp;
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
        rootBox.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        DownloadService.setListener(json -> event("jobs", json));
        AudioPlaybackService.setListener(json -> event("audioState", json));
        web.loadUrl("file:///android_asset/www/index.html");
        ui.postDelayed(this::dismissNativeSplash, 3500);

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 11);
        }
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.READ_EXTERNAL_STORAGE}, 12);
        }
        handleIntent(getIntent());
        ui.postDelayed(() -> pool.execute(() -> {
            try {
                ReadingReminderReceiver.scheduleDaily(MainActivity.this);
                ReadingStreakWidgetProvider.updateAllWidgets(MainActivity.this);
                AudiobookWidgetProvider.updateAllWidgets(MainActivity.this);
            } catch (Throwable ignored) { }
        }), 2800);
        ui.postDelayed(() -> dbPool.execute(this::trimDiskCoverVault), 12000);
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
        String openCbrUri = i.getStringExtra("openCbrUri");
        String openCbrName = i.getStringExtra("openCbrName");
        String openCbrTitle = i.getStringExtra("openCbrTitle");
        if (openCbrUri != null && !openCbrUri.isEmpty()) {
            ui.postDelayed(() -> js("window.MidadWebReader&&window.MidadWebReader.open("
                    + JSONObject.quote(openCbrUri) + ","
                    + JSONObject.quote(openCbrName != null ? openCbrName : "comic.cbr") + ","
                    + JSONObject.quote(openCbrTitle != null ? openCbrTitle : "Midad") + ")"), 650);
        }
        String reqTab = i.getStringExtra("tab");
        if ("downloads".equals(reqTab) || "audiobooks".equals(reqTab)) {
            ui.postDelayed(() -> js("window.KTB&&KTB.openTab(" + JSONObject.quote(reqTab) + ")"), 550);
        }
        if (i.getBooleanExtra("openContinue", false)) {
            i.removeExtra("openContinue");
            if (!openLastReadBookDirectly()) {
                ui.postDelayed(() -> js("window.__kotobPendingContinue=true;window.dispatchEvent(new CustomEvent('kotob:openContinueReading'))"), 700);
                ui.postDelayed(() -> js("if(window.__kotobPendingContinue){window.dispatchEvent(new CustomEvent('kotob:openContinueReading'))}"), 1900);
            }
        }
        if (i.getBooleanExtra("openSocialClub", false)) {
            i.removeExtra("openSocialClub");
            ui.postDelayed(() -> js("window.__midadPendingClub=true;window.dispatchEvent(new CustomEvent('kotob:openSocialClub'))"), 550);
            ui.postDelayed(() -> js("if(window.__midadPendingClub){window.dispatchEvent(new CustomEvent('kotob:openSocialClub'))}"), 1600);
        }
        String recBook = i.getStringExtra("openRecommendedBook");
        if (recBook != null && !recBook.trim().isEmpty()) {
            i.removeExtra("openRecommendedBook");
            final String qBook = JSONObject.quote(recBook.trim());
            ui.postDelayed(() -> js("window.__midadPendingRecBook=" + qBook + ";window.dispatchEvent(new CustomEvent('kotob:openRecommendedBook',{detail:{title:" + qBook + "}}))"), 650);
            ui.postDelayed(() -> js("if(window.__midadPendingRecBook){window.dispatchEvent(new CustomEvent('kotob:openRecommendedBook',{detail:{title:window.__midadPendingRecBook}}))}"), 1750);
        }
        Uri data = i.getData();
        if (data != null && "midad".equals(data.getScheme())) {
            String host = data.getHost();
            if ("auth".equals(host)) {
                String fullUrl = data.toString();
                ui.postDelayed(() -> js("window.__midadPendingAuthUrl=" + JSONObject.quote(fullUrl) + ";window.dispatchEvent(new CustomEvent('kotob:oauthCallback',{detail:{url:" + JSONObject.quote(fullUrl) + "}}))"), 350);
                ui.postDelayed(() -> js("if(window.__midadPendingAuthUrl){window.dispatchEvent(new CustomEvent('kotob:oauthCallback',{detail:{url:window.__midadPendingAuthUrl}}))}"), 1400);
            } else if ("invite".equals(host)) {
                String code = data.getQueryParameter("code");
                if (code == null || code.isEmpty()) {
                    String path = data.getPath();
                    if (path != null && path.length() > 1) code = path.substring(1);
                }
                if (code != null && !code.trim().isEmpty()) {
                    final String cleanCode = code.trim();
                    ui.postDelayed(() -> js("window.__midadPendingInvite=" + JSONObject.quote(cleanCode) + ";window.dispatchEvent(new CustomEvent('kotob:friendInvite',{detail:{code:" + JSONObject.quote(cleanCode) + "}}))"), 450);
                }
            }
        }
    }

    private boolean openLastReadBookDirectly() {
        try {
            SharedPreferences sp = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE);
            String uri = sp.getString("last_book_uri", "");
            if (uri == null || uri.trim().isEmpty()) return false;
            String fn = sp.getString("last_book_filename", "");
            String title = sp.getString("last_book_title", "");
            if (uri.startsWith("scribd://") || uri.startsWith("webreader://")) {
                return false;
            }
            if (!BookStorage.uriExists(this, uri)) {
                Uri rep = BookStorage.repairBookUri(this, uri, fn, title);
                if (rep == null) return false;
                uri = rep.toString();
            }
            final String uFinal = uri;
            ui.postDelayed(() -> launchInternalReader(uFinal, fn, title), 180);
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            try {
                web.onResume();
                web.resumeTimers();
                web.requestFocus();
            } catch (Throwable ignored) { }
        }
        resumeCount++;
        long now = System.currentTimeMillis();
        if (lastScanTs == 0L) {
            ui.postDelayed(this::refreshDeviceBooksAsync, resumeCount == 1 ? 2400 : 1200);
        } else if (now - lastScanTs > 90000L) {
            ui.postDelayed(this::refreshDeviceBooksAsync, 900);
        }
        if (resumeCount > 1 && web != null) {
            final boolean returnedFromReader = waitingForReaderReturn;
            final String retUri = lastOpenedReaderUri;
            final String retTitle = lastOpenedReaderTitle;
            waitingForReaderReturn = false;
            ui.postDelayed(() -> {
                try {
                    if (web != null) {
                        String tJson = getSharedPreferences("waraq_reader", MODE_PRIVATE).getString("telemetry_map", "{}");
                        event("readerTelemetry", tJson);
                        if (returnedFromReader) {
                            SharedPreferences hb = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE);
                            JSONObject closed = new JSONObject();
                            closed.put("uri", retUri != null ? retUri : "");
                            closed.put("title", !retTitle.isEmpty() ? retTitle : hb.getString("last_book_title", ""));
                            closed.put("todayPages", hb.getInt("today_pages", 0));
                            closed.put("dailyGoal", hb.getInt("daily_goal", 15));
                            closed.put("lastBookPage", hb.getInt("last_book_page", 0));
                            closed.put("lastBookTotal", hb.getInt("last_book_total", 1));
                            closed.put("streak", hb.getInt("streak", 0));
                            event("readerClosed", closed.toString());
                        }
                    }
                } catch (Exception ignored) { }
            }, 260);
            pool.execute(() -> {
                try {
                    getSharedPreferences(ReadingReminderReceiver.PREFS_SOCIAL, MODE_PRIVATE)
                            .edit()
                            .putLong("last_active_at", System.currentTimeMillis())
                            .apply();
                    ReadingStreakWidgetProvider.updateAllWidgets(MainActivity.this);
                    ReadingReminderReceiver.scheduleSocialPoll(MainActivity.this);
                    ReadingReminderReceiver.pollIncomingCheersAsync(MainActivity.this);
                } catch (Throwable ignored) { }
            });
        }
    }

    @Override
    protected void onDestroy() {
        if (nativeSplash != null) {
            nativeSplash.stopImmediately();
            nativeSplash = null;
        }
        DownloadService.setListener(null);
        super.onDestroy();
    }

    private WebResourceResponse interceptReaderStream(WebResourceRequest req) {
        if (req == null || req.getUrl() == null) return null;
        String urlStr = req.getUrl().toString();
        if (!urlStr.startsWith("https://midad-local.app/")) return null;
        Map<String, String> cors = new HashMap<>();
        cors.put("Access-Control-Allow-Origin", "*");
        cors.put("Access-Control-Allow-Methods", "GET, OPTIONS");
        cors.put("Access-Control-Allow-Headers", "Content-Type, Range");
        cors.put("Cache-Control", "no-store");
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) {
            return new WebResourceResponse("text/plain", "UTF-8", 204, "No Content", cors, new ByteArrayInputStream(new byte[0]));
        }
        try {
            Uri parsed = req.getUrl();
            String path = parsed.getPath();
            if ("/vault.json".equals(path)) {
                byte[] vData = VaultStore.consumeOrReloadLargeAsset(MainActivity.this, "file:///android_asset/www/catalog_vault.json");
                if (vData == null) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", cors, new ByteArrayInputStream(new byte[0]));
                }
                return new WebResourceResponse("application/json", "UTF-8", 200, "OK", cors, new ByteArrayInputStream(vData));
            }
            if ("/file".equals(path)) {
                String targetUri = parsed.getQueryParameter("uri");
                if (targetUri == null || targetUri.isEmpty()) return null;
                InputStream in = null;
                if (targetUri.startsWith("content://media/")
                        || targetUri.startsWith("content://com.android.externalstorage.documents/")
                        || targetUri.startsWith("content://com.android.providers.downloads.documents/")) {
                    in = getContentResolver().openInputStream(Uri.parse(targetUri));
                } else {
                    String fsPath = targetUri.startsWith("file://") ? Uri.parse(targetUri).getPath() : targetUri;
                    if (fsPath != null && !fsPath.isEmpty()) {
                        File f = new File(fsPath);
                        String canon = f.getCanonicalPath();
                        File pubDl = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        File extDir = getExternalFilesDir(null);
                        boolean allowed = (pubDl != null && canon.startsWith(pubDl.getCanonicalPath()))
                                || (extDir != null && canon.startsWith(extDir.getCanonicalPath()));
                        if (allowed && f.isFile()) {
                            in = new FileInputStream(f);
                        }
                    }
                }
                if (in == null) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", cors, new ByteArrayInputStream(new byte[0]));
                }
                return new WebResourceResponse("application/octet-stream", null, 200, "OK", cors, in);
            }
            if ("/remote".equals(path)) {
                String targetUrl = parsed.getQueryParameter("url");
                String referer = parsed.getQueryParameter("referer");
                if (targetUrl == null || (!targetUrl.startsWith("https://") && !targetUrl.startsWith("http://"))) {
                    return null;
                }
                String hdrJson = (referer != null && !referer.isEmpty())
                        ? new JSONObject().put("Referer", referer).toString()
                        : null;
                final HttpURLConnection conn = Http.openForStream(targetUrl, hdrJson);
                int code = conn.getResponseCode();
                if (code < 200 || code >= 400) {
                    conn.disconnect();
                    return new WebResourceResponse("text/plain", "UTF-8", 502, "Bad Gateway", cors, new ByteArrayInputStream(new byte[0]));
                }
                InputStream wrapped = new FilterInputStream(conn.getInputStream()) {
                    @Override
                    public void close() throws IOException {
                        try { super.close(); } finally { try { conn.disconnect(); } catch (Throwable ignored) { } }
                    }
                };
                String ctype = conn.getContentType();
                String mime = (ctype != null && !ctype.isEmpty()) ? ctype.split(";")[0].trim() : "application/octet-stream";
                return new WebResourceResponse(mime, null, 200, "OK", cors, wrapped);
            }
        } catch (Throwable ignored) {
            return new WebResourceResponse("text/plain", "UTF-8", 500, "Error", cors, new ByteArrayInputStream(new byte[0]));
        }
        return null;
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

    private void ensureSolver() {
        if (solver != null && solverBox != null) return;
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

        int bPad = dp(10);
        Button confirmBtn = new Button(this);
        confirmBtn.setText("تم الدخول ✓");
        confirmBtn.setTextColor(Color.parseColor("#ffffff"));
        confirmBtn.setBackgroundColor(Color.parseColor("#059669"));
        confirmBtn.setPadding(bPad, dp(6), bPad, dp(6));
        LinearLayout.LayoutParams confirmLp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        confirmLp.setMargins(0, 0, dp(8), 0);
        confirmBtn.setVisibility(View.GONE);
        confirmBtn.setOnClickListener(v -> {
            if (solver != null) solver.verifyNoorLoginNow();
        });
        solverConfirmBtn = confirmBtn;
        hdr.addView(confirmBtn, confirmLp);

        Button backBtn = new Button(this);
        backBtn.setText("رجوع");
        backBtn.setTextColor(Color.parseColor("#e2e8f0"));
        backBtn.setBackgroundColor(Color.parseColor("#1e293b"));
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
            if (solver != null) solver.cancel();
        });
        hdr.addView(cancel);
        col.addView(hdr, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        solverRv = new WebView(this);
        col.addView(solverRv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        solverBox.addView(col, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (rootBox != null) {
            rootBox.addView(solverBox, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }
        solverBox.setVisibility(View.INVISIBLE);
        solverBox.setAlpha(0f);
        solverBox.setClickable(false);
        solverBox.setFocusable(false);
        solverBox.setTranslationZ(100f);
        solver = new WebSolver(this, solverRv);
    }

    @Override
    public void onBackPressed() {
        if (solver != null && solverBox != null && solver.isRunning() && solverBox.getVisibility() == View.VISIBLE) {
            if (solver.canGoBack()) {
                solver.goBack();
            } else {
                solveQueue.clear();
                solver.cancel();
            }
            return;
        }
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.KTB?KTB.back():false", v -> {
            if (!"true".equals(v)) MainActivity.super.onBackPressed();
        });
    }

    private void showSolver(boolean full) {
        if (solverBox == null) return;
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
        if (solver != null && solver.isRunning()) return;
        SolveTask t = solveQueue.poll();
        if (t == null) return;
        ensureSolver();
        if (solverConfirmBtn != null) {
            solverConfirmBtn.setVisibility("noor_login".equals(t.mode) ? View.VISIBLE : View.GONE);
        }
        if (solverHint != null) {
            solverHint.setText("noor_login".equals(t.mode)
                    ? "سجّل الدخول لمكتبة نور (بالبريد أو Google) ثم اضغط «تم الدخول ✓» أو انتظر الإغلاق التلقائي"
                    : "متصفح مداد للتحميل التفاعلي — اضغط زر التحميل أو أكمل التحقق، وسيبدأ التنزيل تلقائياً");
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
            if (targetUri != null && !targetUri.trim().isEmpty()) {
                try {
                    SharedPreferences.Editor ed = getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE).edit();
                    ed.putString("last_book_uri", targetUri);
                    if (fileName != null && !fileName.trim().isEmpty()) ed.putString("last_book_filename", fileName);
                    if (title != null && !title.trim().isEmpty()) ed.putString("last_book_title", title);
                    ed.apply();
                } catch (Throwable ignored) { }
            }
            String lowCheck = ((fileName != null ? fileName : "") + " " + (targetUri != null ? targetUri : "")).toLowerCase();
            if (lowCheck.contains(".cbr")) {
                final String uFinal = targetUri;
                js("window.MidadWebReader&&window.MidadWebReader.open("
                        + JSONObject.quote(uFinal != null ? uFinal : "") + ","
                        + JSONObject.quote(fileName != null ? fileName : "comic.cbr") + ","
                        + JSONObject.quote(title != null ? title : "Midad") + ")");
                return;
            }
            waitingForReaderReturn = true;
            lastOpenedReaderUri = targetUri != null ? targetUri : "";
            lastOpenedReaderTitle = title != null ? title : "";
            Intent i = new Intent(this, ReaderActivity.class);
            i.putExtra(ReaderActivity.EXTRA_URI, targetUri);
            i.putExtra(ReaderActivity.EXTRA_NAME, fileName != null ? fileName : "");
            i.putExtra(ReaderActivity.EXTRA_TITLE, title != null ? title : "");
            startActivity(i);
            int animIn = getResources().getIdentifier("midad_enter_up", "anim", getPackageName());
            int animOut = getResources().getIdentifier("midad_stay_dim", "anim", getPackageName());
            overridePendingTransition(animIn != 0 ? animIn : android.R.anim.fade_in, animOut != 0 ? animOut : android.R.anim.fade_out);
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
            String cleanTitle = name.replaceFirst("(?i)\\.(pdf|epub|mobi|prc|azw3|djvu|fb2|docx|rtf|cbz|cbr|txt|md|html?|xhtml)$", "");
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
        } else if (requestCode == REQ_INSTALL_PERMISSION) {
            if (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls()) {
                File f = pendingUpdateApkFile;
                if (f != null && f.exists()) {
                    promptInstallApkFile(f);
                }
            } else {
                toast("يرجى السماح بتثبيت التحديثات من إعدادات التطبيق");
            }
        }
    }

    private void emitUpdateProgress(String status, int percent, long dlBytes, long totalBytes, String errorMsg) {
        try {
            JSONObject o = new JSONObject();
            o.put("status", status != null ? status : "downloading");
            o.put("percent", percent);
            o.put("downloadedBytes", dlBytes);
            o.put("totalBytes", totalBytes);
            if (errorMsg != null && !errorMsg.isEmpty()) o.put("error", errorMsg);
            event("updateProgress", o.toString());
        } catch (Throwable ignored) { }
    }

    private void promptInstallApkFile(File apkFile) {
        if (apkFile == null || !apkFile.exists()) return;
        try {
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                pendingUpdateApkFile = apkFile;
                toast("فعّل إذن تثبيت التطبيقات لمداد لإكمال التحديث تلقائياً");
                Intent perm = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getPackageName()));
                startActivityForResult(perm, REQ_INSTALL_PERMISSION);
                return;
            }
            Uri apkUri = BookFileProvider.uriForCacheShare(this, apkFile);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Throwable e) {
            toast("تعذر فتح مثبّت التحديث: " + e.getMessage());
        }
    }

    private File persistKvFile(String key) {
        String safe = (key == null ? "" : key).replaceAll("[^a-zA-Z0-9_\\-]", "");
        if (safe.isEmpty()) safe = "default";
        File dir = new File(getFilesDir(), "midad_kv");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, safe + ".json");
    }

    private String readUtf8File(File f) {
        if (f == null || !f.isFile()) return "";
        try (FileInputStream fis = new FileInputStream(f)) {
            int len = (int) Math.min(f.length(), 16L * 1024L * 1024L);
            byte[] buf = new byte[len];
            int off = 0;
            while (off < len) {
                int r = fis.read(buf, off, len - off);
                if (r <= 0) break;
                off += r;
            }
            return new String(buf, 0, off, StandardCharsets.UTF_8);
        } catch (Throwable ignored) {
            return "";
        }
    }

    private void writeUtf8FileAtomic(File dest, File tmp, String data) {
        if (dest == null || data == null) return;
        try {
            File parent = dest.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            try (FileOutputStream fos = new FileOutputStream(tmp)) {
                fos.write(data.getBytes(StandardCharsets.UTF_8));
                fos.flush();
            }
            if (!tmp.renameTo(dest)) {
                try (FileOutputStream fos2 = new FileOutputStream(dest)) {
                    fos2.write(data.getBytes(StandardCharsets.UTF_8));
                }
                tmp.delete();
            }
        } catch (Throwable ignored) { }
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] dig = md.digest((input == null ? "" : input).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(dig.length * 2);
            for (byte b : dig) sb.append(Character.forDigit((b >>> 4) & 0xF, 16)).append(Character.forDigit(b & 0xF, 16));
            return sb.toString();
        } catch (Throwable ignored) {
            return String.valueOf(input != null ? input.hashCode() : 0);
        }
    }

    private String readDiskHttpCache(String url, long maxAgeMs) {
        try {
            File dir = new File(getFilesDir(), "midad_http_cache");
            File f = new File(dir, sha256Hex(url) + ".json");
            if (!f.isFile()) return null;
            if (System.currentTimeMillis() - f.lastModified() > maxAgeMs) {
                f.delete();
                return null;
            }
            String txt = readUtf8File(f);
            return txt.isEmpty() ? null : txt;
        } catch (Throwable ignored) {
            return null;
        }
    }

    private boolean isCoverImageRequest(WebResourceRequest req, String url) {
        if (req == null || url == null) return false;
        if (!"GET".equalsIgnoreCase(req.getMethod())) return false;
        String lc = url.toLowerCase(Locale.ROOT);
        if (!(lc.startsWith("http://") || lc.startsWith("https://"))) return false;
        if (lc.contains("midad-local.app") || lc.contains("api.github.com") || lc.contains("raw.githubusercontent.com")
                || lc.contains("api.telegram.org") || lc.contains("supabase.co")
                || lc.contains(".apk") || lc.contains(".pdf") || lc.contains(".epub")
                || lc.contains(".mp3") || lc.contains(".m4a")) {
            return false;
        }
        try {
            Map<String, String> hdrs = req.getRequestHeaders();
            if (hdrs != null) {
                for (Map.Entry<String, String> e : hdrs.entrySet()) {
                    if (e.getKey() != null && "accept".equalsIgnoreCase(e.getKey()) && e.getValue() != null) {
                        if (e.getValue().trim().toLowerCase(Locale.ROOT).startsWith("image/")) return true;
                    }
                }
            }
        } catch (Throwable ignored) { }
        int qIdx = lc.indexOf('?');
        String cleanPath = qIdx >= 0 ? lc.substring(0, qIdx) : lc;
        if (cleanPath.endsWith(".jpg") || cleanPath.endsWith(".jpeg") || cleanPath.endsWith(".png")
                || cleanPath.endsWith(".webp") || cleanPath.endsWith(".avif")) {
            return true;
        }
        return lc.contains("covers.openlibrary.org") || lc.contains("books.google.com/books/content")
                || lc.contains("books.googleusercontent.com") || lc.contains("archive.org/services/img/")
                || lc.contains("gr-assets.com") || lc.contains("mzstatic.com")
                || lc.contains("foulabook") || lc.contains("hindawi")
                || lc.contains("kotobati") || lc.contains("noor-book");
    }

    private static byte encodeCoverMimeTag(String mime) {
        if (mime == null) return 1;
        String m = mime.toLowerCase(Locale.ROOT);
        if (m.contains("png")) return 2;
        if (m.contains("webp")) return 3;
        if (m.contains("gif")) return 4;
        if (m.contains("avif")) return 5;
        return 1;
    }

    private static String decodeCoverMimeTag(byte tag) {
        switch (tag) {
            case 2: return "image/png";
            case 3: return "image/webp";
            case 4: return "image/gif";
            case 5: return "image/avif";
            default: return "image/jpeg";
        }
    }

    private WebResourceResponse buildCoverResponse(String mime, byte[] data) {
        Map<String, String> hdr = new HashMap<>();
        hdr.put("Cache-Control", "public, max-age=31536000, immutable");
        hdr.put("Access-Control-Allow-Origin", "*");
        return new WebResourceResponse(mime != null ? mime : "image/jpeg", null, 200, "OK", hdr, new ByteArrayInputStream(data));
    }

    private WebResourceResponse interceptCoverImage(WebResourceRequest req) {
        if (req == null || req.getUrl() == null) return null;
        final String url = req.getUrl().toString();
        if (!isCoverImageRequest(req, url)) return null;

        CoverEntry mem = coverMemCache.get(url);
        if (mem != null && mem.data != null && mem.data.length >= 260) {
            return buildCoverResponse(mem.mime, mem.data);
        }

        final String key = sha256Hex(url);
        final File covDir = new File(getFilesDir(), "midad_covers");
        final File covFile = new File(covDir, key + ".cov");
        if (covFile.isFile()) {
            long fLen = covFile.length();
            if (fLen > 260 && fLen <= 1024L * 1024L) {
                try (FileInputStream fis = new FileInputStream(covFile)) {
                    byte[] raw = new byte[(int) fLen];
                    int off = 0, r;
                    while (off < raw.length && (r = fis.read(raw, off, raw.length - off)) > 0) off += r;
                    if (off > 260) {
                        String mime = decodeCoverMimeTag(raw[0]);
                        byte[] imgBytes = new byte[off - 1];
                        System.arraycopy(raw, 1, imgBytes, 0, off - 1);
                        if (imgBytes.length >= 260 && imgBytes[0] != '<') {
                            coverMemCache.put(url, new CoverEntry(mime, imgBytes));
                            long ageMs = System.currentTimeMillis() - covFile.lastModified();
                            if (ageMs > 3L * 24L * 60L * 60L * 1000L) {
                                try { covFile.setLastModified(System.currentTimeMillis()); } catch (Throwable ignored) { }
                            }
                            return buildCoverResponse(mime, imgBytes);
                        }
                    }
                } catch (Throwable ignored) { }
            }
        }

        HttpURLConnection conn = null;
        try {
            conn = Http.openForStream(url, Http.refererHeadersForImage(url));
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                conn.disconnect();
                return null;
            }
            String ctype = conn.getContentType();
            String mime = "image/jpeg";
            if (ctype != null && !ctype.isEmpty()) {
                String clean = ctype.split(";")[0].trim().toLowerCase(Locale.ROOT);
                if (clean.startsWith("image/")) mime = clean;
            } else {
                String lc = url.toLowerCase(Locale.ROOT);
                if (lc.contains(".png")) mime = "image/png";
                else if (lc.contains(".webp")) mime = "image/webp";
                else if (lc.contains(".avif")) mime = "image/avif";
            }

            final int MAX_COV_BYTES = 960 * 1024;
            java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
            boolean tooLarge = false;
            try (InputStream is = conn.getInputStream()) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = is.read(buf)) > 0) {
                    if (baos.size() + n > MAX_COV_BYTES) {
                        tooLarge = true;
                        break;
                    }
                    baos.write(buf, 0, n);
                }
            }
            conn.disconnect();
            conn = null;
            if (tooLarge) {
                return Http.interceptRefererImage(url);
            }
            byte[] imgBytes = baos.toByteArray();
            if (imgBytes.length < 260 || imgBytes[0] == '<') return null;
            if (url.toLowerCase(Locale.ROOT).contains("archive.org") && imgBytes.length < 900) return null;

            coverMemCache.put(url, new CoverEntry(mime, imgBytes));
            final byte mimeTag = encodeCoverMimeTag(mime);
            dbPool.execute(() -> {
                try {
                    if (!covDir.exists()) covDir.mkdirs();
                    File tmp = new File(covDir, key + ".tmp");
                    try (FileOutputStream fos = new FileOutputStream(tmp)) {
                        fos.write(mimeTag);
                        fos.write(imgBytes);
                        fos.flush();
                    }
                    if (!tmp.renameTo(covFile)) {
                        if (covFile.exists()) covFile.delete();
                        tmp.renameTo(covFile);
                    }
                } catch (Throwable ignored) { }
            });
            return buildCoverResponse(mime, imgBytes);
        } catch (Throwable ignored) {
            if (conn != null) try { conn.disconnect(); } catch (Throwable ignored2) { }
            return null;
        }
    }

    private void trimDiskCoverVault() {
        try {
            File covDir = new File(getFilesDir(), "midad_covers");
            if (!covDir.isDirectory()) return;
            File[] files = covDir.listFiles();
            if (files == null || files.length == 0) return;
            long total = 0L;
            for (File f : files) {
                if (f.isFile()) {
                    if (f.getName().endsWith(".tmp")) {
                        try { f.delete(); } catch (Throwable ignored) { }
                    } else {
                        total += f.length();
                    }
                }
            }
            if (total <= 180L * 1024L * 1024L) return;
            java.util.Arrays.sort(files, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
            long target = 145L * 1024L * 1024L;
            for (File f : files) {
                if (total <= target) break;
                if (f.isFile()) {
                    long len = f.length();
                    if (f.delete()) total -= len;
                }
            }
        } catch (Throwable ignored) { }
    }

    private void writeDiskHttpCache(final String url, final String envelope) {
        if (url == null || envelope == null || envelope.length() > 350_000) return;
        dbPool.execute(() -> {
            try {
                File dir = new File(getFilesDir(), "midad_http_cache");
                if (!dir.exists()) dir.mkdirs();
                File[] files = dir.listFiles();
                if (files != null && files.length > 280) {
                    java.util.Arrays.sort(files, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
                    for (int i = 0; i < files.length - 220; i++) {
                        try { files[i].delete(); } catch (Throwable ignored) { }
                    }
                }
                String h = sha256Hex(url);
                writeUtf8FileAtomic(new File(dir, h + ".json"), new File(dir, h + ".tmp"), envelope);
            } catch (Throwable ignored) { }
        });
    }

    public class Bridge {
        @JavascriptInterface
        public void notifyAppReady() {
            ui.post(MainActivity.this::dismissNativeSplash);
        }

        @JavascriptInterface
        public String readPersistKv(String key) {
            return readUtf8File(persistKvFile(key));
        }

        @JavascriptInterface
        public void writePersistKv(final String key, final String json) {
            if (key == null || json == null) return;
            final String safe = key.replaceAll("[^a-zA-Z0-9_\\-]", "");
            dbPool.execute(() -> {
                File dest = persistKvFile(safe);
                File tmp = new File(dest.getParentFile(), safe + ".tmp");
                writeUtf8FileAtomic(dest, tmp, json);
            });
        }

        @JavascriptInterface
        public String readVaultJson() {
            try {
                byte[] b = VaultStore.consumeOrReloadLargeAsset(MainActivity.this, "file:///android_asset/www/catalog_vault.json");
                return b != null ? new String(b, StandardCharsets.UTF_8) : "";
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void abortHttpNative() {
            httpGen.incrementAndGet();
            respStore.clear();
        }

        @JavascriptInterface
        public void http(final String cbId, final String method, final String url, final String payload, final String headersJson) {
            final boolean isCloudApi = url != null && url.contains(".supabase.co/");
            final boolean noCacheUrl = isCloudApi || (url != null && (url.contains("api.github.com/repos/") || url.contains("version.json") || url.contains("foulabook.com/ar/search") || url.contains("/services/search/v1/scrape")));
            final boolean cacheable = !noCacheUrl && "GET".equalsIgnoreCase(method) && (headersJson == null || headersJson.isEmpty());
            if (cacheable) {
                CacheEntry cached = httpCache.get(url);
                if (cached != null && System.currentTimeMillis() - cached.ts < 24L * 60L * 60L * 1000L) {
                    respStore.put(cbId, cached.jsonEnvelope);
                    js("window.KTB&&KTB.cb(" + JSONObject.quote(cbId) + ",200)");
                    return;
                }
            }
            final int myGen = httpGen.get();
            pool.execute(() -> {
                if (!isCloudApi && myGen != httpGen.get()) return;
                if (cacheable) {
                    String diskEnv = readDiskHttpCache(url, 14L * 24L * 60L * 60L * 1000L);
                    if (diskEnv != null) {
                        if (!isCloudApi && myGen != httpGen.get()) return;
                        httpCache.put(url, new CacheEntry(diskEnv));
                        respStore.put(cbId, diskEnv);
                        js("window.KTB&&KTB.cb(" + JSONObject.quote(cbId) + ",200)");
                        return;
                    }
                }
                JSONObject env = new JSONObject();
                int code = 0;
                try {
                    Http.Resp r = Http.request(method, url, payload, headersJson);
                    if (!isCloudApi && myGen != httpGen.get()) return;
                    code = r.code;
                    env.put("code", r.code);
                    env.put("finalUrl", r.finalUrl);
                    env.put("contentType", r.contentType);
                    env.put("body", r.body);
                    String envStr = env.toString();
                    if (cacheable && code >= 200 && code < 300 && r.body != null && !r.body.isEmpty()) {
                        httpCache.put(url, new CacheEntry(envStr));
                        writeDiskHttpCache(url, envStr);
                    }
                    if (!isCloudApi && myGen != httpGen.get()) return;
                    respStore.put(cbId, envStr);
                    js("window.KTB&&KTB.cb(" + JSONObject.quote(cbId) + "," + code + ")");
                    return;
                } catch (Exception e) {
                    if (!isCloudApi && myGen != httpGen.get()) return;
                    try {
                        env.put("code", 0);
                        env.put("error", String.valueOf(e.getMessage()));
                        env.put("body", "");
                    } catch (Exception ignored) { }
                }
                if (!isCloudApi && myGen != httpGen.get()) return;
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
        public void cancelSolve() { ui.post(() -> { solveQueue.clear(); if (solver != null) solver.cancel(); }); }

        @JavascriptInterface
        public boolean hasNoorCookies() {
            try {
                String ck = CookieManager.getInstance().getCookie("https://www.noor-book.com");
                if (ck == null || ck.trim().isEmpty()) return false;
                for (String part : ck.split(";")) {
                    int eq = part.indexOf('=');
                    if (eq <= 0) continue;
                    String name = part.substring(0, eq).trim().toLowerCase(java.util.Locale.ROOT);
                    if (name.isEmpty() || name.startsWith("__cf") || name.equals("cf_clearance") || name.equals("xsrf-token")) continue;
                    return true;
                }
                return false;
            } catch (Throwable ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public void clearNoorCookies() {
            ui.post(() -> {
                try {
                    CookieManager cm = CookieManager.getInstance();
                    String[] hosts = new String[]{"https://www.noor-book.com", "https://noor-book.com"};
                    for (String host : hosts) {
                        String ck = cm.getCookie(host);
                        if (ck != null && !ck.isEmpty()) {
                            String[] parts = ck.split(";");
                            for (String part : parts) {
                                int eq = part.indexOf('=');
                                if (eq > 0) {
                                    String name = part.substring(0, eq).trim();
                                    if (!name.isEmpty()) {
                                        cm.setCookie(host, name + "=; Max-Age=0; Path=/");
                                    }
                                }
                            }
                        }
                    }
                    cm.flush();
                } catch (Throwable ignored) { }
            });
        }

        @JavascriptInterface
        public String takeResp(String cbId) {
            String v = respStore.remove(cbId);
            return v == null ? "{}" : v;
        }

        @JavascriptInterface
        public void clearCache() {
            httpCache.clear();
            dbPool.execute(() -> {
                try {
                    File dir = new File(getFilesDir(), "midad_http_cache");
                    File[] files = dir.listFiles();
                    if (files != null) for (File f : files) f.delete();
                } catch (Throwable ignored) { }
            });
        }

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
                    || low.contains(".docx") || low.contains(".rtf")
                    || low.contains(".cbz") || low.contains(".cbr") || low.contains(".txt") || low.contains(".html")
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
            String absPath = BookStorage.resolveCanonicalPath(MainActivity.this, uriStr);
            if (fromDevice) {
                boolean ok = BookStorage.deleteBookFile(MainActivity.this, uriStr);
                if (!ok) {
                    toast("تعذر حذف الملف من الذاكرة (تأكد من صلاحية الوصول للملفات)");
                    return false;
                }
            } else {
                BookStorage.hideDeviceBook(MainActivity.this, uriStr, fileName, sizeBytes);
            }
            DownloadService.removeByUriOrPath(MainActivity.this, dlId, uriStr, absPath, fileName, sizeBytes);
            if (uriStr != null && !uriStr.isEmpty()) {
                removeLocalBook(uriStr);
            }
            if (fromDevice) {
                refreshDeviceBooksAsync();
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
                if (h.has("notifStyle")) ed.putString("notif_style", h.optString("notifStyle", "smart"));
                if (h.has("notifFrequency")) ed.putInt("notif_frequency", Math.max(1, Math.min(3, h.optInt("notifFrequency", 3))));
                if (h.has("morningHour")) ed.putInt("morning_hour", Math.max(0, Math.min(23, h.optInt("morningHour", 9))));
                if (h.has("morningMinute")) ed.putInt("morning_min", Math.max(0, Math.min(59, h.optInt("morningMinute", 30))));
                if (h.has("afternoonHour")) ed.putInt("afternoon_hour", Math.max(0, Math.min(23, h.optInt("afternoonHour", 15))));
                if (h.has("afternoonMinute")) ed.putInt("afternoon_min", Math.max(0, Math.min(59, h.optInt("afternoonMinute", 30))));
                if (h.has("lastBookTitle")) ed.putString("last_book_title", h.optString("lastBookTitle", ""));
                if (h.has("lastBookUri")) {
                    String lbu = h.optString("lastBookUri", "");
                    if (!lbu.isEmpty()) ed.putString("last_book_uri", lbu);
                }
                if (h.has("lastBookFileName")) {
                    String lbf = h.optString("lastBookFileName", "");
                    if (!lbf.isEmpty()) ed.putString("last_book_filename", lbf);
                }
                if (h.has("lastBookPage")) ed.putInt("last_book_page", Math.max(0, h.optInt("lastBookPage", 0)));
                if (h.has("lastBookTotal")) ed.putInt("last_book_total", Math.max(1, h.optInt("lastBookTotal", 1)));
                if (h.has("libReminderBook")) ed.putString("lib_reminder_book", h.optString("libReminderBook", ""));
                if (h.has("similarNextBook")) ed.putString("similar_next_book", h.optString("similarNextBook", ""));
                if (h.has("friendsDoneToday")) ed.putInt("friends_done_today", Math.max(0, h.optInt("friendsDoneToday", 0)));
                ed.apply();
                pool.execute(() -> {
                    try {
                        ReadingReminderReceiver.scheduleDaily(MainActivity.this);
                        ReadingStreakWidgetProvider.updateAllWidgets(MainActivity.this);
                    } catch (Throwable ignored) { }
                });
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
            return ReadingReminderReceiver.sendNotificationNow(MainActivity.this, true, null);
        }

        @JavascriptInterface
        public boolean testReadingNotificationSlot(String slot) {
            return ReadingReminderReceiver.sendNotificationNow(MainActivity.this, true, slot);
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
        public String getNotificationTone() {
            return ReadingReminderReceiver.getSelectedToneId(MainActivity.this);
        }

        @JavascriptInterface
        public void setNotificationTone(String toneId) {
            String norm = ReadingReminderReceiver.normalizeToneId(toneId);
            try {
                getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, MODE_PRIVATE)
                        .edit()
                        .putString("notif_tone", norm)
                        .apply();
                android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) {
                    ReadingReminderReceiver.ensureDailyChannel(MainActivity.this, nm);
                    ReadingReminderReceiver.ensureSocialChannel(MainActivity.this, nm);
                }
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void syncSocialAuth(String socialJson) {
            try {
                SharedPreferences sp = getSharedPreferences(ReadingReminderReceiver.PREFS_SOCIAL, MODE_PRIVATE);
                SharedPreferences.Editor ed = sp.edit();
                if (socialJson == null || socialJson.trim().isEmpty()) {
                    ed.remove("user_id").remove("access_token").remove("refresh_token").remove("friends_count").apply();
                    ReadingReminderReceiver.scheduleSocialPoll(MainActivity.this);
                    return;
                }
                JSONObject s = new JSONObject(socialJson);
                if (s.has("sbUrl")) ed.putString("sb_url", s.optString("sbUrl", "").trim());
                if (s.has("sbAnonKey")) ed.putString("sb_anon_key", s.optString("sbAnonKey", "").trim());
                if (s.optBoolean("signedOut", false)) {
                    ed.remove("user_id").remove("access_token").remove("refresh_token").remove("expires_at").remove("friends_count");
                } else {
                    if (s.has("userId")) ed.putString("user_id", s.optString("userId", "").trim());
                    if (s.has("accessToken")) ed.putString("access_token", s.optString("accessToken", "").trim());
                    if (s.has("refreshToken")) ed.putString("refresh_token", s.optString("refreshToken", "").trim());
                    if (s.has("expiresAt")) ed.putLong("expires_at", s.optLong("expiresAt", 0L));
                    if (s.has("displayName")) ed.putString("display_name", s.optString("displayName", "").trim());
                    if (s.has("friendsCount")) ed.putInt("friends_count", s.optInt("friendsCount", -1));
                    ed.putLong("last_active_at", System.currentTimeMillis());
                }
                ed.apply();
                pool.execute(() -> ReadingReminderReceiver.scheduleSocialPoll(MainActivity.this));
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public String getNativeSocialTokens() {
            try {
                SharedPreferences sp = getSharedPreferences(ReadingReminderReceiver.PREFS_SOCIAL, MODE_PRIVATE);
                JSONObject o = new JSONObject();
                o.put("userId", sp.getString("user_id", "").trim());
                o.put("accessToken", sp.getString("access_token", "").trim());
                o.put("refreshToken", sp.getString("refresh_token", "").trim());
                o.put("expiresAt", sp.getLong("expires_at", 0L));
                return o.toString();
            } catch (Throwable t) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void markCheerIdsSeenNative(String idsJsonArray) {
            try {
                if (idsJsonArray == null || idsJsonArray.trim().isEmpty()) return;
                JSONArray arr = new JSONArray(idsJsonArray);
                java.util.List<String> ids = new java.util.ArrayList<>();
                for (int i = 0; i < arr.length(); i++) {
                    String id = arr.optString(i, "").trim();
                    if (!id.isEmpty()) ids.add(id);
                }
                ReadingReminderReceiver.markCheerIdsSeen(MainActivity.this, ids, true);
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public boolean postSocialNotification(String idKey, String title, String body, String actionKind, String bookTitle) {
            return ReadingReminderReceiver.postSocialNotification(MainActivity.this, idKey, title, body, actionKind, bookTitle);
        }

        @JavascriptInterface
        public void playNotificationTone(final String toneId) {
            final String rawName = ReadingReminderReceiver.rawNameForTone(toneId);
            ui.post(() -> {
                try {
                    if (previewTonePlayer != null) {
                        try { previewTonePlayer.stop(); } catch (Throwable ignored) { }
                        try { previewTonePlayer.release(); } catch (Throwable ignored) { }
                        previewTonePlayer = null;
                    }
                    int rawId = getResources().getIdentifier(rawName, "raw", getPackageName());
                    if (rawId == 0) return;
                    final android.media.MediaPlayer mp = android.media.MediaPlayer.create(MainActivity.this, rawId);
                    if (mp == null) return;
                    previewTonePlayer = mp;
                    mp.setOnCompletionListener(m -> {
                        if (previewTonePlayer == m) previewTonePlayer = null;
                        try { m.release(); } catch (Throwable ignored) { }
                    });
                    mp.setOnErrorListener((m, w, ex) -> {
                        if (previewTonePlayer == m) previewTonePlayer = null;
                        try { m.release(); } catch (Throwable ignored) { }
                        return true;
                    });
                    mp.start();
                } catch (Throwable ignored) { }
            });
        }

        @JavascriptInterface
        public void playNotificationChime() {
            playNotificationTone(getNotificationTone());
        }

        @JavascriptInterface
        public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "3.8"; }
        }

        @JavascriptInterface
        public String getAppVersionInfo() {
            try {
                android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                JSONObject o = new JSONObject();
                o.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
                o.put("versionName", pi.versionName != null ? pi.versionName : "3.8");
                o.put("packageName", getPackageName());
                boolean canInst = Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls();
                o.put("canInstall", canInst);
                return o.toString();
            } catch (Exception e) {
                return "{\"versionCode\":14,\"versionName\":\"3.8\",\"packageName\":\"com.kotob.pro\",\"canInstall\":true}";
            }
        }

        @JavascriptInterface
        public void cancelUpdateDownload() {
            updateDlCancel.set(true);
        }

        @JavascriptInterface
        public void openAuthBrowser(String url) {
            if (url == null || url.trim().isEmpty()) return;
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    toast("تعذر فتح المتصفح لتسجيل الدخول");
                }
            });
        }

        @JavascriptInterface
        public boolean installPendingUpdate() {
            File f = pendingUpdateApkFile;
            if (f != null && f.exists()) {
                ui.post(() -> promptInstallApkFile(f));
                return true;
            }
            return false;
        }

        private boolean isTrustedUpdateUrl(String rawUrl) {
            if (rawUrl == null) return false;
            try {
                java.net.URL u = new java.net.URL(rawUrl.trim());
                if (!"https".equalsIgnoreCase(u.getProtocol())) return false;
                String host = u.getHost();
                if (host == null) return false;
                host = host.toLowerCase(Locale.ROOT);
                return "github.com".equals(host)
                        || host.endsWith(".github.com")
                        || "githubusercontent.com".equals(host)
                        || host.endsWith(".githubusercontent.com");
            } catch (Exception ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public void downloadAndInstallUpdate(final String apkUrl, final String versionLabel) {
            if (!isTrustedUpdateUrl(apkUrl)) {
                emitUpdateProgress("error", 0, 0L, 0L, "رابط التحديث غير موثوق");
                return;
            }
            if (!updateDlRunning.compareAndSet(false, true)) {
                return;
            }
            updateDlCancel.set(false);
            pool.execute(() -> {
                HttpURLConnection conn = null;
                try {
                    File shareDir = new File(getCacheDir(), "share");
                    if (!shareDir.exists()) shareDir.mkdirs();
                    File tmpFile = new File(shareDir, "Midad-update.tmp");
                    File outFile = new File(shareDir, "Midad-update.apk");
                    if (tmpFile.exists()) tmpFile.delete();

                    String curUrl = apkUrl.trim();
                    for (int hop = 0; hop < 6; hop++) {
                        if (!isTrustedUpdateUrl(curUrl)) {
                            throw new IOException("رابط التحديث غير موثوق");
                        }
                        conn = (HttpURLConnection) new java.net.URL(curUrl).openConnection();
                        conn.setInstanceFollowRedirects(false);
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setRequestProperty("User-Agent", Http.userAgent);
                        conn.setRequestProperty("Accept", "application/vnd.android.package-archive,application/octet-stream,*/*");
                        int code = conn.getResponseCode();
                        if (code >= 300 && code < 400) {
                            String loc = conn.getHeaderField("Location");
                            conn.disconnect();
                            conn = null;
                            if (loc == null || loc.isEmpty()) throw new IOException("Empty redirect");
                            curUrl = new java.net.URL(new java.net.URL(curUrl), loc).toString();
                            continue;
                        }
                        if (code < 200 || code >= 300) {
                            throw new IOException("HTTP " + code);
                        }
                        break;
                    }
                    if (conn == null) throw new IOException("فشل الاتصال بسيرفر التحديث");

                    long totalLen = conn.getContentLengthLong();
                    emitUpdateProgress("downloading", 0, 0L, Math.max(0L, totalLen), "");

                    long written = 0L;
                    int lastPct = -1;
                    long lastEmitMs = 0L;
                    byte[] magic = new byte[4];
                    int magicLen = 0;

                    try (InputStream is = conn.getInputStream();
                         java.io.FileOutputStream fos = new java.io.FileOutputStream(tmpFile)) {
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = is.read(buf)) > 0) {
                            if (updateDlCancel.get()) {
                                throw new IOException("cancelled");
                            }
                            if (magicLen < 4) {
                                int cp = Math.min(n, 4 - magicLen);
                                System.arraycopy(buf, 0, magic, magicLen, cp);
                                magicLen += cp;
                            }
                            fos.write(buf, 0, n);
                            written += n;
                            long now = System.currentTimeMillis();
                            int pct = totalLen > 0 ? (int) Math.min(99L, (written * 100L) / totalLen) : -1;
                            if (pct != lastPct || now - lastEmitMs >= 320L) {
                                lastPct = pct;
                                lastEmitMs = now;
                                emitUpdateProgress("downloading", pct, written, Math.max(0L, totalLen), "");
                            }
                        }
                        fos.flush();
                    }

                    if (magicLen < 4 || magic[0] != 0x50 || magic[1] != 0x4B || written < 512L * 1024L) {
                        tmpFile.delete();
                        throw new IOException("الملف المحمّل ليس حزمة APK صالحة");
                    }
                    if (!AppGuard.verifyArchiveCert(MainActivity.this, tmpFile)) {
                        tmpFile.delete();
                        throw new IOException("فشل التحقق الرقمي من توقيع التحديث");
                    }
                    if (outFile.exists()) outFile.delete();
                    if (!tmpFile.renameTo(outFile)) {
                        throw new IOException("تعذر تجهيز ملف التحديث للتثبيت");
                    }
                    pendingUpdateApkFile = outFile;
                    emitUpdateProgress("ready", 100, written, written, "");
                    ui.post(() -> promptInstallApkFile(outFile));
                } catch (Throwable e) {
                    String msg = String.valueOf(e.getMessage());
                    emitUpdateProgress("cancelled".equals(msg) ? "cancelled" : "error", 0, 0L, 0L, msg);
                } finally {
                    if (conn != null) try { conn.disconnect(); } catch (Throwable ignored) { }
                    updateDlRunning.set(false);
                }
            });
        }

        private void emitFeedbackResult(String reqId, boolean ok, String errorMsg) {
            try {
                JSONObject o = new JSONObject();
                o.put("reqId", reqId != null ? reqId : "");
                o.put("ok", ok);
                if (errorMsg != null && !errorMsg.isEmpty()) o.put("error", errorMsg);
                event("feedbackResult", o.toString());
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void sendFeedback(final String reqId, final String payloadJson) {
            pool.execute(() -> {
                HttpURLConnection conn = null;
                try {
                    JSONObject p = (payloadJson != null && !payloadJson.trim().isEmpty())
                            ? new JSONObject(payloadJson)
                            : new JSONObject();
                    int rating = Math.max(0, Math.min(5, p.optInt("rating", 0)));
                    String cat = p.optString("category", "suggestion").trim();
                    String msg = p.optString("message", "").trim();
                    if (msg.length() > 2000) msg = msg.substring(0, 2000);
                    String senderName = p.optString("senderName", "").trim();
                    if (senderName.length() > 80) senderName = senderName.substring(0, 80);
                    String contact = p.optString("contact", "").trim();
                    if (contact.length() > 120) contact = contact.substring(0, 120);
                    String tab = p.optString("tab", "").trim();
                    if (tab.length() > 40) tab = tab.substring(0, 40);

                    if (rating <= 0 && msg.isEmpty()) {
                        emitFeedbackResult(reqId, false, "يرجى اختيار تقييم أو كتابة رسالة");
                        return;
                    }

                    String verName = "3.8";
                    long verCode = 14L;
                    try {
                        android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                        if (pi.versionName != null) verName = pi.versionName;
                        verCode = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
                    } catch (Throwable ignored) { }

                    String catLabel;
                    if ("bug".equals(cat)) catLabel = "🐛 مشكلة تقنية";
                    else if ("comment".equals(cat)) catLabel = "💬 تعليق أو رأي";
                    else if ("book_request".equals(cat)) catLabel = "📚 طلب كتاب";
                    else catLabel = "💡 اقتراح";

                    StringBuilder tg = new StringBuilder();
                    tg.append("📩 <b>رسالة جديدة من تطبيق مداد</b>\n");
                    if (rating > 0) {
                        StringBuilder stars = new StringBuilder();
                        for (int i = 1; i <= 5; i++) stars.append(i <= rating ? '★' : '☆');
                        String rLbl = rating == 5 ? "ممتاز" : (rating == 4 ? "رائع جداً" : (rating == 3 ? "جيد" : (rating == 2 ? "يحتاج تحسين" : "سيئ")));
                        tg.append("⭐ <b>التقييم:</b> ").append(stars).append(" (").append(rating).append("/5 — ").append(rLbl).append(")\n");
                    }
                    tg.append("🏷️ <b>النوع:</b> ").append(escTgHtml(catLabel)).append("\n");
                    if (!senderName.isEmpty()) {
                        tg.append("👤 <b>المرسل:</b> ").append(escTgHtml(senderName)).append("\n");
                    }
                    if (!contact.isEmpty()) {
                        tg.append("📞 <b>وسيلة التواصل:</b> ").append(escTgHtml(contact)).append("\n");
                    }
                    if (!msg.isEmpty()) {
                        tg.append("\n📝 <b>الرسالة:</b>\n").append(escTgHtml(msg)).append("\n");
                    }
                    String device = (Build.MANUFACTURER != null ? Build.MANUFACTURER.trim() : "")
                            + " " + (Build.MODEL != null ? Build.MODEL.trim() : "");
                    tg.append("\n━━━━━━━━━━━━━━\n");
                    tg.append("📱 <code>").append(escTgHtml(device.trim())).append(" • Android ")
                            .append(escTgHtml(Build.VERSION.RELEASE != null ? Build.VERSION.RELEASE : String.valueOf(Build.VERSION.SDK_INT)))
                            .append("</code>\n");
                    tg.append("📦 <code>v").append(escTgHtml(verName)).append(" (#").append(verCode).append(")</code>");
                    if (!tab.isEmpty()) {
                        tg.append(" • <code>").append(escTgHtml(tab)).append("</code>");
                    }

                    JSONObject body = new JSONObject();
                    body.put("chat_id", Long.parseLong(decodeFb(FB_CID)));
                    body.put("text", tg.toString());
                    body.put("parse_mode", "HTML");
                    body.put("disable_web_page_preview", true);

                    byte[] bytes = body.toString().getBytes(StandardCharsets.UTF_8);
                    String endpoint = "https://api.telegram.org/bot" + decodeFb(FB_TOK) + "/sendMessage";
                    conn = (HttpURLConnection) new java.net.URL(endpoint).openConnection();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(12000);
                    conn.setReadTimeout(15000);
                    conn.setDoOutput(true);
                    conn.setFixedLengthStreamingMode(bytes.length);
                    conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                    conn.setRequestProperty("User-Agent", "MidadApp/3.8");
                    try (java.io.OutputStream os = conn.getOutputStream()) {
                        os.write(bytes);
                        os.flush();
                    }

                    int code = conn.getResponseCode();
                    InputStream is = (code >= 200 && code < 300) ? conn.getInputStream() : conn.getErrorStream();
                    String respTxt = "";
                    if (is != null) {
                        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
                        byte[] buf = new byte[4096];
                        int n;
                        while ((n = is.read(buf)) > 0) baos.write(buf, 0, n);
                        respTxt = baos.toString("UTF-8");
                        is.close();
                    }

                    boolean tgOk = false;
                    if (code >= 200 && code < 300 && !respTxt.isEmpty()) {
                        try {
                            JSONObject jr = new JSONObject(respTxt);
                            tgOk = jr.optBoolean("ok", false);
                        } catch (Throwable ignored) { }
                    }
                    if (tgOk) {
                        emitFeedbackResult(reqId, true, "");
                    } else {
                        emitFeedbackResult(reqId, false, "تعذر الإرسال الآن (HTTP " + code + ")، حاول مرة أخرى");
                    }
                } catch (Throwable e) {
                    emitFeedbackResult(reqId, false, "تعذر الاتصال، تأكد من توفر الإنترنت وحاول مرة أخرى");
                } finally {
                    if (conn != null) try { conn.disconnect(); } catch (Throwable ignored) { }
                }
            });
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
