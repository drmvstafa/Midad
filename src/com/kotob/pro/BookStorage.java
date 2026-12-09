package com.kotob.pro;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.provider.MediaStore;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Shared storage & MIME-aware book opener supporting MediaStore.Downloads on Android 10+
 * and Downloads/KotobPro with BookFileProvider fallback on older tablets.
 */
public final class BookStorage {
    private BookStorage() { }

    public static File legacyFolder() {
        File dl = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        File f = new File(dl, "Midad");
        if (!f.exists()) f.mkdirs();
        return f;
    }

    public static File legacyAudioFolder() {
        File f = new File(legacyFolder(), "Audiobooks");
        if (!f.exists()) f.mkdirs();
        return f;
    }

    public static String mimeForName(String name) {
        String s = name == null ? "" : name.toLowerCase();
        if (s.endsWith(".mp3")) return "audio/mpeg";
        if (s.endsWith(".m4b") || s.endsWith(".m4a")) return "audio/mp4";
        if (s.endsWith(".aac")) return "audio/aac";
        if (s.endsWith(".ogg")) return "audio/ogg";
        if (s.endsWith(".opus")) return "audio/opus";
        if (s.endsWith(".wav")) return "audio/wav";
        if (s.endsWith(".epub")) return "application/epub+zip";
        if (s.endsWith(".mobi") || s.endsWith(".prc")) return "application/x-mobipocket-ebook";
        if (s.endsWith(".azw3")) return "application/vnd.amazon.ebook";
        if (s.endsWith(".djvu")) return "image/vnd.djvu";
        if (s.endsWith(".cbz")) return "application/vnd.comicbook+zip";
        if (s.endsWith(".cbr")) return "application/vnd.comicbook-rar";
        if (s.endsWith(".fb2")) return "application/x-fictionbook+xml";
        if (s.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (s.endsWith(".rtf")) return "application/rtf";
        if (s.endsWith(".txt") || s.endsWith(".md")) return "text/plain";
        if (s.endsWith(".html") || s.endsWith(".htm") || s.endsWith(".xhtml")) return "text/html";
        return "application/pdf";
    }

    public static String sanitizeFilename(String rawTitle, String defaultExt) {
        String ext = (defaultExt == null || defaultExt.isEmpty()) ? ".pdf" : defaultExt;
        if (!ext.startsWith(".")) ext = "." + ext;
        String t = rawTitle == null ? "" : rawTitle.trim();
        t = t.replaceAll("[\\\\/:*?\"<>|\\r\\n\\t]+", " ").replaceAll("\\s+", " ").trim();
        if (t.isEmpty()) t = "book_" + System.currentTimeMillis();
        String lower = t.toLowerCase();
        if (lower.endsWith(".pdf") || lower.endsWith(".epub") || lower.endsWith(".mobi") || lower.endsWith(".prc")
                || lower.endsWith(".azw3") || lower.endsWith(".djvu") || lower.endsWith(".fb2")
                || lower.endsWith(".docx") || lower.endsWith(".rtf")
                || lower.endsWith(".cbz") || lower.endsWith(".cbr") || lower.endsWith(".txt") || lower.endsWith(".md")
                || lower.endsWith(".html") || lower.endsWith(".htm") || lower.endsWith(".xhtml")
                || lower.endsWith(".mp3") || lower.endsWith(".m4b") || lower.endsWith(".m4a")
                || lower.endsWith(".aac") || lower.endsWith(".ogg") || lower.endsWith(".opus") || lower.endsWith(".wav")) {
            return t;
        }
        if (t.length() > 96) t = t.substring(0, 96).trim();
        return t + ext;
    }

    public static class Target {
        public Uri contentUri;
        public File file;
        public OutputStream out;
        public String displayName;
        public String mimeType;
    }

    public static Target createTarget(Context ctx, String filename) throws IOException {
        Target t = new Target();
        t.displayName = filename;
        t.mimeType = mimeForName(filename);
        boolean isAudio = t.mimeType.startsWith("audio/");

        if (Build.VERSION.SDK_INT >= 29) {
            ContentResolver cr = ctx.getContentResolver();
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Downloads.DISPLAY_NAME, filename);
            cv.put(MediaStore.Downloads.MIME_TYPE, t.mimeType);
            cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + (isAudio ? "/Midad/Audiobooks" : "/Midad"));
            cv.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
            if (uri == null) throw new IOException("Cannot create download target");
            t.contentUri = uri;
            t.out = cr.openOutputStream(uri, "w");
            if (t.out == null) throw new IOException("Cannot open download stream");
            return t;
        }

        File dir = isAudio ? legacyAudioFolder() : legacyFolder();
        File f = new File(dir, filename);
        int idx = 2;
        while (f.exists()) {
            int dot = filename.lastIndexOf('.');
            String base = dot > 0 ? filename.substring(0, dot) : filename;
            String e = dot > 0 ? filename.substring(dot) : "";
            f = new File(dir, base + " (" + idx++ + ")" + e);
        }
        t.file = f;
        t.displayName = f.getName();
        t.out = new FileOutputStream(f);
        t.contentUri = BookFileProvider.uriFor(f);
        return t;
    }

    public static void finalizeTarget(Context ctx, Target t, boolean ok) {
        if (t == null) return;
        try { if (t.out != null) t.out.close(); } catch (Exception ignored) { }
        if (Build.VERSION.SDK_INT >= 29 && t.contentUri != null) {
            try {
                if (ok) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.IS_PENDING, 0);
                    ctx.getContentResolver().update(t.contentUri, cv, null, null);
                    String realName = queryDisplayName(ctx, t.contentUri);
                    if (realName != null && !realName.trim().isEmpty()) {
                        t.displayName = realName.trim();
                    }
                    String realPath = queryMediaPath(ctx, t.contentUri);
                    if (realPath != null && !realPath.isEmpty()) {
                        File rf = new File(realPath);
                        if (rf.exists() && rf.length() > 0 && rf.canRead()) {
                            t.file = rf;
                            t.contentUri = BookFileProvider.uriFor(rf);
                            t.displayName = rf.getName();
                        }
                    }
                } else {
                    ctx.getContentResolver().delete(t.contentUri, null, null);
                }
            } catch (Exception ignored) { }
        } else if (!ok && t.file != null && t.file.exists()) {
            // Avoid leaving half-written corrupt book artifacts behind
            t.file.delete();
        }
    }

    public static boolean openBookUri(Context ctx, String uriStr, String filename) {
        if (uriStr == null || uriStr.isEmpty()) return false;
        try {
            Uri uri = Uri.parse(uriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                uri = BookFileProvider.uriFor(new File(uri.getPath()));
            }
            String mime = mimeForName(filename);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, mime);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            Intent chooser = Intent.createChooser(i, "اختر قارئ الكتب");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(chooser);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static final java.util.regex.Pattern NON_BOOK_FILE_PAT = java.util.regex.Pattern.compile(
            "(?iu)(?:^|[\\s_\\-./()\\[\\]])(?:استمارة|استماره|نموذج|ايصال|إيصال|فاتورة|فاتوره|تذكرة|حجز|كشف\\s*حساب|شهادة\\s*(?:ميلاد|تخرج|تقدير|خبرة)|جواز\\s*سفر|رخصة|بطاقة|طلب\\s*(?:توظيف|التحاق)|سجل\\s*مدني|ضريبة|ضريبه|تقرير\\s*(?:طبي|مالي|سنوي)|تحليل\\s*طبي|روشتة|جدول\\s*(?:حصص|امتحانات)|سيرة\\s*ذاتية|بروشور|عرض\\s*تقديمي|ورقة\\s*عمل|camscanner|screenshot|img_\\d+|scan_\\d+|doc_?\\d{4,}|invoice|receipt|ticket|boarding.?pass|bank.?statement|tax.?return|passport|curriculum.?vitae|cv|resume|payslip|prescription|lab.?report|application.?form|worksheet|brochure|flyer|slides|presentation|voucher)(?=$|[\\s_\\-./()\\[\\]])");

    public static boolean isLikelyNonBookFile(String name) {
        if (name == null || name.trim().isEmpty()) return true;
        String base = name.replaceFirst("(?i)\\.(pdf|epub|mobi|prc|azw3|djvu|fb2|docx|rtf|cbz|cbr|txt|md|html?|xhtml)$", "").trim();
        if (base.isEmpty() || base.matches("^[\\d_\\-.\\s]+$")) return true;
        return NON_BOOK_FILE_PAT.matcher(base).find();
    }

    public static boolean isSupportedBookFile(String name) {
        if (name == null) return false;
        String s = name.toLowerCase(Locale.ROOT).trim();
        return s.endsWith(".pdf") || s.endsWith(".epub") || s.endsWith(".azw3")
                || s.endsWith(".mobi") || s.endsWith(".prc") || s.endsWith(".fb2")
                || s.endsWith(".docx") || s.endsWith(".rtf")
                || s.endsWith(".cbz") || s.endsWith(".cbr") || s.endsWith(".djvu") || s.endsWith(".txt")
                || s.endsWith(".md") || s.endsWith(".html") || s.endsWith(".htm") || s.endsWith(".xhtml");
    }

    public static boolean isAutoScanEbookFile(String name) {
        if (name == null) return false;
        String s = name.toLowerCase(Locale.ROOT).trim();
        return s.endsWith(".pdf") || s.endsWith(".epub") || s.endsWith(".azw3")
                || s.endsWith(".mobi") || s.endsWith(".prc") || s.endsWith(".fb2")
                || s.endsWith(".docx") || s.endsWith(".rtf")
                || s.endsWith(".cbz") || s.endsWith(".cbr") || s.endsWith(".djvu");
    }

    public static String extractExt(String name) {
        if (name == null) return "pdf";
        int dot = name.lastIndexOf('.');
        if (dot >= 0 && dot < name.length() - 1) return name.substring(dot + 1).toLowerCase(Locale.ROOT);
        return "pdf";
    }

    public static String cleanBookTitle(String fileName) {
        if (fileName == null) return "كتاب";
        String t = fileName.replaceFirst("(?i)\\.(pdf|epub|mobi|prc|azw3|djvu|fb2|docx|rtf|cbz|cbr|txt|md|html?|xhtml)$", "");
        t = t.replaceAll("[_•|]+", " ")
                .replaceAll("\\s*[\\(\\[\\{][^\\)\\]\\}]*(?:pdf|epub|azw3|mobi|foulabook|noor|hindawi|telegram|scribd|archive|pdfdrive|z-lib|v?\\d{2,}|نسخة|كامل|مترجم|طبعة)[^\\)\\]\\}]*[\\)\\]\\}]", " ")
                .replaceAll("\\s*[\\(\\[\\{]\\s*\\d{1,5}\\s*[\\)\\]\\}]", " ")
                .replaceAll("^(?:\\d{4,}|\\d{1,3}\\s*[-–._]+)\\s+", "")
                .replaceAll("\\s+(?:[-–._]+\\s*)?(?:\\d{4,}|v\\d+|copy|final)\\s*$", "")
                .replaceAll("(?i)\\b(?:pdf|epub|azw3|mobi|pdfdrive|scribd)\\b", " ")
                .replaceAll("\\s+", " ")
                .trim();
        return t.isEmpty() ? fileName : t;
    }

    public static class ResolvedSource {
        public ParcelFileDescriptor pfd;
        public InputStream stream;
        public Uri resolvedUri;
        public File file;
    }

    public static String queryMediaPath(Context ctx, Uri uri) {
        if (ctx == null || uri == null) return null;
        try (Cursor c = ctx.getContentResolver().query(uri, new String[]{MediaStore.MediaColumns.DATA}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String p = c.getString(0);
                if (p != null && !p.isEmpty()) return p;
            }
        } catch (Throwable ignored) { }
        return null;
    }

    public static String queryDisplayName(Context ctx, Uri uri) {
        if (ctx == null || uri == null) return null;
        try (Cursor c = ctx.getContentResolver().query(uri, new String[]{MediaStore.MediaColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String n = c.getString(0);
                if (n != null && !n.trim().isEmpty()) return n.trim();
            }
        } catch (Throwable ignored) { }
        return null;
    }

    public static String resolveCanonicalPath(Context ctx, String uriStr) {
        if (uriStr == null || uriStr.isEmpty()) return null;
        try {
            Uri uri = Uri.parse(uriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                return new File(uri.getPath()).getAbsolutePath();
            }
            if ("com.kotob.pro.files".equalsIgnoreCase(uri.getAuthority())) {
                File f = BookFileProvider.resolveFile(ctx, uri);
                if (f != null) return f.getAbsolutePath();
            }
            return queryMediaPath(ctx, uri);
        } catch (Throwable ignored) { }
        return null;
    }

    public static boolean uriExists(Context ctx, String uriStr) {
        if (ctx == null || uriStr == null || uriStr.isEmpty()) return false;
        try {
            Uri uri = Uri.parse(uriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                File f = new File(uri.getPath());
                return f.exists() && f.length() > 0;
            }
            if ("com.kotob.pro.files".equalsIgnoreCase(uri.getAuthority())) {
                File f = BookFileProvider.resolveFile(uri);
                return f != null && f.exists() && f.length() > 0;
            }
            try (ParcelFileDescriptor fd = ctx.getContentResolver().openFileDescriptor(uri, "r")) {
                if (fd != null) return true;
            } catch (Throwable ignored) { }
            try (Cursor c = ctx.getContentResolver().query(uri, new String[]{MediaStore.MediaColumns.SIZE}, null, null, null)) {
                if (c != null && c.moveToFirst()) return c.getLong(0) > 0;
            } catch (Throwable ignored) { }
        } catch (Throwable ignored) { }
        return false;
    }

    private static File searchFileInDir(File dir, String exactName, String cleanNormTitle, int depth) {
        if (dir == null || depth > 2 || !dir.exists() || !dir.isDirectory()) return null;
        File[] list = dir.listFiles();
        if (list == null) return null;
        File titleMatch = null;
        for (File f : list) {
            if (f.isFile() && f.length() > 512 && isSupportedBookFile(f.getName())) {
                if (exactName != null && !exactName.isEmpty() && f.getName().equalsIgnoreCase(exactName)) {
                    return f;
                }
                if (titleMatch == null && cleanNormTitle != null && cleanNormTitle.length() >= 4) {
                    String fnClean = cleanBookTitle(f.getName()).toLowerCase(Locale.ROOT);
                    if (fnClean.equals(cleanNormTitle) || fnClean.contains(cleanNormTitle) || cleanNormTitle.contains(fnClean)) {
                        titleMatch = f;
                    }
                }
            }
        }
        if (titleMatch != null) return titleMatch;
        for (File f : list) {
            if (f.isDirectory() && !f.getName().startsWith(".") && !"Android".equalsIgnoreCase(f.getName())) {
                File sub = searchFileInDir(f, exactName, cleanNormTitle, depth + 1);
                if (sub != null) return sub;
            }
        }
        return null;
    }

    public static File resolveLocalFileByNameOrTitle(Context ctx, String fileName, String title) {
        String cleanFn = fileName != null ? fileName.trim() : "";
        String normT = cleanBookTitle(title != null && !title.isEmpty() ? title : cleanFn).toLowerCase(Locale.ROOT);
        try {
            File ext = Environment.getExternalStorageDirectory();
            File[] roots = new File[]{
                    new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Midad"),
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS),
                    ctx != null ? new File(ctx.getFilesDir(), "books") : null,
                    ext != null ? new File(ext, "Books") : null,
                    ext != null ? new File(ext, "Telegram/Telegram Documents") : null,
                    ext != null ? new File(ext, "WhatsApp/Media/WhatsApp Documents") : null,
            };
            for (File r : roots) {
                File found = searchFileInDir(r, cleanFn, normT, 0);
                if (found != null) return found;
            }
        } catch (Throwable ignored) { }
        return null;
    }

    public static Uri reQueryMediaStoreUri(Context ctx, String fileName, String title) {
        if (ctx == null) return null;
        ContentResolver cr = ctx.getContentResolver();
        String targetFn = fileName != null ? fileName.trim() : "";
        String cleanT = cleanBookTitle(title != null && !title.isEmpty() ? title : targetFn);
        Uri[] tables = Build.VERSION.SDK_INT >= 29
                ? new Uri[]{MediaStore.Downloads.EXTERNAL_CONTENT_URI, MediaStore.Files.getContentUri("external")}
                : new Uri[]{MediaStore.Files.getContentUri("external")};
        String[] cols = new String[]{MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME, MediaStore.MediaColumns.SIZE};
        for (Uri table : tables) {
            if (!targetFn.isEmpty()) {
                try (Cursor c = cr.query(table, cols, MediaStore.MediaColumns.DISPLAY_NAME + "=?", new String[]{targetFn}, MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
                    if (c != null) {
                        while (c.moveToNext()) {
                            if (c.getLong(2) <= 0) continue;
                            Uri cand = ContentUris.withAppendedId(table, c.getLong(0));
                            if (uriExists(ctx, cand.toString())) return cand;
                        }
                    }
                } catch (Throwable ignored) { }
            }
            if (cleanT.length() >= 4) {
                String probe = cleanT.length() > 28 ? cleanT.substring(0, 28) : cleanT;
                try (Cursor c = cr.query(table, cols, MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?", new String[]{"%" + probe + "%"}, MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
                    if (c != null) {
                        while (c.moveToNext()) {
                            String dn = c.getString(1);
                            if (c.getLong(2) <= 512 || !isSupportedBookFile(dn)) continue;
                            Uri cand = ContentUris.withAppendedId(table, c.getLong(0));
                            if (uriExists(ctx, cand.toString())) return cand;
                        }
                    }
                } catch (Throwable ignored) { }
            }
        }
        return null;
    }

    public static ResolvedSource openResolvedSource(Context ctx, String uriStr, String fileName, String title, boolean wantFd) {
        if (ctx == null) return null;
        ResolvedSource res = new ResolvedSource();
        if (uriStr != null && !uriStr.isEmpty()) {
            try {
                Uri uri = Uri.parse(uriStr);
                if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                    File f = new File(uri.getPath());
                    if (f.exists() && f.length() > 0) {
                        res.file = f;
                        res.resolvedUri = uri;
                        if (wantFd) res.pfd = ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
                        else res.stream = new FileInputStream(f);
                        return res;
                    }
                } else {
                    if (wantFd) {
                        ParcelFileDescriptor fd = ctx.getContentResolver().openFileDescriptor(uri, "r");
                        if (fd != null) {
                            res.pfd = fd;
                            res.resolvedUri = uri;
                            return res;
                        }
                    } else {
                        InputStream is = ctx.getContentResolver().openInputStream(uri);
                        if (is != null) {
                            res.stream = is;
                            res.resolvedUri = uri;
                            return res;
                        }
                    }
                }
            } catch (Throwable ignored) { }

            // Fallback 1: resolve _data column if partial MediaStore pointer exists
            try {
                String path = queryMediaPath(ctx, Uri.parse(uriStr));
                if (path != null) {
                    File df = new File(path);
                    if (df.exists() && df.length() > 0 && df.canRead()) {
                        res.file = df;
                        res.resolvedUri = BookFileProvider.uriFor(df);
                        if (wantFd) res.pfd = ParcelFileDescriptor.open(df, ParcelFileDescriptor.MODE_READ_ONLY);
                        else res.stream = new FileInputStream(df);
                        return res;
                    }
                }
            } catch (Throwable ignored) { }
        }

        // Fallback 2: lookup recorded localPath in DownloadService history
        try {
            File dlFile = DownloadService.findLocalPathFor(ctx, uriStr, fileName, title);
            if (dlFile != null && dlFile.exists() && dlFile.length() > 0 && dlFile.canRead()) {
                res.file = dlFile;
                res.resolvedUri = BookFileProvider.uriFor(dlFile);
                if (wantFd) res.pfd = ParcelFileDescriptor.open(dlFile, ParcelFileDescriptor.MODE_READ_ONLY);
                else res.stream = new FileInputStream(dlFile);
                return res;
            }
        } catch (Throwable ignored) { }

        // Fallback 3: locate direct readable file across device book directories
        File localMatch = resolveLocalFileByNameOrTitle(ctx, fileName, title);
        if (localMatch != null && localMatch.exists() && localMatch.length() > 0 && localMatch.canRead()) {
            try {
                res.file = localMatch;
                res.resolvedUri = BookFileProvider.uriFor(localMatch);
                if (wantFd) res.pfd = ParcelFileDescriptor.open(localMatch, ParcelFileDescriptor.MODE_READ_ONLY);
                else res.stream = new FileInputStream(localMatch);
                return res;
            } catch (Throwable ignored) { }
        }

        // Fallback 4: re-query MediaStore by display name or book title (recovers shifted/re-indexed Downloads IDs)
        Uri msUri = reQueryMediaStoreUri(ctx, fileName, title);
        if (msUri != null) {
            try {
                if (wantFd) {
                    ParcelFileDescriptor fd = ctx.getContentResolver().openFileDescriptor(msUri, "r");
                    if (fd != null) {
                        res.pfd = fd;
                        res.resolvedUri = msUri;
                        return res;
                    }
                } else {
                    InputStream is = ctx.getContentResolver().openInputStream(msUri);
                    if (is != null) {
                        res.stream = is;
                        res.resolvedUri = msUri;
                        return res;
                    }
                }
            } catch (Throwable ignored) { }
        }
        return null;
    }

    public static Uri repairBookUri(Context ctx, String uriStr, String fileName, String title) {
        if (ctx == null) return null;
        if (uriStr != null && !uriStr.isEmpty() && uriExists(ctx, uriStr)) {
            return Uri.parse(uriStr);
        }
        ResolvedSource rs = openResolvedSource(ctx, uriStr, fileName, title, false);
        if (rs != null) {
            if (rs.stream != null) try { rs.stream.close(); } catch (Exception ignored) { }
            return rs.resolvedUri;
        }
        return null;
    }

    public static boolean hasFullStorageAccess(Context ctx) {
        if (Build.VERSION.SDK_INT >= 30) {
            return Environment.isExternalStorageManager();
        }
        return ctx.checkSelfPermission(Manifest.permission.READ_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
    }

    public static String friendlyFolderLabel(String rawPath) {
        if (rawPath == null || rawPath.isEmpty()) return "الذاكرة";
        String low = rawPath.toLowerCase(Locale.ROOT);
        if (low.contains("midad")) return "مجلد مداد";
        if (low.contains("telegram")) return "تيليجرام";
        if (low.contains("whatsapp")) return "واتساب";
        if (low.contains("kindle")) return "Kindle";
        if (low.contains("moonreader") || low.contains("readera")) return "قارئ سابق";
        if (low.contains("books")) return "الكتب (Books)";
        if (low.contains("documents")) return "المستندات";
        if (low.contains("download")) return "التنزيلات";
        String trimmed = rawPath.replaceAll("^/+|/+$", "");
        int lastSlash = trimmed.lastIndexOf('/');
        return lastSlash >= 0 ? trimmed.substring(lastSlash + 1) : trimmed;
    }

    public static void hideDeviceBook(Context ctx, String uriStr, String fileName, long sizeBytes) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences("waraq_local", Context.MODE_PRIVATE);
            if (uriStr != null && !uriStr.isEmpty()) {
                JSONArray uArr = new JSONArray(sp.getString("hiddenUris", "[]"));
                boolean has = false;
                for (int i = 0; i < uArr.length(); i++) {
                    if (uriStr.equals(uArr.optString(i))) { has = true; break; }
                }
                if (!has) uArr.put(uriStr);
                sp.edit().putString("hiddenUris", uArr.toString()).apply();
            }
            if (fileName != null && !fileName.isEmpty() && sizeBytes > 0) {
                String sig = fileName.toLowerCase(Locale.ROOT) + "|" + sizeBytes;
                JSONArray sArr = new JSONArray(sp.getString("hiddenSigs", "[]"));
                boolean has = false;
                for (int i = 0; i < sArr.length(); i++) {
                    if (sig.equals(sArr.optString(i))) { has = true; break; }
                }
                if (!has) sArr.put(sig);
                sp.edit().putString("hiddenSigs", sArr.toString()).apply();
            }
        } catch (Exception ignored) { }
    }

    public static void unhideAllDeviceBooks(Context ctx) {
        try {
            ctx.getSharedPreferences("waraq_local", Context.MODE_PRIVATE)
                    .edit()
                    .remove("hiddenUris")
                    .remove("hiddenSigs")
                    .apply();
        } catch (Exception ignored) { }
    }

    public static boolean deleteBookFile(Context ctx, String uriStr) {
        if (uriStr == null || uriStr.isEmpty()) return false;
        try {
            Uri uri = Uri.parse(uriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                File f = new File(uri.getPath());
                return !f.exists() || f.delete();
            }
            if ("com.kotob.pro.files".equalsIgnoreCase(uri.getAuthority())) {
                File f = BookFileProvider.resolveFile(uri);
                if (f != null) {
                    boolean deleted = !f.exists() || f.delete();
                    if (deleted && Build.VERSION.SDK_INT >= 29) {
                        final Context appCtx = ctx.getApplicationContext();
                        final String absPath = f.getAbsolutePath();
                        new Thread(() -> {
                            try {
                                appCtx.getContentResolver().delete(
                                        MediaStore.Files.getContentUri("external"),
                                        MediaStore.MediaColumns.DATA + "=?",
                                        new String[]{absPath}
                                );
                            } catch (Exception ignored) { }
                        }, "midad-ms-prune").start();
                    }
                    return deleted;
                }
            }
            try {
                if (DocumentsContract.isDocumentUri(ctx, uri)) {
                    if (DocumentsContract.deleteDocument(ctx.getContentResolver(), uri)) return true;
                }
            } catch (Exception ignored) { }
            int rows = ctx.getContentResolver().delete(uri, null, null);
            return rows > 0;
        } catch (Throwable ignored) {
            return false;
        }
    }

    private static final class ScanPageContext {
        final SharedPreferences prefs;
        final Map<String, ?> cached;
        final Map<String, Integer> pending = new HashMap<>();
        final long deadlineMs;
        int nativeProbes = 0;

        ScanPageContext(Context ctx) {
            this.prefs = ctx.getSharedPreferences("kotob_pdf_pages", Context.MODE_PRIVATE);
            Map<String, ?> all = null;
            try { all = this.prefs.getAll(); } catch (Throwable ignored) { }
            this.cached = all != null ? all : java.util.Collections.emptyMap();
            this.deadlineMs = System.currentTimeMillis() + 1800L;
        }

        void flushOnce() {
            if (pending.isEmpty()) return;
            try {
                SharedPreferences.Editor ed = prefs.edit();
                if (cached.size() > 1400) ed.clear();
                for (Map.Entry<String, Integer> e : pending.entrySet()) {
                    ed.putInt(e.getKey(), e.getValue());
                }
                // Synchronous commit inside background scan thread avoids main-thread QueuedWork stalls
                ed.commit();
            } catch (Throwable ignored) { }
        }
    }

    public static JSONArray scanDeviceBooks(Context ctx) {
        JSONArray out = new JSONArray();
        Set<String> seenKeys = new HashSet<>();
        Set<String> seenUris = new HashSet<>();
        SharedPreferences readerPrefs = ctx.getSharedPreferences("waraq_reader", Context.MODE_PRIVATE);
        SharedPreferences localPrefs = ctx.getSharedPreferences("waraq_local", Context.MODE_PRIVATE);
        ScanPageContext pageCtx = new ScanPageContext(ctx);

        try {
            JSONArray hu = new JSONArray(localPrefs.getString("hiddenUris", "[]"));
            for (int i = 0; i < hu.length(); i++) {
                String u = hu.optString(i);
                if (u != null && !u.isEmpty()) seenUris.add(u);
            }
            JSONArray hs = new JSONArray(localPrefs.getString("hiddenSigs", "[]"));
            for (int i = 0; i < hs.length(); i++) {
                String s = hs.optString(i);
                if (s != null && !s.isEmpty()) seenKeys.add(s);
            }
        } catch (Exception ignored) { }

        // 1. Direct filesystem scan of common book folders (works completely when storage access granted + Download/Midad)
        try {
            File ext = Environment.getExternalStorageDirectory();
            if (ext != null && ext.exists()) {
                File[] roots = new File[]{
                        new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Midad"),
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS),
                        new File(ext, "Books"),
                        new File(ext, "Documents"),
                        new File(ext, "Kindle"),
                        new File(ext, "Telegram"),
                        new File(ext, "Telegram/Telegram Documents"),
                        new File(ext, "WhatsApp/Media/WhatsApp Documents"),
                        new File(ext, "Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Documents"),
                        new File(ext, "MoonReader"),
                };
                for (File r : roots) {
                    if (r != null && r.exists() && r.isDirectory()) {
                        walkFolder(ctx, r, 0, ext.getAbsolutePath(), out, seenKeys, seenUris, readerPrefs, pageCtx);
                    }
                }
            }
        } catch (Exception ignored) { }

        // 2. MediaStore query (catches downloads/documents indexed by Android system)
        scanMediaStore(ctx, out, seenKeys, seenUris, readerPrefs, pageCtx);

        // 3. Persisted SAF Folder Trees (user-selected folders work on Android 11-15 even without MANAGE_EXTERNAL_STORAGE)
        try {
            JSONArray trees = new JSONArray(localPrefs.getString("treeUris", "[]"));
            for (int i = 0; i < trees.length(); i++) {
                String tUriStr = trees.optString(i);
                if (tUriStr == null || tUriStr.isEmpty()) continue;
                try {
                    Uri treeUri = Uri.parse(tUriStr);
                    String rootDocId = DocumentsContract.getTreeDocumentId(treeUri);
                    walkSafTree(ctx, treeUri, rootDocId, 0, "مجلد مختار", out, seenKeys, seenUris, readerPrefs, pageCtx);
                } catch (Exception ignored) { }
            }
        } catch (Exception ignored) { }

        // 4. Individually picked books saved by user (auto-repair stale content:// URIs or skip deleted files)
        try {
            JSONArray picked = new JSONArray(localPrefs.getString("books", "[]"));
            JSONArray repairedPicked = new JSONArray();
            boolean pickedDirty = false;
            for (int i = 0; i < picked.length(); i++) {
                JSONObject o = picked.optJSONObject(i);
                if (o == null) continue;
                String u = o.optString("uri");
                String fn = o.optString("fileName");
                String titleHint = o.optString("title", fn);
                if (u.isEmpty()) continue;
                Uri liveUri = repairBookUri(ctx, u, fn, titleHint);
                if (liveUri == null) {
                    pickedDirty = true;
                    continue;
                }
                String finalUri = liveUri.toString();
                if (!finalUri.equals(u)) {
                    o.put("uri", finalUri);
                    pickedDirty = true;
                }
                repairedPicked.put(o);
                if (seenUris.contains(finalUri)) continue;
                String dedupKey = (!fn.isEmpty() && o.optLong("size", 0) > 0) ? (fn.toLowerCase(Locale.ROOT) + "|" + o.optLong("size", 0)) : null;
                addBookItem(ctx, out, seenUris, seenKeys, dedupKey, finalUri, fn, o.optLong("size", 0), o.optLong("addedAt", 0), "مضاف يدوياً", "picked", readerPrefs, pageCtx);
            }
            if (pickedDirty) {
                localPrefs.edit().putString("books", repairedPicked.toString()).commit();
            }
        } catch (Exception ignored) { }

        pageCtx.flushOnce();
        return out;
    }

    private static void walkFolder(Context ctx, File dir, int depth, String rootPrefix, JSONArray out,
                                   Set<String> seenKeys, Set<String> seenUris, SharedPreferences readerPrefs, ScanPageContext pageCtx) {
        if (depth > 3 || out.length() > 800) return;
        File[] files = dir.listFiles();
        if (files == null) return;
        for (File f : files) {
            if (out.length() > 800) break;
            String n = f.getName();
            if (n.startsWith(".")) continue;
            if (f.isDirectory()) {
                if ("Android".equalsIgnoreCase(n)) continue;
                walkFolder(ctx, f, depth + 1, rootPrefix, out, seenKeys, seenUris, readerPrefs, pageCtx);
            } else if (f.isFile() && f.length() > 1024 && isAutoScanEbookFile(n) && !isLikelyNonBookFile(n)) {
                String uriStr = BookFileProvider.uriFor(f).toString();
                if (seenUris.contains(uriStr)) continue;
                String parentPath = f.getParent() != null ? f.getParent() : "";
                String normParent = parentPath.replace('\\', '/').toLowerCase(Locale.ROOT);
                boolean isMidadDir = normParent.endsWith("/midad") || normParent.contains("/download/midad/");
                String rel = rootPrefix != null && parentPath.startsWith(rootPrefix)
                        ? parentPath.substring(rootPrefix.length())
                        : parentPath;
                String dedupKey = n.toLowerCase(Locale.ROOT) + "|" + f.length();
                addBookItem(ctx, out, seenUris, seenKeys, dedupKey, uriStr, n, f.length(), f.lastModified(),
                        friendlyFolderLabel(rel), isMidadDir ? "midad" : "device", readerPrefs, pageCtx);
            }
        }
    }

    private static void scanMediaStore(Context ctx, JSONArray out, Set<String> seenKeys, Set<String> seenUris,
                                       SharedPreferences readerPrefs, ScanPageContext pageCtx) {
        ContentResolver cr = ctx.getContentResolver();
        Uri[] tables = Build.VERSION.SDK_INT >= 29
                ? new Uri[]{MediaStore.Downloads.EXTERNAL_CONTENT_URI, MediaStore.Files.getContentUri("external")}
                : new Uri[]{MediaStore.Files.getContentUri("external")};
        String relCol = Build.VERSION.SDK_INT >= 29 ? MediaStore.MediaColumns.RELATIVE_PATH : MediaStore.MediaColumns.DATA;
        String[] cols = Build.VERSION.SDK_INT >= 29
                ? new String[]{
                        MediaStore.MediaColumns._ID,
                        MediaStore.MediaColumns.DISPLAY_NAME,
                        MediaStore.MediaColumns.SIZE,
                        MediaStore.MediaColumns.DATE_MODIFIED,
                        relCol,
                        MediaStore.MediaColumns.DATA,
                        MediaStore.MediaColumns.IS_PENDING
                }
                : new String[]{
                        MediaStore.MediaColumns._ID,
                        MediaStore.MediaColumns.DISPLAY_NAME,
                        MediaStore.MediaColumns.SIZE,
                        MediaStore.MediaColumns.DATE_MODIFIED,
                        relCol,
                        MediaStore.MediaColumns.DATA
                };
        for (Uri table : tables) {
            try (Cursor c = cr.query(table, cols, null, null, MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
                if (c == null) continue;
                while (c.moveToNext() && out.length() <= 800) {
                    long id = c.getLong(0);
                    String name = c.getString(1);
                    long size = c.getLong(2);
                    long modSec = c.getLong(3);
                    String path = c.getString(4);
                    String absData = c.getString(5);
                    if (Build.VERSION.SDK_INT >= 29 && cols.length > 6 && c.getInt(6) != 0) continue;
                    if (name == null || size <= 1024 || !isAutoScanEbookFile(name) || isLikelyNonBookFile(name)) continue;

                    String uriStr = null;
                    if (absData != null && !absData.isEmpty()) {
                        File directFile = new File(absData);
                        if (directFile.exists() && directFile.length() > 1024 && directFile.canRead()) {
                            uriStr = BookFileProvider.uriFor(directFile).toString();
                        } else if (hasFullStorageAccess(ctx) && !directFile.exists()) {
                            continue;
                        }
                    }
                    if (uriStr == null) {
                        uriStr = ContentUris.withAppendedId(table, id).toString();
                    }
                    if (seenUris.contains(uriStr)) continue;
                    String combinedPath = ((path != null ? path : "") + " " + (absData != null ? absData : ""))
                            .replace('\\', '/').toLowerCase(Locale.ROOT);
                    boolean isMidadDir = combinedPath.contains("download/midad");
                    String dedupKey = name.toLowerCase(Locale.ROOT) + "|" + size;
                    addBookItem(ctx, out, seenUris, seenKeys, dedupKey, uriStr, name, size, modSec * 1000L,
                            friendlyFolderLabel(path), isMidadDir ? "midad" : "device", readerPrefs, pageCtx);
                }
            } catch (Exception ignored) { }
        }
    }

    private static void walkSafTree(Context ctx, Uri treeUri, String parentDocId, int depth, String folderLabel,
                                    JSONArray out, Set<String> seenKeys, Set<String> seenUris,
                                    SharedPreferences readerPrefs, ScanPageContext pageCtx) {
        if (depth > 3 || out.length() > 800) return;
        Uri childrenUri = DocumentsContract.buildChildDocumentsUriUsingTree(treeUri, parentDocId);
        String[] cols = new String[]{
                DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                DocumentsContract.Document.COLUMN_MIME_TYPE,
                DocumentsContract.Document.COLUMN_SIZE,
                DocumentsContract.Document.COLUMN_LAST_MODIFIED
        };
        try (Cursor c = ctx.getContentResolver().query(childrenUri, cols, null, null, null)) {
            if (c == null) return;
            while (c.moveToNext() && out.length() <= 800) {
                String docId = c.getString(0);
                String name = c.getString(1);
                String mime = c.getString(2);
                long size = c.getLong(3);
                long mod = c.getLong(4);
                if (name == null || name.startsWith(".")) continue;
                if (DocumentsContract.Document.MIME_TYPE_DIR.equals(mime)) {
                    walkSafTree(ctx, treeUri, docId, depth + 1, friendlyFolderLabel(name), out, seenKeys, seenUris, readerPrefs, pageCtx);
                } else if (isAutoScanEbookFile(name) && size > 1024 && !isLikelyNonBookFile(name)) {
                    Uri docUri = DocumentsContract.buildDocumentUriUsingTree(treeUri, docId);
                    String uriStr = docUri.toString();
                    if (seenUris.contains(uriStr)) continue;
                    String dedupKey = name.toLowerCase(Locale.ROOT) + "|" + size;
                    addBookItem(ctx, out, seenUris, seenKeys, dedupKey, uriStr, name, size, mod, folderLabel, "device", readerPrefs, pageCtx);
                }
            }
        } catch (Exception ignored) { }
    }

    private static final Pattern PDF_COUNT_PAT_A = Pattern.compile("/Type\\s*/Pages\\b[^>]{0,200}?/Count\\s+(\\d{1,5})\\b");
    private static final Pattern PDF_COUNT_PAT_B = Pattern.compile("/Count\\s+(\\d{1,5})\\b[^>]{0,200}?/Type\\s*/Pages\\b");

    private static int readPdfPageCountQuick(File f) {
        if (f == null || !f.exists() || !f.canRead()) return -1;
        long len = f.length();
        if (len < 64) return -1;
        try (RandomAccessFile raf = new RandomAccessFile(f, "r")) {
            int tailSz = (int) Math.min(len, 65536L);
            byte[] buf = new byte[tailSz];
            raf.seek(Math.max(0L, len - tailSz));
            raf.readFully(buf);
            String s = new String(buf, java.nio.charset.StandardCharsets.ISO_8859_1);
            int maxC = -1;
            Matcher m1 = PDF_COUNT_PAT_A.matcher(s);
            while (m1.find()) {
                int v = Integer.parseInt(m1.group(1));
                if (v > maxC && v < 25000) maxC = v;
            }
            Matcher m2 = PDF_COUNT_PAT_B.matcher(s);
            while (m2.find()) {
                int v = Integer.parseInt(m2.group(1));
                if (v > maxC && v < 25000) maxC = v;
            }
            if (maxC > 0) return maxC;
            if (len > tailSz) {
                int headSz = (int) Math.min(len - tailSz, 24576L);
                byte[] hBuf = new byte[headSz];
                raf.seek(0L);
                raf.readFully(hBuf);
                String hs = new String(hBuf, java.nio.charset.StandardCharsets.ISO_8859_1);
                Matcher mh1 = PDF_COUNT_PAT_A.matcher(hs);
                while (mh1.find()) {
                    int v = Integer.parseInt(mh1.group(1));
                    if (v > maxC && v < 25000) maxC = v;
                }
                Matcher mh2 = PDF_COUNT_PAT_B.matcher(hs);
                while (mh2.find()) {
                    int v = Integer.parseInt(mh2.group(1));
                    if (v > maxC && v < 25000) maxC = v;
                }
                if (maxC > 0) return maxC;
            }
        } catch (Throwable ignored) { }
        return -1;
    }

    private static int getCachedPdfPageCount(Context ctx, String uriStr, long size, long modAt, ScanPageContext pageCtx) {
        if (ctx == null || uriStr == null || uriStr.isEmpty()) return -1;
        String key = uriStr + "|" + size + "|" + modAt;
        if (pageCtx != null) {
            Object hit = pageCtx.cached.get(key);
            if (hit instanceof Integer) return (Integer) hit;
            Integer pHit = pageCtx.pending.get(key);
            if (pHit != null) return pHit;
        }
        File directFile = null;
        try {
            Uri uri = Uri.parse(uriStr);
            if ("file".equalsIgnoreCase(uri.getScheme()) && uri.getPath() != null) {
                directFile = new File(uri.getPath());
            } else if ("com.kotob.pro.files".equalsIgnoreCase(uri.getAuthority())) {
                directFile = BookFileProvider.resolveFile(ctx, uri);
            }
        } catch (Throwable ignored) { }

        int pages = readPdfPageCountQuick(directFile);
        // Only run native PdfRenderer for small uncached local files within strict scan budget to avoid fresh-install stalls
        if (pages < 0 && pageCtx != null
                && pageCtx.nativeProbes < 20
                && System.currentTimeMillis() < pageCtx.deadlineMs
                && size > 1024 && size < 4_500_000L
                && (directFile != null || (uriStr.startsWith("content://media/")))) {
            pageCtx.nativeProbes++;
            ParcelFileDescriptor pfd = null;
            PdfRenderer renderer = null;
            try {
                if (directFile != null && directFile.exists() && directFile.canRead()) {
                    pfd = ParcelFileDescriptor.open(directFile, ParcelFileDescriptor.MODE_READ_ONLY);
                } else {
                    pfd = ctx.getContentResolver().openFileDescriptor(Uri.parse(uriStr), "r");
                }
                if (pfd != null) {
                    renderer = new PdfRenderer(pfd);
                    pages = renderer.getPageCount();
                }
            } catch (Throwable ignored) {
                pages = -1;
            } finally {
                try { if (renderer != null) renderer.close(); } catch (Throwable ignored) { }
                try { if (pfd != null) pfd.close(); } catch (Throwable ignored) { }
            }
        }
        if (pages >= 0 && pageCtx != null) {
            pageCtx.pending.put(key, pages);
        }
        return pages;
    }

    private static void addBookItem(Context ctx, JSONArray out, Set<String> seenUris, Set<String> seenKeys, String dedupKey,
                                    String uriStr, String fileName, long size, long modAt,
                                    String folderLabel, String origin, SharedPreferences readerPrefs, ScanPageContext pageCtx) {
        if (seenUris.contains(uriStr)) return;
        if (dedupKey != null && seenKeys.contains(dedupKey)) return;
        String ext = extractExt(fileName);
        int pageCount = 0;
        if ("device".equals(origin) && "pdf".equals(ext)) {
            int pc = getCachedPdfPageCount(ctx, uriStr, size, modAt, pageCtx);
            if (pc >= 0) {
                // Skip short auto-scanned non-book PDFs (< 10 pages); manually added ('picked') or Midad-downloaded files bypass this filter
                if (pc < 10) return;
                pageCount = pc;
            }
        }
        seenUris.add(uriStr);
        if (dedupKey != null) seenKeys.add(dedupKey);
        try {
            JSONObject o = new JSONObject();
            o.put("uri", uriStr);
            o.put("fileName", fileName);
            o.put("title", cleanBookTitle(fileName));
            o.put("format", ext);
            o.put("size", size);
            o.put("modifiedAt", modAt);
            o.put("folder", folderLabel);
            o.put("origin", origin);
            if (pageCount > 0) o.put("pageCount", pageCount);

            // Attach saved reading progress from ReaderActivity if any exists
            String bookKey = String.valueOf(uriStr.hashCode());
            int pIdx = readerPrefs.getInt("page_" + bookKey, 0);
            int chIdx = readerPrefs.getInt("chap_" + bookKey, 0);
            float scPct = readerPrefs.getFloat("scrollPct_" + bookKey, 0f);
            long lastReadAt = readerPrefs.getLong("lastReadAt_" + bookKey, 0L);
            if (lastReadAt == 0L && (pIdx > 0 || chIdx > 0 || scPct > 0.04f)) {
                lastReadAt = modAt;
            }
            if (pIdx > 0) {
                o.put("progressLabel", "توقفت عند صفحة " + (pIdx + 1));
            } else if (chIdx > 0 || scPct > 0.04f) {
                o.put("progressLabel", "توقفت عند فصل " + (chIdx + 1));
            }
            o.put("lastReadAt", lastReadAt);
            out.put(o);
        } catch (Exception ignored) { }
    }
}
