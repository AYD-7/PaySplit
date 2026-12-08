# Salary processing

An authenticated user can request a Paystack test-mode dedicated account. Confirmed incoming salary is accepted only through `POST /webhooks/paystack` after raw-body signature and Paystack transaction verification. The verified amount, NGN currency, test domain, transaction reference, customer (when returned), and receiving account must match the active account on file.

Each accepted salary receipt has an idempotent SplitExecution. Its input ledger posting, split outcomes, and internal Wallet movements are recorded in the same database transaction. Split rules use the existing deterministic calculator and priority order. Unavailable destinations are recorded as skipped; unallocated funds remain in the collection account. If KYC is not approved, the salary is still recorded and the execution is marked blocked until the user uses Run Now after approval.

Beneficiary allocations reserve collection funds in the ledger, then initiate Paystack transfers outside the database transaction. Only a matching provider confirmation settles a transfer. Failures release the reservation; reversals create compensating ledger postings. Uncertain transfers require reference-based reconciliation and are never retried blindly. Re-running a confirmed receipt is protected by a row lock and the unique execution-per-receipt constraint.

KYC status is currently a read-only backend status endpoint. No identity provider adapter or approval workflow is implemented, so users cannot become approved through this build alone. Paystack is test-only and no credentialed provider round trip has been verified.
