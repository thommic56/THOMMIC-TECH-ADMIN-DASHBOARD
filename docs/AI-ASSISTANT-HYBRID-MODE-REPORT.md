# THOMMIC TECH Assistant — Hybrid Mode Implementation Report

## Decision

The assistant now defaults to hybrid mode. This supports genuine generative responses when the server-side AI provider is configured and available, while preserving the free local knowledge assistant as an automatic fallback.

## Behaviour

1. The frontend requests `/api/health`.
2. If the server reports `aiConfigured: true`, the widget sends the recent conversation to `/api/chat`.
3. The Node.js server calls the OpenAI Responses API using a server-side key and the company-specific safety and accuracy instructions.
4. If no key/backend is available, the browser uses `js/thommic-ai-local.js`.
5. If a provider request fails, the current page session switches to local fallback to avoid repeated failed requests.
6. `mode: 'local'` remains available to force the free browser-only assistant.

## Security controls retained

- API secret remains on the server, never in browser JavaScript.
- Request body and message count limits.
- Input role/content validation.
- Origin allowlist for chat submissions.
- Basic per-address rate limiting.
- Provider timeout and generic client-facing errors.
- Responses API request uses `store: false`.

Production still requires correct HTTPS hosting, exact `ALLOWED_ORIGINS`, secret management, spend monitoring and suitable reverse-proxy configuration. The in-memory rate limiter is per process and is not a shared distributed limiter.

## Privacy

The Privacy Policy now states that relevant recent chat messages are sent to the configured AI provider when it is enabled and available; otherwise the browser-based fallback is used. The notice also tells visitors not to share sensitive credentials or confidential information in chat.

## Validation

Automated syntax checks and local assistant tests are run using `npm run check`. Additional integration checks verify that `/api/health` reports the unconfigured state when no API key exists and `/api/chat` returns a controlled unavailable response. These are not proof of a successful live AI response. A real provider response requires a valid API key, available API billing/credits and a live test.
