# THOMMIC TECH — Form Functionality and Activation

## Forms included

1. **Contact form** (`index.html#contact`): general questions, service information, feedback and support enquiries.
2. **Request a Quote** (`get-started.html#quote`): a four-step project enquiry wizard. It sends the selected service, project description, project location, optional budget, timeframe and contact details.
3. **Consultation request** (`get-started.html#consultation`): sends the discussion topic, preferred date/time, meeting preference, city/region and contact details. It is a request only; it does not reserve a calendar slot.

All three forms currently use FormSubmit's AJAX endpoint and deliver to `thommictech@gmail.com`. They require the recipient to activate FormSubmit before first use. The browser displays success only when FormSubmit returns an affirmative acceptance response. Provider acceptance is not proof that the message reached the inbox or was read.

## One-time recipient activation

1. Publish the site to an HTTPS address (or use the FormSubmit-supported activation process for testing).
2. Submit one genuine test from each form. Use your own test contact details and clearly label the message as a test.
3. Check `thommictech@gmail.com` for FormSubmit's activation email.
4. Open the activation email and click its confirmation link.
5. Submit a new test through each form.
6. Confirm each message arrives in the inbox or spam folder, with all expected fields.
7. Reply to a test enquiry to confirm the visitor's email is used as the reply-to address where supported by the provider.

Do not treat the on-page accepted message as proof of inbox delivery.

## Form behaviour

- A phone number is required on all three forms (7 to 15 digits; spaces, +, brackets, dots and hyphens allowed).
- Required fields use browser validation; the quote wizard validates each step and revalidates all steps before sending.
- Submit buttons are disabled while a request is in progress to reduce duplicate submissions.
- The form remains populated if the provider rejects the request or the network fails.
- A hidden honeypot field is included on the lead forms to help deter simple automated spam.
- The contact form does not request GPS location.
- Contact consent is required before the contact form can be sent.
- Quote and consultation submissions are requests for human follow-up, not automatic quotations or confirmed appointments.

## Recipient address change

If the business recipient changes, update the FormSubmit AJAX action URL on all three forms in `index.html` and `get-started.html`. Keep the recipient consistent. After changing it, repeat the one-time activation process for the new recipient. Do not put API keys or mail passwords in frontend files.

## Production verification checklist

- [ ] FormSubmit recipient activated.
- [ ] Contact form test email received with name, email, subject and message.
- [ ] Quote form test email received with all wizard answers.
- [ ] Consultation form test email received with requested date/time and meeting preference.
- [ ] Invalid email and missing required fields are rejected in the browser.
- [ ] Network/provider failure displays an error and preserves entered values.
- [ ] Mobile layout checked on a real phone.
- [ ] Privacy policy accurately describes the form provider and data handling.

## Important limitation

Real delivery cannot be verified from local static tests. FormSubmit activation and actual inbox tests must be completed by the site owner after publishing. The forms use an external service; they do not write enquiries into a THOMMIC TECH-owned database or admin dashboard.
