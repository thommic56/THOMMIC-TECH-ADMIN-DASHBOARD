# TT-BMS Completion Update — Project Finance and Workflow Controls

## Added in this update

### Project-linked financial records
- Invoices can optionally be linked to a project. The server verifies that the project belongs to the selected invoice customer.
- Expenses can optionally be linked to a project.
- Existing financial records remain unlinked; no historical attribution is guessed or backfilled.
- Migration `007_project_finance_and_workflows.sql` adds nullable project links and indexes.

### Project cash contribution report
- The Project profitability page groups project-linked cash receipts and recorded expenses by currency.
- Net cash contribution is calculated as cash received from linked invoices minus recorded linked expenses.
- This is a cash-contribution view, not accrual accounting profit, and currencies are never combined.
- Only new records linked to projects contribute unless historical records are explicitly linked after review.

### Overdue work alerts
- An administrator can run overdue checks from Business reports.
- The workflow checks overdue open customer follow-ups, unpaid invoices and unfinished project tasks.
- A unique notification key prevents duplicate alerts when the workflow is run repeatedly.
- This creates in-dashboard notifications only. It does not send email, SMS or push messages and is not a background scheduler.

## Database migration
Apply `db/migrations/007_project_finance_and_workflows.sql` as the database owner while connected to `thommic_tech_staging`, after taking a backup. Apply migrations 002 through 007 in order if any are missing. Do not run against production as part of this development test.

## Verification
`npm run check:release` includes the new static integration test `tests/test-bms-completion.js`. These tests validate code wiring and syntax; they do not prove live PostgreSQL behavior. The staging migration and manual acceptance tests remain required.

## Remaining production gates
- Live PostgreSQL acceptance tests for all workflows.
- Email/SMS delivery and provider webhook verification.
- Automated scheduled backups with a tested restore.
- Customer portal authentication and per-customer data isolation.
- Dynamic publishing from the website CMS.
- Real AI business analysis with grounded database context and permission-aware data retrieval. Current AI analytics are aggregate conversation metrics, not a business-record reasoning agent.
- Hosting/deployment security review, HTTPS, session/cookie configuration and monitoring.

### AI business insights
- Added an administrator-triggered AI analysis endpoint using aggregate operational metrics only: customer counts, project/task workload, overdue follow-ups, outstanding invoices, payments and recorded expenses.
- The request explicitly discloses that aggregate metrics are sent to the configured AI provider. Customer names and chat transcripts are not included.
- The model is instructed to use only supplied facts, separate currencies, distinguish recommendations from facts, and never claim to perform actions.
- If no provider is configured or the provider fails, the dashboard receives a factual rule-based summary instead. This is not autonomous execution or a financial forecast.
