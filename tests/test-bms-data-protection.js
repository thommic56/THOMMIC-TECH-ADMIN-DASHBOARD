const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'db/migrations/008_business_data_protection.sql'), 'utf8');
const admin = fs.readFileSync(path.join(root, 'admin/admin.js'), 'utf8');

function check(condition, message) {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

check(/ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE/.test(migration), 'existing customers/projects default to active without data rewrite');
check(/archived_at TIMESTAMPTZ/.test(migration) && /archive_reason VARCHAR\(500\)/.test(migration), 'archive metadata is persisted');
check(/REVOKE DELETE ON TABLE[\s\S]*?FROM thommic_app/.test(migration), 'application role cannot hard-delete business records');
const revokeBlock = (migration.match(/REVOKE DELETE ON TABLE([\s\S]*?)FROM thommic_app;/) || [])[1] || '';
check(!/admin_sessions/.test(revokeBlock), 'session revocation remains outside the business-record delete restriction');
check(/ON DELETE RESTRICT/.test(migration), 'customer and project history is protected from cascading parent deletion');
check(/CREATE TABLE IF NOT EXISTS business_record_audit/.test(migration), 'metadata-only business audit table is created');
check(/SECURITY DEFINER/.test(migration) && /changed_fields/.test(migration), 'audit trigger writes field names without copying record values');
check(/customers\|projects/.test(server), 'archive endpoint is restricted to customers and projects');
check(/FOR UPDATE/.test(server) && /set_config\('app\.admin_user_id'/.test(server), 'archive operations lock records and attach the administrator actor');
check(/entity==='projects'\?'?,status/.test(server), 'customer archival does not assume a customer status column');
check(/outstanding invoices/.test(server) && /active projects/.test(server) && /open follow-ups/.test(server), 'customer archival checks active projects, invoices and follow-ups');
check(/Only completed or cancelled projects can be archived/.test(server) && /open milestones/.test(server), 'project archival requires a terminal project state and closed delivery work');
check(/SELECT id FROM customers WHERE id=\$1 AND is_archived=FALSE/.test(server), 'new projects cannot be created for archived customers');
check(/projects WHERE id=\$1 AND customer_id=\$2 AND is_archived=FALSE/.test(server), 'invoices cannot be linked to archived projects');
check(/archiveFilter/.test(admin) && /data-archive/.test(admin) && /archiveBusinessRecord/.test(admin), 'admin UI supports active/archived filtering and reversible archive actions');
console.log('Business data protection checks passed.');
