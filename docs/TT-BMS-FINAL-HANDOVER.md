# THOMMIC TECH Business Management System — Engineering Handover

## Release status
This package is a **staging release candidate**, not a production-certified deployment. The local source checks cover the application code and focused regression tests. They do not prove live PostgreSQL behavior, email/SMS delivery, AI provider availability, hosting configuration, or disaster recovery.

## Included capabilities
- Existing THOMMIC TECH public website, bilingual pages, forms and hybrid AI assistant.
- Administrator sign-in, database-backed sessions, staff accounts and server-side role/permission checks.
- Executive overview, enquiries, customers, projects, quotations, invoices, payments and activity history.
- CRM notes, follow-ups and customer communication history.
- Project tasks, milestones, priorities, deadlines and staff assignment.
- Expense register, project-linked invoice/expense reporting and cash-contribution summaries by currency.
- Deduplicated manual overdue checks and administrator notifications.
- Service/portfolio catalogue and structured bilingual website-content repository.
- Aggregate AI business insights with a factual fallback when an AI provider is unavailable.
- Manual Windows PostgreSQL backup and restore-to-new-database scripts.

## Canonical database migration sequence
The base schema is provided by `admin/schema.sql`. The following are additive migrations and must be considered in this order. Run them as the PostgreSQL database owner against a **restored staging database**, never against production during initial acceptance:

1. `db/migrations/002_bms_operations_foundation.sql`
2. `db/migrations/003_finance_workflows.sql`
3. `db/migrations/004_staff_and_rbac_enforcement.sql`
4. `db/migrations/005_project_create.sql`
5. `db/migrations/006_customer_interaction_history.sql`
6. `db/migrations/007_project_finance_and_workflows.sql`
7. `db/migrations/008_business_data_protection.sql`

Do not assume a migration is missing merely because an older handover document omits it. First inspect the migration ledger in pgAdmin:

```sql
SELECT version, description, applied_at
FROM schema_migrations
WHERE version IN (
  '002_bms_operations_foundation',
  '003_finance_workflows',
  '004_staff_and_rbac_enforcement',
  '005_project_create',
  '006_customer_interaction_history',
  '007_project_finance_and_workflows',
  '008_business_data_protection'
)
ORDER BY version;
```

Apply only missing migrations, in the numbered order above. Open each SQL file in pgAdmin Query Tool after confirming the selected database is `thommic_tech_staging`. Migration scripts are designed to be additive and mostly repeatable, but the ledger is the source of truth; do not repeatedly run ad-hoc SQL from old chat instructions. Migrations 005–008 add project creation grants, customer interaction history, project-finance links, notification deduplication, reversible archival, business-record delete restrictions and database audit history respectively.

The application role name in the supplied grants is `thommic_app`. If the staging database uses another application role, inspect and adapt GRANT statements deliberately as the database owner; do not grant broad privileges to compensate for an unexplained permission error.

## Windows staging installation
1. Back up the current project folder and create a verified PostgreSQL backup.
2. Extract this package into a **new** folder, for example `C:\THOMMIC-TECH-TT-BMS-STAGING`.
3. Copy the private `.env` from the current local project into the new project root. Never include it in a ZIP, upload or Git repository.
4. Confirm the copied `.env` points to the restored staging database, not `thommic_tech` production. Keep the database URL private.
5. Open PowerShell in the new folder and run:

   ```powershell
   npm ci
   npm run check:release
   ```

6. Run the Windows preflight script:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\preflight.ps1
   ```

7. Inspect `schema_migrations` in pgAdmin and apply only missing migrations 002–007, in order, to `thommic_tech_staging`.
8. Start the app with `node --env-file=.env server.js` (or `npm start` if your environment loads `.env` through the app's built-in loader).
9. Test administrator sign-in and each workflow using test records. Verify both allowed and denied API actions for every staff role.
10. Keep the old project and production database unchanged until staging acceptance is complete.

**Never run development migrations against production as part of this installation.** A production rollout must be a separate planned operation after staging acceptance and a fresh production backup.

## Financial and reporting interpretation
- Invoice paid/partially-paid state is derived from recorded payment ledger entries; do not manually mark invoices paid.
- Payment recording locks the invoice row, rejects overpayment and supports request-key idempotency.
- Payment amounts are limited to two decimal places to match the database `NUMERIC(...,2)` ledger.
- Project profitability reporting is a cash-contribution calculation: project-linked payments received minus recorded project-linked expenses, grouped by currency. It is not a full accrual accounting profit-and-loss statement, does not convert currencies, and excludes unlinked/general expenses.
- Quotations and invoices are created together with their audit entries in a database transaction. If the audit write fails, the document insert rolls back.

## Backup and recovery
- `scripts/backup-postgres.ps1` creates a PostgreSQL custom-format backup and prompts for the password without printing it.
- `scripts/restore-postgres-to-new-db.ps1` restores into a new database and refuses to overwrite an existing database.
- A successful dump is not proof of recoverability. Restore to a separate database, compare key table counts and test the application against the restored copy.
- The scripts are operator-run. This release does not include scheduled backups, cloud retention, encryption of the dump file, or dashboard-driven restore. Store backups in access-controlled, encrypted storage and separately back up private uploaded files if/when file uploads are enabled.

## Explicit implementation boundaries
The following must not be represented as completed merely because a supporting table, setting or navigation item exists:
- Customer portal and customer-specific identity/row isolation.
- Automatic PDF quotation/invoice generation and email delivery of financial documents.
- Payment gateway, bank/mobile-money reconciliation and automated payment confirmation.
- Dynamic rendering/publishing of all public website pages from the CMS records.
- Secure document upload, malware scanning, download authorization and retention workflow.
- Automated scheduled email/SMS/push delivery and a background scheduler.
- Scheduled/cloud backups and tested automated disaster recovery.
- Multi-company tenancy and full accounting-grade accrual reporting.
- Fully autonomous AI agent actions. Current AI business insights are explicit, aggregate-data analysis with provider fallback; they do not autonomously change business records.

## Security and production acceptance checklist
- Use HTTPS in production and configure trusted proxy handling only behind the actual trusted TLS proxy.
- Rotate credentials that may have been exposed in old archives or Git history. Keep API keys and database credentials in the hosting secret manager/environment.
- Confirm the app DB role is least-privileged and cannot perform schema DDL; migrations run as the database owner.
- Test role permissions through direct API requests, including negative cases, not just hidden UI controls.
- Verify login rate limits, session expiry, logout, staff deactivation, session revocation and administrator recovery.
- Verify Brevo/Gemini from the deployment environment without exposing keys.
- Test quote, contact and consultation form submission end-to-end, including actual inbox delivery.
- Restore a backup into a separate database and perform recovery acceptance checks.
- Review privacy/retention requirements for customer records and assistant conversation transcripts.
- Configure hosting monitoring, TLS renewal, environment secrets, backup retention and incident response.

## Test commands and evidence
- `npm run check:release` runs syntax checks plus the focused BMS, AI, guardrail, form and language regression tests, including strict date/money validation and engineering hardening assertions.
- `npm run check` is the broader website test suite and requires dependencies to be installed with `npm ci` first.
- Local tests do not establish live PostgreSQL connectivity, successful migrations, external provider delivery, browser-based acceptance or production recovery. Record those staging outcomes before approving production deployment.
