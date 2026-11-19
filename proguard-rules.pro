# Midad ProGuard / R8 Hardening Rules
-allowaccessmodification
-overloadaggressively
-repackageclasses 'o'
-mergeinterfacesaggressively
-renamesourcefileattribute M
-dontusemixedcaseclassnames

# Keep minimal attributes needed for WebView JS bridge + generics only (strip SourceFile & LineNumberTable)
-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*,JavascriptInterface

# Keep Manifest Entrypoints (Activities, Services, Receivers, AppWidgets, Providers)
-keep public class * extends android.app.Activity
-keep public class * extends android.app.Service
-keep public class * extends android.content.BroadcastReceiver
-keep public class * extends android.content.ContentProvider
-keep public class com.kotob.pro.MainActivity { *; }
-keep public class com.kotob.pro.ReaderActivity { *; }
-keep public class com.kotob.pro.DownloadService { *; }
-keep public class com.kotob.pro.AudioPlaybackService { *; }
-keep public class com.kotob.pro.ReadingReminderReceiver { *; }
-keep public class com.kotob.pro.ReadingStreakWidgetProvider { *; }
-keep public class com.kotob.pro.AudiobookWidgetProvider { *; }
-keep public class com.kotob.pro.BookFileProvider { *; }

# Keep @JavascriptInterface methods cleanly so WebView bridge & Solver bridge continue working
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-dontwarn android.**
-dontwarn org.**
-dontwarn java.lang.invoke.**
