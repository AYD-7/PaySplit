# Authentication and authorization

Authentication answers “who signed in?” Authorization answers “what can this person do?” They are separate checks.

The source brief identifies Supabase Auth as the intended authentication service. The API must validate access tokens and then check user ownership, KYC state, and admin permission on every restricted operation. The current code does not verify tokens or enforce product permissions. Do not treat a frontend route guard as a security boundary.

Email verification and KYC are distinct. A user may be allowed to configure destinations before KYC, but disbursement is blocked until the required verification stages pass.
