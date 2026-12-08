# Decisions

These notes record choices made while preparing this scaffold, not historical decisions by the original team.

## ADR 001: Keep the existing pnpm monorepo

**Date:** 2026-12-08

**Problem:** The source repo already has web and API apps, dependencies, and a lockfile.

**Options:** Recreate the workspace or preserve and extend it.

**Decision:** Preserve the current workspace.

**Reason:** It avoids discarding working setup and matches the project brief.

**Consequences:** Existing app-level configuration and versions remain authoritative.

## ADR 002: Keep financial core provider-independent

**Date:** 2026-12-08

**Problem:** Payment and verification providers differ by region and capability.

**Decision:** Define internal provider ports before selecting concrete adapters.

**Reason:** The source scope requires vendor-independent split and ledger logic.

**Consequences:** Provider capability and operational eligibility still require sandbox verification.

## ADR 003: Use integer minor units and double-entry records

**Date:** 2026-12-08

**Problem:** Floating point and mutable balances can lose or invent value.

**Decision:** Store money as integer minor units and derive balances from balanced ledger entries.

**Reason:** This is a mandatory source business rule.

**Consequences:** Every financial action needs atomic ledger recording and reconciliation.
