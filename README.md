# PaySplit

PaySplit helps salaried people divide confirmed salary payments between savings Wallets and Beneficiaries using rules they choose. This milestone implements the authenticated application shell, core destination and split-rule flows, and database foundation. Automated salary payment and payout remain unimplemented.

## What it is intended to do

Users configure fixed amount or percentage rules. When salary has actually arrived and is confirmed, PaySplit can apply those rules in order, record every movement in a double-entry ledger, and show the result. An expected salary date is a reminder only. KYC approval is required before restricted money movement.

## Technology

- pnpm workspace
- Next.js 16, React 19, TypeScript, Tailwind CSS 4 (web)
- NestJS 12, TypeScript, ESM, Vitest (API)
- Prisma 7 with PostgreSQL and the PostgreSQL driver adapter
- Supabase PostgreSQL and Supabase Auth; the API verifies access tokens server-side.

## Requirements

Install Node.js 24 or later and pnpm 11. From the repository root run:

```sh
pnpm install
pnpm dev:web
pnpm dev:api
```

The web app uses http://localhost:3000. The API uses port 4000 by default. Root scripts include `pnpm build:web`, `pnpm build:api`, `pnpm lint:web`, `pnpm lint:api`, `pnpm test:api`, and `pnpm test:e2e:api`. Swagger is served at `http://localhost:4000/docs`.

## Environment and database

Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env.local`. Set your Supabase project URL, publishable key, direct PostgreSQL URL, and runtime PostgreSQL URL. Generate a unique 32-byte payout encryption key and base64-encode it for `PAYOUT_ENCRYPTION_KEY`. Never commit env files. The initial schema migration has been applied to the configured project database; use `pnpm --dir apps/api exec prisma migrate status` to inspect it.

## Repository layout

`apps/web` is the Next.js App Router app. `apps/api` is the NestJS API and Prisma workspace. `docs/` contains setup, architecture, integration, security, feature status, and submission notes.

## Current status and limitations

See [project status](docs/project-status.md) for implemented flows and remaining work. The schema and split calculator do not yet initiate payment execution. KYC, Paystack, salary webhooks, ledger posting, and notifications are not integrated. The supplied Figma link was not accessible, so pixel parity is unverified.

## Deployment

Deployment to Vercel (web), Render (API), and Supabase (database) is a planned free-tier path, not a verified deployment. See [deployment](docs/deployment.md).
