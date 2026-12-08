# Database design

The Prisma 7 schema and initial migration cover users/profiles, KYC records, collection accounts, Wallets, Beneficiaries, split rules, payment receipts, executions, transfers, ledger accounts/transactions/entries, webhook events, notifications, and audit logs. The initial migration is applied to the configured Supabase database; `prisma migrate status` reported it up to date.

Money is stored as `BigInt` minor units with an explicit currency. Collection-account and Beneficiary account numbers are stored as ciphertext with a masked suffix. SQL constraints enforce positive monetary values, destination exclusivity, and balanced ledger transactions with matching currency/account relationships. Ledger transactions and entries are append-only. Provider event IDs, salary-receipt execution, and idempotency keys have uniqueness constraints. Wallet balances are derived from ledger entry sums.

The schema does not imply that the associated processing flows exist: webhook ingestion, transfer execution, and atomic split/ledger posting remain to be implemented.
