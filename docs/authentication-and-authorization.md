# Authentication and authorization

Supabase Auth handles registration, sign-in, password recovery, email confirmation, and browser
sessions. The frontend sends the session access token to protected API routes as
`Authorization: Bearer <token>`.

The API's `AuthGuard` verifies the token by calling Supabase Auth's `getUser`; it does not trust
user IDs or KYC/payment state supplied by the browser. A verified Supabase identity is synchronized
to an internal `User`, and controllers use that internal ID for owner-scoped queries. Missing or
invalid tokens are rejected before protected operations run.

Authentication establishes the user identity. Authorization is enforced separately by scoping
Wallet, Beneficiary, split-rule, collection-account, KYC, and transaction records to that user.
Transaction details and reconciliation requests return not found when the record is not owned by the
caller. Financial execution also checks the latest KYC attempt on the server.

The schema contains customer and administrator roles, but administrator routes and policies are not
implemented. Do not treat the stored role as an admin access system.
