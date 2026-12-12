# THOMMIC TECH Business Management System (TT-BMS)

## Product boundary
TT-BMS is the internal operating system for one company: THOMMIC TECH. It is not a multi-tenant SaaS product in this release. The schema avoids hard-coding assumptions that would prevent a later company/workspace boundary, but tenant isolation is not implemented and must not be implied.

## Existing foundation verified in the supplied project
- Node.js built-in HTTP server (`server.js`), not Express.
- PostgreSQL access through `pg` (`config/db.js`).
- Existing tables used by the dashboard: `admin_users`, `admin_sessions`, `activity_logs`, `customers`, `inquiries`, `projects`, `quotations`, `invoices`, `payments`, `assistant_conversations`.
- Existing integrations: Gemini-compatible AI provider selection and Brevo email delivery.
- Existing dashboard has sign-in, overview, paginated read views, selected status updates, activity log and AI conversation transcript viewing.

## Architecture rules
1. Preserve the public website and its current Node HTTP entry point.
2. Keep PostgreSQL as the source of truth. All browser writes go through authenticated server APIs; never connect the browser directly to PostgreSQL.
3. Use additive, versioned SQL migrations. Do not drop or rename existing production columns in an ordinary feature release.
4. Use allowlisted API routes and parameterized SQL. Never accept table names, column names or SQL fragments from the browser.
5. Enforce authorization on the server for every read and write. Hiding a button is not authorization.
6. Store uploaded file metadata in PostgreSQL; store file bytes in a private filesystem/object store, never in a public static directory.
7. Keep provider secrets in environment variables. Do not return secret settings to the browser.
8. Financial records require explicit status transitions and an audit trail. Do not infer that a payment has cleared merely because an administrator entered it.
9. AI conversation transcripts can contain personal information typed by visitors. Limit access, disclose retention, and support a retention/deletion policy.
10. Backups must be tested by restoring them; a successful backup command alone is not proof of recoverability.

## Module map
- Executive: overview, KPIs, alerts and reports.
- CRM: customers, private notes, lead follow-ups and enquiry history.
- Delivery: projects, tasks and milestones.
- Commercial: service catalogue, quotations, invoices, payments and expenses.
- AI/support: assistant conversations, chatbot configuration and support workflows.
- Website CMS: services, portfolio entries and structured bilingual content.
- Administration: users, role templates, permissions, notifications, audit and system settings.
- Documents: private file metadata and access-controlled document delivery.

## Migrations 002 and 004
`db/migrations/002_bms_operations_foundation.sql` adds operational tables and seeds role/permission templates without dropping existing business records. `db/migrations/004_staff_and_rbac_enforcement.sql` completes the role catalogue, adds supporting indexes and the application enforces permissions through `hasAdminPermission()` and route-level permission checks. Administrator-only staff account management remains separately restricted. Apply migrations only to the intended database after a verified backup.

## Implementation sequence
1. Schema audit against the live database; apply migration 002 only after backup.
2. Replace coarse role checks with server-enforced permission checks.
3. CRM customer private notes and follow-up creation/listing are implemented in the admin UI and authenticated API; broader CRM editing and lead assignment remain pending.
4. Project task and milestone creation/listing/status updates are now implemented; staff assignment and full project editing remain pending.
5. Expand the commercial module: expense recording/voiding is implemented; quotations/invoices creation, payment reconciliation, totals and immutable financial audit history remain pending.
6. Add secure document storage and controlled downloads.
7. Add CMS publishing workflows; public website reads only published content.
8. The in-dashboard notification inbox and mark-as-read flow are implemented; add event coverage, reports, notification delivery, backup/restore and operational monitoring.
9. Add customer portal only after customer identity verification and access isolation are designed.

## Not yet implemented by this migration
This migration does not itself create CRUD screens, PDF generation, payment processing, email automation, public CMS rendering, file uploads, backup execution, customer portal, or runtime RBAC enforcement. Those require application code and integration tests before being described as available.
