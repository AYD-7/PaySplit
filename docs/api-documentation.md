# API documentation

The NestJS API listens on port 4000 by default. Swagger/OpenAPI is available at `/docs`; protected routes require a Supabase bearer token. `/health` and the Paystack webhook are public, with the webhook protected by raw-body signature verification.

## Implemented routes

- `GET /health`, `GET /auth/me`
- Wallets: `GET /wallets`, `POST /wallets`, `GET /wallets/:id`, `PATCH /wallets/:id`, `DELETE /wallets/:id`
- Beneficiaries: `GET /beneficiaries`, `POST /beneficiaries`, `DELETE /beneficiaries/:id`
- Split rules: `GET /split-rules`, `POST /split-rules`, `PATCH /split-rules/:id/pause`
- Collection account: `GET /collection-account`, `POST /collection-account`
- KYC and notifications: `GET /kyc/status`, `GET /notifications`
- Transactions: `GET /transactions`, `GET /transactions/:id`, `POST /transactions/:receiptId/run-now`, `POST /transactions/:transferId/reconcile`
- Provider webhook: `POST /webhooks/paystack`

Money values are integer minor-unit strings in API responses. Protected records are scoped to the authenticated internal user. Beneficiary and collection account numbers are encrypted at rest; only the collection account owner can receive the full account number from its endpoint. Webhook processing requires the exact raw request body and test-mode Paystack secrets. External provider calls do not run inside database transactions.

The payment adapter is test-mode only. No provider credentials were supplied, so no provider round trip has been verified. KYC status can be read but this build has no identity-provider approval flow.
