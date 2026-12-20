# Finance Context

## Scope

Finance-facing accounts, purchases, payment methods, sales UI, and matching billing/purchase domain routes.

## Current Baseline

- `apps/webapp/src/features/accounts/**`
- `apps/webapp/src/features/payment-methods/**`
- `apps/webapp/src/features/purchases/**`
- `apps/webapp/src/features/sales/**`
- `apps/webapp/src/routes/_protected/(finance)/**`
- `packages/domain/src/server/routes/assets/**`
- `packages/domain/src/server/routes/payment-methods/**`
- `packages/schemas/src/asset.schema.ts`
- `packages/schemas/src/payment-method.schema.ts`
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
- Activity combines transfers and paid bills. Transfer links open the other Clinic Account by ID. Paid bills link to the protected placeholder at `/bills/$billId`. The Accounts page does not post bill payments.

## Payment Methods

- `/payment-methods` uses the protected `paymentMethods` router. `owner` and `admin` manage payment methods; `genStaff` has read-only view access; other roles without `finance:view` are rejected.
- Every Organization automatically gets one built-in `CASH` method in PHP (`₱500`, `₱1,000`, `₱2,000`, `₱5,000` default quick-amount presets, up to 6 customizable presets). `CASH` is always enabled and cannot be disabled or deleted.
- Receiving `BANK_ACCOUNT` methods store bank name, account name, account number, optional logo/QR image (`File`), and optional payment instructions. They can be enabled/disabled and hard-deleted when unreferenced by any `Bill` (disabled-only once linked to a `Bill`).
- Any Payment Method may optionally link to an active `Clinic Account` (`Asset`) for future automatic settlement at billing. If that `Clinic Account` is later deactivated on `/accounts`, the link is preserved and displayed with an inactive warning badge.
