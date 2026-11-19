package com.kotob.pro;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;

/** Sends single or batch book download URLs directly into 1DM / 1DM+ / 1DM Lite. */
public final class OneDM {
    public static final String[] PACKAGES = {
            "idm.internet.download.manager.plus",
            "idm.internet.download.manager",
            "idm.internet.download.manager.adm.lite"
    };
    private static final String COMPONENT = "idm.internet.download.manager.Downloader";

    private OneDM() { }

    public static String installedPackage(Context ctx) {
        PackageManager pm = ctx.getPackageManager();
        for (String p : PACKAGES) {
            try {
                pm.getPackageInfo(p, 0);
                return p;
            } catch (Exception ignored) { }
        }
        return null;
    }

    public static boolean sendSingle(Context ctx, String url, String filename, String referer, String cookie) {
        if (url == null || url.isEmpty()) return false;
        Intent it = new Intent(Intent.ACTION_VIEW);
        it.setData(Uri.parse(url));
        if (filename != null && !filename.isEmpty()) {
            it.putExtra("extra_filename", filename);
            it.putExtra("title", filename);
            it.putExtra("url_list", new String[]{url});
            it.putExtra("url_list.filename", new String[]{filename});
        }
        Bundle headers = new Bundle();
        headers.putString("User-Agent", Http.userAgent);
        if (referer != null && !referer.isEmpty()) {
            it.putExtra("extra_referer", referer);
            headers.putString("Referer", referer);
        }
        if (cookie != null && !cookie.isEmpty()) {
            it.putExtra("extra_cookie", cookie);
            headers.putString("Cookie", cookie);
        }
        it.putExtra("extra_useragent", Http.userAgent);
        it.putExtra("extra_headers", headers);
        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        String preferred = installedPackage(ctx);
        if (preferred != null) {
            try {
                it.setComponent(new ComponentName(preferred, COMPONENT));
                ctx.startActivity(it);
                return true;
            } catch (Exception ignored) { }
        }
        for (String p : PACKAGES) {
            try {
                it.setComponent(new ComponentName(p, COMPONENT));
                ctx.startActivity(it);
                return true;
            } catch (Exception ignored) { }
        }
        return false;
    }
}
