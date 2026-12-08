# KYC workflow

PaySplit records KYC states as `NOT_STARTED`, `IN_PROGRESS`, `REVIEW`, `APPROVED`, `REJECTED`, or `FAILED`. The signed-in user can grant consent and start an attempt through `POST /kyc/submissions`; the API stores an opaque reference and consent timestamp, not identity numbers. The browser receives only public Dojah widget configuration. Identity data is collected directly by the provider.

Only a verified Dojah webhook or a server-to-server refresh result can change a submission outcome. `Completed` alone means that the provider flow ended; approval additionally requires a positive overall result and every configured `DOJAH_REQUIRED_STEPS` result. Incomplete evidence remains in review. Failed and rejected attempts remain visible. Provider errors do not become approvals.

Financial allocation is blocked server-side unless the latest KYC attempt is approved. Existing salary receipts remain recorded and can be run after approval. The dashboard links to the consent and verification flow and displays required setup/status messages.

## Setup and limitations

Set Dojah sandbox app ID, public key, widget ID, secret, webhook signing secret, and the list of result steps that the configured flow must pass. Do not put secrets in client config or identity data in widget metadata, logs, or references. Use the exact raw request bytes when validating `x-dojah-signature`. Dojah integration is sandbox-only in this implementation. No credentials or real verification round trip were available during Milestone 4.

The schema change is additive: nullable `consentedAt` and `failureCode` fields on KYC verification records. Review and apply its migration through the normal database deployment process; do not assume it is applied.
