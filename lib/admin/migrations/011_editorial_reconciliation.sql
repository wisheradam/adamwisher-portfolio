ALTER TABLE case_studies ADD COLUMN IF NOT EXISTS details TEXT;
ALTER TABLE knowledge_entries ADD COLUMN IF NOT EXISTS source_payload TEXT;
