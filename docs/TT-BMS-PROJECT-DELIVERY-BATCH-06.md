# TT-BMS Development Batch 06 — Project Delivery Management

## Delivered

- Optional project budget and currency fields in project creation, with server-side numeric/currency validation.
- Additive migration `010_project_delivery_management.sql` introducing project deliverables, task dependencies and time entries.
- Project summary API aggregating task/milestone completion, deliverable approval, tracked minutes and expenses in the project's budget currency.
- Deliverable list/create/status APIs with project ownership checks and activity-log entries.
- Time-entry list/create APIs validating active staff, project/task association, chronological timestamps and a maximum 24-hour entry duration.
- Task dependency list/create APIs with same-project validation and recursive cycle prevention.
- Application-role delete restrictions for new historical project records.

## API routes

- `GET /api/admin/projects/:id/summary`
- `GET|POST /api/admin/projects/:id/deliverables`
- `PATCH /api/admin/projects/:id/deliverables/:deliverableId`
- `GET|POST /api/admin/projects/:id/time-entries`
- `GET|POST /api/admin/projects/:id/tasks/:taskId/dependencies`

The server's existing admin route prefix may differ by deployment routing; confirm the actual API base in the running application before using these endpoints.

## Migration

Apply migration 010 to staging only, after a verified backup and after confirming migrations 002–009 are present. It is additive and does not rewrite existing business records. It assumes the existing application database role is named `thommic_app`, consistent with earlier project migrations.

## Validation performed

- `node --check server.js`
- `node --check admin/admin.js`
- `npm run check:release`

All passed, including the new static project-delivery checks.

## Limitations / acceptance still required

- Migration 010 has not been executed against a live PostgreSQL instance.
- API routes have not been exercised against staging PostgreSQL.
- The dashboard currently exposes project budget entry; dedicated deliverable, time-entry and dependency management screens are not yet integrated into the project workspace.
- Time is recorded as completed start/end intervals; this batch does not implement a live start/stop timer.
- Budget reporting is an operational comparison, not accounting-grade cost recognition. Expense totals are grouped by budget currency and do not perform FX conversion.
