package com.kotob.pro;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Duolingo-Style Midad Home Screen AppWidget featuring Midad's exclusive Reading Spirit mascot
 * ('Habbour' with golden reading glasses, quill plume & open book), centered bold streak counter
 * + flame icon, mood-reactive vibrant card themes, concise book prompt, and +5 page quick-log.
 */
public class ReadingStreakWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_QUICK_ADD = "com.kotob.pro.WIDGET_QUICK_ADD_PAGES";

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (context == null || intent == null) return;
        if (ACTION_QUICK_ADD.equals(intent.getAction())) {
            handleQuickAddPages(context);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateAllWidgets(context, appWidgetManager, appWidgetIds);
    }

    private static void handleQuickAddPages(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, Context.MODE_PRIVATE);
            SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            String today = fmt.format(new Date());
            Calendar yCal = Calendar.getInstance();
            yCal.add(Calendar.DAY_OF_YEAR, -1);
            String yesterday = fmt.format(yCal.getTime());

            int goal = Math.max(1, sp.getInt("daily_goal", 15));
            String storedDate = sp.getString("today_date", "");
            int todayPages = today.equals(storedDate) ? Math.max(0, sp.getInt("today_pages", 0)) : 0;
            String lastRead = sp.getString("last_read_date", "");
            int streak = Math.max(0, sp.getInt("streak", 0));

            int nextPages = todayPages + 5;
            if (!lastRead.equals(today)) {
                if (lastRead.equals(yesterday) || streak == 0) {
                    streak = Math.max(1, streak + (lastRead.equals(yesterday) ? 1 : 0));
                } else {
                    streak = Math.max(1, streak);
                }
            }
            if (nextPages >= goal && streak == 0) {
                streak = 1;
            }

            SharedPreferences.Editor ed = sp.edit();
            ed.putString("today_date", today);
            ed.putInt("today_pages", nextPages);
            ed.putString("last_read_date", today);
            ed.putInt("streak", streak);
            ed.putString("mood", "auto");
            ed.apply();

            updateAllWidgets(ctx);
        } catch (Throwable ignored) { }
    }

    public static void updateAllWidgets(Context ctx) {
        if (ctx == null) return;
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, ReadingStreakWidgetProvider.class));
            if (ids != null && ids.length > 0) {
                updateAllWidgets(ctx, mgr, ids);
            }
        } catch (Throwable ignored) { }
    }

    private static void updateAllWidgets(Context ctx, AppWidgetManager mgr, int[] ids) {
        SharedPreferences sp = ctx.getSharedPreferences(ReadingReminderReceiver.PREFS_HABIT, Context.MODE_PRIVATE);
        SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        String today = fmt.format(new Date());
        Calendar yCal = Calendar.getInstance();
        yCal.add(Calendar.DAY_OF_YEAR, -1);
        String yesterday = fmt.format(yCal.getTime());

        int goal = Math.max(1, sp.getInt("daily_goal", 15));
        int todayPages = today.equals(sp.getString("today_date", "")) ? Math.max(0, sp.getInt("today_pages", 0)) : 0;
        int streak = Math.max(0, sp.getInt("streak", 0));
        String lastReadDate = sp.getString("last_read_date", "");
        String moodPref = sp.getString("mood", "auto");
        String bookTitle = sp.getString("last_book_title", "");
        int remHour = sp.getInt("reminder_hour", 20);
        int remMin = sp.getInt("reminder_min", 0);
        int curMins = Calendar.getInstance().get(Calendar.HOUR_OF_DAY) * 60 + Calendar.getInstance().get(Calendar.MINUTE);
        int dueMins = remHour * 60 + remMin + 60;

        String mood;
        if ("completed".equals(moodPref) || "eager".equals(moodPref) || "angry".equals(moodPref) || "frozen".equals(moodPref)) {
            mood = moodPref;
        } else if (todayPages >= goal) {
            mood = "completed";
        } else if (!lastReadDate.isEmpty() && !lastReadDate.equals(today) && !lastReadDate.equals(yesterday) && streak > 0) {
            mood = "frozen";
        } else if (curMins >= dueMins && todayPages < goal) {
            mood = "angry";
        } else {
            mood = "eager";
        }

        android.content.res.Resources res = ctx.getResources();
        String pkg = ctx.getPackageName();

        int bgRes = res.getIdentifier("widget_bg_dark", "drawable", pkg);
        int mascotRes = res.getIdentifier("widget_mascot_eager", "drawable", pkg);
        String headline;
        String subLine;
        String ctaTxt = "+5 ص";
        int streakNumColor = Color.WHITE;
        boolean ctaOpensApp = false;

        String shortTitle = bookTitle.trim();
        if (shortTitle.length() > 22) {
            shortTitle = shortTitle.substring(0, 21) + "…";
        }

        if ("completed".equals(mood)) {
            int compBg = res.getIdentifier("widget_bg_completed", "drawable", pkg);
            if (compBg != 0) bgRes = compBg;
            int compMascot = res.getIdentifier("widget_mascot_completed", "drawable", pkg);
            if (compMascot != 0) mascotRes = compMascot;
            headline = "أحسنت! أتممت ورد اليوم";
            subLine = shortTitle.isEmpty()
                    ? (todayPages + " / " + goal + " ص مكتملة")
                    : (todayPages + " / " + goal + " ص • «" + shortTitle + "»");
            ctaTxt = "أكمل";
            streakNumColor = Color.parseColor("#FEF08A");
            ctaOpensApp = true;
        } else if ("frozen".equals(mood)) {
            int frzBg = res.getIdentifier("widget_bg_frozen", "drawable", pkg);
            if (frzBg != 0) bgRes = frzBg;
            int frzMascot = res.getIdentifier("widget_mascot_frozen", "drawable", pkg);
            if (frzMascot != 0) mascotRes = frzMascot;
            headline = "تجمدت سلسلتك! أذبها";
            subLine = shortTitle.isEmpty()
                    ? ("اقرأ 5 ص للعودة (" + todayPages + "/" + goal + ")")
                    : ("«" + shortTitle + "» • " + todayPages + "/" + goal + " ص");
            ctaTxt = "أذب +5";
            streakNumColor = Color.parseColor("#E0F2FE");
        } else if ("angry".equals(mood)) {
            int angBg = res.getIdentifier("widget_bg_angry", "drawable", pkg);
            if (angBg != 0) bgRes = angBg;
            int angMascot = res.getIdentifier("widget_mascot_angry", "drawable", pkg);
            if (angMascot != 0) mascotRes = angMascot;
            int rem = Math.max(1, goal - todayPages);
            headline = "ألن تقرأ اليوم؟!";
            subLine = shortTitle.isEmpty()
                    ? ("متبقي " + rem + " ص قبل منتصف الليل")
                    : ("متبقي " + rem + " ص • «" + shortTitle + "»");
            ctaTxt = "+5 ص";
            streakNumColor = Color.WHITE;
        } else {
            headline = shortTitle.isEmpty() ? "هيا نقرأ ورد اليوم!" : ("هيا نكمل «" + shortTitle + "»");
            subLine = todayPages + " / " + goal + " صفحة اليوم";
        }

        Intent launch = new Intent(ctx, MainActivity.class);
        launch.putExtra("openContinue", true);
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent piLaunch = PendingIntent.getActivity(
                ctx, 9104, launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent quickAddIntent = new Intent(ctx, ReadingStreakWidgetProvider.class);
        quickAddIntent.setAction(ACTION_QUICK_ADD);
        PendingIntent piQuickAdd = PendingIntent.getBroadcast(
                ctx, 9105, quickAddIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        int layoutId = res.getIdentifier("widget_reading_streak", "layout", pkg);
        int idRoot = res.getIdentifier("widget_root", "id", pkg);
        int idMascot = res.getIdentifier("widget_mascot_icon", "id", pkg);
        int idStreakNum = res.getIdentifier("widget_streak_num", "id", pkg);
        int idTitle = res.getIdentifier("widget_mood_title", "id", pkg);
        int idPages = res.getIdentifier("widget_pages_label", "id", pkg);
        int idCta = res.getIdentifier("widget_cta_btn", "id", pkg);
        if (layoutId == 0) return;

        for (int appWidgetId : ids) {
            RemoteViews rv = new RemoteViews(pkg, layoutId);
            if (idRoot != 0 && bgRes != 0) rv.setInt(idRoot, "setBackgroundResource", bgRes);
            if (idMascot != 0 && mascotRes != 0) {
                rv.setImageViewResource(idMascot, mascotRes);
                rv.setOnClickPendingIntent(idMascot, piLaunch);
            }
            if (idStreakNum != 0) {
                rv.setTextViewText(idStreakNum, String.valueOf(streak));
                rv.setTextColor(idStreakNum, streakNumColor);
            }
            if (idTitle != 0) rv.setTextViewText(idTitle, headline);
            if (idPages != 0) rv.setTextViewText(idPages, subLine);
            if (idCta != 0) {
                rv.setTextViewText(idCta, ctaTxt);
                rv.setTextColor(idCta, Color.WHITE);
                rv.setOnClickPendingIntent(idCta, ctaOpensApp ? piLaunch : piQuickAdd);
            }
            if (idRoot != 0) rv.setOnClickPendingIntent(idRoot, piLaunch);
            mgr.updateAppWidget(appWidgetId, rv);
        }
    }
}
