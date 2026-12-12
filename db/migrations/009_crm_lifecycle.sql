-- TT-BMS Migration 009: CRM lead qualification and lifecycle metadata.
-- Additive only; preserves all existing enquiries and customers.
-- Apply to staging after a verified backup.
BEGIN;

ALTER TABLE inquiries
  ADD COLUMN IF NOT EXISTS lead_source VARCHAR(80),
  ADD COLUMN IF NOT EXISTS priority VARCHAR(20) NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS estimated_value NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS converted_at TIMESTAMPTZ;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='inquiries_priority_allowed') THEN
    ALTER TABLE inquiries ADD CONSTRAINT inquiries_priority_allowed
      CHECK (priority IN ('low','normal','high','urgent'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='inquiries_estimated_value_nonnegative') THEN
    ALTER TABLE inquiries ADD CONSTRAINT inquiries_estimated_value_nonnegative
      CHECK (estimated_value IS NULL OR estimated_value >= 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS inquiries_status_created_idx
  ON inquiries(status, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS inquiries_lead_source_idx
  ON inquiries(lead_source) WHERE lead_source IS NOT NULL;
CREATE INDEX IF NOT EXISTS customer_follow_ups_open_due_idx
  ON customer_follow_ups(due_at, assigned_to) WHERE status='open';

INSERT INTO schema_migrations(version, description)
VALUES ('009_crm_lifecycle','Add lead qualification metadata and CRM lifecycle indexes')
ON CONFLICT (version) DO NOTHING;
COMMIT;
