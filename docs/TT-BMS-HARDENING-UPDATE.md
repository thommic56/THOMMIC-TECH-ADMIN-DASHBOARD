# TT-BMS reliability hardening update

## Changes in this update

- Added a shared PostgreSQL transaction helper for multi-step CRM note/follow-up, project, project task/milestone, project status and expense operations. The business record and its audit event now commit or roll back together. Expense creation also commits its in-app notification in the same transaction.
- Added strict calendar-date validation for project start/deadline dates and milestone due dates. Impossible dates such as February 31 are rejected rather than normalized by JavaScript date parsing.
- Bounded the in-memory rate-limit address map at 10,000 keys, with expired-entry cleanup and oldest-key eviction at capacity to reduce memory-exhaustion risk from high-cardinality client addresses.
- Added automated source checks for transaction usage, strict date validation, rate-limit map bounds and migration 005 tracking.
- Made migration 005 atomic and repeatable, and added a `schema_migrations` record so staging can verify whether project-creation privileges were applied.
- Corrected the architecture notes to reflect that migration 004 provides runtime RBAC enforcement and that the finance workflows have progressed beyond the original foundation stage.

## Validation

`npm run check:release` passes after these changes. This validates syntax and the repository's automated tests. It does not prove live PostgreSQL migration state, live email delivery, AI provider availability, deployment health or end-to-end production behaviour.

## Database and deployment status

No database migration was executed by this update. Migration `005_project_create.sql` must still be applied to the staging database before project creation is tested if it has not already been applied. Keep production separate and preserve the existing `.env` file during file replacement.

## Operational notes

- If `TRUST_PROXY=1` is enabled, the deployment proxy must overwrite or sanitize `X-Forwarded-For`; do not expose the Node server directly while trusting arbitrary forwarded headers.
- Backups should be tested by restoring into a separate database before they are relied on for recovery.
- A real staging smoke test is still required for project creation, expense recording/voiding, staff permissions, invoice/payment flows and external email delivery.

## Finance integrity hardening

- Invoice payment states (`paid` and `partially_paid`) can no longer be assigned through the general status editor. They are derived from the payment ledger when payments are recorded.
- An invoice with any recorded payment cannot have its status manually changed, preventing a paid or partially paid invoice from being reset or cancelled while retaining payment records.
- Invoice status changes and their audit events now run in one PostgreSQL transaction.
- Payment idempotency retries now compare invoice, amount, payment method, reference, payment date and notes. Reusing a request key with altered details returns a conflict instead of being treated as a successful duplicate.
- The dashboard JavaScript URL was cache-busted so browsers load the updated finance controls.

These are code-level safeguards. A live staging database smoke test is still required before deployment.

## Project delivery and staff accountability update

- Project task creation now supports assignment to an active staff account, start date, due date and priority. The server validates dates and rejects invalid or inactive assignees.
- Project task lists show the assignee, schedule and completion timestamp, and sort urgent/high-priority work before lower-priority work.
- Task status updates preserve assignment, dates and priority, and set/clear `completed_at` consistently when a task moves to/from `done`.
- Milestone completion timestamps are also maintained when milestones are marked completed or reopened.
- The project workspace now loads active team members and exposes task assignment and scheduling controls.
- These changes use columns already introduced by migration 002; no new schema migration is required.

## Customer communication history

- Added migration `006_customer_interaction_history.sql`, an additive table for customer calls, emails, meetings, messages, support interactions and other contact events.
- Each interaction stores a subject, summary, event timestamp and the staff account that recorded it. Customer history is displayed alongside private notes and follow-ups in the CRM workspace.
- Interaction writes and audit-log entries commit in one transaction. The application database role receives only the SELECT/INSERT and sequence privileges needed by this feature.
- Apply migration 006 to staging before using the new communication-history panel. No existing customer or enquiry records are modified.

## Final engineering hardening pass — December 2026

- Consolidated date validation in `lib/bms-validation.js` and added executable tests for leap years, impossible calendar dates, ISO timestamps, timezone offsets and invalid clock values.
- Applied strict calendar-date validation to expense dates, quotation validity dates and invoice payment dates; customer interaction and follow-up timestamps now require valid ISO timestamps with a timezone.
- Rejected payment amounts with more than two decimal places so the API does not silently accept precision that the `NUMERIC(...,2)` ledger cannot preserve.
- Made quotation and invoice creation atomic with their corresponding activity-log entries. If the audit insert fails, the business document insert rolls back.
- Added the new validation and hardening regression tests to `npm run check:release`.
- Rewrote the final handover as the canonical migration and staging guide, explicitly listing migrations 002–007 in order and identifying older dashboard notes as historical.

Validation performed in the packaged source:
- `npm run check:release` — passed.
- `node --check server.js` — passed.
- `node --check lib/bms-validation.js` — passed.
- `npm run check` — partial only: website unit tests before the server-pipeline test passed, but the server-pipeline test could not start because `pg` was unavailable in this build environment; its HTTP probe then received connection refused. `npm ci` timed out and the offline cache lacked a locked package. Re-run after a successful `npm ci`.
- No live PostgreSQL database was available to this build session; staging migration execution and workflow acceptance remain required.
