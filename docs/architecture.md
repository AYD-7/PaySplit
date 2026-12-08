# Architecture

## Current repository shape

`apps/web` is a Next.js App Router app. `apps/api` is a NestJS ESM app. PostgreSQL access is intended to go through Prisma. The current app is still a minimal scaffold and does not yet implement the complete product architecture below.

```mermaid
flowchart LR
  User --> Web[Next.js web app]
  Web --> API[NestJS API]
  API --> DB[(PostgreSQL via Prisma)]
  API --> Auth[Supabase Auth, planned]
  API --> Pay[Payment provider adapter, planned]
  API --> KYC[Verification provider adapter, planned]
  API --> Mail[Email provider, planned]
```

## Intended salary flow

A provider confirms a pay-in and makes funds available. The API validates ownership, KYC eligibility, event identity, and available funds. A database transaction records an idempotent split execution and balanced ledger entries. Rules are evaluated in stable order. Wallet allocations are internal ledger movements; beneficiary payments use a payment adapter and remain pending until provider status is known. Unallocated salary remains in the collection account. Webhooks update normalized statuses after signature verification and reconciliation.

The split engine and ledger must depend on internal interfaces, not provider SDKs. Expected salary dates are for display and reminders only.
