const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const html=fs.readFileSync('admin/index.html','utf8');
const ui=fs.readFileSync('admin/admin.js','utf8');
for(const [name,pattern] of [
 ['services list/create/publish API',/route==='\/services'[\s\S]*?serviceMatch[\s\S]*?is_published/],
 ['portfolio list/create/publish API',/route==='\/portfolio'[\s\S]*?portfolioMatch[\s\S]*?is_published/],
 ['website content save/publish API',/route==='\/website-content'[\s\S]*?contentMatch[\s\S]*?is_published/],
 ['origin protection on catalogue writes',/isAllowedOrigin\(request\)/],
 ['activity audit events',/service_created[\s\S]*portfolio_item_created[\s\S]*website_content_saved/]
]){if(!pattern.test(server))throw new Error(`FAIL ${name}`);console.log(`PASS ${name}`);}
for(const page of ['services','portfolio','website-content']){if(!html.includes(`data-page="${page}"`)||!ui.includes(`'${page}'`)&&!ui.includes(`${page}:`))throw new Error(`FAIL ${page} dashboard page`);console.log(`PASS ${page} dashboard page`);}
if(!ui.includes('cataloguePage')||!ui.includes('websiteContentPage'))throw new Error('Missing catalogue UI workflows');
console.log('PASS catalogue and website content forms');
