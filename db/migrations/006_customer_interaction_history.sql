-- TT-BMS Migration 006: auditable customer communication history.
-- Additive only. Apply to thommic_tech_staging first after a backup.
BEGIN;

CREATE TABLE IF NOT EXISTS customer_interactions (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  interaction_type VARCHAR(30) NOT NULL CHECK (interaction_type IN ('call','email','meeting','message','support','other')),
  subject VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  happened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (length(trim(subject)) > 0),
  CHECK (length(trim(summary)) > 0)
);

CREATE INDEX IF NOT EXISTS customer_interactions_customer_time_idx
  ON customer_interactions(customer_id, happened_at DESC, id DESC);
GRANT SELECT, INSERT ON customer_interactions TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE customer_interactions_id_seq TO thommic_app;

INSERT INTO schema_migrations(version, description)
VALUES ('006_customer_interaction_history','Add auditable customer communication history')
ON CONFLICT (version) DO NOTHING;
COMMIT;
