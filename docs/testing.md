# Testing

Run `pnpm test:api` for Vitest unit tests and `pnpm test:e2e:api` for API end-to-end tests. Run `pnpm lint:api` and `pnpm lint:web` for configured linters. Build both apps with `pnpm build:api` and `pnpm build:web`.

Current API tests cover split calculation rules and ledger posting validation (9 unit tests across 3 files); the e2e check exercises the public root route in isolation. A local smoke check against the migrated database returned `200` for `/health` and `/docs`, and `401` for protected `/auth/me` and `/wallets` requests without credentials. Provider round trips, KYC restrictions, salary webhook idempotency, concurrent split execution, and transfer reconciliation still need tests when those flows are implemented.
