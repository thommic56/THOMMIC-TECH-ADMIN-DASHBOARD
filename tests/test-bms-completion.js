const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const admin=fs.readFileSync('admin/admin.js','utf8');
const html=fs.readFileSync('admin/index.html','utf8');
const migration=fs.readFileSync('db/migrations/007_project_finance_and_workflows.sql','utf8');
const checks=[
 ['invoice records can be linked to a project',server.includes('project_id)')&&server.includes('project_id:projectId')],
 ['expense records can be linked to a project',server.includes('created_by,project_id')&&server.includes('project_id:projectId')],
 ['invoice links are checked against the selected customer',server.includes('WHERE id=$1 AND customer_id=$2')],
 ['project cash contribution report separates currencies',server.includes("route==='/reports/project-profitability'")&&server.includes('net_cash_contribution')&&server.includes('GROUP BY i.project_id,p.currency')],
 ['overdue workflow alerts are deduplicated',server.includes("route==='/workflows/run'")&&server.includes('ON CONFLICT(notification_key)')],
 ['workflow alerts include overdue follow-ups, invoices and tasks',server.includes("'followup:'||f.id")&&server.includes("'invoice:'||i.id")&&server.includes("'task:'||t.id")],
 ['workflow runner is restricted to administrator',server.includes('Only an administrator can run system workflows.')],
 ['migration adds project finance links and notification dedupe key',migration.includes('invoices ADD COLUMN IF NOT EXISTS project_id')&&migration.includes('expenses ADD COLUMN IF NOT EXISTS project_id')&&migration.includes('notification_key')],
 ['project profitability dashboard navigation is present',html.includes('data-page="project-profitability"')&&admin.includes('projectProfitabilityPage')],
 ['dashboard exposes manual overdue workflow run action',admin.includes('runWorkflows')&&admin.includes("api('/workflows/run'")],
 ['AI business insights use aggregate database metrics',server.includes("route==='/ai/business-insights'")&&server.includes('JSON.stringify(metrics)')&&server.includes('never customer names or transcripts')],
 ['AI business insights have a factual fallback when provider is unavailable',server.includes("source:'rule-based-fallback'")&&server.includes('AI provider is not configured')],
 ['AI insights require explicit dashboard action and disclosure',admin.includes('generateBusinessInsights')&&admin.includes('These metrics will be sent to the AI provider')]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
if(failed)process.exit(1);console.log('TT-BMS completion checks passed.');
