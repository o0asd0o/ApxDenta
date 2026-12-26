# Finance Seams

## Accounts

`packages/schemas/src/asset.schema.ts` defines the input shared by the webapp and `packages/domain/src/server/routes/assets/`. Money crosses this boundary as decimal strings. The DB stores two decimal places. Account identity is `Asset`, distinct from Better Auth's `account`.

Resolve the user and optional Staff from organization membership. Enforce organization and finance access on every operation. See [account attribution](../../adr/0002-clinic-account-attribution.md).

## Payment Methods

- `packages/schemas/src/payment-method.schema.ts` defines shared inputs and PHP Cash preset normalization between the webapp and `packages/domain/src/server/routes/payment-methods/`.
- `PaymentMethod` links optionally to `Asset` (`assetId`, many-to-one) and `Bill` references `PaymentMethod` via nullable `paymentMethodId` (`onDelete: Restrict`).
- Future third-party gateways (such as Xendit) plug into `PaymentGatewayAdapter` and `paymentGatewayRegistry` under `packages/domain/src/server/routes/payment-methods/providers/` using `kind = 'GATEWAY'`, `providerCode`, and `providerConfig` without altering Cash or Bank Account flows. See [payment methods and gateway seam](../../adr/0003-payment-methods-and-gateway-seam.md).

## Expenses & Purchases

- `packages/schemas/src/expense.schema.ts` defines shared inputs for operating `Expense` CRUD/settlement, inline `ExpenseCategory` creation, and `RecurringExpense` CRUD/status/manual-generation between the webapp and `packages/domain/src/server/routes/expenses/`.
- `Expense` and `RecurringExpense` reference org-scoped `ExpenseCategory` (`onDelete: Restrict`); `Expense` optionally links to `RecurringExpense` (`onDelete: SetNull`) with `UNIQUE(recurringExpenseId, scheduledForDate)` for idempotent materialization.
- `apps/server/src/index.ts` exposes `POST /internal/cron/recurring-expenses` (guarded by `CRON_SECRET`) delegating directly to `api.materializeDueRecurringExpenses()`; `/expenses` reads run the same per-org materialization lazily. See [recurring expenses and dynamic categories](../../adr/0007-recurring-expenses-and-dynamic-categories.md).
- `packages/schemas/src/purchase.schema.ts` defines shared inputs for procurement `Purchase` CRUD/settlement (`SUPPLIES`, `OFFICE`), `StockOrder` settlement, `Peripheral` equipment settlement, and `Vendor` CRUD between the webapp and `packages/domain/src/server/routes/purchases/`.
- `Expense`, `Purchase`, `StockOrder`, and `Peripheral` all reference `Asset` via nullable `assetId` (`onDelete: SetNull`) for Clinic Account settlement and attribute disbursements to the signed-in user and optional `Staff` via `getAccess`.
- `packages/domain/src/server/routes/assets/handlers/db-operations/queries/get-asset.query.ts` unions paid `Expense`, paid `Purchase`, paid `StockOrder`, and paid `Peripheral` rows into the Clinic Account activity stream alongside transfers and paid bills. See [expenses/purchases split and cash-basis accounting](../../adr/0005-expenses-purchases-split-and-cash-basis.md).

## Sales

- Bill and receipt PDF downloads use `@repo/domain/billing` (`createBillPdf`), sharing the lazy-loaded `pdfmake` client in `packages/domain/src/pdf/` with `@repo/domain/stock-order`. Print flows still render `<BillDocument>` via `renderDocument`.

## Workspace access

Issue Bill uses the active account choices from Payment Methods. Keep balance queries behind finance permission even when a user can issue and collect Bills.

General Staff can open Issue Bill from Quick Add or Sales. Both use the same issue form and payment drawer. Payment method lookup exposes active receiving account choices without treasury balances. Account management, transfers, expenses, purchases and vendor payouts require finance permission.
