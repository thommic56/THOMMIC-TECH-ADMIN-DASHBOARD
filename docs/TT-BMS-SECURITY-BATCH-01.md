# TT-BMS Security Development Batch 01

## Changes

1. PostgreSQL TLS certificate verification is now enabled by default whenever `DB_SSL=true`.
2. An optional `DB_SSL_CA` environment variable allows a provider-supplied PEM CA bundle to be loaded for certificate validation.
3. `DB_SSL_REJECT_UNAUTHORIZED=false` remains available only as an explicit compatibility override for controlled development troubleshooting. It must not be used in production.
4. The admin session cookie's `Secure` attribute now trusts `X-Forwarded-Proto` only when `TRUST_PROXY=1`; direct TLS connections are detected from the request socket. This aligns cookie behavior with the existing HSTS trusted-proxy policy.
5. Added automated checks for TLS defaults, optional CA loading, the explicit insecure override, and secure-cookie proxy handling.

## Validation

`npm run check:release` passed after these changes, including the new PostgreSQL TLS and secure-cookie configuration test.

## Operational notes

- No database connection was made during this batch.
- No SQL migration was created or executed.
- No production data or `.env` credentials were accessed or changed.
- For hosted PostgreSQL, configure `DB_SSL=true`. If the provider supplies a CA certificate, set `DB_SSL_CA` to its PEM path.
- Confirm `TRUST_PROXY=1` only when the application is actually behind a trusted reverse proxy that overwrites forwarded headers.

## Remaining security work

This batch does not complete the security program. Least-privilege database grants, record-level authorization, CSRF policy, distributed rate limiting, comprehensive audit coverage, secure document handling, live staging verification and deployment hardening remain open.
