-- In use by v0.1
CREATE TABLE backups (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE usage_daily (day TEXT NOT NULL, kind TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,kind));
-- Normalized model for later phases (not written by v0.1)
CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT, created_at INTEGER);
CREATE TABLE learner_profiles (user_id TEXT PRIMARY KEY, profile TEXT, updated_at INTEGER);
CREATE TABLE learning_events (id TEXT PRIMARY KEY, user_id TEXT, type TEXT, item_id TEXT, raw TEXT, created_at INTEGER);
CREATE TABLE language_items (id TEXT PRIMARY KEY, user_id TEXT, kind TEXT, text TEXT, meaning TEXT);
CREATE TABLE memory_states (item_id TEXT PRIMARY KEY, state TEXT, confidence REAL, evidence_quality TEXT, evidence_source TEXT, updated_at INTEGER);
CREATE TABLE review_schedule (item_id TEXT PRIMARY KEY, due_at INTEGER, interval_days REAL, ease REAL);
CREATE TABLE conversations (id TEXT PRIMARY KEY, user_id TEXT, character_id TEXT, created_at INTEGER);
CREATE TABLE messages (id TEXT PRIMARY KEY, conversation_id TEXT, role TEXT, body TEXT, created_at INTEGER);
CREATE TABLE consent_records (id TEXT PRIMARY KEY, user_id TEXT, kind TEXT, granted INTEGER, created_at INTEGER);
