-- TT-BMS Migration 008: business-data preservation, reversible archival,
-- application-role delete restrictions, and metadata-only audit history.
-- Run as the database owner against staging after taking a verified backup.
-- This migration does not delete or rewrite existing business records.
BEGIN;

-- Reversible archival fields. Existing rows remain active by default.
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS archived_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS archive_reason VARCHAR(500);
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS archived_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS archive_reason VARCHAR(500);

CREATE INDEX IF NOT EXISTS customers_active_created_idx
  ON customers(created_at DESC, id DESC) WHERE is_archived=FALSE;
CREATE INDEX IF NOT EXISTS customers_archived_idx
  ON customers(archived_at DESC, id DESC) WHERE is_archived=TRUE;
CREATE INDEX IF NOT EXISTS projects_active_created_idx
  ON projects(created_at DESC, id DESC) WHERE is_archived=FALSE;
CREATE INDEX IF NOT EXISTS projects_archived_idx
  ON projects(archived_at DESC, id DESC) WHERE is_archived=TRUE;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='customers_archive_state_consistent') THEN
    ALTER TABLE customers ADD CONSTRAINT customers_archive_state_consistent
      CHECK ((is_archived=FALSE AND archived_at IS NULL) OR (is_archived=TRUE AND archived_at IS NOT NULL));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='projects_archive_state_consistent') THEN
    ALTER TABLE projects ADD CONSTRAINT projects_archive_state_consistent
      CHECK ((is_archived=FALSE AND archived_at IS NULL) OR (is_archived=TRUE AND archived_at IS NOT NULL));
  END IF;
END $$;

-- Prevent accidental parent deletion from cascading away customer/project history.
-- The application role is separately denied DELETE on these business tables below.
ALTER TABLE customer_notes DROP CONSTRAINT IF EXISTS customer_notes_customer_id_fkey;
ALTER TABLE customer_notes ADD CONSTRAINT customer_notes_customer_id_fkey
  FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE RESTRICT;
ALTER TABLE customer_interactions DROP CONSTRAINT IF EXISTS customer_interactions_customer_id_fkey;
ALTER TABLE customer_interactions ADD CONSTRAINT customer_interactions_customer_id_fkey
  FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE RESTRICT;
ALTER TABLE project_tasks DROP CONSTRAINT IF EXISTS project_tasks_project_id_fkey;
ALTER TABLE project_tasks ADD CONSTRAINT project_tasks_project_id_fkey
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE RESTRICT;
ALTER TABLE project_milestones DROP CONSTRAINT IF EXISTS project_milestones_project_id_fkey;
ALTER TABLE project_milestones ADD CONSTRAINT project_milestones_project_id_fkey
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE RESTRICT;

-- The application updates customer details on new enquiries and updates project status.
GRANT UPDATE ON TABLE customers, projects TO thommic_app;

-- The Node application has no legitimate hard-delete workflow for business records.
-- Keep DELETE on admin_sessions because logout/session revocation requires it.
REVOKE DELETE ON TABLE
  customers, projects, quotations, invoices, payments, invoice_payment_records,
  expenses, customer_notes, customer_follow_ups, customer_interactions,
  project_tasks, project_milestones, business_documents, activity_logs,
  admin_roles, admin_permissions, admin_role_permissions, admin_notifications,
  services, service_categories, portfolio_items, website_content, email_templates,
  business_settings, system_backup_logs
FROM thommic_app;

-- Metadata-only audit log: values/PII are intentionally not copied into this table.
CREATE TABLE IF NOT EXISTS business_record_audit (
  id BIGSERIAL PRIMARY KEY,
  record_table VARCHAR(80) NOT NULL,
  record_id TEXT NOT NULL,
  operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT','UPDATE','DELETE')),
  changed_fields TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  actor_admin_user_id BIGINT,
  database_session_user TEXT NOT NULL,
  application_name TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS business_record_audit_record_idx
  ON business_record_audit(record_table, record_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS business_record_audit_time_idx
  ON business_record_audit(occurred_at DESC);
REVOKE ALL ON business_record_audit FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON business_record_audit FROM thommic_app;
GRANT SELECT ON business_record_audit TO thommic_app;

CREATE OR REPLACE FUNCTION ttbms_audit_business_record_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  old_row JSONB;
  new_row JSONB;
  row_id TEXT;
  fields TEXT[];
  actor_value TEXT;
BEGIN
  IF TG_OP='INSERT' THEN
    new_row := to_jsonb(NEW);
    row_id := new_row->>'id';
    SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::TEXT[])
      INTO fields FROM jsonb_object_keys(new_row) AS k;
  ELSIF TG_OP='DELETE' THEN
    old_row := to_jsonb(OLD);
    row_id := old_row->>'id';
    SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::TEXT[])
      INTO fields FROM jsonb_object_keys(old_row) AS k;
  ELSE
    old_row := to_jsonb(OLD);
    new_row := to_jsonb(NEW);
    row_id := new_row->>'id';
    SELECT COALESCE(array_agg(n.key ORDER BY n.key), ARRAY[]::TEXT[])
      INTO fields
      FROM jsonb_each(new_row) n
      JOIN jsonb_each(old_row) o USING (key)
      WHERE n.value IS DISTINCT FROM o.value;
  END IF;

  actor_value := NULLIF(current_setting('app.admin_user_id', TRUE), '');
  INSERT INTO public.business_record_audit(
    record_table, record_id, operation, changed_fields,
    actor_admin_user_id, database_session_user, application_name
  ) VALUES (
    TG_TABLE_NAME, COALESCE(row_id, 'unknown'), TG_OP, fields,
    CASE WHEN actor_value ~ '^[0-9]+$' THEN actor_value::BIGINT ELSE NULL END,
    session_user, current_setting('application_name', TRUE)
  );

  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION ttbms_audit_business_record_change() FROM PUBLIC;

DO $$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'customers','projects','quotations','invoices','invoice_payment_records','expenses','payments'
  ] LOOP
    IF to_regclass(format('public.%I', table_name)) IS NOT NULL THEN
      EXECUTE format('DROP TRIGGER IF EXISTS ttbms_business_record_audit ON public.%I', table_name);
      EXECUTE format(
        'CREATE TRIGGER ttbms_business_record_audit AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.ttbms_audit_business_record_change()',
        table_name
      );
    END IF;
  END LOOP;
END $$;

INSERT INTO schema_migrations(version, description)
VALUES ('008_business_data_protection','Add reversible customer/project archival, restrict hard deletes, protect history and audit business-record changes')
ON CONFLICT (version) DO NOTHING;
COMMIT;
