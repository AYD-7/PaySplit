# Security

Never commit credentials or put provider secrets in browser code. Keep private environment files out of Git and use example files with dummy values. Mask account and identity details in views and logs. Validate all incoming data at the API boundary. Verify provider webhook signatures and enforce ownership, KYC eligibility, idempotency, and admin access in the API.

Financial actions need audit records. A frontend success message is not proof of payment or verification. Do not retry an uncertain transfer before checking the provider's final status. No production credentials or real-money operations belong in this assessment.

These are required controls; most have not yet been implemented.
