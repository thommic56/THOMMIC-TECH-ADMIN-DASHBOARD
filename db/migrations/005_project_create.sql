-- TT-BMS Migration 005: grant the application role the privileges needed to create projects.
-- Additive and safe to re-run. Apply to thommic_tech_staging first, after a backup.
BEGIN;

GRANT INSERT ON TABLE projects TO thommic_app;
DO $$
DECLARE seq text := pg_get_serial_sequence('projects','id');
BEGIN
  IF seq IS NOT NULL THEN
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO thommic_app', seq);
  END IF;
END $$;

INSERT INTO schema_migrations(version,description)
VALUES ('005_project_create','Grant application role project creation privileges')
ON CONFLICT (version) DO NOTHING;

COMMIT;
