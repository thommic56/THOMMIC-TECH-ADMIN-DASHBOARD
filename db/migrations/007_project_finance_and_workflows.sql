-- TT-BMS Migration 007: project-linked finance and idempotent workflow alerts.
-- Additive only. Apply as database owner to thommic_tech_staging after a backup.
BEGIN;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS project_id BIGINT;
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS project_id BIGINT;
ALTER TABLE admin_notifications ADD COLUMN IF NOT EXISTS notification_key VARCHAR(180);
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='invoices_project_id_fkey') THEN
    ALTER TABLE invoices ADD CONSTRAINT invoices_project_id_fkey FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='expenses_project_id_fkey') THEN
    ALTER TABLE expenses ADD CONSTRAINT expenses_project_id_fkey FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL;
  END IF;
END $$;
INSERT INTO admin_role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM admin_roles r CROSS JOIN admin_permissions p
WHERE r.role_key='accountant' AND p.permission_key='projects.view'
ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS invoices_project_currency_idx ON invoices(project_id,currency) WHERE project_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS expenses_project_currency_idx ON expenses(project_id,currency) WHERE project_id IS NOT NULL AND status='recorded';
CREATE UNIQUE INDEX IF NOT EXISTS admin_notifications_notification_key_uidx ON admin_notifications(notification_key) WHERE notification_key IS NOT NULL;
INSERT INTO schema_migrations(version,description)
VALUES('007_project_finance_and_workflows','Link invoices and expenses to projects; add deduplicated workflow notifications')
ON CONFLICT(version) DO NOTHING;
COMMIT;
