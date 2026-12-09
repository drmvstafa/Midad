package com.kotob.pro;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.util.Base64;

import java.io.File;
import java.io.FileNotFoundException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Lightweight zero-dependency ContentProvider so downloaded and device-scanned books
 * open safely in external PDF/EPUB reader apps without FileUriExposedException.
 */
public class BookFileProvider extends ContentProvider {
    public static final String AUTHORITY = "com.kotob.pro.files";

    public static Uri uriFor(File file) {
        try {
            File extRoot = Environment.getExternalStorageDirectory();
            String canFile = file.getCanonicalPath();
            String canRoot = extRoot != null ? extRoot.getCanonicalPath() : "";
            if (!canRoot.isEmpty() && canFile.startsWith(canRoot + File.separator)) {
                String rel = canFile.substring(canRoot.length() + 1);
                String enc = Base64.encodeToString(rel.getBytes(StandardCharsets.UTF_8), Base64.URL_SAFE | Base64.NO_WRAP);
                return new Uri.Builder()
                        .scheme("content")
                        .authority(AUTHORITY)
                        .appendPath("ext")
                        .appendPath(enc)
                        .appendPath(file.getName())
                        .build();
            }
        } catch (Exception ignored) { }
        return new Uri.Builder()
                .scheme("content")
                .authority(AUTHORITY)
                .appendPath("books")
                .appendPath(file.getName())
                .build();
    }

    public static Uri uriForCacheShare(android.content.Context ctx, File file) {
        return new Uri.Builder()
                .scheme("content")
                .authority(AUTHORITY)
                .appendPath("share")
                .appendPath(file.getName())
                .build();
    }

    static File resolveFile(Uri uri) {
        return resolveFile(null, uri);
    }

    static File resolveFile(android.content.Context ctx, Uri uri) {
        if (uri == null) return null;
        List<String> segs = uri.getPathSegments();
        if (segs != null && segs.size() >= 2 && "share".equals(segs.get(0)) && ctx != null) {
            String name = segs.get(1);
            if (name == null || name.contains("/") || name.contains("..")) return null;
            File dir = new File(ctx.getCacheDir(), "share");
            return new File(dir, name);
        }
        if (segs != null && segs.size() >= 2 && "ext".equals(segs.get(0))) {
            try {
                String rel = new String(Base64.decode(segs.get(1), Base64.URL_SAFE), StandardCharsets.UTF_8);
                if (rel.contains("..")) return null;
                File extRoot = Environment.getExternalStorageDirectory();
                File target = new File(extRoot, rel);
                if (target.getCanonicalPath().startsWith(extRoot.getCanonicalPath() + File.separator)) {
                    return target;
                }
            } catch (Exception ignored) { }
            return null;
        }
        String name = uri.getLastPathSegment();
        if (name == null || name.contains("/") || name.contains("..")) return null;
        return new File(BookStorage.legacyFolder(), name);
    }

    private File resolve(Uri uri) {
        return resolveFile(getContext(), uri);
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public String getType(Uri uri) {
        String n = uri != null ? String.valueOf(uri.getLastPathSegment()).toLowerCase() : "";
        if (n.endsWith(".apk")) return "application/vnd.android.package-archive";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".webp")) return "image/webp";
        return BookStorage.mimeForName(n);
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = resolve(uri);
        if (f == null || !f.exists()) throw new FileNotFoundException("Book not found");
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        File f = resolve(uri);
        String[] cols = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor mc = new MatrixCursor(cols, 1);
        if (f != null && f.exists()) {
            Object[] row = new Object[cols.length];
            for (int i = 0; i < cols.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) row[i] = f.getName();
                else if (OpenableColumns.SIZE.equals(cols[i])) row[i] = f.length();
            }
            mc.addRow(row);
        }
        return mc;
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) { return null; }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) { return 0; }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) { return 0; }
}
