# API documentation

The NestJS API listens on port 4000 by default. Swagger/OpenAPI is available at `/docs`; protected routes require a Supabase bearer token. `/health` and provider webhooks are public, with each webhook protected by raw-body signature verification.

## Implemented routes

- `GET /health`, `GET /auth/me`
- Wallets: `GET /wallets`, `POST /wallets`, `GET /wallets/:id`, `PATCH /wallets/:id`, `DELETE /wallets/:id`
- Beneficiaries: `GET /beneficiaries`, `POST /beneficiaries`, `DELETE /beneficiaries/:id`
- Split rules: `GET /split-rules`, `POST /split-rules`, `PATCH /split-rules/:id/pause`
- Collection account: `GET /collection-account`, `POST /collection-account`
- KYC and notifications: `GET /kyc/status`, `POST /kyc/submissions` (requires `{ consent: true, identityType }`), `POST /kyc/submissions/:id/refresh`, `GET /notifications`
- Transactions: `GET /transactions`, `GET /transactions/:id`, `POST /transactions/:receiptId/run-now`, `POST /transactions/:transferId/reconcile`
- Provider webhooks: `POST /webhooks/paystack`, `POST /webhooks/dojah`

Money values are integer minor-unit strings in API responses. Protected records are scoped to the authenticated internal user. Beneficiary and collection account numbers are encrypted at rest; only the collection account owner can receive the full account number from its endpoint. Webhook processing requires the exact raw request body and test-mode Paystack secrets. External provider calls do not run inside database transactions.

The Paystack and Dojah adapters are sandbox/test-mode only. No provider credentials were supplied, so no provider round trip has been verified. KYC approval is accepted only from signed Dojah webhooks or server-to-server verification and gates financial execution server-side. Configure the sandbox credentials and required passing steps before enabling the user submission flow.
