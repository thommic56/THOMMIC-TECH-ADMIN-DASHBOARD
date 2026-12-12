'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const server = fs.readFileSync('server.js', 'utf8');
const adminJs = fs.readFileSync('admin/admin.js', 'utf8');
const adminHtml = fs.readFileSync('admin/index.html', 'utf8');
const adminCss = fs.readFileSync('admin/admin.css', 'utf8');
const migration12 = fs.readFileSync('db/migrations/012_enterprise_bms_completion.sql', 'utf8');

// 1. Migration 012 integrity & permissions
assert.ok(migration12.includes('REVOKE DELETE ON TABLE inquiries, admin_users, assistant_conversations FROM thommic_app;'));
assert.ok(migration12.includes('REVOKE TRUNCATE ON TABLE'));
assert.ok(migration12.includes('CREATE TABLE IF NOT EXISTS invoice_credit_notes'));
assert.ok(migration12.includes('CREATE TABLE IF NOT EXISTS customer_portal_tokens'));
assert.ok(migration12.includes("'012_enterprise_bms_completion'"));

// 2. Central audit actor & integer cents math
assert.ok(server.includes("SELECT set_config('app.admin_user_id', $1, TRUE)"));
const centsMatch = server.match(/function toCents[\s\S]*?\nfunction fromCents[^\n]*/);
assert.ok(centsMatch, 'toCents/fromCents helpers missing');
const ctx = {};
vm.runInNewContext(`${centsMatch[0]}\nresult = { toCents, fromCents };`, ctx);
assert.equal(ctx.result.toCents(19.99), 1999);
assert.equal(ctx.result.fromCents(1999), 19.99);

// 3. Auth hardening, CRM, Project editing, Credit notes, Documents, Portal, Notifications
for (const token of [
  "route==='/logout-all'&&request.method==='POST'",
  "route==='/me/password'&&request.method==='PATCH'",
  "route==='/customers'&&request.method==='POST'",
  "route==='/inquiries'&&request.method==='POST'",
  "route==='/documents'&&request.method==='POST'",
  "route==='/notifications/read-all'&&request.method==='PATCH'",
  "url.pathname.startsWith('/api/portal/')",
  "failed_login_attempts",
  "locked_until",
  "invoice_credit_notes",
  "customer_portal_tokens"
]) {
  assert.ok(server.includes(token), `Missing enterprise server feature: ${token}`);
}

// 4. UI & Portal wiring
assert.ok(fs.existsSync('admin/portal.html') && fs.existsSync('js/portal.js'));
assert.ok(adminHtml.includes('data-page="documents"'));
assert.ok(adminHtml.includes('id="accountBtn"'));
assert.ok(adminCss.includes('@media print'));
for (const uiFn of [
  'function customerForm',
  'function inquiryForm',
  'function editProjectModal',
  'async function createPortalLinkModal',
  'function creditNoteModal',
  'async function openPrintDocument',
  'async function documentsPage',
  'function openAccountSecurityModal',
  'projectDeliverableForm',
  'projectTimeForm',
  'crmEmailForm',
  'markAllReadBtn'
]) {
  assert.ok(adminJs.includes(uiFn), `Missing enterprise UI feature: ${uiFn}`);
}

console.log('Batch 08 enterprise BMS checks passed.');
