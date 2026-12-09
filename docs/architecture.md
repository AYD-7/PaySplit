# Architecture

## Components

The browser application is `apps/web` (Next.js App Router). Supabase Auth owns sign-in and browser
sessions. The API is `apps/api` (NestJS ESM); it verifies bearer tokens with Supabase and resolves
each verified identity to an internal user. Prisma 7 and PostgreSQL persist the product, payment,
KYC, and ledger records.

Paystack and Dojah are accessed through API-side adapters. Their credentials stay in the API
environment. The frontend sends authenticated API requests and receives public Dojah widget settings
only after a signed-in user requests a KYC attempt.

```mermaid
flowchart LR
  User --> Web[Next.js browser app]
  Web -->|sign-in/session| SupabaseAuth[Supabase Auth]
  Web -->|Bearer token + API request| API[NestJS API]
  API -->|verify access token| SupabaseAuth
  API --> DB[(PostgreSQL / Prisma 7)]
  API <-->|test API / signed webhooks| Paystack[Paystack]
  Web -->|hosted widget| Dojah[Dojah sandbox]
  Dojah -->|signed webhook / verified lookup| API
```

## Salary-to-allocation lifecycle

1. Paystack sends a `charge.success` webhook to `POST /webhooks/paystack`.
2. The API verifies the signature over the raw request bytes, then verifies the reference with
   Paystack outside a database transaction. It checks the test domain, successful status, currency,
   amount, active collection account, and receiving account.
3. A database transaction records the payment, salary receipt, split execution, salary ledger
   posting, and allocation outcomes. Unique provider-event, provider-payment, and execution keys
   prevent the same receipt from being allocated twice.
4. Rules run by priority, creation time, then ID. Percentages are calculated from the original
   salary amount using integer basis points. Fixed rules allocate in full or are skipped. Any
   remainder stays in the collection account.
5. Wallet movements are balanced ledger postings. Beneficiary allocations reserve funds in the
   ledger in that same transaction.
6. After the reservation commits, the API calls Paystack to initiate the Beneficiary transfer. A
   timeout or other uncertain outcome marks it for reconciliation; the API does not issue a blind
   retry.
7. A signed transfer webhook or a user-triggered status check verifies the provider result. Only a
   confirmed success settles the transfer; failure releases the reservation; reversal records
   compensating entries.

```mermaid
sequenceDiagram
  participant P as Paystack
  participant A as API
  participant D as PostgreSQL
  P->>A: charge.success + signature
  A->>P: verify transaction reference
  P-->>A: verified test transaction
  A->>D: receipt + execution + balanced postings (one transaction)
  D-->>A: committed execution
  A->>P: initiate Beneficiary transfer
  P-->>A: pending/uncertain response
  P->>A: signed status webhook (later)
  A->>P: verify transfer/reference as needed
  A->>D: settle, release, or compensate ledger entries
```

## Transaction boundaries

Provider network calls do not run inside database transactions. This avoids holding database locks
while waiting on an external service. Local state is reserved before payout initiation; if
initiation is ambiguous, that state is preserved for reconciliation. Database row locks and unique
constraints serialize competing salary executions and KYC submissions.

Ledger entries use integer minor units and are written as balanced debit/credit pairs. Wallet
balances are derived from ledger entries rather than maintained as a mutable balance field. KYC
eligibility is checked by the API against the latest verification attempt; frontend status cannot
authorize a financial operation.

## Boundaries and limitations

- Paystack is restricted to test mode; Dojah is restricted to sandbox mode.
- Provider adapters have fixture-based tests, but no real provider round trip has been completed.
- Vercel, Render, Supabase Auth and provider webhook URLs must be configured for a deployed
  environment. No host deployment configuration is committed.
- Email delivery, automated scheduled reconciliation, statements, and administrative APIs are not
  implemented.
