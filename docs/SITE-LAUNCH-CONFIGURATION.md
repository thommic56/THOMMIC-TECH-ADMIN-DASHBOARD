# THOMMIC TECH — Website Completion and Launch Configuration

## Project basis
This package was built from the supplied `THOMMIC-TECH-Phase2-Improved.zip`. The original static HTML/CSS/JavaScript structure has been retained. No independent audit report file was included with the materials available for this task; audit items visible in the supplied project and previous Phase 1/Phase 2 handover context were checked against the current source.

## Contact form
- The contact form uses the existing FormSubmit AJAX integration and the recipient address already present in the project.
- It sends a JSON payload to the provider's documented AJAX endpoint.
- FormSubmit recipient activation and an actual delivery test remain mandatory. Do not advertise the form as delivering messages until a real test email arrives.
- The provider endpoint exposes the recipient address in browser source. Consider switching to the provider's generated opaque endpoint if supported after activation.
- There is no custom backend, server-side form validation, custom CSRF token, or application-controlled rate limiting.
- FormSubmit documents reCAPTCHA spam protection by default; the existing honeypot field is retained. Provider-side controls remain managed by FormSubmit.
- FormSubmit currently states that its submissions archive retains submissions for 30 days. Verify its current policy before launch.

## Location and privacy
- The contact form does not request browser geolocation or collect GPS coordinates.
- The quotation and consultation forms may ask visitors to type a project city/region or preferred meeting area; this is voluntary or required according to the individual form field.
- The privacy page has been updated to describe this behaviour.

## Domain-dependent SEO
The public domain was not provided. Therefore:
- No canonical URL has been invented.
- `og:url` and an `og:image` were not added because there is no verified domain or approved share-card artwork.
- `sitemap.xml` is a valid empty template. Add absolute HTTPS page URLs after the domain is confirmed.
- `robots.txt` permits crawling but does not point to a nonexistent sitemap.
- Structured data includes only supplied company facts: company name, description, email, telephone and Tanzania service area.

After domain confirmation, update canonical URL, Open Graph URL/image, sitemap URLs, and robots.txt Sitemap directive, then submit the sitemap to search engine tools.

## Legal/business details requiring confirmation
- Confirm the company's legal identity and official registered/contact address, if applicable.
- Confirm the privacy enquiry contact, retention period, data access/deletion process, and provider terms.
- Have the Terms of Service reviewed for applicable Tanzanian law, dispute resolution, warranties, cancellations, refunds, support and intellectual-property transfer.
- No testimonials, client case studies, customer counts, business address or performance statistics have been fabricated.

## Local preview
From the project folder, start a local static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser. The contact form does not request browser location. Local preview does not activate or prove external email delivery.

## External assets
The website still loads Inter font files from Google Fonts and Bootstrap Icons from jsDelivr. An offline deployment will need local copies or an approved alternative. Review third-party dependencies and privacy implications before production.
