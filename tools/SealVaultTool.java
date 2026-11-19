import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.cert.Certificate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.zip.Deflater;
import java.util.zip.DeflaterOutputStream;

public class SealVaultTool {
    public static void main(String[] args) throws Exception {
        if (args.length < 6) {
            System.err.println("Usage: SealVaultTool <keystore.jks> <storePass> <alias> <assetsStageDir> <outVaultFile> <outConfigJava>");
            System.exit(1);
        }
        File ksFile = new File(args[0]);
        char[] pass = args[1].toCharArray();
        String alias = args[2];
        File assetsStage = new File(args[3]);
        File outVault = new File(args[4]);
        File outCfgJava = new File(args[5]);

        KeyStore ks = KeyStore.getInstance("JKS");
        try (FileInputStream fis = new FileInputStream(ksFile)) {
            ks.load(fis, pass);
        }
        Certificate cert = ks.getCertificate(alias);
        if (cert == null) throw new IllegalStateException("Certificate alias not found: " + alias);
        byte[] certSha256 = sha256(cert.getEncoded());

        // Walk staged assets (www/...) into sorted deterministic archive
        List<File> files = new ArrayList<>();
        collectFiles(assetsStage, files);
        Collections.sort(files, (a, b) -> a.getAbsolutePath().compareTo(b.getAbsolutePath()));

        ByteArrayOutputStream rawBa = new ByteArrayOutputStream();
        try (DeflaterOutputStream def = new DeflaterOutputStream(rawBa, new Deflater(Deflater.BEST_COMPRESSION));
             DataOutputStream dos = new DataOutputStream(def)) {
            dos.writeInt(0x4D445631); // MDV1
            dos.writeInt(files.size());
            String basePrefix = assetsStage.getAbsolutePath();
            if (!basePrefix.endsWith(File.separator)) basePrefix += File.separator;
            for (File f : files) {
                String rel = f.getAbsolutePath().substring(basePrefix.length()).replace('\\', '/');
                byte[] pathBytes = rel.getBytes(StandardCharsets.UTF_8);
                byte[] data = readAll(f);
                dos.writeShort(pathBytes.length);
                dos.write(pathBytes);
                dos.writeInt(data.length);
                dos.write(data);
            }
            dos.flush();
        }
        byte[] compressedArchive = rawBa.toByteArray();

        SecureRandom rng = new SecureRandom();
        byte[] saltA = new byte[32];
        byte[] iv = new byte[12];
        byte[] xorMask = new byte[64];
        rng.nextBytes(saltA);
        rng.nextBytes(iv);
        rng.nextBytes(xorMask);

        byte[] vaultTag = "MidadCoreVault".getBytes(StandardCharsets.UTF_8);
        byte[] aadBytes = "com.kotob.pro|v1".getBytes(StandardCharsets.UTF_8);
        byte[] masterKey = deriveMasterKey(certSha256, vaultTag, saltA);

        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(masterKey, "AES"), new GCMParameterSpec(128, iv));
        c.updateAAD(aadBytes);
        byte[] encrypted = c.doFinal(compressedArchive);

        outVault.getParentFile().mkdirs();
        ByteArrayOutputStream vaultOut = new ByteArrayOutputStream();
        vaultOut.write(new byte[]{'M', 'D', 'V', '1'});
        vaultOut.write(iv);
        vaultOut.write(encrypted);
        byte[] finalVaultBytes = vaultOut.toByteArray();
        try (FileOutputStream fos = new FileOutputStream(outVault)) {
            fos.write(finalVaultBytes);
        }
        byte[] vaultSha256 = sha256(finalVaultBytes);

        // Emit randomized obfuscated VaultConfig.java
        outCfgJava.getParentFile().mkdirs();
        StringBuilder sb = new StringBuilder();
        sb.append("package com.kotob.pro;\n\n");
        sb.append("final class VaultConfig {\n");
        sb.append("    private static final byte[] MK = ").append(toByteArrayLit(xorMask)).append(";\n");
        emitMaskedBytes(sb, "C", certSha256, xorMask, rng.nextInt(255) + 1);
        emitMaskedBytes(sb, "V", vaultSha256, xorMask, rng.nextInt(255) + 1);
        emitMaskedBytes(sb, "S", saltA, xorMask, rng.nextInt(255) + 1);
        emitMaskedStr(sb, "aesGcm", "AES/GCM/NoPadding", xorMask, rng);
        emitMaskedStr(sb, "aesAlg", "AES", xorMask, rng);
        emitMaskedStr(sb, "sha256", "SHA-256", xorMask, rng);
        emitMaskedStr(sb, "assetName", "k_res.bin", xorMask, rng);
        emitMaskedStr(sb, "pkg", "com.kotob.pro", xorMask, rng);
        emitMaskedStr(sb, "aad", "com.kotob.pro|v1", xorMask, rng);
        emitMaskedStr(sb, "tag", "MidadCoreVault", xorMask, rng);
        emitMaskedStr(sb, "stPath", "/proc/self/status", xorMask, rng);
        emitMaskedStr(sb, "mpPath", "/proc/self/maps", xorMask, rng);
        emitMaskedStr(sb, "trPid", "tracerpid:", xorMask, rng);
        emitMaskedStr(sb, "hk1", "frida", xorMask, rng);
        emitMaskedStr(sb, "hk2", "gum-js-loop", xorMask, rng);
        emitMaskedStr(sb, "hk3", "xposed", xorMask, rng);
        emitMaskedStr(sb, "hk4", "lsposed", xorMask, rng);
        emitMaskedStr(sb, "hk5", "edxposed", xorMask, rng);
        emitMaskedStr(sb, "hk6", "substrate", xorMask, rng);
        sb.append("    static byte[] d(byte[] e, int s) {\n");
        sb.append("        byte[] o = new byte[e.length];\n");
        sb.append("        for (int i = 0; i < e.length; i++) {\n");
        sb.append("            o[i] = (byte) ((e[i] ^ MK[(i + s) % MK.length] ^ ((i * 37 + s * 13) & 0xFF)) & 0xFF);\n");
        sb.append("        }\n");
        sb.append("        return o;\n");
        sb.append("    }\n");
        sb.append("    static String ds(byte[] e, int s) { return new String(d(e, s), java.nio.charset.StandardCharsets.UTF_8); }\n");
        sb.append("}\n");

        try (FileOutputStream fos = new FileOutputStream(outCfgJava)) {
            fos.write(sb.toString().getBytes(StandardCharsets.UTF_8));
        }
        System.out.println("SEALED_VAULT_OK bytes=" + finalVaultBytes.length + " files=" + files.size());
    }

    private static void emitMaskedBytes(StringBuilder sb, String name, byte[] raw, byte[] mask, int seed) {
        byte[] enc = encode(raw, mask, seed);
        sb.append("    private static final byte[] ").append(name).append("_D = ").append(toByteArrayLit(enc)).append(";\n");
        sb.append("    static byte[] ").append(name.toLowerCase()).append("() { return d(").append(name).append("_D, ").append(seed).append("); }\n");
    }

    private static void emitMaskedStr(StringBuilder sb, String name, String val, byte[] mask, SecureRandom rng) {
        int seed = rng.nextInt(250) + 1;
        byte[] enc = encode(val.getBytes(StandardCharsets.UTF_8), mask, seed);
        sb.append("    private static final byte[] K_").append(name).append(" = ").append(toByteArrayLit(enc)).append(";\n");
        sb.append("    static String ").append(name).append("() { return ds(K_").append(name).append(", ").append(seed).append("); }\n");
    }

    private static byte[] encode(byte[] raw, byte[] mask, int s) {
        byte[] o = new byte[raw.length];
        for (int i = 0; i < raw.length; i++) {
            o[i] = (byte) ((raw[i] ^ mask[(i + s) % mask.length] ^ ((i * 37 + s * 13) & 0xFF)) & 0xFF);
        }
        return o;
    }

    private static String toByteArrayLit(byte[] arr) {
        StringBuilder sb = new StringBuilder("new byte[]{");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(',');
            sb.append((int) arr[i]);
        }
        sb.append('}');
        return sb.toString();
    }

    private static byte[] deriveMasterKey(byte[] certSha, byte[] tag, byte[] salt) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        md.update(certSha);
        md.update(tag);
        md.update(salt);
        return md.digest();
    }

    private static byte[] sha256(byte[] b) throws Exception {
        return MessageDigest.getInstance("SHA-256").digest(b);
    }

    private static void collectFiles(File dir, List<File> out) {
        File[] list = dir.listFiles();
        if (list == null) return;
        for (File f : list) {
            if (f.isDirectory()) collectFiles(f, out);
            else if (f.isFile()) out.add(f);
        }
    }

    private static byte[] readAll(File f) throws Exception {
        try (FileInputStream fis = new FileInputStream(f);
             ByteArrayOutputStream ba = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = fis.read(buf)) > 0) ba.write(buf, 0, n);
            return ba.toByteArray();
        }
    }
}
