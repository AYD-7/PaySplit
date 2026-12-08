# KYC provider

## Current status

The API exposes authenticated status, consented submission, and server-side refresh endpoints, plus a public signed webhook endpoint. The provider-neutral `KycProvider` port currently has a Dojah sandbox adapter. The browser receives only public widget identifiers. Opaque per-attempt references are stored; raw identity data and provider webhook payloads are not persisted. Status transitions are based on signed webhook or server-to-server verification, and disbursement remains server-gated on the latest approved attempt. A completed widget flow is not itself proof of approval.

## Dojah assessment

Dojah's official [EasyOnboard](https://docs.dojah.io/api-reference/widget-sdks/web-javascript.md) widget integration uses public app/key/widget identifiers and opaque references; server verification uses the secret and app ID. Webhook signatures are HMAC SHA-256 over the raw JSON bytes using the subscription signing secret ([signature docs](https://docs.dojah.io/api-reference/core-concepts/webhooks-signatures.md)). The adapter is sandbox-only and no credentials or sandbox round trip were available for this milestone.

Configure `DOJAH_REQUIRED_STEPS` to match actual successful result keys for the chosen flow. An absent configured step prevents approval. Before production, confirm the exact identity checks, liveness options, consent/data-retention terms, sandbox access, and operating approvals with Dojah. Production mode is deliberately unavailable.
