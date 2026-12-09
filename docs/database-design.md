# Database design and migrations

The Prisma 7 schema is in `apps/api/prisma/schema.prisma`. Prisma CLI loads `DIRECT_URL` through
`apps/api/prisma7.config.ts`; the running API uses `DATABASE_URL` with `@prisma/adapter-pg`.

## Financial records

- `Payment` stores normalized provider payment/transfer status and integer `amountMinor` values.
- `SalaryReceipt` links a verified salary payment to its collection account and provider event ID.
- `SplitExecution` is unique per salary receipt and stores the salary, allocated, and remaining
  minor-unit totals.
- `SplitAllocation` stores an outcome for each configured rule, including skipped reasons and ledger
  linkage.
- `Transfer` tracks a Beneficiary payout, provider references, reconciliation state, and
  reservation/settlement ledger transactions.
- `LedgerAccount`, `LedgerTransaction`, and `LedgerEntry` represent the append-only double-entry
  record. Each posting must have equal positive debit and credit totals in one currency.
- `WebhookEvent` records provider event identity and redacted metadata for deduplication and
  diagnosis.

KYC records store provider, opaque reference, consent time, status, and a non-sensitive failure
code. The application does not persist identity numbers or raw KYC payloads. Beneficiary account
numbers are encrypted with AES-256-GCM; only the masked suffix is used for display.

## Migration state

Migrations are ordered in `apps/api/prisma/migrations`. `prisma migrate status` checks which
migrations the configured database records as applied. A migration file in Git is not proof that the
database has applied it.

The KYC workflow migration `20261209110000_kyc_provider_workflow` adds nullable `consentedAt` and
`failureCode` columns to `KYCVerification`. It does not drop or rewrite existing records. Review the
target project and migration history before applying it.

```sh
pnpm --dir apps/api exec prisma validate --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate status --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate deploy --config prisma7.config.ts
```

Only use `migrate deploy` after verifying the connection targets the intended database and the
migration history is consistent. Do not use `db push`, reset, or migration resolution commands
against application data. A read-only schema diff is available with
`prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --config prisma7.config.ts`.
