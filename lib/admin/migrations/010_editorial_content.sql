ALTER TABLE publication_snapshots DROP CONSTRAINT IF EXISTS publication_snapshots_entity_type_check;
ALTER TABLE publication_snapshots ADD CONSTRAINT publication_snapshots_entity_type_check
CHECK(entity_type IN ('experience','education_records','certifications','products','releases','timeline_events','projects','case_studies','knowledge_entries'));
CREATE TABLE IF NOT EXISTS case_studies (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT,
 status TEXT NOT NULL DEFAULT 'DRAFT', visibility TEXT NOT NULL DEFAULT 'PRIVATE',
 published_at TEXT, deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS knowledge_entries (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, category TEXT NOT NULL,
 evidence_label TEXT, evidence_url TEXT, approved_for_public BOOLEAN NOT NULL DEFAULT FALSE,
 status TEXT NOT NULL DEFAULT 'DRAFT', visibility TEXT NOT NULL DEFAULT 'PRIVATE',
 published_at TEXT, deleted_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT NOT NULL
);
INSERT INTO case_studies(id,title,summary,created_at,updated_at,updated_by) VALUES
('ai-support-assistant','AI Assistant for Technical & VIP Support','A grounded assistant that turns verified company knowledge, product data, and CPQ rules into fast, traceable answers inside CRM.','2026-12-14','2026-12-14','migration'),
('business-systems-transformation','Business Systems Transformation','A research-led roadmap for moving from a fragmented Zoho environment to Salesforce, NetSuite, and Slack—with CPQ at the center.','2026-12-14','2026-12-14','migration'),
('check2go','Check2Go','A travel startup led end to end—from the first idea to a working alpha and investment preparation.','2026-12-14','2026-12-14','migration'),
('innova-knowledge-base','Knowledge & Training Ecosystem','A governed knowledge system connecting product truth, support, training, certification, and company-wide operating standards.','2026-12-14','2026-12-14','migration'),
('prescription-medication-marketplace','Prescription Medication Sales & Delivery in a Marketplace','A full-cycle healthcare product concept for turning prescription search, verification, checkout, delivery, and repeat medication management into one digital journey.','2026-12-14','2026-12-14','migration'),
('single-source-of-truth','Single Source of Truth','A company-wide synchronization initiative connecting product, sales, manufacturing, logistics, and engineering data into one unified ecosystem.','2026-12-14','2026-12-14','migration')
ON CONFLICT(id) DO NOTHING;
