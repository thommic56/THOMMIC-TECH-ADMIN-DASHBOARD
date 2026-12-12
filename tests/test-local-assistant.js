'use strict';
const assert = require('node:assert/strict');
const assistant = require('../js/thommic-ai-local.js');

const cases = [
  ['greeting', 'Hello', 'Welcome to the chat'],
  ['casual greeting', 'How are you?', 'doing well'],
  ['capabilities', 'What can you do?', 'THOMMIC TECH chat assistant'],
  ['goodbye', 'Goodbye', 'Have a great day'],
  ['service list', 'What services do you offer?', 'Website Development'],
  ['which service question', 'Which service is best for a new shop?', 'I can help you narrow it down'],
  ['website service', 'I need a website for my shop', 'Website Development'],
  ['mobile app service', 'Can you build an Android app?', 'Mobile Application Development'],
  ['software service', 'I need a stock management system', 'Custom Software Development'],
  ['cybersecurity service', 'Can you review my website security?', 'Cybersecurity Solutions'],
  ['networking service', 'I need help with Wi-Fi and a router', 'Networking Solutions'],
  ['IT support service', 'My laptop has a problem', 'IT Support & Maintenance'],
  ['quote route', 'How do I request a quote?', 'get-started.html#quote'],
  ['consultation route', 'I want a consultation', 'get-started.html#consultation'],
  ['contact route', 'How can I contact you on WhatsApp?', '+255 795 883 348'],
  ['pricing honesty', 'How much does a website cost?', 'does not publish verified fixed prices'],
  ['project status', 'Tell me about THOMMIC BIZ', 'work in progress'],
  ['Swahili welcome', 'Habari, naomba huduma zenu', 'THOMMIC TECH'],
  ['Swahili quote', 'Nawezaje kuomba bei?', 'get-started.html#quote'],
  ['sensitive data warning', 'Can I send you my password?', 'do not share passwords'],
  ['unknown question fallback', 'Can you design a rocket engine?', 'I don’t want to guess'],
  ['technology stack', 'What programming languages do you use?', 'HTML5'],
  ['industries', 'Which industries do you serve?', 'Retail & Commerce'],
  ['packages', 'Do you have service packages?', 'Website Launch'],
  ['project timeline', 'How long does a website take?', 'does not publish fixed delivery times'],
  ['hosting guidance', 'Can you host my website?', 'domain and hosting'],
  ['payment terms honesty', 'Can I pay in instalments?', 'does not publish confirmed payment methods']
];

for (const [name, input, expected] of cases) {
  const output = assistant.reply(input, []);
  assert.equal(typeof output, 'string', `${name}: reply should be text`);
  assert.ok(output.toLowerCase().includes(expected.toLowerCase()), `${name}: expected response to include "${expected}"; got: ${output}`);
  console.log(`PASS ${name}`);
}

assert.equal(assistant.services.length, 6, 'The assistant should expose six curated services.');
console.log(`PASS service knowledge count (${assistant.services.length})`);
console.log(`All ${cases.length + 1} local assistant tests passed.`);
