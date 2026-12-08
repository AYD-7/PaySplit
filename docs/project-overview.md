# Project overview

PaySplit is a salary allocation product for a web app and, in the wider project brief, a mobile app. A user can configure savings Wallets, external Beneficiaries, and ordered split rules. The central trigger is a confirmed salary payment with funds available.

Implemented parts include the authenticated web/API shell, Wallet/Beneficiary management, split-rule setup, deterministic split calculation, and a constrained ledger schema/posting service. Salary receipt/webhook execution, KYC, outbound transfer, history, notifications, statements, and the admin dashboard remain unimplemented.

## Source materials reviewed

The original Project Scope, Full Stack Role Brief, and PRD from the supplied archive were reviewed. The requirements in this guide are summaries; they do not imply the features have been built.

## Core money rules

Amounts must use integer minor units (kobo for NGN). Percentage allocations use the original confirmed salary amount. Rules run by priority and then creation time. A fixed rule either receives its full amount or is skipped. Remaining funds stay in the collection account. A pending or uncertain transfer must be reconciled before retry. Duplicate payment events and manual/automatic runs must not allocate the same funds twice.

The pure split calculator and ledger posting validation are implemented and tested. They are not connected to confirmed salary ingestion or money movement, so they do not by themselves execute allocations.
