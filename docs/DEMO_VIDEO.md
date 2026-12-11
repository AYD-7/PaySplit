# Demo video plan

**Recording status:** To be recorded before submission. **Video link:** To be added.

Aim for about four minutes. Use a prepared account and existing demo data; do not trigger real
payments or transfers.

| Time      | Segment                  | What to show or explain                                                                                                                                                                        |
| --------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:25 | Introduction             | State the salary allocation problem and explain that PaySplit turns user rules into ledger-backed allocations after payment confirmation.                                                      |
| 0:25–0:55 | Landing and account flow | Show the landing page and briefly describe registration, email verification and Supabase Auth. Avoid showing personal credentials.                                                             |
| 0:55–1:25 | Onboarding and KYC       | Show the KYC status/workflow and explain that server-side provider verification controls approval. Do not claim a provider pass unless the demo account has a verified provider result.        |
| 1:25–2:05 | Destinations             | Show Wallets and Beneficiaries, noting the external account number is masked and encrypted at rest.                                                                                            |
| 2:05–2:40 | Split rules              | Configure or describe one percentage and one fixed rule; explain original-salary basis and full-or-skip fixed behavior.                                                                        |
| 2:40–3:25 | Financial model          | Use transaction history to point out salary receipts, allocations and transfer status. Explain balanced integer-minor-unit postings and why a transfer is pending until provider confirmation. |
| 3:25–3:50 | Admin and limitations    | If privately provisioned, show the read-only admin overview. State Paystack/Dojah sandbox limits and the known DVA 403.                                                                        |
| 3:50–4:00 | Close                    | Point viewers to the public repository and setup/testing documentation.                                                                                                                        |

Keep the finished video between 3 and 5 minutes. Replace the link placeholder above and the one in
the root README after recording; do not describe mocked provider tests as a real sandbox round trip.
