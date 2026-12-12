# Kiswahili pages, domain setup, projects and testimonials (v1.9)

## 1. Kiswahili version
Every page has a Swahili twin in `sw/` (e.g. `sw/index.html`). A "Kiswahili" / "English" button in the top bar switches
between them. The chatbot, the form messages, the "Sent" button and the quote-wizard summary also speak Swahili on those pages,
and an unclear chatbot message defaults to Swahili there.

**English stays the source.** To change wording:
1. Edit the English page.
2. Run `npm run build` (= `python3 tools/build-sw.py` then re-apply the domain tags).
3. If it lists "English text(s) have no Swahili entry", add each line to `tools/i18n/sw.json` ("English text": "Swahili text") and run it again.
   Brand and technology names that stay the same are listed in `SAME` inside `tools/build-sw.py`.
Messages created by JavaScript (form status, chat labels) live in `js/i18n.js`.

`npm run check` fails if a Swahili page is out of date or any English line has no translation.

Notes
- Privacy Policy and Terms are a courtesy translation (a note on the page says the English version prevails). Have a Swahili-speaking
  reader/lawyer review them before relying on them.
- Form submissions stay in English values (e.g. service "Website Development") so your inbox is uniform; the visitor sees Swahili.
- The company profile PDF is still the English document.
- I wrote the Swahili myself. Please have a native speaker read it once; small wording preferences are easy to change in `sw.json`.

## 2. Domain (you do not have one yet)
Nothing in the site guesses an address. Until you have a domain the pages carry only address-free preview text, and
`sitemap.xml` is an empty placeholder. **When you have a domain**, run once:

    node tools/set-domain.js https://www.your-domain.co.tz

This fills canonical links, share previews (og:url, og:image, twitter), English/Swahili `hreflang`, the Organization data,
`sitemap.xml` (14 URLs) and `robots.txt`. Safe to run again; `--none` removes the address; `--check` shows the current state.
Then submit `https://your-domain/sitemap.xml` in Google Search Console. A `.co.tz` name usually needs a registrar; a free
`*.onrender.com` address works for testing but is not worth putting in a sitemap.
Also set `ALLOWED_ORIGINS` and `TRUST_PROXY=1` on Render for the new address (see README).

## 3. Projects and testimonials – what is real
- **THOMMIC BIZ** (business management system) is shown as work in progress. The "Planned capabilities" list (product catalogue, sales
  records, customers, stock, daily/weekly summaries, owner/staff access) is my suggestion based on your answer – **edit it to match what you
  are really building.**
- The four new items (Shop Inventory & Sales Tracker, Appointment Booking, Small Office Wi-Fi Plan, Website Security Checklist) are **concept ideas**,
  labelled "concept" on the page. They are not client work and the chatbot is told so. Replace or remove any you do not want.
- **Testimonials:** you have none, so the section stays hidden and nothing is invented. When a real customer gives permission, add them to the
  `thommicTestimonials` JSON block in `index.html` (the section appears automatically) and use `Share your experience` to collect them.
  Never publish a testimonial without the customer's permission.
