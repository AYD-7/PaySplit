# Getting started

## Before you begin

Install Node.js 24 or later and pnpm 11. Git is needed to clone and update the source.

## Set up the project

1. Clone the repository and open a terminal in its root folder.
2. Run `pnpm install` to install the packages recorded in the lockfile.
3. Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env.local`. Set Supabase auth keys and PostgreSQL connection URLs. Generate a fresh base64-encoded 32-byte `PAYOUT_ENCRYPTION_KEY`.
4. Start the web app with `pnpm dev:web`; open http://localhost:3000.
5. In another terminal run `pnpm dev:api`; the API listens on port 4000.
6. Run `pnpm build:web` and `pnpm build:api` to check production builds.
7. Run `pnpm test:api` for the API unit tests and `pnpm test:e2e:api` for API end-to-end tests.

The initial schema migration has already been applied to the configured assessment database. For a new database, run `pnpm --dir apps/api exec prisma migrate deploy` after setting `DIRECT_URL`. Swagger is available at http://localhost:4000/docs. Payment and KYC provider flows are not yet integrated; use no live credentials.
