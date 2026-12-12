'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const server = fs.readFileSync('server.js', 'utf8');
const handover = fs.readFileSync('docs/TT-BMS-FINAL-HANDOVER.md', 'utf8');
const migrations = [
  '002_bms_operations_foundation.sql',
  '003_finance_workflows.sql',
  '004_staff_and_rbac_enforcement.sql',
  '005_project_create.sql',
  '006_customer_interaction_history.sql',
  '007_project_finance_and_workflows.sql'
];
assert.ok(server.includes("const { isValidISODate, isValidISODateTime, hasAtMostTwoDecimalPlaces } = BmsValidation;"), 'Server must use shared validation helpers.');
assert.ok(server.includes('if(!isValidISODateTime(happenedAt))'), 'Customer interaction timestamps must be strictly validated.');
assert.ok(server.includes('!isValidISODateTime(dueAt))'), 'Customer follow-up timestamps must be strictly validated.');
assert.ok(server.includes('if(validUntil&&!isValidISODate(validUntil))'), 'Quotation validity must reject impossible dates.');
assert.ok(server.includes('const validExpenseDate=isValidISODate(expenseDate)'), 'Expense dates must reject impossible calendar dates.');
assert.ok(server.includes('!isValidISODate(paymentDate)'), 'Payment dates must reject impossible calendar dates.');
assert.ok(server.includes('!hasAtMostTwoDecimalPlaces(amount)'), 'Payment amounts must match the database two-decimal precision.');
assert.ok(server.includes("const result=await withTransaction(async client=>{\n        const created=await client.query(`INSERT INTO quotations"), 'Quotation creation and audit logging must be atomic.');
assert.ok(server.includes("const result=await withTransaction(async client=>{\n        const created=await client.query(`INSERT INTO invoices"), 'Invoice creation and audit logging must be atomic.');
for (const migration of migrations) assert.ok(handover.includes(migration), `Handover must list ${migration} in the migration sequence.`);
assert.ok(handover.includes('thommic_tech_staging'), 'Handover must explicitly direct migrations to staging.');
assert.ok(handover.includes('Never run development migrations against production'), 'Handover must explicitly protect production.');
console.log('TT-BMS engineering hardening checks passed.');
