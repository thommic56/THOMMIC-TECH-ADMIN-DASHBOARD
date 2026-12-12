'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const home = fs.readFileSync('index.html', 'utf8');
const leads = fs.readFileSync('get-started.html', 'utf8');
const script = fs.readFileSync('js/script.js', 'utf8');
const endpoint = 'action="/api/contact"';

assert.ok(home.includes(endpoint), 'Contact form must submit to the website backend');
assert.ok(leads.includes(endpoint), 'Quote and consultation forms must submit to the website backend');
assert.match(home, /<form[^>]*class="contact-form"[\s\S]*?<\/form>/, 'Contact form must exist');
assert.match(home, /name="contact_consent"[^>]*required|name="contact_consent"[\s\S]*?required/, 'Contact form must require contact consent');
assert.match(leads, /data-wizard="project-enquiry"/, 'Quote wizard must be present');
assert.match(leads, /class="lead-form consultation-form"[^>]*data-contact-submit/, 'Consultation form must use the submission handler');
for (const field of ['project_description', 'project_location', 'estimated_budget', 'preferred_timeframe', 'preferred_date', 'preferred_time', 'discussion_topic']) {
  assert.ok(leads.includes(`name="${field}"`), `Expected form field: ${field}`);
}
assert.ok(script.includes("endpoint !== '/api/contact'"), 'Forms must target the internal contact API');
assert.ok(script.includes('data-contact-submit'), 'Lead forms must use the backend submission handler');
assert.ok(script.includes('wizardController.validateAll()'), 'Quote wizard must validate all steps before submission');
assert.ok(script.includes('new FormData(form)'), 'Lead forms must serialize all entered form fields');
// Phone number is required on all three forms
assert.match(home, /id="contactPhone"[\s\S]*?required\s*>/, 'Contact form phone must be required');
assert.match(leads, /id="quotePhone"[^>]*\brequired\b/, 'Quote form phone must be required');
assert.match(leads, /id="consultPhone"[^>]*\brequired\b/, 'Consultation form phone must be required');
assert.ok(!/Phone[^<]*<span class="field-optional">/i.test(home + leads), 'No phone field may be labelled optional');
assert.ok(script.includes('isValidPhone'), 'Phone must be validated in script');
assert.ok(fs.readFileSync('server.js', 'utf8').includes("url.pathname === '/api/contact'"), 'Server must expose the contact endpoint');
const serverSource = fs.readFileSync('server.js', 'utf8');
assert.ok(serverSource.includes("url.pathname === '/api/contact'"), 'Server must expose the contact endpoint');
assert.ok(serverSource.includes("https://api.brevo.com/v3/smtp/email"), 'Server must use the Brevo HTTPS transactional email API');
assert.ok(serverSource.includes("process.env.BREVO_API_KEY"), 'Server must read the Brevo API key from the environment');
assert.ok(serverSource.includes("'api-key': brevoApiKey"), 'Server must authenticate with the Brevo API key');
assert.ok(serverSource.includes('replyTo: { email }'), 'Replies must go to the visitor email');
assert.ok(!serverSource.includes('nodemailer') && !fs.readFileSync('package.json', 'utf8').includes('nodemailer'), 'SMTP/Nodemailer must not be used');
console.log('Form backend configuration tests passed. Brevo live delivery still requires a deployed inbox test.');


// Contact form visual refinements
assert(!home.includes('class="live-indicator"'), 'Homepage technology panel should not show a LIVE badge');
assert(fs.readFileSync('css/style.css', 'utf8').includes('.contact-form .contact-consent-line input[type="checkbox"]'), 'Contact consent checkbox should have a dedicated compact alignment rule');
assert(fs.readFileSync('css/style.css', 'utf8').includes('align-items: center;'), 'Contact consent checkbox and label should be vertically aligned');
