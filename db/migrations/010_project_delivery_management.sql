-- TT-BMS Migration 010: project budgets, deliverables, task dependencies and time records.
-- Additive only. Apply to staging after a verified backup.
BEGIN;
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS budget_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS budget_currency CHAR(3) NOT NULL DEFAULT 'TZS';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='projects_budget_nonnegative') THEN
    ALTER TABLE projects ADD CONSTRAINT projects_budget_nonnegative CHECK (budget_amount IS NULL OR budget_amount >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='projects_budget_currency_format') THEN
    ALTER TABLE projects ADD CONSTRAINT projects_budget_currency_format CHECK (budget_currency ~ '^[A-Z]{3}$');
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS project_deliverables (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  due_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','submitted','approved','rejected','cancelled')),
  completed_at TIMESTAMPTZ,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS project_task_dependencies (
  task_id BIGINT NOT NULL REFERENCES project_tasks(id) ON DELETE RESTRICT,
  depends_on_task_id BIGINT NOT NULL REFERENCES project_tasks(id) ON DELETE RESTRICT,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(task_id, depends_on_task_id),
  CHECK(task_id <> depends_on_task_id)
);
CREATE TABLE IF NOT EXISTS project_time_entries (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  task_id BIGINT REFERENCES project_tasks(id) ON DELETE RESTRICT,
  staff_user_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  description VARCHAR(500),
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER GENERATED ALWAYS AS (GREATEST(1, CEIL(EXTRACT(EPOCH FROM (ended_at-started_at))/60.0)::INTEGER)) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK(ended_at > started_at),
  CHECK(ended_at-started_at <= INTERVAL '24 hours')
);
CREATE INDEX IF NOT EXISTS project_deliverables_project_idx ON project_deliverables(project_id,status,due_date);
CREATE INDEX IF NOT EXISTS project_dependencies_prerequisite_idx ON project_task_dependencies(depends_on_task_id);
CREATE INDEX IF NOT EXISTS project_time_entries_project_idx ON project_time_entries(project_id,started_at DESC);
CREATE INDEX IF NOT EXISTS project_time_entries_staff_idx ON project_time_entries(staff_user_id,started_at DESC);
REVOKE DELETE ON TABLE project_deliverables, project_task_dependencies, project_time_entries FROM thommic_app;
GRANT SELECT, INSERT, UPDATE ON TABLE project_deliverables, project_task_dependencies, project_time_entries TO thommic_app;
GRANT USAGE, SELECT ON SEQUENCE project_deliverables_id_seq, project_time_entries_id_seq TO thommic_app;
INSERT INTO schema_migrations(version,description)
VALUES('010_project_delivery_management','Add project budgets, deliverables, task dependencies and time tracking')
ON CONFLICT(version) DO NOTHING;
COMMIT;
