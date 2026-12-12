> **Superseded for current operation (5 December 2026):** The original API-required implementation described below has been updated. The website now defaults to hybrid mode: it uses generative AI when the server-side provider is configured and available, and automatically falls back to the free browser-based local assistant when it is not. No API key is required for the fallback. See `AI-ASSISTANT-HYBRID-MODE-REPORT.md` and `AI-ASSISTANT-SETUP.md` for current behaviour.

# THOMMIC TECH AI Assistant — Implementation Report

## Delivered

- Floating THOMMIC TECH AI launcher and responsive chat panel added to all eight HTML pages.
- Branded dark-mode panel, coordinated white light-mode panel, typing indicator, suggested questions, clear-chat control and accessible keyboard handling.
- English and Swahili language behaviour requested in the server-side assistant instructions.
- Curated company knowledge covering the six published services, current project status, enquiry routes, company email, telephone and WhatsApp contact.
- Quote guidance, consultation guidance, service discovery, project information and human handoff links.
- Node.js server endpoint at `POST /api/chat` using the OpenAI Responses API.
- Server-side API key handling through `.env`; no API secret is included in browser code or this package.
- Request validation, a 24 KB request-body cap, 12-request per-IP/15-minute in-memory limiter, exact origin allow-list, 30-second provider timeout and generic user-facing provider errors.
- `/api/health` endpoint reports whether a key is configured without exposing it.
- Recent conversation history is stored in the browser tab's `sessionStorage`, not an application database.
- Privacy Policy and Terms of Service updated to explain AI assistant processing and limitations.
- Setup and production notes added in `docs/AI-ASSISTANT-SETUP.md`.

## Important operating limits

The assistant is not a CRM, quotation engine, booking system or human support inbox. It cannot submit forms, issue a binding price, check an appointment calendar, confirm service availability or look up customer records. It guides visitors to the existing quote, consultation, contact and WhatsApp routes.

The AI endpoint requires a valid OpenAI API key and API billing/credits. ChatGPT subscriptions and API usage are billed separately. Until a real key is configured, `/api/health` returns `aiConfigured: false` and chat messages receive a safe configuration notice.

## Verification performed

- `node --check server.js`: PASS.
- `node --check js/thommic-ai.js`: PASS.
- `npm run check`: PASS.
- All eight HTML pages reference the chatbot stylesheet and script: PASS.
- HTML duplicate-ID scan: PASS.
- Chatbot CSS parser check: PASS.
- Local server homepage response: PASS.
- `/api/health` response: PASS; reports no key configured in this build environment.
- `/api/chat` without a key: returns the expected safe HTTP 503 message: PASS.
- Unapproved Origin: rejected with HTTP 403: PASS.
- Unsupported method: HTTP 405: PASS.
- `.env` static file access: blocked with HTTP 404: PASS.
- ZIP archive integrity: PASS (verified after packaging).

## Not verified

- A real OpenAI-generated reply, because no owner API key was supplied/configured.
- Live browser UI interaction and mobile visual appearance; Chromium navigation was blocked by the execution environment.
- Production hosting, HTTPS, production origin allow-list and actual operating costs.

Do not mark the AI assistant as live until a real API key has been configured and a successful response has been tested on the deployed HTTPS website.


## Follow-up UI refinement — floating assistant visibility

- The floating AI assistant launcher is now a prominent branded pill with the visible label “Chat with AI” and “THOMMIC TECH Assistant”.
- Its placement has moved to the lower-right edge of the viewport, with the chat panel positioned directly above it.
- The floating back-to-top arrow control has been removed so it no longer competes with the assistant. Footer navigation links labelled “Back to Top” remain as ordinary page links.
- The launcher remains responsive and adapts to both Dark Mode and Light Mode.
- Live visual/browser testing is still required on desktop and mobile devices.
