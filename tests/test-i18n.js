'use strict';
/* Swahili pages and the domain tool: no English left behind, links resolve, and set-domain is safe to re-run. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const PAGES = ['index', 'services', 'projects', 'get-started', 'insights', 'privacy-policy', 'terms-of-service', '404'];
let passed = 0;
const test = (name, fn) => { try { fn(); passed += 1; console.log(`PASS ${name}`); } catch (e) { console.error(`FAIL ${name}\n  ${e.message}`); process.exitCode = 1; } };
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
function pythonCommand() {
  const candidates = process.platform === 'win32' ? ['py', 'python', 'python3'] : ['python3', 'python', 'py'];
  for (const cmd of candidates) {
    const result = spawnSync(cmd, ['--version'], { encoding: 'utf8', stdio: 'ignore' });
    if (!result.error && result.status === 0) return cmd;
  }
  throw new Error('Python 3 was not found. Install Python 3 and add it to PATH.');
}
const PYTHON = pythonCommand();

test('every English text has a Swahili entry (or is a brand/technology name)', () => {
  run(PYTHON, [path.join(ROOT, 'tools/build-sw.py'), '--check']);
});

test('sw/ pages are up to date with the English pages', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sw-'));
  run(PYTHON, [path.join(ROOT, 'tools/build-sw.py'), '--out', tmp]);
  for (const page of PAGES) {
    const normalize = (h) => h
  .replace(/\r\n/g, '\n')
  .replace(/[ \t]*<!-- site-address:start[\s\S]*?<!-- site-address:end -->\n?/, '');

const fresh = normalize(fs.readFileSync(path.join(tmp, `${page}.html`), 'utf8'));
const shipped = normalize(fs.readFileSync(path.join(ROOT, 'sw', `${page}.html`), 'utf8'));

assert.equal(shipped, fresh, `sw/${page}.html is stale: run py tools/build-sw.py`);
  }
});

test('Swahili pages: lang, shared files one level up, switch back to English', () => {
  for (const page of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, 'sw', `${page}.html`), 'utf8');
    assert.match(html, /<html lang="sw"/, page);
    assert.ok(!/(href|src)="(css|js|assets)\//.test(html), `${page}: unshifted shared path`);
    assert.ok(html.includes(`href="../${page}.html" hreflang="en"`), `${page}: missing switch to English`);
    assert.ok(html.includes('../js/i18n.js'), `${page}: i18n.js not loaded`);
  }
});

test('internal links on Swahili pages stay inside sw/ and exist', () => {
  for (const page of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, 'sw', `${page}.html`), 'utf8');
    for (const m of html.matchAll(/href="([^"#:]+\.html)(#[^"]*)?"/g)) {
      const target = path.resolve(ROOT, 'sw', m[1]);
      assert.ok(fs.existsSync(target), `${page}: broken link ${m[1]}`);
    }
  }
});

test('form values stay English on Swahili pages (submissions are uniform)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'sw/get-started.html'), 'utf8');
  assert.match(html, /<option value="Website Development">/);
  assert.match(html, /<option value="Within 1 month">/);
});

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dom-'));
  fs.mkdirSync(path.join(dir, 'sw'));
  for (const f of fs.readdirSync(ROOT).filter((n) => n.endsWith('.html'))) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  for (const f of fs.readdirSync(path.join(ROOT, 'sw'))) fs.copyFileSync(path.join(ROOT, 'sw', f), path.join(dir, 'sw', f));
  return dir;
}
const setDomain = (dir, ...a) => run('node', [path.join(ROOT, 'tools/set-domain.js'), ...a, '--root', dir]);

test('set-domain with a domain writes canonical, hreflang, sitemap and robots', () => {
  const dir = sandbox();
  setDomain(dir, 'https://www.example.co.tz');
  const home = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.match(home, /<link rel="canonical" href="https:\/\/www\.example\.co\.tz\/index\.html">/);
  assert.match(home, /hreflang="sw" href="https:\/\/www\.example\.co\.tz\/sw\/index\.html"/);
  assert.match(home, /og:image" content="https:\/\/www\.example\.co\.tz\/assets\/images\/og-share\.jpg"/);
  const sw = fs.readFileSync(path.join(dir, 'sw/index.html'), 'utf8');
  assert.match(sw, /og:locale" content="sw_TZ"/);
  const sitemap = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, 14, '7 pages x 2 languages (404 excluded)');
  assert.ok(!sitemap.includes('404.html'));
  assert.match(fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/www\.example\.co\.tz\/sitemap\.xml/);
  assert.match(fs.readFileSync(path.join(dir, '404.html'), 'utf8'), /noindex/);
});

test('set-domain is idempotent and --none writes no absolute URLs', () => {
  const dir = sandbox();
  setDomain(dir, 'https://www.example.co.tz');
  const once = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  setDomain(dir, 'https://www.example.co.tz');
  assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), once, 'second run changed the page');
  assert.equal((once.match(/site-address:start/g) || []).length, 1);
  setDomain(dir, '--none');
  const none = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.ok(!/rel="canonical"|og:url|og:image"/.test(none), 'address tags remain after --none');
  assert.ok(!/example\.co\.tz/.test(none));
});

test('set-domain rejects a path or a bad address', () => {
  const dir = sandbox();
  assert.throws(() => setDomain(dir, 'https://example.co.tz/home'));
  assert.throws(() => setDomain(dir, 'not a url'));
});

console.log(process.exitCode ? 'Some i18n tests FAILED' : `All ${passed} i18n tests passed`);
