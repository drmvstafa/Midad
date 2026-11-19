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
import android.os.Build;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Schedules and fires daily reading task notifications reminding the user
 * to read their target daily pages and keep their Duolingo-style streak alive.
 */
public class ReadingReminderReceiver extends BroadcastReceiver {
    public static final String PREFS_HABIT = "waraq_habit";
    public static final String CH_DAILY = "midad_daily_goal";
    private static final int NID_DAILY = 9101;
    private static final int REQ_ALARM = 9102;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        boolean forceTest = intent != null && intent.getBooleanExtra("forceTest", false);
        sendNotificationNow(context, forceTest);
        scheduleDaily(context);
    }

    public static String todayDateKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    public static void scheduleDaily(Context ctx) {
        if (ctx == null) return;
        try {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS_HABIT, Context.MODE_PRIVATE);
            boolean enabled = sp.getBoolean("notifications_enabled", true);
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;

            Intent i = new Intent(ctx, ReadingReminderReceiver.class);
            PendingIntent pi = PendingIntent.getBroadcast(
                    ctx, REQ_ALARM, i,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            am.cancel(pi);
            if (!enabled) return;

            int hour = Math.max(0, Math.min(23, sp.getInt("reminder_hour", 20)));
            int min = Math.max(0, Math.min(59, sp.getInt("reminder_min", 0)));
            Calendar cal = Calendar.getInstance();
            cal.set(Calendar.HOUR_OF_DAY, hour);
            cal.set(Calendar.MINUTE, min);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            if (cal.getTimeInMillis() <= System.currentTimeMillis() + 5000L) {
                cal.add(Calendar.DAY_OF_YEAR, 1);
            }
            am.setRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
        } catch (Throwable ignored) { }
    }

    public static boolean sendNotificationNow(Context ctx, boolean forceTest) {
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
            String today = todayDateKey();
            int goal = Math.max(1, sp.getInt("daily_goal", 15));
            int todayPages = today.equals(sp.getString("today_date", "")) ? Math.max(0, sp.getInt("today_pages", 0)) : 0;
            int streak = Math.max(0, sp.getInt("streak", 0));
            String mood = sp.getString("mood", "eager");
            String bookTitle = sp.getString("last_book_title", "");
            int rem = Math.max(0, goal - todayPages);

            if (!forceTest && rem == 0) {
                ReadingStreakWidgetProvider.updateAllWidgets(ctx);
                return false;
            }

            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(
                        CH_DAILY, "مهمة القراءة اليومية", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setDescription("تذكير يومي لإتمام صفحاتك المحددة في مداد وحماية السلسلة");
                nm.createNotificationChannel(ch);
            }

            String title;
            String body;
            if (rem == 0) {
                title = "أحسنت! أتممت ورد اليوم (" + todayPages + "/" + goal + " صفحة)";
                body = streak > 0
                        ? "سلسلتك مشتعلة لليوم " + streak + " — اختر كتابك التالي أو واصل الاستمتاع بالقراءة"
                        : "مهمتك اليومية مكتملة بنجاح في مداد";
            } else if ("frozen".equals(mood)) {
                title = "رفيق مداد متجمد — أذب الجليد الآن";
                body = "فوّتّ يوماً فتجمدت سلسلتك! اقرأ " + Math.min(5, rem) + " صفحات "
                        + (bookTitle.isEmpty() ? "اليوم" : ("من «" + bookTitle + "» "))
                        + "لإذابة الجليد وإتمام هدف " + goal + " صفحة.";
            } else if ("angry".equals(mood)) {
                title = "تأخرت على مهمة اليوم! بقي " + rem + " صفحة";
                body = "رفيق مداد ينتظرك قبل نهاية اليوم (" + todayPages + "/" + goal + "). "
                        + (bookTitle.isEmpty() ? "افتح كتابك الآن ولا تكسر السلسلة!" : ("أكمل «" + bookTitle + "» الآن!"));
            } else {
                title = "مهمة اليوم في مداد: " + goal + " صفحة يومياً";
                body = bookTitle.isEmpty()
                        ? ("اقرأ " + rem + " صفحة اليوم لإبقاء سلسلتك نشطة (" + todayPages + "/" + goal + ").")
                        : ("أكمل «" + bookTitle + "» — بقي لك " + rem + " صفحة فقط لتُتم مهمة اليوم!");
            }

            Intent launch = new Intent(ctx, MainActivity.class);
            launch.putExtra("openContinue", true);
            launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(
                    ctx, 9103, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            int iconRes = ctx.getResources().getIdentifier("ic_launcher", "mipmap", ctx.getPackageName());
            if (iconRes == 0) iconRes = android.R.drawable.ic_menu_recent_history;
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(ctx, CH_DAILY)
                    : new Notification.Builder(ctx);
            nb.setSmallIcon(iconRes)
              .setContentTitle(title)
              .setContentText(body)
              .setStyle(new Notification.BigTextStyle().bigText(body))
              .setAutoCancel(true)
              .setContentIntent(pi);

            nm.notify(NID_DAILY, nb.build());
            ReadingStreakWidgetProvider.updateAllWidgets(ctx);
            return true;
        } catch (Throwable t) {
            return false;
        }
    }
}
