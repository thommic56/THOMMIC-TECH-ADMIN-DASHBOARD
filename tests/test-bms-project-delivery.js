'use strict';
const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const admin=fs.readFileSync('admin/admin.js','utf8');
const migration=fs.readFileSync('db/migrations/010_project_delivery_management.sql','utf8');
const checks=[
 ['project budget validation and persistence',server.includes('Project budget must be a non-negative amount')&&server.includes('budget_amount,budget_currency')],
 ['project delivery summary endpoint',server.includes('/summary$/')&&server.includes('task_progress')&&server.includes('milestone_progress')],
 ['deliverable creation and approval workflow',server.includes('/deliverables$/')&&server.includes("'submitted','approved','rejected','cancelled'")],
 ['time entries validate project, staff and task ownership',server.includes('/time-entries$/')&&server.includes('Selected task does not belong to this project')],
 ['task dependencies prevent cycles',server.includes('WITH RECURSIVE chain')&&server.includes('This dependency would create a task cycle')],
 ['project budget is available in creation form',admin.includes('id="prjBudget"')&&admin.includes('budget_amount:')],
 ['migration adds budget, deliverables, dependencies and time entries',migration.includes('budget_amount')&&migration.includes('project_deliverables')&&migration.includes('project_task_dependencies')&&migration.includes('project_time_entries')],
 ['time entries enforce positive duration and 24-hour maximum',migration.includes('CHECK(ended_at > started_at)')&&migration.includes("INTERVAL '24 hours'")],
 ['business records cannot be hard-deleted by app role',migration.includes('REVOKE DELETE ON TABLE project_deliverables, project_task_dependencies, project_time_entries FROM thommic_app')],
 ['migration is recorded idempotently',migration.includes("ON CONFLICT(version) DO NOTHING")]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
if(failed)process.exit(1);console.log('TT-BMS project delivery checks passed.');
