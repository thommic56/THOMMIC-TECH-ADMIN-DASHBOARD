> **Current release guidance:** This file contains historical setup notes from earlier dashboard builds. For the current consolidated TT-BMS migration sequence, staging installation, security boundaries and verified capabilities, follow [`docs/TT-BMS-FINAL-HANDOVER.md`](../docs/TT-BMS-FINAL-HANDOVER.md). Do not follow older references below that direct migrations to the production database; all new migration acceptance must happen on `thommic_tech_staging` first.

# THOMMIC TECH Admin Dashboard

The private management console is available at `/admin/`. It is not linked from the public navigation.

## 1. Apply the database migration

1. Open pgAdmin and connect to the `thommic_tech` database.
2. Open Query Tool.
3. Open and run `admin/schema.sql` as a database owner/admin.
4. Confirm the `admin_sessions` table and indexes were created.

The SQL also grants the `thommic_app` role the minimum read/update permissions required by this first dashboard version. If your PostgreSQL application role has a different name, edit the GRANT statements before running them.

## 2. Create the first administrator

Open PowerShell in the project folder. Set these temporary values in that PowerShell window (do not put them in `.env` or commit them):

```powershell
$env:ADMIN_EMAIL = "your-admin-email@example.com"
$env:ADMIN_NAME = "Your Name"
$secure = Read-Host "Create a strong admin password (12+ characters)" -AsSecureString
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $secure).Password
npm run admin:create
Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_NAME, Env:ADMIN_PASSWORD
```

Use a unique password that is not used on another website. The setup script stores a salted scrypt password hash, not the plain password. Running the command again for the same email resets that administrator's password and role to `admin`.

## 3. Start and sign in

```powershell
npm start
```

Open `http://localhost:3000/admin/` (or your deployed website's HTTPS `/admin/` address) and sign in with the administrator account.

## Dashboard capabilities in this release

- Overview cards for customers, pending enquiries, projects, quotations, invoices and payments.
- Searchable, paginated lists for enquiries, customers, projects, quotations, invoices and activity logs.
- Review enquiry details and change enquiry status.
- Change project, quotation and invoice statuses (administrator role only).
- Password hashing, database-backed expiring sessions, HttpOnly/SameSite cookies, login rate limiting and activity logging.
- Staff-role accounts can sign in and view records; only `admin` accounts can change record statuses.

## Important notes

- This version is a first secure dashboard foundation. It does not yet create/edit customer, project, quotation, invoice or payment records, generate PDF invoices, process payments, or manage administrator accounts from the UI.
- The dashboard uses the existing PostgreSQL tables and assumes the columns created for this project. If a query reports a schema error, check the table definition in pgAdmin before changing data.
- Use HTTPS in production. When deployed behind a trusted HTTPS proxy, configure `TRUST_PROXY=1` only if the hosting provider's proxy headers are trusted.
- Keep `.env`, API keys and database credentials out of ZIP uploads, Git, and public folders. Do not share the `.env` file.


## AI conversation history

The dashboard can display conversations sent through the server-backed `/api/chat` assistant. Visitors are assigned a random session conversation ID; the database stores message text and timestamps, but does not separately collect visitor IP addresses, names, or email addresses. Chat text may still contain personal information if a visitor chooses to type it, so do not request sensitive details in chat.

After installing an updated project that includes AI conversation history, run the updated `admin/schema.sql` in pgAdmin while connected to `thommic_tech`. It safely creates the `assistant_conversations` table and grants the application role access. Restart the Node server afterward. Existing conversations from before this feature was installed cannot be recovered.


## TT-BMS architecture foundation (migration 002)

The project now includes `db/migrations/002_bms_operations_foundation.sql`. This is an additive migration for the longer-term THOMMIC TECH Business Management System. It creates foundational tables for customer notes and follow-ups, project tasks and milestones, expenses, service categories and services, portfolio items, bilingual website content, private document metadata, admin notifications, email templates, business settings, backup logs, and role/permission templates. It does not delete or rewrite existing records.

**Before applying it:** take a verified PostgreSQL backup. Then open the migration file in pgAdmin Query Tool while connected to `thommic_tech`, and execute it as the database owner. It grants `thommic_app` access to the new tables. Check `schema_migrations` for `002_bms_operations_foundation` after execution.

**Important:** this is a database foundation, not a claim that all those modules are already operational in the UI. The existing dashboard authentication still uses its current `admin_users.role` checks. The new permission tables are templates until server-side permission enforcement is implemented and tested. Do not grant staff expanded roles based on these templates yet. See `docs/TT-BMS-ARCHITECTURE.md` for the verified current capabilities, implementation sequence, and explicit gaps.


## CRM workspace
From Customers, select **Open CRM** to review and add private notes and schedule customer follow-ups. This requires database migration `db/migrations/002_bms_operations_foundation.sql`. For security, CRM note and follow-up creation is currently limited to the existing `admin` role.


## Project delivery workspace
From Projects, select **Manage work** to create and track project tasks and milestones. Task priorities and task/milestone statuses can be updated in place. This requires migration `db/migrations/002_bms_operations_foundation.sql`.


## Project creation (release update)

The Projects register includes an **＋ Add Project** button. It opens the project
creation form and saves the record through the authenticated `/api/admin/projects`
endpoint. The admin JavaScript URL includes a version query string so browsers
load the updated interface instead of a cached older script.

Before creating projects, apply `db/migrations/005_project_create.sql` to the
intended database using pgAdmin as the database owner. This grants the application
role the INSERT permission and sequence access required by the existing endpoint.
Back up the database first. This migration is additive and does not modify existing
project records.
