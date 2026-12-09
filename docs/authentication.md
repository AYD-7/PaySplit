# Authentication and registration

Updated 9 December 2026.

## Registration flow

The registration modal uses Supabase Auth email OTP. It collects a first name, last name, and
email address, then verifies the six-digit email code with Supabase. After verification, the web app
calls `/auth/me` to provision/load the application user and `/kyc/status` to load the trusted KYC
state. The welcome screen does not mark email or identity verification complete from local UI state.

Phone-number registration is not enabled: the application user model currently requires an email,
and no SMS provider is configured. The registration screen therefore asks for an email address.

Existing password sign-in remains available. Email OTP registration creates an account without a
password; a user who wants to sign in with a password can use **Forgot password?** once to set one
through the existing Supabase recovery flow.

The API verifies Supabase access tokens and rejects users whose email is not confirmed. KYC status
and financial eligibility remain separate; the existing API KYC guard continues to block restricted
financial operations until a trusted provider result marks the user approved.

## Supabase and Resend setup

Configure these values in the Supabase Dashboard for the same project used by both apps:

1. In **Authentication → Providers → Email**, enable email sign-in and require email confirmation.
2. In **Authentication → URL Configuration**, set the production Site URL and add local and
   production callback URLs ending in `/auth/callback?next=/register`. Keep the recovery callback
   `/auth/callback?next=/recover` in the redirect allow-list as well.
3. In **Authentication → Email Templates → Confirm signup**, use Supabase's `{{ .Token }}` variable
   to deliver the six-digit code. The callback also accepts Supabase-managed confirmation links for
   deployments that choose the `{{ .ConfirmationURL }}` template.
4. Verify the sender domain in Resend and create its SMTP credentials in the Resend dashboard.
5. In **Authentication → SMTP Settings**, enable custom SMTP and enter the Resend SMTP host, port,
   username, password, and a sender address on the verified domain. Keep the SMTP password in the
   Supabase Dashboard; it is not an application environment variable.

No Resend API SDK or `RESEND_API_KEY` is needed for Supabase authentication email. Supabase owns
confirmation, resend, recovery, and email-change messages. Delivery is not verified until a real
email has been received from the configured Supabase project.

## Local verification

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in
`apps/web/.env.local`; set the matching `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in
`apps/api/.env`. No service-role key belongs in the browser. Restart the web and API processes after
changing local environment files. For deployed services, set the equivalent values in the Vercel
and Render environment configuration and redeploy.

Automated API tests use mocks and do not send mail or prove a Supabase/Resend round trip. The web
workspace currently has no standalone component or browser test suite.
