-- THOMMIC TECH Business Management System (TT-BMS)
-- Migration 002: additive operational foundation.
-- Run as the database owner in pgAdmin, connected to thommic_tech_staging for this development release.
-- This migration preserves existing tables and records. It does not drop or rewrite existing data.
BEGIN;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(120) PRIMARY KEY,
  description TEXT NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_roles (
  id BIGSERIAL PRIMARY KEY,
  role_key VARCHAR(50) NOT NULL UNIQUE,
  role_name VARCHAR(100) NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_permissions (
  id BIGSERIAL PRIMARY KEY,
  permission_key VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_role_permissions (
  role_id BIGINT NOT NULL REFERENCES admin_roles(id) ON DELETE CASCADE,
  permission_id BIGINT NOT NULL REFERENCES admin_permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS customer_notes (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT TRUE,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_follow_ups (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
  inquiry_id BIGINT REFERENCES inquiries(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  details TEXT,
  due_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed','cancelled')),
  assigned_to BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (customer_id IS NOT NULL OR inquiry_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS project_tasks (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','blocked','done','cancelled')),
  priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  assigned_to BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  start_date DATE,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_milestones (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  due_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','delayed','cancelled')),
  completed_at TIMESTAMPTZ,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS expenses (
  id BIGSERIAL PRIMARY KEY,
  expense_number VARCHAR(50) UNIQUE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'TZS',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method VARCHAR(50),
  reference VARCHAR(150),
  vendor_name VARCHAR(200),
  status VARCHAR(30) NOT NULL DEFAULT 'recorded' CHECK (status IN ('recorded','voided')),
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES service_categories(id) ON DELETE SET NULL,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  short_description VARCHAR(500),
  description TEXT,
  pricing_type VARCHAR(30) NOT NULL DEFAULT 'quote' CHECK (pricing_type IN ('quote','fixed','starting_at','hourly')),
  price NUMERIC(14,2) CHECK (price IS NULL OR price >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'TZS',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  summary VARCHAR(500),
  description TEXT,
  category VARCHAR(100),
  technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
  project_url TEXT,
  image_path TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'concept' CHECK (status IN ('concept','in_progress','completed','archived')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS website_content (
  id BIGSERIAL PRIMARY KEY,
  content_key VARCHAR(160) NOT NULL UNIQUE,
  content_group VARCHAR(100) NOT NULL,
  locale VARCHAR(10) NOT NULL DEFAULT 'en',
  title VARCHAR(250),
  body JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_documents (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
  project_id BIGINT REFERENCES projects(id) ON DELETE SET NULL,
  document_type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size >= 0),
  visibility VARCHAR(20) NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal','customer')),
  uploaded_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_notifications (
  id BIGSERIAL PRIMARY KEY,
  admin_user_id BIGINT REFERENCES admin_users(id) ON DELETE CASCADE,
  notification_type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  target_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_templates (
  id BIGSERIAL PRIMARY KEY,
  template_key VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  subject VARCHAR(250) NOT NULL,
  html_body TEXT NOT NULL,
  text_body TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value JSONB NOT NULL,
  is_secret BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS system_backup_logs (
  id BIGSERIAL PRIMARY KEY,
  backup_type VARCHAR(30) NOT NULL,
  storage_location TEXT,
  status VARCHAR(30) NOT NULL CHECK (status IN ('started','completed','failed')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS customer_notes_customer_created_idx ON customer_notes(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS customer_followups_due_status_idx ON customer_follow_ups(status, due_at);
CREATE INDEX IF NOT EXISTS project_tasks_project_status_idx ON project_tasks(project_id, status);
CREATE INDEX IF NOT EXISTS project_tasks_assignee_due_idx ON project_tasks(assigned_to, due_date);
CREATE INDEX IF NOT EXISTS project_milestones_project_due_idx ON project_milestones(project_id, due_date);
CREATE INDEX IF NOT EXISTS expenses_date_idx ON expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS expenses_category_idx ON expenses(category);
CREATE INDEX IF NOT EXISTS services_published_order_idx ON services(is_published, sort_order);
CREATE INDEX IF NOT EXISTS portfolio_published_order_idx ON portfolio_items(is_published, sort_order);
CREATE INDEX IF NOT EXISTS website_content_group_locale_idx ON website_content(content_group, locale);
CREATE INDEX IF NOT EXISTS business_documents_customer_idx ON business_documents(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_notifications_user_created_idx ON admin_notifications(admin_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_notifications_unread_idx ON admin_notifications(admin_user_id) WHERE read_at IS NULL;

INSERT INTO admin_roles(role_key, role_name, description, is_system) VALUES
 ('admin','Administrator','Full business system administration',TRUE),
 ('manager','Manager','Manage customers, enquiries and projects',TRUE),
 ('accountant','Accountant','Manage quotations, invoices, payments and expenses',TRUE),
 ('support','Support','Handle enquiries and customer communications',TRUE),
 ('staff','Staff','Limited operational access',TRUE)
ON CONFLICT (role_key) DO NOTHING;

INSERT INTO admin_permissions(permission_key, description) VALUES
 ('dashboard.view','View executive dashboard'),('customers.view','View customers'),('customers.manage','Create and update customers'),
 ('leads.view','View enquiries and leads'),('leads.manage','Manage enquiries and follow-ups'),
 ('projects.view','View projects'),('projects.manage','Manage projects, tasks and milestones'),
 ('finance.view','View financial records'),('finance.manage','Manage quotations, invoices, payments and expenses'),
 ('ai.view','View AI conversations'),('ai.manage','Manage chatbot configuration'),
 ('website.manage','Manage public website content'),('staff.manage','Manage staff and permissions'),
 ('reports.view','View and export reports'),('system.manage','Manage system settings and backups')
ON CONFLICT (permission_key) DO NOTHING;

-- Default permissions are templates for future RBAC enforcement. Existing admin_users.role is preserved.
INSERT INTO admin_role_permissions(role_id, permission_id)
SELECT r.id,p.id FROM admin_roles r CROSS JOIN admin_permissions p
WHERE r.role_key='admin' ON CONFLICT DO NOTHING;
INSERT INTO admin_role_permissions(role_id, permission_id)
SELECT r.id,p.id FROM admin_roles r JOIN admin_permissions p ON p.permission_key IN
 ('dashboard.view','customers.view','customers.manage','leads.view','leads.manage','projects.view','projects.manage','reports.view')
WHERE r.role_key='manager' ON CONFLICT DO NOTHING;
INSERT INTO admin_role_permissions(role_id, permission_id)
SELECT r.id,p.id FROM admin_roles r JOIN admin_permissions p ON p.permission_key IN
 ('dashboard.view','customers.view','finance.view','finance.manage','reports.view')
WHERE r.role_key='accountant' ON CONFLICT DO NOTHING;
INSERT INTO admin_role_permissions(role_id, permission_id)
SELECT r.id,p.id FROM admin_roles r JOIN admin_permissions p ON p.permission_key IN
 ('dashboard.view','customers.view','leads.view','leads.manage','ai.view')
WHERE r.role_key='support' ON CONFLICT DO NOTHING;
INSERT INTO admin_role_permissions(role_id, permission_id)
SELECT r.id,p.id FROM admin_roles r JOIN admin_permissions p ON p.permission_key IN
 ('dashboard.view','customers.view','leads.view','projects.view')
WHERE r.role_key='staff' ON CONFLICT DO NOTHING;

-- Grant the application role access to new operational tables. The schema owner still controls DDL.
GRANT SELECT, INSERT, UPDATE, DELETE ON
 admin_roles, admin_permissions, admin_role_permissions, customer_notes, customer_follow_ups,
 project_tasks, project_milestones, expenses, service_categories, services, portfolio_items,
 website_content, business_documents, admin_notifications, email_templates, business_settings,
 system_backup_logs TO thommic_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO thommic_app;

INSERT INTO schema_migrations(version, description)
VALUES ('002_bms_operations_foundation', 'Additive TT-BMS operational tables, indexes and role/permission templates')
ON CONFLICT (version) DO NOTHING;

COMMIT;
