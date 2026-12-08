# Environment variables

`apps/api/.env.example` lists `DATABASE_URL` for runtime Prisma connections and `DIRECT_URL` for Prisma CLI migrations. Supply your own Supabase PostgreSQL URLs; the runtime URL must support the Prisma PostgreSQL adapter. API auth uses `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or legacy anon key). Beneficiary account encryption requires a base64-encoded 32-byte `PAYOUT_ENCRYPTION_KEY`. `WEB_ORIGIN` controls browser CORS. The web app requires `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_API_URL` in `apps/web/.env.local`.

Payment execution requires `PAYSTACK_MODE=test`, a Paystack test secret key (`PAYSTACK_SECRET_KEY`, prefix `sk_test_`), and the webhook signing secret (`PAYSTACK_WEBHOOK_SECRET`). The adapter rejects live mode.

Dojah KYC requires `DOJAH_MODE=test`, `DOJAH_APP_ID`, `DOJAH_PUBLIC_KEY`, `DOJAH_WIDGET_ID`, `DOJAH_SECRET_KEY`, `DOJAH_WEBHOOK_SECRET`, and `DOJAH_REQUIRED_STEPS`. The public widget settings are returned by the authenticated API for the hosted widget. Keep both Dojah secrets server-side. Required steps must match the checks enabled in the published EasyOnboard flow; no required-check configuration means completed sessions remain in review and cannot approve financial operations.

Optional settings include `PORT` and NestJS Observe credentials. Never commit `.env` files or use live provider credentials in this assessment build. Environment files are ignored by Git; only `.env.example` templates are allowed.
