package com.kotob.pro;

import android.webkit.CookieManager;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.zip.GZIPInputStream;
import java.util.zip.InflaterInputStream;

/**
 * Reliable HTTP helper supporting manual cross-scheme redirect chasing, CookieManager sync,
 * custom headers JSON, GET/POST requests, and gzip/deflate decoding.
 */
public final class Http {
    static {
        try {
            System.setProperty("http.keepAlive", "true");
            System.setProperty("http.maxConnections", "24");
        } catch (Throwable ignored) { }
    }

    public static volatile String userAgent =
            "Mozilla/5.0 (Linux; Android 14; Tablet) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

    private Http() { }

    public static class Resp {
        public int code;
        public String finalUrl = "";
        public String contentType = "";
        public String body = "";
    }

    public static Resp request(String method, String url, String payload, String headersJson) throws IOException {
        JSONObject extra = null;
        if (headersJson != null && !headersJson.isEmpty()) {
            try { extra = new JSONObject(headersJson); } catch (Exception ignored) { }
        }
        String currentUrl = url;
        String currentMethod = (method == null || method.isEmpty()) ? "GET" : method.toUpperCase();
        String currentPayload = payload;
        IOException lastErr = null;
        int ioRetries = 0;

        for (int hop = 0; hop < 7; hop++) {
            HttpURLConnection c = null;
            try {
                c = open(currentMethod, currentUrl, currentPayload, extra);
                int code = c.getResponseCode();
                saveResponseCookies(currentUrl, c.getHeaderFields());

                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                    String loc = c.getHeaderField("Location");
                    if (loc != null && !loc.isEmpty()) {
                        currentUrl = new URL(new URL(currentUrl), loc).toString();
                        if (code == 301 || code == 302 || code == 303) {
                            currentMethod = "GET";
                            currentPayload = null;
                        }
                        continue;
                    }
                }

                Resp r = new Resp();
                r.code = code;
                r.finalUrl = currentUrl;
                r.contentType = c.getContentType() != null ? c.getContentType() : "";

                InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                in = wrapEncoding(in, c.getContentEncoding());
                byte[] raw = in == null ? new byte[0] : readBytes(in, 4 * 1024 * 1024);
                r.body = decodeText(raw, r.contentType);
                return r;
            } catch (IOException e) {
                lastErr = e;
                // Fail fast on DNS errors and cap transient socket retries to 1 so dead hosts never stall searches
                if (e instanceof java.net.UnknownHostException || ++ioRetries > 1) {
                    throw e;
                }
                try { Thread.sleep(100); } catch (InterruptedException ignored) { }
            } finally {
                if (c != null) c.disconnect();
            }
        }
        throw lastErr != null ? lastErr : new IOException("HTTP request failed");
    }

    public static HttpURLConnection openForStream(String url, String headersJson) throws IOException {
        JSONObject extra = null;
        if (headersJson != null && !headersJson.isEmpty()) {
            try { extra = new JSONObject(headersJson); } catch (Exception ignored) { }
        }
        if (extra == null) extra = new JSONObject();
        if (!extra.has("Accept-Encoding")) {
            try { extra.put("Accept-Encoding", "identity"); } catch (Exception ignored) { }
        }
        String cur = url;
        for (int hop = 0; hop < 7; hop++) {
            HttpURLConnection c = open("GET", cur, null, extra);
            c.setConnectTimeout(5000);
            c.setReadTimeout(14000);
            int code = c.getResponseCode();
            saveResponseCookies(cur, c.getHeaderFields());
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                if (loc != null && !loc.isEmpty()) {
                    cur = new URL(new URL(cur), loc).toString();
                    continue;
                }
            }
            return c;
        }
        throw new IOException("Too many redirects");
    }

    private static HttpURLConnection open(String method, String url, String payload, JSONObject extra) throws IOException {
        URL u = new URL(url);
        HttpURLConnection c = (HttpURLConnection) u.openConnection();
        c.setRequestMethod(method);
        c.setConnectTimeout(3500);
        c.setReadTimeout(6500);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent", userAgent);
        c.setRequestProperty("Accept", "application/json,text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8");
        c.setRequestProperty("Accept-Language", "ar,en-US;q=0.9,en;q=0.8");
        c.setRequestProperty("Accept-Encoding", "gzip, deflate");
        c.setRequestProperty("Connection", "keep-alive");

        String ck = safeGetCookie(url);
        String extraCk = "";
        boolean hasContentType = false;
        if (extra != null) {
            Iterator<String> keys = extra.keys();
            while (keys.hasNext()) {
                String k = keys.next();
                String v = extra.optString(k, "");
                if (!k.isEmpty() && !v.isEmpty()) {
                    if ("cookie".equalsIgnoreCase(k)) {
                        extraCk = v;
                        continue;
                    }
                    c.setRequestProperty(k, v);
                    if ("content-type".equalsIgnoreCase(k)) hasContentType = true;
                }
            }
        }
        String mergedCookie = mergeCookies(ck, extraCk);
        if (!mergedCookie.isEmpty()) {
            c.setRequestProperty("Cookie", mergedCookie);
        }

        if ("POST".equals(method) && payload != null) {
            c.setDoOutput(true);
            if (!hasContentType) {
                c.setRequestProperty("Content-Type",
                        payload.trim().startsWith("{") ? "application/json; charset=UTF-8" : "application/x-www-form-urlencoded; charset=UTF-8");
            }
            byte[] bytes = payload.getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = c.getOutputStream()) {
                os.write(bytes);
            }
        }
        return c;
    }

    public static String safeGetCookie(String url) {
        try {
            return CookieManager.getInstance().getCookie(url);
        } catch (Throwable t) {
            return "";
        }
    }

    public static void saveResponseCookies(String url, Map<String, List<String>> hdrs) {
        if (hdrs == null) return;
        try {
            CookieManager cm = CookieManager.getInstance();
            for (Map.Entry<String, List<String>> e : hdrs.entrySet()) {
                if (e.getKey() != null && "set-cookie".equalsIgnoreCase(e.getKey()) && e.getValue() != null) {
                    for (String v : e.getValue()) {
                        cm.setCookie(url, v);
                    }
                }
            }
        } catch (Throwable ignored) { }
    }

    private static String mergeCookies(String a, String b) {
        String s1 = a == null ? "" : a.trim();
        String s2 = b == null ? "" : b.trim();
        if (s1.isEmpty()) return s2;
        if (s2.isEmpty()) return s1;
        java.util.LinkedHashMap<String, String> map = new java.util.LinkedHashMap<>();
        for (String src : new String[]{s1, s2}) {
            for (String part : src.split(";")) {
                String p = part.trim();
                int eq = p.indexOf('=');
                if (eq > 0) map.put(p.substring(0, eq).trim(), p);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (String val : map.values()) {
            if (sb.length() > 0) sb.append("; ");
            sb.append(val);
        }
        return sb.toString();
    }

    private static InputStream wrapEncoding(InputStream in, String enc) throws IOException {
        if (in == null || enc == null) return in;
        if ("gzip".equalsIgnoreCase(enc)) return new GZIPInputStream(in);
        if ("deflate".equalsIgnoreCase(enc)) return new InflaterInputStream(in);
        return in;
    }

    public static byte[] readBytes(InputStream in, int maxBytes) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        int total = 0;
        while ((n = in.read(buf)) != -1) {
            out.write(buf, 0, n);
            total += n;
            if (maxBytes > 0 && total >= maxBytes) break;
        }
        return out.toByteArray();
    }

    public static String readAll(InputStream in) throws IOException {
        return new String(readBytes(in, 0), StandardCharsets.UTF_8);
    }

    private static String decodeText(byte[] raw, String contentType) {
        Charset cs = StandardCharsets.UTF_8;
        if (contentType != null) {
            String lc = contentType.toLowerCase();
            int i = lc.indexOf("charset=");
            if (i >= 0) {
                String name = lc.substring(i + 8).split("[;\\s]")[0].trim();
                try { cs = Charset.forName(name); } catch (Exception ignored) { }
            }
        }
        return new String(raw, cs);
    }

    private static final long AUDIO_CHUNK_SIZE = 524288L; // 512 KiB chunks keep googlevideo below its ~1 MiB per-request 403 cutoff

    public static boolean isRangeChunkRequiredUrl(String url) {
        if (url == null) return false;
        String lc = url.toLowerCase();
        return lc.contains("googlevideo.com") || lc.contains("clen=");
    }

    public static long parseQueryLong(String url, String key) {
        if (url == null || key == null) return -1L;
        int q = url.indexOf('?');
        if (q < 0) return -1L;
        for (String pair : url.substring(q + 1).split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0 && key.equals(pair.substring(0, eq))) {
                try {
                    long v = Long.parseLong(pair.substring(eq + 1));
                    return v > 0 ? v : -1L;
                } catch (Exception ignored) { }
            }
        }
        return -1L;
    }

    public static long parseContentRangeTotal(String cr) {
        if (cr == null) return -1L;
        int slash = cr.lastIndexOf('/');
        if (slash < 0 || slash + 1 >= cr.length()) return -1L;
        String tail = cr.substring(slash + 1).trim();
        if ("*".equals(tail)) return -1L;
        try {
            long v = Long.parseLong(tail);
            return v > 0 ? v : -1L;
        } catch (Exception ignored) {
            return -1L;
        }
    }

    public static long[] parseRangeHeader(String rangeHdr) {
        if (rangeHdr == null) return null;
        String s = rangeHdr.trim().toLowerCase();
        if (!s.startsWith("bytes=")) return null;
        String spec = s.substring(6).trim();
        int comma = spec.indexOf(',');
        if (comma >= 0) spec = spec.substring(0, comma).trim();
        int dash = spec.indexOf('-');
        if (dash < 0) return null;
        String a = spec.substring(0, dash).trim();
        String b = spec.substring(dash + 1).trim();
        if (a.isEmpty()) return null;
        try {
            long start = Long.parseLong(a);
            long end = b.isEmpty() ? -1L : Long.parseLong(b);
            if (start < 0 || (end >= 0 && end < start)) return null;
            return new long[]{start, end};
        } catch (Exception ignored) {
            return null;
        }
    }

    private static JSONObject copyHeadersJson(String headersJson) {
        JSONObject out = new JSONObject();
        if (headersJson != null && !headersJson.isEmpty()) {
            try {
                JSONObject src = new JSONObject(headersJson);
                Iterator<String> it = src.keys();
                while (it.hasNext()) {
                    String k = it.next();
                    out.put(k, src.optString(k, ""));
                }
            } catch (Exception ignored) { }
        }
        if (!out.has("Accept")) try { out.put("Accept", "*/*"); } catch (Exception ignored) { }
        if (!out.has("Accept-Encoding")) try { out.put("Accept-Encoding", "identity"); } catch (Exception ignored) { }
        return out;
    }

    public static final class StreamSession {
        public int code;
        public String contentType = "audio/mpeg";
        public String disposition = "";
        public long totalBytes = -1L;
        public long contentLength = -1L;
        public long rangeStart = 0L;
        public long rangeEnd = -1L;
        public boolean isPartial = false;
        public String finalUrl = "";
        public InputStream bodyStream;
        private HttpURLConnection directConn;

        public void close() {
            if (bodyStream != null) {
                try { bodyStream.close(); } catch (Throwable ignored) { }
                bodyStream = null;
            }
            if (directConn != null) {
                try { directConn.disconnect(); } catch (Throwable ignored) { }
                directConn = null;
            }
        }
    }

    private static final class ChunkedRangeInputStream extends InputStream {
        private final String targetUrl;
        private final String baseHeadersJson;
        private final long endByte; // inclusive, -1 if unknown
        private long pos;
        private HttpURLConnection curConn;
        private InputStream curIn;
        private boolean closed = false;

        ChunkedRangeInputStream(String targetUrl, String baseHeadersJson, long startPos, long endByte, HttpURLConnection firstConn) throws IOException {
            this.targetUrl = targetUrl;
            this.baseHeadersJson = baseHeadersJson;
            this.pos = startPos;
            this.endByte = endByte;
            this.curConn = firstConn;
            this.curIn = firstConn != null ? firstConn.getInputStream() : null;
        }

        private boolean openNextChunk() throws IOException {
            closeCurrent();
            if (closed) return false;
            if (endByte >= 0 && pos > endByte) return false;
            long chunkEnd = pos + AUDIO_CHUNK_SIZE - 1L;
            if (endByte >= 0 && chunkEnd > endByte) chunkEnd = endByte;
            JSONObject hdr = copyHeadersJson(baseHeadersJson);
            try { hdr.put("Range", "bytes=" + pos + "-" + chunkEnd); } catch (Exception ignored) { }
            HttpURLConnection c = openForStream(targetUrl, hdr.toString());
            c.setReadTimeout(25000);
            int code = c.getResponseCode();
            if (code == 416) {
                c.disconnect();
                return false;
            }
            if (code < 200 || code >= 400) {
                c.disconnect();
                throw new IOException("Chunk HTTP " + code);
            }
            curConn = c;
            curIn = c.getInputStream();
            return true;
        }

        private void closeCurrent() {
            if (curIn != null) {
                try { curIn.close(); } catch (Throwable ignored) { }
                curIn = null;
            }
            if (curConn != null) {
                try { curConn.disconnect(); } catch (Throwable ignored) { }
                curConn = null;
            }
        }

        @Override
        public int read() throws IOException {
            byte[] one = new byte[1];
            int n = read(one, 0, 1);
            return n == 1 ? (one[0] & 0xFF) : -1;
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            if (closed || len <= 0) return len == 0 ? 0 : -1;
            if (endByte >= 0 && pos > endByte) return -1;
            while (true) {
                if (curIn == null) {
                    if (!openNextChunk()) return -1;
                }
                int maxRead = len;
                if (endByte >= 0) {
                    long rem = (endByte - pos) + 1L;
                    if (rem <= 0) return -1;
                    if (maxRead > rem) maxRead = (int) rem;
                }
                int n = curIn.read(b, off, maxRead);
                if (n > 0) {
                    pos += n;
                    return n;
                }
                if (n == 0) continue;
                closeCurrent();
                if (endByte < 0 || pos > endByte) return -1;
                if (!openNextChunk()) return -1;
            }
        }

        @Override
        public void close() {
            closed = true;
            closeCurrent();
        }
    }

    public static StreamSession openAudioSession(String url, String headersJson, String rangeHdr, boolean headOnly) throws IOException {
        long[] reqRange = parseRangeHeader(rangeHdr);
        long reqStart = reqRange != null ? reqRange[0] : 0L;
        long reqEnd = reqRange != null ? reqRange[1] : -1L;

        JSONObject hdr = copyHeadersJson(headersJson);
        if (rangeHdr != null && !rangeHdr.isEmpty()) {
            try { hdr.put("Range", rangeHdr); } catch (Exception ignored) { }
        }
        HttpURLConnection c = openForStream(url, hdr.toString());
        c.setReadTimeout(25000);
        int code = c.getResponseCode();
        if (code >= 200 && code < 400) {
            StreamSession ss = new StreamSession();
            ss.code = code;
            ss.directConn = c;
            String ct = c.getContentType();
            if (ct != null && !ct.trim().isEmpty()) ss.contentType = ct.trim();
            String disp = c.getHeaderField("Content-Disposition");
            if (disp != null) ss.disposition = disp;
            ss.finalUrl = c.getURL() != null ? c.getURL().toString() : url;
            ss.contentLength = c.getContentLengthLong();
            long crTotal = parseContentRangeTotal(c.getHeaderField("Content-Range"));
            ss.totalBytes = crTotal > 0 ? crTotal : (reqRange == null ? ss.contentLength : -1L);
            ss.isPartial = (code == 206);
            ss.rangeStart = reqStart;
            if (ss.contentLength > 0) ss.rangeEnd = reqStart + ss.contentLength - 1L;
            else if (ss.totalBytes > 0) ss.rangeEnd = ss.totalBytes - 1L;
            if (headOnly) {
                c.disconnect();
                ss.directConn = null;
            } else {
                ss.bodyStream = c.getInputStream();
            }
            return ss;
        }
        c.disconnect();
        if (code != 403 && code != 416) {
            StreamSession err = new StreamSession();
            err.code = code;
            return err;
        }

        // Bounded-chunk fallback only if host rejected full/open-range request with 403/416
        long knownTotal = parseQueryLong(url, "clen");
        long probeSpan = headOnly ? 1L : AUDIO_CHUNK_SIZE;
        long probeEnd = reqStart + probeSpan - 1L;
        if (knownTotal > 0 && probeEnd >= knownTotal) probeEnd = knownTotal - 1L;
        if (reqEnd >= reqStart && probeEnd > reqEnd) probeEnd = reqEnd;

        JSONObject chunkHdr = copyHeadersJson(headersJson);
        try { chunkHdr.put("Range", "bytes=" + reqStart + "-" + Math.max(reqStart, probeEnd)); } catch (Exception ignored) { }
        HttpURLConnection c0 = openForStream(url, chunkHdr.toString());
        c0.setReadTimeout(25000);
        int code0 = c0.getResponseCode();
        if (code0 < 200 || code0 >= 400) {
            c0.disconnect();
            StreamSession err = new StreamSession();
            err.code = code0;
            return err;
        }

        StreamSession ss = new StreamSession();
        String ct = c0.getContentType();
        if (ct != null && !ct.trim().isEmpty()) ss.contentType = ct.trim();
        String disp = c0.getHeaderField("Content-Disposition");
        if (disp != null) ss.disposition = disp;
        ss.finalUrl = c0.getURL() != null ? c0.getURL().toString() : url;

        long crTotal = parseContentRangeTotal(c0.getHeaderField("Content-Range"));
        long total = crTotal > 0 ? crTotal : knownTotal;
        if (code0 == 200 && total <= 0) total = c0.getContentLengthLong();
        ss.totalBytes = total;
        ss.isPartial = (reqRange != null);
        ss.code = ss.isPartial ? 206 : 200;
        ss.rangeStart = reqStart;

        if (code0 == 200) {
            // Upstream ignored Range and returned the full unchunked resource
            ss.contentLength = c0.getContentLengthLong();
            if (ss.totalBytes > 0) ss.rangeEnd = ss.totalBytes - 1L;
            if (headOnly) {
                c0.disconnect();
            } else {
                ss.directConn = c0;
                ss.bodyStream = c0.getInputStream();
            }
            return ss;
        }

        long finalEnd = -1L;
        if (reqEnd >= reqStart) {
            finalEnd = total > 0 ? Math.min(reqEnd, total - 1L) : reqEnd;
        } else if (total > 0) {
            finalEnd = total - 1L;
        }
        ss.rangeEnd = finalEnd;
        if (finalEnd >= reqStart) ss.contentLength = (finalEnd - reqStart) + 1L;

        if (headOnly) {
            c0.disconnect();
        } else {
            ss.bodyStream = new ChunkedRangeInputStream(ss.finalUrl, headersJson, reqStart, finalEnd, c0);
        }
        return ss;
    }
}
