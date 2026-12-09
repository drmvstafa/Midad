package com.kotob.pro;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.os.Build;
import android.os.Debug;

import java.io.BufferedReader;
import java.io.FileReader;
import java.security.MessageDigest;
import java.util.Locale;

/**
 * Runtime integrity, signing-certificate pinning, anti-debug and anti-hooking guard.
 */
final class AppGuard {
    private static volatile boolean verifiedQuick = false;

    static boolean quickCheck(Context ctx) {
        if (verifiedQuick) return true;
        return verifyAndGetCertSha256(ctx) != null;
    }

    static byte[] verifyAndGetCertSha256(Context ctx) {
        if (ctx == null) return null;
        try {
            if (!VaultConfig.pkg().equals(ctx.getPackageName())) return null;
            ApplicationInfo ai = ctx.getApplicationInfo();
            if (ai == null || (ai.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) return null;
            if (Debug.isDebuggerConnected() || Debug.waitingForDebugger()) return null;
            if (isTracerAttached() || hasHookArtifacts()) return null;

            byte[] matchedCert = matchSigningCert(ctx);
            if (matchedCert != null) verifiedQuick = true;
            return matchedCert;
        } catch (Throwable ignored) {
            return null;
        }
    }

    static boolean constantTimeEquals(byte[] a, byte[] b) {
        if (a == null || b == null || a.length != b.length) return false;
        int diff = 0;
        for (int i = 0; i < a.length; i++) diff |= (a[i] ^ b[i]);
        return diff == 0;
    }

    private static byte[] matchSigningCert(Context ctx) {
        try {
            PackageManager pm = ctx.getPackageManager();
            if (pm == null) return null;
            byte[] expected = VaultConfig.c();
            String alg = VaultConfig.sha256();
            Signature[] sigs = null;
            if (Build.VERSION.SDK_INT >= 28) {
                PackageInfo pi = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                if (pi != null && pi.signingInfo != null) {
                    SigningInfo si = pi.signingInfo;
                    sigs = si.hasMultipleSigners() ? si.getApkContentsSigners() : si.getSigningCertificateHistory();
                }
            } else {
                @SuppressWarnings("deprecation")
                PackageInfo pi = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNATURES);
                if (pi != null) {
                    @SuppressWarnings("deprecation")
                    Signature[] legacy = pi.signatures;
                    sigs = legacy;
                }
            }
            if (sigs == null || sigs.length == 0) return null;
            MessageDigest md = MessageDigest.getInstance(alg);
            for (Signature sig : sigs) {
                if (sig == null) continue;
                byte[] dig = md.digest(sig.toByteArray());
                md.reset();
                if (constantTimeEquals(dig, expected)) return dig;
            }
        } catch (Throwable ignored) { }
        return null;
    }

    static boolean verifyArchiveCert(Context ctx, java.io.File apkFile) {
        if (ctx == null || apkFile == null || !apkFile.isFile()) return false;
        try {
            PackageManager pm = ctx.getPackageManager();
            if (pm == null) return false;
            byte[] expected = VaultConfig.c();
            String alg = VaultConfig.sha256();
            String path = apkFile.getAbsolutePath();
            Signature[] sigs = null;
            PackageInfo pi = null;
            if (Build.VERSION.SDK_INT >= 28) {
                pi = pm.getPackageArchiveInfo(path, PackageManager.GET_SIGNING_CERTIFICATES);
                if (pi != null && pi.signingInfo != null) {
                    SigningInfo si = pi.signingInfo;
                    sigs = si.hasMultipleSigners() ? si.getApkContentsSigners() : si.getSigningCertificateHistory();
                }
            }
            if (pi == null || sigs == null || sigs.length == 0) {
                @SuppressWarnings("deprecation")
                PackageInfo legacyPi = pm.getPackageArchiveInfo(path, PackageManager.GET_SIGNATURES);
                if (legacyPi != null) {
                    pi = legacyPi;
                    @SuppressWarnings("deprecation")
                    Signature[] legacy = legacyPi.signatures;
                    sigs = legacy;
                }
            }
            if (pi == null || !VaultConfig.pkg().equals(pi.packageName)) return false;
            if (sigs == null || sigs.length == 0) return false;
            MessageDigest md = MessageDigest.getInstance(alg);
            for (Signature sig : sigs) {
                if (sig == null) continue;
                byte[] dig = md.digest(sig.toByteArray());
                md.reset();
                if (constantTimeEquals(dig, expected)) return true;
            }
        } catch (Throwable ignored) { }
        return false;
    }

    private static boolean isTracerAttached() {
        BufferedReader br = null;
        try {
            br = new BufferedReader(new FileReader(VaultConfig.stPath()));
            String tpKey = VaultConfig.trPid();
            String line;
            while ((line = br.readLine()) != null) {
                String low = line.toLowerCase(Locale.US).trim();
                if (low.startsWith(tpKey)) {
                    String num = low.substring(tpKey.length()).trim();
                    int pid = Integer.parseInt(num);
                    if (pid > 0) return true;
                    break;
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (br != null) try { br.close(); } catch (Throwable ignored) { }
        }
        return false;
    }

    private static boolean hasHookArtifacts() {
        String h1 = VaultConfig.hk1();
        String h2 = VaultConfig.hk2();
        String h3 = VaultConfig.hk3();
        String h4 = VaultConfig.hk4();
        String h5 = VaultConfig.hk5();
        String h6 = VaultConfig.hk6();

        StackTraceElement[] st = Thread.currentThread().getStackTrace();
        if (st != null) {
            for (StackTraceElement e : st) {
                String cn = e.getClassName().toLowerCase(Locale.US);
                if (cn.contains(h3) || cn.contains(h4) || cn.contains(h5) || cn.contains(h6) || cn.contains(h1)) {
                    return true;
                }
            }
        }
        BufferedReader br = null;
        try {
            br = new BufferedReader(new FileReader(VaultConfig.mpPath()));
            String line;
            while ((line = br.readLine()) != null) {
                String low = line.toLowerCase(Locale.US);
                if (low.contains(h1) || low.contains(h2) || low.contains(h3) || low.contains(h4) || low.contains(h5) || low.contains(h6)) {
                    return true;
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (br != null) try { br.close(); } catch (Throwable ignored) { }
        }
        return false;
    }
}
