# Finance Context

## Scope

Finance-facing accounts, purchases, payment methods, sales UI, and matching billing/purchase domain routes.

## Current Baseline

- `apps/webapp/src/features/accounts/**`
- `apps/webapp/src/features/purchases/**`
- `apps/webapp/src/features/sales/**`
- `apps/webapp/src/routes/_protected/(finance)/**`
- `packages/domain/src/server/routes/assets/**`
- `packages/schemas/src/asset.schema.ts`
- `packages/domain/src/server/routes/billing/**`
- `packages/domain/src/server/routes/purchases/**`

## Load When

Load this context for finance route views, account, payment method, purchase, sales, billing, or purchase domain changes.

## Update Triggers

Update this file when accounting rules, billing contracts, sales flows, purchase lifecycle, or payment-method ownership changes.

## Clinic Accounts

- `/accounts` uses the protected `assets` router. Finance view permits reads, create permits opening an account, and update permits editing, activation and transfers.
- Liquid assets include inactive balances. Physical assets include stock and active peripheral products valued at quantity times unit price. Stock and account totals use USD. Peripheral values stay separate in PHP. Historic valuation snapshots are unavailable.
- Opening balances are entered once. Edits change presentation only. An Account Transfer locks the two accounts in ID order and posts both changes and history in one transaction. Retries reuse the transfer ID.
- Activity combines transfers and paid bills. The Accounts page does not post bill payments.
