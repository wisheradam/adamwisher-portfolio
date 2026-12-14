ALTER TABLE publication_snapshots DROP CONSTRAINT IF EXISTS publication_snapshots_entity_type_check;
ALTER TABLE publication_snapshots ADD CONSTRAINT publication_snapshots_entity_type_check
CHECK(entity_type IN ('experience','education_records','certifications','products','releases','timeline_events','projects'));
INSERT INTO publication_snapshots(entity_type,entity_id,payload,published_at,published_by)
SELECT 'projects',id,row_to_json(p)::text,COALESCE(published_at,updated_at),updated_by
FROM projects p WHERE status='PUBLISHED' AND deleted_at IS NULL
AND NOT EXISTS (SELECT 1 FROM admin_schema_migrations WHERE version='009_project_publications')
ON CONFLICT DO NOTHING;
INSERT INTO publication_history(id,entity_type,entity_id,payload,published_at,published_by)
SELECT 'baseline:projects:' || entity_id,entity_type,entity_id,payload,published_at,published_by
FROM publication_snapshots WHERE entity_type='projects'
AND NOT EXISTS (SELECT 1 FROM admin_schema_migrations WHERE version='009_project_publications')
ON CONFLICT DO NOTHING;
CREATE UNIQUE INDEX IF NOT EXISTS publication_snapshots_project_slug
ON publication_snapshots ((payload::jsonb->>'slug')) WHERE entity_type='projects';
