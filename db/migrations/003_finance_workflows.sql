-- TT-BMS Migration 003: quotation, invoice and payment workflows.
-- Additive only. Existing financial records and legacy payments are preserved.
BEGIN;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS subtotal NUMERIC(14,2) NOT NULL DEFAULT 0;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS valid_until DATE;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS subtotal NUMERIC(14,2) NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS invoice_payment_records (
  id BIGSERIAL PRIMARY KEY,
  invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  reference VARCHAR(150),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  request_key VARCHAR(100) UNIQUE,
  received_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS invoice_payment_records_invoice_date_idx ON invoice_payment_records(invoice_id,payment_date DESC);
CREATE INDEX IF NOT EXISTS invoice_payment_records_date_idx ON invoice_payment_records(payment_date DESC);
GRANT SELECT, INSERT ON invoice_payment_records TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE invoice_payment_records_id_seq TO thommic_app;
GRANT UPDATE ON TABLE quotations, invoices TO thommic_app;
INSERT INTO schema_migrations(version,description)
VALUES ('003_finance_workflows','Add quotation/invoice item metadata and auditable invoice payment records')
ON CONFLICT (version) DO NOTHING;
COMMIT;
