package com.kotob.pro;

import android.content.Context;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.zip.InflaterInputStream;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * In-memory AES-256-GCM encrypted Web asset store keyed dynamically by the verified release signature.
 * Assets never touch disk unencrypted and fail closed if the APK signature or bundle digest is altered.
 */
final class VaultStore {
    private static final Map<String, byte[]> CACHE = new ConcurrentHashMap<>();
    private static volatile boolean initialized = false;
    private static volatile boolean unlocked = false;

    static synchronized boolean init(Context ctx) {
        if (initialized) return unlocked && AppGuard.quickCheck(ctx);
        initialized = true;
        unlocked = false;
        try {
            byte[] certSha = AppGuard.verifyAndGetCertSha256(ctx);
            if (certSha == null) return false;

            byte[] vaultBytes = readAsset(ctx, VaultConfig.assetName());
            if (vaultBytes == null || vaultBytes.length < 24) return false;

            MessageDigest md = MessageDigest.getInstance(VaultConfig.sha256());
            byte[] liveVaultSha = md.digest(vaultBytes);
            if (!AppGuard.constantTimeEquals(liveVaultSha, VaultConfig.v())) return false;

            if (vaultBytes[0] != 'M' || vaultBytes[1] != 'D' || vaultBytes[2] != 'V' || vaultBytes[3] != '1') {
                return false;
            }
            byte[] iv = new byte[12];
            System.arraycopy(vaultBytes, 4, iv, 0, 12);
            int encLen = vaultBytes.length - 16;
            if (encLen <= 16) return false;

            md.reset();
            md.update(certSha);
            md.update(VaultConfig.tag().getBytes(StandardCharsets.UTF_8));
            md.update(VaultConfig.s());
            byte[] masterKey = md.digest();

            Cipher cipher = Cipher.getInstance(VaultConfig.aesGcm());
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(masterKey, VaultConfig.aesAlg()), new GCMParameterSpec(128, iv));
            cipher.updateAAD(VaultConfig.aad().getBytes(StandardCharsets.UTF_8));
            byte[] compressed = cipher.doFinal(vaultBytes, 16, encLen);

            try (InflaterInputStream iis = new InflaterInputStream(new ByteArrayInputStream(compressed));
                 DataInputStream dis = new DataInputStream(iis)) {
                int magic = dis.readInt();
                if (magic != 0x4D445631) return false;
                int count = dis.readInt();
                if (count <= 0 || count > 512) return false;
                for (int i = 0; i < count; i++) {
                    int plen = dis.readUnsignedShort();
                    byte[] pBytes = new byte[plen];
                    dis.readFully(pBytes);
                    int dlen = dis.readInt();
                    if (dlen < 0 || dlen > 32 * 1024 * 1024) return false;
                    byte[] data = new byte[dlen];
                    dis.readFully(data);
                    String key = new String(pBytes, StandardCharsets.UTF_8);
                    CACHE.put(key, data);
                }
            }
            unlocked = !CACHE.isEmpty();
            return unlocked;
        } catch (Throwable ignored) {
            CACHE.clear();
            unlocked = false;
            return false;
        }
    }

    static byte[] getAsset(String url) {
        if (!unlocked || url == null) return null;
        String p = url;
        int q = p.indexOf('?');
        if (q >= 0) p = p.substring(0, q);
        int h = p.indexOf('#');
        if (h >= 0) p = p.substring(0, h);
        String prefix = "file:///android_asset/";
        if (p.startsWith(prefix)) p = p.substring(prefix.length());
        while (p.startsWith("/")) p = p.substring(1);
        return CACHE.get(p);
    }

    private static byte[] readAsset(Context ctx, String name) {
        try (InputStream is = ctx.getAssets().open(name);
             ByteArrayOutputStream ba = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = is.read(buf)) > 0) ba.write(buf, 0, n);
            return ba.toByteArray();
        } catch (Throwable ignored) {
            return null;
        }
    }
}
