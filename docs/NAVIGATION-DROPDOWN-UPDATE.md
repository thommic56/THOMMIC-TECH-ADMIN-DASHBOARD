# Navigation dropdown and contact-form update

## Navigation dropdowns
- Rebuilt the Services and Projects dropdowns as compact, two-column desktop panels.
- Added a clear intro heading and short descriptions for each menu item.
- Added consistent icon tiles, concise labels, supporting text and directional arrows.
- Made the View All action span the full menu width.
- Kept mobile dropdowns as clear, single-column accordion panels.
- Preserved hover, focus, click/tap, Escape-key and expanded-state behaviour.
- Kept links connected to the corresponding service and project sections.
- Maintained compatibility with the site's dark default and white light theme.

## Contact form location change
- Removed the browser geolocation button and required location field from the homepage contact form.
- Removed the geolocation permission request and GPS-dependent submission check from JavaScript.
- Contact enquiries now use the existing name, email, optional phone, subject and message fields.
- Updated the Privacy Policy, README and launch notes to explain that the contact form does not collect GPS coordinates.
- The quote and consultation forms still allow/request manually typed city or region information where relevant; this is not GPS capture.

## Verification limitations
Static validation can verify markup, scripts, styles and local links. Actual dropdown appearance, touch behaviour, contact submissions and email delivery still require browser and live-provider testing.


## Shared glass header scroll treatment

The shared `.header` navigation now receives the `is-scrolled` class on every page that loads `js/script.js`. The class is toggled when the page is scrolled more than 8 pixels and removed at the top. Theme-specific glass backgrounds, blur, border and shadow are defined in `css/style.css`, so Services and Projects use the same treatment as the homepage.
