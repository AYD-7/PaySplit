# Project status

Updated 8 December 2026.

## Implemented

- Prisma 7 PostgreSQL schema, initial schema and collection-account encryption migrations, integer minor-unit ledger, double-entry posting service, idempotency constraints, and append-only ledger protections.
- Supabase Auth bearer verification and user synchronization; owner-scoped Wallet, Beneficiary, split-rule, collection-account, KYC-status, notification, and transaction APIs.
- AES-256-GCM encryption for payout account numbers.
- Paystack test-mode customer/DVA, transaction verification, recipient, transfer, and transfer verification client. Incoming webhooks verify raw request bytes and are deduplicated by provider event and payment identity.
- Atomic salary receipt, execution, allocation outcome, and ledger recording. Internal Wallet allocations post to the ledger; external Beneficiary allocations reserve funds and wait for provider status reconciliation.
- Run Now row-lock and unique-execution protection, provider-status-confirmed transfer settlement, failure release, reversal compensation, and actual-record transaction history.
- Next.js sign-in, registration, recovery, authenticated dashboard, collection-account request, and transaction history/detail screens.

## Validation in this milestone

- Prisma schema validation passed and Prisma Client 7.10.1 regenerated successfully.
- API and web production builds passed; API and web lint checks passed.
- API unit tests passed: 17 tests across 5 files. API e2e starter passed: 1 test.
- The M3 migration is prepared but has not been applied. `prisma migrate status` could not inspect the configured database because the Prisma schema engine returned an undefined connection error. Existing-row compatibility therefore could not be confirmed, and no database migration was attempted.
- No Paystack keys or KYC credentials were supplied. No provider sandbox round trip or identity check was performed. Paystack support is locked to test mode; live payout readiness is not established.

## Remaining before a payment-ready pilot

- Restore/verify direct database connectivity, inspect existing `SplitExecution` rows against the new amount constraint, review the migration diff against the live database, then apply the prepared migration.
- Run a credentialed Paystack test-mode round trip for DVA assignment, incoming salary verification, test transfer, webhook signatures, and reconciliation.
- Select/configure a KYC provider and implement its consent, verification, callback, and review workflow. KYC currently reports status only; no new approval can be obtained through this build.
- Configure production Supabase callback URLs, deployment secrets, operational monitoring, reconciliation queues, and production payment provider review.
