# THOMMIC TECH — Experience Refinement Update

## Included in this update

- Added a lightweight branded loading overlay. It appears only when a page load takes longer than a short threshold and has a 2.4-second fail-safe. Reduced-motion preferences are respected.
- Added a floating back-to-top button across pages using the shared JavaScript file.
- Added a branded `404.html` page. It uses the saved theme preference and falls back to the dark theme.
- Improved the Services page with a six-card quick-navigation grid linking to the detailed service sections already present on `services.html`.
- Reworked the homepage customer-feedback area into a carousel-ready component.

## Testimonial integrity

No customer testimonials were supplied with this project. Therefore, no fictional customer names, quotations, ratings or endorsements were added. The carousel intentionally shows an honest empty state until genuine feedback is provided with the customer's permission.

To add approved entries, edit the JSON array in `index.html` inside `script#thommicTestimonials`. Each object must include:

```json
{
  "name": "Customer name approved for publication",
  "role": "Role or organisation (optional)",
  "service": "Service received (optional)",
  "quote": "The customer's approved exact feedback",
  "permission": true
}
```

Only entries with `permission: true`, a name and a quote are displayed. Use the customer's approved wording and do not add claims or ratings that the customer did not provide.

## Services page

The existing `services.html` already contains detailed sections for Website Development, Mobile Applications, Software Development, Cybersecurity, Networking, and IT Support & Maintenance. This update adds a quick-jump card for each detail section rather than creating duplicate pages with repeated content.

## 404 hosting configuration

The new `404.html` file is included in the site root. Configure the selected hosting provider to serve `/404.html` for missing-page (HTTP 404) requests. The exact setting depends on the hosting provider; this cannot be activated from the static project files alone.

## Verification limitations

Static validation can confirm file structure, syntax and internal page targets. Visual animation, scroll behaviour and screen-reader behaviour still require browser testing. No live browser test or physical-device test is claimed by this update.
