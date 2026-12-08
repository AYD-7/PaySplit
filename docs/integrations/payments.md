# Payments

## Implemented test-mode path

PaySplit has a Paystack test-only adapter. It refuses to run unless `PAYSTACK_MODE=test` and the secret key starts with `sk_test_`. It can create a customer and test-bank dedicated virtual account, verify incoming transactions, create transfer recipients, initiate test transfers, and verify transfer references. `POST /webhooks/paystack` uses the exact raw request bytes for signature verification. It supports Paystack's timestamped `t`/`v1` webhook signature with `PAYSTACK_WEBHOOK_SECRET` and the legacy raw-body HMAC signature with the test secret key.

Incoming `charge.success` is independently verified through Paystack and must match the stored active dedicated account, NGN currency, amount, transaction reference, successful status, and test domain. A unique provider event and provider transaction key prevent duplicate salary credit. Salary receipt, execution, allocation rows, and ledger postings are committed together. KYC approval gates allocations; unapproved receipts are recorded as blocked and can be run later from the user's transaction history.

Customer/DVA provisioning retries first retrieve the existing Paystack customer by email and then inspect its assigned DVA before attempting creation again. This handles the common timeout-after-provider-created case without creating a second customer/account. Transfer initiation is different: if the request outcome is uncertain, the transfer is marked for reconciliation and the initiation endpoint is not retried. Explicit provider 4xx rejections release the reservation and are recorded as failed. Reconciliation retrieves the provider transfer by reference and only settles/reverses/releases funds after a confirmed provider state.

Internal Wallet allocations post directly to the double-entry ledger. Beneficiary allocations reserve funds and are sent to Paystack after the database transaction commits. They remain pending or require reconciliation until a provider status confirms success, failure, or reversal. Ambiguous initiation outcomes are not retried automatically. Manual Run Now locks the receipt and rejects an already processed execution.

## Scope and limits

This adapter is test-only. No Paystack credentials were supplied for this milestone, so no provider round trip has been verified. Do not claim a real sandbox integration is tested. Paystack's test-bank DVA and test transfers are sandbox capabilities; live DVA eligibility and real payout readiness require separate provider approval and a reviewed production adapter. The app does not fabricate provider confirmations.

The `PAYSTACK_WEBHOOK_SECRET` is the current webhook signing secret when Paystack provides one. Keep it and the test API key in secret storage. Never log raw webhook payloads, account numbers, or credentials. Stored webhook payloads are limited to redacted event metadata.

See [Paystack DVA docs](https://paystack.com/docs/payments/dedicated-virtual-accounts/), [webhook docs](https://paystack.com/docs/payments/webhooks/), and [transfer docs](https://paystack.com/docs/transfers/single-transfers/).
