# TT-BMS Finance Completion — Batch 07

## Included

- One-time quotation-to-invoice conversion: `POST /api/admin/quotations/:id/convert`.
- Conversion requires `finance.manage`, a same-origin request, an approved and unexpired quotation, a valid invoice due date, and (if supplied) a project belonging to the quotation customer.
- The quotation is row-locked during conversion, linked to the generated invoice, and an audit event is written in the same transaction. A unique index and persistent source link prevent duplicate conversion. Converted quotations cannot subsequently have their status changed.
- Customer account statement: `GET /api/admin/statements/:customerId`. Returns customer details, invoices, recorded payments, and outstanding balances grouped by currency. Currency totals are never combined.
- Migration `011_finance_conversion_and_statements.sql` adds the conversion link and indexes without deleting historical data.

## Apply migration

Back up the staging database first, then apply migration 011 using the same database-owner migration procedure used for earlier migrations. Verify `schema_migrations` contains `011_finance_conversion_and_statements`. Do not apply to production until the staging acceptance checklist is complete.

## Verification and limitations

The automated release checks include static safeguards for conversion locking, one-to-one conversion, quotation locking after conversion, and currency-separated statements. These tests do not execute PostgreSQL transactions. This batch does not implement double-entry accounting, tax rules, payment-provider settlement reconciliation, refunds, or PDF generation. Those require explicit accounting rules and live staging integration tests before being treated as production-ready.
