# TT-BMS Development Batch 04 — Business-data protection

## Included changes

- Added reversible archival metadata to customers and projects. Existing records default to active; no business rows are deleted or rewritten.
- Added active, archived and all-record filters to the Customers and Projects workspaces.
- Added permission-checked archive/restore API actions with required reason, transaction locking and activity-log entries.
- Customer archival is blocked while the customer has active projects, outstanding invoices or open follow-ups.
- Project archival is blocked unless its status is completed/cancelled and it has no open tasks.
- Project creation rejects archived customers.
- Removed application-role hard-delete privileges from customer, project, financial, CRM-history and other operational records. Session deletion remains available for logout and session revocation.
- Changed customer-note, customer-interaction, project-task and project-milestone parent relationships from cascading deletion to RESTRICT.
- Added metadata-only database audit events for inserts, updates and deletes on core customer, project and finance tables. The audit log records table, record identifier, operation, changed field names, database session and optional administrator actor; it deliberately does not copy field values or customer PII.

## Migration

New migration: `db/migrations/008_business_data_protection.sql`.

Before applying it, take a fresh PostgreSQL backup and verify that the backup can be listed/read. Apply it as the database owner to `thommic_tech_staging` only. Do not run it against production until staging acceptance is complete.

The migration assumes the earlier TT-BMS migrations and baseline tables are present, including `customers`, `projects`, `admin_users`, `customer_notes`, `customer_interactions`, `project_tasks`, `project_milestones`, `quotations`, `invoices`, `invoice_payment_records`, `expenses`, `payments`, `activity_logs`, and the operational tables created by migration 002.

The application code in this batch expects migration 008 to be applied before using customer/project lists or archive actions. Keep the staging database on the migration sequence before deploying this source update.

## Verification

Run:

```bash
npm run check:release
```

The added `tests/test-bms-data-protection.js` verifies source and migration invariants. It is not a substitute for executing the migration against a staging clone and testing actual permissions, triggers, archival/restore, and foreign-key behavior.

## Important limitations

- The audit trigger stores changed column names, not before/after values. Existing application `activity_logs` continue to provide the human-readable business action history.
- The optional administrator ID is populated for the new archive/restore transaction. Other existing write paths may have a null actor in the database-level audit table until their transaction contexts are updated.
- This batch does not alter production data, apply database migrations, or include `.env` credentials.
