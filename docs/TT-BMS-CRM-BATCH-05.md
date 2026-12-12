# TT-BMS Development Batch 05 — CRM lifecycle

## Implemented
- Added migration `009_crm_lifecycle.sql` with additive enquiry lead metadata: lead source, priority, estimated value and conversion timestamp.
- Added indexes for enquiry status/date, lead source and open follow-up due dates.
- Added an administrator API workflow to convert an enquiry into a customer.
- Conversion locks the enquiry row in a transaction, reuses an existing customer by normalized email, supports explicitly linking a matching existing customer, marks the enquiry converted, and writes an activity event.
- Conversion is idempotent when the enquiry already has a valid customer relationship.
- Added follow-up completion and cancellation without deleting follow-up history.
- Added dashboard conversion action and follow-up completion/cancellation controls.
- Added lead source and priority to the enquiry list.

## Migration dependency
Apply migrations in order through `009_crm_lifecycle.sql` on the staging database after taking and verifying a backup. This batch does not execute SQL and does not change production.

## Verification
`npm run check:release` passed in the extracted project. These are local source-level and unit-style checks. A real staging PostgreSQL integration test is still required to verify the migration and transaction behavior against the actual database schema.

## Not included
This batch does not implement a customer portal, email campaign system, lead scoring model, automated lead assignment, or quote-to-project workflow automation.
