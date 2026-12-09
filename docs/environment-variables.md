# Environment variables

Use `apps/api/.env` for server-only settings and `apps/web/.env.local` for browser build
configuration. Both files are ignored by Git. The `.env.example` files contain placeholders, not
working credentials.

## API (`apps/api/.env`)

| Variable                   | Required?                                | Purpose and handling                                                                                                                                                                                                                  |
| -------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`             | Yes, to run the API                      | PostgreSQL URL used by the runtime Prisma adapter. Prefer the Supabase runtime/pooled URL supported by the adapter. Keep private.                                                                                                     |
| `DIRECT_URL`               | Yes, for Prisma CLI                      | Direct PostgreSQL URL used by `prisma7.config.ts` for status, diff, and migrations. Keep private.                                                                                                                                     |
| `SUPABASE_URL`             | Yes for protected API routes             | Supabase project URL used by the server to validate access tokens. It must identify the same project as the web app.                                                                                                                  |
| `SUPABASE_PUBLISHABLE_KEY` | Yes for protected API routes             | Supabase publishable/anonymous key for server SDK initialization. Public key, but keep configuration aligned with the project.                                                                                                        |
| `SUPABASE_ANON_KEY`        | Optional legacy fallback                 | Used only when `SUPABASE_PUBLISHABLE_KEY` is not set.                                                                                                                                                                                 |
| `PAYOUT_ENCRYPTION_KEY`    | Yes for Beneficiary account operations   | Base64 encoding of a randomly generated 32-byte AES-256 key. Keep private and back it up securely; changing it makes stored ciphertext unreadable.                                                                                    |
| `WEB_ORIGIN`               | Required in deployment; optional locally | Single browser origin allowed by API CORS. Defaults to `http://localhost:3000`; set the exact deployed web origin in production.                                                                                                      |
| `PORT`                     | Optional                                 | API listen port. Defaults to `4000`; hosting providers often supply this automatically.                                                                                                                                               |
| `PAYSTACK_MODE`            | Yes to enable Paystack calls             | Must equal `test`; live mode is rejected by the adapter.                                                                                                                                                                              |
| `PAYSTACK_SECRET_KEY`      | Yes to enable Paystack calls             | Paystack test secret key with the `sk_test_` prefix. Server-only.                                                                                                                                                                     |
| `PAYSTACK_WEBHOOK_SECRET`  | Optional pending provider confirmation   | Webhook signing secret for Paystack's timestamped signature format. The exact account setting/secret is awaiting confirmation from Paystack; legacy raw-body HMAC verification uses the test secret key when applicable. Server-only. |
| `DOJAH_MODE`               | Yes to enable the Dojah adapter          | Must equal `test`.                                                                                                                                                                                                                    |
| `DOJAH_APP_ID`             | Required for Dojah                       | Dojah application identifier.                                                                                                                                                                                                         |
| `DOJAH_PUBLIC_KEY`         | Required for the hosted widget           | Public key returned to the signed-in browser for widget initialization.                                                                                                                                                               |
| `DOJAH_WIDGET_ID`          | Required for the hosted widget           | Published EasyOnboard widget identifier.                                                                                                                                                                                              |
| `DOJAH_SECRET_KEY`         | Required for server verification         | Dojah sandbox API secret. Server-only.                                                                                                                                                                                                |
| `DOJAH_WEBHOOK_SECRET`     | Required for signed callbacks            | Dojah webhook signature secret. Server-only.                                                                                                                                                                                          |
| `DOJAH_REQUIRED_STEPS`     | Required for KYC approval                | Comma-separated result keys that must pass before the server can set `APPROVED`. Configure only after matching the actual widget flow.                                                                                                |
| `OBSERVE_APP_KEY`          | Optional                                 | NestJS Observe instrumentation key.                                                                                                                                                                                                   |
| `OBSERVE_APP_SECRET`       | Optional                                 | NestJS Observe instrumentation secret. Server-only; set after linking the service.                                                                                                                                                    |

Dojah account registration is currently unavailable. Do not create placeholder credentials or treat
unit tests as a sandbox integration. Until valid configuration exists, the API does not return
widget configuration and KYC submission is unavailable.

## Web (`apps/web/.env.local`)

| Variable                               | Required? | Purpose and handling                                                                                            |
| -------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes       | Supabase project URL used by the browser auth client; must match the API project.                               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes       | Public Supabase publishable/anonymous key. Never put a service-role key here.                                   |
| `NEXT_PUBLIC_API_URL`                  | Yes       | Public base URL for the PaySplit API, such as `http://localhost:4000` locally or the deployed HTTPS API origin. |

`NEXT_PUBLIC_` values are included in browser code and must not contain secrets. Paystack, Dojah,
database, encryption, and Observe secrets belong only in server-side API environment settings.

See [getting started](getting-started.md) for local setup and [deployment](deployment.md) for host
configuration.
