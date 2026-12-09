# Deployment readiness

Vercel for the web app, Render for the API, and Supabase for PostgreSQL/Auth are proposed hosts. No
host configuration or live deployment has been checked into this repository. Treat the settings
below as preparation guidance, not evidence of a deployed service.

## Web app on Vercel

Use the `apps/web` Next.js workspace with the repository's pnpm lockfile. Set
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_API_URL` for
each deployment environment. These values are public browser configuration; never place server
secrets in Vercel's `NEXT_PUBLIC_` variables.

Add the deployed callback URL to Supabase Auth's allowed redirect URLs. Confirm email verification
and recovery links return to the correct production origin.

## API on Render

Build the API workspace using the root `pnpm build:api` script and start it with
`pnpm --filter api start:prod`. The Nest app listens on the platform-provided `PORT` or defaults
to 4000. Configure private API variables from [the environment reference](environment-variables.md),
including `DATABASE_URL`, `DIRECT_URL`, matching Supabase Auth settings, `WEB_ORIGIN`, and
`PAYOUT_ENCRYPTION_KEY`.

Set `WEB_ORIGIN` to the exact deployed web origin. The API currently allows one CORS origin.
Configure provider webhook URLs to:

- `https://<api-host>/webhooks/paystack`
- `https://<api-host>/webhooks/dojah`

Both controllers require raw request bytes for signature validation. Verify the endpoints are
reachable over HTTPS and keep provider secrets only in Render's server environment.

## Database release step

Before running migrations, compare the direct database URL to the intended Supabase project and
inspect migration history. Apply only reviewed migrations:

```sh
pnpm --dir apps/api exec prisma migrate status --config prisma7.config.ts
pnpm --dir apps/api exec prisma migrate deploy --config prisma7.config.ts
```

Do not run reset, schema push, or migration resolution commands on a database with application data.
Verify migration history and schema after deployment.

## Readiness limits

Paystack and Dojah adapters are restricted to test/sandbox mode. Paystack webhook signing-secret
setup awaits provider confirmation. Dojah account registration is unavailable. No real sandbox round
trip or live deployment has been verified. Keep provider test settings enabled; live money movement
is not supported. Configure health monitoring, error alerts, and regular transfer reconciliation
before accepting real users or funds.
