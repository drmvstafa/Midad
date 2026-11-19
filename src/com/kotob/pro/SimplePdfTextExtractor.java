package com.kotob.pro;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.InflaterInputStream;

/**
 * Lightweight zero-dependency pure-Java PDF page text extractor for Midad Reader.
 * Supports uncompressed & FlateDecode streams, /ObjStm compressed objects,
 * /Pages tree ordering, /Font /ToUnicode CMaps (bfchar/bfrange), UTF-16BE,
 * WinAnsi/Latin strings, and NFKC Arabic presentation-form normalization.
 */
public final class SimplePdfTextExtractor {

    private final byte[] pdfBytes;
    private final Map<Integer, String> objBodies = new HashMap<>();
    private final Map<Integer, int[]> streamRanges = new HashMap<>();
    private final List<Integer> pageObjIds = new ArrayList<>();
    private final Map<Integer, Map<Integer, String>> toUnicodeCache = new HashMap<>();
    private boolean indexed = false;

    public SimplePdfTextExtractor(File pdfFile) throws IOException {
        this.pdfBytes = readAllBytes(pdfFile, 48 * 1024 * 1024);
    }

    public int getPageCount() {
        ensureIndexed();
        return pageObjIds.size();
    }

    public String extractPageText(int pageIndex) {
        ensureIndexed();
        if (pageIndex < 0 || pageIndex >= pageObjIds.size()) return "";
        int pageId = pageObjIds.get(pageIndex);
        String pageDict = getObjText(pageId);
        if (pageDict == null || pageDict.isEmpty()) return "";

        Map<String, Integer> fontMap = resolvePageFonts(pageId, pageDict);
        List<Integer> contentIds = extractRefs(pageDict, "/Contents");
        if (contentIds.isEmpty()) return "";

        StringBuilder pageText = new StringBuilder();
        for (int cid : contentIds) {
            byte[] stream = getDecompressedStream(cid);
            if (stream != null && stream.length > 0) {
                String decoded = parseContentStreamText(stream, fontMap);
                if (!decoded.isEmpty()) {
                    if (pageText.length() > 0) pageText.append('\n');
                    pageText.append(decoded);
                }
            }
        }
        String normalized = Normalizer.normalize(pageText.toString(), Normalizer.Form.NFKC);
        return normalized.replaceAll("[ \\t]{2,}", " ").replaceAll("\n{3,}", "\n\n").trim();
    }

    private synchronized void ensureIndexed() {
        if (indexed) return;
        indexed = true;
        String ascii = new String(pdfBytes, StandardCharsets.ISO_8859_1);
        Pattern objPat = Pattern.compile("(?m)(?:^|\\r|\\n)\\s*(\\d+)\\s+\\d+\\s+obj\\b");
        Matcher m = objPat.matcher(ascii);
        while (m.find()) {
            int id;
            try { id = Integer.parseInt(m.group(1)); } catch (Exception e) { continue; }
            int bodyStart = m.end();
            int endObj = ascii.indexOf("endobj", bodyStart);
            if (endObj < 0) endObj = Math.min(ascii.length(), bodyStart + 65536);

            int streamKw = indexOfStreamKeyword(ascii, bodyStart, endObj);
            if (streamKw >= 0) {
                String dict = ascii.substring(bodyStart, streamKw);
                objBodies.put(id, dict);
                int dataStart = streamKw + 6;
                if (dataStart < pdfBytes.length && pdfBytes[dataStart] == '\r') dataStart++;
                if (dataStart < pdfBytes.length && pdfBytes[dataStart] == '\n') dataStart++;
                int endStream = ascii.indexOf("endstream", dataStart);
                if (endStream > dataStart && endStream <= endObj) {
                    int dataEnd = endStream;
                    if (dataEnd > dataStart && pdfBytes[dataEnd - 1] == '\n') dataEnd--;
                    if (dataEnd > dataStart && pdfBytes[dataEnd - 1] == '\r') dataEnd--;
                    streamRanges.put(id, new int[]{dataStart, dataEnd});
                }
            } else {
                objBodies.put(id, ascii.substring(bodyStart, endObj));
            }
        }

        // Unpack PDF 1.5+ /ObjStm compressed objects so page/font dicts in streams resolve cleanly
        List<Integer> objStmIds = new ArrayList<>();
        for (Map.Entry<Integer, String> e : objBodies.entrySet()) {
            if (e.getValue().contains("/Type") && e.getValue().contains("/ObjStm")) {
                objStmIds.add(e.getKey());
            }
        }
        for (int sid : objStmIds) {
            unpackObjStm(sid);
        }

        // Locate Root Catalog -> Pages tree
        int rootPagesId = -1;
        int rootId = findRefInTail(ascii, "/Root");
        if (rootId > 0 && objBodies.containsKey(rootId)) {
            List<Integer> pRefs = extractRefs(objBodies.get(rootId), "/Pages");
            if (!pRefs.isEmpty()) rootPagesId = pRefs.get(0);
        }
        if (rootPagesId < 0) {
            for (Map.Entry<Integer, String> e : objBodies.entrySet()) {
                String b = e.getValue();
                if (b.contains("/Type") && b.contains("/Pages") && b.contains("/Kids") && !b.contains("/Parent")) {
                    rootPagesId = e.getKey();
                    break;
                }
            }
        }
        if (rootPagesId > 0) {
            collectPagesTree(rootPagesId, new HashMap<>());
        }
        if (pageObjIds.isEmpty()) {
            for (Map.Entry<Integer, String> e : objBodies.entrySet()) {
                String b = e.getValue();
                if (b.matches("(?s).*\\/Type\\s*\\/Page\\b(?!s).*")) {
                    pageObjIds.add(e.getKey());
                }
            }
        }
    }

    private void unpackObjStm(int sid) {
        try {
            String dict = objBodies.get(sid);
            int first = extractInt(dict, "/First", -1);
            int n = extractInt(dict, "/N", 0);
            byte[] raw = getDecompressedStream(sid);
            if (raw == null || first < 0 || n <= 0 || first >= raw.length) return;
            String hdr = new String(raw, 0, first, StandardCharsets.ISO_8859_1).trim();
            String[] nums = hdr.split("\\s+");
            for (int i = 0; i + 1 < nums.length && i / 2 < n; i += 2) {
                int objId = Integer.parseInt(nums[i]);
                int off = first + Integer.parseInt(nums[i + 1]);
                int nextOff = (i + 3 < nums.length) ? (first + Integer.parseInt(nums[i + 3])) : raw.length;
                if (off >= first && nextOff > off && nextOff <= raw.length) {
                    String body = new String(raw, off, nextOff - off, StandardCharsets.ISO_8859_1);
                    objBodies.putIfAbsent(objId, body);
                }
            }
        } catch (Exception ignored) { }
    }

    private void collectPagesTree(int nodeId, Map<Integer, Boolean> visited) {
        if (visited.containsKey(nodeId)) return;
        visited.put(nodeId, Boolean.TRUE);
        String body = objBodies.get(nodeId);
        if (body == null) return;
        List<Integer> kids = extractRefs(body, "/Kids");
        if (!kids.isEmpty() && body.contains("/Pages")) {
            for (int k : kids) collectPagesTree(k, visited);
        } else if (body.contains("/Contents") || body.matches("(?s).*\\/Type\\s*\\/Page\\b(?!s).*")) {
            pageObjIds.add(nodeId);
        }
    }

    private Map<String, Integer> resolvePageFonts(int pageId, String pageDict) {
        Map<String, Integer> fonts = new HashMap<>();
        String curDict = pageDict;
        for (int depth = 0; depth < 6 && curDict != null; depth++) {
            String resBlock = extractResourcesDict(curDict);
            if (resBlock != null) {
                String fontSub = extractSubDict(resBlock, "/Font");
                if (fontSub != null) {
                    Matcher fm = Pattern.compile("/([A-Za-z0-9_+.-]+)\\s+(\\d+)\\s+\\d+\\s+R").matcher(fontSub);
                    while (fm.find()) {
                        fonts.putIfAbsent("/" + fm.group(1), Integer.parseInt(fm.group(2)));
                    }
                }
            }
            List<Integer> parents = extractRefs(curDict, "/Parent");
            if (parents.isEmpty()) break;
            curDict = objBodies.get(parents.get(0));
        }
        return fonts;
    }

    private String extractResourcesDict(String dict) {
        List<Integer> resRefs = extractRefs(dict, "/Resources");
        if (!resRefs.isEmpty()) {
            String resolved = objBodies.get(resRefs.get(0));
            if (resolved != null) return resolved;
        }
        return extractSubDict(dict, "/Resources");
    }

    private Map<Integer, String> getToUnicodeMap(int fontObjId) {
        if (toUnicodeCache.containsKey(fontObjId)) return toUnicodeCache.get(fontObjId);
        Map<Integer, String> map = new HashMap<>();
        toUnicodeCache.put(fontObjId, map);
        String fontDict = objBodies.get(fontObjId);
        if (fontDict == null) return map;
        List<Integer> tu = extractRefs(fontDict, "/ToUnicode");
        if (tu.isEmpty()) return map;
        byte[] cmapBytes = getDecompressedStream(tu.get(0));
        if (cmapBytes == null || cmapBytes.length == 0) return map;
        String cmap = new String(cmapBytes, StandardCharsets.ISO_8859_1);

        Matcher bfc = Pattern.compile("beginbfchar(.*?)endbfchar", Pattern.DOTALL).matcher(cmap);
        while (bfc.find()) {
            Matcher pair = Pattern.compile("<([0-9A-Fa-f]+)>\\s*<([0-9A-Fa-f]+)>").matcher(bfc.group(1));
            while (pair.find()) {
                int code = parseHexInt(pair.group(1));
                String uni = decodeUtf16Hex(pair.group(2));
                if (!uni.isEmpty()) map.put(code, uni);
            }
        }

        Matcher bfr = Pattern.compile("beginbfrange(.*?)endbfrange", Pattern.DOTALL).matcher(cmap);
        while (bfr.find()) {
            String sec = bfr.group(1);
            Matcher r1 = Pattern.compile("<([0-9A-Fa-f]+)>\\s*<([0-9A-Fa-f]+)>\\s*<([0-9A-Fa-f]+)>").matcher(sec);
            while (r1.find()) {
                int s = parseHexInt(r1.group(1));
                int e = parseHexInt(r1.group(2));
                int dst = parseHexInt(r1.group(3));
                int span = Math.min(512, Math.max(0, e - s));
                for (int k = 0; k <= span; k++) {
                    map.put(s + k, String.valueOf((char) (dst + k)));
                }
            }
            Matcher r2 = Pattern.compile("<([0-9A-Fa-f]+)>\\s*<([0-9A-Fa-f]+)>\\s*\\[(.*?)\\]", Pattern.DOTALL).matcher(sec);
            while (r2.find()) {
                int s = parseHexInt(r2.group(1));
                Matcher vals = Pattern.compile("<([0-9A-Fa-f]+)>").matcher(r2.group(3));
                int k = 0;
                while (vals.find() && k < 512) {
                    String uni = decodeUtf16Hex(vals.group(1));
                    if (!uni.isEmpty()) map.put(s + k, uni);
                    k++;
                }
            }
        }
        return map;
    }

    private String parseContentStreamText(byte[] data, Map<String, Integer> fontMap) {
        String s = new String(data, StandardCharsets.ISO_8859_1);
        StringBuilder out = new StringBuilder();
        Map<Integer, String> curCMap = null;
        boolean curTwoByte = false;
        int len = s.length();
        int i = 0;
        String lastFont = "";
        while (i < len) {
            char ch = s.charAt(i);
            if (ch == '%') {
                int nl = s.indexOf('\n', i);
                i = nl < 0 ? len : nl + 1;
                continue;
            }
            if (ch == '/') {
                int j = i + 1;
                while (j < len && !isDelimiterOrSpace(s.charAt(j))) j++;
                String name = s.substring(i, j);
                if (fontMap.containsKey(name)) {
                    lastFont = name;
                }
                i = j;
                continue;
            }
            if (ch == 'T' && i + 1 < len) {
                char c2 = s.charAt(i + 1);
                if (c2 == 'f' && (i == 0 || isDelimiterOrSpace(s.charAt(i - 1))) && (i + 2 >= len || isDelimiterOrSpace(s.charAt(i + 2)))) {
                    Integer fid = fontMap.get(lastFont);
                    curCMap = fid != null ? getToUnicodeMap(fid) : null;
                    curTwoByte = curCMap != null && hasMultiByteKeys(curCMap);
                    i += 2;
                    continue;
                }
                if ((c2 == 'd' || c2 == 'D' || c2 == '*') && (i + 2 >= len || isDelimiterOrSpace(s.charAt(i + 2)))) {
                    if (out.length() > 0 && out.charAt(out.length() - 1) != '\n') out.append('\n');
                    i += 2;
                    continue;
                }
            }
            if (ch == '(') {
                int[] nextPos = new int[1];
                byte[] lit = readPdfLiteralBytes(s, i, nextPos);
                i = nextPos[0];
                int opEnd = skipWs(s, i);
                if (opEnd < len && (s.startsWith("Tj", opEnd) || s.charAt(opEnd) == '\'' || s.charAt(opEnd) == '"')) {
                    out.append(decodePdfBytes(lit, curCMap, curTwoByte));
                    if (s.charAt(opEnd) == '\'') out.append('\n');
                }
                continue;
            }
            if (ch == '<' && (i + 1 < len && s.charAt(i + 1) != '<')) {
                int close = s.indexOf('>', i + 1);
                if (close > i) {
                    byte[] hex = hexToBytes(s.substring(i + 1, close));
                    i = close + 1;
                    int opEnd = skipWs(s, i);
                    if (opEnd < len && (s.startsWith("Tj", opEnd) || s.charAt(opEnd) == '\'')) {
                        out.append(decodePdfBytes(hex, curCMap, curTwoByte));
                    }
                    continue;
                }
            }
            if (ch == '[') {
                int closeArr = findClosingBracket(s, i);
                String arrBody = s.substring(i + 1, closeArr);
                int opEnd = skipWs(s, closeArr + 1);
                if (opEnd < len && s.startsWith("TJ", opEnd)) {
                    out.append(decodeTJArray(arrBody, curCMap, curTwoByte));
                    i = opEnd + 2;
                    continue;
                }
                i = closeArr + 1;
                continue;
            }
            i++;
        }
        return out.toString();
    }

    private String decodeTJArray(String body, Map<Integer, String> cmap, boolean twoByte) {
        StringBuilder sb = new StringBuilder();
        int i = 0, n = body.length();
        while (i < n) {
            char c = body.charAt(i);
            if (c == '(') {
                int[] nxt = new int[1];
                byte[] b = readPdfLiteralBytes(body, i, nxt);
                sb.append(decodePdfBytes(b, cmap, twoByte));
                i = nxt[0];
            } else if (c == '<') {
                int cl = body.indexOf('>', i + 1);
                if (cl > i) {
                    sb.append(decodePdfBytes(hexToBytes(body.substring(i + 1, cl)), cmap, twoByte));
                    i = cl + 1;
                } else i++;
            } else if (c == '-' || Character.isDigit(c)) {
                int j = i + 1;
                while (j < n && (Character.isDigit(body.charAt(j)) || body.charAt(j) == '.')) j++;
                try {
                    double kern = Double.parseDouble(body.substring(i, j));
                    if (kern <= -140 && sb.length() > 0 && sb.charAt(sb.length() - 1) != ' ') sb.append(' ');
                } catch (Exception ignored) { }
                i = j;
            } else {
                i++;
            }
        }
        return sb.toString();
    }

    private static String decodePdfBytes(byte[] raw, Map<Integer, String> cmap, boolean twoByte) {
        if (raw == null || raw.length == 0) return "";
        if (raw.length >= 2 && (raw[0] & 0xFF) == 0xFE && (raw[1] & 0xFF) == 0xFF) {
            return new String(raw, 2, raw.length - 2, StandardCharsets.UTF_16BE);
        }
        if (cmap != null && !cmap.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            if (twoByte && raw.length % 2 == 0) {
                for (int i = 0; i + 1 < raw.length; i += 2) {
                    int code = ((raw[i] & 0xFF) << 8) | (raw[i + 1] & 0xFF);
                    String mapped = cmap.get(code);
                    sb.append(mapped != null ? mapped : "");
                }
                if (sb.length() > 0) return sb.toString();
            }
            sb.setLength(0);
            for (byte b : raw) {
                int code = b & 0xFF;
                String mapped = cmap.get(code);
                sb.append(mapped != null ? mapped : (code >= 32 && code < 127 ? String.valueOf((char) code) : ""));
            }
            if (sb.length() > 0) return sb.toString();
        }
        StringBuilder fb = new StringBuilder(raw.length);
        for (byte b : raw) {
            int v = b & 0xFF;
            if (v >= 32 && v <= 255) fb.append((char) v);
        }
        return fb.toString();
    }

    private static boolean hasMultiByteKeys(Map<Integer, String> m) {
        for (int k : m.keySet()) if (k > 255) return true;
        return false;
    }

    private byte[] getDecompressedStream(int objId) {
        int[] range = streamRanges.get(objId);
        String dict = objBodies.get(objId);
        if (range == null || dict == null) return null;
        int len = range[1] - range[0];
        if (len <= 0 || len > 16 * 1024 * 1024) return null;
        byte[] slice = new byte[len];
        System.arraycopy(pdfBytes, range[0], slice, 0, len);
        if (dict.contains("/FlateDecode")) {
            try (InflaterInputStream iis = new InflaterInputStream(new ByteArrayInputStream(slice));
                 ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                byte[] buf = new byte[4096];
                int n;
                while ((n = iis.read(buf)) > 0) {
                    bos.write(buf, 0, n);
                    if (bos.size() > 16 * 1024 * 1024) break;
                }
                return bos.toByteArray();
            } catch (Exception e) {
                return null;
            }
        }
        return slice;
    }

    private String getObjText(int id) { return objBodies.get(id); }

    private static List<Integer> extractRefs(String dict, String key) {
        List<Integer> out = new ArrayList<>();
        if (dict == null) return out;
        int idx = dict.indexOf(key);
        if (idx < 0) return out;
        int pos = skipWs(dict, idx + key.length());
        if (pos >= dict.length()) return out;
        if (dict.charAt(pos) == '[') {
            int cl = findClosingBracket(dict, pos);
            Matcher m = Pattern.compile("(\\d+)\\s+\\d+\\s+R").matcher(dict.substring(pos + 1, cl));
            while (m.find()) out.add(Integer.parseInt(m.group(1)));
        } else {
            Matcher m = Pattern.compile("^(\\d+)\\s+\\d+\\s+R").matcher(dict.substring(pos, Math.min(dict.length(), pos + 32)));
            if (m.find()) out.add(Integer.parseInt(m.group(1)));
        }
        return out;
    }

    private static int findRefInTail(String ascii, String key) {
        int start = Math.max(0, ascii.length() - 8192);
        Matcher m = Pattern.compile(Pattern.quote(key) + "\\s+(\\d+)\\s+\\d+\\s+R").matcher(ascii.substring(start));
        int ans = -1;
        while (m.find()) ans = Integer.parseInt(m.group(1));
        return ans;
    }

    private static int extractInt(String dict, String key, int fb) {
        if (dict == null) return fb;
        Matcher m = Pattern.compile(Pattern.quote(key) + "\\s+(\\d+)").matcher(dict);
        return m.find() ? Integer.parseInt(m.group(1)) : fb;
    }

    private static String extractSubDict(String dict, String key) {
        if (dict == null) return null;
        int idx = dict.indexOf(key);
        if (idx < 0) return null;
        int start = dict.indexOf("<<", idx);
        if (start < 0 || start - idx > 20) return null;
        int depth = 0, i = start, n = dict.length();
        while (i < n - 1) {
            if (dict.charAt(i) == '<' && dict.charAt(i + 1) == '<') { depth++; i += 2; }
            else if (dict.charAt(i) == '>' && dict.charAt(i + 1) == '>') { depth--; i += 2; if (depth <= 0) return dict.substring(start, i); }
            else i++;
        }
        return null;
    }

    private static int indexOfStreamKeyword(String ascii, int from, int to) {
        int pos = ascii.indexOf("stream", from);
        while (pos >= 0 && pos < to) {
            boolean beforeOk = pos == 0 || isDelimiterOrSpace(ascii.charAt(pos - 1));
            int after = pos + 6;
            boolean afterOk = after < ascii.length() && (ascii.charAt(after) == '\r' || ascii.charAt(after) == '\n');
            if (beforeOk && afterOk) return pos;
            pos = ascii.indexOf("stream", pos + 6);
        }
        return -1;
    }

    private static byte[] readPdfLiteralBytes(String s, int openIdx, int[] nextPosOut) {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        int depth = 1, i = openIdx + 1, n = s.length();
        while (i < n && depth > 0) {
            char c = s.charAt(i++);
            if (c == '\\' && i < n) {
                char e = s.charAt(i++);
                if (e == 'n') bos.write('\n');
                else if (e == 'r') bos.write('\r');
                else if (e == 't') bos.write('\t');
                else if (e == 'b') bos.write('\b');
                else if (e == 'f') bos.write('\f');
                else if (e >= '0' && e <= '7') {
                    int oct = e - '0';
                    if (i < n && s.charAt(i) >= '0' && s.charAt(i) <= '7') oct = (oct << 3) | (s.charAt(i++) - '0');
                    if (i < n && s.charAt(i) >= '0' && s.charAt(i) <= '7') oct = (oct << 3) | (s.charAt(i++) - '0');
                    bos.write(oct & 0xFF);
                } else bos.write(e & 0xFF);
            } else if (c == '(') {
                depth++;
                bos.write('(');
            } else if (c == ')') {
                depth--;
                if (depth > 0) bos.write(')');
            } else {
                bos.write(c & 0xFF);
            }
        }
        nextPosOut[0] = i;
        return bos.toByteArray();
    }

    private static int findClosingBracket(String s, int openIdx) {
        int i = openIdx + 1, n = s.length(), inLit = 0;
        while (i < n) {
            char c = s.charAt(i++);
            if (c == '\\' && inLit > 0) { i++; continue; }
            if (c == '(') inLit++;
            else if (c == ')' && inLit > 0) inLit--;
            else if (c == ']' && inLit == 0) return i - 1;
        }
        return n;
    }

    private static byte[] hexToBytes(String hex) {
        String clean = hex.replaceAll("\\s+", "");
        if (clean.length() % 2 == 1) clean += "0";
        byte[] out = new byte[clean.length() / 2];
        for (int i = 0; i < out.length; i++) {
            try { out[i] = (byte) Integer.parseInt(clean.substring(i * 2, i * 2 + 2), 16); }
            catch (Exception ignored) { }
        }
        return out;
    }

    private static int parseHexInt(String h) {
        try { return Integer.parseInt(h.trim(), 16); } catch (Exception e) { return 0; }
    }

    private static String decodeUtf16Hex(String hex) {
        byte[] b = hexToBytes(hex);
        if (b.length == 0) return "";
        if (b.length >= 2) return new String(b, StandardCharsets.UTF_16BE);
        return String.valueOf((char) (b[0] & 0xFF));
    }

    private static boolean isDelimiterOrSpace(char c) {
        return c <= ' ' || c == '/' || c == '<' || c == '>' || c == '[' || c == ']' || c == '(' || c == ')';
    }

    private static int skipWs(String s, int i) {
        while (i < s.length() && s.charAt(i) <= ' ') i++;
        return i;
    }

    private static byte[] readAllBytes(File f, int maxBytes) throws IOException {
        try (InputStream in = new FileInputStream(f);
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bos.write(buf, 0, n);
                if (bos.size() >= maxBytes) break;
            }
            return bos.toByteArray();
        }
    }
}
