package com.kotob.pro;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Foreground download service with persistent job queue, progress streaming,
 * magic-byte validation (so HTML error pages are never saved as fake PDFs), and reader launch.
 */
public class DownloadService extends Service {
    public interface Listener {
        void onJobsChanged(String json);
    }

    private static final String CH_PROG = "kotob_dl_prog";
    private static final String CH_DONE = "midad_dl_done_v2";
    private static final int NID = 8201;
    private static final String ACTION_CANCEL_ALL = "com.kotob.pro.ACTION_CANCEL_DL";
    private static final String ACTION_DISMISS_NOTIF = "com.kotob.pro.ACTION_DISMISS_DL_NOTIF";

    private static volatile Listener listener;
    private static volatile boolean notifDismissedByUser = false;
    private static final Set<String> cancelledIds = ConcurrentHashMap.newKeySet();
    private static final Set<String> runningJobIds = ConcurrentHashMap.newKeySet();
    private static final Set<String> runningBookKeys = ConcurrentHashMap.newKeySet();
    private static final ConcurrentHashMap<String, JSONObject> liveProgress = new ConcurrentHashMap<>();
    private static final Object LOCK = new Object();
    private static JSONArray memJobs = null;

    private final ExecutorService workers = Executors.newFixedThreadPool(5);
    private PowerManager.WakeLock wl;

    public static void setListener(Listener l) {
        listener = l;
    }

    private static String normTitleKey(String s) {
        if (s == null) return "";
        String t = s.replaceFirst("(?i)\\.(pdf|epub|azw3|mobi|prc|fb2|cbz|cbr|djvu|txt|mp3|m4b|m4a|ogg)$", "")
                .replaceAll("[\\u064B-\\u065F\\u0670\\u0640]", "")
                .replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا')
                .replace('ى', 'ي').replace('ة', 'ه')
                .toLowerCase(java.util.Locale.ROOT)
                .replaceAll("[^\\u0600-\\u06FF\\u0750-\\u077Fa-z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
        t = t.replaceFirst("^(كتاب|روايه|رواية|قصه|قصة|موسوعه|موسوعة|ملخص)\\s+", "").trim();
        return t;
    }

    private static String canonicalSourceKey(String src, String url) {
        String s = src == null ? "" : src.toLowerCase(java.util.Locale.ROOT).trim();
        String u = url == null ? "" : url.toLowerCase(java.util.Locale.ROOT).trim();
        // Match explicit source/library label FIRST so mirror fallback URLs never steal the chosen library's identity
        if (!s.isEmpty() && !"مداد".equals(s)) {
            if (s.contains("نور") || s.contains("noor")) return "noorbook";
            if (s.contains("كتبي") || s.contains("كتوباتي") || s.contains("kotobati")) return "kotobati";
            if (s.contains("هنداوي") || s.contains("hindawi")) return "hindawi";
            if (s.contains("آنا") || s.contains("انا") || s.contains("anna")) return "annas";
            if (s.contains("فولة") || s.contains("فوله") || s.contains("foulabook")) return "foulabook";
            if (s.contains("8 غرب") || s.contains("8ghrb")) return "8ghrb";
            if (s.contains("الألوكة") || s.contains("الالوكة") || s.contains("الالوكه") || s.contains("alukah")) return "alukah";
            if (s.contains("المكتبة العامة") || s.contains("maktaba-amma")) return "maktaba_amma";
            if (s.contains("الأرشيف") || s.contains("الارشيف") || s.contains("archive")) return "archive";
            if (s.contains("الوقفية") || s.contains("الوقفيه") || s.contains("waqfeya")) return "waqfeya";
            if (s.contains("ويكي مصدر") || s.contains("wikisource")) return "wikisource";
            if (s.contains("مجلة العرب") || s.contains("alarabimag")) return "alarabimag";
            if (s.contains("حسوب") || s.contains("hsoub")) return "hsoub";
            if (s.contains("جوته") || s.contains("goethe")) return "goethe";
            if (s.contains("قطر") || s.contains("qnl")) return "qnl";
            if (s.contains("oceanofpdf")) return "oceanofpdf";
            if (s.contains("welib")) return "welib";
            if (s.contains("libgen") || s.contains("library genesis")) return "libgen";
            if (s.contains("gutenberg") || s.contains("gutendex")) return "gutenberg";
            if (s.contains("standard ebooks") || s.contains("standardebooks")) return "standardebooks";
            if (s.contains("pdf room") || s.contains("pdfroom")) return "pdfroom";
            if (s.contains("manybooks")) return "manybooks";
            if (s.contains("forcoder")) return "forcoder";
            if (s.contains("kupdf")) return "kupdf";
            if (s.contains("z-lib") || s.contains("zlib")) return "zlib";
            if (s.contains("liber3")) return "liber3";
            if (s.contains("scribd")) return "scribd";
            if (s.contains("تيليجرام") || s.contains("تلجرام") || s.contains("telegram")) return "telegram";
            if (s.contains("كتبيبديا") || s.contains("ketabpedia")) return "ketabpedia";
        }
        if (u.contains("noor-book.com")) return "noorbook";
        if (u.contains("kotobati.com")) return "kotobati";
        if (u.contains("hindawi.org")) return "hindawi";
        if (u.contains("annas-archive")) return "annas";
        if (u.contains("foulabook.com")) return "foulabook";
        if (u.contains("8ghrb.com") || u.contains("book-shadow.com")) return "8ghrb";
        if (u.contains("alukah.net")) return "alukah";
        if (u.contains("maktaba-amma.com")) return "maktaba_amma";
        if (u.contains("archive.org/")) return "archive";
        if (u.contains("waqfeya")) return "waqfeya";
        if (u.contains("wikisource.org")) return "wikisource";
        if (u.contains("alarabimag.com")) return "alarabimag";
        if (u.contains("hsoub.com")) return "hsoub";
        if (u.contains("goethe.de")) return "goethe";
        if (u.contains("qnl.qa") || u.contains("hbku.edu.qa")) return "qnl";
        if (u.contains("oceanofpdf.com")) return "oceanofpdf";
        if (u.contains("welib.")) return "welib";
        if (u.contains("get.php?md5=")) return "libgen";
        if (u.contains("gutenberg.org")) return "gutenberg";
        if (u.contains("standardebooks.org")) return "standardebooks";
        if (u.contains("openpdfs.org")) return "pdfroom";
        if (u.contains("manybooks.net")) return "manybooks";
        if (u.contains("forcoder.") || u.contains("coderprog.com")) return "forcoder";
        if (u.contains("kupdf.net")) return "kupdf";
        if (u.contains("scribd.com")) return "scribd";
        if (u.contains("t.me/")) return "telegram";
        if (u.contains("ketabpedia.com")) return "ketabpedia";
        return "";
    }

    private static String buildActiveLockKey(JSONObject job) {
        if (job == null) return "";
        String id = job.optString("id", "");
        String fmt = job.optString("format", "").toLowerCase(java.util.Locale.ROOT);
        boolean isMultiItem = "cbz_images".equals(job.optString("kind"))
                || job.optBoolean("isChapter", false)
                || fmt.matches("^(mp3|m4b|m4a|ogg|aac|opus|wav|flac)$");
        if (isMultiItem) return "ch:" + id;
        String tk = normTitleKey(job.optString("title", id));
        return "bk:" + (tk.isEmpty() ? id : tk);
    }

    public static void enqueue(Context ctx, JSONObject job) {
        if (!job.has("source") || job.optString("source").trim().isEmpty()) {
            put(job, "source", "مداد");
        }
        String id = job.optString("id");
        String url = job.optString("url", "").trim();
        String title = job.optString("title", "");
        String source = job.optString("source", "");
        String lockKey = buildActiveLockKey(job);
        boolean isChapter = lockKey.startsWith("ch:");
        String tKey = normTitleKey(title);
        String sKey = canonicalSourceKey(source, url);

        synchronized (LOCK) {
            if ((!id.isEmpty() && runningJobIds.contains(id))
                    || (!lockKey.isEmpty() && !"bk:".equals(lockKey) && runningBookKeys.contains(lockKey))) {
                return;
            }
            JSONArray arr = loadRaw(ctx);
            long now = System.currentTimeMillis();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                String oid = o.optString("id");
                String st = o.optString("status");
                if ("downloading".equals(st) || "queued".equals(st)) {
                    boolean isFresh = liveProgress.containsKey(oid)
                            || runningJobIds.contains(oid)
                            || (now - o.optLong("createdAt", 0L)) < 600_000L;
                    if (isFresh) {
                        String oUrl = o.optString("url", "").trim();
                        String oLock = buildActiveLockKey(o);
                        if (id.equals(oid)
                                || (!url.isEmpty() && url.equals(oUrl))
                                || (!lockKey.isEmpty() && !"bk:".equals(lockKey) && lockKey.equals(oLock))) {
                            return;
                        }
                    }
                } else if (!isChapter && !tKey.isEmpty() && "done".equals(st)) {
                    if (tKey.equals(normTitleKey(o.optString("title")))) {
                        String oUrl = o.optString("url", "").trim();
                        String osKey = canonicalSourceKey(o.optString("source"), oUrl);
                        boolean sameSource = (!sKey.isEmpty() && !osKey.isEmpty())
                                ? sKey.equals(osKey)
                                : ((!sKey.isEmpty() && sKey.equals(osKey)) || (!url.isEmpty() && url.equals(oUrl)));
                        if (sameSource) {
                            String lu = o.optString("localUri", o.optString("uri", ""));
                            if (!lu.isEmpty() && BookStorage.uriExists(ctx, lu)) {
                                notifyUi(ctx);
                                return;
                            }
                        }
                    }
                }
            }
            JSONArray next = new JSONArray();
            next.put(job);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && !id.equals(o.optString("id"))) next.put(o);
            }
            saveRaw(ctx, next);
        }
        notifyUi(ctx);
        Intent i = new Intent(ctx, DownloadService.class).putExtra("jobId", id);
        try {
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
            else ctx.startService(i);
        } catch (Exception ignored) { }
    }

    private static void dismissProgressNotification(Context ctx) {
        if (ctx == null) return;
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(NID);
        } catch (Throwable ignored) { }
    }

    private static void clearStaleDownloadingJobs(Context ctx, boolean includeActive) {
        if (ctx == null) return;
        boolean changed = false;
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && "downloading".equals(o.optString("status"))) {
                    String oid = o.optString("id");
                    if (includeActive || !runningJobIds.contains(oid)) {
                        put(o, "status", "cancelled");
                        put(o, "error", "تم إلغاء التحميل");
                        changed = true;
                    }
                }
            }
            if (changed) saveRaw(ctx, arr);
        }
        if (changed) notifyUi(ctx);
    }

    public static void cancel(Context ctx, String id) {
        cancelledIds.add(id);
        liveProgress.remove(id);
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && id.equals(o.optString("id"))) {
                    put(o, "status", "cancelled");
                    put(o, "error", "تم إلغاء التحميل");
                }
            }
            saveRaw(ctx, arr);
        }
        notifyUi(ctx);
        boolean anyOtherRunning = false;
        for (String r : runningJobIds) {
            if (!r.equals(id)) { anyOtherRunning = true; break; }
        }
        if (!anyOtherRunning) {
            dismissProgressNotification(ctx);
            if (runningJobIds.isEmpty()) {
                try { ctx.stopService(new Intent(ctx, DownloadService.class)); } catch (Throwable ignored) { }
            }
        }
    }

    public static void remove(Context ctx, String id) {
        cancelledIds.add(id);
        liveProgress.remove(id);
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            JSONArray next = new JSONArray();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && !id.equals(o.optString("id"))) next.put(o);
            }
            saveRaw(ctx, next);
        }
        notifyUi(ctx);
        boolean anyOtherRunning = false;
        for (String r : runningJobIds) {
            if (!r.equals(id)) { anyOtherRunning = true; break; }
        }
        if (!anyOtherRunning) {
            dismissProgressNotification(ctx);
            if (runningJobIds.isEmpty()) {
                try { ctx.stopService(new Intent(ctx, DownloadService.class)); } catch (Throwable ignored) { }
            }
        }
    }

    public static void removeByUriOrPath(Context ctx, String dlId, String uriStr, String absPath, String fileName, long sizeBytes) {
        if (dlId != null && !dlId.isEmpty()) {
            cancelledIds.add(dlId);
            liveProgress.remove(dlId);
        }
        String normPath = absPath == null ? "" : absPath.trim();
        String fnLow = fileName == null ? "" : fileName.trim();
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            JSONArray next = new JSONArray();
            boolean changed = false;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                String jId = o.optString("id", "");
                String jLu = o.optString("localUri", "");
                String jUri = o.optString("uri", "");
                String jLp = o.optString("localPath", "");
                String jFn = o.optString("fileName", "");
                long jSz = o.optLong("bytes", o.optLong("downloaded", 0L));
                boolean hit = (dlId != null && !dlId.isEmpty() && dlId.equals(jId))
                        || (uriStr != null && !uriStr.isEmpty() && (uriStr.equals(jLu) || uriStr.equals(jUri)))
                        || (!normPath.isEmpty() && !jLp.isEmpty() && normPath.equalsIgnoreCase(jLp.trim()))
                        || (!fnLow.isEmpty() && sizeBytes > 0 && fnLow.equalsIgnoreCase(jFn.trim()) && jSz == sizeBytes);
                if (!hit && !normPath.isEmpty()) {
                    String activeU = !jLu.isEmpty() ? jLu : jUri;
                    String resolvedJ = BookStorage.resolveCanonicalPath(ctx, activeU);
                    if (resolvedJ != null && normPath.equalsIgnoreCase(resolvedJ.trim())) hit = true;
                }
                if (hit) {
                    changed = true;
                    if (!jId.isEmpty()) {
                        cancelledIds.add(jId);
                        liveProgress.remove(jId);
                    }
                    continue;
                }
                next.put(o);
            }
            if (changed) saveRaw(ctx, next);
        }
        notifyUi(ctx);
    }

    public static void registerSavedBook(Context ctx, String id, String title, String format, String uriStr, String fileName, long bytes) {
        registerSavedBook(ctx, id, title, format, uriStr, fileName, bytes, "");
    }

    public static void registerSavedBook(Context ctx, String id, String title, String format, String uriStr, String fileName, long bytes, String source) {
        String jid = (id == null || id.isEmpty()) ? ("dl_" + System.currentTimeMillis()) : id;
        JSONObject job = new JSONObject();
        put(job, "id", jid);
        put(job, "title", (title != null && !title.isEmpty()) ? title : fileName);
        put(job, "format", (format != null && !format.isEmpty()) ? format.toLowerCase() : "pdf");
        put(job, "source", (source != null && !source.trim().isEmpty()) ? source.trim() : "مداد");
        put(job, "status", "done");
        put(job, "downloaded", bytes);
        put(job, "bytes", bytes);
        put(job, "total", bytes);
        put(job, "percent", 100);
        put(job, "fileName", fileName);
        put(job, "localUri", uriStr);
        put(job, "uri", uriStr);
        String lpPath = BookStorage.queryMediaPath(ctx, uriStr != null && !uriStr.isEmpty() ? Uri.parse(uriStr) : null);
        if (lpPath != null && !lpPath.isEmpty()) put(job, "localPath", lpPath);
        put(job, "createdAt", System.currentTimeMillis());
        put(job, "finishedAt", System.currentTimeMillis());
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            JSONArray next = new JSONArray();
            next.put(job);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && !jid.equals(o.optString("id"))) next.put(o);
            }
            saveRaw(ctx, next);
        }
        notifyUi(ctx);
    }

    public static File findLocalPathFor(Context ctx, String uriStr, String fileName, String title) {
        if (ctx == null) return null;
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null || !"done".equals(o.optString("status"))) continue;
                String lp = o.optString("localPath", "");
                if (lp.isEmpty()) continue;
                boolean match = (uriStr != null && !uriStr.isEmpty() && (uriStr.equals(o.optString("localUri")) || uriStr.equals(o.optString("uri"))))
                        || (fileName != null && !fileName.isEmpty() && fileName.equalsIgnoreCase(o.optString("fileName")))
                        || (title != null && !title.isEmpty() && title.equalsIgnoreCase(o.optString("title")));
                if (match) {
                    File f = new File(lp);
                    if (f.exists() && f.length() > 0 && f.canRead()) return f;
                }
            }
        }
        return null;
    }

    public static String listJson(Context ctx) {
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            boolean dirty = false;
            JSONArray cleaned = new JSONArray();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                JSONObject lp = liveProgress.get(o.optString("id"));
                if (lp != null) {
                    put(o, "status", "downloading");
                    put(o, "downloaded", lp.optLong("downloaded"));
                    put(o, "total", lp.optLong("total"));
                    put(o, "percent", lp.optInt("percent", -1));
                } else if ("done".equals(o.optString("status"))) {
                    String lu = o.optString("localUri", o.optString("uri", ""));
                    if (lu.startsWith("content://media/") || lu.startsWith("content://com.kotob.pro.files/") || lu.startsWith("file://")) {
                        if (!BookStorage.uriExists(ctx, lu)) {
                            String localPathStr = o.optString("localPath", "");
                            File lpFile = (!localPathStr.isEmpty()) ? new File(localPathStr) : null;
                            if (lpFile != null && lpFile.exists() && lpFile.length() > 0 && lpFile.canRead()) {
                                Uri exactUri = BookFileProvider.uriFor(lpFile);
                                put(o, "localUri", exactUri.toString());
                                put(o, "uri", exactUri.toString());
                                put(o, "fileName", lpFile.getName());
                                dirty = true;
                            } else {
                                dirty = true;
                                continue;
                            }
                        }
                    }
                }
                cleaned.put(o);
            }
            if (dirty) saveRaw(ctx, cleaned);
            return cleaned.toString();
        }
    }

    private static void notifyProgressInMemory(Context ctx, String id, long downloaded, long total, int pct) {
        JSONObject lp = new JSONObject();
        put(lp, "downloaded", downloaded);
        put(lp, "total", total);
        put(lp, "percent", pct);
        liveProgress.put(id, lp);
        notifyUi(ctx);
    }

    private static File storeFile(Context ctx) {
        return new File(ctx.getFilesDir(), "kotob_downloads.json");
    }

    private static JSONArray loadRaw(Context ctx) {
        if (memJobs != null) return memJobs;
        try {
            File f = storeFile(ctx);
            if (!f.exists()) {
                memJobs = new JSONArray();
                return memJobs;
            }
            try (FileInputStream fis = new FileInputStream(f)) {
                memJobs = new JSONArray(Http.readAll(fis));
            }
        } catch (Exception e) {
            memJobs = new JSONArray();
        }
        return memJobs;
    }

    private static void saveRaw(Context ctx, JSONArray arr) {
        JSONArray compact = new JSONArray();
        int doneKept = 0;
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            String st = o.optString("status");
            if ("downloading".equals(st) || "queued".equals(st)) {
                compact.put(o);
            } else if (doneKept < 100) {
                compact.put(o);
                doneKept++;
            }
        }
        memJobs = compact;
        try (FileOutputStream fos = new FileOutputStream(storeFile(ctx))) {
            fos.write(compact.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) { }
    }

    private static void updateJob(Context ctx, String id, Map<String, Object> fields) {
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && id.equals(o.optString("id"))) {
                    for (Map.Entry<String, Object> e : fields.entrySet()) {
                        try { o.put(e.getKey(), e.getValue()); } catch (Exception ignored) { }
                    }
                    break;
                }
            }
            saveRaw(ctx, arr);
        }
        notifyUi(ctx);
    }

    private static JSONObject findJob(Context ctx, String id) {
        synchronized (LOCK) {
            JSONArray arr = loadRaw(ctx);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && id.equals(o.optString("id"))) return o;
            }
            return null;
        }
    }

    private static void notifyUi(Context ctx) {
        Listener l = listener;
        if (l != null) {
            l.onJobsChanged(listJson(ctx));
        }
    }

    static void put(JSONObject o, String k, Object v) {
        try { o.put(k, v); } catch (Exception ignored) { }
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    private String ensureDoneChannel(NotificationManager nm) {
        String toneId = ReadingReminderReceiver.getSelectedToneId(this);
        String activeDoneCh = "midad_dl_done_" + toneId;
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            try { nm.deleteNotificationChannel("kotob_dl_done"); } catch (Throwable ignored) { }
            try { nm.deleteNotificationChannel("midad_dl_done_v2"); } catch (Throwable ignored) { }
            for (String t : new String[]{"chime", "oud", "crystal", "breeze", "pulse"}) {
                String chId = "midad_dl_done_" + t;
                if (!chId.equals(activeDoneCh)) {
                    try { nm.deleteNotificationChannel(chId); } catch (Throwable ignored) { }
                }
            }
            NotificationChannel doneCh = new NotificationChannel(activeDoneCh, "الكتب المكتملة", NotificationManager.IMPORTANCE_DEFAULT);
            Uri chimeUri = ReadingReminderReceiver.getChimeUri(this);
            if (chimeUri != null) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build();
                doneCh.setSound(chimeUri, attrs);
            }
            doneCh.enableVibration(true);
            nm.createNotificationChannel(doneCh);
        }
        return activeDoneCh;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CH_PROG, "تحميل الكتب", NotificationManager.IMPORTANCE_LOW));
            ensureDoneChannel(nm);
        }
        Notification n = buildNotif("مداد", "جاري تجهيز تحميل الكتاب...", -1, CH_PROG, null, null);
        if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        else startForeground(NID, n);
        if (!AppGuard.quickCheck(this)) {
            stopForeground(true);
            stopSelf();
            return;
        }

        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kotob:dl");
            wl.setReferenceCounted(false);
        } catch (Exception ignored) { }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_CANCEL_ALL.equals(action)) {
            notifDismissedByUser = true;
            cancelledIds.addAll(runningJobIds);
            liveProgress.clear();
            clearStaleDownloadingJobs(this, true);
            if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { }
            try { stopForeground(true); } catch (Throwable ignored) { }
            dismissProgressNotification(this);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (ACTION_DISMISS_NOTIF.equals(action)) {
            notifDismissedByUser = true;
            try { stopForeground(true); } catch (Throwable ignored) { }
            dismissProgressNotification(this);
            if (runningJobIds.isEmpty()) {
                clearStaleDownloadingJobs(this, false);
                if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { }
                stopSelf();
            }
            return START_NOT_STICKY;
        }
        String jobId = intent != null ? intent.getStringExtra("jobId") : null;
        if (jobId != null && !jobId.isEmpty()) {
            notifDismissedByUser = false;
            cancelledIds.remove(jobId);
            workers.execute(() -> runJob(jobId));
        } else {
            checkStopService();
        }
        return START_NOT_STICKY;
    }

    private void postProgressNotif(NotificationManager nm, String id, String title, String sub, int pct) {
        if (nm == null || notifDismissedByUser || cancelledIds.contains(id) || !runningJobIds.contains(id)) return;
        nm.notify(NID, buildNotif(title, sub, pct, CH_PROG, null, null));
    }

    private static class AttemptResult {
        boolean ok;
        boolean cancelled;
        String uriStr = "";
        String localPath = "";
        String fileName = "";
        long bytes;
        String error = "تعذر التحميل";
    }

    private static boolean shouldUseSegmentedDownload(String url, Http.StreamSession ss, long totalBytes) {
        if (ss == null || !ss.acceptRanges) return false;
        if (totalBytes < 1572864L || totalBytes > 524288000L) return false;
        if (url != null) {
            String low = url.toLowerCase(java.util.Locale.ROOT);
            if (low.contains("internal_download")) return false;
        }
        return !Http.isRangeChunkRequiredUrl(url);
    }

    private long downloadSegmentedTail(
            final String id,
            final String finalUrl,
            final String headersJson,
            final String title,
            final BookStorage.Target target,
            final byte[] probe,
            final int probeLen,
            final InputStream firstIn,
            final long totalBytes,
            final NotificationManager nm) throws Exception {
        final int PARTS = 4;
        final long partSize = totalBytes / PARTS;
        if (partSize <= probeLen) return -1L;

        final File tmpFile = new File(getCacheDir(), "dl_seg_" + Integer.toHexString(id.hashCode()) + "_" + System.currentTimeMillis() + ".tmp");
        final ExecutorService segPool = Executors.newFixedThreadPool(PARTS - 1);
        final AtomicLong writtenTotal = new AtomicLong(probeLen);
        final AtomicBoolean segFailed = new AtomicBoolean(false);
        final AtomicInteger completedTail = new AtomicInteger(0);
        final List<Future<?>> futures = new ArrayList<>();
        RandomAccessFile seg0Raf = null;
        try {
            try (RandomAccessFile preRaf = new RandomAccessFile(tmpFile, "rw")) {
                preRaf.setLength(totalBytes);
            }

            for (int segIdx = 1; segIdx < PARTS; segIdx++) {
                final long start = segIdx * partSize;
                final long end = (segIdx == PARTS - 1) ? (totalBytes - 1L) : (((segIdx + 1L) * partSize) - 1L);
                final long expectedLen = (end - start) + 1L;
                futures.add(segPool.submit(() -> {
                    Http.StreamSession segSess = null;
                    RandomAccessFile raf = null;
                    try {
                        if (cancelledIds.contains(id) || segFailed.get()) return;
                        segSess = Http.openAudioSession(finalUrl, headersJson, "bytes=" + start + "-" + end, false, 10000, 20000);
                        if (segSess.code != 206 || segSess.bodyStream == null) {
                            segFailed.set(true);
                            return;
                        }
                        InputStream sin = new BufferedInputStream(segSess.bodyStream, 131072);
                        raf = new RandomAccessFile(tmpFile, "rw");
                        raf.seek(start);
                        byte[] sbuf = new byte[131072];
                        long rem = expectedLen;
                        long sliceWritten = 0L;
                        while (rem > 0L) {
                            if (cancelledIds.contains(id) || segFailed.get()) return;
                            int toRead = (int) Math.min(sbuf.length, rem);
                            int rn = sin.read(sbuf, 0, toRead);
                            if (rn == -1) break;
                            raf.write(sbuf, 0, rn);
                            sliceWritten += rn;
                            rem -= rn;
                            writtenTotal.addAndGet(rn);
                        }
                        if (sliceWritten != expectedLen) {
                            segFailed.set(true);
                        }
                    } catch (Throwable ignored) {
                        segFailed.set(true);
                    } finally {
                        completedTail.incrementAndGet();
                        if (raf != null) try { raf.close(); } catch (Exception ignored) { }
                        if (segSess != null) try { segSess.close(); } catch (Exception ignored) { }
                    }
                }));
            }

            final long seg0End = partSize;
            long seg0Written = probeLen;
            seg0Raf = new RandomAccessFile(tmpFile, "rw");
            seg0Raf.seek(0L);
            seg0Raf.write(probe, 0, probeLen);

            byte[] buf = new byte[131072];
            long startedMs = System.currentTimeMillis();
            long lastUiPush = 0L;
            long lastNotifPush = 0L;
            int lastPushedPct = -2;
            while (seg0Written < seg0End) {
                if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");
                if (segFailed.get()) break;
                int toRead = (int) Math.min(buf.length, seg0End - seg0Written);
                int n = firstIn.read(buf, 0, toRead);
                if (n == -1) break;
                seg0Raf.write(buf, 0, n);
                seg0Written += n;
                long totNow = writtenTotal.addAndGet(n);
                long now = System.currentTimeMillis();
                int pct = (int) Math.min(98, (totNow * 100L) / totalBytes);
                if (now - lastUiPush >= 350 || Math.abs(pct - lastPushedPct) >= 2) {
                    lastUiPush = now;
                    lastPushedPct = pct;
                    notifyProgressInMemory(this, id, totNow, totalBytes, pct);
                }
                if (now - lastNotifPush >= 900) {
                    lastNotifPush = now;
                    long elapsedMs = Math.max(1L, now - startedMs);
                    long bps = (totNow * 1000L) / elapsedMs;
                    String spd = bps >= 1048576L
                            ? String.format(java.util.Locale.US, "%.1f MB/s", bps / 1048576.0)
                            : ((bps / 1024L) + " KB/s");
                    postProgressNotif(nm, id, title, pct + "% • " + fmtSize(totNow) + " / " + fmtSize(totalBytes) + " • " + spd + " ⚡ 4x", pct);
                }
            }
            seg0Raf.close();
            seg0Raf = null;

            while (completedTail.get() < (PARTS - 1)) {
                if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");
                if (segFailed.get()) break;
                try { Thread.sleep(160L); } catch (InterruptedException ie) { throw ie; }
                long totNow = writtenTotal.get();
                long now = System.currentTimeMillis();
                int pct = (int) Math.min(98, (totNow * 100L) / totalBytes);
                if (now - lastUiPush >= 350 || Math.abs(pct - lastPushedPct) >= 2) {
                    lastUiPush = now;
                    lastPushedPct = pct;
                    notifyProgressInMemory(this, id, totNow, totalBytes, pct);
                }
                if (now - lastNotifPush >= 900) {
                    lastNotifPush = now;
                    long elapsedMs = Math.max(1L, now - startedMs);
                    long bps = (totNow * 1000L) / elapsedMs;
                    String spd = bps >= 1048576L
                            ? String.format(java.util.Locale.US, "%.1f MB/s", bps / 1048576.0)
                            : ((bps / 1024L) + " KB/s");
                    postProgressNotif(nm, id, title, pct + "% • " + fmtSize(totNow) + " / " + fmtSize(totalBytes) + " • " + spd + " ⚡ 4x", pct);
                }
            }

            for (Future<?> f : futures) {
                try { f.get(); } catch (Exception ignored) { }
            }

            if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");
            if (segFailed.get() || seg0Written != seg0End || writtenTotal.get() != totalBytes) {
                return -1L;
            }

            notifyProgressInMemory(this, id, totalBytes, totalBytes, 99);
            try (FileInputStream fis = new FileInputStream(tmpFile);
                 BufferedOutputStream bufOut = new BufferedOutputStream(target.out, 262144)) {
                byte[] copyBuf = new byte[262144];
                int cn;
                while ((cn = fis.read(copyBuf)) != -1) {
                    if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");
                    bufOut.write(copyBuf, 0, cn);
                }
                bufOut.flush();
            }
            return totalBytes;
        } finally {
            for (Future<?> f : futures) {
                try { f.cancel(true); } catch (Exception ignored) { }
            }
            segPool.shutdownNow();
            if (seg0Raf != null) try { seg0Raf.close(); } catch (Exception ignored) { }
            if (tmpFile.exists()) try { tmpFile.delete(); } catch (Exception ignored) { }
        }
    }

    private AttemptResult downloadSingleAttempt(String id, String url, String referer, String baseHeadersJson, String title, String format, boolean isPrimary, boolean hasFallbacks) {
        AttemptResult res = new AttemptResult();
        String headersJson = "";
        try {
            JSONObject hObj = (baseHeadersJson != null && !baseHeadersJson.trim().isEmpty())
                    ? new JSONObject(baseHeadersJson)
                    : new JSONObject();
            if (!isPrimary) {
                hObj.remove("Cookie");
                hObj.remove("cookie");
            }
            if (referer != null && !referer.isEmpty() && (!isPrimary || !hObj.has("Referer"))) {
                hObj.put("Referer", referer);
            }
            headersJson = hObj.length() > 0 ? hObj.toString() : "";
        } catch (Exception ignored) {
            if (referer != null && !referer.isEmpty()) {
                try { headersJson = new JSONObject().put("Referer", referer).toString(); } catch (Exception ignored2) { }
            }
        }

        Http.StreamSession streamSession = null;
        BookStorage.Target target = null;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        try {
            streamSession = (isPrimary && hasFallbacks)
                    ? Http.openAudioSession(url, headersJson, null, false, 9000, 16000)
                    : Http.openAudioSession(url, headersJson, null, false);
            int code = streamSession.code;
            if (code < 200 || code >= 400 || streamSession.bodyStream == null) {
                throw new Exception("فشل السيرفر برمز HTTP " + code);
            }
            String ctype = streamSession.contentType != null ? streamSession.contentType.toLowerCase() : "";
            long totalBytes = streamSession.totalBytes > 0 ? streamSession.totalBytes : streamSession.contentLength;
            String disp = streamSession.disposition != null ? streamSession.disposition : "";

            InputStream rawIn = streamSession.bodyStream;
            BufferedInputStream in = new BufferedInputStream(rawIn, 262144);
            byte[] probe = new byte[4096];
            int probeLen = 0;
            while (probeLen < 512) {
                int r = in.read(probe, probeLen, probe.length - probeLen);
                if (r <= 0) break;
                probeLen += r;
            }
            if (probeLen <= 0) {
                throw new Exception("الملف فارغ أو انقطع الاتصال");
            }

            String headTxt = new String(probe, 0, Math.min(probeLen, 400), StandardCharsets.UTF_8).toLowerCase();
            boolean looksHtml = (ctype.contains("text/html") && !headTxt.startsWith("%pdf"))
                    || headTxt.trim().startsWith("<!doctype")
                    || headTxt.trim().startsWith("<html")
                    || headTxt.contains("just a moment");
            if (looksHtml) {
                throw new Exception("المصدر أرجع صفحة تحقق/HTML بدل الكتاب");
            }

            String ext = detectExtension(probe, probeLen, ctype, disp, format);
            String suggested = extractDispFilename(disp);
            String cleanName = BookStorage.sanitizeFilename(
                    (title != null && !title.trim().isEmpty()) ? title : suggested,
                    ext
            );

            target = BookStorage.createTarget(this, cleanName);
            String effectiveFinalUrl = (streamSession.finalUrl != null && !streamSession.finalUrl.isEmpty()) ? streamSession.finalUrl : url;
            if (shouldUseSegmentedDownload(effectiveFinalUrl, streamSession, totalBytes)) {
                long segWritten = downloadSegmentedTail(id, effectiveFinalUrl, headersJson, title, target, probe, probeLen, in, totalBytes, nm);
                if (segWritten > 0L) {
                    notifyProgressInMemory(this, id, segWritten, segWritten, 99);
                    BookStorage.finalizeTarget(this, target, true);
                    res.ok = true;
                    res.bytes = segWritten;
                    res.fileName = target.displayName;
                    res.uriStr = target.contentUri != null ? target.contentUri.toString() : "";
                    String mediaPath = target.file != null
                            ? target.file.getAbsolutePath()
                            : BookStorage.queryMediaPath(this, target.contentUri);
                    res.localPath = mediaPath != null ? mediaPath : "";
                    return res;
                }
                try { streamSession.close(); } catch (Exception ignored) { }
                streamSession = Http.openAudioSession(effectiveFinalUrl, headersJson, null, false);
                int fbCode = streamSession.code;
                if (fbCode < 200 || fbCode >= 400 || streamSession.bodyStream == null) {
                    throw new Exception("فشل السيرفر برمز HTTP " + fbCode);
                }
                in = new BufferedInputStream(streamSession.bodyStream, 262144);
                probeLen = 0;
            }

            OutputStream bufOut = new BufferedOutputStream(target.out, 262144);
            if (probeLen > 0) bufOut.write(probe, 0, probeLen);

            long written = probeLen;
            byte[] buf = new byte[262144];
            int n;
            long startedMs = System.currentTimeMillis();
            long lastUiPush = 0;
            long lastNotifPush = 0;
            int lastPushedPct = -2;

            while ((n = in.read(buf)) != -1) {
                if (cancelledIds.contains(id)) {
                    throw new InterruptedException("cancelled");
                }
                bufOut.write(buf, 0, n);
                written += n;
                long now = System.currentTimeMillis();
                int pct = totalBytes > 0
                        ? (int) Math.min(99, (written * 100L) / totalBytes)
                        : (int) Math.min(95, (written * 100L) / Math.max(written + 350000L, 1800000L));
                if (now - lastUiPush >= 380 || Math.abs(pct - lastPushedPct) >= 2) {
                    lastUiPush = now;
                    lastPushedPct = pct;
                    notifyProgressInMemory(this, id, written, totalBytes > 0 ? totalBytes : Math.max(written, 1800000L), pct);
                }
                if (now - lastNotifPush >= 900) {
                    lastNotifPush = now;
                    long elapsedMs = Math.max(1L, now - startedMs);
                    long bps = (written * 1000L) / elapsedMs;
                    String spd = bps >= 1048576L
                            ? String.format(java.util.Locale.US, "%.1f MB/s", bps / 1048576.0)
                            : ((bps / 1024L) + " KB/s");
                    String sub = totalBytes > 0
                            ? (pct + "% • " + fmtSize(written) + " / " + fmtSize(totalBytes) + " • " + spd)
                            : (pct + "% • " + fmtSize(written) + " • " + spd);
                    postProgressNotif(nm, id, title, sub, pct);
                }
            }

            notifyProgressInMemory(this, id, written, written, 99);
            bufOut.flush();
            BookStorage.finalizeTarget(this, target, true);
            res.ok = true;
            res.bytes = written;
            res.fileName = target.displayName;
            res.uriStr = target.contentUri != null ? target.contentUri.toString() : "";
            String mediaPath = target.file != null
                    ? target.file.getAbsolutePath()
                    : BookStorage.queryMediaPath(this, target.contentUri);
            res.localPath = mediaPath != null ? mediaPath : "";
            return res;

        } catch (InterruptedException ignored) {
            BookStorage.finalizeTarget(this, target, false);
            res.cancelled = true;
            res.error = "تم إلغاء التحميل";
            return res;
        } catch (Throwable e) {
            BookStorage.finalizeTarget(this, target, false);
            res.error = e.getMessage() != null ? e.getMessage() : "تعذر التحميل";
            return res;
        } finally {
            if (streamSession != null) streamSession.close();
        }
    }

    private AttemptResult downloadCbzBundle(String id, JSONObject job, String title, String referer, String headersJson) {
        AttemptResult res = new AttemptResult();
        BookStorage.Target target = null;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        ExecutorService imgPool = Executors.newFixedThreadPool(4);
        try {
            String effectiveHeaders = headersJson;
            if ((effectiveHeaders == null || effectiveHeaders.isEmpty()) && referer != null && !referer.isEmpty()) {
                effectiveHeaders = new JSONObject().put("Referer", referer).toString();
            }
            JSONArray imgs = job.optJSONArray("imageUrls");
            if (imgs == null || imgs.length() == 0) {
                String apiUrl = job.optString("imagesApiUrl", job.optString("url", ""));
                if (apiUrl.isEmpty()) throw new Exception("لا توجد روابط صفحات للكوميكس");
                if (apiUrl.toLowerCase(java.util.Locale.ROOT).contains("webtoons.com")) {
                    Http.Resp viewerResp = Http.request("GET", apiUrl, null, Http.webtoonHeadersJson());
                    if (viewerResp.code < 200 || viewerResp.code >= 400 || viewerResp.body == null || viewerResp.body.isEmpty()) {
                        throw new Exception("تعذر جلب حلقة WEBTOON (" + viewerResp.code + ")");
                    }
                    List<String> extracted = Http.extractWebtoonPanelUrls(viewerResp.body);
                    imgs = new JSONArray();
                    for (String eu : extracted) imgs.put(eu);
                    if (effectiveHeaders == null || effectiveHeaders.isEmpty()) {
                        effectiveHeaders = Http.webtoonHeadersJson();
                    }
                } else {
                    Http.Resp apiResp = Http.request("GET", apiUrl, null, effectiveHeaders);
                    if (apiResp.code < 200 || apiResp.code >= 400 || apiResp.body == null || apiResp.body.isEmpty()) {
                        throw new Exception("تعذر جلب قائمة صفحات الكوميكس (" + apiResp.code + ")");
                    }
                    JSONObject json = new JSONObject(apiResp.body);
                    imgs = json.optJSONArray("data");
                }
            }
            if (imgs == null || imgs.length() == 0) {
                throw new Exception("قائمة صفحات الكوميكس فارغة");
            }

            final int total = imgs.length();
            final byte[][] slotBytes = new byte[total][];
            final String[] slotExts = new String[total];
            final AtomicInteger completed = new AtomicInteger(0);
            final AtomicLong lastUiPush = new AtomicLong(0L);
            final AtomicLong lastNotifPush = new AtomicLong(0L);
            final String baseHdr = effectiveHeaders;

            List<Future<?>> futures = new ArrayList<>(total);
            for (int idx = 0; idx < total; idx++) {
                final int i = idx;
                final String imgUrl = imgs.optString(i, "").trim();
                futures.add(imgPool.submit(() -> {
                    if (imgUrl.isEmpty() || cancelledIds.contains(id)) return;
                    String autoHdr = Http.refererHeadersForImage(imgUrl);
                    String reqHdr = autoHdr != null ? autoHdr : baseHdr;
                    for (int attempt = 0; attempt < 2; attempt++) {
                        if (cancelledIds.contains(id)) return;
                        HttpURLConnection conn = null;
                        try {
                            conn = Http.openForStream(imgUrl, reqHdr);
                            int code = conn.getResponseCode();
                            if (code < 200 || code >= 400) continue;
                            String ctype = conn.getContentType() != null ? conn.getContentType().toLowerCase(java.util.Locale.ROOT) : "";
                            if (ctype.contains("text/html")) continue;

                            ByteArrayOutputStream pageBytes = new ByteArrayOutputStream(65536);
                            byte[] buf = new byte[32768];
                            try (InputStream in = new BufferedInputStream(conn.getInputStream(), 32768)) {
                                int n;
                                while ((n = in.read(buf)) != -1) {
                                    if (cancelledIds.contains(id)) return;
                                    pageBytes.write(buf, 0, n);
                                }
                            }
                            byte[] raw = pageBytes.toByteArray();
                            if (raw.length < 128) continue;

                            String ext = ".jpg";
                            String lowU = imgUrl.toLowerCase(java.util.Locale.ROOT);
                            if (lowU.contains(".png") || ctype.contains("png")) ext = ".png";
                            else if (lowU.contains(".webp") || ctype.contains("webp")) ext = ".webp";

                            slotBytes[i] = raw;
                            slotExts[i] = ext;
                            break;
                        } catch (Throwable ignored) {
                        } finally {
                            if (conn != null) conn.disconnect();
                        }
                    }
                    int doneNow = completed.incrementAndGet();
                    int pct = Math.max(1, Math.min(96, (doneNow * 96) / total));
                    long now = System.currentTimeMillis();
                    long prevUi = lastUiPush.get();
                    if ((now - prevUi >= 280 || doneNow == total) && lastUiPush.compareAndSet(prevUi, now)) {
                        notifyProgressInMemory(this, id, doneNow, total, pct);
                    }
                    long prevN = lastNotifPush.get();
                    if (now - prevN >= 850 && lastNotifPush.compareAndSet(prevN, now)) {
                        postProgressNotif(nm, id, title, pct + "% • صفحة " + doneNow + " / " + total, pct);
                    }
                }));
            }

            for (Future<?> f : futures) {
                if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");
                f.get();
            }
            if (cancelledIds.contains(id)) throw new InterruptedException("cancelled");

            String cleanName = BookStorage.sanitizeFilename(title, ".cbz");
            target = BookStorage.createTarget(this, cleanName);
            ZipOutputStream zos = new ZipOutputStream(new BufferedOutputStream(target.out, 131072));
            long written = 0;
            int savedPages = 0;
            try {
                for (int i = 0; i < total; i++) {
                    byte[] raw = slotBytes[i];
                    if (raw == null || raw.length == 0) continue;
                    String entryName = String.format(java.util.Locale.US, "%04d%s", i + 1, slotExts[i] != null ? slotExts[i] : ".jpg");
                    ZipEntry entry = new ZipEntry(entryName);
                    entry.setSize(raw.length);
                    zos.putNextEntry(entry);
                    zos.write(raw);
                    zos.closeEntry();
                    written += raw.length;
                    savedPages++;
                    slotBytes[i] = null; // Free memory incrementally while streaming ZIP
                }
                if (savedPages == 0) {
                    throw new Exception("تعذر تنزيل أي صفحة من هذا العدد");
                }
                zos.finish();
                zos.flush();
            } finally {
                try { zos.close(); } catch (Exception ignored) { }
            }

            notifyProgressInMemory(this, id, total, total, 99);
            BookStorage.finalizeTarget(this, target, true);
            res.ok = true;
            res.bytes = written;
            res.fileName = target.displayName;
            res.uriStr = target.contentUri != null ? target.contentUri.toString() : "";
            String mediaPath = target.file != null
                    ? target.file.getAbsolutePath()
                    : BookStorage.queryMediaPath(this, target.contentUri);
            res.localPath = mediaPath != null ? mediaPath : "";
            return res;
        } catch (InterruptedException ignored) {
            BookStorage.finalizeTarget(this, target, false);
            res.cancelled = true;
            res.error = "تم إلغاء التحميل";
            return res;
        } catch (Throwable e) {
            BookStorage.finalizeTarget(this, target, false);
            res.error = e.getMessage() != null ? e.getMessage() : "تعذر تجهيز ملف الكوميكس";
            return res;
        } finally {
            imgPool.shutdownNow();
        }
    }

    private void runJob(String id) {
        if (id == null || id.isEmpty() || !runningJobIds.add(id)) {
            checkStopService();
            return;
        }
        JSONObject job = findJob(this, id);
        if (job == null) {
            runningJobIds.remove(id);
            checkStopService();
            return;
        }
        String lockKey = buildActiveLockKey(job);
        if (!lockKey.isEmpty() && !"bk:".equals(lockKey)) {
            runningBookKeys.add(lockKey);
        }
        if (wl != null) try { wl.acquire(20 * 60 * 1000L); } catch (Exception ignored) { }

        String primaryUrl = job.optString("url");
        String title = job.optString("title", "Book");
        String format = job.optString("format", "pdf").toLowerCase();
        String kind = job.optString("kind", "");
        String referer = job.optString("referer", "");
        String primarySource = job.optString("source", "مداد");
        String headersJson = "";
        JSONObject headersObj = job.optJSONObject("headers");
        if (headersObj != null) headersJson = headersObj.toString();
        else headersJson = job.optString("headers", "");

        java.util.List<String[]> candidates = new java.util.ArrayList<>();
        if (primaryUrl != null && !primaryUrl.isEmpty()) {
            candidates.add(new String[]{primaryUrl, referer, primarySource});
        }
        JSONArray mirrors = job.optJSONArray("mirrors");
        if (mirrors != null) {
            for (int i = 0; i < Math.min(3, mirrors.length()); i++) {
                JSONObject m = mirrors.optJSONObject(i);
                if (m != null) {
                    String mu = m.optString("url");
                    if (mu != null && !mu.isEmpty() && !mu.equals(primaryUrl)) {
                        candidates.add(new String[]{mu, m.optString("referer", referer), m.optString("source", "")});
                    }
                }
            }
        }

        AttemptResult finalRes = new AttemptResult();
        String usedFallbackSource = "";
        boolean switchedFallback = false;
        try {
            if ("cbz_images".equals(kind)) {
                finalRes = downloadCbzBundle(id, job, title, referer, headersJson);
            } else {
                boolean hasFallbacks = candidates.size() > 1;
                for (int idx = 0; idx < candidates.size(); idx++) {
                    String[] cand = candidates.get(idx);
                    if (cancelledIds.contains(id)) {
                        finalRes.cancelled = true;
                        break;
                    }
                    finalRes = downloadSingleAttempt(id, cand[0], cand[1], headersJson, title, format, idx == 0, hasFallbacks);
                    if (finalRes.ok) {
                        if (idx > 0) {
                            switchedFallback = true;
                            if (cand.length > 2 && cand[2] != null && !cand[2].trim().isEmpty()) {
                                usedFallbackSource = cand[2].trim();
                            }
                        }
                        break;
                    }
                    if (finalRes.cancelled) break;
                }
            }
            liveProgress.remove(id);

            if (finalRes.ok) {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                java.util.HashMap<String, Object> done = new java.util.HashMap<>();
                done.put("status", "done");
                done.put("downloaded", finalRes.bytes);
                done.put("bytes", finalRes.bytes);
                done.put("total", finalRes.bytes);
                done.put("percent", 100);
                done.put("fileName", finalRes.fileName);
                done.put("localUri", finalRes.uriStr);
                done.put("uri", finalRes.uriStr);
                String actualSource = (switchedFallback && !usedFallbackSource.isEmpty()) ? usedFallbackSource : primarySource;
                done.put("source", actualSource);
                if (switchedFallback && !usedFallbackSource.isEmpty()) {
                    done.put("fallbackSource", usedFallbackSource);
                    done.put("requestedSource", primarySource);
                }
                done.put("switchedFallback", switchedFallback);
                if (!finalRes.localPath.isEmpty()) done.put("localPath", finalRes.localPath);
                done.put("finishedAt", System.currentTimeMillis());
                updateJob(this, id, done);

                boolean isAudioDone = finalRes.fileName != null
                        && finalRes.fileName.toLowerCase(java.util.Locale.ROOT).matches(".*\\.(mp3|m4b|m4a|ogg|aac|opus|wav)$");
                String doneChId = ensureDoneChannel(nm);
                nm.notify((int) (System.currentTimeMillis() % 90000) + 9000,
                        buildNotif((isAudioDone ? "اكتمل تحميل الكتاب الصوتي: " : "اكتمل التحميل: ") + title,
                                (isAudioDone ? "محفوظ للاستماع بدون إنترنت (" : "محفوظ في Download/Midad — اضغط للقراءة (") + fmtSize(finalRes.bytes) + ")",
                                -1, doneChId, finalRes.uriStr, finalRes.fileName));
            } else if (!finalRes.cancelled) {
                java.util.HashMap<String, Object> err = new java.util.HashMap<>();
                err.put("status", "error");
                err.put("error", finalRes.error);
                updateJob(this, id, err);
            }
        } finally {
            runningJobIds.remove(id);
            if (!lockKey.isEmpty()) runningBookKeys.remove(lockKey);
            liveProgress.remove(id);
            if (!finalRes.ok) cancelledIds.remove(id);
            checkStopService();
        }
    }

    private void checkStopService() {
        if (!runningJobIds.isEmpty()) return;
        clearStaleDownloadingJobs(this, false);
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { }
        try { stopForeground(true); } catch (Throwable ignored) { }
        dismissProgressNotification(this);
        stopSelf();
    }

    private static String detectExtension(byte[] b, int len, String ctype, String disp, String fallback) {
        if (len >= 4 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F') return ".pdf";
        if (len >= 4 && b[0] == 'R' && b[1] == 'a' && b[2] == 'r' && b[3] == '!') return ".cbr";
        if (len >= 3 && b[0] == 'I' && b[1] == 'D' && b[2] == '3') return ".mp3";
        if (len >= 2 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xE0) == 0xE0) return ".mp3";
        if (len >= 4 && b[0] == 'O' && b[1] == 'g' && b[2] == 'g' && b[3] == 'S') return ".ogg";
        if (len >= 11 && b[4] == 'f' && b[5] == 't' && b[6] == 'y' && b[7] == 'p') {
            String ftyp = new String(b, 8, Math.min(4, len - 8), StandardCharsets.US_ASCII).toLowerCase(java.util.Locale.ROOT);
            if (ftyp.contains("m4b")) return ".m4b";
            return ".m4a";
        }
        if (len >= 2 && b[0] == 'P' && b[1] == 'K') {
            if ((disp != null && disp.toLowerCase().contains(".cbz")) || "cbz".equalsIgnoreCase(fallback)) return ".cbz";
            return ".epub";
        }
        String fb = fallback == null ? "" : fallback.toLowerCase(java.util.Locale.ROOT);
        if (ctype.contains("audio/mpeg") || ctype.contains("audio/mp3")) return ".mp3";
        if (ctype.contains("audio/mp4") || ctype.contains("audio/x-m4a") || ctype.contains("audio/m4b")) return fb.contains("m4b") ? ".m4b" : ".m4a";
        if (ctype.contains("audio/ogg")) return ".ogg";
        if (ctype.contains("audio/aac")) return ".aac";
        if (ctype.contains("audio/opus")) return ".opus";
        if (ctype.contains("rar") || ctype.contains("cbr")) return ".cbr";
        if (ctype.contains("comicbook+zip")) return ".cbz";
        if (ctype.contains("epub")) return ".epub";
        if (ctype.contains("pdf")) return ".pdf";
        if (ctype.contains("mobipocket") || (disp != null && disp.toLowerCase().contains(".mobi"))) return ".mobi";
        String fn = extractDispFilename(disp).toLowerCase();
        if (fn.endsWith(".mp3")) return ".mp3";
        if (fn.endsWith(".m4b")) return ".m4b";
        if (fn.endsWith(".m4a")) return ".m4a";
        if (fn.endsWith(".ogg")) return ".ogg";
        if (fn.endsWith(".aac")) return ".aac";
        if (fn.endsWith(".opus")) return ".opus";
        if (fn.endsWith(".wav")) return ".wav";
        if (fn.endsWith(".cbr")) return ".cbr";
        if (fn.endsWith(".cbz")) return ".cbz";
        if (fn.endsWith(".epub")) return ".epub";
        if (fn.endsWith(".pdf")) return ".pdf";
        if (fn.endsWith(".mobi")) return ".mobi";
        if (fn.endsWith(".azw3")) return ".azw3";
        if (fb.contains("mp3")) return ".mp3";
        if (fb.contains("m4b")) return ".m4b";
        if (fb.contains("m4a")) return ".m4a";
        if (fb.contains("ogg")) return ".ogg";
        if (fb.contains("cbr")) return ".cbr";
        if (fb.contains("cbz")) return ".cbz";
        if (fb.contains("epub")) return ".epub";
        if (fb.contains("mobi")) return ".mobi";
        return ".pdf";
    }

    private static String extractDispFilename(String disp) {
        if (disp == null || disp.isEmpty()) return "";
        try {
            Matcher mStar = Pattern.compile("filename\\*=[^']*'[^']*'(.*)", Pattern.CASE_INSENSITIVE).matcher(disp);
            if (mStar.find()) return URLDecoder.decode(mStar.group(1).replace("\"", "").trim(), "UTF-8");
            Matcher m = Pattern.compile("filename\\s*=\\s*\"?([^\";]+)\"?", Pattern.CASE_INSENSITIVE).matcher(disp);
            if (m.find()) return URLDecoder.decode(m.group(1).trim(), "UTF-8");
        } catch (Exception ignored) { }
        return "";
    }

    private static String fmtSize(long bytes) {
        if (bytes < 0) return "";
        if (bytes < 1024 * 1024) return (bytes / 1024) + " KB";
        return String.format(java.util.Locale.US, "%.1f MB", bytes / (1024.0 * 1024.0));
    }

    private Notification buildNotif(String title, String text, int pct, String ch, String openUri, String fileName) {
        Intent open;
        if (openUri != null && !openUri.isEmpty()) {
            if (fileName != null && fileName.toLowerCase(java.util.Locale.ROOT).endsWith(".cbr")) {
                open = new Intent(this, MainActivity.class);
                open.putExtra("openCbrUri", openUri);
                open.putExtra("openCbrName", fileName);
                open.putExtra("openCbrTitle", title.replace("اكتمل التحميل: ", ""));
                open.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            } else {
                open = new Intent(this, ReaderActivity.class);
                open.putExtra(ReaderActivity.EXTRA_URI, openUri);
                open.putExtra(ReaderActivity.EXTRA_NAME, fileName != null ? fileName : "");
                open.putExtra(ReaderActivity.EXTRA_TITLE, title.replace("اكتمل التحميل: ", ""));
                open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            }
        } else {
            open = new Intent(this, MainActivity.class).putExtra("tab", "downloads");
            open.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        }
        PendingIntent pi = PendingIntent.getActivity(this, (openUri != null ? (int) (System.currentTimeMillis() & 0xffff) : 1), open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, ch)
                : new Notification.Builder(this);
        int midadStatIc = 0;
        try { midadStatIc = getResources().getIdentifier("ic_stat_midad", "drawable", getPackageName()); } catch (Throwable ignored) { }
        int dlSmallIc = midadStatIc != 0 ? midadStatIc : (!CH_PROG.equals(ch) ? android.R.drawable.stat_sys_download_done : android.R.drawable.stat_sys_download);
        b.setSmallIcon(dlSmallIc)
                .setColor(0xFF14B8A6)
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(pi)
                .setOnlyAlertOnce(true);
        if (CH_PROG.equals(ch)) {
            b.setOngoing(false);
            b.setAutoCancel(false);
            b.setProgress(100, Math.max(0, pct), pct < 0);
            Intent dismissIntent = new Intent(this, DownloadService.class).setAction(ACTION_DISMISS_NOTIF);
            PendingIntent dismissPi = PendingIntent.getService(this, 102, dismissIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.setDeleteIntent(dismissPi);

            Intent cancelIntent = new Intent(this, DownloadService.class).setAction(ACTION_CANCEL_ALL);
            PendingIntent cancelPi = PendingIntent.getService(this, 101, cancelIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            if (Build.VERSION.SDK_INT >= 23) {
                Notification.Action cancelAct = new Notification.Action.Builder(
                        Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel),
                        "إلغاء",
                        cancelPi
                ).build();
                b.addAction(cancelAct);
            } else {
                b.addAction(android.R.drawable.ic_menu_close_clear_cancel, "إلغاء", cancelPi);
            }
        } else {
            b.setAutoCancel(true);
            if (Build.VERSION.SDK_INT < 26) {
                Uri chime = ReadingReminderReceiver.getChimeUri(this);
                if (chime != null) b.setSound(chime);
            }
        }
        return b.build();
    }

    @Override
    public void onDestroy() {
        workers.shutdownNow();
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { }
        dismissProgressNotification(this);
        super.onDestroy();
    }
}
