'use strict';
const assert = require('node:assert/strict');
const { isAllowedOrigin, isAllowedAdminOrigin } = require('../lib/request-security');
const fs = require('node:fs');
const server = fs.readFileSync('server.js', 'utf8');

const allowed = ['https://admin.example.com'];
const request = (origin, host = 'admin.example.com') => ({ headers: { origin, host } });

assert.equal(isAllowedOrigin(request(undefined), allowed), true, 'public/non-browser origin policy remains compatible');
assert.equal(isAllowedAdminOrigin(request(undefined), allowed), false, 'admin writes reject missing Origin');
assert.equal(isAllowedAdminOrigin(request('https://admin.example.com'), allowed), true, 'configured admin origin is accepted');
assert.equal(isAllowedAdminOrigin(request('https://admin.example.com', 'admin.example.com'), []), true, 'same-host origin is accepted');
assert.equal(isAllowedAdminOrigin(request('https://attacker.example'), allowed), false, 'foreign origin is rejected');
assert.equal(isAllowedAdminOrigin(request('not-a-url'), allowed), false, 'malformed origin is rejected');

assert.match(server, /isAllowedAdminOrigin\(request, ALLOWED_ORIGINS\)/, 'admin routes use strict origin validation');
assert.match(server, /\['POST','PUT','PATCH','DELETE'\]\.includes\(request\.method\)[\s\S]*?isAllowedAdminOrigin/, 'all state-changing admin methods are guarded centrally');
console.log('Admin CSRF origin policy tests passed.');
