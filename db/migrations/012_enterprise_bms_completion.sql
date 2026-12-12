-- TT-BMS Migration 012: Enterprise BMS completion
-- Covers: DB permissions/integrity, auth hardening, CRM assignment, tax/discount & credit notes,
-- private documents, and scoped read-only customer portal tokens.
-- Additive only; safe to run against staging after backup.

BEGIN;

-- 1. Tighten application role permissions
REVOKE DELETE ON TABLE inquiries, admin_users, assistant_conversations FROM thommic_app;
REVOKE TRUNCATE ON TABLE
  customers, projects, quotations, invoices, payments, invoice_payment_records,
  expenses, inquiries, admin_users, assistant_conversations,
  customer_notes, customer_follow_ups, customer_interactions,
  project_tasks, project_milestones, project_deliverables, project_task_dependencies, project_time_entries,
  business_documents, activity_logs, admin_notifications,
  services, service_categories, portfolio_items, website_content, email_templates,
  business_settings, system_backup_logs
FROM thommic_app;

-- 2. Auth hardening columns
ALTER TABLE admin_users
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

ALTER TABLE admin_sessions
  ADD COLUMN IF NOT EXISTS ip_address VARCHAR(100),
  ADD COLUMN IF NOT EXISTS user_agent VARCHAR(300),
  ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 3. CRM lead ownership & customer email index
ALTER TABLE inquiries
  ADD COLUMN IF NOT EXISTS assigned_to BIGINT REFERENCES admin_users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS inquiries_assigned_to_idx ON inquiries(assigned_to);
CREATE INDEX IF NOT EXISTS customers_email_lower_idx ON customers(LOWER(TRIM(email))) WHERE email IS NOT NULL;

-- 4. Commercial tax, discount, and credit notes
ALTER TABLE quotations
  ADD COLUMN IF NOT EXISTS tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0;

ALTER TABLE invoices
  ADD COLUMN IF NOT EXISTS tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='quotations_tax_discount_check') THEN
    ALTER TABLE quotations ADD CONSTRAINT quotations_tax_discount_check
      CHECK (tax_rate >= 0 AND tax_rate <= 100 AND discount_amount >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='invoices_tax_discount_check') THEN
    ALTER TABLE invoices ADD CONSTRAINT invoices_tax_discount_check
      CHECK (tax_rate >= 0 AND tax_rate <= 100 AND discount_amount >= 0);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS invoice_credit_notes (
  id BIGSERIAL PRIMARY KEY,
  credit_note_number VARCHAR(60) NOT NULL UNIQUE,
  invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'TZS',
  reason VARCHAR(500) NOT NULL,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS invoice_credit_notes_invoice_idx ON invoice_credit_notes(invoice_id, created_at DESC);

-- 5. Scoped read-only customer portal tokens
CREATE TABLE IF NOT EXISTS customer_portal_tokens (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS customer_portal_tokens_customer_idx ON customer_portal_tokens(customer_id, expires_at DESC);

-- 6. Grants for thommic_app
GRANT SELECT, INSERT, UPDATE ON TABLE customers, inquiries, business_documents, email_templates, business_settings TO thommic_app;
GRANT SELECT, INSERT ON TABLE invoice_credit_notes, customer_portal_tokens TO thommic_app;
GRANT UPDATE (revoked_at) ON TABLE customer_portal_tokens TO thommic_app;
GRANT UPDATE (must_change_password, failed_login_attempts, locked_until, password_hash) ON TABLE admin_users TO thommic_app;
GRANT UPDATE (last_seen_at) ON TABLE admin_sessions TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE
  customers_id_seq, inquiries_id_seq, business_documents_id_seq,
  invoice_credit_notes_id_seq, customer_portal_tokens_id_seq
TO thommic_app;

REVOKE DELETE, TRUNCATE ON TABLE invoice_credit_notes, customer_portal_tokens FROM thommic_app;

INSERT INTO schema_migrations(version, description)
VALUES('012_enterprise_bms_completion', 'DB hardening, auth lifecycle, CRM assignment, tax/credit notes, documents and customer portal')
ON CONFLICT(version) DO NOTHING;

COMMIT;
