-- THOMMIC TECH TT-BMS Migration 004: staff administration and runtime RBAC support.
-- Additive only: preserves existing admin_users records and current role values.
BEGIN;

-- Ensure the standard role and permission catalogue exists even if migration 002
-- was partially applied previously.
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

-- Make permission templates deterministic and ensure admin has every permission.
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

CREATE INDEX IF NOT EXISTS admin_users_role_active_idx ON admin_users(role,is_active);
CREATE INDEX IF NOT EXISTS admin_sessions_user_expiry_idx ON admin_sessions(admin_user_id,expires_at);

INSERT INTO schema_migrations(version,description)
VALUES('004_staff_and_rbac_enforcement','Staff account administration and runtime role permission enforcement')
ON CONFLICT(version) DO NOTHING;
COMMIT;
