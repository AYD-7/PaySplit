# Roles and permissions

The schema defines `CUSTOMER` and `ADMIN`. The current API implements the customer experience; it
does not expose an administrator console, administrative routes, or a separate admin authorization
policy.

| Role          | Current API scope                                                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Customer      | Manage own Wallets, Beneficiaries, split rules, collection account and KYC attempt; read own financial history; request eligible allocation or transfer reconciliation. |
| Administrator | No admin API access is implemented. The enum value alone does not grant permissions.                                                                                    |

Protected requests require a Supabase token verified by the API. Services and controllers use the
associated internal user ID to scope data. KYC approval and provider confirmation are checked
server-side and cannot be overridden by a frontend role or status value.
