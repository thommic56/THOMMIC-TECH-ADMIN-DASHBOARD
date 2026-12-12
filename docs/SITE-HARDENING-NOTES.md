# Site hardening notes (v1.8)

- **Fonts are self-hosted.** `css/fonts.css` + `assets/fonts/inter-*.woff` (Inter, Latin subset, SIL Open Font License; see `assets/fonts/INTER-LICENSE.txt`). Google Fonts is no longer used.
- **Icons still load from jsDelivr** (Bootstrap Icons). To self-host them: `npm install bootstrap-icons`, copy `node_modules/bootstrap-icons/font/` into `assets/fonts/bootstrap-icons/`, point the `<link>` in every page to it, then remove `https://cdn.jsdelivr.net` from the policy in `server.js` (`CONTENT_SECURITY_POLICY`).
- **Content-Security-Policy** (in `server.js`): only this site's own scripts run; the page may talk only to itself and `formsubmit.co`. There are no inline scripts any more (`js/theme-init.js`, `js/footer-year.js`). If you add a new outside service (analytics, maps, video), add its address to the policy or the browser will block it.
- **HSTS** is sent only when the request arrived over https through a trusted proxy (`TRUST_PROXY=1`, e.g. on Render).
- These headers apply when the site is served by `server.js`. On plain static hosting set equivalent headers in the host's settings, or accept the defaults.
- **Testimonials** stay hidden until you add at least one entry with `"permission": true` to the `thommicTestimonials` data block in `index.html`.
- **WhatsApp** links are now on the privacy, terms and 404 pages.
- `tests/`, `lib/`, `docs/` and `package-lock.json` are not downloadable from the running server.
