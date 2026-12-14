package com.kotob.pro;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * On-device Relational Recommendation Engine Database (SQLite).
 * Mirrors the 7-table scalable PostgreSQL architecture:
 *   1. books
 *   2. tags
 *   3. book_tags (with relevance_weight 0.1..1.0)
 *   4. user_interactions (+2, +5, +4, +10, +8, -3)
 *   5. user_book_status (downloaded, reading, completed, abandoned, wishlist)
 *   6. user_tag_affinity (incremental pre-aggregated tag weights + last_interacted_at)
 *   7. recommendation_impressions (30-day cooldown_until after 3 unclicked shows)
 */
public final class RecDatabaseHelper extends SQLiteOpenHelper {
    private static final String DB_NAME = "midad_rec.db";
    private static final int DB_VERSION = 3;
    private static final long DAY_MS = 86400000L;
    private static final long COOLDOWN_MS = 30L * DAY_MS;
    private static final long MIN_IMP_GAP_MS = 12L * 3600000L;

    private static volatile RecDatabaseHelper instance;

    public static RecDatabaseHelper getInstance(Context ctx) {
        if (instance == null) {
            synchronized (RecDatabaseHelper.class) {
                if (instance == null) {
                    instance = new RecDatabaseHelper(ctx.getApplicationContext());
                }
            }
        }
        return instance;
    }

    private RecDatabaseHelper(Context context) {
        super(context, DB_NAME, null, DB_VERSION);
    }

    @Override
    public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        db.setForeignKeyConstraintsEnabled(true);
        try {
            db.enableWriteAheadLogging();
        } catch (Exception ignored) { }
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS books ("
            + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            + "external_key TEXT UNIQUE NOT NULL,"
            + "title TEXT NOT NULL,"
            + "author_id INTEGER NOT NULL DEFAULT 0,"
            + "author_name TEXT,"
            + "page_count INTEGER,"
            + "reading_difficulty TEXT NOT NULL DEFAULT 'medium' "
            + "CHECK (reading_difficulty IN ('light', 'medium', 'deep')),"
            + "avg_rating REAL NOT NULL DEFAULT 0.0,"
            + "downloads_count INTEGER NOT NULL DEFAULT 0,"
            + "created_at INTEGER NOT NULL"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS tags ("
            + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            + "name TEXT UNIQUE NOT NULL,"
            + "tag_type TEXT NOT NULL "
            + "CHECK (tag_type IN ('category', 'sub_category', 'topic', 'mood'))"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS book_tags ("
            + "book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,"
            + "tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,"
            + "relevance_weight REAL NOT NULL DEFAULT 1.0 "
            + "CHECK (relevance_weight >= 0.1 AND relevance_weight <= 1.0),"
            + "PRIMARY KEY (book_id, tag_id)"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS user_interactions ("
            + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            + "user_id INTEGER NOT NULL DEFAULT 1,"
            + "book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,"
            + "action_type TEXT NOT NULL,"
            + "action_score INTEGER NOT NULL,"
            + "dedupe_key TEXT,"
            + "created_at INTEGER NOT NULL"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS user_book_status ("
            + "user_id INTEGER NOT NULL DEFAULT 1,"
            + "book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,"
            + "status TEXT NOT NULL CHECK (status IN ('downloaded', 'reading', 'completed', 'abandoned', 'wishlist')),"
            + "progress_percentage REAL NOT NULL DEFAULT 0.0,"
            + "rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),"
            + "last_opened_at INTEGER NOT NULL,"
            + "PRIMARY KEY (user_id, book_id)"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS user_tag_affinity ("
            + "user_id INTEGER NOT NULL DEFAULT 1,"
            + "tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,"
            + "affinity_score REAL NOT NULL DEFAULT 0.0,"
            + "interaction_count INTEGER NOT NULL DEFAULT 1,"
            + "last_interacted_at INTEGER NOT NULL,"
            + "PRIMARY KEY (user_id, tag_id)"
            + ")"
        );

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS recommendation_impressions ("
            + "user_id INTEGER NOT NULL DEFAULT 1,"
            + "book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,"
            + "recommendation_reason TEXT,"
            + "shown_count INTEGER NOT NULL DEFAULT 1,"
            + "is_clicked INTEGER NOT NULL DEFAULT 0,"
            + "cooldown_until INTEGER,"
            + "last_shown_at INTEGER NOT NULL,"
            + "PRIMARY KEY (user_id, book_id)"
            + ")"
        );

        db.execSQL("CREATE INDEX IF NOT EXISTS idx_user_affinity ON user_tag_affinity (user_id, affinity_score DESC)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_book_tags_tag ON book_tags (tag_id, relevance_weight DESC)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_user_status ON user_book_status (user_id, book_id)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_user_interactions_dedupe ON user_interactions (user_id, dedupe_key)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_user_interactions_time ON user_interactions (user_id, created_at DESC)");
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_rec_impressions_cd ON recommendation_impressions (user_id, cooldown_until, is_clicked)");

        db.execSQL(
            "CREATE TABLE IF NOT EXISTS book_reviews ("
            + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
            + "book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,"
            + "user_id INTEGER NOT NULL DEFAULT 1,"
            + "external_review_id TEXT NOT NULL,"
            + "author_name TEXT NOT NULL,"
            + "rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),"
            + "review_text TEXT NOT NULL,"
            + "sentiment_tag TEXT,"
            + "helpful_count INTEGER NOT NULL DEFAULT 0,"
            + "is_user INTEGER NOT NULL DEFAULT 1,"
            + "created_at INTEGER NOT NULL,"
            + "updated_at INTEGER NOT NULL,"
            + "UNIQUE (book_id, external_review_id)"
            + ")"
        );
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_book_reviews_book ON book_reviews (book_id, created_at DESC)");
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        onCreate(db);
    }

    private static long stableAuthorId(String authorName) {
        if (authorName == null || authorName.trim().isEmpty()) return 0L;
        long h = 1125899906842597L;
        String norm = authorName.trim().toLowerCase();
        for (int i = 0; i < norm.length(); i++) {
            h = 31L * h + norm.charAt(i);
        }
        return Math.abs(h);
    }

    private static String clampDifficulty(String diff) {
        if ("light".equals(diff) || "deep".equals(diff)) return diff;
        return "medium";
    }

    private static String clampTagType(String tt) {
        if ("category".equals(tt) || "sub_category".equals(tt) || "mood".equals(tt)) return tt;
        return "topic";
    }

    private long getOrInsertTagId(SQLiteDatabase db, String name, String tagType) {
        if (name == null) return -1L;
        String clean = name.trim();
        if (clean.isEmpty()) return -1L;
        Cursor c = db.rawQuery("SELECT id FROM tags WHERE name = ?", new String[]{clean});
        try {
            if (c.moveToFirst()) return c.getLong(0);
        } finally {
            c.close();
        }
        ContentValues cv = new ContentValues();
        cv.put("name", clean);
        cv.put("tag_type", clampTagType(tagType));
        return db.insertWithOnConflict("tags", null, cv, SQLiteDatabase.CONFLICT_IGNORE);
    }

    private long upsertSingleBook(SQLiteDatabase db, JSONObject obj) {
        if (obj == null) return -1L;
        String extKey = obj.optString("external_key", "").trim();
        String title = obj.optString("title", "").trim();
        if (extKey.isEmpty() || title.isEmpty()) return -1L;

        String authorName = obj.optString("author_name", "");
        long authorId = obj.has("author_id") && obj.optLong("author_id", 0L) > 0
                ? obj.optLong("author_id") : stableAuthorId(authorName);
        int pages = obj.optInt("page_count", 0);
        String diff = clampDifficulty(obj.optString("reading_difficulty", "medium"));
        double avgRating = obj.optDouble("avg_rating", 0.0);
        int dlCount = obj.optInt("downloads_count", 0);
        long now = obj.optLong("created_at", System.currentTimeMillis());

        long bookId = -1L;
        Cursor c = db.rawQuery("SELECT id FROM books WHERE external_key = ?", new String[]{extKey});
        try {
            if (c.moveToFirst()) bookId = c.getLong(0);
        } finally {
            c.close();
        }

        ContentValues cv = new ContentValues();
        cv.put("external_key", extKey);
        cv.put("title", title);
        cv.put("author_id", authorId);
        cv.put("author_name", authorName);
        if (pages > 0) cv.put("page_count", pages);
        cv.put("reading_difficulty", diff);
        cv.put("avg_rating", avgRating);
        cv.put("downloads_count", dlCount);
        if (bookId > 0) {
            db.update("books", cv, "id = ?", new String[]{String.valueOf(bookId)});
        } else {
            cv.put("created_at", now);
            bookId = db.insert("books", null, cv);
        }

        JSONArray tagsArr = obj.optJSONArray("tags");
        if (bookId > 0 && tagsArr != null && tagsArr.length() > 0) {
            db.delete("book_tags", "book_id = ?", new String[]{String.valueOf(bookId)});
            for (int i = 0; i < tagsArr.length(); i++) {
                JSONObject tg = tagsArr.optJSONObject(i);
                if (tg == null) continue;
                String tName = tg.optString("name", "").trim();
                String tType = tg.optString("tag_type", "topic");
                double relW = tg.optDouble("relevance_weight", 0.5);
                if (relW < 0.1) relW = 0.1;
                if (relW > 1.0) relW = 1.0;
                long tagId = getOrInsertTagId(db, tName, tType);
                if (tagId > 0) {
                    ContentValues bt = new ContentValues();
                    bt.put("book_id", bookId);
                    bt.put("tag_id", tagId);
                    bt.put("relevance_weight", Math.round(relW * 100.0) / 100.0);
                    db.insertWithOnConflict("book_tags", null, bt, SQLiteDatabase.CONFLICT_REPLACE);
                }
            }
        }
        return bookId;
    }

    public synchronized int syncBooksBatch(JSONArray arr) {
        if (arr == null || arr.length() == 0) return 0;
        SQLiteDatabase db = getWritableDatabase();
        int count = 0;
        db.beginTransaction();
        try {
            for (int i = 0; i < arr.length(); i++) {
                if (upsertSingleBook(db, arr.optJSONObject(i)) > 0) count++;
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return count;
    }

    private void adjustAffinityDelta(SQLiteDatabase db, long userId, long bookId, double scoreDelta, int countDelta, long tsMs) {
        Cursor c = db.rawQuery("SELECT tag_id, relevance_weight FROM book_tags WHERE book_id = ?",
                new String[]{String.valueOf(bookId)});
        try {
            while (c.moveToNext()) {
                long tagId = c.getLong(0);
                double w = c.getDouble(1);
                double delta = Math.round(scoreDelta * w * 100.0) / 100.0;

                Cursor ac = db.rawQuery(
                    "SELECT affinity_score, interaction_count, last_interacted_at FROM user_tag_affinity WHERE user_id = ? AND tag_id = ?",
                    new String[]{String.valueOf(userId), String.valueOf(tagId)}
                );
                try {
                    if (ac.moveToFirst()) {
                        double curSc = ac.getDouble(0) + delta;
                        int curCnt = Math.max(0, ac.getInt(1) + countDelta);
                        long curTs = Math.max(ac.getLong(2), tsMs);
                        if (curCnt == 0 && Math.abs(curSc) < 0.01) {
                            db.delete("user_tag_affinity", "user_id = ? AND tag_id = ?",
                                    new String[]{String.valueOf(userId), String.valueOf(tagId)});
                        } else {
                            ContentValues uv = new ContentValues();
                            uv.put("affinity_score", Math.round(curSc * 100.0) / 100.0);
                            uv.put("interaction_count", Math.max(1, curCnt));
                            uv.put("last_interacted_at", curTs);
                            db.update("user_tag_affinity", uv, "user_id = ? AND tag_id = ?",
                                    new String[]{String.valueOf(userId), String.valueOf(tagId)});
                        }
                    } else if (countDelta > 0) {
                        ContentValues iv = new ContentValues();
                        iv.put("user_id", userId);
                        iv.put("tag_id", tagId);
                        iv.put("affinity_score", delta);
                        iv.put("interaction_count", Math.max(1, countDelta));
                        iv.put("last_interacted_at", tsMs);
                        db.insert("user_tag_affinity", null, iv);
                    }
                } finally {
                    ac.close();
                }
            }
        } finally {
            c.close();
        }
    }

    public synchronized boolean recordInteraction(JSONObject payload) {
        if (payload == null) return false;
        long userId = payload.optLong("user_id", 1L);
        String actionType = payload.optString("action_type", "").trim();
        int actionScore = payload.optInt("action_score", 0);
        String dedupeKey = payload.optString("dedupe_key", "").trim();
        long createdAt = payload.optLong("created_at", System.currentTimeMillis());
        boolean unique = payload.optBoolean("unique", true);
        boolean replace = payload.optBoolean("replace", false);
        JSONObject bookObj = payload.optJSONObject("book");
        if (actionType.isEmpty() || bookObj == null) return false;

        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            long bookId = upsertSingleBook(db, bookObj);
            if (bookId <= 0) return false;

            if (!dedupeKey.isEmpty()) {
                Cursor dc = db.rawQuery(
                    "SELECT id, book_id, action_score, created_at FROM user_interactions WHERE user_id = ? AND dedupe_key = ?",
                    new String[]{String.valueOf(userId), dedupeKey}
                );
                try {
                    if (dc.moveToFirst()) {
                        if (!replace && unique) return false;
                        do {
                            long oldId = dc.getLong(0);
                            long oldBookId = dc.getLong(1);
                            int oldScore = dc.getInt(2);
                            adjustAffinityDelta(db, userId, oldBookId, -oldScore, -1, 0L);
                            db.delete("user_interactions", "id = ?", new String[]{String.valueOf(oldId)});
                        } while (dc.moveToNext());
                    }
                } finally {
                    dc.close();
                }
            }

            ContentValues iv = new ContentValues();
            iv.put("user_id", userId);
            iv.put("book_id", bookId);
            iv.put("action_type", actionType);
            iv.put("action_score", actionScore);
            iv.put("dedupe_key", dedupeKey);
            iv.put("created_at", createdAt);
            db.insert("user_interactions", null, iv);

            adjustAffinityDelta(db, userId, bookId, actionScore, 1, createdAt);
            db.setTransactionSuccessful();
            return true;
        } finally {
            db.endTransaction();
        }
    }

    public synchronized int removeInteractionByDedupe(long userId, String dedupeKey) {
        if (dedupeKey == null || dedupeKey.trim().isEmpty()) return 0;
        SQLiteDatabase db = getWritableDatabase();
        int removed = 0;
        db.beginTransaction();
        try {
            Cursor c = db.rawQuery(
                "SELECT id, book_id, action_score FROM user_interactions WHERE user_id = ? AND dedupe_key = ?",
                new String[]{String.valueOf(userId), dedupeKey.trim()}
            );
            try {
                while (c.moveToNext()) {
                    long rowId = c.getLong(0);
                    long bookId = c.getLong(1);
                    int oldScore = c.getInt(2);
                    adjustAffinityDelta(db, userId, bookId, -oldScore, -1, 0L);
                    db.delete("user_interactions", "id = ?", new String[]{String.valueOf(rowId)});
                    removed++;
                }
            } finally {
                c.close();
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return removed;
    }

    public synchronized boolean upsertBookStatus(JSONObject payload) {
        if (payload == null) return false;
        long userId = payload.optLong("user_id", 1L);
        String status = payload.optString("status", "reading");
        if (!"downloaded".equals(status) && !"reading".equals(status) && !"completed".equals(status)
                && !"abandoned".equals(status) && !"wishlist".equals(status)) {
            status = "reading";
        }
        double pct = Math.max(0.0, Math.min(100.0, payload.optDouble("progress_percentage", 0.0)));
        int rating = payload.optInt("rating", 0);
        long lastOpened = payload.optLong("last_opened_at", System.currentTimeMillis());
        JSONObject bookObj = payload.optJSONObject("book");
        if (bookObj == null) return false;

        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            long bookId = upsertSingleBook(db, bookObj);
            if (bookId <= 0) return false;
            ContentValues cv = new ContentValues();
            cv.put("user_id", userId);
            cv.put("book_id", bookId);
            cv.put("status", status);
            cv.put("progress_percentage", Math.round(pct * 100.0) / 100.0);
            if (rating >= 1 && rating <= 5) cv.put("rating", rating);
            else cv.putNull("rating");
            cv.put("last_opened_at", lastOpened);
            db.insertWithOnConflict("user_book_status", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
            db.setTransactionSuccessful();
            return true;
        } finally {
            db.endTransaction();
        }
    }

    public synchronized int recordImpressions(long userId, JSONArray itemsArr, long nowMs, boolean force) {
        if (itemsArr == null || itemsArr.length() == 0) return 0;
        SQLiteDatabase db = getWritableDatabase();
        int touched = 0;
        db.beginTransaction();
        try {
            for (int i = 0; i < itemsArr.length(); i++) {
                JSONObject it = itemsArr.optJSONObject(i);
                if (it == null) continue;
                String extKey = it.optString("external_key", "").trim();
                if (extKey.isEmpty()) continue;
                String reason = it.optString("recommendation_reason", "topic_match");
                long bookId = -1L;
                Cursor bc = db.rawQuery("SELECT id FROM books WHERE external_key = ?", new String[]{extKey});
                try {
                    if (bc.moveToFirst()) bookId = bc.getLong(0);
                } finally {
                    bc.close();
                }
                if (bookId <= 0 && it.has("book")) {
                    bookId = upsertSingleBook(db, it.optJSONObject("book"));
                }
                if (bookId <= 0) continue;

                Cursor ic = db.rawQuery(
                    "SELECT shown_count, is_clicked, cooldown_until, last_shown_at FROM recommendation_impressions WHERE user_id = ? AND book_id = ?",
                    new String[]{String.valueOf(userId), String.valueOf(bookId)}
                );
                try {
                    if (ic.moveToFirst()) {
                        int shown = ic.getInt(0);
                        int clicked = ic.getInt(1);
                        long lastShown = ic.getLong(3);
                        if (!force && (nowMs - lastShown) < MIN_IMP_GAP_MS) continue;
                        shown++;
                        ContentValues uv = new ContentValues();
                        uv.put("shown_count", shown);
                        uv.put("recommendation_reason", reason);
                        uv.put("last_shown_at", nowMs);
                        if (clicked == 0 && shown >= 3) {
                            uv.put("cooldown_until", nowMs + COOLDOWN_MS);
                        }
                        db.update("recommendation_impressions", uv, "user_id = ? AND book_id = ?",
                                new String[]{String.valueOf(userId), String.valueOf(bookId)});
                        touched++;
                    } else {
                        ContentValues cv = new ContentValues();
                        cv.put("user_id", userId);
                        cv.put("book_id", bookId);
                        cv.put("recommendation_reason", reason);
                        cv.put("shown_count", 1);
                        cv.put("is_clicked", 0);
                        cv.putNull("cooldown_until");
                        cv.put("last_shown_at", nowMs);
                        db.insert("recommendation_impressions", null, cv);
                        touched++;
                    }
                } finally {
                    ic.close();
                }
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return touched;
    }

    public synchronized void markClicked(long userId, String extKey, long nowMs) {
        if (extKey == null || extKey.trim().isEmpty()) return;
        SQLiteDatabase db = getWritableDatabase();
        Cursor bc = db.rawQuery("SELECT id FROM books WHERE external_key = ?", new String[]{extKey.trim()});
        long bookId = -1L;
        try {
            if (bc.moveToFirst()) bookId = bc.getLong(0);
        } finally {
            bc.close();
        }
        if (bookId <= 0) return;

        ContentValues cv = new ContentValues();
        cv.put("user_id", userId);
        cv.put("book_id", bookId);
        cv.put("recommendation_reason", "clicked");
        cv.put("shown_count", 0);
        cv.put("is_clicked", 1);
        cv.putNull("cooldown_until");
        cv.put("last_shown_at", nowMs);
        db.insertWithOnConflict("recommendation_impressions", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
    }

    /**
     * Computes ranked recommendations using pre-aggregated user_tag_affinity,
     * EXP(-0.05 * age_days) time decay, relevance_weight from book_tags,
     * excluding books already in user_book_status or active cooldown_until.
     */
    public synchronized JSONArray queryRecommendations(long userId, int limit, long nowMs) {
        JSONArray out = new JSONArray();
        SQLiteDatabase db = getReadableDatabase();

        // Step 1: Load user's pre-computed affinity matrix via idx_user_affinity
        Map<Long, Double> decayedTagScores = new HashMap<>();
        Cursor ac = db.rawQuery(
            "SELECT tag_id, affinity_score, last_interacted_at FROM user_tag_affinity WHERE user_id = ? ORDER BY affinity_score DESC",
            new String[]{String.valueOf(userId)}
        );
        try {
            while (ac.moveToNext()) {
                long tagId = ac.getLong(0);
                double score = ac.getDouble(1);
                long lastAt = ac.getLong(2);
                double ageDays = Math.max(0.0, (double) (nowMs - lastAt) / (double) DAY_MS);
                double decayed = score * Math.exp(-0.05 * ageDays);
                if (Math.abs(decayed) > 0.001) {
                    decayedTagScores.put(tagId, decayed);
                }
            }
        } finally {
            ac.close();
        }
        if (decayedTagScores.isEmpty()) return out;

        // Step 2: Indexed join excluding user_book_status & active cooldown_until
        String sql =
            "SELECT b.id, b.external_key, b.title, b.reading_difficulty, bt.tag_id, bt.relevance_weight "
            + "FROM books b "
            + "JOIN book_tags bt ON b.id = bt.book_id "
            + "LEFT JOIN user_book_status ubs ON b.id = ubs.book_id AND ubs.user_id = ? "
            + "LEFT JOIN recommendation_impressions ri ON b.id = ri.book_id AND ri.user_id = ? "
            + "WHERE ubs.book_id IS NULL "
            + "AND (ri.cooldown_until IS NULL OR ri.cooldown_until < ?)";

        Map<String, Double> bookScores = new HashMap<>();
        Map<String, String[]> bookMeta = new HashMap<>();

        Cursor qc = db.rawQuery(sql, new String[]{
                String.valueOf(userId),
                String.valueOf(userId),
                String.valueOf(nowMs)
        });
        try {
            while (qc.moveToNext()) {
                long tagId = qc.getLong(4);
                Double tagDecayed = decayedTagScores.get(tagId);
                if (tagDecayed == null) continue;
                String extKey = qc.getString(1);
                String title = qc.getString(2);
                String diff = qc.getString(3);
                double relWeight = qc.getDouble(5);
                double add = tagDecayed * relWeight;
                bookScores.put(extKey, bookScores.getOrDefault(extKey, 0.0) + add);
                if (!bookMeta.containsKey(extKey)) {
                    bookMeta.put(extKey, new String[]{String.valueOf(qc.getLong(0)), title, diff});
                }
            }
        } finally {
            qc.close();
        }

        List<Map.Entry<String, Double>> ranked = new ArrayList<>(bookScores.entrySet());
        Collections.sort(ranked, new Comparator<Map.Entry<String, Double>>() {
            @Override
            public int compare(Map.Entry<String, Double> a, Map.Entry<String, Double> b) {
                return Double.compare(b.getValue(), a.getValue());
            }
        });

        int cap = Math.min(limit > 0 ? limit : 20, ranked.size());
        for (int i = 0; i < cap; i++) {
            Map.Entry<String, Double> e = ranked.get(i);
            String extKey = e.getKey();
            String[] meta = bookMeta.get(extKey);
            try {
                JSONObject item = new JSONObject();
                item.put("external_key", extKey);
                item.put("book_id", Long.parseLong(meta[0]));
                item.put("title", meta[1]);
                item.put("reading_difficulty", meta[2]);
                item.put("final_recommendation_score", Math.round(e.getValue() * 100.0) / 100.0);
                out.put(item);
            } catch (Exception ignored) { }
        }
        return out;
    }

    public synchronized JSONObject getUserStateSnapshot(long userId) {
        JSONObject root = new JSONObject();
        SQLiteDatabase db = getReadableDatabase();
        try {
            JSONArray affArr = new JSONArray();
            Cursor ac = db.rawQuery(
                "SELECT t.name, t.tag_type, a.affinity_score, a.interaction_count, a.last_interacted_at "
                + "FROM user_tag_affinity a JOIN tags t ON a.tag_id = t.id WHERE a.user_id = ? ORDER BY a.affinity_score DESC",
                new String[]{String.valueOf(userId)}
            );
            try {
                while (ac.moveToNext()) {
                    JSONObject o = new JSONObject();
                    o.put("tag", ac.getString(0));
                    o.put("tag_type", ac.getString(1));
                    o.put("affinity_score", ac.getDouble(2));
                    o.put("interaction_count", ac.getInt(3));
                    o.put("last_interacted_at", ac.getLong(4));
                    affArr.put(o);
                }
            } finally {
                ac.close();
            }
            root.put("affinity", affArr);

            JSONObject statusMap = new JSONObject();
            Cursor sc = db.rawQuery(
                "SELECT b.external_key, u.status, u.progress_percentage, u.rating, u.last_opened_at "
                + "FROM user_book_status u JOIN books b ON u.book_id = b.id WHERE u.user_id = ?",
                new String[]{String.valueOf(userId)}
            );
            try {
                while (sc.moveToNext()) {
                    JSONObject s = new JSONObject();
                    s.put("status", sc.getString(1));
                    s.put("progress_percentage", sc.getDouble(2));
                    if (!sc.isNull(3)) s.put("rating", sc.getInt(3));
                    s.put("last_opened_at", sc.getLong(4));
                    statusMap.put(sc.getString(0), s);
                }
            } finally {
                sc.close();
            }
            root.put("status_map", statusMap);
        } catch (Exception ignored) { }
        return root;
    }

    public synchronized boolean saveBookReview(JSONObject payload) {
        if (payload == null) return false;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            long userId = payload.optLong("user_id", 1L);
            if (userId <= 0L) userId = 1L;
            JSONObject bookObj = payload.optJSONObject("book");
            long bookId = -1L;
            if (bookObj != null) bookId = upsertSingleBook(db, bookObj);
            if (bookId <= 0L) {
                String extKey = payload.optString("external_key", "");
                if (!extKey.isEmpty()) {
                    JSONObject stub = new JSONObject();
                    stub.put("external_key", extKey);
                    stub.put("title", payload.optString("title", extKey));
                    bookId = upsertSingleBook(db, stub);
                }
            }
            if (bookId <= 0L) return false;

            String revId = payload.optString("review_id", "");
            if (revId.isEmpty()) revId = "rev_" + userId + "_" + System.currentTimeMillis();
            int rating = Math.max(1, Math.min(5, payload.optInt("rating", 5)));
            String author = payload.optString("author_name", "قارئ مداد");
            String text = payload.optString("review_text", "");
            String tag = payload.optString("sentiment_tag", "");
            int helpful = Math.max(0, payload.optInt("helpful_count", 0));
            int isUser = payload.optBoolean("is_user", true) ? 1 : 0;
            long ts = payload.optLong("created_at", System.currentTimeMillis());

            ContentValues cv = new ContentValues();
            cv.put("book_id", bookId);
            cv.put("user_id", userId);
            cv.put("external_review_id", revId);
            cv.put("author_name", author);
            cv.put("rating", rating);
            cv.put("review_text", text);
            cv.put("sentiment_tag", tag);
            cv.put("helpful_count", helpful);
            cv.put("is_user", isUser);
            cv.put("created_at", ts);
            cv.put("updated_at", System.currentTimeMillis());

            db.insertWithOnConflict("book_reviews", null, cv, SQLiteDatabase.CONFLICT_REPLACE);
            db.execSQL(
                "UPDATE books SET avg_rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM book_reviews WHERE book_id = ?), 0.0) WHERE id = ?",
                new Object[]{bookId, bookId}
            );
            db.setTransactionSuccessful();
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            db.endTransaction();
        }
    }

    public synchronized JSONArray getBookReviews(String externalKey) {
        JSONArray out = new JSONArray();
        if (externalKey == null || externalKey.trim().isEmpty()) return out;
        SQLiteDatabase db = getReadableDatabase();
        Cursor c = db.rawQuery(
            "SELECT r.external_review_id, r.author_name, r.rating, r.review_text, r.sentiment_tag, r.helpful_count, r.is_user, r.created_at "
            + "FROM book_reviews r JOIN books b ON r.book_id = b.id "
            + "WHERE b.external_key = ? ORDER BY r.is_user DESC, r.helpful_count DESC, r.created_at DESC",
            new String[]{externalKey.trim()}
        );
        try {
            while (c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("id", c.getString(0));
                o.put("authorName", c.getString(1));
                o.put("rating", c.getInt(2));
                o.put("text", c.getString(3));
                o.put("tag", c.getString(4));
                o.put("helpfulCount", c.getInt(5));
                o.put("isUser", c.getInt(6) == 1);
                o.put("ts", c.getLong(7));
                out.put(o);
            }
        } catch (Exception ignored) {
        } finally {
            c.close();
        }
        return out;
    }

    public synchronized boolean deleteBookReview(String externalKey, String reviewId) {
        if (externalKey == null || reviewId == null) return false;
        SQLiteDatabase db = getWritableDatabase();
        try {
            Cursor c = db.rawQuery("SELECT id FROM books WHERE external_key = ?", new String[]{externalKey.trim()});
            long bookId = -1L;
            try {
                if (c.moveToFirst()) bookId = c.getLong(0);
            } finally {
                c.close();
            }
            if (bookId <= 0L) return false;
            int rows = db.delete("book_reviews", "book_id = ? AND external_review_id = ?", new String[]{String.valueOf(bookId), reviewId});
            db.execSQL(
                "UPDATE books SET avg_rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM book_reviews WHERE book_id = ?), 0.0) WHERE id = ?",
                new Object[]{bookId, bookId}
            );
            return rows > 0;
        } catch (Exception e) {
            return false;
        }
    }

    public synchronized void toggleReviewHelpful(String externalKey, String reviewId, int delta) {
        if (externalKey == null || reviewId == null) return;
        SQLiteDatabase db = getWritableDatabase();
        try {
            db.execSQL(
                "UPDATE book_reviews SET helpful_count = MAX(0, helpful_count + ?) "
                + "WHERE external_review_id = ? AND book_id IN (SELECT id FROM books WHERE external_key = ?)",
                new Object[]{delta, reviewId, externalKey.trim()}
            );
        } catch (Exception ignored) { }
    }

    public synchronized void resetUser(long userId) {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            String[] args = new String[]{String.valueOf(userId)};
            db.delete("user_interactions", "user_id = ?", args);
            db.delete("user_book_status", "user_id = ?", args);
            db.delete("user_tag_affinity", "user_id = ?", args);
            db.delete("recommendation_impressions", "user_id = ?", args);
            db.delete("book_reviews", "user_id = ? AND is_user = 1", args);
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }
}
