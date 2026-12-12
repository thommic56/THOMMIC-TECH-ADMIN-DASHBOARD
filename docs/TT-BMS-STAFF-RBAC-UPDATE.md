# TT-BMS Staff Management and Role-Based Access Update

## Included
- Staff account listing, creation, role assignment, activation and deactivation in the administrator dashboard.
- Staff passwords are stored using the same scrypt format already used by the existing sign-in system. New temporary passwords must be at least 12 characters.
- Deactivation revokes all active sessions for that staff account.
- The last active administrator cannot be deactivated through the staff management endpoint.
- Runtime permission checks use `admin_roles`, `admin_permissions` and `admin_role_permissions` for supported dashboard routes and write operations.
- Administrator accounts retain full access. Staff management itself is administrator-only.
- Activity log entries are written for staff creation and updates.

## Roles supplied
- Administrator
- Manager
- Accountant
- Support
- Staff

## Database step required
After backing up the database, run `db/migrations/004_staff_and_rbac_enforcement.sql` in pgAdmin while connected to `thommic_tech`, using the database owner. This migration is additive and does not delete existing users or records. It assumes migrations 002 and 003 and the existing `admin_users` / `admin_sessions` tables are already present.

## Important limitations
- Role permission templates are seeded by migration 002/004. This build enforces permissions in the admin API for the route groups mapped in `server.js`; it does not yet provide a custom permission editor.
- Staff self-service password change, forced first-login password reset, MFA, and invitation email are not included yet.
- Live database, browser-session, and deployment verification have not been performed in this isolated build environment.
- Existing roles outside the supported set are not automatically rewritten. Existing `admin` accounts are preserved.
