package com.kotob.pro;

import org.json.JSONArray;
import org.json.JSONObject;

import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Zero-dependency instant translator for Midad Reader.
 * Supports Arabic (ar), English (en), German (de), Turkish (tr), and extra languages,
 * with chunk splitting, progress reporting, cancellation, and LRU translation cache.
 */
public final class ReaderTranslator {

    public static final String[][] PRIMARY_LANGS = {
            {"ar", "العربية"},
            {"en", "الإنجليزية"},
            {"de", "الألمانية"},
            {"tr", "التركية"}
    };

    public static final String[][] ALL_LANGS = {
            {"ar", "العربية (Arabic)"},
            {"en", "الإنجليزية (English)"},
            {"de", "الألمانية (Deutsch)"},
            {"tr", "التركية (Türkçe)"},
            {"fr", "الفرنسية (Français)"},
            {"es", "الإسبانية (Español)"},
            {"it", "الإيطالية (Italiano)"},
            {"ru", "الروسية (Русский)"}
    };

    public interface ProgressListener {
        void onProgress(int doneChunks, int totalChunks);
    }

    private static final Map<String, String> CACHE = Collections.synchronizedMap(
            new LinkedHashMap<String, String>(120, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                    return size() > 160;
                }
            });

    private ReaderTranslator() { }

    public static String langDisplayName(String code) {
        if (code == null) return "العربية";
        for (String[] row : ALL_LANGS) {
            if (row[0].equalsIgnoreCase(code)) return row[1];
        }
        return code.toUpperCase();
    }

    public static boolean isRtl(String code) {
        return "ar".equalsIgnoreCase(code) || "fa".equalsIgnoreCase(code) || "ur".equalsIgnoreCase(code);
    }

    public static String translate(String text, String targetLang, ProgressListener listener, AtomicBoolean cancel) throws Exception {
        String clean = cleanSourceTextForLiteraryTranslation(text);
        if (clean.isEmpty()) return "";
        String tl = (targetLang == null || targetLang.trim().isEmpty()) ? "ar" : targetLang.trim().toLowerCase();

        String cacheKey = "lit|" + tl + "|" + clean.hashCode() + "|" + clean.length();
        String cached = CACHE.get(cacheKey);
        if (cached != null) return cached;

        List<String> chunks = splitChunks(clean, 1350);
        StringBuilder out = new StringBuilder(clean.length() + 96);
        int total = chunks.size();
        for (int i = 0; i < total; i++) {
            if (cancel != null && cancel.get()) {
                throw new InterruptedException("cancelled");
            }
            if (listener != null) listener.onProgress(i, total);
            String part = translateSingleChunk(chunks.get(i), tl);
            if (i > 0 && out.length() > 0 && !Character.isWhitespace(out.charAt(out.length() - 1))) {
                out.append("\n\n");
            }
            out.append(part);
        }
        if (listener != null) listener.onProgress(total, total);
        String res = polishLiteraryTranslation(out.toString(), tl);
        if (!res.isEmpty() && clean.length() <= 24000) {
            CACHE.put(cacheKey, res);
        }
        return res;
    }

    public static String translateSingleChunk(String chunk, String tl) throws Exception {
        String clean = cleanSourceTextForLiteraryTranslation(chunk);
        if (clean.isEmpty()) return "";

        String ck = "1lit|" + tl + "|" + clean.hashCode() + "|" + clean.length();
        String cHit = CACHE.get(ck);
        if (cHit != null) return cHit;

        String gtxErr = null;
        try {
            String url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="
                    + URLEncoder.encode(tl, "UTF-8")
                    + "&dt=t&q=" + URLEncoder.encode(clean, "UTF-8");
            Http.Resp r = Http.request("GET", url, null, null);
            if (r.code == 200 && r.body != null && !r.body.isEmpty()) {
                JSONArray root = new JSONArray(r.body);
                JSONArray sentences = root.optJSONArray(0);
                if (sentences != null && sentences.length() > 0) {
                    StringBuilder sb = new StringBuilder();
                    for (int i = 0; i < sentences.length(); i++) {
                        JSONArray seg = sentences.optJSONArray(i);
                        if (seg != null && !seg.isNull(0)) {
                            sb.append(seg.optString(0, ""));
                        }
                    }
                    String ans = polishLiteraryTranslation(sb.toString(), tl);
                    if (!ans.isEmpty()) {
                        CACHE.put(ck, ans);
                        return ans;
                    }
                }
            }
            gtxErr = "HTTP " + r.code;
        } catch (Exception e) {
            gtxErr = e.getMessage();
        }

        // Secondary fallback via MyMemory API (<= 500 chars per call)
        List<String> smalls = splitChunks(clean, 480);
        StringBuilder fbOut = new StringBuilder();
        boolean hasAny = false;
        String srcGuess = containsArabic(clean) ? "ar" : "en";
        if (srcGuess.equals(tl)) srcGuess = "en".equals(tl) ? "ar" : "en";
        for (String sm : smalls) {
            try {
                String u2 = "https://api.mymemory.translated.net/get?q="
                        + URLEncoder.encode(sm, "UTF-8")
                        + "&langpair=" + URLEncoder.encode(srcGuess + "|" + tl, "UTF-8");
                Http.Resp r2 = Http.request("GET", u2, null, null);
                if (r2.code == 200 && r2.body != null) {
                    JSONObject j = new JSONObject(r2.body);
                    JSONObject rd = j.optJSONObject("responseData");
                    if (rd != null) {
                        String tt = rd.optString("translatedText", "").trim();
                        if (!tt.isEmpty()) {
                            if (fbOut.length() > 0) fbOut.append('\n');
                            fbOut.append(tt);
                            hasAny = true;
                        }
                    }
                }
            } catch (Exception ignored) { }
        }
        if (hasAny) {
            String ans = polishLiteraryTranslation(fbOut.toString(), tl);
            CACHE.put(ck, ans);
            return ans;
        }
        throw new Exception("تعذر الاتصال بخدمة الترجمة (" + (gtxErr != null ? gtxErr : "شبكة") + ")");
    }

    /**
     * Unwraps hard PDF/EPUB line breaks and de-hyphenates split words so translation APIs receive
     * cohesive complete sentences rather than fragmented lines.
     */
    public static String cleanSourceTextForLiteraryTranslation(String text) {
        if (text == null) return "";
        String s = text.replace("\r\n", "\n").replace('\u00A0', ' ').replaceAll("[\\u200B-\\u200D\\uFEFF]", "");
        // Join hyphenated words broken across lines (e.g. "phi-\nlosophy" -> "philosophy")
        s = s.replaceAll("([A-Za-z])-\\n+([a-z])", "$1$2");
        String[] rawParas = s.split("\\n\\s*\\n+");
        StringBuilder sb = new StringBuilder(s.length());
        for (String rawPara : rawParas) {
            String[] lines = rawPara.split("\\n");
            StringBuilder p = new StringBuilder();
            for (String ln : lines) {
                String t = ln.trim().replaceAll("\\s+", " ");
                if (t.isEmpty()) continue;
                if (p.length() == 0) {
                    p.append(t);
                } else {
                    char last = p.charAt(p.length() - 1);
                    boolean hardBreak = last == '.' || last == '!' || last == '?' || last == '؟'
                            || last == '؛' || last == ':' || last == '»'
                            || t.startsWith("-") || t.startsWith("•") || t.startsWith("—");
                    if (hardBreak && t.length() < 48 && p.length() < 90) {
                        p.append('\n').append(t);
                    } else {
                        p.append(' ').append(t);
                    }
                }
            }
            String built = p.toString().trim();
            if (!built.isEmpty()) {
                if (sb.length() > 0) sb.append("\n\n");
                sb.append(built);
            }
        }
        return sb.toString().trim();
    }

    /**
     * Elevates translated prose with proper literary punctuation, fluent Arabic connectors,
     * quotation marks («...»), and clean paragraph cadence.
     */
    public static String polishLiteraryTranslation(String raw, String targetLang) {
        if (raw == null) return "";
        String s = raw.replace("\r\n", "\n").replaceAll("[ \\t]+", " ").trim();
        if (s.isEmpty()) return "";
        if ("ar".equalsIgnoreCase(targetLang)) {
            // Proper Arabic punctuation in Arabic prose
            s = s.replaceAll("([\\u0600-\\u06FF\\d\\)\\]»]),", "$1،");
            s = s.replaceAll("([\\u0600-\\u06FF\\d\\)\\]»]);", "$1؛");
            s = s.replaceAll("([\\u0600-\\u06FF\\d\\)\\]»])\\?", "$1؟");
            // Convert straight ASCII quotation pairs enclosing Arabic words to literary «...»
            s = s.replaceAll("\"([^\"]*?[\\u0600-\\u06FF][^\"]*?)\"", "«$1»");
            // Remove stray space before punctuation and ensure clean space after
            s = s.replaceAll("\\s+([،؛؟.!:])", "$1");
            s = s.replaceAll("([،؛؟!])([^\\s\\n«»\"'\\)\\].,،؛؟!:])", "$1 $2");
            // Smooth frequent stiff machine connectors into eloquent Arabic style
            s = s.replaceAll("(^|[\\n.!؟])\\s*في الواقع،\\s*", "$1 في حقيقة الأمر، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*في الحقيقة،\\s*", "$1 في واقع الحال، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*على الجانب الآخر،\\s*", "$1 ومن جهةٍ أخرى، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*من ناحية أخرى،\\s*", "$1 ومن ناحيةٍ أخرى، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*علاوة على ذلك،\\s*", "$1 وفضلاً عن ذلك، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*ومع ذلك،\\s*", "$1 غير أنَّ ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*نتيجة لذلك،\\s*", "$1 ومن ثَمَّ، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*في النهاية،\\s*", "$1 وفي نهاية المطاف، ");
            s = s.replaceAll("(^|[\\n.!؟])\\s*وبالتالي،\\s*", "$1 وعليه، ");
            s = s.replaceAll(" \\n", "\n").replaceAll("\\n ", "\n");
        }
        s = s.replaceAll("\\n{3,}", "\n\n").replaceAll(" {2,}", " ").trim();
        return s;
    }

    private static boolean containsArabic(String s) {
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '\u0600' && c <= '\u06FF') return true;
        }
        return false;
    }

    private static List<String> splitChunks(String text, int maxLen) {
        List<String> out = new ArrayList<>();
        String[] paras = text.split("\n+");
        StringBuilder cur = new StringBuilder();
        for (String p : paras) {
            String t = p.trim();
            if (t.isEmpty()) continue;
            if (t.length() <= maxLen) {
                if (cur.length() + t.length() + 1 > maxLen && cur.length() > 0) {
                    out.add(cur.toString().trim());
                    cur.setLength(0);
                }
                if (cur.length() > 0) cur.append('\n');
                cur.append(t);
            } else {
                if (cur.length() > 0) {
                    out.add(cur.toString().trim());
                    cur.setLength(0);
                }
                int idx = 0;
                while (idx < t.length()) {
                    int end = Math.min(t.length(), idx + maxLen);
                    if (end < t.length()) {
                        int cut = Math.max(t.lastIndexOf('.', end), Math.max(t.lastIndexOf('؟', end), t.lastIndexOf(' ', end)));
                        if (cut > idx + maxLen / 3) end = cut + 1;
                    }
                    out.add(t.substring(idx, end).trim());
                    idx = end;
                }
            }
        }
        if (cur.length() > 0) out.add(cur.toString().trim());
        if (out.isEmpty() && !text.isEmpty()) out.add(text.substring(0, Math.min(text.length(), maxLen)));
        return out;
    }
}
