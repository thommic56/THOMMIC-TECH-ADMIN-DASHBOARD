> **Status note:** This document records earlier integration milestones and includes historical descriptions that may no longer reflect the current consolidated build. The authoritative current scope, migration sequence (002–007), staging instructions and explicit feature boundaries are in [`TT-BMS-FINAL-HANDOVER.md`](TT-BMS-FINAL-HANDOVER.md). Use that handover for installation and database decisions.

# TT-BMS Consolidated Integration Status

This package combines the additive TT-BMS database foundation with the existing THOMMIC TECH website/server/admin application. It preserves the existing Node built-in HTTP server, PostgreSQL (`pg`), public website assets, Gemini/Brevo integration code, admin sign-in and existing inquiry/customer/project/quotation/invoice/AI conversation views.

## Included and verified in this consolidation
- Existing public website/server source from the clean admin-with-AI-chat-history archive.
- Existing administrator dashboard and session authentication.
- Existing PostgreSQL schema (`admin/schema.sql`) and additive operations migration (`db/migrations/002_bms_operations_foundation.sql`).
- Existing AI conversation history API/view.
- No `.env`, `.git`, database dump, or credentials are included.

## Important implementation boundary
The migration creates data structures for CRM notes/follow-ups, project tasks/milestones, expenses, service catalogue, portfolio, website content, private document metadata, notifications, email templates, settings and backup logs. A table existing does not mean its complete workflow/UI is implemented. The current admin API still exposes the established overview, conversations, enquiries, customers, projects, quotations, invoices and activity views/status updates. Remaining CRUD workflows, enforced fine-grained RBAC, finance document generation, secure document storage, CMS publishing, notification delivery, operational backup/restore, and customer portal require further implementation and environment testing. Do not treat those as completed features.

## Installation
1. Back up the current project folder and PostgreSQL database.
2. Extract this package into a NEW folder; do not overwrite the live project yet.
3. Copy your private `.env` from the existing local project into the extracted project root. Never upload or commit it.
4. Run `npm install` in the project folder.
5. The current project already has the base admin schema. If migration 002 has not been applied, inspect it and apply it once in pgAdmin while connected to `thommic_tech` as the database owner. It is additive and records its version in `schema_migrations`. Do not run it as the restricted application role.
6. After migration 002, apply `db/migrations/003_finance_workflows.sql` once as the database owner in pgAdmin. This adds quotation/invoice line-item metadata and a separate invoice payment ledger.
7. Run `npm install`, then `npm run check:admin-workspaces`, `npm run check:finance`, and `npm start`.
7. Open `/admin/` and sign in with the administrator account already created.

## Security
- Never put `.env` in a ZIP, Git repository, public web directory or support message.
- Rotate any API/database credentials that were previously exposed in an archive or repository history.
- Keep the application database role least-privileged; schema migrations should be run by the database owner.
- The customer portal is intentionally not enabled until customer identity verification and row-level access isolation are implemented.

## Verification
The package source is checked for JavaScript syntax and the existing automated test suite. A successful local test run does not replace a live PostgreSQL/SMTP/Gemini/Brevo/deployment verification.


## Development update — CRM customer workspace
The customer list now opens a CRM workspace for each customer. It supports private internal notes and scheduled follow-ups. The server exposes authenticated, allowlisted endpoints for listing/creating notes and follow-ups, validates input, checks customer existence, and records create actions in `activity_logs`. Writes currently remain restricted to the existing `admin` role; this is deliberate until the full permission model is enforced. These features require migration `002_bms_operations_foundation.sql` to have been applied.

Validation performed for this update: `node --check server.js`, `node --check admin/admin.js`, and the local assistant, conversation, guardrail, and form tests. No live PostgreSQL integration test has been performed in this environment.


## Development update — Project delivery workspace
The Projects list now opens a delivery workspace with task and milestone management. Administrators can create tasks, set priority, create milestones with due dates, and update task/milestone statuses. All writes use authenticated, allowlisted routes, validate input, constrain item updates to the selected project, and add activity-log entries. This requires migration 002. Staff assignment is not yet exposed in the interface; the database fields exist but full role/assignment controls are part of the later administration work.

A focused static integration check is available with `npm run check:admin-workspaces`. It verifies that the CRM and project workspace routes and UI entry points are present; it is not a substitute for a live PostgreSQL test.


## Current implementation boundary
Implemented in this development build: existing admin login/overview/lists/status updates, AI conversation review, customer private notes and follow-ups, project tasks/milestones, expense recording/voiding, notifications inbox, service/portfolio/content repositories, quotation/invoice creation with line items, invoice-linked payment recording, and basic currency-separated financial summaries. Still pending before a complete production release: staff management and enforced fine-grained RBAC, full CRM editing/lead assignment/conversion, PDF/email document delivery, dynamic public CMS rendering, richer reports, secure document storage, backup/restore automation, AI management controls, and full end-to-end/live database testing. No payment gateway or customer portal is represented as complete.


## Development update — Expense register and notification inbox
The administrator dashboard now includes an expense register with search, category/vendor/reference fields, amount, currency, date, payment method, and an expense creation form. Expense records can be voided but not silently deleted; voided entries remain in the database and are excluded from the recorded-expense summary. The server validates fields, restricts expense writes to the existing administrator role, and records actions in the activity log. Recording an expense also creates an in-dashboard notification for the acting administrator.

A notification inbox now lists notifications visible to the signed-in administrator and supports marking individual notifications as read. These features use the tables added by migration 002 and therefore require that migration to be applied. This update does not send email/SMS/push notifications and does not reconcile payments or produce accounting statements.

Validation performed for this update: JavaScript syntax checks and focused static checks for the CRM, project, expense and notification UI/API routes. Live PostgreSQL integration and financial workflow acceptance tests remain outstanding.

## Development update — Services, portfolio and website content workspaces
Added administrator-only service catalogue and portfolio workflows: list records, create draft records, validate URL slugs and fields, and explicitly publish/unpublish. Added a structured website-content repository for English and Kiswahili JSON content records with save/upsert and publication controls. Write operations are origin-checked, validated, and recorded in the activity log. New dashboard navigation pages expose these workflows. Publishing currently updates the management database flag only; the public website is not yet dynamically rendered from these records. Existing hard-coded public pages remain unchanged. These features require migration 002.

Validation performed: `node --check server.js`, `node --check admin/admin.js`, `node tests/test-bms-catalogue.js`, and the CRM/project/expense/notification static integration checks. No live PostgreSQL or public-site publishing test has been performed.

## Development Build 4 — Finance workflows

Added the finance workflow layer on top of the existing quotation, invoice and expense records:

- Admin UI can create quotations and invoices with validated line items and customer association.
- Invoices receive a unique generated invoice number and a required due date.
- A separate `invoice_payment_records` ledger stores invoice-linked receipts, method, date, reference, notes and receiver.
- Payment recording locks the invoice row in a transaction, rejects overpayments and duplicate request keys, and updates invoice status to `partially_paid` or `paid`.
- Added a payment register and currency-separated financial summary view.
- Migration `003_finance_workflows.sql` is additive and preserves the existing records. It must be applied after migration 002.

Limitations: PDF generation, customer email delivery, tax configuration, refunds/chargebacks and bank/mobile-money provider reconciliation are not included in this build. The new payment ledger is separate from the legacy `payments` table so existing payment history is not rewritten. Live PostgreSQL verification is still required before production use.


## Build 5/6 administration and reporting update
The supplied Build 6 includes staff account administration and runtime permission checks backed by migration 004, plus AI conversation aggregate analytics, business reports and restricted system-health diagnostics. Focused local checks are available through `npm run check:staff-rbac` and `npm run check:ai-analytics-system`. AI analytics is observational; it is not a chatbot prompt/knowledge editor. System health reports backup as not configured rather than implying an automated backup exists.

## Release-candidate handover
Added Windows operator scripts for PostgreSQL custom-format backups, restore into a new database (never overwrites an existing database), and preflight checks. See `docs/TT-BMS-FINAL-HANDOVER.md` for exact staging steps, migration order, operational limitations and outstanding production acceptance checks. These scripts are manual; automated scheduling/cloud retention is not included.


## Development update — Project finance and overdue workflows

Migration 007 adds nullable project links to invoices and expenses, a unique notification key for idempotent overdue alerts, and read-only project visibility for accountants. The invoice form only offers projects associated with the selected customer; the server independently validates the relationship. The project profitability report shows cash received from project-linked invoices minus recorded project-linked expenses, grouped by currency. It is explicitly a cash-contribution report, not accrual profit. Administrators can manually run overdue checks for follow-ups, invoices and project tasks; repeated runs do not duplicate alerts. No email/SMS delivery or background scheduler is included.

Validation: `npm run check:release` passes, including `tests/test-bms-completion.js`. Live PostgreSQL verification and migration acceptance remain outstanding.
