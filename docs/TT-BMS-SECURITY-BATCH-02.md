# TT-BMS Security Development Batch 02

## Changes

- Prevented the PostgreSQL TLS certificate-verification bypass from being enabled when `NODE_ENV=production` and `DB_SSL=true`.
- Validated optional CA bundle content as PEM before passing it to the PostgreSQL driver.
- Added validated environment controls for the PostgreSQL connection pool: `DB_POOL_MAX`, `DB_IDLE_TIMEOUT_MS`, and `DB_CONNECTION_TIMEOUT_MS`.
- Added automated checks for production TLS policy, malformed CA files, pool configuration bounds and secure-cookie behavior.

## Defaults

- `DB_POOL_MAX=10` (maximum accepted: 100)
- `DB_IDLE_TIMEOUT_MS=30000`
- `DB_CONNECTION_TIMEOUT_MS=5000`
- `DB_SSL_REJECT_UNAUTHORIZED=false` is rejected in production when `DB_SSL=true`.

## Deployment notes

- Set `DB_SSL=true` when required by the PostgreSQL provider.
- Configure `DB_SSL_CA` with the path to the provider's PEM CA bundle when required.
- Never set `DB_SSL_REJECT_UNAUTHORIZED=false` in production.
- Tune pool settings according to the hosting provider's PostgreSQL connection limit and number of application instances.

## Validation boundaries

This batch changes source configuration only. It does not connect to PostgreSQL, alter migrations, access credentials, or modify any production/staging database.
