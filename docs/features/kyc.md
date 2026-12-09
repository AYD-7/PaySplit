# KYC workflow

The API exposes authenticated KYC status, consented submission, and provider-result refresh routes.
A submission stores an opaque reference and consent timestamp; identity numbers and raw provider
payloads are not stored. Financial allocation checks the latest KYC attempt on the server and is
blocked unless it is `APPROVED`.

The Dojah adapter accepts signed webhooks and server-to-server verification results. A completed
widget flow alone does not establish approval: the overall result must pass and every configured
`DOJAH_REQUIRED_STEPS` result must be present and successful. Incomplete evidence remains under
review. Terminal approved/rejected/failed results cannot be overwritten by later duplicate events.

Dojah account registration is currently unavailable. No credentials or sandbox round trip have been
tested. Until valid test configuration is supplied, widget settings are unavailable and users cannot
submit a Dojah check. Do not fabricate a successful result or treat the mock-backed adapter tests as
provider verification.

The pending migration `20261209110000_kyc_provider_workflow` adds nullable `consentedAt` and
`failureCode` columns. It has not been applied to every configured database; inspect each target's
migration history before deploying it.
