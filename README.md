# PaySplit

PaySplit is a salary allocation web application. A user configures internal savings Wallets,
external Beneficiaries, and ordered fixed-amount or percentage rules. When a salary payment is
confirmed, the API records the receipt and its allocations in an integer-minor-unit, double-entry
ledger. Wallet movements are internal; Beneficiary transfers remain pending until Paystack confirms
their outcome.

## Project status

The repository contains a working Next.js frontend and NestJS API, Supabase bearer-token
authentication, PostgreSQL persistence through Prisma 7, payment and KYC provider adapters
restricted to test/sandbox mode, and API tests using fixtures. No Paystack or Dojah credentials or
real provider round trip have been verified. Deployment to Vercel, Render, and Supabase is a
documented target, not a live deployment. See [project status](docs/project-status.md) and
[deployment readiness](docs/deployment.md).

## Architecture

```mermaid
flowchart LR
  Browser[Next.js browser app] -->|Supabase access token| API[NestJS API]
  Browser -->|sign in and session| Auth[Supabase Auth]
  API -->|server-side token verification| Auth
  API -->|Prisma 7| DB[(PostgreSQL)]
  Paystack[Paystack test API and webhooks] --> API
  API -->|verified transfer requests| Paystack
  Browser -->|hosted identity widget| Dojah[Dojah sandbox]
  Dojah -->|signed webhook / server verification| API
```

The API verifies the Supabase token and scopes data operations to the resulting internal user.
Paystack and Dojah calls are isolated behind provider code. Payment verification happens before
database transactions; transfer initiation happens after ledger reservation commits. See
[architecture](docs/architecture.md) for the salary lifecycle and transaction boundaries.

## Requirements and local setup

- Node.js 24 or later
- pnpm 11 (the workspace pins pnpm 11.24.0)
- Supabase project credentials and PostgreSQL URLs for a connected local run

Install dependencies from the repository root:

```sh
pnpm install
```

Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to
`apps/web/.env.local`. Add your own Supabase URL and publishable key to both apps; set API runtime
and direct PostgreSQL URLs; generate a fresh 32-byte payout encryption key; and set
`WEB_ORIGIN=http://localhost:3000`. Provider settings are optional for local work. Keep them in
test/sandbox mode. See [environment variables](docs/environment-variables.md).

Start the apps in separate terminals:

```sh
pnpm dev:api
pnpm dev:web
```

The web app runs at <http://localhost:3000>. The API defaults to port 4000; Swagger is at
<http://localhost:4000/docs> and health is at <http://localhost:4000/health>.

## Common checks

```sh
pnpm test:api
pnpm test:e2e:api
pnpm lint:api
pnpm lint:web
pnpm format:check
pnpm build:api
pnpm build:web
pnpm --dir apps/api exec prisma validate --config prisma7.config.ts
pnpm --dir apps/api exec prisma generate --config prisma7.config.ts
```

The web workspace does not currently define a separate test command. API integration tests use
mocked provider calls and in-memory fixtures; they do not represent provider sandbox tests. Read
[testing](docs/testing.md) before interpreting results.

## Database changes

Prisma CLI uses `DIRECT_URL` from `apps/api/prisma7.config.ts`; the running API uses `DATABASE_URL`.
Check the target project and `prisma migrate status` before deployment. Apply reviewed migrations
with:

```sh
pnpm --dir apps/api exec prisma migrate deploy --config prisma7.config.ts
```

Never run reset, schema push, or migration resolution commands against a database with user or
financial records. See [database design](docs/database-design.md) and
[deployment](docs/deployment.md).

## Repository guide

- `apps/web`: Next.js App Router frontend
- `apps/api`: NestJS API, Prisma schema, migrations, unit and integration tests
- `docs`: architecture, setup, API, security, workflow, integration, and status documentation

See [authentication and registration](docs/authentication.md) for Supabase email-code registration,
confirmation callback, Resend SMTP setup, and the separation between email verification and KYC.
