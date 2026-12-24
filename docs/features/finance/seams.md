# Finance Seams

## Accounts

`packages/schemas/src/asset.schema.ts` defines the input shared by the webapp and `packages/domain/src/server/routes/assets/`. Money crosses this boundary as decimal strings. The DB stores two decimal places. Account identity is `Asset`, distinct from Better Auth's `account`.

Resolve the user and optional Staff from organization membership. Enforce organization and finance access on every operation. See [account attribution](../../adr/0002-clinic-account-attribution.md).

## Payment Methods

- `packages/schemas/src/payment-method.schema.ts` defines shared inputs and PHP Cash preset normalization between the webapp and `packages/domain/src/server/routes/payment-methods/`.
- `PaymentMethod` links optionally to `Asset` (`assetId`, many-to-one) and `Bill` references `PaymentMethod` via nullable `paymentMethodId` (`onDelete: Restrict`).
- Future third-party gateways (such as Xendit) plug into `PaymentGatewayAdapter` and `paymentGatewayRegistry` under `packages/domain/src/server/routes/payment-methods/providers/` using `kind = 'GATEWAY'`, `providerCode`, and `providerConfig` without altering Cash or Bank Account flows. See [payment methods and gateway seam](../../adr/0003-payment-methods-and-gateway-seam.md).

## Expenses & Purchases

- `packages/schemas/src/expense.schema.ts` defines shared inputs for operating `Expense` CRUD/settlement (`RENT`, `LAB_FEES`, `UTILITIES`, `MAINTENANCE`, `SOFTWARE`, `MARKETING`, `OTHER`) between the webapp and `packages/domain/src/server/routes/expenses/`.
- `packages/schemas/src/purchase.schema.ts` defines shared inputs for procurement `Purchase` CRUD/settlement (`SUPPLIES`, `OFFICE`), `StockOrder` settlement, `Peripheral` equipment settlement, and `Vendor` CRUD between the webapp and `packages/domain/src/server/routes/purchases/`.
- `Expense`, `Purchase`, `StockOrder`, and `Peripheral` all reference `Asset` via nullable `assetId` (`onDelete: SetNull`) for Clinic Account settlement and attribute disbursements to the signed-in user and optional `Staff` via `getAccess`.
- `packages/domain/src/server/routes/assets/handlers/db-operations/queries/get-asset.query.ts` unions paid `Expense`, paid `Purchase`, paid `StockOrder`, and paid `Peripheral` rows into the Clinic Account activity stream alongside transfers and paid bills. See [expenses/purchases split and cash-basis accounting](../../adr/0005-expenses-purchases-split-and-cash-basis.md).

## Sales

- Bill and receipt PDF downloads use `@repo/domain/billing` (`createBillPdf`), sharing the lazy-loaded `pdfmake` client in `packages/domain/src/pdf/` with `@repo/domain/stock-order`. Print flows still render `<BillDocument>` via `renderDocument`.
