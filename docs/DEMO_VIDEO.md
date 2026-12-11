# Demo video plan

**Recording status:** To be recorded before submission. **Video link:** To be added.

Aim for about four minutes. Use a prepared account and existing demo data; do not trigger real
payments or transfers.

| Time      | Segment                   | What to show or explain                                                                                                                                                                     |
| --------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:25 | Introduction              | State the salary allocation problem and explain that PaySplit turns user rules into ledger-backed allocations after payment confirmation.                                                   |
| 0:25–0:55 | Landing and account flow  | Show registration, email verification and Supabase Auth. Avoid showing personal credentials.                                                                                                |
| 0:55–1:25 | Onboarding and KYC        | Show KYC status/workflow. Explain that server-side provider verification controls approval; only show an approved state if it has a real verified result.                                   |
| 1:25–2:05 | Destinations              | Show Wallets and Beneficiaries, noting that beneficiary account numbers are encrypted at rest and masked.                                                                                   |
| 2:05–2:35 | Split rules               | Show one percentage and one fixed rule; explain original-salary basis and full-or-skip fixed behavior.                                                                                      |
| 2:35–3:25 | Demo salary and transfers | In the isolated mock deployment, show the account disclaimer, simulate a salary, then show Wallet allocation, pending Beneficiary transfer and one selected success/failure outcome.        |
| 3:25–3:50 | Admin and limitations     | If privately provisioned, show the admin overview. State that mock activity is simulated, the existing deployment stays on Paystack, and a real Paystack sandbox round trip has not passed. |
| 3:50–4:00 | Close                     | Point viewers to the public repository and setup/testing documentation.                                                                                                                     |

Keep the finished video between 3 and 5 minutes. Replace the link placeholder above and the one in
the root README after recording. Use a separate demo API/database; do not record production data or
describe simulated provider outcomes as a real sandbox round trip.

The salary payment shown through the mock provider is simulated. It is used because Paystack Support
confirmed the DVA limitation described in
[Challenges and limitations](CHALLENGES_AND_LIMITATIONS.md). The mock flow demonstrates PaySplit's
internal financial workflow; it is not a real bank transfer or Paystack DVA transaction. The
supporting email screenshot is available in
[support email screenshot](evidence/paystack-dva-test-mode-limitation.png).
