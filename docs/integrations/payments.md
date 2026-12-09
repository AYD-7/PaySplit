# Paystack integration

## Implemented test-mode flow

The Paystack adapter refuses to run outside test mode and requires a secret key with the `sk_test_`
prefix. It supports customer lookup/creation, test-bank dedicated virtual account assignment,
transaction verification, transfer-recipient creation, transfer initiation, and transfer lookup by
reference.

`POST /webhooks/paystack` verifies signatures against the exact raw request bytes. The
implementation supports a timestamped signature using `PAYSTACK_WEBHOOK_SECRET` and the legacy
raw-body HMAC using the Paystack test key. The account-specific signing-secret configuration is
awaiting confirmation from Paystack; do not assume the example placeholder is valid.

On `charge.success`, the API independently verifies the transaction and matches its status, test
domain, amount, currency, reference, and receiving account before recording a salary receipt.
Provider event and transaction IDs plus database constraints make duplicate delivery idempotent.
Receipt, execution, allocation results, and balanced ledger entries are committed together. If the
latest KYC result is not approved, salary is recorded but allocation is blocked.

Wallet allocations post internally. Beneficiary allocations reserve funds in the ledger, commit, and
then initiate transfer externally. Success is recorded only after provider confirmation. An explicit
provider rejection releases the reservation; an uncertain outcome moves to reconciliation and is not
retried automatically. Reconciliation checks the existing provider reference. Customer/DVA
provisioning retries look up existing provider state first to avoid duplicate customer/account
creation after a timeout.

## Verification limits

Provider calls in tests are mocks. No Paystack credentials or real sandbox round trip have been
completed, including DVA assignment, salary verification, transfer initiation, or webhook delivery.
Test-bank availability is provider-controlled. Live payout mode is deliberately rejected; production
readiness is not established.

Never log webhook bodies, credentials, or full account numbers. Only sanitized event metadata is
persisted. See [Paystack DVA](https://paystack.com/docs/payments/dedicated-virtual-accounts/),
[webhooks](https://paystack.com/docs/payments/webhooks/), and
[transfers](https://paystack.com/docs/transfers/single-transfers/) documentation.
