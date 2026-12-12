#!/usr/bin/env python3
"""
Builds the Kiswahili pages (sw/*.html) from the English pages and tools/i18n/sw.json.

  python3 tools/build-sw.py            build all pages into sw/
  python3 tools/build-sw.py --out DIR  build into another folder (used by the tests)
  python3 tools/build-sw.py --check    build in memory only; exit 1 if any English text has no Swahili entry

The English pages stay the single source. Change English text, run this, and add any missing Swahili
line to tools/i18n/sw.json (the build lists exactly which lines are missing). Texts that are the same
in both languages (brand names, technology names) need no entry.
"""
import html as htmllib, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DICT = json.loads((ROOT / 'tools/i18n/sw.json').read_text(encoding='utf8'))
PAGES = ['index', 'services', 'projects', 'get-started', 'insights', 'privacy-policy', 'terms-of-service', '404']
ATTRS = ('placeholder', 'aria-label', 'title', 'alt', 'content', 'data-label')
RAW_TEXT = {'script', 'style', 'code', 'pre'}
COURTESY = 'Hii ni tafsiri ya kurahisisha usomaji. Kukitokea tofauti yoyote kati ya matoleo, toleo la Kiingereza ndilo linalozingatiwa.'
NORM = lambda s: re.sub(r'\s+', ' ', s).strip()
missing = {}
# Same in both languages: brand names, technology names, e-mail/phone examples and the language switch itself.
SAME = {'+255 7XX XXX XXX', 'CSS', 'CSS3', 'Dart', 'Facebook', 'Firebase', 'Flask', 'Flutter', 'Git', 'HTML', 'HTML5',
        'Instagram', 'JavaScript', 'Kiswahili', 'English', 'LinkedIn', 'MySQL', 'Python', 'SQLite', 'TECH', 'THOMMIC',
        'THOMMIC BIZ', 'THOMMIC TECH', 'TikTok', 'UI/UX', 'WhatsApp', 'thommictech@gmail.com', 'you@example.com',
        'Soma kwa Kiswahili', 'Soma ukurasa huu kwa Kiswahili', 'Read in English', 'Read this page in English'}

def translate(raw, page):
    text = NORM(htmllib.unescape(raw))
    if not text or not re.search(r'[A-Za-z]', text):
        return None
    if text in DICT:
        return DICT[text]
    if text in SAME:
        return None
    missing.setdefault(text, set()).add(page)
    return None

def swap_text(chunk, page):
    out = translate(chunk, page)
    if out is None:
        return chunk
    lead = re.match(r'\s*', chunk).group(0)
    trail = re.search(r'\s*$', chunk).group(0)
    return lead + htmllib.escape(out, quote=False) + trail

ATTR_RX = re.compile(r'''(\s)([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("([^"]*)"|'([^']*)')''')

def fix_path(name, value):
    if name in ('href', 'src', 'poster') and re.match(r'(assets|css|js)/', value):
        return '../' + value
    return value

def swap_tag(tag, page):
    m = re.match(r'<\s*([a-zA-Z0-9]+)', tag)
    name = m.group(1).lower() if m else ''
    is_meta_text = name == 'meta' and re.search(r'name\s*=\s*["\'](description|keywords)["\']', tag)
    def repl(am):
        attr = am.group(2).lower()
        quote = am.group(4)[0]
        value = am.group(5) if am.group(5) is not None else am.group(6)
        if attr in ('href', 'src', 'poster'):
            return f'{am.group(1)}{am.group(2)}{am.group(3)}{quote}{fix_path(attr, value)}{quote}'
        if attr in ATTRS and (attr != 'content' or is_meta_text):
            plain = NORM(htmllib.unescape(value))
            if re.search(r'[A-Za-z]{3}', plain) and not plain.startswith(('http', '/', '#')):
                out = translate(value, page)
                if out is not None:
                    return f'{am.group(1)}{am.group(2)}{am.group(3)}{quote}{htmllib.escape(out, quote=True)}{quote}'
        return am.group(0)
    return ATTR_RX.sub(repl, tag), name

def build(page):
    src = (ROOT / f'{page}.html').read_text(encoding='utf8')
    parts = re.split(r'(<!--.*?-->|<[^>]+>)', src, flags=re.S)
    out, skip = [], None
    pending_option = None  # index of an <option> without value=: keep the English value so submissions stay in English
    for part in parts:
        if part.startswith('<!--'):
            out.append(part); continue
        if part.startswith('<'):
            tag_name = re.match(r'<\s*(/?)\s*([a-zA-Z0-9]+)', part)
            if tag_name:
                closing, name = tag_name.group(1) == '/', tag_name.group(2).lower()
                if skip and closing and name == skip:
                    skip = None
                if not closing and name in RAW_TEXT and not part.rstrip().endswith('/>'):
                    skip = name
            new, tag = swap_tag(part, page)
            out.append(new)
            pending_option = len(out) - 1 if (tag == 'option' and not re.search(r'\svalue\s*=', part)) else None
            continue
        translated = part if skip else swap_text(part, page)
        if pending_option is not None and translated != part:
            english = htmllib.escape(NORM(htmllib.unescape(part)), quote=True)
            out[pending_option] = re.sub(r'<option', f'<option value="{english}"', out[pending_option], count=1)
        pending_option = None
        out.append(translated)
    result = ''.join(out)
    result = result.replace('<html lang="en"', '<html lang="sw"', 1)
    # language switch points back to English
    result = re.sub(r'<a class="lang-switch"[^>]*>.*?</a>',
        f'<a class="lang-switch" href="../{page}.html" hreflang="en" lang="en" title="Read in English" aria-label="Read this page in English"><i class="bi bi-translate" aria-hidden="true"></i><span>English</span></a>',
        result, count=1, flags=re.S)
    result = result.replace('<script src="../js/i18n.js"', '<script src="../js/i18n.js"')
    if page in ('privacy-policy', 'terms-of-service'):
        result = result.replace('</h1>', f'</h1>\n            <p class="courtesy-note" lang="sw">{COURTESY}</p>', 1)
    return result

def main():
    check = '--check' in sys.argv
    outdir = ROOT / 'sw'
    if '--out' in sys.argv:
        outdir = pathlib.Path(sys.argv[sys.argv.index('--out') + 1])
    if not check:
        outdir.mkdir(parents=True, exist_ok=True)
    for page in PAGES:
        result = build(page)
        if not check:
            (outdir / f'{page}.html').write_text(result, encoding='utf8')
    if missing:
        print(f'{len(missing)} English text(s) have no Swahili entry in tools/i18n/sw.json:')
        for text, pages in sorted(missing.items()):
            print(f'  [{", ".join(sorted(pages))}] {text[:110]}')
        sys.exit(1 if check else 0)
    print('All text translated.' if check else f'Built {len(PAGES)} Swahili pages in sw/.')

if __name__ == '__main__':
    main()
