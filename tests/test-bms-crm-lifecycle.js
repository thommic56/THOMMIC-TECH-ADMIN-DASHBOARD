const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const migration=fs.readFileSync('db/migrations/009_crm_lifecycle.sql','utf8');
const checks=[
 ['enquiry conversion route exists',server.includes("/^\\/inquiries\\/(\\d+)\\/convert$/")],
 ['conversion locks enquiry row',server.includes('FROM inquiries WHERE id=$1 FOR UPDATE')],
 ['conversion reuses normalized email',server.includes('LOWER(TRIM(email))=$1')],
 ['conversion links enquiry and marks converted',server.includes("UPDATE inquiries SET customer_id=$1,status='converted'")],
 ['conversion is audited',server.includes("'inquiry_converted'")],
 ['follow-up completion and cancellation supported',server.includes("validStatus(body.status,['open','completed','cancelled'])")],
 ['follow-up updates are audited',server.includes("'customer_follow_up_status_updated'")],
 ['lead qualification migration is additive',migration.includes('ADD COLUMN IF NOT EXISTS lead_source')&&migration.includes('ADD COLUMN IF NOT EXISTS estimated_value')],
 ['lead priority and value constraints exist',migration.includes('inquiries_priority_allowed')&&migration.includes('inquiries_estimated_value_nonnegative')],
 ['CRM indexes exist',migration.includes('inquiries_status_created_idx')&&migration.includes('customer_follow_ups_open_due_idx')]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
if(failed)process.exit(1);console.log('TT-BMS CRM lifecycle checks passed.');
