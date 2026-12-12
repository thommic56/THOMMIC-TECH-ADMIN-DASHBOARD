'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { isAllowedOrigin, isAllowedAdminOrigin } = require('../lib/request-security');

// 1. Origin scheme downgrade protection when HTTPS is active
const httpsReq = (origin) => ({
  socket: { encrypted: true },
  headers: { origin, host: 'bms.example.com' }
});
assert.equal(isAllowedAdminOrigin(httpsReq('https://bms.example.com'), []), true, 'HTTPS origin on HTTPS socket allowed');
assert.equal(isAllowedAdminOrigin(httpsReq('http://bms.example.com'), []), false, 'HTTP origin on HTTPS socket rejected');
assert.equal(isAllowedOrigin({ headers: { origin: 'https://evil.example', host: 'bms.example.com' } }, ['https://bms.example.com']), false, 'non-allowlisted origin rejected when ALLOWED_ORIGINS is non-empty');

// 2. PostgreSQL DATE (OID 1082) type parser registered in config/db.js
const dbSource = fs.readFileSync('config/db.js', 'utf8');
let registeredOid = null;
let registeredParser = null;
vm.runInNewContext(dbSource, {
  require(name) {
    if (name === 'node:fs') return fs;
    if (name === 'pg') {
      return {
        Pool: class { on() {} },
        types: { setTypeParser(oid, fn) { registeredOid = oid; registeredParser = fn; } }
      };
    }
    throw new Error(`Unexpected module: ${name}`);
  },
  process: { env: { DATABASE_URL: 'postgres://example', DB_SSL: 'false' } },
  console,
  module: { exports: {} },
  exports: {}
});
assert.equal(registeredOid, 1082, 'pg DATE (1082) parser must be registered');
assert.equal(registeredParser('2026-12-12'), '2026-12-12', 'DATE parser must preserve YYYY-MM-DD string');

// 3. Static allowlist and date helper behavior in server.js
const serverSource = fs.readFileSync('server.js', 'utf8');
const staticMatch = serverSource.match(/const ALLOWED_STATIC_ROOT_FILES =[\s\S]*?function isAllowedStaticPath[\s\S]*?\n\}/);
assert.ok(staticMatch, 'isAllowedStaticPath helper must exist in server.js');
const dateMatch = serverSource.match(/function toISODateOnly\(value\)[\s\S]*?\n\}/);
assert.ok(dateMatch, 'toISODateOnly helper must exist in server.js');

const helpers = {};
vm.runInNewContext(`${staticMatch[0]}\n${dateMatch[0]}\nresult = { isAllowedStaticPath, toISODateOnly };`, helpers);
const { isAllowedStaticPath, toISODateOnly } = helpers.result;

// Sensitive files must be blocked
for (const blocked of [
  '.env', 'config/db.js', 'db/migrations/011_finance_conversion_and_statements.sql',
  'scripts/backup-postgres.ps1', 'setup-admin.js', 'test-db.js', 'site.config.json',
  'admin/schema.sql', 'admin/README.md', 'assets/images/.gitkeep', 'server.js', 'package.json'
]) {
  assert.equal(isAllowedStaticPath(blocked), false, `Sensitive path must be blocked: ${blocked}`);
}
// Public and admin UI files must be allowed
for (const allowed of [
  'index.html', 'services.html', 'css/style.css', 'js/script.js',
  'sw/index.html', 'assets/images/thommic-tech-logo.png',
  'admin/index.html', 'admin/admin.css', 'admin/admin.js'
]) {
  assert.equal(isAllowedStaticPath(allowed), true, `Public/UI path must be allowed: ${allowed}`);
}

// Date normalization must handle both strings and Date objects without weekday-prefix corruption
assert.equal(toISODateOnly('2026-12-11'), '2026-12-11');
assert.equal(toISODateOnly('2026-12-11T00:00:00.000Z'), '2026-12-11');
assert.equal(toISODateOnly(new Date(2026, 11, 11)), '2026-12-11');
assert.equal(toISODateOnly(null), '');

// 4. Rate limit keys are namespaced per endpoint, and statements/expenses/UI fixes are present
assert.ok(serverSource.includes('`chat:${getClientAddress(request)}`'));
assert.ok(serverSource.includes('`contact:${getClientAddress(request)}`'));
assert.ok(serverSource.includes('`admin-login:${getClientAddress(request)}`'));
assert.ok(serverSource.includes("COALESCE(SUM(i.amount) FILTER(WHERE i.status<>'cancelled'),0)::numeric AS invoiced"));
assert.ok(serverSource.includes('by_currency:summaryByCurrency.rows'));

const adminJs = fs.readFileSync('admin/admin.js', 'utf8');
assert.ok(adminJs.includes('openCustomerStatement'));
assert.ok(adminJs.includes('convertQuotationModal'));

console.log('Audit security, date-handling, and Batch 07 UI tests passed.');
