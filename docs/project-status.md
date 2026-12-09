# Project status

Updated 9 December 2026.

## Implemented

- Next.js web app for sign-in, registration, recovery, Wallets, Beneficiaries, split rules, KYC
  status, dashboard, and financial transaction history/details.
- Screenshot-driven dashboard with ledger-backed Wallet balances, confirmed salary receipt trends,
  collection-account setup, notifications, split-rule status, and recent transaction details.
- Four-step salary setup checklist reusing the existing account-provisioning and split-configuration
  APIs, with provider-confirmed account status and no fabricated salary or account data.
- Authenticated `GET /dashboard/summary` endpoint that aggregates confirmed salary receipts by
  currency and month using integer minor units. No schema migration was needed.
- Screenshot-based registration and email-code verification, resend cooldown, Supabase confirmation
  callback handling, and a welcome step populated from `/auth/me` and `/kyc/status`.
- Multi-step KYC onboarding with persisted profile basics, identity-region and document-type
  selection, Dojah-hosted verification, and an approval modal gated by backend status.
- API authentication rejects identities without a Supabase email-confirmation timestamp; email
  verification remains separate from the server-enforced KYC financial eligibility gate.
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
- Per-user serialization prevents concurrent collection-account provisioning; a pending Paystack
  assignment is reconciled by reading provider state without issuing a duplicate create request.

## Verification

The last recorded Milestone 4 checks passed: API tests (27 tests across 8 files), API e2e starter (1
test), API and web lint, API and web production builds, Prisma validation, and client generation.
The full financial-flow test uses an in-memory database fixture and mocked provider calls; it does
not establish a real provider integration or a database-backed HTTP flow. The web workspace has no
standalone frontend test suite.

Registration verification passed: web lint and production build; API lint and production build; API
tests (29 tests across 9 files), including checks that unconfirmed email identities are rejected.
There is no frontend component or browser test suite. The flow uses Supabase Auth and requires
Supabase custom SMTP configuration to deliver emails. Resend SMTP setup instructions are in
[authentication documentation](authentication.md). No browser viewport, email-delivery, or real
Supabase callback round-trip test was run.

Dashboard screenshot implementation verification passed: web TypeScript check, web lint, web
production build, API lint/build, all API unit tests (32 tests across 10 files), and the API e2e
starter (1 test). The dashboard summary service test covers integer-minor-unit aggregation and
zero-filled months. No database migration was added. Desktop/mobile browser screenshot review could
not be completed because Windows browser automation could not establish the current Chrome URL;
visual comparison remains outstanding.

Salary setup checklist verification passed: API build/lint and web type check/lint/production build;
API tests passed (33 tests across 11 files), including the pending-account duplicate-request case;
API e2e starter passed (1 test). No salary expectation fields or migration were added because the
current schema and provider flow do not define salary amount, frequency, or payday configuration.

KYC screen update verification passed: web and API lint, web and API production builds, and API
tests (30 tests across 9 files). The new profile endpoint uses existing `UserProfile` fields; no
migration was added. The Figma screens were implemented in code, but no browser screenshot
comparison or responsive viewport test was completed. Dojah remains unconfigured, so ID capture,
liveness, and provider approval are only available through the hosted provider flow after sandbox
setup.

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
