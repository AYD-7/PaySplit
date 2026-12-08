# Split rules

The API supports owner-scoped rule creation, listing, and pause. Validation enforces an owned Wallet or Beneficiary, one rule per destination, and valid fixed/percentage values. The pure calculator uses the original salary for percentages, orders by priority then creation time and ID, skips a fixed allocation in full if funds are insufficient, and returns the unallocated remainder. There is no salary-triggered executor yet.
