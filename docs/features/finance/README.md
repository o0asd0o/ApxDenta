# Finance Context

## Scope

Finance-facing accounts, purchases, payment methods, sales UI, and matching billing/purchase domain routes.

## Current Baseline

- `apps/webapp/src/features/accounts/**`
- `apps/webapp/src/features/payment-methods/**`
- `apps/webapp/src/features/expenses/**`
- `apps/webapp/src/features/purchases/**`
- `apps/webapp/src/features/sales/**`
- `apps/webapp/src/routes/_protected/(finance)/**`
- `packages/domain/src/server/routes/assets/**`
- `packages/domain/src/server/routes/payment-methods/**`
- `packages/schemas/src/asset.schema.ts`
- `packages/schemas/src/payment-method.schema.ts`
- `packages/schemas/src/expense.schema.ts`
- `packages/schemas/src/purchase.schema.ts`
- `packages/domain/src/server/routes/billing/**`
- `packages/domain/src/server/routes/expenses/**`
- `packages/domain/src/server/routes/purchases/**`

## Load When

Load this context for finance route views, account, payment method, purchase, sales, billing, or purchase domain changes.

## Update Triggers

Update this file when accounting rules, billing contracts, sales flows, purchase lifecycle, or payment-method ownership changes.

## Clinic Accounts

- `/accounts` uses the protected `assets` router. Finance view permits reads, create permits opening an account, and update permits editing, activation and transfers.
- Liquid assets include inactive balances. Physical assets include stock and active peripheral products valued at quantity times unit price. Accounts and Sales display PHP. Combine equipment and stock in the physical value shown on Accounts. Historic valuation snapshots are unavailable.
- Opening balances are entered once. Edits change presentation only. An Account Transfer locks the two accounts in ID order and posts both changes and history in one transaction. Retries reuse the transfer ID.
- Activity combines transfers and paid bills. Transfer links open the other Clinic Account by ID. Paid bills link to the bill drawer at `/bills/$billId`. The Accounts page does not post bill payments.

## Payment Methods

- `/payment-methods` uses the protected `paymentMethods` router. `owner` and `admin` manage payment methods; `genStaff` has read-only view access; other roles without `finance:view` are rejected.
- Every Organization automatically gets one built-in `CASH` method in PHP (`₱500`, `₱1,000`, `₱2,000`, `₱5,000` default quick-amount presets, up to 6 customizable presets). `CASH` is always enabled and cannot be disabled or deleted.
- Receiving `BANK_ACCOUNT` methods store bank name, account name, account number, optional logo/QR image (`File`), and optional payment instructions. They can be enabled/disabled and hard-deleted when unreferenced by any `Bill` (disabled-only once linked to a `Bill`).
- Any Payment Method may optionally link to an active `Clinic Account` (`Asset`) for automatic settlement at billing. If that `Clinic Account` is later deactivated on `/accounts`, the link is preserved and displayed with an inactive warning badge.

## Sales

- Finance create issues one booking fee and one itemized treatment bill per eligible reservation. Finance update collects payments and writes comments. Finance view opens bills and receipts.
- Treatment bills start with the reservation’s original treatment, even if later archived. Additional treatments use the dentist’s waitlist choices. Catalog starting prices prefill line totals and quantity changes recalculate them. Finance can adjust amounts. Issuance validates catalog names and IDs and preserves the billed snapshot.
- The Bill tab groups by reservation date. Payment received filters by settlement date. Partial payment means some bills on a reservation remain unpaid. Each individual bill settles in full.
- Monthly revenue sums paid bills. Gross profit subtracts direct costs and stays unavailable when any paid bill lacks a cost. Enter zero for a known zero cost.
- Cash and bank receipts use active PHP methods. Credit card records a payment approved on an external terminal. A linked method requires its linked active account. Settlement locks the bill and posts the account credit, receipt and history together.
- Bills and receipts use the current Organization name and address. A booking fee has quantity one. Itemized charges show unit prices only when the total divides evenly into centavos.

## Expenses

- `/expenses` uses the protected `expenses` router (`finance:view` for reads, `finance:create` for creating expenses, categories, and recurring schedules, `finance:update` for editing, paying, cancelling, pausing/resuming, generating, and deleting schedules) across two tabs: `Expenses` and `Recurring`.
- Tracks clinic operating expenses in PHP (`₱`) across dynamic, organization-scoped `ExpenseCategory` rows (auto-seeded with `Rent & Lease`, `Lab Fees`, `Utilities`, `Maintenance`, `Software`, `Marketing`, and `Other`, plus inline creation from a fuzzy-highlighted combobox; no dedicated category management page).
- `RecurringExpense` templates support `WEEKLY`, `MONTHLY`, `QUARTERLY`, and `YEARLY` cadences with `interval`, optional `endDate`, `generateDaysBefore` lead time, and `FIXED` or `VARIABLE` amount modes (optional estimated prefill or blank `Amount TBD`). Due rules materialize idempotently as `UNPAID` `Expense` records on `/expenses` reads and via `POST /internal/cron/recurring-expenses` (`CRON_SECRET`), and never auto-debit a `Clinic Account`.
- Settling an unpaid `Expense` (at creation with `markAsPaid` or later via `payExpense`, which lets variable/TBD expenses confirm or enter the actual amount at payment time) locks the record and active `Clinic Account`, verifies sufficient funds, debits `Asset.currentAmount` in one transaction, and surfaces the disbursement in Clinic Account activity on `/accounts`.
- Unpaid expenses can be edited or cancelled; paid expenses remain immutable financial records with optional receipt attachments. Deleting a `RecurringExpense` preserves historical generated `Expense` rows (`onDelete: SetNull`).

## Purchases

- `/purchases` uses the protected `purchases` router (`finance:view` for reads, `finance:create` for creating purchases and vendors, `finance:update` for editing/paying/cancelling purchases, settling stock orders and equipment purchases, and editing/deleting vendors).
- Unifies four clinic procurement views in PHP (`₱`): ad-hoc `Purchase` records (`SUPPLIES`, `OFFICE`; `UNPAID`, `PAID`, `CANCELLED`), `StockOrder` supply orders, active `Peripheral` equipment purchases, and the `Vendor` supplier directory.
- `Peripheral` equipment records start unpaid (`paidAt = null`) when created in inventory and settle from `/purchases` (Equipment tab) against an active `Clinic Account` in the same transactional debit flow as `Purchase` and `StockOrder`.
- Settling an unpaid `Purchase`, non-cancelled unpaid `StockOrder`, or active unpaid `Peripheral` locks the record and active `Clinic Account`, verifies sufficient funds, debits `Asset.currentAmount` in one transaction, and surfaces the disbursement in Clinic Account activity on `/accounts`.
- Unpaid purchases can be edited or cancelled; paid purchases remain immutable financial records with receipt attachments.
- Vendors linked to any `Expense`, `Purchase`, `StockOrder`, `Peripheral`, or `Stock` cannot be deleted.

## Dashboard Cash-Basis Accounting

- Dashboard Cashflow, Expenses, and Income & Expense charts operate strictly on a cash basis: Income sums `PAID` `Bill`s, and Outflows sum only `PAID` `Expense`s, `PAID` `Purchase`s, non-cancelled `StockOrder`s with `paidAt`, and active `Peripheral`s with `paidAt`. See [expenses/purchases split and cash-basis accounting](../../adr/0005-expenses-purchases-split-and-cash-basis.md).
