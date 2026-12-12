# THOMMIC TECH Website

> **Current TT-BMS staging and release guidance:** See [`docs/TT-BMS-FINAL-HANDOVER.md`](docs/TT-BMS-FINAL-HANDOVER.md) for the canonical migration sequence, staging installation, verified capabilities, limitations and production acceptance checklist.

Multi-page website built with HTML5, CSS3 and vanilla JavaScript. The THOMMIC TECH Assistant uses hybrid mode: it uses a server-side generative AI provider when configured and available, then falls back automatically to the free browser-based company assistant when no provider is configured or a request fails.

## Project structure

```text
THOMMIC-TECH-WEBSITE/
├── index.html
├── services.html
├── projects.html
├── insights.html
├── get-started.html
├── privacy-policy.html
├── terms-of-service.html
├── 404.html
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── robots.txt
├── sitemap.xml
├── README.md
├── css/
│   ├── style.css
│   └── chatbot.css
├── js/
│   ├── script.js
│   ├── thommic-ai-config.js
│   ├── thommic-ai-local.js
│   └── thommic-ai.js
├── assets/
│   ├── icons/
│   │   ├── favicon.png
│   │   └── apple-touch-icon.png
│   ├── images/
│   │   ├── thommic-tech-logo.png
│   │   └── .gitkeep
│   └── documents/
│       └── thommic-tech-company-profile.pdf
└── docs/
    ├── AI-ASSISTANT-SETUP.md
    ├── AI-ASSISTANT-IMPLEMENTATION-REPORT.md
    ├── BUSINESS-FEATURES-UPDATE.md
    ├── PHASE2-CONTACT-SETUP.md
    ├── SITE-LAUNCH-CONFIGURATION.md
    └── TEST-REPORT.md
```

## Run locally — no API key required

The default assistant mode is `hybrid`. It checks whether the website's Node.js server has a configured AI provider. If not, it uses the free browser-based company knowledge and intent matching. You can run it without an API key using Live Server; the widget will use local fallback.

1. Open this folder in VS Code.
2. For free local fallback, start Live Server and open the website.
3. To enable generative AI, install Node.js 20 or later, configure the server-side `.env` file and run `npm start`.
4. Select **Chat with AI**. The widget will use AI when available and automatically fall back to local answers if the provider cannot be used.

The contact form does not request browser geolocation.

## New business features

- `services.html`: detailed descriptions of six service areas.
- `projects.html`: project spotlights with honest status labels for work in progress and concepts.
- `insights.html`: three educational technology articles.
- `get-started.html`: separate Request a Quote and Consultation Request forms.
- `index.html`: FAQs, a client-feedback placeholder, insights preview and customer enquiry calls to action.
- `assets/documents/thommic-tech-company-profile.pdf`: downloadable company profile.

## Important form and operating limitations

The contact, quote and consultation forms submit to the website backend at `POST /api/contact`. The backend uses the Brevo transactional email API over HTTPS to send enquiries to `MAIL_TO` (default: `thommictech@gmail.com`). Configure `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` and `MAIL_TO` in the hosting environment; never commit `.env` or credentials. See `docs/EMAIL-DELIVERY-SETUP.md` and perform a live inbox test after configuration.

The quote form sends an enquiry; it does not calculate a price automatically. The consultation form requests a preferred date and time; it does not check calendar availability or reserve an appointment. A team member must confirm any quotation or consultation manually.

The contact form does not request GPS coordinates or browser location permission; visitors can enter a city or region themselves in quote or consultation requests when relevant.

The client-feedback area does not contain fabricated testimonials. Add real feedback only after obtaining customer approval. The portfolio labels internal work in progress and concept demonstrations clearly; replace these details as genuine, approved project evidence becomes available.

The public pages are primarily static. The Node.js server provides the AI assistant endpoint and basic request limits; the site still does not include customer accounts, an admin dashboard, a CRM, a booking calendar or a blog content management system. Insights articles are edited manually in `insights.html`. Production hosting security, a shared rate limiter for multiple server instances and any additional form backend protections require appropriate server/hosting configuration.

## Before publishing

1. Confirm the final domain and update canonical URLs, Open Graph image URLs and sitemap entries.
2. Deploy over HTTPS.
3. Configure Brevo API environment variables and verify real contact, quote and consultation email delivery.
4. Review the Privacy Policy, Terms of Service and company profile for accuracy.
5. Test mobile and desktop layouts on physical devices.
6. Replace any placeholder or draft content with verified company information before launch.


## Latest experience refinements

See `docs/FEATURES-REFINEMENT-UPDATE.md` for the branded loader, floating back-to-top button, custom 404 page, service quick links, and testimonial-carousel setup. The 404 page must be configured in your hosting dashboard/server as the custom 404 response.


## Business growth features update

See `docs/BUSINESS-GROWTH-FEATURES-UPDATE.md` for the How We Work section, industry support areas, technology stack presentation, service package starting points and guided project enquiry wizard.


## Business growth additions

The home page now includes a How We Work process and industries we can support. The Services page includes quote-based package starting points. The Request a Quote flow on `get-started.html` is now a four-step project enquiry wizard. Read `docs/BUSINESS-GROWTH-FEATURES-UPDATE.md` for details and verification notes.


## THOMMIC TECH Assistant

The floating assistant is included on all website pages and defaults to hybrid mode. When a server-side OpenAI API key is configured and the backend is reachable, the assistant uses generative AI with verified THOMMIC TECH company instructions. If no key is configured, the server is unavailable or an AI request fails, it automatically uses the free browser-based knowledge assistant. The fallback explains the six published services, offers service guidance, shares verified project status and contact routes, and supports common English and Kiswahili questions.

The frontend never contains the API key. For generative AI, run the Node.js 20+ server and configure `GEMINI_API_KEY` (free tier available) or `OPENAI_API_KEY` in a private server-side `.env` file or hosting environment. Review the Privacy Policy before enabling provider use. API usage is billed separately from ChatGPT. See `docs/AI-ASSISTANT-SETUP.md` for full setup details.

### Assistant accuracy (v1.2.0)

AI replies are grounded in a single verified knowledge file and checked by a server-side verifier before display; see `docs/CHATBOT-ACCURACY-UPDATE.md`. Run `npm run check` after changes and `npm run eval:live` (needs a key) to measure the real AI path.

Run checks with `npm run check`; this validates JavaScript syntax and tests representative local assistant replies and hybrid configuration. See `docs/AI-ASSISTANT-HYBRID-MODE-REPORT.md` for implementation details and limitations.


## Kiswahili, domain and projects (v1.9)
See `docs/SWAHILI-DOMAIN-PROJECTS.md`. Useful commands: `npm run build` (rebuild Swahili pages), `node tools/set-domain.js https://your-domain` (when you own a domain), `npm run check`.


## TT-BMS consolidated package
See `docs/TT-BMS-ARCHITECTURE.md` and `docs/TT-BMS-INTEGRATION-STATUS.md` for the current module boundary, migration and installation notes.


## TT-BMS development workspaces
The admin console includes CRM notes/follow-ups, project tasks/milestones, an expense register (record and void), and an in-dashboard notification inbox. These workspaces require the additive migration `db/migrations/002_bms_operations_foundation.sql`. Read `docs/TT-BMS-INTEGRATION-STATUS.md` for the implemented boundary and remaining work. Expense entries are internal records only; this release does not connect to a payment processor or reconcile bank/mobile-money transactions.

## Latest development update: staff and access control

The staff administration workspace and initial runtime role-based access enforcement are included in `admin/` and `server.js`. Before using staff management on a database, back up `thommic_tech` and apply `db/migrations/004_staff_and_rbac_enforcement.sql` after the earlier BMS migrations. See `docs/TT-BMS-STAFF-RBAC-UPDATE.md` for included controls and remaining limitations. Run `npm run check:staff-rbac` for the local checks.

## TT-BMS Development Build 6 additions

This build adds three read-oriented administration workspaces:

- **AI analytics** (`/api/admin/ai/analytics`): aggregate conversation counts, message totals, source breakdown and recent daily volume. Individual transcripts remain in the existing AI conversations workspace.
- **Business reports** (`/api/admin/reports/business`): enquiry/project/task status counts, customer growth, overdue follow-ups and invoices, and currency-separated payment/expense totals.
- **System health** (`/api/admin/system/health`): administrator-only database connectivity/size and integration-configuration presence checks. It never returns API keys or connection strings.

### Backup status and production limitations

Automated database backup execution and restore are **not implemented** in this build. The system-health screen explicitly reports this. Configure backups through the PostgreSQL hosting/provider or a secured server-side backup process, and verify recovery with a test restore before relying on it. Do not expose `pg_dump`, shell execution, credentials, or backup files through a public admin endpoint.

AI analytics are observational only; they do not edit Gemini prompts, knowledge, model settings, or visitor transcripts. System integration checks report whether environment variables are present, not whether external providers accept requests. Live PostgreSQL, Gemini, Brevo and production-host verification are still required.

### Build 6 checks

Run `npm run check:ai-analytics-system` and `npm run check:admin-workspaces` after installing dependencies. These are code-level checks and do not replace a live database/integration test.

## TT-BMS release-candidate handover
See `docs/TT-BMS-FINAL-HANDOVER.md` for the consolidated management-system scope, Windows staging instructions, additive migration order, manual PostgreSQL backup/restore scripts, and items that still require live acceptance testing. Run `npm run check:release` for the focused local checks. This package is a release candidate and must be staged against a restored test database before production replacement.


## TT-BMS final development update

This package includes project-linked invoices and expenses, a currency-separated project cash-contribution report, and an administrator-triggered overdue-alert workflow. Apply database migrations 002 through 008 in order on the staging database after a verified backup. Migration 007 also grants the accountant role read-only project visibility so finance staff can link invoices and expenses to the correct project. See `docs/TT-BMS-COMPLETION-UPDATE.md` for definitions and limitations.


### PostgreSQL TLS configuration

For hosted PostgreSQL, set `DB_SSL=true`. TLS certificate verification is enabled by default. If your provider supplies a CA certificate bundle, set `DB_SSL_CA` to the PEM file path so the driver can validate the server certificate. `DB_SSL_REJECT_UNAUTHORIZED=false` is an explicit insecure override intended only for controlled development troubleshooting; do not use it in production. Keep database credentials in the local environment and never commit `.env` files or CA private keys.


## TT-BMS business-data protection update (Batch 04)

Migration `db/migrations/008_business_data_protection.sql` adds reversible customer/project archival, blocks application-role hard deletion of business records, changes selected history relationships to `ON DELETE RESTRICT`, and records metadata-only database audit events. The Customers and Projects workspaces now support active/archived/all filters and archive/restore actions. Customer archival is blocked while active projects, outstanding invoices or open follow-ups remain; project archival requires a completed/cancelled status and no open tasks or milestones. Apply migration 008 to staging as the database owner after a verified backup before deploying this source update. See `docs/TT-BMS-DATA-PROTECTION-BATCH-04.md`.
