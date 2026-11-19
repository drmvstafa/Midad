package com.kotob.pro;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONObject;

/**
 * Compact 4x1 OLED-Black Home-Screen Audiobook Player Widget for Midad.
 * Matches a clean minimal pill layout (Prev | Play/Pause | Book Title + Chapter/Author | Next)
 * with dynamic per-book light accent colors over a black background.
 */
public class AudiobookWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_WIDGET_TOGGLE = "com.kotob.pro.AUDIO_WIDGET_TOGGLE";
    public static final String ACTION_WIDGET_PREV = "com.kotob.pro.AUDIO_WIDGET_PREV";
    public static final String ACTION_WIDGET_NEXT = "com.kotob.pro.AUDIO_WIDGET_NEXT";
    public static final String ACTION_WIDGET_REW = "com.kotob.pro.AUDIO_WIDGET_REW";
    public static final String ACTION_WIDGET_FWD = "com.kotob.pro.AUDIO_WIDGET_FWD";

    // High-contrast vibrant light accent palette designed to pop on #060608 OLED black
    private static final int[] BOOK_ACCENT_PALETTE = new int[] {
        0xFFFF6B6B, // Vibrant Coral Red
        0xFF34D399, // Crisp Mint Emerald
        0xFF38BDF8, // Electric Sky Cyan
        0xFFFBBF24, // Warm Golden Amber
        0xFFC084FC, // Luminous Soft Violet
        0xFFFB7185, // Rose Crimson Light
        0xFFFB923C, // Vivid Tangerine Peach
        0xFF2DD4BF, // Bright Aqua Teal
        0xFFA78BFA, // Periwinkle Glow
        0xFFA3E635, // Fresh Lime Glow
    };

    private static int pickAccentForBook(String bookId, String title) {
        String key = ((bookId != null && !bookId.trim().isEmpty()) ? bookId.trim() : "") + "|" + (title != null ? title.trim() : "");
        if ("|".equals(key)) return 0xFF34D399;
        int h = key.hashCode() & 0x7FFFFFFF;
        return BOOK_ACCENT_PALETTE[h % BOOK_ACCENT_PALETTE.length];
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (context == null || intent == null) return;
        String act = intent.getAction();
        if (ACTION_WIDGET_TOGGLE.equals(act)) {
            AudioPlaybackService.dispatchAction(context, AudioPlaybackService.ACTION_TOGGLE);
        } else if (ACTION_WIDGET_PREV.equals(act)) {
            AudioPlaybackService.dispatchAction(context, AudioPlaybackService.ACTION_PREV);
        } else if (ACTION_WIDGET_NEXT.equals(act)) {
            AudioPlaybackService.dispatchAction(context, AudioPlaybackService.ACTION_NEXT);
        } else if (ACTION_WIDGET_REW.equals(act)) {
            AudioPlaybackService.dispatchDelta(context, -15000);
        } else if (ACTION_WIDGET_FWD.equals(act)) {
            AudioPlaybackService.dispatchDelta(context, 30000);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateAllWidgets(context, appWidgetManager, appWidgetIds);
    }

    public static void updateAllWidgets(Context ctx) {
        if (ctx == null) return;
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, AudiobookWidgetProvider.class));
            if (ids != null && ids.length > 0) {
                updateAllWidgets(ctx, mgr, ids);
            }
        } catch (Throwable ignored) { }
    }

    private static PendingIntent broadcastPi(Context ctx, String action, int reqCode) {
        Intent i = new Intent(ctx, AudiobookWidgetProvider.class).setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(ctx, reqCode, i, flags);
    }

    private static void updateAllWidgets(Context ctx, AppWidgetManager mgr, int[] ids) {
        String raw = AudioPlaybackService.getSavedStateJson(ctx);
        String bookId = "";
        String title = "";
        String author = "";
        String chapterTitle = "";
        boolean isPlaying = false;
        boolean isPreparing = false;
        boolean isOffline = false;
        try {
            JSONObject st = new JSONObject(raw);
            bookId = st.optString("bookId", "");
            title = st.optString("title", "");
            author = st.optString("author", "");
            chapterTitle = st.optString("chapterTitle", "");
            isPlaying = st.optBoolean("isPlaying", false);
            isPreparing = st.optBoolean("isPreparing", false);
            isOffline = st.optBoolean("isOffline", false);
        } catch (Throwable ignored) { }

        String pkg = ctx.getPackageName();
        android.content.res.Resources res = ctx.getResources();
        int layoutId = res.getIdentifier("widget_audiobook", "layout", pkg);
        if (layoutId == 0) return;

        int idRoot = res.getIdentifier("widget_audio_root", "id", pkg);
        int idTitle = res.getIdentifier("widget_audio_title", "id", pkg);
        int idSub = res.getIdentifier("widget_audio_sub", "id", pkg);
        int idPrevBtn = res.getIdentifier("widget_audio_prev_btn", "id", pkg);
        int idPlayIcon = res.getIdentifier("widget_audio_play_ic", "id", pkg);
        int idNextBtn = res.getIdentifier("widget_audio_next_btn", "id", pkg);

        int playDrw = res.getIdentifier(isPlaying ? "widget_ic_pause" : "widget_ic_play", "drawable", pkg);

        boolean hasBook = !title.trim().isEmpty();
        String displayTitle = hasBook ? title.trim() : "اختر كتاباً مسموعاً";
        String subCandidate = !chapterTitle.trim().isEmpty() && !chapterTitle.trim().equals(title.trim())
                ? chapterTitle.trim()
                : (!author.trim().isEmpty() ? author.trim() : (isOffline ? "استماع بدون إنترنت" : "مداد مسموع"));
        String displaySub = hasBook
                ? (isPreparing ? "جاري التحضير..." : subCandidate)
                : "مداد — استماع أونلاين أو أوفلاين";

        int accent = pickAccentForBook(bookId, hasBook ? title : "midad_default");
        int subAccent = (accent & 0x00FFFFFF) | 0xB8000000;

        Intent openApp = new Intent(ctx, MainActivity.class);
        openApp.putExtra("tab", "audiobooks");
        openApp.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int pFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent openPi = PendingIntent.getActivity(ctx, 8500, openApp, pFlags);

        for (int awId : ids) {
            RemoteViews rv = new RemoteViews(pkg, layoutId);
            if (idTitle != 0) {
                rv.setTextViewText(idTitle, displayTitle);
                rv.setTextColor(idTitle, accent);
            }
            if (idSub != 0) {
                rv.setTextViewText(idSub, displaySub);
                rv.setTextColor(idSub, subAccent);
            }
            if (idPlayIcon != 0) {
                if (playDrw != 0) rv.setImageViewResource(idPlayIcon, playDrw);
                rv.setInt(idPlayIcon, "setColorFilter", accent);
            }
            if (idPrevBtn != 0) rv.setInt(idPrevBtn, "setColorFilter", accent);
            if (idNextBtn != 0) rv.setInt(idNextBtn, "setColorFilter", accent);

            if (idRoot != 0) rv.setOnClickPendingIntent(idRoot, openPi);
            if (idTitle != 0) rv.setOnClickPendingIntent(idTitle, openPi);
            if (idSub != 0) rv.setOnClickPendingIntent(idSub, openPi);
            if (idPrevBtn != 0) rv.setOnClickPendingIntent(idPrevBtn, broadcastPi(ctx, ACTION_WIDGET_PREV, 8505));
            if (idPlayIcon != 0) rv.setOnClickPendingIntent(idPlayIcon, broadcastPi(ctx, ACTION_WIDGET_TOGGLE, 8501));
            if (idNextBtn != 0) rv.setOnClickPendingIntent(idNextBtn, broadcastPi(ctx, ACTION_WIDGET_NEXT, 8504));
            mgr.updateAppWidget(awId, rv);
        }
    }
}
