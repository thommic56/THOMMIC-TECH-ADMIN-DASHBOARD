-- TT-BMS Migration 011: controlled quotation conversion and customer statements.
-- Additive only; preserves all historical quotation and invoice records.
BEGIN;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS converted_invoice_id BIGINT;
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS converted_at TIMESTAMPTZ;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='quotations_converted_invoice_id_fkey') THEN
    ALTER TABLE quotations ADD CONSTRAINT quotations_converted_invoice_id_fkey
      FOREIGN KEY(converted_invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT;
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS quotations_converted_invoice_uidx
  ON quotations(converted_invoice_id) WHERE converted_invoice_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS quotations_customer_status_idx ON quotations(customer_id,status,created_at DESC);
GRANT SELECT, UPDATE ON quotations TO thommic_app;
INSERT INTO schema_migrations(version,description)
VALUES('011_finance_conversion_and_statements','Add auditable one-time quotation-to-invoice conversion and customer account statements')
ON CONFLICT(version) DO NOTHING;
COMMIT;
