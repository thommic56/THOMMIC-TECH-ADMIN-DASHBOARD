# THOMMIC TECH - Contact, Quote and Consultation Form Setup

## Submission provider

The homepage contact form and the two forms in `get-started.html` use the configured FormSubmit AJAX endpoint:

`https://formsubmit.co/ajax/thommictech@gmail.com`

They submit JSON and expect a JSON response from the provider. No private API key is embedded in the frontend.

## Activation and live test

1. Deploy the site to an HTTPS host.
2. Submit a real test through the homepage contact form.
3. Check `thommictech@gmail.com` for FormSubmit's activation/confirmation email.
4. Complete the activation step if requested.
5. Submit a fresh test through the homepage contact form and confirm that the message arrives.
6. Repeat a real test with the Request a Quote form.
7. Repeat a real test with the Consultation Request form.
8. Check Spam/Junk if messages do not appear.

A successful AJAX response means the provider accepted a submission. It is not proof that the message reached the inbox, was read or received a reply. Do not mark delivery verified until the owner confirms that each test message arrived.

## Form differences

- Contact form: name, email, optional phone, subject, message and required browser GPS location. The visitor must actively grant location permission.
- Request a Quote: name, email, service, project location (typed city/region) and project description. Phone, organization, budget and preferred timeframe are optional or selected as shown.
- Consultation Request: name, email, phone, topic, preferred date/time, meeting preference and typed city/region. The request is not an automatic appointment; availability must be confirmed manually.

## Security and privacy limitations

- The recipient email address appears in the AJAX endpoint in the public source. After activation, review whether FormSubmit provides an opaque endpoint and replace the endpoint consistently in all three forms if one is available.
- The project has no custom backend, database, server-side validation, custom CSRF token or application-controlled rate limiter.
- A hidden honeypot is included on the quote and consultation forms. FormSubmit provider-side spam controls must be confirmed in the provider dashboard/documentation.
- Review current provider terms, anti-spam behaviour and retention policy before launch; do not rely on old provider-policy summaries.
- Client-side validation can be bypassed. The third-party provider and hosting environment must supply any required server-side controls.
