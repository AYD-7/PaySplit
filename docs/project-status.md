# Project status

Updated 9 December 2026.

## Implemented

- Next.js web app for sign-in, registration, recovery, Wallets, Beneficiaries, split rules, KYC
  status, dashboard, and financial transaction history/details.
- NestJS API with Supabase bearer-token verification and owner-scoped product and transaction
  routes.
- Prisma 7 PostgreSQL schema for users, destinations, KYC attempts, collection accounts, payments,
  salary receipts, executions, transfers, allocations, ledger entries, and webhook events.
- AES-256-GCM encryption for stored Beneficiary account numbers; displayed payout account data is
  masked.
- Deterministic split calculation using integer minor units, original-salary percentages, stable
  rule order, and full-or-skip fixed amounts.
- Raw-body Paystack signature verification, independent incoming transaction verification,
  idempotent salary recording, balanced ledger postings, Wallet allocation, and Beneficiary transfer
  reservations.
- Transfer confirmation, failure release, reversal compensation, and explicit reconciliation for
  uncertain outcomes. External provider calls run outside database transactions.
- KYC submission/status handling and server-side financial restrictions, with a sandbox-only Dojah
  adapter. Provider results are not fabricated.

## Verification

The last recorded Milestone 4 checks passed: API tests (27 tests across 8 files), API e2e starter (1
test), API and web lint, API and web production builds, Prisma validation, and client generation.
The full financial-flow test uses an in-memory database fixture and mocked provider calls; it does
not establish a real provider integration or a database-backed HTTP flow. The web workspace has no
standalone frontend test suite.

On 9 December 2026, read-only checks against the configured assessment database showed the initial,
encryption, and salary-execution migrations recorded as finished.
`20261209110000_kyc_provider_workflow` was pending. A schema diff reported only the two nullable
columns in that migration. The migration was not applied during that verification because the
configured Supabase database could not be cross-checked against an API `SUPABASE_URL` project
setting.

No Paystack webhook signing-secret configuration was confirmed. Dojah account registration is
unavailable. No credentialed Paystack or Dojah sandbox round trip has been performed. Both adapters
remain test/sandbox-only; live money movement is not enabled.

## Remaining before deployment

- Confirm the intended Supabase project and match API and web Auth settings to the database project;
  review and apply the pending KYC migration only after that check.
- Configure deployment environment variables, exact CORS origin, public API URL, auth callback URLs,
  and webhook destinations.
- Obtain Paystack test credentials and confirm the webhook signing-secret setup; obtain Dojah
  sandbox access before exercising KYC provider calls.
- Add operationally scheduled transfer reconciliation, alerting, and a real database-backed
  HTTP/browser acceptance suite before a production pilot.
- Complete regulatory, provider, and operational review. Production money movement is outside the
  current implementation.
