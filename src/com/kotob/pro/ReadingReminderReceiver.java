package com.kotob.pro;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;

/**
 * Schedules up to 3 daily time-aware, book-aware, style-customizable reading reminders
 * and fires crisp non-cliche encouragement linked directly to the user's current book,
 * plus background incoming-cheer polling & high-priority friend notifications.
 */
public class ReadingReminderReceiver extends BroadcastReceiver {
    public static final String PREFS_HABIT = "waraq_habit";
    public static final String PREFS_SOCIAL = "waraq_social";
    public static final String CH_DAILY = "midad_daily_goal_v2";
    private static final String CH_DAILY_PREFIX = "midad_daily_tone_";
    private static final String CH_SOCIAL_PREFIX = "midad_social_tone_";
    private static final String[] VALID_TONES = new String[]{"chime", "oud", "crystal", "breeze", "pulse"};
    private static final int NID_DAILY = 9101;
    private static final int REQ_ALARM_MORNING = 9102;
    private static final int REQ_ALARM_AFTERNOON = 9104;
    private static final int REQ_ALARM_EVENING = 9105;
    private static final int REQ_ALARM_SOCIAL = 9110;
    private static final long MIN_AUTO_GAP_MS = 60L * 60L * 1000L;
    private static final long SOCIAL_POLL_INTERVAL_MS = 2L * 60L * 1000L;

    public static String normalizeToneId(String toneId) {
        if (toneId != null) {
            String t = toneId.trim().toLowerCase(Locale.US);
            for (String v : VALID_TONES) {
                if (v.equals(t)) return v;
            }
        }
        return "chime";
    }

    public static String getSelectedToneId(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_HABIT, Context.MODE_PRIVATE);
            return normalizeToneId(sp.getString("notif_tone", "chime"));
        } catch (Throwable ignored) {
            return "chime";
        }
    }

    public static String rawNameForTone(String toneId) {
        return "midad_" + normalizeToneId(toneId);
    }

    public static Uri getToneUri(Context ctx, String toneId) {
        try {
            String rawName = rawNameForTone(toneId);
            int rawId = ctx.getResources().getIdentifier(rawName, "raw", ctx.getPackageName());
            if (rawId != 0) return Uri.parse("android.resource://" + ctx.getPackageName() + "/" + rawId);
        } catch (Throwable ignored) { }
        return null;
    }

    public static Uri getChimeUri(Context ctx) {
        return getToneUri(ctx, getSelectedToneId(ctx));
    }

    public static String ensureDailyChannel(Context ctx, NotificationManager nm) {
        String toneId = getSelectedToneId(ctx);
        String activeCh = CH_DAILY_PREFIX + toneId;
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            try { nm.deleteNotificationChannel("midad_daily_goal"); } catch (Throwable ignored) { }
            try { nm.deleteNotificationChannel("midad_daily_goal_v2"); } catch (Throwable ignored) { }
            for (String t : VALID_TONES) {
                String chId = CH_DAILY_PREFIX + t;
                if (!chId.equals(activeCh)) {
                    try { nm.deleteNotificationChannel(chId); } catch (Throwable ignored) { }
                }
            }
            NotificationChannel ch = new NotificationChannel(
                    activeCh, "مهمة القراءة اليومية", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("تذكيرات ذكية على مدار اليوم لإكمال قراءة كتابك وحماية سلسلتك");
            Uri chimeUri = getToneUri(ctx, toneId);
            if (chimeUri != null) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build();
                ch.setSound(chimeUri, attrs);
            }
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        return activeCh;
    }

    public static String ensureSocialChannel(Context ctx, NotificationManager nm) {
        String toneId = getSelectedToneId(ctx);
        String activeCh = CH_SOCIAL_PREFIX + toneId;
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            for (String t : VALID_TONES) {
                String chId = CH_SOCIAL_PREFIX + t;
                if (!chId.equals(activeCh)) {
                    try { nm.deleteNotificationChannel(chId); } catch (Throwable ignored) { }
                }
            }
            NotificationChannel ch = new NotificationChannel(
                    activeCh, "تشجيع وتنبيهات الأصدقاء", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("تشجيع الأصدقاء، تذكيرات القراءة، وترشيحات الكتب الفورية");
            Uri chimeUri = getToneUri(ctx, toneId);
            if (chimeUri != null) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build();
                ch.setSound(chimeUri, attrs);
            }
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        return activeCh;
    }

    public static boolean postSocialNotification(Context ctx, String notifIdKey, String title, String body,
                                                 String actionKind, String bookTitle) {
        if (ctx == null) return false;
        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            Uri chimeUri = getChimeUri(ctx);
            String activeCh = ensureSocialChannel(ctx, nm);

            Intent launch = new Intent(ctx, MainActivity.class);
            String cleanBook = bookTitle != null ? bookTitle.trim() : "";
            if (!cleanBook.isEmpty() && "book".equals(actionKind)) {
                launch.putExtra("openRecommendedBook", cleanBook);
            } else {
                launch.putExtra("openSocialClub", true);
            }
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            int seed = Math.abs((notifIdKey != null && !notifIdKey.isEmpty() ? notifIdKey : (title + body)).hashCode());
            int nid = 9200 + (seed % 500);
            PendingIntent pi = PendingIntent.getActivity(
                    ctx, nid, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            int statRes = ctx.getResources().getIdentifier("ic_stat_midad", "drawable", ctx.getPackageName());
            int launcherRes = ctx.getResources().getIdentifier("ic_launcher", "mipmap", ctx.getPackageName());
            int iconRes = statRes != 0 ? statRes : (launcherRes != 0 ? launcherRes : android.R.drawable.ic_menu_recent_history);
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(ctx, activeCh)
                    : new Notification.Builder(ctx);
            String safeTitle = (title != null && !title.trim().isEmpty()) ? title.trim() : "رسالة في نادي أصدقاء مداد";
            String safeBody = (body != null && !body.trim().isEmpty()) ? body.trim() : "لديك إشعار جديد من أصدقائك في القراءة.";
            String actionLabel = !cleanBook.isEmpty() ? "تصفّح الكتاب" : "افتح نادي الأصدقاء";

            nb.setSmallIcon(iconRes)
              .setColor(0xFF10B981)
              .setContentTitle(safeTitle)
              .setContentText(safeBody)
              .setSubText("نادي أصدقاء مداد")
              .setStyle(new Notification.BigTextStyle().bigText(safeBody))
              .setAutoCancel(true)
              .setContentIntent(pi);
            if (Build.VERSION.SDK_INT < 26) {
                nb.setPriority(Notification.PRIORITY_HIGH);
                if (chimeUri != null) nb.setSound(chimeUri);
            }
            if (launcherRes != 0) {
                try {
                    Bitmap largeBm = BitmapFactory.decodeResource(ctx.getResources(), launcherRes);
                    if (largeBm != null) nb.setLargeIcon(largeBm);
                } catch (Throwable ignored) { }
            }
            if (Build.VERSION.SDK_INT >= 20) {
                nb.addAction(new Notification.Action.Builder(iconRes, actionLabel, pi).build());
            } else {
                nb.addAction(iconRes, actionLabel, pi);
            }
            nm.notify(nid, nb.build());
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }

    public static void markCheerIdsSeen(Context ctx, List<String> ids, boolean markInitialized) {
        if (ctx == null) return;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_SOCIAL, Context.MODE_PRIVATE);
            JSONArray curArr;
            try {
                curArr = new JSONArray(sp.getString("seen_ids_json", "[]"));
            } catch (Throwable ignored) {
                curArr = new JSONArray();
            }
            List<String> merged = new ArrayList<>();
            Set<String> seen = new HashSet<>();
            if (ids != null) {
                for (String id : ids) {
                    if (id != null && !id.isEmpty() && seen.add(id)) merged.add(id);
                }
            }
            for (int i = 0; i < curArr.length() && merged.size() < 60; i++) {
                String id = curArr.optString(i, "");
                if (!id.isEmpty() && seen.add(id)) merged.add(id);
            }
            JSONArray out = new JSONArray();
            for (int i = 0; i < merged.size() && i < 60; i++) out.put(merged.get(i));
            SharedPreferences.Editor ed = sp.edit().putString("seen_ids_json", out.toString());
            if (markInitialized) ed.putBoolean("seen_ids_initialized", true);
            ed.apply();
        } catch (Throwable ignored) { }
    }

    private static String getInternalAlarmToken(Context ctx) {
        if (ctx == null) return "";
        try {
            SharedPreferences sp = ctx.getSharedPreferences("waraq_internal_sec", Context.MODE_PRIVATE);
            String tok = sp.getString("tok", "");
            if (tok != null && tok.length() >= 16) return tok;
            byte[] buf = new byte[16];
            new SecureRandom().nextBytes(buf);
            StringBuilder sb = new StringBuilder(32);
            for (byte b : buf) {
                sb.append(String.format(Locale.US, "%02x", b & 0xff));
            }
            tok = sb.toString();
            sp.edit().putString("tok", tok).commit();
            return tok;
        } catch (Throwable ignored) {
            return "";
        }
    }

    private static long computeAdaptiveSocialIntervalMs(SharedPreferences sp) {
        int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        if (hour >= 1 && hour <= 6) return 30L * 60L * 1000L;
        long lastActive = sp.getLong("last_active_at", 0L);
        long idleMs = lastActive > 0L ? Math.max(0L, System.currentTimeMillis() - lastActive) : (60L * 60L * 1000L);
        if (idleMs <= 30L * 60L * 1000L) return 150_000L;
        if (idleMs <= 3L * 60L * 60L * 1000L) return 10L * 60L * 1000L;
        return 20L * 60L * 1000L;
    }

    public static void scheduleSocialPoll(Context ctx) {
        if (ctx == null) return;
        try {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent cancelIntent = new Intent(ctx, ReadingReminderReceiver.class);
            cancelIntent.setPackage(ctx.getPackageName());
            cancelIntent.putExtra("socialPoll", true);
            PendingIntent cancelPi = PendingIntent.getBroadcast(
                    ctx, REQ_ALARM_SOCIAL, cancelIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            am.cancel(cancelPi);

            SharedPreferences sp = ctx.getSharedPreferences(PREFS_SOCIAL, Context.MODE_PRIVATE);
            String userId = sp.getString("user_id", "").trim();
            String sbUrl = sp.getString("sb_url", "").trim();
            String token = sp.getString("access_token", "").trim();
            int friendsCount = sp.getInt("friends_count", -1);
            if (userId.isEmpty() || sbUrl.isEmpty() || token.isEmpty() || friendsCount == 0) return;

            Intent pollIntent = new Intent(ctx, ReadingReminderReceiver.class);
            pollIntent.setPackage(ctx.getPackageName());
            pollIntent.putExtra("socialPoll", true);
            pollIntent.putExtra("_midad_tok", getInternalAlarmToken(ctx));
            PendingIntent pollPi = PendingIntent.getBroadcast(
                    ctx, REQ_ALARM_SOCIAL, pollIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            long triggerAt = System.currentTimeMillis() + computeAdaptiveSocialIntervalMs(sp);
            if (Build.VERSION.SDK_INT >= 23) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pollPi);
            } else {
                am.set(AlarmManager.RTC_WAKEUP, triggerAt, pollPi);
            }
        } catch (Throwable ignored) { }
    }

    private static String refreshSocialTokenIfNeeded(SharedPreferences sp, String sbUrl, String anonKey, boolean force) {
        String token = sp.getString("access_token", "").trim();
        String refresh = sp.getString("refresh_token", "").trim();
        long expiresAt = sp.getLong("expires_at", 0L);
        if (token.isEmpty()) return "";
        if (!force && expiresAt > 0L && System.currentTimeMillis() < expiresAt) return token;
        if (refresh.isEmpty()) return force ? "" : token;
        try {
            JSONObject hdr = new JSONObject();
            hdr.put("apikey", anonKey);
            hdr.put("Content-Type", "application/json");
            JSONObject body = new JSONObject();
            body.put("refresh_token", refresh);
            Http.Resp r = Http.request("POST", sbUrl + "/auth/v1/token?grant_type=refresh_token", body.toString(), hdr.toString());
            if (r != null && r.code >= 200 && r.code < 300 && r.body != null && !r.body.isEmpty()) {
                JSONObject jr = new JSONObject(r.body);
                String nextTok = jr.optString("access_token", "").trim();
                String nextRef = jr.optString("refresh_token", "").trim();
                long expIn = jr.optLong("expires_in", 3600L);
                if (!nextTok.isEmpty()) {
                    SharedPreferences.Editor ed = sp.edit();
                    ed.putString("access_token", nextTok);
                    if (!nextRef.isEmpty()) ed.putString("refresh_token", nextRef);
                    ed.putLong("expires_at", System.currentTimeMillis() + (expIn * 1000L) - 60000L);
                    ed.apply();
                    return nextTok;
                }
            }
        } catch (Throwable ignored) { }
        return force ? "" : token;
    }

    public static void pollIncomingCheersAsync(final Context ctx) {
        if (ctx == null) return;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_SOCIAL, Context.MODE_PRIVATE);
            String sbUrl = sp.getString("sb_url", "").trim().replaceAll("/+$", "");
            String anonKey = sp.getString("sb_anon_key", "").trim();
            String userId = sp.getString("user_id", "").trim();
            if (sbUrl.isEmpty() || anonKey.isEmpty() || userId.isEmpty()) return;

            String token = refreshSocialTokenIfNeeded(sp, sbUrl, anonKey, false);
            if (token.isEmpty()) return;

            JSONObject hdr = new JSONObject();
            hdr.put("apikey", anonKey);
            hdr.put("Authorization", "Bearer " + token);
            hdr.put("Content-Type", "application/json");

            String cheersUrl = sbUrl + "/rest/v1/midad_cheers?to_user_id=eq."
                    + Uri.encode(userId) + "&order=created_at.desc&limit=8";
            Http.Resp resp = Http.request("GET", cheersUrl, null, hdr.toString());
            if (resp != null && resp.code == 401) {
                String refreshed = refreshSocialTokenIfNeeded(sp, sbUrl, anonKey, true);
                if (!refreshed.isEmpty()) {
                    hdr.put("Authorization", "Bearer " + refreshed);
                    resp = Http.request("GET", cheersUrl, null, hdr.toString());
                }
            }
            if (resp == null || resp.code < 200 || resp.code >= 300 || resp.body == null || resp.body.trim().isEmpty()) {
                return;
            }
            JSONArray rows = new JSONArray(resp.body);
            if (rows.length() == 0) return;

            boolean initialized = sp.getBoolean("seen_ids_initialized", false);
            Set<String> seen = new HashSet<>();
            try {
                JSONArray seenArr = new JSONArray(sp.getString("seen_ids_json", "[]"));
                for (int i = 0; i < seenArr.length(); i++) {
                    String s = seenArr.optString(i, "");
                    if (!s.isEmpty()) seen.add(s);
                }
            } catch (Throwable ignored) { }

            List<JSONObject> fresh = new ArrayList<>();
            List<String> initialSkipIds = new ArrayList<>();
            long recentCutoff = System.currentTimeMillis() - (30L * 60L * 1000L);
            SimpleDateFormat isoFmt = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US);
            isoFmt.setTimeZone(TimeZone.getTimeZone("UTC"));

            for (int i = 0; i < rows.length(); i++) {
                JSONObject row = rows.optJSONObject(i);
                if (row == null) continue;
                String id = row.optString("id", "").trim();
                if (id.isEmpty()) continue;
                if (seen.contains(id)) continue;
                if (!initialized) {
                    long createdMs = 0L;
                    try {
                        String cAt = row.optString("created_at", "");
                        if (cAt.length() >= 19) {
                            Date parsed = isoFmt.parse(cAt.substring(0, 19));
                            if (parsed != null) createdMs = parsed.getTime();
                        }
                    } catch (Throwable ignored) { }
                    if (createdMs > 0L && createdMs >= recentCutoff) {
                        fresh.add(row);
                    } else {
                        initialSkipIds.add(id);
                    }
                } else {
                    fresh.add(row);
                }
            }

            if (fresh.isEmpty()) {
                markCheerIdsSeen(ctx, initialSkipIds, true);
                return;
            }

            Map<String, String> senderNames = new HashMap<>();
            try {
                Set<String> fromIds = new HashSet<>();
                for (JSONObject r : fresh) {
                    String fid = r.optString("from_user_id", "").trim();
                    if (!fid.isEmpty()) fromIds.add(fid);
                }
                if (!fromIds.isEmpty()) {
                    StringBuilder inSb = new StringBuilder();
                    for (String fid : fromIds) {
                        if (inSb.length() > 0) inSb.append(',');
                        inSb.append(Uri.encode(fid));
                    }
                    Http.Resp pResp = Http.request("GET",
                            sbUrl + "/rest/v1/midad_profiles?id=in.(" + inSb + ")&select=id,display_name",
                            null, hdr.toString());
                    if (pResp != null && pResp.code >= 200 && pResp.code < 300 && pResp.body != null) {
                        JSONArray profs = new JSONArray(pResp.body);
                        for (int i = 0; i < profs.length(); i++) {
                            JSONObject pr = profs.optJSONObject(i);
                            if (pr != null) {
                                String pid = pr.optString("id", "").trim();
                                String pnm = pr.optString("display_name", "").trim();
                                if (!pid.isEmpty() && !pnm.isEmpty()) senderNames.put(pid, pnm);
                            }
                        }
                    }
                }
            } catch (Throwable ignored) { }

            List<String> postedIds = new ArrayList<>();
            for (int i = fresh.size() - 1; i >= 0; i--) {
                JSONObject r = fresh.get(i);
                String rid = r.optString("id", "").trim();
                String fromId = r.optString("from_user_id", "");
                String kind = r.optString("kind", "cheer");
                String msg = r.optString("message", "").trim();
                String sender = senderNames.containsKey(fromId) ? senderNames.get(fromId) : "صديق في مداد";

                String bookTitle = "";
                String title;
                if (msg.startsWith("✉️")) {
                    title = "✉️ رسالة من " + sender;
                } else {
                    int openQ = msg.indexOf('«');
                    int closeQ = openQ >= 0 ? msg.indexOf('»', openQ + 1) : -1;
                    if (openQ >= 0 && closeQ > openQ + 1) {
                        bookTitle = msg.substring(openQ + 1, closeQ).trim();
                    }
                    if (!bookTitle.isEmpty()) {
                        title = (msg.contains("يذكّرك") || msg.contains("يفكّرك"))
                                ? ("📖 تذكير بكتاب في مكتبتك من " + sender)
                                : ("🎁 ترشيح قراءة من " + sender);
                    } else if ("nudge".equals(kind) || msg.contains("تذكير")) {
                        title = "⏰ تذكير قراءة من " + sender;
                    } else if (msg.contains("مشترك") || msg.contains("معاً") || msg.contains("استريك") || msg.contains("أنجزنا")) {
                        title = "🎉 إنجاز مشترك مع " + sender;
                    } else {
                        title = "👏 تشجيع من " + sender + " في مداد";
                    }
                }
                boolean posted = postSocialNotification(ctx, rid, title, msg, bookTitle.isEmpty() ? "club" : "book", bookTitle);
                if (posted && !rid.isEmpty()) {
                    postedIds.add(rid);
                }
            }
            List<String> toMark = new ArrayList<>(initialSkipIds);
            toMark.addAll(postedIds);
            markCheerIdsSeen(ctx, toMark, true);
        } catch (Throwable ignored) { }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        String action = intent != null ? intent.getAction() : null;
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
            scheduleDaily(context);
            return;
        }
        String expectedTok = getInternalAlarmToken(context);
        String gotTok = intent != null ? intent.getStringExtra("_midad_tok") : null;
        if (gotTok == null || expectedTok.isEmpty() || !AppGuard.constantTimeEquals(
                gotTok.getBytes(StandardCharsets.UTF_8),
                expectedTok.getBytes(StandardCharsets.UTF_8))) {
            return;
        }
        if (intent != null && intent.getBooleanExtra("socialPoll", false)) {
            scheduleSocialPoll(context);
            final PendingResult pr = goAsync();
            final Context appCtx = context.getApplicationContext();
            new Thread(() -> {
                try {
                    pollIncomingCheersAsync(appCtx);
                } finally {
                    if (pr != null) try { pr.finish(); } catch (Throwable ignored) { }
                }
            }, "MidadSocialPoll").start();
            return;
        }
        boolean forceTest = intent != null && intent.getBooleanExtra("forceTest", false);
        String slot = intent != null ? intent.getStringExtra("slot") : null;
        sendNotificationNow(context, forceTest, slot);
        scheduleDaily(context);
    }

    public static String todayDateKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    private static void cancelSlot(Context ctx, AlarmManager am, int reqCode, String slotName) {
        Intent i = new Intent(ctx, ReadingReminderReceiver.class);
        i.setPackage(ctx.getPackageName());
        if (slotName != null) i.putExtra("slot", slotName);
        PendingIntent pi = PendingIntent.getBroadcast(
                ctx, reqCode, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        am.cancel(pi);
    }

    private static void scheduleSlot(Context ctx, AlarmManager am, int reqCode, String slotName, int hour, int min) {
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, Math.max(0, Math.min(23, hour)));
        cal.set(Calendar.MINUTE, Math.max(0, Math.min(59, min)));
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 5000L) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        Intent i = new Intent(ctx, ReadingReminderReceiver.class);
        i.setPackage(ctx.getPackageName());
        i.putExtra("slot", slotName);
        i.putExtra("_midad_tok", getInternalAlarmToken(ctx));
        PendingIntent pi = PendingIntent.getBroadcast(
                ctx, reqCode, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        if (Build.VERSION.SDK_INT >= 23) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
        } else {
            am.set(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
        }
    }

    public static void scheduleDaily(Context ctx) {
        if (ctx == null) return;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_HABIT, Context.MODE_PRIVATE);
            boolean enabled = sp.getBoolean("notifications_enabled", true);
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;

            cancelSlot(ctx, am, REQ_ALARM_MORNING, "morning");
            cancelSlot(ctx, am, REQ_ALARM_AFTERNOON, "afternoon");
            cancelSlot(ctx, am, REQ_ALARM_EVENING, "evening");
            if (!enabled) return;

            int freq = Math.max(1, Math.min(3, sp.getInt("notif_frequency", 3)));
            int mHour = sp.getInt("morning_hour", 9);
            int mMin = sp.getInt("morning_min", 30);
            int aHour = sp.getInt("afternoon_hour", 15);
            int aMin = sp.getInt("afternoon_min", 30);
            int eHour = sp.getInt("reminder_hour", 21);
            int eMin = sp.getInt("reminder_min", 0);

            if (freq >= 2) {
                scheduleSlot(ctx, am, REQ_ALARM_MORNING, "morning", mHour, mMin);
            }
            if (freq >= 3) {
                scheduleSlot(ctx, am, REQ_ALARM_AFTERNOON, "afternoon", aHour, aMin);
            }
            scheduleSlot(ctx, am, REQ_ALARM_EVENING, "evening", eHour, eMin);
            scheduleSocialPoll(ctx);
        } catch (Throwable ignored) { }
    }

    // ---- Contextual, Non-Cliche Message Templates (Title + Body pairs) ----

    private static final String[][] NEAR_FINISH_PAIRS = new String[][]{
            {"على أعتاب ختام {book}", "وصلت إلى {pct}% في {book} ولم يبقَ سوى {bookRem} صفحة على نهايته — أكمل الجزء الأخير الآن قبل انشغال يومك."},
            {"الفصل الأخير من {book}", "توقفت عند صفحة {page} من {total}. {bookRem} صفحة فقط وتطوي {book} كاملاً بإنجاز حقيقي."},
            {"{bookRem} صفحة تفصلك عن إنهاء {book}", "قطعت {pct}% بالفعل! جلسة قصيرة الآن تنهي جزءاً كبيراً مما تبقى وتغلق الورد اليومي ({rem} ص)."},
            {"أوشكت على إتمام {book}", "لا تتوقف عند الثلث الأخير من {book}{pageClause} — القليل فقط ويكتمل الكتاب في سجلّك."}
    };

    private static final String[][] NO_BOOK_MORNING = new String[][]{
            {"صباح هادئ لاختيار كتابك التالي", "ابدأ صباحك باختيار كتاب قصير أو مواصلة كتاب من مكتبتك — هدفك اليومي {goal} صفحة فقط."},
            {"عشر دقائق صباحية قبل الزحام", "لا يوجد كتاب مفتوح حالياً في مداد. اختر عنواناً من رفك واقرأ أول {rem} صفحة اليوم."},
            {"بداية يوم بعقل حاضر", "افتح مكتبتك في مداد وحدّد كتاباً تبدأ به هذا الصباح؛ {goal} صفحة تصنع فارقاً هادئاً."}
    };

    private static final String[][] NO_BOOK_AFTERNOON = new String[][]{
            {"استراحة منتصف اليوم في مداد", "بدل التصفح السريع دون طائل، افتح كتاباً من مكتبتك الآن وأنجز {rem} صفحة هادئة."},
            {"وقت مناسب لبدء كتاب جديد", "منتصف النهار يمر سريعاً — اختر كتاباً يثير فضولك وابدأ بأول فصل اليوم ({goal} ص)."}
    };

    private static final String[][] NO_BOOK_EVENING = new String[][]{
            {"اختم يومك بكتاب قبل النوم", "دقائق هادئة قبل النوم مع كتاب جديد أهدأ لذهنك من الشاشات — افتح مداد واختر ما يناسبك."},
            {"لم تفتح كتاباً بعد اليوم", "تبقّت مساحة هادئة قبل نهاية اليوم: اختر كتاباً من مكتبتك وابدأ بورد {goal} صفحة الليلة."}
    };

    private static final String[][] FROZEN_PAIRS = new String[][]{
            {"عُد إلى {book} وأعد تشغيل السلسلة", "يوم فائت لا يلغي ما بنيته؛ 5 صفحات سريعة من {book}{pageClause} كافية لكسر التجمّد واستعادة الإيقاع."},
            {"{book} بانتظارك لاستعادة الزخم", "تجمّدت سلسلتك مؤقتاً بالأمس — افتح {book} عند نقطة توقفك وابدأ جلسة قصيرة الآن."},
            {"إعادة إحياء العادة مع {book}", "خمس دقائق مع {book}{bookRemClause} تعيد الدفء لجدول قراءتك دون ضغط."}
    };

    private static final String[][] COMPLETED_PAIRS = new String[][]{
            {"أنجزت ورد اليوم ({done}/{goal} صفحة) 🔥", "أتممت هدفك اليومي في {book}{pageClause} بسلسلة {streak} يوم. هل تشجّع أصدقاءك أو تبدأ صفحات إضافية؟"},
            {"يوم مكتمل بنجاح في {book} ✨", "رصيدك اليوم {done} من {goal} صفحة وسلسلتك عند {streak} يوم — إنجاز رائع يدفع ناديك للأمام."}
    };

    private static final String[][] HALFWAY_PAIRS = new String[][]{
            {"قطعت شوطاً ممتازاً اليوم ({done}/{goal} ص) 👏", "أنجزت معظم وردك في {book}{pageClause} — بقي {rem} صفحة فقط لتغلق يومك بنجاح!"},
            {"خطوة قصيرة وتكمل هدفك اليوم", "رصيدك الآن {done} من {goal} ص في {book}. {rem} صفحة فقط تفصلك عن الحفاظ على سلسلة {streak} يوم."}
    };

    private static final String[][] LIBRARY_REMIND_PAIRS = new String[][]{
            {"كتاب في مكتبتك بانتظارك: {libBook}", "محفوظ وجاهز على جهازك — افتحه الآن وابدأ أول {rem} صفحة من وردك اليومي ({goal} ص)."},
            {"وقفة مع مكتبتك: {libBook}", "لا تدع الكتب المحفوظة تنتظر طويلاً؛ {libBook} جاهز لتكمل فيه رحلة اليوم."}
    };

    private static final String[][] POST_FINISH_SIMILAR_PAIRS = new String[][]{
            {"مستعد لكتابك التالي بعد {book}؟", "نقترح لك الآن {simBook} لتواصل زخمك وسلسلة الـ {streak} يوم بدون توقف."},
            {"ترشيح قريب لذوقك: {simBook}", "بعد ما قطعت شوطاً رائعاً في {book}، جرب بدء {simBook} اليوم بورد {goal} صفحة."}
    };

    private static final String[][] LITERARY_MORNING = new String[][]{
            {"صباح هادئ مع {book}", "قبل ضجيج الرسائل والمهام، خذ 10 دقائق مع {book}{pageClause}؛ ما يُقرأ صباحاً يثبت في الذاكرة أطول."},
            {"فنجانك بين سطور {book}", "في صفاء الصباح يسهل التعمق أكثر. خصّص دقائق قليلة لـ {book}{bookRemClause}."},
            {"بداية يوم مختلفة داخل {book}", "فكرة واحدة من كتاب حقيقي تغيّر مزاج الصباح بأكمله — افتح {book}{pageClause}."},
            {"سطور الصباح من {book}", "بقي لهدف اليوم {rem} صفحة فقط. خُذ أول نصيب منها الآن في هدوء الصباح."}
    };

    private static final String[][] LITERARY_AFTERNOON = new String[][]{
            {"استراحة ذهن مع {book}", "منتصف اليوم وقت مناسب لتبديل إرهاق الشاشات بصفحات هادئة من {book}{pageClause}."},
            {"عُد إلى أجواء {book}", "بين مهام الظهيرة، عشر دقائق هادئة داخل {book}{bookRemClause} تعيد للذهن صفاءه."},
            {"فصل قصير في هدنة العصر", "ما زال في يومك متسع لقراءة هادئة: واصل {book}{pageClause} وأنجز جزءاً من الـ {rem} ص المتبقية."},
            {"وقفة قراءة قبل الغروب", "أين توقفت في {book}؟ عُد إلى السطور لدقائق واستثمر هدوء العصر."}
    };

    private static final String[][] LITERARY_EVENING = new String[][]{
            {"ختام اليوم بين سطور {book}", "هدأ إيقاع اليوم — بضع صفحات من {book}{pageClause} تغلق يومك بإنجاز حقيقي بعيداً عن الضجيج."},
            {"استكمل {book} قبل النوم", "النوم بعد القراءة أهدأ للعقل من التصفح العشوائي؛ بقي لك {rem} صفحة لإتمام ورد اليوم."},
            {"سكون الليل مع {book}", "لا تترك {book} ينتظر ليوم آخر{bookRemClause} — جلسة مسائية قصيرة تُتم بها هدف الـ {goal} صفحة."},
            {"صفحات المساء في {book}", "أكمل من حيث توقفت في {book}{pageClause} وأغلق هدف اليوم بهدوء."}
    };

    private static final String[][] FRIENDLY_MORNING = new String[][]{
            {"صباح الخير — نكمل {book}؟", "إذا كان لديك 10 دقائق مع قهوة الصباح أو في الطريق، اقرأ قدراً من {book}{pageClause} لتنجز هدف اليوم مبكراً."},
            {"بداية خفيفة في {book}", "ابدأ بـ 4 أو 5 صفحات فقط من {book}، وستجد نفسك تواصل القراءة بسهولة ومتعة."},
            {"تذكير صباحي بسيط", "يومك لا يزال في أوله! {rem} صفحة في {book}{bookRemClause} قبل الظهر أيسر كثيراً من السهر ليلاً."},
            {"صباحك مع {book}", "نقطة توقفك في {book}{pageClause} بانتظارك — ابدأ بإنجاز مبكر اليوم."}
    };

    private static final String[][] FRIENDLY_AFTERNOON = new String[][]{
            {"وقفة سريعة مع {book}", "انتصف اليوم وتبقّى لك {rem} صفحة على هدفك. افتح {book}{pageClause} في استراحة العصر وخفّف عبء المساء."},
            {"فاصل لطيف عن العمل والزحام", "خمس دقائق مع {book}{bookRemClause} أفضل بكثير من التصفح السريع الذي يشتّت التركيز."},
            {"نكمل {book} من حيث توقفت؟", "أنجزت حتى الآن {done}/{goal} ص. جلسة قصيرة الآن تجعلك تنهي اليوم بارتياح."},
            {"دفعة العصر في {book}", "كتابك {book}{pageClause} جاهز — أنجز {rem} صفحة أو نصفها الآن بسلاسة."}
    };

    private static final String[][] FRIENDLY_EVENING = new String[][]{
            {"قبل أن ينقضي اليوم — {book}", "تبقّت {rem} صفحة فقط على هدف اليوم في {book}{pageClause}. دقائق سريعة وتختم يومك بإنجاز."},
            {"أمسية هادئة مع {book}", "حتى لو كان يومك مزدحماً، 7 دقائق مع {book}{bookRemClause} تكفي لحماية سلسلة الـ {streak} يوم."},
            {"وقت جلستك المسائية المعتادة", "ما زال {book}{pageClause} مفتوحاً عند آخر صفحة — هيّئ مشروباً دافئاً وأكمل الـ {rem} ص المتبقية."},
            {"الخطوة الأخيرة ليومك القرائي", "أكمل {rem} صفحة من {book} قبل النوم وأضف يوماً مضيئاً جديداً إلى سجلّك."}
    };

    private static final String[][] FIRM_MORNING = new String[][]{
            {"ابدأ مبكراً: {book} بانتظارك", "تأجيل القراءة للمساء هو السبب الأول لتفويت الأيام. افتح {book}{pageClause} الآن وأنجز أول دفعة."},
            {"لا تؤجل ورد الـ {goal} صفحة", "الالتزام يبدأ قبل انشغال النهار — خذ الآن بضع دقائق مع {book}{bookRemClause}."},
            {"قرار الصباح: افتح {book}", "رصيدك اليوم {done}/{goal} صفحة. استقطع 10 دقائق الآن وأنجز جزءاً جاداً من {book}."},
            {"احسم مبكراً ولا تنتظر الليل", "{rem} صفحة فقط تفصلك عن إغلاق مهمتك؛ ابدأ بـ {book} الآن."}
    };

    private static final String[][] FIRM_AFTERNOON = new String[][]{
            {"مرّ نصف اليوم دون إتمام {book}", "وصلنا للعصر ورصيدك {done}/{goal} صفحة. لا تدع المهام تسرق يومك وتجبرك على ترك {book} لآخر الليل."},
            {"تنبيه التزام: بقي {rem} صفحة", "إنهاء {book}{bookRemClause} لا يتحقق بالنية بل بعشر دقائق فعلية الآن."},
            {"أين ورد اليوم في {book}؟", "سلسلتك ({streak} يوم) لن تستمر وحدها — افتح {book}{pageClause} وسجّل تقدماً الآن."},
            {"أعطِ {book} حقّه الآن", "عشر دقائق تبتعد فيها عن الإشعارات كافية لإنجاز معظم الـ {rem} صفحة المتبقية."}
    };

    private static final String[][] FIRM_EVENING = new String[][]{
            {"الوقت ينفد! أكمل {book} الآن", "اقترب نهاية اليوم وما زال متبقياً {rem} صفحة ({done}/{goal}). افتح {book}{pageClause} قبل فوات الأوان!"},
            {"حماية سلسلتك: {streak} يوم", "أضعت الصباح والعصر؛ لا تُضِع الليلة أيضاً وتترك {book}. أنهِ المتبقي الآن قبل النوم!"},
            {"لا تنم قبل إغلاق ورد {book}", "بقي {rem} صفحة فقط{bookRemClause} — دقائق معدودة تفصل بين استمرار السلسلة وكسرها."},
            {"حساب نهاية اليوم: {done}/{goal}", "هدفك اليومي متاح بضغطة واحدة على {book}{pageClause}. أكمل المتبقي الآن بلا أعذار."}
    };

    private static final String[][] METRICS_MORNING = new String[][]{
            {"خطة الصباح • {book}", "موقفك الحالي{pageStat} — هدف اليوم {goal} ص (متبقي {rem} ص) • السلسلة: {streak} يوم."},
            {"مؤشر القراءة الصباحي: {done}/{goal} ص", "ابدأ مبكراً في {book}{bookRemClause}؛ إنجاز {rem} ص اليوم يرفع استمراريتك إلى يوم إضافي."},
            {"تذكير التقدم • {book}", "متبقي لهدف اليوم: {rem} صفحة{pageClause}. دقائق الصباح تختصر نصف المهمة."}
    };

    private static final String[][] METRICS_AFTERNOON = new String[][]{
            {"تقرير منتصف اليوم • {done}/{goal} ص", "تقدّمك في {book}{pageStat} — يتبقّى {rem} ص لإكمال ورد اليوم."},
            {"رقم الظهيرة: بقي {rem} صفحة", "مواصلة {book}{bookRemClause} لمدة 8 دقائق الآن تكمل هدف اليوم ({goal} ص)."},
            {"توازن اليوم • سلسلة {streak} يوم", "أنجزت {done} من {goal} صفحة. جلسة عصر في {book}{pageClause} تقرّبك من 100%."}
    };

    private static final String[][] METRICS_EVENING = new String[][]{
            {"ملخص المساء • بقي {rem} ص", "أنت عند{pageStatOrBook} — أتمّ الـ {rem} صفحة المتبقية في {book} لحفظ سلسلة {streak} يوم."},
            {"آخر محطة اليوم: {done}/{goal} ص", "تبقّى في الورد اليومي {rem} صفحة، وفي {book}{bookRemClauseOrGoal}."},
            {"مؤشر الإنجاز الليلي • {book}", "{rem} صفحة فقط تفصلك عن 100% من هدف اليوم ({goal} ص) — افتح {book} الآن."}
    };

    private static String normalizeSlot(String rawSlot) {
        if ("morning".equals(rawSlot) || "afternoon".equals(rawSlot) || "evening".equals(rawSlot)) {
            return rawSlot;
        }
        int hr = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        if (hr >= 5 && hr < 12) return "morning";
        if (hr >= 12 && hr < 18) return "afternoon";
        return "evening";
    }

    private static String resolveEffectiveStyle(String chosenStyle, String slot, int rem, int todayPages) {
        if ("friendly".equals(chosenStyle) || "literary".equals(chosenStyle)
                || "firm".equals(chosenStyle) || "metrics".equals(chosenStyle)) {
            return chosenStyle;
        }
        if ("morning".equals(slot)) return "literary";
        if ("afternoon".equals(slot)) return todayPages > 0 ? "metrics" : "friendly";
        return (rem > 0 && todayPages == 0) ? "firm" : "friendly";
    }

    private static String[][] selectTemplatePool(String slot, String style, String mood,
                                                 int rem, boolean hasBook, boolean nearFinish) {
        if (rem == 0) return COMPLETED_PAIRS;
        if (!hasBook) {
            if ("morning".equals(slot)) return NO_BOOK_MORNING;
            if ("afternoon".equals(slot)) return NO_BOOK_AFTERNOON;
            return NO_BOOK_EVENING;
        }
        if ("frozen".equals(mood)) return FROZEN_PAIRS;
        if (nearFinish) return NEAR_FINISH_PAIRS;
        if ("literary".equals(style)) {
            if ("morning".equals(slot)) return LITERARY_MORNING;
            if ("afternoon".equals(slot)) return LITERARY_AFTERNOON;
            return LITERARY_EVENING;
        }
        if ("firm".equals(style)) {
            if ("morning".equals(slot)) return FIRM_MORNING;
            if ("afternoon".equals(slot)) return FIRM_AFTERNOON;
            return FIRM_EVENING;
        }
        if ("metrics".equals(style)) {
            if ("morning".equals(slot)) return METRICS_MORNING;
            if ("afternoon".equals(slot)) return METRICS_AFTERNOON;
            return METRICS_EVENING;
        }
        if ("morning".equals(slot)) return FRIENDLY_MORNING;
        if ("afternoon".equals(slot)) return FRIENDLY_AFTERNOON;
        return FRIENDLY_EVENING;
    }

    private static String formatTokens(String tpl, String bookLabel, int bookPage, int bookTotal,
                                       int bookPct, int bookRem, int rem, int goal, int done, int streak) {
        String pageClause = (bookPage > 0 && bookTotal > 1)
                ? (" (ص " + bookPage + "/" + bookTotal + " • " + bookPct + "%)")
                : "";
        String bookRemClause = bookRem > 0 ? (" — بقي على ختمه " + bookRem + " ص") : "";
        String pageStat = (bookPage > 0 && bookTotal > 1)
                ? (" — ص " + bookPage + " من " + bookTotal + " (" + bookPct + "%)")
                : "";
        String pageStatOrBook = (bookPage > 0 && bookTotal > 1)
                ? (" ص " + bookPage + "/" + bookTotal + " (" + bookPct + "%)")
                : (" " + bookLabel);
        String bookRemClauseOrGoal = bookRem > 0
                ? ("يتبقّى على نهايته " + bookRem + " ص")
                : ("الهدف اليومي " + goal + " ص");
        return tpl
                .replace("{book}", bookLabel)
                .replace("{page}", String.valueOf(Math.max(1, bookPage)))
                .replace("{total}", String.valueOf(Math.max(1, bookTotal)))
                .replace("{pct}", String.valueOf(bookPct))
                .replace("{bookRem}", String.valueOf(Math.max(1, bookRem)))
                .replace("{pageClause}", pageClause)
                .replace("{bookRemClause}", bookRemClause)
                .replace("{pageStat}", pageStat)
                .replace("{pageStatOrBook}", pageStatOrBook)
                .replace("{bookRemClauseOrGoal}", bookRemClauseOrGoal)
                .replace("{rem}", String.valueOf(Math.max(1, rem)))
                .replace("{goal}", String.valueOf(Math.max(1, goal)))
                .replace("{done}", String.valueOf(Math.max(0, done)))
                .replace("{streak}", String.valueOf(Math.max(0, streak)));
    }

    public static boolean sendNotificationNow(Context ctx, boolean forceTest) {
        return sendNotificationNow(ctx, forceTest, null);
    }

    public static boolean sendNotificationNow(Context ctx, boolean forceTest, String slotOverride) {
        if (ctx == null) return false;
        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_HABIT, Context.MODE_PRIVATE);
            if (!forceTest && !sp.getBoolean("notifications_enabled", true)) {
                return false;
            }
            if (!forceTest) {
                long lastSent = sp.getLong("last_notif_sent_ms", 0L);
                if (lastSent > 0L && (System.currentTimeMillis() - lastSent) < MIN_AUTO_GAP_MS) {
                    return false;
                }
            }

            String today = todayDateKey();
            int goal = Math.max(1, sp.getInt("daily_goal", 15));
            int todayPages = today.equals(sp.getString("today_date", "")) ? Math.max(0, sp.getInt("today_pages", 0)) : 0;
            int streak = Math.max(0, sp.getInt("streak", 0));
            String mood = sp.getString("mood", "eager");
            String chosenStyle = sp.getString("notif_style", "smart");
            String bookTitle = sp.getString("last_book_title", "").trim();
            String libReminderBook = sp.getString("lib_reminder_book", "").trim();
            String similarNextBook = sp.getString("similar_next_book", "").trim();
            int bookTotal = Math.max(1, sp.getInt("last_book_total", 1));
            int bookPage = Math.max(0, Math.min(bookTotal, sp.getInt("last_book_page", 0)));
            int rem = Math.max(0, goal - todayPages);

            if (!forceTest && rem == 0) {
                ReadingStreakWidgetProvider.updateAllWidgets(ctx);
                return false;
            }

            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            Uri chimeUri = getChimeUri(ctx);
            String activeCh = ensureDailyChannel(ctx, nm);

            boolean hasBook = !bookTitle.isEmpty();
            int bookPct = (bookPage > 0 && bookTotal > 1) ? Math.min(100, Math.round((bookPage * 100f) / bookTotal)) : 0;
            int bookRem = (bookPage > 0 && bookTotal > bookPage) ? (bookTotal - bookPage) : 0;
            boolean finishedCur = hasBook && bookTotal >= 20 && bookPage > 0 && bookPct >= 96;
            boolean nearFinish = hasBook && !finishedCur && bookTotal >= 20 && bookPage > 0 && (bookPct >= 78 || (bookRem > 0 && bookRem <= 35));

            String slot = normalizeSlot(slotOverride);
            String effStyle = resolveEffectiveStyle(chosenStyle, slot, rem, todayPages);
            String[][] pool;
            if (rem == 0) {
                pool = COMPLETED_PAIRS;
            } else if (finishedCur && !similarNextBook.isEmpty()) {
                pool = POST_FINISH_SIMILAR_PAIRS;
            } else if ((!hasBook || finishedCur) && !libReminderBook.isEmpty()) {
                pool = LIBRARY_REMIND_PAIRS;
            } else if (hasBook && todayPages > 0 && todayPages * 2 >= goal && !nearFinish) {
                pool = HALFWAY_PAIRS;
            } else {
                pool = selectTemplatePool(slot, effStyle, mood, rem, hasBook, nearFinish);
            }

            int idx = Math.max(0, sp.getInt("notif_rot_idx", 0));
            String[] pair = pool[idx % pool.length];
            SharedPreferences.Editor ed = sp.edit().putInt("notif_rot_idx", (idx + 1) % 10000);
            if (!forceTest) ed.putLong("last_notif_sent_ms", System.currentTimeMillis());
            ed.apply();

            String bookLabel = hasBook ? ("«" + bookTitle + "»") : "كتابك الحالي";
            String libBookLabel = !libReminderBook.isEmpty() ? ("«" + libReminderBook + "»") : bookLabel;
            String simBookLabel = !similarNextBook.isEmpty() ? ("«" + similarNextBook + "»") : bookLabel;
            String title = formatTokens(pair[0], bookLabel, bookPage, bookTotal, bookPct, bookRem, rem, goal, todayPages, streak)
                    .replace("{libBook}", libBookLabel).replace("{simBook}", simBookLabel);
            String body = formatTokens(pair[1], bookLabel, bookPage, bookTotal, bookPct, bookRem, rem, goal, todayPages, streak)
                    .replace("{libBook}", libBookLabel).replace("{simBook}", simBookLabel);

            Intent launch = new Intent(ctx, MainActivity.class);
            launch.putExtra("openContinue", true);
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pi = PendingIntent.getActivity(
                    ctx, 9103, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            Intent clubLaunch = new Intent(ctx, MainActivity.class);
            clubLaunch.putExtra("openSocialClub", true);
            clubLaunch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent clubPi = PendingIntent.getActivity(
                    ctx, 9109, clubLaunch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            int statRes = ctx.getResources().getIdentifier("ic_stat_midad", "drawable", ctx.getPackageName());
            int launcherRes = ctx.getResources().getIdentifier("ic_launcher", "mipmap", ctx.getPackageName());
            int iconRes = statRes != 0 ? statRes : (launcherRes != 0 ? launcherRes : android.R.drawable.ic_menu_recent_history);
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(ctx, activeCh)
                    : new Notification.Builder(ctx);
            String actionLabel = hasBook ? "أكمل القراءة الآن" : "اختر كتاباً الآن";
            nb.setSmallIcon(iconRes)
              .setColor(0xFF14B8A6)
              .setContentTitle(title)
              .setContentText(body)
              .setSubText("ورد اليوم: " + todayPages + "/" + goal + " ص • سلسلة " + streak + " يوم")
              .setStyle(new Notification.BigTextStyle().bigText(body))
              .setAutoCancel(true)
              .setContentIntent(pi);
            if (Build.VERSION.SDK_INT < 26 && chimeUri != null) {
                nb.setSound(chimeUri);
            }
            if (launcherRes != 0) {
                try {
                    Bitmap largeBm = BitmapFactory.decodeResource(ctx.getResources(), launcherRes);
                    if (largeBm != null) nb.setLargeIcon(largeBm);
                } catch (Throwable ignored) { }
            }
            if (Build.VERSION.SDK_INT >= 20) {
                nb.addAction(new Notification.Action.Builder(iconRes, actionLabel, pi).build());
                nb.addAction(new Notification.Action.Builder(iconRes, "نادي الأصدقاء", clubPi).build());
            } else {
                nb.addAction(iconRes, actionLabel, pi);
                nb.addAction(iconRes, "نادي الأصدقاء", clubPi);
            }

            nm.notify(NID_DAILY, nb.build());
            ReadingStreakWidgetProvider.updateAllWidgets(ctx);
            return true;
        } catch (Throwable t) {
            return false;
        }
    }
}
