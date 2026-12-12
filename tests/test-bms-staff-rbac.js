'use strict';
const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const ui=fs.readFileSync('admin/admin.js','utf8');
const html=fs.readFileSync('admin/index.html','utf8');
const migration=fs.readFileSync('db/migrations/004_staff_and_rbac_enforcement.sql','utf8');
const checks=[
 ['staff list endpoint',/route==='\/staff'&&request\.method==='GET'/.test(server)],
 ['staff creation endpoint',/route==='\/staff'&&request\.method==='POST'/.test(server)],
 ['staff role and activation update endpoint',/staffMatch&&request\.method==='PATCH'/.test(server)],
 ['temporary password hashing uses scrypt',/crypto\.scrypt\(password,salt,64/.test(server)],
 ['minimum temporary password length enforced',/password\.length<12/.test(server)],
 ['last active administrator protection',/last active administrator cannot be deactivated/.test(server)],
 ['deactivated staff sessions revoked',/DELETE FROM admin_sessions WHERE admin_user_id=\$1/.test(server)],
 ['runtime permission lookup',/async function hasAdminPermission/.test(server)],
 ['route-level permission enforcement',/neededPermission=permissionForAdminRoute/.test(server)],
 ['staff UI and role permission listing',/async function staffPage/.test(ui)&&/api\('\/roles'\)/.test(ui)],
 ['staff navigation entry',/data-page="staff"/.test(html)],
 ['additive RBAC migration',/BEGIN;/.test(migration)&&/COMMIT;/.test(migration)&&/ON CONFLICT \(permission_key\) DO NOTHING/.test(migration)]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
if(failed)process.exit(1);console.log('TT-BMS staff and RBAC checks passed.');
