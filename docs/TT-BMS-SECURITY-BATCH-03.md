# TT-BMS Security Batch 03 — Admin CSRF Origin Enforcement

## Changes

- Added `lib/request-security.js` to centralize origin validation.
- Kept the existing permissive missing-Origin behavior for public/non-browser endpoints where it is needed for compatibility.
- Added strict Origin validation for administrator sign-in and sign-out.
- Added a central guard for all state-changing admin API methods: POST, PUT, PATCH and DELETE.
- Requests with a missing, malformed or foreign Origin are rejected before admin API processing.
- Added automated tests for allowed, same-host, missing, malformed and foreign origins.

## Operational notes

- Browser-based same-origin admin requests should send an Origin header automatically.
- If the admin UI and API are intentionally hosted on different origins, add the exact trusted UI origin to `ALLOWED_ORIGINS`.
- Do not add wildcard origins. Use exact HTTPS origins in production.
- This is an additional CSRF defense; it does not replace authentication, authorization, HTTPS, secure cookies or output encoding.

## Validation

`npm run check:release` passed in the extracted project environment.

The tests include source-level checks and pure origin-policy unit tests. No live PostgreSQL database, browser session, staging deployment or production environment was accessed during this batch.
