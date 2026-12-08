# Project status

Updated 8 December 2026 (Milestone 4).

## Implemented

- Prisma 7 PostgreSQL schema, initial schema and collection-account encryption migrations, integer minor-unit ledger, double-entry posting service, idempotency constraints, and append-only ledger protections.
- Supabase Auth bearer verification and user synchronization; owner-scoped Wallet, Beneficiary, split-rule, collection-account, KYC-status, notification, and transaction APIs.
- AES-256-GCM encryption for payout account numbers.
- Paystack test-mode customer/DVA, transaction verification, recipient, transfer, and transfer verification client. Incoming webhooks verify raw request bytes and are deduplicated by provider event and payment identity.
- Atomic salary receipt, execution, allocation outcome, and ledger recording. Internal Wallet allocations post to the ledger; external Beneficiary allocations reserve funds and wait for provider status reconciliation.
- Run Now row-lock and unique-execution protection, provider-status-confirmed transfer settlement, failure release, reversal compensation, and actual-record transaction history.
- Next.js sign-in, registration, recovery, authenticated dashboard, collection-account request, and transaction history/detail screens.
- Provider-independent KYC submission/status/review workflow with server-side finance gates, a sandbox-only Dojah adapter, raw-byte signed webhooks, conservative result evaluation, and no stored identity numbers.
- Dashboard KYC status/actions and clearer transaction allocation/transfer detail with explicit Run Now and reconciliation actions.
- Safe Paystack retries for customer/DVA provisioning by retrieving existing customer/account state before create; ambiguous transfer initiation still requires reconciliation and is never blindly retried.

## Validation in this milestone

- Prisma 7.10.1 schema validation and generation passed. Prisma 7 generates TS sources; the Vitest resolver now maps source-level generated-client imports to those sources so integration tests do not load stale ignored JS artifacts.
- API unit/integration suite: 27 tests across 8 files passed, including a fixture-backed full financial-flow integration test. API lint passed. Web lint passed.
- The fixture-backed integration test verifies auth-guard behavior, wallet/beneficiary/rule setup, raw-body signature rejection and acceptance, salary idempotency, double-entry balance, wallet allocation, external transfer initiation outside the DB transaction, pending reconciliation, failed-transfer reservation release, confirmed settlement, duplicate Run Now rejection, transaction details, and cross-user denial. Existing split-calculator tests verify insufficient-funds behavior. The integration test uses mocked Paystack calls; it is not a live provider round trip.
- API and web production builds passed; API lint and web lint passed. API tests passed: 27 tests across 8 files. API e2e starter passed: 1 test.
- New additive migration `20261209110000_kyc_provider_workflow` adds nullable KYC consent/failure fields. It has not been applied. No migrations were run against the database.
- No Paystack or Dojah credentials were supplied. No provider sandbox round trip or identity check was performed. Provider adapters are test-mode only; live money movement remains disabled.

## Remaining before a payment-ready pilot

- Restore/verify direct database connectivity, inspect existing `SplitExecution` rows against the new amount constraint, review the migration diff against the live database, then apply the prepared migration.
- Review and apply the additive KYC migration after confirming the target database and direct URL; no migrations have been applied in Milestone 4.
- Run credentialed Paystack and Dojah sandbox round trips for account assignment, salary verification, transfers, webhook signatures, and identity results.
- Configure operational reconciliation/monitoring, production Supabase callback URLs and secrets, and complete provider/compliance review before any production payment capability.
- Configure production Supabase callback URLs, deployment secrets, operational monitoring, reconciliation queues, and production payment provider review.
