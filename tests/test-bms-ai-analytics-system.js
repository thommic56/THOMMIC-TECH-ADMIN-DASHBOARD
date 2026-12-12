const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const admin=fs.readFileSync('admin/admin.js','utf8');
const html=fs.readFileSync('admin/index.html','utf8');
const checks=[
 ['AI analytics endpoint aggregates conversations',server.includes("route==='/ai/analytics'")&&server.includes('assistant_conversations')],
 ['AI analytics permission is enforced',server.includes("if(route.startsWith('/ai/'))return 'ai.view'")],
 ['Business report endpoint includes overdue follow-ups and invoices',server.includes("route==='/reports/business'")&&server.includes('overdue_followups')&&server.includes('overdue_invoices')],
 ['Business report permission is enforced',server.includes("if(route==='/reports/business')return 'reports.view'")],
 ['System health does not expose secret values',server.includes("route==='/system/health'")&&server.includes('Boolean(process.env.GEMINI_API_KEY)')&&server.includes('Boolean(process.env.BREVO_API_KEY)')&&!server.includes('GEMINI_API_KEY:process.env.GEMINI_API_KEY')],
 ['System health restricted to administrator',server.includes("if(!await isSuperAdmin(user))return sendJson(response,403,{error:'Only an administrator can view system diagnostics.'})")],
 ['Dashboard has AI analytics, business reports and system health pages',admin.includes('aiAnalyticsPage')&&admin.includes('businessReportsPage')&&admin.includes('systemHealthPage')],
 ['Navigation exposes the new pages',html.includes('data-page="ai-analytics"')&&html.includes('data-page="business-reports"')&&html.includes('data-page="system-health"')]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}if(failed)process.exit(1);console.log('TT-BMS AI analytics and system checks passed.');
