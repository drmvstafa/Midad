-- ============================================================================
-- Midad (مداد) — Scalable Hybrid Recommendation Engine Relational Schema
-- Target Engine: PostgreSQL 14+ (mirrors on-device Android SQLite engine)
-- Groups:
--   1. Books & Weighted Micro-Tags (books, tags, book_tags)
--   2. User Tracking & Signals (user_interactions, user_book_status)
--   3. Pre-Aggregated User Affinity Profile (user_tag_affinity)
--   4. Impression Cooldown & Anti-Repetition (recommendation_impressions)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Books & Micro-Tags
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS books (
    id BIGSERIAL PRIMARY KEY,
    external_key VARCHAR(160) UNIQUE,
    title VARCHAR(255) NOT NULL,
    author_id BIGINT NOT NULL,
    page_count INT CHECK (page_count IS NULL OR page_count > 0),
    reading_difficulty VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (reading_difficulty IN ('light', 'medium', 'deep')), -- خفيف، متوسط، عميق
    avg_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
    downloads_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    tag_type VARCHAR(20) NOT NULL
        CHECK (tag_type IN ('category', 'sub_category', 'topic', 'mood'))
);

CREATE TABLE IF NOT EXISTS book_tags (
    book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    relevance_weight DECIMAL(3, 2) NOT NULL DEFAULT 1.00
        CHECK (relevance_weight >= 0.10 AND relevance_weight <= 1.00), -- من 0.1 إلى 1.0
    PRIMARY KEY (book_id, tag_id)
);

-- ----------------------------------------------------------------------------
-- 2. User Behavior Tracking & Signals
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS user_interactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    action_type VARCHAR(30) NOT NULL
        CHECK (action_type IN (
            'view_details', 'download', 'highlight',
            'complete_80', 'rate_high', 'abandon',
            'rate_low', 'dismiss'
        )),
    -- النقاط: (+2, +5, +4, +10, +8, -3, -3, -3)
    action_score INT NOT NULL,
    dedupe_key VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_book_status (
    user_id BIGINT NOT NULL,
    book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('downloaded', 'reading', 'completed', 'abandoned', 'wishlist')),
    progress_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00
        CHECK (progress_percentage >= 0.00 AND progress_percentage <= 100.00),
    rating SMALLINT CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
    last_opened_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, book_id)
);

-- ----------------------------------------------------------------------------
-- 3. Pre-Aggregated User Affinity Matrix (O(1) Profile Read per Request)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS user_tag_affinity (
    user_id BIGINT NOT NULL,
    tag_id INT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    affinity_score DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    interaction_count INT NOT NULL DEFAULT 1,
    last_interacted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, tag_id)
);

-- ----------------------------------------------------------------------------
-- 4. Recommendation Impressions & 30-Day Cooldown Cache
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS recommendation_impressions (
    user_id BIGINT NOT NULL,
    book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    recommendation_reason VARCHAR(50), -- مثل: ('because_you_read_X', 'trending', 'topic_match')
    shown_count INT NOT NULL DEFAULT 1,
    is_clicked BOOLEAN NOT NULL DEFAULT FALSE,
    cooldown_until TIMESTAMP NULL, -- يُضبط لـ 30 يوماً عند بلوغ 3 مرات ظهور دون نقر
    last_shown_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, book_id)
);

CREATE TABLE IF NOT EXISTS book_reviews (
    id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL,
    author_name VARCHAR(120) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT NOT NULL,
    sentiment_tag VARCHAR(60),
    helpful_count INT NOT NULL DEFAULT 0,
    is_user BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 5. Performance Indexes
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_user_affinity
    ON user_tag_affinity (user_id, affinity_score DESC);

CREATE INDEX IF NOT EXISTS idx_book_tags_tag
    ON book_tags (tag_id, relevance_weight DESC);

CREATE INDEX IF NOT EXISTS idx_user_status
    ON user_book_status (user_id, book_id);

CREATE INDEX IF NOT EXISTS idx_user_interactions_user_dedupe
    ON user_interactions (user_id, dedupe_key);

CREATE INDEX IF NOT EXISTS idx_rec_impressions_cooldown
    ON recommendation_impressions (user_id, cooldown_until, is_clicked);

CREATE INDEX IF NOT EXISTS idx_book_reviews_book
    ON book_reviews (book_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 6. Trigger: Incremental Materialized Affinity Update on Each Interaction
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_sync_user_tag_affinity()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_tag_affinity (user_id, tag_id, affinity_score, interaction_count, last_interacted_at)
    SELECT
        NEW.user_id,
        bt.tag_id,
        ROUND((NEW.action_score * bt.relevance_weight)::numeric, 2),
        1,
        NEW.created_at
    FROM book_tags bt
    WHERE bt.book_id = NEW.book_id
    ON CONFLICT (user_id, tag_id) DO UPDATE
    SET
        affinity_score = user_tag_affinity.affinity_score + EXCLUDED.affinity_score,
        interaction_count = user_tag_affinity.interaction_count + 1,
        last_interacted_at = GREATEST(user_tag_affinity.last_interacted_at, EXCLUDED.last_interacted_at);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_user_interaction_affinity ON user_interactions;
CREATE TRIGGER trg_user_interaction_affinity
    AFTER INSERT ON user_interactions
    FOR EACH ROW
    EXECUTE FUNCTION fn_sync_user_tag_affinity();

-- ----------------------------------------------------------------------------
-- 7. Trigger: Automatic 30-Day Cooldown After 3 Unclicked Impressions
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_update_impression_cooldown()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_clicked THEN
        NEW.cooldown_until := NULL;
        NEW.shown_count := 0;
    ELSIF NEW.shown_count >= 3 AND NEW.cooldown_until IS NULL THEN
        NEW.cooldown_until := NEW.last_shown_at + INTERVAL '30 days';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_impression_cooldown ON recommendation_impressions;
CREATE TRIGGER trg_impression_cooldown
    BEFORE INSERT OR UPDATE ON recommendation_impressions
    FOR EACH ROW
    EXECUTE FUNCTION fn_update_impression_cooldown();

-- ----------------------------------------------------------------------------
-- 8. Production Recommendation Ranking Query (Exponential Time Decay)
-- Parameters: :current_user_id (BIGINT), :limit (INT)
-- ----------------------------------------------------------------------------
/*
SELECT
    b.id AS book_id,
    b.title,
    b.reading_difficulty,
    SUM(
        uta.affinity_score * bt.relevance_weight *
        EXP(-0.05 * GREATEST(0, EXTRACT(EPOCH FROM (NOW() - uta.last_interacted_at)) / 86400.0))
    ) AS final_recommendation_score
FROM books b
JOIN book_tags bt ON b.id = bt.book_id
JOIN user_tag_affinity uta ON bt.tag_id = uta.tag_id AND uta.user_id = :current_user_id
LEFT JOIN user_book_status ubs
    ON b.id = ubs.book_id AND ubs.user_id = :current_user_id
LEFT JOIN recommendation_impressions ri
    ON b.id = ri.book_id AND ri.user_id = :current_user_id
WHERE ubs.book_id IS NULL
  AND (ri.cooldown_until IS NULL OR ri.cooldown_until < NOW())
GROUP BY b.id, b.title, b.reading_difficulty
ORDER BY final_recommendation_score DESC
LIMIT :limit;
*/
