package com.kotob.pro;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.BufferedOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * General-purpose Chromium WebView solver:
 * Runs in full-viewport hidden overlay (never 1px) so JS/Turnstile/responsive layouts work properly,
 * expands seamlessly for Turnstile or interactive downloads, and streams Cloudflare-protected same-origin
 * downloads directly via WebView fetch into BookStorage when HttpURLConnection TLS would get 403.
 */
public class WebSolver {
    public interface Callback {
        void onNeedUser(boolean show);
        void onStatus(String text);
        void onDone(JSONObject result);
    }

    private final Activity act;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final WebView wv;
    private volatile boolean active;
    private volatile int gen;
    private String mode = "html";
    private String script = "";
    private String targetUrl = "";
    private long startedAt;
    private volatile String lastScriptUrl = "";
    private volatile String lastBookPageUrl = "";
    private volatile boolean uiShown = false;
    private volatile int evalRetries = 0;
    private volatile int initialTimerSec = 0;
    private long runStartMs = 0L;
    private volatile long uiShownSinceMs = 0L;
    private volatile long timerZeroSinceMs = 0L;
    private volatile boolean wasOnAuth = false;
    private volatile int streamFallbackCount = 0;
    private final java.util.Set<String> failedStreamUrls = new java.util.HashSet<>();
    private Runnable pendingProbe;
    private Callback cb;

    private final Object streamLock = new Object();
    private volatile boolean streaming = false;
    private BookStorage.Target streamTarget = null;
    private BufferedOutputStream streamOut = null;
    private volatile long streamBytes = 0L;
    private volatile long streamTotal = 0L;
    private volatile long lastStreamUiAt = 0L;
    private String streamMime = "";
    private String streamDisp = "";
    private String streamUrl = "";
    private String streamRef = "";
    private String streamTitle = "";

    private boolean isSniffMode() {
        return "sniff_dl".equals(mode) || "sniff_dl_ui".equals(mode);
    }

    private boolean isNoorLoginMode() {
        return "noor_login".equals(mode);
    }

    private boolean isNoorCheckMode() {
        return "noor_check".equals(mode);
    }

    private static String buildNoorLoginCheckJs() {
        return "(function(){var u=(location.href||'').toLowerCase(),t=(document.title||'').toLowerCase(),txt=(document.body?document.body.innerText:''),h=(document.body?document.body.innerHTML:'').toLowerCase();" +
                "if(u.indexOf('accounts.google.com')>=0||u.indexOf('myaccount.google.com')>=0||u.indexOf('facebook.com/login')>=0) return 'OAUTH_FLOW';" +
                "var cf=(t.indexOf('just a moment')>=0||t.indexOf('attention required')>=0||t.indexOf('لحظة')>=0||!!document.querySelector('#challenge-form,#challenge-running,#challenge-stage,#cf-please-wait,.cf-browser-verification,iframe[src*=\"challenges.cloudflare.com\"]')||(h.indexOf('cf-turnstile')>=0&&txt.length<1800));" +
                "if(cf) return 'CF';" +
                "if(document.readyState==='loading'&&txt.length<120) return 'LOADING';" +
                "if(u.indexOf('noor-book.com')>=0){" +
                "  var authOpen=!!document.querySelector('#sign_up.in,#sign_up.show,#sign_up[style*=\"block\"],.modal.in .login_panel,.modal.show .login_panel')||u.indexOf('/user/login')>=0||u.indexOf('/user/signup')>=0||/\\/(?:login|register)(?:[\\/?#]|$)/.test(u);" +
                "  var hasProf=!!(" +
                "    document.querySelector('a[href*=\"/user/logout\"],a[href*=\"/logout\"],a[href*=\"/my_lib\"],a[href*=\"/user/profile\"],img[src*=\"/publice/profile_images/\"],img[src*=\"/profile_images/\"],.user_profile,.dropdown-user')" +
                "    ||(typeof window.is_logged!=='undefined'&&(window.is_logged===true||window.is_logged===1||window.is_logged==='1'))" +
                "    ||(typeof window.user_id!=='undefined'&&Number(window.user_id)>0)" +
                "  );" +
                "  var hasLoginLink=!!document.querySelector('a[href*=\"/user/login\"],a[href*=\"/user/signup\"],a[data-target=\"#sign_up\"]');" +
                "  if(!authOpen && hasProf){" +
                "    var nmEl=document.querySelector('.user_profile,.dropdown-user,.profile_name,a[href*=\"/user/profile\"],img[src*=\"profile_images\"]');" +
                "    var nm=nmEl?(nmEl.getAttribute('alt')||nmEl.innerText||'').trim().split('\\n')[0]:'';" +
                "    if(/^(?:مكتبتي|تسجيل|حسابي|الملف الشخصي|my library)$/i.test(nm)) nm='';" +
                "    return 'NOOR_LOGGED_IN:'+nm;" +
                "  }" +
                "  if(!authOpen && hasLoginLink && document.readyState==='complete') return 'NOOR_NEED_LOGIN_IDLE';" +
                "  return 'NOOR_NEED_LOGIN';" +
                "}" +
                "return 'LOADING';})()";
    }

    public void verifyNoorLoginNow() {
        h.post(() -> {
            if (!active || !isNoorLoginMode() || wv == null) return;
            final int g = gen;
            emitStatus("جاري التحقق من حالة تسجيل الدخول في مكتبة نور...");
            wv.evaluateJavascript(buildNoorLoginCheckJs(), val -> {
                if (!active || g != gen || !isNoorLoginMode()) return;
                String st = unquoteJson(val).trim();
                if (st.startsWith("NOOR_LOGGED_IN:")) {
                    try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }
                    String userName = st.substring("NOOR_LOGGED_IN:".length()).trim();
                    JSONObject o = new JSONObject();
                    try {
                        o.put("ok", true);
                        o.put("loggedIn", true);
                        o.put("userName", userName);
                    } catch (Exception ignored) { }
                    finishSuccess(o);
                } else {
                    emitStatus("لم يكتمل تسجيل الدخول بعد — أكمل الدخول بالبريد أو Google في الصفحة ثم اضغط «تم الدخول ✓»");
                }
            });
        });
    }

    public boolean canGoBack() {
        return wv != null && wv.canGoBack();
    }

    public void goBack() {
        if (wv != null && wv.canGoBack()) wv.goBack();
    }

    private void revealUi(boolean show) {
        uiShown = show;
        if (show) {
            if (uiShownSinceMs == 0L) uiShownSinceMs = System.currentTimeMillis();
        } else {
            uiShownSinceMs = 0L;
        }
        if (cb != null) cb.onNeedUser(show);
    }

    private void scheduleProbe(final int g, long delayMs) {
        if (pendingProbe != null) h.removeCallbacks(pendingProbe);
        pendingProbe = () -> probe(g);
        h.postDelayed(pendingProbe, delayMs);
    }

    private void emitStatus(final String text) {
        if (text == null || text.isEmpty()) return;
        h.post(() -> { if (cb != null) cb.onStatus(text); });
    }

    private void emitProgress(final String text, final int prepPct, final int timerSec) {
        if (text == null || text.isEmpty()) return;
        emitStatus(text + "||" + Math.max(1, Math.min(45, prepPct)) + "||" + Math.max(0, timerSec));
    }

    private void cleanupStream() {
        synchronized (streamLock) {
            streaming = false;
            if (streamOut != null) {
                try { streamOut.close(); } catch (Exception ignored) { }
                streamOut = null;
            }
            if (streamTarget != null) {
                BookStorage.finalizeTarget(act, streamTarget, false);
                streamTarget = null;
            }
            streamBytes = 0L;
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    public WebSolver(Activity act, WebView wv) {
        this.act = act;
        this.wv = wv;
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        String cleanUa = (Http.userAgent != null ? Http.userAgent : "")
                .replaceAll(";\\s*wv\\b", "")
                .replaceAll("Version/\\d+\\.\\d+\\s+", "");
        s.setUserAgentString(cleanUa.isEmpty() ? Http.userAgent : cleanUa);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(wv, true);

        wv.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void report(String jsonStr) {
                final int g = gen;
                h.post(() -> {
                    if (!active || g != gen) return;
                    try {
                        finishSuccess(new JSONObject(jsonStr));
                    } catch (Exception e) {
                        JSONObject o = new JSONObject();
                        try { o.put("ok", true); o.put("result", jsonStr); } catch (Exception ignored) { }
                        finishSuccess(o);
                    }
                });
            }

            @JavascriptInterface
            public void streamMeta(int sid, String ct, String cd, long totalLen) {
                synchronized (streamLock) {
                    if (!active || !streaming || sid != gen) return;
                    if (ct != null && !ct.isEmpty()) streamMime = ct.toLowerCase(Locale.ROOT);
                    if (cd != null && !cd.isEmpty()) streamDisp = cd;
                    if (totalLen > 0) streamTotal = totalLen;
                }
            }

            @JavascriptInterface
            public void streamChunk(int sid, String b64) {
                if (b64 == null || b64.isEmpty()) return;
                synchronized (streamLock) {
                    if (!active || !streaming || sid != gen) return;
                    try {
                        byte[] data = Base64.decode(b64, Base64.DEFAULT);
                        if (data == null || data.length == 0) return;
                        if (streamOut == null) {
                            String head = new String(data, 0, Math.min(data.length, 320), StandardCharsets.UTF_8).trim().toLowerCase(Locale.ROOT);
                            if ((head.startsWith("<!doctype") || head.startsWith("<html") || head.contains("<title>just a moment"))
                                    && !head.startsWith("%pdf")) {
                                final String failedU = streamUrl;
                                cleanupStream();
                                h.post(() -> {
                                    if (!active || sid != gen) return;
                                    if (failedU != null && failedU.toLowerCase(Locale.ROOT).contains("noor-book.com")) {
                                        handleStreamFallbackOnUi(sid, "");
                                    } else {
                                        emitDirectHit(failedU, streamDisp, streamMime, streamRef);
                                    }
                                });
                                return;
                            }
                            String ext = detectStreamExt(data, streamMime, streamDisp, streamUrl);
                            String cleanDisp = extractDispName(streamDisp);
                            String cleanSt = streamTitle == null ? "" : streamTitle
                                    .replaceAll("(?i)^(?:تحميل\\s+وقراءة\\s+|تحميل\\s+|قراءة\\s+)?(?:كتاب\\s+)?", "")
                                    .replaceAll("(?i)\\s*[-–|].*$", "")
                                    .trim();
                            String baseName = cleanSt.length() >= 2 ? cleanSt : cleanDisp;
                            if (baseName.isEmpty()) {
                                String seg = Uri.parse(streamUrl).getLastPathSegment();
                                if (seg != null && !seg.isEmpty() && !"downloading".equalsIgnoreCase(seg)) baseName = seg;
                            }
                            String clean = BookStorage.sanitizeFilename(baseName.isEmpty() ? ("Midad_" + System.currentTimeMillis()) : baseName, ext);
                            streamTarget = BookStorage.createTarget(act, clean);
                            streamOut = new BufferedOutputStream(streamTarget.out, 262144);
                        }
                        streamOut.write(data);
                        streamBytes += data.length;
                        long now = System.currentTimeMillis();
                        if (now - lastStreamUiAt > 300L) {
                            lastStreamUiAt = now;
                            int stPct = streamTotal > 0
                                    ? Math.min(99, 45 + (int) Math.round(54.0 * streamBytes / streamTotal))
                                    : Math.min(95, 48 + (int) Math.min(47L, streamBytes / 81920L));
                            emitStatus("جاري تحميل الكتاب داخل مداد (" + fmtStreamSize(streamBytes) + ")||" + stPct + "||0");
                        }
                    } catch (Exception e) {
                        cleanupStream();
                        h.post(() -> {
                            if (active && sid == gen) emitDirectHit(streamUrl, streamDisp, streamMime, streamRef);
                        });
                    }
                }
            }

            @JavascriptInterface
            public void streamDone(int sid) {
                synchronized (streamLock) {
                    if (!active || !streaming || sid != gen) return;
                    streaming = false;
                    BookStorage.Target tgt = streamTarget;
                    BufferedOutputStream bos = streamOut;
                    long total = streamBytes;
                    streamTarget = null;
                    streamOut = null;
                    if (tgt == null || bos == null || total <= 0) {
                        if (bos != null) try { bos.close(); } catch (Exception ignored) { }
                        if (tgt != null) BookStorage.finalizeTarget(act, tgt, false);
                        h.post(() -> {
                            if (active && sid == gen) emitDirectHit(streamUrl, streamDisp, streamMime, streamRef);
                        });
                        return;
                    }
                    try {
                        bos.flush();
                    } catch (Exception ignored) { }
                    BookStorage.finalizeTarget(act, tgt, true);
                    JSONObject res = new JSONObject();
                    try {
                        res.put("ok", true);
                        res.put("savedLocal", true);
                        res.put("uri", tgt.contentUri != null ? tgt.contentUri.toString() : "");
                        res.put("fileName", tgt.displayName != null ? tgt.displayName : "book.pdf");
                        res.put("bytes", total);
                        res.put("dlUrl", streamUrl);
                        res.put("referer", streamRef);
                    } catch (Exception ignored) { }
                    h.post(() -> {
                        if (active && sid == gen) finishSuccess(res);
                    });
                }
            }

            @JavascriptInterface
            public void streamFallback(int sid) {
                streamFallbackUrl(sid, "");
            }

            @JavascriptInterface
            public void streamFallbackUrl(int sid, String finalUrl) {
                final String candidateUrl = (finalUrl != null && !finalUrl.trim().isEmpty()) ? finalUrl.trim() : "";
                cleanupStream();
                h.post(() -> {
                    if (!active || sid != gen) return;
                    handleStreamFallbackOnUi(sid, candidateUrl);
                });
            }

            @JavascriptInterface
            public void streamHandoffNative(int sid, String finalUrl, String disp, String mime) {
                cleanupStream();
                h.post(() -> {
                    if (!active || sid != gen) return;
                    if (finalUrl != null && !finalUrl.trim().isEmpty()) {
                        emitDirectHit(finalUrl.trim(), disp != null ? disp : streamDisp, mime != null ? mime : streamMime, streamRef);
                    } else {
                        handleStreamFallbackOnUi(sid, "");
                    }
                });
            }

            @JavascriptInterface
            public void startNoorStream(final String dlUrl) {
                final int g = gen;
                h.post(() -> {
                    if (!active || g != gen || streaming || dlUrl == null || dlUrl.trim().isEmpty()) return;
                    finishSniffHit(dlUrl.trim(), "", "application/pdf", wv.getUrl());
                });
            }
        }, "KWS");

        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView.HitTestResult hr = view.getHitTestResult();
                if (hr != null && hr.getExtra() != null && !hr.getExtra().isEmpty()) {
                    String u = hr.getExtra();
                    if (isSniffMode() && isBlockedNoorNav(u)) {
                        emitStatus("تم منع التحويل لصفحة الترقية المدفوعة — انتظر العدّاد أو اختر النسخة المجانية");
                        return false;
                    }
                    if (isSniffMode() && looksLikeBookFile(u)) {
                        finishSniffHit(u, "", "", view.getUrl());
                        return false;
                    }
                    if (u.startsWith("http://") || u.startsWith("https://")) {
                        wv.loadUrl(u);
                        return false;
                    }
                }
                if (resultMsg != null && resultMsg.obj instanceof WebView.WebViewTransport) {
                    final WebView tmp = new WebView(view.getContext());
                    tmp.setWebViewClient(new WebViewClient() {
                        @Override
                        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                            String u = r != null && r.getUrl() != null ? r.getUrl().toString() : "";
                            if (isSniffMode() && isBlockedNoorNav(u)) {
                                emitStatus("تم منع التحويل لصفحة الترقية المدفوعة — انتظر العدّاد أو اختر النسخة المجانية");
                            } else if (isSniffMode() && looksLikeBookFile(u) && !isNoorInternalDownload(u) && !isProtectedOrGatewayDownload(u)) {
                                finishSniffHit(u, "", "", wv.getUrl());
                            } else if (u.startsWith("http://") || u.startsWith("https://")) {
                                wv.loadUrl(u);
                            }
                            tmp.destroy();
                            return true;
                        }
                    });
                    ((WebView.WebViewTransport) resultMsg.obj).setWebView(tmp);
                    resultMsg.sendToTarget();
                    return true;
                }
                return false;
            }
        });

        wv.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                final int g = gen;
                h.post(() -> {
                    if (!active || g != gen || !isSniffMode()) return;
                    if (url == null || url.isEmpty()) return;
                    if (url.startsWith("blob:") || url.startsWith("data:")) {
                        startBlobDownloadStream(g, url, contentDisposition, mimetype, wv.getUrl());
                        return;
                    }
                    finishSniffHit(url, contentDisposition, mimetype, wv.getUrl());
                });
            }
        });

        wv.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String u = req != null && req.getUrl() != null ? req.getUrl().toString() : "";
                trackBookPageUrl(u);
                if (isSniffMode() && isBlockedNoorNav(u)) {
                    emitStatus("تم منع التحويل لصفحة الترقية المدفوعة — انتظر العدّاد أو اختر النسخة المجانية");
                    return true;
                }
                if (isSniffMode() && looksLikeBookFile(u) && !isNoorInternalDownload(u) && !isProtectedOrGatewayDownload(u)) {
                    finishSniffHit(u, "", "", view.getUrl());
                    return true;
                }
                if (!u.startsWith("http://") && !u.startsWith("https://") && !u.startsWith("about:")) {
                    return true;
                }
                return false;
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                lastScriptUrl = "";
                trackBookPageUrl(url);
                if (active && isSniffMode() && url != null && url.toLowerCase(Locale.ROOT).contains("noor-book.com")) {
                    injectNoorTimerBoost(view);
                    scheduleProbe(gen, 240);
                } else if (active && (isNoorLoginMode() || isNoorCheckMode())) {
                    scheduleProbe(gen, 350);
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                trackBookPageUrl(url);
                boolean isNoor = url != null && url.toLowerCase(Locale.ROOT).contains("noor-book.com");
                if (active && isSniffMode() && isNoor) {
                    injectNoorTimerBoost(view);
                }
                scheduleProbe(gen, isNoor ? 70 : 150);
            }
        });
    }

    private void injectNoorTimerBoost(WebView view) {
        if (view == null) return;
        String boostJs = "(function(){try{"
                + "if(window.__ktbEarlyNoorBoost)return;window.__ktbEarlyNoorBoost=1;"
                + "var re=/the_time|go_gownload|download_timer|timer_count|download_time|wait_time/i;"
                + "var isVis=function(el){if(!el)return false;var st=getComputedStyle(el);if(st.display==='none'||st.visibility==='hidden'||parseFloat(st.opacity)===0)return false;var r=el.getBoundingClientRect();return r.width>16&&r.height>16;};"
                + "var hasCap=function(){var els=document.querySelectorAll('.cf-turnstile,.g-recaptcha,iframe[src*=\"challenges.cloudflare.com\"],iframe[src*=\"recaptcha\"],iframe[src*=\"turnstile\"],iframe[src*=\"hcaptcha\"],[id*=\"captcha\"]');for(var i=0;i<els.length;i++){if(isVis(els[i]))return true;}return false;};"
                + "['setInterval','setTimeout'].forEach(function(k){"
                + "var orig=window[k];if(typeof orig!=='function')return;"
                + "window[k]=function(fn,ms){var args=Array.prototype.slice.call(arguments);"
                + "try{if(typeof fn==='function'&&Number(ms)>=200&&!hasCap()&&re.test(Function.prototype.toString.call(fn))){args[1]=20;}}catch(_){}"
                + "return orig.apply(this,args);};});"
                + "}catch(_){}})();";
        try { view.evaluateJavascript(boostJs, null); } catch (Throwable ignored) { }
    }

    private void trackBookPageUrl(String u) {
        if (u == null || u.isEmpty()) return;
        String low = u.toLowerCase(Locale.ROOT);
        if (low.contains("noor-book.com")) {
            String dec = low;
            try { dec = java.net.URLDecoder.decode(u, "UTF-8").toLowerCase(Locale.ROOT); } catch (Exception ignored) { }
            if ((dec.contains("/كتاب-") || dec.contains("/ebook-") || dec.contains("/book/"))
                    && !dec.contains("/book/review/") && !dec.contains("internal_download") && !dec.contains("search_for=")) {
                lastBookPageUrl = u;
            }
        }
    }

    private void finishSniffHit(final String dlUrl, final String disp, final String mime, final String ref) {
        final int g = gen;
        h.post(() -> {
            if (!active || g != gen || streaming || dlUrl == null || dlUrl.isEmpty()) return;
            try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }
            String curPage = wv.getUrl();
            String effectiveRef = !lastBookPageUrl.isEmpty() ? lastBookPageUrl : ((ref != null && !ref.isEmpty()) ? ref : curPage);
            String curTitle = wv.getTitle() != null ? wv.getTitle() : "";
            curTitle = curTitle.replaceAll("(?i)\\s*[-–|]\\s*(مكتبة نور|Noor Book|مكتبة كتبي|كتبي|Kotobati|Scribd|OceanofPDF|Anna's Archive).*$", "").trim();
            // Stream via WebView fetch on Cloudflare-bound origins; hand off independent CDN/mirror URLs directly to fast native DownloadService.
            String dlLow = dlUrl.toLowerCase(Locale.ROOT);
            boolean isRedirectTokenHost = dlLow.contains("scribd.com") || dlLow.contains("scribdassets.com");
            boolean alreadyFailed = failedStreamUrls.contains(dlLow);
            boolean sameOrg = sameOrigin(dlUrl, curPage);
            boolean cfBound = isCloudflareBoundHost(dlLow);
            if (!cfBound && !sameOrg) {
                emitDirectHit(dlUrl, disp, mime, effectiveRef);
                return;
            }
            boolean tryStream = !alreadyFailed && !isRedirectTokenHost && (sameOrg
                    || (dlLow.contains("www.noor-book.com") && (curPage == null || curPage.toLowerCase(Locale.ROOT).contains("www.noor-book.com"))));
            if (tryStream) {
                startWebViewStream(g, dlUrl, disp, mime, (effectiveRef != null && !effectiveRef.isEmpty()) ? effectiveRef : targetUrl, curTitle);
                return;
            }
            if (cfBound && !alreadyFailed && !sameOrg && (dlLow.startsWith("http://") || dlLow.startsWith("https://"))) {
                failedStreamUrls.add(dlLow);
                lastBookPageUrl = (effectiveRef != null && !effectiveRef.isEmpty()) ? effectiveRef : lastBookPageUrl;
                wv.loadUrl(dlUrl);
                scheduleProbe(g, 350);
                return;
            }
            emitDirectHit(dlUrl, disp, mime, effectiveRef);
        });
    }

    private void handleStreamFallbackOnUi(final int sid, final String candidateUrl) {
        if (!active || sid != gen) return;
        streamFallbackCount++;
        String useUrl = !candidateUrl.isEmpty() ? candidateUrl : streamUrl;
        if (useUrl == null || useUrl.isEmpty()) useUrl = targetUrl;
        String lowUse = useUrl.toLowerCase(Locale.ROOT);
        failedStreamUrls.add(lowUse);
        if (streamUrl != null && !streamUrl.isEmpty()) failedStreamUrls.add(streamUrl.toLowerCase(Locale.ROOT));

        String curWvu = wv.getUrl() != null ? wv.getUrl() : "";
        // If extracted/redirected URL is a different direct CDN or binary file, try DownloadService or stream once
        if (!useUrl.equalsIgnoreCase(streamUrl) && streamFallbackCount <= 2) {
            if (!sameOrigin(useUrl, curWvu) || looksLikeBinaryExt(useUrl)) {
                if (!sameOrigin(useUrl, curWvu)) {
                    emitDirectHit(useUrl, streamDisp, streamMime, streamRef);
                    return;
                }
                startWebViewStream(sid, useUrl, streamDisp, streamMime, streamRef, streamTitle);
                return;
            }
        }

        if ("sniff_dl_ui".equals(mode) && isCloudflareBoundHost(lowUse)) {
            if (streamFallbackCount <= 2 && !useUrl.equalsIgnoreCase(curWvu)) {
                emitStatus("جاري التحقق من رابط التحميل عبر المتصفح...");
                if (!uiShown) revealUi(true);
                wv.loadUrl(useUrl);
                scheduleProbe(gen, 500);
                return;
            }
            // Prevent infinite reload loops: return cleanly to book page & let user complete any verification
            String recoverUrl = !lastBookPageUrl.isEmpty() ? lastBookPageUrl : targetUrl;
            if (!uiShown) revealUi(true);
            emitStatus("اضغط زر التحميل أو أكمل التحقق داخل الصفحة وسيبدأ الحفظ مباشرة");
            if (recoverUrl != null && !recoverUrl.isEmpty() && !recoverUrl.equalsIgnoreCase(curWvu)
                    && (lowUse.contains("internal_download") || lowUse.contains("/downloading") || lowUse.contains("/book/download/"))) {
                wv.loadUrl(recoverUrl);
            }
            scheduleProbe(gen, 700);
            return;
        }
        emitDirectHit(useUrl, streamDisp, streamMime, streamRef);
    }

    private static boolean looksLikeBinaryExt(String u) {
        if (u == null) return false;
        String p = u.toLowerCase(Locale.ROOT).split("[?#]")[0];
        return p.endsWith(".pdf") || p.endsWith(".epub") || p.endsWith(".azw3")
                || p.endsWith(".mobi") || p.endsWith(".cbz") || p.endsWith(".djvu");
    }

    private void emitDirectHit(final String dlUrl, final String disp, final String mime, final String ref) {
        final int g = gen;
        h.post(() -> {
            if (!active || g != gen || dlUrl == null || dlUrl.isEmpty()) return;
            try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }
            JSONObject res = new JSONObject();
            try {
                res.put("ok", true);
                res.put("dlUrl", dlUrl);
                res.put("disposition", disp != null ? disp : "");
                res.put("mime", mime != null ? mime : "");
                res.put("referer", (ref != null && !ref.isEmpty()) ? ref : targetUrl);
                res.put("cookie", Http.safeGetCookie(dlUrl));
            } catch (Exception ignored) { }
            finishSuccess(res);
        });
    }

    private void startWebViewStream(final int g, final String dlUrl, final String disp, final String mime, final String ref, final String docTitle) {
        synchronized (streamLock) {
            cleanupStream();
            streaming = true;
            streamMime = mime != null ? mime.toLowerCase(Locale.ROOT) : "";
            streamDisp = disp != null ? disp : "";
            streamUrl = dlUrl;
            streamRef = ref != null ? ref : targetUrl;
            streamTitle = docTitle != null ? docTitle : "";
            streamBytes = 0L;
            streamTotal = 0L;
            lastStreamUiAt = 0L;
        }
        emitStatus("جاري بدء التحميل المباشر داخل مداد...||45||0");
        String js = "(async function(sid, u, refUrl){"
                + "try{"
                + "var ac=new AbortController(), tm=setTimeout(function(){ac.abort();},45000);"
                + "var opts={credentials:'include',signal:ac.signal};"
                + "try{var ro=new URL(refUrl||location.href,location.href);if(ro.origin===location.origin)opts.referrer=ro.href;}catch(_){}"
                + "var r=await fetch(u,opts);"
                + "clearTimeout(tm);"
                + "var fu=(r&&r.url)?r.url:'';"
                + "var ct=(r.headers.get('content-type')||'').toLowerCase();"
                + "if(!r.ok || ct.indexOf('text/html')>=0){"
                + "  var nextU=fu;"
                + "  try{var ht=await r.text();"
                + "    var mMeta=ht.match(/http-equiv=[\"']refresh[\"'][^>]*content=[\"'][^\"']*url=([^\"'\\s>]+)/i);"
                + "    var mJs=ht.match(/(?:window\\.location(?:\\.href)?|location\\.replace)\\s*[=(]\\s*[\"']([^\"']+)[\"']/i);"
                + "    var mPdf=ht.match(/href=[\"']([^\"']*(?:\\/downloading\\/|\\/download_file|\\/pubup\\/|\\.pdf|\\.epub)[^\"']*)[\"']/i);"
                + "    var mForm=ht.match(/<form[^>]+action=[\"']([^\"']*(?:downloading|internal_download)[^\"']*)[\"']/i);"
                + "    var cand=(mMeta&&mMeta[1])||(mPdf&&mPdf[1])||(mJs&&mJs[1])||(mForm&&mForm[1])||'';"
                + "    if(cand){cand=cand.replace(/&amp;/g,'&');nextU=new URL(cand,fu||u||location.href).href;}"
                + "  }catch(_){}"
                + "  window.KWS&&(KWS.streamFallbackUrl?KWS.streamFallbackUrl(sid,nextU||''):KWS.streamFallback(sid));return;"
                + "}"
                + "var cd=r.headers.get('content-disposition')||'';"
                + "var cl=parseInt(r.headers.get('content-length')||'0',10)||0;"
                + "try{if(fu && /^https?:/i.test(fu)){var fOrg=new URL(fu,location.href).origin;if(fOrg!==location.origin && !/noor-book\\.com|kotobati\\.com|hindawi\\.org|annas-archive|oceanofpdf\\.com|welib\\./i.test(fu)){try{ac.abort();}catch(_){}window.KWS&&KWS.streamHandoffNative&&KWS.streamHandoffNative(sid,fu,cd,ct);return;}}}catch(_){}"
                + "var rd=r.body&&r.body.getReader?r.body.getReader():null;"
                + "if(!rd){window.KWS&&(KWS.streamFallbackUrl?KWS.streamFallbackUrl(sid,fu):KWS.streamFallback(sid));return;}"
                + "window.KWS&&KWS.streamMeta(sid,ct,cd,cl);"
                + "var acc=[],accLen=0,CHUNK=196608;"
                + "function flush(){if(!accLen)return;var u8=new Uint8Array(accLen),p=0;for(var i=0;i<acc.length;i++){u8.set(acc[i],p);p+=acc[i].length;}acc=[];accLen=0;var s='';for(var j=0;j<u8.length;j+=8192){s+=String.fromCharCode.apply(null,u8.subarray(j,j+8192));}window.KWS&&KWS.streamChunk(sid,btoa(s));}"
                + "while(true){var st=await rd.read();if(st.done)break;if(st.value&&st.value.length){acc.push(st.value);accLen+=st.value.length;if(accLen>=CHUNK)flush();}}"
                + "flush();"
                + "window.KWS&&KWS.streamDone(sid);"
                + "}catch(e){window.KWS&&KWS.streamFallback(sid);}"
                + "})(" + g + "," + JSONObject.quote(dlUrl) + "," + JSONObject.quote(streamRef) + ");";
        wv.evaluateJavascript(js, null);
    }

    private void startBlobDownloadStream(final int g, final String blobUrl, final String disp, final String mime, final String ref) {
        synchronized (streamLock) {
            cleanupStream();
            streaming = true;
            streamMime = mime != null ? mime.toLowerCase(Locale.ROOT) : "application/pdf";
            streamDisp = disp != null ? disp : "";
            streamUrl = blobUrl;
            streamRef = (ref != null && !ref.isEmpty()) ? ref : targetUrl;
            String curTitle = wv.getTitle() != null ? wv.getTitle() : "";
            streamTitle = curTitle.replaceAll("(?i)\\s*[-–|]\\s*(Telegram|تيليجرام).*$", "").trim();
            streamBytes = 0L;
            streamTotal = 0L;
            lastStreamUiAt = 0L;
        }
        emitStatus("جاري حفظ الملف المحمّل داخل مجلد Midad...||50||0");
        String js = "(async function(sid, u, fallbackDisp, fallbackMime){"
                + "try{"
                + "var r=await fetch(u);"
                + "if(!r.ok){window.KWS&&KWS.streamFallback(sid);return;}"
                + "var b=await r.blob();"
                + "var ct=(b.type||fallbackMime||'application/pdf').toLowerCase();"
                + "var ab=await b.arrayBuffer();"
                + "var u8=new Uint8Array(ab);"
                + "if(!u8||!u8.length){window.KWS&&KWS.streamFallback(sid);return;}"
                + "window.KWS&&KWS.streamMeta(sid,ct,fallbackDisp||'',u8.length);"
                + "var CHUNK=49152;"
                + "for(var off=0;off<u8.length;off+=CHUNK){"
                + "  var end=Math.min(u8.length,off+CHUNK);"
                + "  var s='';"
                + "  for(var j=off;j<end;j+=8192){s+=String.fromCharCode.apply(null,u8.subarray(j,Math.min(end,j+8192)));}"
                + "  window.KWS&&KWS.streamChunk(sid,btoa(s));"
                + "}"
                + "window.KWS&&KWS.streamDone(sid);"
                + "}catch(e){window.KWS&&KWS.streamFallback(sid);}"
                + "})(" + g + "," + JSONObject.quote(blobUrl) + "," + JSONObject.quote(disp != null ? disp : "") + "," + JSONObject.quote(mime != null ? mime : "") + ");";
        wv.evaluateJavascript(js, null);
    }

    public boolean isRunning() { return active; }

    public void run(String url, String mode, String customScript, Callback callback) {
        gen++;
        h.removeCallbacksAndMessages(null);
        pendingProbe = null;
        cleanupStream();
        this.active = true;
        this.targetUrl = url;
        this.mode = (mode == null || mode.isEmpty()) ? "html" : mode;
        this.script = customScript == null ? "" : customScript;
        this.cb = callback;
        this.startedAt = System.currentTimeMillis();
        this.runStartMs = this.startedAt;
        this.initialTimerSec = 0;
        this.uiShownSinceMs = 0L;
        this.timerZeroSinceMs = 0L;
        this.wasOnAuth = false;
        this.streamFallbackCount = 0;
        this.failedStreamUrls.clear();
        this.lastScriptUrl = "";
        this.lastBookPageUrl = "";
        this.uiShown = false;
        this.evalRetries = 0;
        try {
            wv.evaluateJavascript("try{if(window.__ktbNoorIv){clearInterval(window.__ktbNoorIv);window.__ktbNoorIv=0;}window.__ktbNoorIvRunning=false;if(window.__ktbNoorObs){window.__ktbNoorObs.disconnect();window.__ktbNoorObs=null;}window.__ktbNoorNoMatch=0;}catch(_){}", null);
        } catch (Throwable ignored) { }
        wv.stopLoading();
        if (isNoorLoginMode()) {
            revealUi(true);
            emitStatus("جاري فتح صفحة تسجيل الدخول في مكتبة نور...");
        } else {
            revealUi(false);
        }
        wv.loadUrl(url);

        final int g = gen;
        scheduleDeadlineGuard(g);
    }

    private void scheduleDeadlineGuard(final int g) {
        long stepMs = (isNoorLoginMode() || isNoorCheckMode()) ? 2500L : (isSniffMode() ? ("sniff_dl_ui".equals(mode) ? 2500L : 1000L) : 16000L);
        h.postDelayed(() -> {
            if (!active || g != gen || streaming) return;
            long now = System.currentTimeMillis();
            long elapsed = now - startedAt;
            if (isNoorLoginMode()) {
                if (elapsed >= 180000L) {
                    finishError("NOOR_LOGIN_TIMEOUT");
                    return;
                }
                scheduleDeadlineGuard(g);
                return;
            }
            if (isNoorCheckMode()) {
                if (elapsed >= 10000L) {
                    finishError("NOOR_CHECK_TIMEOUT");
                    return;
                }
                scheduleDeadlineGuard(g);
                return;
            }
            if (!isSniffMode()) {
                if (elapsed >= 16000L) {
                    finishError("SOLVER_TIMEOUT");
                }
                return;
            }
            boolean isNoorDeadline = (targetUrl != null && targetUrl.toLowerCase(Locale.ROOT).contains("noor-book.com"))
                    || (wv != null && wv.getUrl() != null && wv.getUrl().toLowerCase(Locale.ROOT).contains("noor-book.com"));
            if ("sniff_dl_ui".equals(mode)) {
                boolean timedOut = uiShown
                        ? (wasOnAuth ? (elapsed >= 150000L) : ((uiShownSinceMs > 0L ? (now - uiShownSinceMs) >= 38000L : false) || elapsed >= 45000L))
                        : (elapsed >= (initialTimerSec > 0 ? 32000L : 22000L));
                if (timedOut) {
                    finishError("SOLVER_TIMEOUT");
                    return;
                }
            } else if (elapsed >= (isNoorDeadline ? 15000L : 10500L)) {
                finishError("SOLVER_TIMEOUT");
                return;
            }
            scheduleDeadlineGuard(g);
        }, stepMs);
    }

    public void cancel() {
        if (!active) return;
        cleanupStream();
        finishError("cancelled");
    }

    private void probe(final int g) {
        if (!active || g != gen || streaming) return;
        if (isNoorLoginMode() || isNoorCheckMode()) {
            wv.evaluateJavascript(buildNoorLoginCheckJs(), val -> {
                if (!active || g != gen) return;
                String st = unquoteJson(val).trim();
                if ("LOADING".equals(st)) {
                    scheduleProbe(g, 250);
                    return;
                }
                if (st.startsWith("NOOR_LOGGED_IN:")) {
                    try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }
                    String userName = st.substring("NOOR_LOGGED_IN:".length()).trim();
                    JSONObject o = new JSONObject();
                    try {
                        o.put("ok", true);
                        o.put("loggedIn", true);
                        o.put("userName", userName);
                    } catch (Exception ignored) { }
                    finishSuccess(o);
                    return;
                }
                if (isNoorCheckMode()) {
                    if ("CF".equals(st)) {
                        long elapsed = System.currentTimeMillis() - startedAt;
                        if (elapsed > 5500L) {
                            finishError("CF_BLOCKED");
                            return;
                        }
                        scheduleProbe(g, 450);
                        return;
                    }
                    JSONObject o = new JSONObject();
                    try {
                        o.put("ok", true);
                        o.put("loggedIn", false);
                    } catch (Exception ignored) { }
                    finishSuccess(o);
                    return;
                }
                if ("OAUTH_FLOW".equals(st)) {
                    wasOnAuth = true;
                    if (!uiShown) revealUi(true);
                    emitStatus("أكمل تسجيل الدخول بحساب Google، أو ارجع للدخول بالبريد وكلمة المرور ثم اضغط «تم الدخول ✓»");
                    scheduleProbe(g, 700);
                    return;
                }
                if ("CF".equals(st)) {
                    if (!uiShown) revealUi(true);
                    emitStatus("أكمل التحقق الأمني للوصول إلى صفحة تسجيل الدخول في مكتبة نور");
                    scheduleProbe(g, 650);
                    return;
                }
                wasOnAuth = true;
                if (!uiShown) revealUi(true);
                emitStatus("سجّل دخولك في مكتبة نور (بالبريد وكلمة المرور أو Google) ثم اضغط «تم الدخول ✓»");
                scheduleProbe(g, 700);
            });
            return;
        }
        String checkJs =
                "(function(){var u=(location.href||'').toLowerCase(), du=''; try{du=decodeURIComponent(u);}catch(_){du=u;}" +
                "var t=(document.title||'').toLowerCase(), txt=(document.body?document.body.innerText:''), h=(document.body?document.body.innerHTML:'').toLowerCase();" +
                "var isVis=function(el){if(!el)return false;var st=getComputedStyle(el);if(st.display==='none'||st.visibility==='hidden'||parseFloat(st.opacity)===0)return false;var r=el.getBoundingClientRect();return r.width>16&&r.height>16;};" +
                "var hasVisCapIn=function(root){if(!root)return false;var els=root.querySelectorAll('.g-recaptcha,.cf-turnstile,iframe[src*=\"recaptcha\"],iframe[src*=\"hcaptcha\"],iframe[src*=\"turnstile\"],iframe[src*=\"challenges.cloudflare.com\"],[id*=\"captcha\"]');for(var i=0;i<els.length;i++){if(isVis(els[i]))return true;}return false;};" +
                "if(u.indexOf('accounts.google.com')>=0 || u.indexOf('myaccount.google.com')>=0 || u.indexOf('facebook.com/login')>=0 || u.indexOf('facebook.com/v')>=0) return 'OAUTH_FLOW';" +
                "var cf = (t.indexOf('just a moment')>=0 || t.indexOf('attention required')>=0 || t.indexOf('لحظة')>=0 || t.indexOf('انتظر لحظة')>=0 || !!document.querySelector('#challenge-form, #challenge-running, #challenge-stage, #challenge-error-text, #cf-please-wait, .cf-browser-verification, iframe[src*=\"challenges.cloudflare.com\"]') || (h.indexOf('cf-turnstile')>=0 && txt.length<1800));" +
                "if(cf) return 'CF';" +
                "if(u.indexOf('web.telegram.org')>=0){" +
                "  var tgHasChat=!!document.querySelector('.input-message-input, .chat-input-main, .bubbles, .chatlist-chat');" +
                "  var tgHasAuth=!!document.querySelector('.page-sign, .auth-image, .qr-container, .qr-canvas, input[type=\"tel\"], .input-field-phone, .page-signQR, .page-authCode');" +
                "  if(!tgHasChat && (tgHasAuth || (document.readyState==='complete' && txt.length<60))) return 'TG_AUTH';" +
                "  if(!tgHasChat) return 'LOADING';" +
                "}" +
                "if(u.indexOf('scribd.com')>=0 && (u.indexOf('/oauth/')>=0 || u.indexOf('/signup')>=0 || u.indexOf('/subscribe')>=0 || u.indexOf('/login')>=0)) return 'SCRIBD_AUTH';" +
                "if(u.indexOf('noor-book.com')>=0){" +
                "  if(window.__ktbNoorNoMatch===1) return 'NOOR_NOT_FOUND';" +
                "  if(document.readyState==='loading'&&!document.querySelector('#download_btn, a[onclick*=\"set_download_timer\"], .book-restult, #downloadModal.in, #downloadModal.show')) return 'LOADING';" +
                "  if(u.indexOf('/subscriptions')>=0 || u.indexOf('/premium')>=0 || u.indexOf('/upgrade')>=0 || u.indexOf('/vip')>=0) return 'NOOR_SUB';" +
                "  if(u.indexOf('/verification/user_validation')>=0) return 'NOOR_VERIFY';" +
                "  if(document.querySelector('#sign_up.in, #sign_up.show, #sign_up[style*=\"block\"], .modal.in .login_panel, .modal.show .login_panel') || u.indexOf('/user/login')>=0 || u.indexOf('/user/signup')>=0 || /\\/(?:login|register)(?:[\\/?#]|$)/.test(u)) return 'NOOR_AUTH';" +
                "  var mEl=document.querySelector('#downloadModal.in, #downloadModal.show, #downloadModal[style*=\"block\"]');" +
                "  if(mEl){" +
                "    var mTxt=mEl.innerText||'';" +
                "    if(mTxt.indexOf('ليس هناك طريقة لفتح هذه الكتب')>=0 || mTxt.indexOf('لا يمكن تحميل الكتب التي حقوق نشرها محفوظة')>=0 || mTxt.indexOf('غير متاح للتحميل')>=0 || mTxt.indexOf('تم حذفه بناء')>=0) return 'NOOR_LOCKED';" +
                "    if(mEl.querySelector('a[href*=\"internal_download\"], a[href*=\"/downloading/\"], a[href*=\"/download_file\"], a[href*=\"/pubup/\"], a[href$=\".pdf\"], a[href$=\".epub\"]')) return 'READY';" +
                "    if(hasVisCapIn(mEl) || /التحقق الأمني|أنا لست روبوت|verification_required/i.test(mTxt)) return 'NOOR_VERIFY';" +
                "    var tmEl=mEl.querySelector('#the_time, .timer_count, #download_timer, .download-timer')||document.querySelector('#the_time, .timer_count, #download_timer');" +
                "    var sec=tmEl?(tmEl.innerText||'').replace(/[^0-9]/g,''):'';" +
                "    if(!sec && typeof window.the_time==='number' && window.the_time>0) sec=String(Math.ceil(window.the_time/8));" +
                "    return sec?('NOOR_TIMER:'+sec):'NOOR_TIMER:0';" +
                "  }" +
                "  var dlBody=document.querySelector('.download-body');" +
                "  if(dlBody && (hasVisCapIn(dlBody) || /التحقق الأمني|أنا لست روبوت|verification_required/i.test(dlBody.innerText||''))){" +
                "    try{window.$&&window.$('#downloadModal').modal('show');}catch(_){}" +
                "    return 'NOOR_VERIFY';" +
                "  }" +
                "  var hasBookRes = Array.from(document.querySelectorAll('a[href]')).some(function(a){var x='';try{x=decodeURIComponent(a.href||'');}catch(_){x=a.href||'';}return (x.indexOf('/كتاب-')>=0||x.indexOf('/ebook-')>=0||(x.indexOf('/book/')>=0&&x.indexOf('/book/review/')<0&&x.indexOf('/book/internal_download')<0));});" +
                "  var hasDlCtrl = !!document.querySelector('a[href*=\"internal_download\"], a[href*=\"book_download\"], a[href*=\"/pubup/\"], a[onclick*=\"set_download_timer\"], a.download-btn, #download_btn, #the_time, .timer_count');" +
                "  var isLockedTxt = (txt.indexOf('ليس هناك طريقة لفتح هذه الكتب')>=0 || txt.indexOf('لا يمكن تحميل الكتب التي حقوق نشرها محفوظة')>=0 || txt.indexOf('غير متاح للتحميل')>=0 || txt.indexOf('تم حذفه بناء')>=0);" +
                "  if(u.indexOf('/book/review/')>=0 || (isLockedTxt && !hasDlCtrl && !hasBookRes)) return 'NOOR_LOCKED';" +
                "  if(du.indexOf('search_for=')>=0){" +
                "    if(window.__ktbNoorNoMatch===1) return 'NOOR_NOT_FOUND';" +
                "    if(!hasBookRes && document.readyState!=='loading' && (txt.indexOf('لم يتم العثور')>=0 || txt.indexOf('لا توجد نتائج')>=0)) return 'NOOR_NOT_FOUND';" +
                "    if(!hasBookRes) return 'NOOR_SEARCH_WAIT';" +
                "  }" +
                "  if((location.pathname==='/' || location.pathname==='') && !location.search && !hasBookRes) return 'NOOR_HOME';" +
                "}" +
                "if(u.indexOf('kotobati.com')>=0){" +
                "  if(window.__ktbKotobatiNoMatch===1) return 'KOTOBATI_NOT_FOUND';" +
                "  if(window.__ktbKotobatiLocked===1) return 'KOTOBATI_LOCKED';" +
                "  if(u.indexOf('/search')>=0 && document.readyState==='complete' && !document.querySelector('a[href*=\"/book/\"]')) return 'KOTOBATI_NOT_FOUND';" +
                "  if(u.indexOf('/book/')>=0 && u.indexOf('/book/download/')<0 && u.indexOf('/book/reading/')<0 && document.readyState==='complete' && !document.querySelector('a[href*=\"/book/download/\"], a[href*=\"/download/\"], a.download, [data-read-id]')) return 'KOTOBATI_LOCKED';" +
                "}" +
                "if(u.indexOf('hindawi.org')>=0){" +
                "  if(window.__ktbHindawiNoMatch===1) return 'HINDAWI_NOT_FOUND';" +
                "  if(u.indexOf('/search/')>=0 && document.readyState==='complete'){" +
                "    var hasHindawiBook=Array.from(document.querySelectorAll('a[href*=\"/books/\"]')).some(function(a){try{var p=new URL(a.href,location.href).pathname;return /\\/books\\/[^\\/?#]+/i.test(p);}catch(_){return false;}});" +
                "    if(!hasHindawiBook) return 'HINDAWI_NOT_FOUND';" +
                "  }" +
                "}" +
                "if(u.indexOf('annas-archive')>=0){" +
                "  if(u.indexOf('/search')>=0 && document.readyState==='complete' && !document.querySelector('a[href*=\"/md5/\"]') && (txt.indexOf('No files found')>=0 || txt.indexOf('0 files')>=0 || txt.length>200)) return 'ANNAS_NOT_FOUND';" +
                "}" +
                "return 'READY';})()";

        wv.evaluateJavascript(checkJs, val -> {
            if (!active || g != gen || streaming) return;
            String stateTag = unquoteJson(val).trim();
            if ("LOADING".equals(stateTag)) {
                scheduleProbe(g, 200);
                return;
            }
            if ("NOOR_NOT_FOUND".equals(stateTag)
                    || "KOTOBATI_NOT_FOUND".equals(stateTag)
                    || "KOTOBATI_LOCKED".equals(stateTag)
                    || "HINDAWI_NOT_FOUND".equals(stateTag)
                    || "ANNAS_NOT_FOUND".equals(stateTag)) {
                finishError(stateTag);
                return;
            }
            if ("OAUTH_FLOW".equals(stateTag)) {
                wasOnAuth = true;
                if ("sniff_dl_ui".equals(mode)) {
                    if (!uiShown) revealUi(true);
                    emitStatus("أكمل تسجيل الدخول ثم ارجع لصفحة الكتاب تلقائياً...");
                    scheduleProbe(g, 700);
                    return;
                }
                finishError("NOOR_AUTH");
                return;
            }
            if ("CF".equals(stateTag) || "NOOR_VERIFY".equals(stateTag)) {
                long elapsed = System.currentTimeMillis() - startedAt;
                if ("sniff_dl_ui".equals(mode)) {
                    if (elapsed > 900L || "NOOR_VERIFY".equals(stateTag)) {
                        if (!uiShown) revealUi(true);
                        String curU = wv.getUrl() != null ? wv.getUrl().toLowerCase(Locale.ROOT) : "";
                        String cfPrompt = curU.contains("hindawi.org")
                                ? "مؤسسة هنداوي: أكمل التحقق الأمني داخل الصفحة وسيبدأ التحميل تلقائياً"
                                : (curU.contains("kotobati.com")
                                    ? "مكتبة كتبي: أكمل التحقق الأمني داخل الصفحة وسيبدأ التحميل تلقائياً"
                                    : (curU.contains("noor-book.com")
                                        ? "مكتبة نور: أكمل التحقق الأمني داخل الصفحة وسيبدأ التحميل تلقائياً"
                                        : (curU.contains("annas-archive")
                                            ? "أرشيف آنا: أكمل التحقق الأمني داخل الصفحة وسيبدأ التحميل تلقائياً"
                                            : "أكمل التحقق الأمني داخل الصفحة وسيبدأ التحميل تلقائياً")));
                        emitStatus(cfPrompt);
                        scheduleProbe(g, 600);
                    } else {
                        emitStatus("جاري فحص الصفحة في الخلفية...");
                        scheduleProbe(g, 450);
                    }
                    return;
                }
                if ("NOOR_VERIFY".equals(stateTag)) {
                    finishError("NOOR_VERIFY");
                    return;
                }
                if (elapsed > 5500L) {
                    finishError("CF_BLOCKED");
                    return;
                }
                emitStatus("جاري فحص الصفحة في الخلفية...");
                scheduleProbe(g, 420);
                return;
            }
            if ("SCRIBD_AUTH".equals(stateTag)) {
                finishError("SCRIBD_AUTH");
                return;
            } else if ("TG_AUTH".equals(stateTag)) {
                wasOnAuth = true;
                if ("sniff_dl_ui".equals(mode)) {
                    if (!uiShown) revealUi(true);
                    emitStatus("تيليجرام: سجّل دخولك مرة واحدة (برقم الهاتف أو رمز QR) وسيُحفظ الحساب لجلب الكتب تلقائياً");
                    scheduleProbe(g, 850);
                    return;
                }
                finishError("TG_AUTH");
                return;
            } else if ("NOOR_SUB".equals(stateTag)) {
                if (wv.canGoBack()) {
                    emitStatus("تم الرجوع تلقائياً من صفحة الترقية المدفوعة إلى صفحة الكتاب...");
                    wv.goBack();
                    scheduleProbe(g, 500);
                    return;
                }
                finishError("هذا الكتاب يتطلب اشتراكاً مدفوعاً على مكتبة نور");
                return;
            } else if ("NOOR_LOCKED".equals(stateTag)) {
                finishError("هذا الكتاب محمي بحقوق النشر وغير متاح للتحميل على مكتبة نور");
                return;
            } else if ("NOOR_AUTH".equals(stateTag)) {
                wasOnAuth = true;
                if ("sniff_dl_ui".equals(mode)) {
                    if (!uiShown) revealUi(true);
                    emitStatus("مكتبة نور: سجّل دخولك مرة واحدة هنا وسيُحفظ الحساب ويبدأ التحميل تلقائياً");
                    scheduleProbe(g, 650);
                    return;
                }
                finishError("NOOR_AUTH");
                return;
            } else if (stateTag.startsWith("NOOR_TIMER")) {
                String secStr = stateTag.indexOf(':') >= 0 ? stateTag.substring(stateTag.indexOf(':') + 1).trim() : "";
                int remSec = 0;
                try { if (!secStr.isEmpty()) remSec = Integer.parseInt(secStr); } catch (Exception ignored) { }
                if (remSec > 0) {
                    timerZeroSinceMs = 0L;
                    if (remSec > initialTimerSec) initialTimerSec = remSec;
                    if (uiShown && "sniff_dl_ui".equals(mode)) revealUi(false);
                    int maxSec = Math.max(initialTimerSec, Math.max(remSec, 10));
                    int pct = 12 + Math.round(32f * (1f - Math.min((float) remSec, (float) maxSec) / (float) maxSec));
                    emitProgress("مكتبة نور: انتظار العدّاد (" + secStr + " ث) قبل بدء التحميل...", pct, remSec);
                } else {
                    if (timerZeroSinceMs == 0L) timerZeroSinceMs = System.currentTimeMillis();
                    long zeroWait = System.currentTimeMillis() - timerZeroSinceMs;
                    if ("sniff_dl_ui".equals(mode) && zeroWait > 6000L && !uiShown) {
                        revealUi(true);
                        emitStatus("مكتبة نور: انتهى العدّاد — أكمل التحقق أو اضغط رابط التحميل بالصفحة");
                    } else {
                        emitProgress("جاري تجهيز رابط التحميل المباشر من مكتبة نور...", 44, 0);
                    }
                }
            } else if ("NOOR_SEARCH_WAIT".equals(stateTag)) {
                if (evalRetries < 10) {
                    evalRetries++;
                    scheduleProbe(g, 500);
                    return;
                }
                if ("sniff_dl_ui".equals(mode)) {
                    if (!uiShown) revealUi(true);
                    emitStatus("مكتبة نور: اختر الكتاب أو أكمل التحقق في الصفحة وسيبدأ التنزيل");
                    scheduleProbe(g, 700);
                    return;
                }
                if (isSniffMode()) {
                    finishError("NOOR_SEARCH_LOCKED");
                    return;
                }
            } else if ("NOOR_HOME".equals(stateTag)) {
                if (wasOnAuth) {
                    wasOnAuth = false;
                    lastScriptUrl = "";
                    String backBook = !lastBookPageUrl.isEmpty() ? lastBookPageUrl : targetUrl;
                    if (backBook != null && !backBook.isEmpty() && !backBook.equals(wv.getUrl())) {
                        if (uiShown) revealUi(false);
                        emitStatus("تم تسجيل الدخول — جاري الرجوع تلقائياً إلى صفحة الكتاب...");
                        wv.loadUrl(backBook);
                        scheduleProbe(g, 700);
                        return;
                    }
                }
                if (evalRetries < 6) {
                    evalRetries++;
                    scheduleProbe(g, 450);
                    return;
                }
                finishError("NOOR_HOME");
                return;
            } else if (isSniffMode()) {
                timerZeroSinceMs = 0L;
                if (wasOnAuth) {
                    wasOnAuth = false;
                    lastScriptUrl = "";
                }
                if (uiShown && "sniff_dl_ui".equals(mode)) {
                    revealUi(false);
                }
                long elPrep = System.currentTimeMillis() - runStartMs;
                int pct = Math.min(38, 6 + (int) (elPrep / 550L));
                emitProgress("جاري تجهيز رابط التحميل المباشر في الخلفية...", pct, 0);
            }

            if (uiShown && !isSniffMode()) revealUi(false);
            try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }

            if ("eval".equals(mode) && !script.isEmpty()) {
                wv.evaluateJavascript(script, out -> {
                    if (!active || g != gen) return;
                    String resStr = unquoteJson(out);
                    String trimmed = resStr != null ? resStr.trim() : "";
                    if ((trimmed.isEmpty() || "[]".equals(trimmed) || "{}".equals(trimmed)) && evalRetries < 14) {
                        evalRetries++;
                        scheduleProbe(g, 450);
                        return;
                    }
                    JSONObject o = new JSONObject();
                    try {
                        o.put("ok", true);
                        o.put("url", wv.getUrl());
                        o.put("result", resStr);
                        o.put("cookie", Http.safeGetCookie(wv.getUrl()));
                    } catch (Exception ignored) { }
                    finishSuccess(o);
                });
                return;
            }

            if (isSniffMode()) {
                String curUrl = wv.getUrl();
                if (!script.isEmpty() && curUrl != null && !curUrl.isEmpty()
                        && !"about:blank".equals(curUrl) && !curUrl.equals(lastScriptUrl)) {
                    lastScriptUrl = curUrl;
                    wv.evaluateJavascript(script, null);
                }
                long elapsed = System.currentTimeMillis() - startedAt;
                boolean isNoor = curUrl != null && curUrl.toLowerCase(Locale.ROOT).contains("noor-book.com");
                long maxSniff = "sniff_dl_ui".equals(mode)
                        ? (uiShown ? (wasOnAuth ? 150000L : 42000L) : ((initialTimerSec > 0 || stateTag.startsWith("NOOR_TIMER")) ? 30000L : 20000L))
                        : (isNoor ? 15000L : 10500L);
                if (elapsed < maxSniff) {
                    h.postDelayed(() -> checkSniffDom(g), isNoor ? 180L : 450L);
                } else {
                    finishError("SOLVER_TIMEOUT");
                }
                return;
            }

            // Default "html" mode: return rendered DOM HTML + cookies + final URL
            wv.evaluateJavascript("(function(){return document.documentElement?document.documentElement.outerHTML:'';})()", out -> {
                if (!active || g != gen) return;
                String html = unquoteJson(out);
                JSONObject o = new JSONObject();
                try {
                    o.put("ok", true);
                    o.put("url", wv.getUrl());
                    o.put("cookie", Http.safeGetCookie(wv.getUrl()));
                    o.put("html", html);
                } catch (Exception ignored) { }
                finishSuccess(o);
            });
        });
    }

    private void checkSniffDom(final int g) {
        if (!active || g != gen || streaming) return;
        String findJs =
                "(function(){var links=document.querySelectorAll('a[href]');" +
                "for(var i=0;i<links.length;i++){var el=links[i], u=el.href||'';" +
                "if(/noor-book\\.com\\/book\\/internal_download/i.test(u)) continue;" +
                "if(/kotobati\\.com\\/(?:book\\/download\\/|download\\/|dl\\/)|noor-book\\.com\\/(?:downloading\\/|download_file|pubup\\/)|downloads\\.hindawi\\.org\\//i.test(u)){" +
                "  if(!el.dataset.kwsClicked && el.offsetParent!==null){el.dataset.kwsClicked='1';try{el.removeAttribute('target');}catch(_){}el.click();return '';}" +
                "  continue;" +
                "}" +
                "var p=u.split('#')[0].split('?')[0].toLowerCase();" +
                "if(/\\.(pdf|epub|azw3|mobi|djvu|fb2|cbz)$/.test(p) || /foulabook\\.com\\/book\\/downloading\\//i.test(u) || /alukah\\.net\\/books\\/files\\//i.test(u) || /alarabimag\\.com\\/download\\/book\\//i.test(u) || /book-shadow\\.com\\/files\\//i.test(u) || /alarabimag\\.com\\/books\\//i.test(u) || /get\\.php\\?md5=/i.test(u) || /drive\\.usercontent\\.google\\.com/i.test(u) || /drive\\.google\\.com\\/uc\\?/i.test(u)) return u;}" +
                "return '';})()";
        wv.evaluateJavascript(findJs, out -> {
            if (!active || g != gen) return;
            String found = unquoteJson(out).trim();
            if (!found.isEmpty() && looksLikeBookFile(found)) {
                finishSniffHit(found, "", "", wv.getUrl());
            } else {
                String cur = wv.getUrl();
                boolean isNoor = cur != null && cur.toLowerCase(Locale.ROOT).contains("noor-book.com");
                scheduleProbe(g, isNoor ? 200L : 700L);
            }
        });
    }

    private void finishSuccess(JSONObject result) {
        active = false;
        h.removeCallbacksAndMessages(null);
        pendingProbe = null;
        if (result != null && result.optString("referer", "").isEmpty()) {
            try {
                String cur = wv != null ? wv.getUrl() : "";
                result.put("referer", !lastBookPageUrl.isEmpty() ? lastBookPageUrl
                        : (cur != null && !cur.isEmpty() ? cur : targetUrl));
            } catch (Exception ignored) { }
        }
        if (result != null && !lastBookPageUrl.isEmpty() && result.optString("bookPageUrl", "").isEmpty()) {
            try {
                result.put("bookPageUrl", lastBookPageUrl);
            } catch (Exception ignored) { }
        }
        h.post(() -> {
            try { wv.stopLoading(); } catch (Exception ignored) { }
            revealUi(false);
            if (cb != null) {
                cb.onDone(result);
            }
        });
    }

    private void finishError(String msg) {
        active = false;
        h.removeCallbacksAndMessages(null);
        pendingProbe = null;
        cleanupStream();
        JSONObject o = new JSONObject();
        try { o.put("ok", false); o.put("error", msg); } catch (Exception ignored) { }
        h.post(() -> {
            try { wv.stopLoading(); } catch (Exception ignored) { }
            revealUi(false);
            if (cb != null) {
                cb.onDone(o);
            }
        });
    }

    private static boolean sameOrigin(String a, String b) {
        try {
            if (a == null || b == null || a.isEmpty() || b.isEmpty()) return false;
            Uri ua = Uri.parse(a), ub = Uri.parse(b);
            String ha = ua.getHost(), hb = ub.getHost();
            return ha != null && ha.equalsIgnoreCase(hb)
                    && String.valueOf(ua.getScheme()).equalsIgnoreCase(String.valueOf(ub.getScheme()));
        } catch (Exception e) {
            return false;
        }
    }

    private static String detectStreamExt(byte[] b, String ct, String cd, String url) {
        if (b != null && b.length >= 4 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F') return ".pdf";
        if (b != null && b.length >= 2 && b[0] == 'P' && b[1] == 'K') {
            if (cd != null && cd.toLowerCase(Locale.ROOT).contains(".cbz")) return ".cbz";
            return ".epub";
        }
        String hint = ((ct != null ? ct : "") + " " + (cd != null ? cd : "") + " " + (url != null ? url : "")).toLowerCase(Locale.ROOT);
        if (hint.contains("epub")) return ".epub";
        if (hint.contains("mobi")) return ".mobi";
        if (hint.contains("azw3")) return ".azw3";
        return ".pdf";
    }

    private static String extractDispName(String disp) {
        if (disp == null || disp.isEmpty()) return "";
        try {
            String raw = "";
            Matcher mStar = Pattern.compile("filename\\*=[^']*'[^']*'(.*)", Pattern.CASE_INSENSITIVE).matcher(disp);
            if (mStar.find()) {
                raw = java.net.URLDecoder.decode(mStar.group(1).replace("\"", "").trim(), "UTF-8");
            } else {
                Matcher m = Pattern.compile("filename\\s*=\\s*\"?([^\";]+)\"?", Pattern.CASE_INSENSITIVE).matcher(disp);
                if (m.find()) raw = java.net.URLDecoder.decode(m.group(1).trim(), "UTF-8");
            }
            if (!raw.isEmpty()) {
                if ((raw.indexOf('Ø') >= 0 || raw.indexOf('Ù') >= 0)) {
                    String fixed = new String(raw.getBytes(StandardCharsets.ISO_8859_1), StandardCharsets.UTF_8);
                    if (fixed.matches(".*[\\u0600-\\u06FF].*")) raw = fixed;
                }
                raw = raw.replaceFirst("(?i)^noor-book\\.com\\s*[-–_ ]*", "").trim();
            }
            return raw;
        } catch (Exception ignored) { }
        return "";
    }

    private static String fmtStreamSize(long bytes) {
        if (bytes < 1024 * 1024) return (bytes / 1024) + " KB";
        return String.format(Locale.US, "%.1f MB", bytes / (1024.0 * 1024.0));
    }

    private static boolean isCloudflareBoundHost(String u) {
        if (u == null || u.isEmpty()) return false;
        String s = u.toLowerCase(Locale.ROOT);
        return s.contains("noor-book.com")
                || s.contains("kotobati.com")
                || s.contains("hindawi.org")
                || s.contains("annas-archive")
                || s.contains("oceanofpdf.com")
                || s.contains("welib.");
    }

    private static boolean isProtectedOrGatewayDownload(String u) {
        if (u == null || u.isEmpty()) return false;
        String s = u.toLowerCase(Locale.ROOT);
        return isCloudflareBoundHost(s)
                || s.contains("foulabook.com/book/downloading/")
                || s.contains("alarabimag.com/download/");
    }

    private static boolean isNoorInternalDownload(String u) {
        if (u == null || u.isEmpty()) return false;
        String s = u.toLowerCase(Locale.ROOT);
        return s.contains("noor-book.com/book/internal_download");
    }

    private static boolean isBlockedNoorNav(String u) {
        if (u == null || u.isEmpty()) return false;
        String s = u.toLowerCase(Locale.ROOT);
        if (!s.contains("noor-book.com")) return false;
        return s.contains("/subscriptions") || s.contains("/premium") || s.contains("/upgrade")
                || s.contains("/vip") || s.contains("/quote/download_quote_img") || s.contains("/book/review/");
    }

    private static boolean looksLikeBookFile(String u) {
        if (u == null || u.isEmpty()) return false;
        String s = u.toLowerCase();
        if (s.startsWith("javascript:") || s.startsWith("mailto:") || s.startsWith("blob:") || s.startsWith("data:")) {
            return false;
        }
        if (s.contains("docs.google.com") || s.contains("mozilla.github.io") || s.contains("/viewer") || s.contains("/embed")) {
            return false;
        }
        String path = s.split("[?#]")[0];
        return path.endsWith(".pdf") || path.endsWith(".epub") || path.endsWith(".azw3")
                || path.endsWith(".mobi") || path.endsWith(".djvu") || path.endsWith(".fb2") || path.endsWith(".cbz")
                || s.contains("noor-book.com/book/internal_download")
                || s.contains("noor-book.com/downloading/")
                || s.contains("noor-book.com/download_file")
                || s.contains("noor-book.com/pubup/")
                || s.contains("kotobati.com/book/download/")
                || s.contains("kotobati.com/download/")
                || s.contains("kotobati.com/dl/")
                || s.contains("foulabook.com/book/downloading/")
                || s.contains("alukah.net/books/files/")
                || s.contains("alarabimag.com/download/book/")
                || s.contains("book-shadow.com/files/")
                || s.contains("alarabimag.com/books/")
                || s.contains("get.php?md5=")
                || s.contains("drive.usercontent.google.com")
                || s.contains("drive.google.com/uc?");
    }

    private static String unquoteJson(String raw) {
        if (raw == null || "null".equals(raw)) return "";
        try {
            return new JSONObject("{\"v\":" + raw + "}").optString("v", "");
        } catch (Exception e) {
            return raw;
        }
    }
}
