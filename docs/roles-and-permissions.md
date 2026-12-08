# Roles and permissions

The PRD identifies two application roles: customer and administrator. Do not assume a separate support or operations role without a product decision.

| Role | Permitted work in the source requirements | Restrictions |
| --- | --- | --- |
| Customer | Manage own profile, Wallets, Beneficiaries and rules; inspect own salary and transaction records; initiate an eligible Run Now | Cannot access another user's records; cannot disburse before required KYC/eligibility |
| Administrator | Use the separate admin area; inspect user/platform information; start an eligible sandbox pay-in; inspect outcomes; manage own admin profile | Access must be explicitly authorized and audited; an admin action cannot bypass payment status or financial controls |

Customer access is enforced by Supabase token validation and owner-scoped Wallet, Beneficiary, and split-rule queries. User role is stored locally and attached to authenticated requests. Admin APIs and audit-reviewed administrative actions are not implemented; provider/KYC eligibility is also not enforced yet because those flows do not exist.
