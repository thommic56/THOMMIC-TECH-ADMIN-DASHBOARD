# THOMMIC TECH Email Delivery Setup

The Contact, Request a Quote and Consultation forms submit to the same-origin `POST /api/contact` endpoint. The Node.js server validates submissions, applies a per-client rate limit, rejects cross-origin requests and sends accepted enquiries through the Brevo transactional email API over HTTPS. No SMTP connection or Nodemailer dependency is used, so this approach is compatible with Render Free services.

## Render environment variables

Add these under your Render service's **Environment** settings:

- `BREVO_API_KEY` — your private Brevo API key. Never commit it or share it in chat.
- `MAIL_FROM_EMAIL` — the sender email verified in Brevo (currently `thommictech@gmail.com`).
- `MAIL_FROM_NAME=THOMMIC TECH Website`
- `MAIL_TO=thommictech@gmail.com`

The verified Gmail sender may be rewritten to a Brevo-managed sender address because a free Gmail domain cannot be authenticated by you. The receiving inbox remains `thommictech@gmail.com`; `Reply-To` is set to the visitor's submitted email address so you can reply directly.

For local testing, copy `.env.example` to `.env` and enter the same values in `.env`. Never commit `.env`; it is excluded by `.gitignore`. The project uses Node.js 20+'s built-in `fetch`, so no additional package installation is needed.

## Verification

After setting the environment variables and deploying, submit a test enquiry through each of the Contact, Request a Quote and Consultation forms. Confirm all three arrive at `thommictech@gmail.com`, check Spam/Junk, and test that Reply targets the visitor's email. A successful deployment alone does not prove email delivery; the live inbox test is still required.
