CREATE TABLE IF NOT EXISTS publication_history (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  published_at TEXT NOT NULL,
  published_by TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS publication_history_entity ON publication_history(entity_type,entity_id,published_at,id);
INSERT INTO publication_history(id,entity_type,entity_id,payload,published_at,published_by)
SELECT 'baseline:' || entity_type || ':' || entity_id,entity_type,entity_id,payload,published_at,published_by
FROM publication_snapshots ON CONFLICT(id) DO NOTHING;
