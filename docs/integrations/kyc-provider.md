# KYC provider

## Current status

The schema can store KYC verification records and status, but there is no provider adapter, verification endpoint, webhook, consent flow, or successful KYC state transition. The presence of a KYC row must not be interpreted as verified identity. Enforce approval on the server before any restricted payment action.

## Dojah assessment

Dojah's official EasyOnboard documentation describes an identity flow supporting document capture and liveness-related checks. That documents product capability only; this repository has no Dojah credentials, configured project, or sandbox verification run. See [Dojah EasyOnboard](https://docs.dojah.io/overview/identity-hub/easy-onboard).

Before selecting it, confirm the exact NIN/BVN checks, liveness options, consent/data-retention terms, sandbox access, and required Nigerian operating approvals with Dojah. Keep the integration behind a provider-neutral interface and accept final status only from a verified server callback or server-to-server result.
