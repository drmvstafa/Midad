package com.kotob.pro;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Foreground Audiobook Player Service supporting both online HTTPS streaming and offline local files,
 * variable speed (1.0x - 2.0x), per-book resume positions, notification controls, and external Widget sync.
 */
public class AudioPlaybackService extends Service {
    public interface Listener {
        void onAudioState(String stateJson);
    }

    public static final String PREFS_AUDIO = "midad_audio_state";
    private static final String CH_AUDIO = "midad_audio_ch";
    private static final int NID = 8401;

    public static final String ACTION_PLAY = "com.kotob.pro.AUDIO_PLAY";
    public static final String ACTION_TOGGLE = "com.kotob.pro.AUDIO_TOGGLE";
    public static final String ACTION_PAUSE = "com.kotob.pro.AUDIO_PAUSE";
    public static final String ACTION_SEEK = "com.kotob.pro.AUDIO_SEEK";
    public static final String ACTION_SEEK_DELTA = "com.kotob.pro.AUDIO_SEEK_DELTA";
    public static final String ACTION_NEXT = "com.kotob.pro.AUDIO_NEXT";
    public static final String ACTION_PREV = "com.kotob.pro.AUDIO_PREV";
    public static final String ACTION_SPEED = "com.kotob.pro.AUDIO_SPEED";
    public static final String ACTION_SLEEP = "com.kotob.pro.AUDIO_SLEEP";
    public static final String ACTION_STOP = "com.kotob.pro.AUDIO_STOP";

    private static volatile Listener listener;

    private final Handler h = new Handler(Looper.getMainLooper());
    private MediaPlayer mp;
    private PowerManager.WakeLock wl;
    private AudioManager audioMgr;
    private Object focusRequest;

    private boolean isPreparing = false;
    private boolean isPlaying = false;
    private boolean userPaused = false;
    private String bookId = "";
    private String title = "";
    private String author = "";
    private String chapterTitle = "";
    private int chapterIdx = 0;
    private String chaptersJson = "[]";
    private String srcUrl = "";
    private String localUri = "";
    private String coverUrl = "";
    private boolean isOffline = false;
    private int durationMs = 0;
    private int positionMs = 0;
    private int pendingSeekMs = -1;
    private float speed = 1.0f;
    private String lastError = "";
    private boolean stoppedByUser = false;
    private long sleepEndAtMs = 0L;
    private boolean sleepEndOfChapter = false;

    private final ExecutorService proxyExec = Executors.newCachedThreadPool();
    private final ConcurrentHashMap<String, String> proxyUrlMap = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, String> proxyFinalUrlMap = new ConcurrentHashMap<>();
    private final AtomicLong proxySeq = new AtomicLong(0L);
    private volatile ServerSocket proxyServer;
    private volatile int proxyPort = 0;
    private volatile int playGen = 0;

    private final Runnable ticker = new Runnable() {
        @Override
        public void run() {
            if (sleepEndAtMs > 0L && System.currentTimeMillis() >= sleepEndAtMs) {
                sleepEndAtMs = 0L;
                sleepEndOfChapter = false;
                pausePlayback(true);
                return;
            }
            if (mp != null && isPlaying && !isPreparing) {
                try {
                    positionMs = Math.max(0, mp.getCurrentPosition());
                    int d = mp.getDuration();
                    if (d > 0) durationMs = d;
                    savePositionForTrack();
                    broadcastState(false);
                } catch (Throwable ignored) { }
            }
            if (isPlaying) {
                h.postDelayed(this, 1000);
            }
        }
    };

    public static void setListener(Listener l) {
        listener = l;
    }

    public static String getSavedStateJson(Context ctx) {
        if (ctx == null) return "{}";
        return ctx.getSharedPreferences(PREFS_AUDIO, MODE_PRIVATE).getString("state_json", "{}");
    }

    public static void dispatchPlay(Context ctx, String payloadJson) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(ACTION_PLAY);
        i.putExtra("payload", payloadJson);
        startCompat(ctx, i);
    }

    public static void dispatchAction(Context ctx, String action) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(action);
        startCompat(ctx, i);
    }

    public static void dispatchSeek(Context ctx, int seekMs) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(ACTION_SEEK);
        i.putExtra("seekMs", seekMs);
        startCompat(ctx, i);
    }

    public static void dispatchDelta(Context ctx, int deltaMs) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(ACTION_SEEK_DELTA);
        i.putExtra("deltaMs", deltaMs);
        startCompat(ctx, i);
    }

    public static void dispatchSpeed(Context ctx, float spd) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(ACTION_SPEED);
        i.putExtra("speed", spd);
        startCompat(ctx, i);
    }

    public static void dispatchSleep(Context ctx, int minutes) {
        Intent i = new Intent(ctx, AudioPlaybackService.class);
        i.setAction(ACTION_SLEEP);
        i.putExtra("minutes", minutes);
        startCompat(ctx, i);
    }

    private static void startCompat(Context ctx, Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
            else ctx.startService(i);
        } catch (Throwable ignored) { }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        audioMgr = (AudioManager) getSystemService(AUDIO_SERVICE);
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel ch = new NotificationChannel(CH_AUDIO, "مشغّل الكتب المسموعة", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "midad:audio");
                wl.setReferenceCounted(false);
            }
        } catch (Throwable ignored) { }
        restoreLastSavedState();
        startForegroundCompat(buildNotification());
        if (!AppGuard.quickCheck(this)) {
            stopForeground(true);
            stopSelf();
            return;
        }
    }

    private void startForegroundCompat(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NID, n);
            }
        } catch (Throwable ignored) { }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) return START_NOT_STICKY;
        String act = intent.getAction();
        if (ACTION_PLAY.equals(act)) {
            handlePlayPayload(intent.getStringExtra("payload"));
        } else if (ACTION_TOGGLE.equals(act)) {
            handleToggle();
        } else if (ACTION_PAUSE.equals(act)) {
            pausePlayback(true);
        } else if (ACTION_SEEK.equals(act)) {
            seekToMs(intent.getIntExtra("seekMs", 0));
        } else if (ACTION_SEEK_DELTA.equals(act)) {
            seekDeltaMs(intent.getIntExtra("deltaMs", 15000));
        } else if (ACTION_NEXT.equals(act)) {
            stepChapter(1);
        } else if (ACTION_PREV.equals(act)) {
            stepChapter(-1);
        } else if (ACTION_SPEED.equals(act)) {
            applySpeed(intent.getFloatExtra("speed", 1.0f));
        } else if (ACTION_SLEEP.equals(act)) {
            applySleepTimer(intent.getIntExtra("minutes", 0));
        } else if (ACTION_STOP.equals(act)) {
            stopAndClear();
        }
        return START_NOT_STICKY;
    }

    private void restoreLastSavedState() {
        try {
            JSONObject st = new JSONObject(getSavedStateJson(this));
            bookId = st.optString("bookId", "");
            title = st.optString("title", "");
            author = st.optString("author", "");
            chapterTitle = st.optString("chapterTitle", "");
            chapterIdx = st.optInt("chapterIdx", 0);
            chaptersJson = st.optString("chaptersJson", "[]");
            srcUrl = st.optString("srcUrl", "");
            localUri = st.optString("localUri", "");
            coverUrl = st.optString("coverUrl", "");
            isOffline = st.optBoolean("isOffline", false);
            durationMs = st.optInt("durationMs", 0);
            positionMs = st.optInt("positionMs", 0);
            float spd = (float) st.optDouble("speed", 1.0);
            if (spd >= 0.5f && spd <= 2.5f) speed = spd;
        } catch (Throwable ignored) { }
    }

    private void handlePlayPayload(String jsonStr) {
        if (jsonStr == null || jsonStr.trim().isEmpty()) return;
        try {
            JSONObject obj = new JSONObject(jsonStr);
            bookId = obj.optString("bookId", "ab_" + System.currentTimeMillis());
            title = obj.optString("title", "كتاب مسموع");
            author = obj.optString("author", "");
            chapterTitle = obj.optString("chapterTitle", "");
            chapterIdx = Math.max(0, obj.optInt("chapterIdx", 0));
            JSONArray chArr = obj.optJSONArray("chapters");
            chaptersJson = chArr != null ? chArr.toString() : obj.optString("chaptersJson", "[]");
            srcUrl = obj.optString("srcUrl", "");
            localUri = obj.optString("localUri", "");
            coverUrl = obj.optString("coverUrl", "");
            isOffline = obj.optBoolean("isOffline", false);
            durationMs = Math.max(0, obj.optInt("durationMs", 0));
            float reqSpeed = (float) obj.optDouble("speed", speed);
            if (reqSpeed >= 0.5f && reqSpeed <= 2.5f) speed = reqSpeed;
            int reqSeek = obj.optInt("seekMs", -1);
            if (reqSeek < 0) reqSeek = loadSavedPositionForTrack();
            pendingSeekMs = Math.max(0, reqSeek);
            positionMs = pendingSeekMs;
            stoppedByUser = false;
            lastError = "";
            prepareAndStartCurrent();
        } catch (Throwable e) {
            lastError = e.getMessage() != null ? e.getMessage() : "تعذر تشغيل الصوت";
            broadcastState(true);
        }
    }

    private void handleToggle() {
        if (mp != null && !isPreparing) {
            if (isPlaying) {
                pausePlayback(true);
            } else {
                resumePlayback();
            }
            return;
        }
        if ((localUri != null && !localUri.isEmpty()) || (srcUrl != null && !srcUrl.isEmpty())) {
            pendingSeekMs = Math.max(positionMs, loadSavedPositionForTrack());
            prepareAndStartCurrent();
            return;
        }
        // Fallback: open Audiobooks tab if no audiobook selected yet
        Intent open = new Intent(this, MainActivity.class);
        open.putExtra("tab", "audiobooks");
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        startActivity(open);
        broadcastState(true);
    }

    private void resumePlayback() {
        if (mp == null) {
            handleToggle();
            return;
        }
        requestFocus();
        userPaused = false;
        stoppedByUser = false;
        isPlaying = true;
        if (wl != null && !wl.isHeld()) try { wl.acquire(3 * 60 * 60 * 1000L); } catch (Throwable ignored) { }
        try {
            mp.start();
            applyParamsSafe();
        } catch (Throwable ignored) { }
        h.removeCallbacks(ticker);
        h.post(ticker);
        startForegroundCompat(buildNotification());
        broadcastState(true);
    }

    private void pausePlayback(boolean byUser) {
        if (byUser) userPaused = true;
        isPlaying = false;
        h.removeCallbacks(ticker);
        if (mp != null && !isPreparing) {
            try {
                if (mp.isPlaying()) mp.pause();
                positionMs = Math.max(0, mp.getCurrentPosition());
            } catch (Throwable ignored) { }
        }
        savePositionForTrack();
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Throwable ignored) { }
        updateNotificationOnly();
        broadcastState(true);
    }

    private void seekToMs(int ms) {
        int clamped = Math.max(0, durationMs > 0 ? Math.min(durationMs, ms) : ms);
        positionMs = clamped;
        if (mp != null && !isPreparing) {
            try { mp.seekTo(clamped); } catch (Throwable ignored) { }
        } else {
            pendingSeekMs = clamped;
        }
        savePositionForTrack();
        broadcastState(true);
    }

    private void seekDeltaMs(int deltaMs) {
        int cur = positionMs;
        if (mp != null && !isPreparing) {
            try { cur = mp.getCurrentPosition(); } catch (Throwable ignored) { }
        }
        seekToMs(cur + deltaMs);
    }

    private void applySpeed(float nextSpd) {
        speed = Math.max(0.5f, Math.min(2.5f, nextSpd));
        applyParamsSafe();
        broadcastState(true);
    }

    private void applySleepTimer(int minutes) {
        if (minutes == -1) {
            sleepEndAtMs = 0L;
            sleepEndOfChapter = true;
        } else if (minutes > 0) {
            sleepEndOfChapter = false;
            sleepEndAtMs = System.currentTimeMillis() + (minutes * 60000L);
        } else {
            sleepEndAtMs = 0L;
            sleepEndOfChapter = false;
        }
        broadcastState(true);
    }

    private void applyParamsSafe() {
        if (mp != null && Build.VERSION.SDK_INT >= 23 && !isPreparing) {
            try {
                if (mp.isPlaying()) {
                    mp.setPlaybackParams(mp.getPlaybackParams().setSpeed(speed));
                }
            } catch (Throwable ignored) { }
        }
    }

    private void stepChapter(int delta) {
        try {
            JSONArray arr = new JSONArray(chaptersJson);
            if (arr.length() <= 1) {
                if (delta > 0) seekDeltaMs(15000);
                else seekDeltaMs(-15000);
                return;
            }
            int nextIdx = chapterIdx + delta;
            if (nextIdx < 0) nextIdx = 0;
            if (nextIdx >= arr.length()) {
                pausePlayback(true);
                seekToMs(0);
                return;
            }
            JSONObject ch = arr.optJSONObject(nextIdx);
            if (ch == null) return;
            chapterIdx = nextIdx;
            chapterTitle = ch.optString("title", "الفصل " + (nextIdx + 1));
            srcUrl = ch.optString("url", ch.optString("srcUrl", srcUrl));
            localUri = ch.optString("localUri", "");
            isOffline = ch.optBoolean("isOffline", localUri != null && !localUri.isEmpty());
            durationMs = Math.max(0, ch.optInt("durationMs", 0));
            pendingSeekMs = Math.max(0, loadSavedPositionForTrack());
            positionMs = pendingSeekMs;
            prepareAndStartCurrent();
        } catch (Throwable ignored) { }
    }

    private void prepareAndStartCurrent() {
        final int myGen = ++playGen;
        releasePlayerOnly();
        String chosen = resolvePlayableSource();
        if (chosen.isEmpty()) {
            lastError = "لا يوجد مصدر صوتي صالح للتشغيل";
            isPlaying = false;
            isPreparing = false;
            broadcastState(true);
            return;
        }
        isPreparing = true;
        isPlaying = true;
        userPaused = false;
        lastError = "";
        requestFocus();
        startForegroundCompat(buildNotification());
        broadcastState(true);

        if (chosen.startsWith("content://") || chosen.startsWith("file://")) {
            startMediaPlayerSource(chosen, chosen, myGen, false, true);
        } else {
            String unwrapped = unwrapAnchorDirect(chosen);
            if (!needsRedirectPreflight(unwrapped)) {
                startMediaPlayerSource(unwrapped, chosen, myGen, false, false);
            } else {
                // Resolve known podcast redirectors off main thread; still fall back to PlaybackProxy on any error
                proxyExec.execute(() -> {
                    String resolved = resolveFinalRedirectQuick(unwrapped);
                    h.post(() -> {
                        if (myGen != playGen) return;
                        startMediaPlayerSource(resolved, chosen, myGen, false, false);
                    });
                });
            }
        }
    }

    private String unwrapAnchorDirect(String rawUrl) {
        if (rawUrl == null || rawUrl.isEmpty()) return "";
        try {
            int p = rawUrl.indexOf("https%3A%2F%2F");
            if (p < 0) p = rawUrl.indexOf("http%3A%2F%2F");
            if (rawUrl.contains("anchor.fm/") && p > 0) {
                String unwrapped = java.net.URLDecoder.decode(rawUrl.substring(p), "UTF-8");
                if (unwrapped.startsWith("http://") || unwrapped.startsWith("https://")) return unwrapped;
            }
        } catch (Throwable ignored) { }
        return rawUrl;
    }

    private boolean needsRedirectPreflight(String url) {
        if (url == null) return false;
        String lc = url.toLowerCase();
        return lc.contains("anchor.fm/")
                || lc.contains("podtrac.")
                || lc.contains("chtbl.")
                || lc.contains("pdst.fm")
                || lc.contains("megaphone.fm")
                || lc.contains("media.podeo.co/episodes/")
                || lc.contains("redcircle.com/episodes/")
                || lc.contains("podomatic.com/enclosure/")
                || lc.contains("feedproxy.")
                || lc.contains("bit.ly/");
    }

    private String resolveFinalRedirectQuick(String rawUrl) {
        String cur = unwrapAnchorDirect(rawUrl);
        if (cur.isEmpty()) return "";
        for (int hop = 0; hop < 4; hop++) {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new java.net.URL(cur).openConnection();
                c.setInstanceFollowRedirects(false);
                c.setRequestMethod("HEAD");
                c.setConnectTimeout(1800);
                c.setReadTimeout(2000);
                c.setRequestProperty("User-Agent", Http.userAgent);
                int code = c.getResponseCode();
                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                    String loc = c.getHeaderField("Location");
                    if (loc != null && !loc.isEmpty()) {
                        cur = new java.net.URL(new java.net.URL(cur), loc).toString();
                        continue;
                    }
                }
                break;
            } catch (Throwable ignored) {
                break;
            } finally {
                if (c != null) try { c.disconnect(); } catch (Throwable ignored) { }
            }
        }
        return cur;
    }

    private void startMediaPlayerSource(final String sourceOrDirectUrl, final String rawChosenUrl, final int myGen, final boolean useProxy, final boolean fallbackExhausted) {
        if (myGen != playGen) return;
        releasePlayerOnly();
        final MediaPlayer player = new MediaPlayer();
        mp = player;
        try {
            player.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());
            if (sourceOrDirectUrl.startsWith("content://") || sourceOrDirectUrl.startsWith("file://")) {
                player.setDataSource(this, Uri.parse(sourceOrDirectUrl));
            } else if (useProxy) {
                String proxied = registerProxyUrl(rawChosenUrl);
                player.setDataSource(this, Uri.parse(proxied));
            } else {
                player.setDataSource(this, Uri.parse(sourceOrDirectUrl));
            }
            player.setOnPreparedListener(p -> {
                if (p != mp || myGen != playGen) return;
                isPreparing = false;
                try {
                    p.setVolume(1.0f, 1.0f);
                    int d = p.getDuration();
                    if (d > 0) durationMs = d;
                    if (pendingSeekMs > 0 && (durationMs <= 0 || pendingSeekMs < durationMs - 2000)) {
                        p.seekTo(pendingSeekMs);
                    }
                    pendingSeekMs = -1;
                    if (!userPaused) {
                        p.start();
                        isPlaying = true;
                        applyParamsSafe();
                        if (wl != null && !wl.isHeld()) try { wl.acquire(3 * 60 * 60 * 1000L); } catch (Throwable ignored) { }
                        h.removeCallbacks(ticker);
                        h.post(ticker);
                    }
                } catch (Throwable ignored) { }
                startForegroundCompat(buildNotification());
                broadcastState(true);
            });
            player.setOnCompletionListener(p -> {
                if (p != mp) return;
                isPlaying = false;
                h.removeCallbacks(ticker);
                positionMs = 0;
                savePositionForTrack();
                if (sleepEndOfChapter) {
                    sleepEndOfChapter = false;
                    sleepEndAtMs = 0L;
                    updateNotificationOnly();
                    broadcastState(true);
                    return;
                }
                try {
                    JSONArray arr = new JSONArray(chaptersJson);
                    if (chapterIdx + 1 < arr.length()) {
                        stepChapter(1);
                        return;
                    }
                } catch (Throwable ignored) { }
                updateNotificationOnly();
                broadcastState(true);
            });
            player.setOnErrorListener((p, what, extra) -> {
                if (p != mp || myGen != playGen) return true;
                if (!fallbackExhausted && !useProxy && !rawChosenUrl.startsWith("content://") && !rawChosenUrl.startsWith("file://")) {
                    startMediaPlayerSource(rawChosenUrl, rawChosenUrl, myGen, true, true);
                    return true;
                }
                isPreparing = false;
                isPlaying = false;
                h.removeCallbacks(ticker);
                lastError = "تعذر تشغيل الصوت حالياً (رمز " + what + ") — جرب فصلاً آخر أو حمّله للاستماع بدون نت";
                updateNotificationOnly();
                broadcastState(true);
                return true;
            });
            player.prepareAsync();
        } catch (Throwable e) {
            if (!fallbackExhausted && !useProxy && !rawChosenUrl.startsWith("content://") && !rawChosenUrl.startsWith("file://")) {
                startMediaPlayerSource(rawChosenUrl, rawChosenUrl, myGen, true, true);
                return;
            }
            isPreparing = false;
            isPlaying = false;
            lastError = e.getMessage() != null ? e.getMessage() : "تعذر تجهيز الصوت";
            broadcastState(true);
        }
    }

    private String resolvePlayableSource() {
        if (localUri != null && !localUri.isEmpty()) {
            if (BookStorage.uriExists(this, localUri)) {
                isOffline = true;
                return localUri;
            }
            localUri = "";
            isOffline = false;
        }
        return srcUrl != null ? srcUrl : "";
    }

    private void releasePlayerOnly() {
        h.removeCallbacks(ticker);
        MediaPlayer old = mp;
        mp = null;
        isPreparing = false;
        if (old != null) {
            try { old.reset(); } catch (Throwable ignored) { }
            try { old.release(); } catch (Throwable ignored) { }
        }
    }

    private void stopAndClear() {
        isPlaying = false;
        userPaused = true;
        stoppedByUser = true;
        sleepEndAtMs = 0L;
        sleepEndOfChapter = false;
        savePositionForTrack();
        releasePlayerOnly();
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Throwable ignored) { }
        broadcastState(true);
        stopForeground(true);
        stopSelf();
    }

    private final AudioManager.OnAudioFocusChangeListener focusListener = fc -> {
        if (fc == AudioManager.AUDIOFOCUS_LOSS || fc == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            if (isPlaying) pausePlayback(false);
        } else if (fc == AudioManager.AUDIOFOCUS_GAIN) {
            if (!userPaused && mp != null && !isPlaying && !isPreparing) {
                resumePlayback();
            }
        }
    };

    private void requestFocus() {
        if (audioMgr == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                AudioFocusRequest afr = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build())
                        .setOnAudioFocusChangeListener(focusListener)
                        .build();
                focusRequest = afr;
                audioMgr.requestAudioFocus(afr);
            } else {
                audioMgr.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
            }
        } catch (Throwable ignored) { }
    }

    private int loadSavedPositionForTrack() {
        if (bookId == null || bookId.isEmpty()) return 0;
        try {
            SharedPreferences sp = getSharedPreferences(PREFS_AUDIO, MODE_PRIVATE);
            JSONObject posMap = new JSONObject(sp.getString("pos_map_json", "{}"));
            return Math.max(0, posMap.optInt(bookId + ":" + chapterIdx, 0));
        } catch (Throwable ignored) {
            return 0;
        }
    }

    private void savePositionForTrack() {
        if (bookId == null || bookId.isEmpty()) return;
        try {
            SharedPreferences sp = getSharedPreferences(PREFS_AUDIO, MODE_PRIVATE);
            JSONObject posMap = new JSONObject(sp.getString("pos_map_json", "{}"));
            posMap.put(bookId + ":" + chapterIdx, Math.max(0, positionMs));
            sp.edit().putString("pos_map_json", posMap.toString()).apply();
        } catch (Throwable ignored) { }
    }

    private void broadcastState(boolean updateWidgetAndPrefs) {
        JSONObject st = new JSONObject();
        try {
            st.put("bookId", bookId);
            st.put("title", title);
            st.put("author", author);
            st.put("chapterTitle", chapterTitle);
            st.put("chapterIdx", chapterIdx);
            st.put("chaptersJson", chaptersJson);
            st.put("srcUrl", srcUrl);
            st.put("localUri", localUri);
            st.put("coverUrl", coverUrl);
            st.put("isOffline", isOffline);
            st.put("isPlaying", isPlaying);
            st.put("isPreparing", isPreparing);
            st.put("stopped", stoppedByUser);
            st.put("durationMs", durationMs);
            st.put("positionMs", positionMs);
            st.put("speed", speed);
            int sleepRemSec = sleepEndAtMs > 0L ? (int) Math.max(0L, (sleepEndAtMs - System.currentTimeMillis()) / 1000L) : 0;
            st.put("sleepMode", sleepEndOfChapter ? "chapter" : (sleepRemSec > 0 ? "timer" : ""));
            st.put("sleepRemainingSec", sleepRemSec);
            st.put("error", lastError);
        } catch (Throwable ignored) { }
        String json = st.toString();
        if (updateWidgetAndPrefs || (System.currentTimeMillis() % 2 == 0)) {
            getSharedPreferences(PREFS_AUDIO, MODE_PRIVATE).edit().putString("state_json", json).apply();
            AudiobookWidgetProvider.updateAllWidgets(this);
        }
        Listener l = listener;
        if (l != null) {
            l.onAudioState(json);
        }
    }

    private PendingIntent actionPi(String action, int reqCode) {
        Intent i = new Intent(this, AudioPlaybackService.class).setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        if (Build.VERSION.SDK_INT >= 26) {
            return PendingIntent.getForegroundService(this, reqCode, i, flags);
        }
        return PendingIntent.getService(this, reqCode, i, flags);
    }

    private PendingIntent deltaPi(int deltaMs, int reqCode) {
        Intent i = new Intent(this, AudioPlaybackService.class).setAction(ACTION_SEEK_DELTA).putExtra("deltaMs", deltaMs);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        if (Build.VERSION.SDK_INT >= 26) {
            return PendingIntent.getForegroundService(this, reqCode, i, flags);
        }
        return PendingIntent.getService(this, reqCode, i, flags);
    }

    private Notification buildNotification() {
        Intent open = new Intent(this, MainActivity.class).putExtra("tab", "audiobooks");
        open.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentPi = PendingIntent.getActivity(this, 8400, open, pFlags);

        String bigTitle = title.isEmpty() ? "الكتب المسموعة — مداد" : title;
        String sub = chapterTitle.isEmpty()
                ? (author.isEmpty() ? (isOffline ? "استماع بدون إنترنت" : "بث مباشر") : author)
                : chapterTitle + (isOffline ? " • بدون إنترنت" : "");
        if (isPreparing) sub = "جاري تحميل المقطع الصوتي...";

        Notification.Builder nb = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CH_AUDIO)
                : new Notification.Builder(this);
        nb.setContentTitle(bigTitle)
                .setContentText(sub)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setOngoing(isPlaying || isPreparing)
                .setOnlyAlertOnce(true)
                .setContentIntent(contentPi);

        int playIcon = isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play;
        String playLbl = isPlaying ? "إيقاف مؤقت" : "تشغيل";
        nb.addAction(new Notification.Action.Builder(android.R.drawable.ic_media_rew, "-15ث", deltaPi(-15000, 8402)).build());
        nb.addAction(new Notification.Action.Builder(playIcon, playLbl, actionPi(ACTION_TOGGLE, 8403)).build());
        nb.addAction(new Notification.Action.Builder(android.R.drawable.ic_media_ff, "+15ث", deltaPi(15000, 8404)).build());
        return nb.build();
    }

    private void updateNotificationOnly() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null) {
            try { nm.notify(NID, buildNotification()); } catch (Throwable ignored) { }
        }
    }

    private synchronized void ensureProxyStarted() {
        if (proxyServer != null && !proxyServer.isClosed() && proxyPort > 0) return;
        try {
            ServerSocket srv = new ServerSocket(0, 16, InetAddress.getByName("127.0.0.1"));
            proxyServer = srv;
            proxyPort = srv.getLocalPort();
            proxyExec.execute(() -> {
                while (!srv.isClosed()) {
                    try {
                        Socket client = srv.accept();
                        proxyExec.execute(() -> handleProxyClient(client));
                    } catch (Throwable t) {
                        if (srv.isClosed()) break;
                    }
                }
            });
        } catch (Throwable ignored) {
            proxyPort = 0;
        }
    }

    private String registerProxyUrl(String targetUrl) {
        ensureProxyStarted();
        if (proxyPort <= 0 || targetUrl == null || targetUrl.isEmpty()) return targetUrl;
        if (proxyUrlMap.size() > 10) {
            proxyUrlMap.clear();
            proxyFinalUrlMap.clear();
        }
        String token = Long.toString(proxySeq.incrementAndGet(), 36);
        proxyUrlMap.put(token, targetUrl);
        return "http://127.0.0.1:" + proxyPort + "/audio?t=" + token;
    }

    private void handleProxyClient(Socket client) {
        Http.StreamSession session = null;
        try {
            client.setSoTimeout(25000);
            BufferedReader br = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.ISO_8859_1));
            String reqLine = br.readLine();
            if (reqLine == null || reqLine.isEmpty()) return;
            String[] parts = reqLine.split(" ");
            String method = parts.length > 0 ? parts[0] : "GET";
            String path = parts.length > 1 ? parts[1] : "/";
            String rangeHdr = null;
            String line;
            while ((line = br.readLine()) != null && !line.isEmpty()) {
                int col = line.indexOf(':');
                if (col > 0 && "range".equalsIgnoreCase(line.substring(0, col).trim())) {
                    rangeHdr = line.substring(col + 1).trim();
                }
            }
            String token = "";
            int ti = path.indexOf("t=");
            if (ti >= 0) {
                token = path.substring(ti + 2);
                int amp = token.indexOf('&');
                if (amp >= 0) token = token.substring(0, amp);
            }
            String origTarget = proxyUrlMap.get(token);
            String target = proxyFinalUrlMap.get(token);
            if (target == null) target = origTarget;

            OutputStream out = client.getOutputStream();
            if (target == null || target.isEmpty()) {
                out.write("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
                out.flush();
                return;
            }

            boolean isHead = "HEAD".equalsIgnoreCase(method);
            JSONObject hdr = new JSONObject();
            hdr.put("User-Agent", Http.userAgent);
            hdr.put("Accept", "*/*");
            hdr.put("Accept-Encoding", "identity");

            session = Http.openAudioSession(target, hdr.toString(), rangeHdr, isHead);
            if ((session.code < 200 || session.code >= 400) && origTarget != null && !origTarget.equals(target)) {
                session.close();
                proxyFinalUrlMap.remove(token);
                session = Http.openAudioSession(origTarget, hdr.toString(), rangeHdr, isHead);
            }
            if (session.code < 200 || session.code >= 400) {
                out.write(("HTTP/1.1 " + session.code + " Error\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                out.flush();
                return;
            }
            if (session.finalUrl != null && !session.finalUrl.isEmpty()) {
                proxyFinalUrlMap.put(token, session.finalUrl);
            }

            String ctype = (session.contentType != null && !session.contentType.isEmpty()) ? session.contentType : "audio/mpeg";
            int semi = ctype.indexOf(';');
            if (semi > 0) ctype = ctype.substring(0, semi).trim();

            StringBuilder respHdr = new StringBuilder();
            respHdr.append("HTTP/1.1 ").append(session.isPartial ? "206 Partial Content" : "200 OK").append("\r\n");
            respHdr.append("Content-Type: ").append(ctype).append("\r\n");
            respHdr.append("Accept-Ranges: bytes\r\n");
            if (session.contentLength > 0) {
                respHdr.append("Content-Length: ").append(session.contentLength).append("\r\n");
            }
            if (session.isPartial && session.rangeEnd >= session.rangeStart) {
                String totalStr = session.totalBytes > 0 ? String.valueOf(session.totalBytes) : "*";
                respHdr.append("Content-Range: bytes ")
                        .append(session.rangeStart).append("-")
                        .append(session.rangeEnd).append("/")
                        .append(totalStr).append("\r\n");
            }
            respHdr.append("Connection: close\r\n\r\n");
            out.write(respHdr.toString().getBytes(StandardCharsets.US_ASCII));

            if (!isHead && session.bodyStream != null) {
                byte[] buf = new byte[32768];
                int n;
                while ((n = session.bodyStream.read(buf)) != -1) {
                    out.write(buf, 0, n);
                }
            }
            out.flush();
        } catch (Throwable ignored) {
        } finally {
            if (session != null) session.close();
            try { client.close(); } catch (Throwable ignored) { }
        }
    }

    @Override
    public void onDestroy() {
        savePositionForTrack();
        releasePlayerOnly();
        try { if (proxyServer != null) proxyServer.close(); } catch (Throwable ignored) { }
        proxyExec.shutdownNow();
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Throwable ignored) { }
        super.onDestroy();
    }
}
