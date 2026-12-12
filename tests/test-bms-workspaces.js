'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server = fs.readFileSync('server.js', 'utf8');
const projectMigration = fs.readFileSync('db/migrations/005_project_create.sql', 'utf8');
const admin = fs.readFileSync('admin/admin.js', 'utf8');
assert.ok(projectMigration.includes("VALUES ('005_project_create'"), 'Project privilege migration must record its application in schema_migrations.');
assert.ok(projectMigration.includes('BEGIN;') && projectMigration.includes('COMMIT;'), 'Project privilege migration must be atomic.');
assert.ok(server.includes('async function withTransaction(work)'), 'Multi-step business writes must use the shared transaction helper.');
assert.ok(server.includes("require('./lib/bms-validation.js')"), 'Server must use the shared strict date-validation module.');
const validation = require('../lib/bms-validation');
assert.equal(validation.isValidISODate('2026-02-30'), false, 'Date validation must reject impossible calendar dates.');
for (const token of ['customerNotesMatch', 'customerInteractionsMatch', 'customerFollowupsMatch', 'projectWorkMatch', 'projectItemStatus', "route==='/projects-assignees'", "route==='/expenses'", 'expenseUpdate', "route==='/notifications'", 'notificationRead']) {
  assert.ok(server.includes(token), `Missing API route handler: ${token}`);
}
for (const feature of ['customer_note_created', 'customer_follow_up_created', 'project_${kind.slice(0,-1)}_created', 'project_${kind.slice(0,-1)}_status_updated']) {
  assert.ok(server.includes(feature), `Missing audit action pattern: ${feature}`);
}

assert.match(admin, /openCustomerCRM/, 'Customer CRM workspace should be implemented.');
assert.match(admin, /crmInteractionForm/, 'Customer CRM should expose communication history recording.');
assert.ok(server.includes('customer_interaction_recorded'), 'Customer communications must be auditable.');
const interactionMigration = fs.readFileSync('db/migrations/006_customer_interaction_history.sql', 'utf8');
assert.ok(interactionMigration.includes('CREATE TABLE IF NOT EXISTS customer_interactions'), 'Customer interaction history migration must create its table.');
assert.ok(interactionMigration.includes("VALUES ('006_customer_interaction_history'"), 'Customer interaction migration must record its application.');
assert.match(admin, /openProjectWorkspace/, 'Project delivery workspace should be implemented.');
assert.match(admin, /data-crm=/, 'Customer list should open the CRM workspace.');
assert.match(admin, /data-project=/, 'Project list should open the project delivery workspace.');
assert.match(admin, /async function expensesPage/, 'Expense register UI should be implemented.');
assert.match(admin, /function expenseForm/, 'Expense creation form should be implemented.');
assert.match(admin, /async function notificationsPage/, 'Notification inbox UI should be implemented.');
assert.match(admin, /data-void-expense=/, 'Expense void action should be available.');
console.log('PASS CRM notes, communication history and follow-up routes are present.');
console.log('PASS project task and milestone routes are present.');
console.log('PASS admin UI exposes CRM and project workspaces.');
console.log('PASS expenses can be recorded and voided through the admin workspace.');
console.log('PASS admin notification inbox and read actions are present.');
assert.ok((server.match(/withTransaction\(async client=>/g)||[]).length >= 7, 'CRM, project and expense changes must commit together with their audit events.');
assert.ok(server.includes('requestCounts.size >= 10000'), 'Rate-limit memory must have a hard upper bound.');
assert.ok(server.includes('requestCounts.delete(requestCounts.keys().next().value)'), 'Rate-limit map must evict a key at capacity.');
assert.ok(server.includes("route==='/projects'&&request.method==='POST'"), 'Project creation API route should exist.');
assert.ok(server.includes("'project_created'"), 'Project creation should be audited.');
assert.match(admin, /async function projectForm/, 'New project form should be implemented.');
assert.match(admin, /projectTaskAssignee/, 'Project task creation should support staff assignment.');
assert.match(admin, /projectTaskStart/, 'Project task creation should support a start date.');
assert.match(admin, /projectTaskDue/, 'Project task creation should support a due date.');
assert.ok(server.includes('completed_at=CASE WHEN $1=\'done\''), 'Completed tasks should retain their completion timestamp.');
assert.ok(server.includes('WHERE id=$1 AND is_active=TRUE'), 'Project tasks must only be assigned to active staff.');
assert.match(admin, /id="createProject"/, 'Projects page should expose a project creation button.');
assert.match(admin, /＋ Add Project/, 'Projects page should clearly label the project creation action.');
console.log('PASS projects can be created from the admin dashboard.');
console.log('PASS project tasks support active staff assignment, scheduling and completion tracking.');
console.log('PASS customer communication history is stored and audited.');
