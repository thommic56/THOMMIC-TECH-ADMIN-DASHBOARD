'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const config = fs.readFileSync(path.join(root, 'js/thommic-ai-config.js'), 'utf8');
const widget = fs.readFileSync(path.join(root, 'js/thommic-ai.js'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const privacy = fs.readFileSync(path.join(root, 'privacy-policy.html'), 'utf8');

assert.match(config, /mode:\s*'hybrid'/, 'Hybrid mode should be the default.');
assert.match(widget, /fetch\('\/api\/health'/, 'Widget should check whether the server AI provider is configured.');
assert.match(widget, /fetch\('\/api\/chat'/, 'Widget should call the secure chat endpoint when AI is available.');
assert.match(widget, /ThommicLocalAssistant\.reply/, 'Widget should retain the local fallback.');
assert.match(widget, /CHAT MODE ACTIVE/, 'Widget should show a concise status when local chat fallback is active.');
assert.doesNotMatch(widget, /tt-ai-suggestions|tt-ai-actions|data-prompt/, 'Chat interface should not show suggested prompts or action-link panels.');
assert.match(widget, /Type your message/, 'Chat interface should retain a simple message input.');
assert.match(server, /aiConfigured:\s*AI_ENABLED/, 'Health endpoint should report only whether the server key is configured.');
assert.match(server, /OPENAI_API_KEY/, 'Provider secret should be read server-side.');
assert.match(server, /CONVERSATION CONTINUITY/, 'The AI instructions should explicitly require conversation continuity.');
assert.match(server, /Resolve short follow-ups/, 'The AI should resolve short follow-up questions using earlier turns.');
assert.match(server, /ordinary everyday questions/, 'The AI should be allowed to answer ordinary everyday questions.');
assert.match(server, /common related technology questions/, 'The AI should cover common technology questions.');
assert.match(server, /role: 'developer', content: instructions/, 'Company instructions should be sent as the first developer input message.');
assert.match(server, /Do not turn every greeting or casual message into a sales pitch/, 'The AI should handle greetings and casual conversation naturally.');
assert.match(widget, /JSON\.stringify\(\{ messages: compactHistory\(history\), lang: window\.THOMMIC_LANG, conversation_id: getConversationId\(\) \}\)/, 'The widget should send recent conversation history and its stable conversation ID with each AI request.');
assert.match(privacy, /hybrid mode/i, 'Privacy Policy should explain hybrid processing.');
assert.match(privacy, /sent from the website server to the configured provider/i, 'Privacy Policy should disclose provider transfer.');

console.log('PASS hybrid is the default assistant mode');
console.log('PASS provider health detection and secure chat route are wired');
console.log('PASS local fallback is retained after missing/unavailable AI');
console.log('PASS hybrid data processing is disclosed in the Privacy Policy');
