# Stocks Pages Implementation

## Goal
Implement 4 stock pages matching the provided design images 1:1:
1. **Stock List** — inventory list with search, filters, summary metrics, and table ✅
2. **New Stock Order** — create a stock order with line items, vendor selection, quantity steppers ✅
3. **Review Stock Order** — view/review a stock order with receipt-style layout, status actions ✅
4. **Create Stock** — form to create a new stock item with all fields ✅

## Oracle Review Decisions (resolved)

### DRAFT/REVIEWED Flow → Option A
- Orders created as REVIEWED (not DRAFT). "Review order" is a view page, not a DRAFT→REVIEWED transition.
- Available actions: Send (REVIEWED→SENT) and Cancel (→CANCELLED).

### Route Structure
- `stocks.tsx` → layout with `<Outlet />`
- `stocks/index.tsx` → Stock List
- `stocks/new.tsx` → Create Stock
- `stocks/orders/new.tsx` → New Stock Order
- `stocks/orders/$orderId.tsx` → Review Stock Order

### Skip updateStock and deleteStock — YAGNI

### Only Missing Backend Procedure: `getStockOrders` ✅ Added

## Implementation Status

### Phase 1: Backend — getStockOrders ✅
- `packages/schemas/src/stock.schema.ts` — Added `stockOrderListFiltersSchema` and `StockOrderListFilters` type
- `packages/domain/src/server/routes/stocks/handlers/get-stock-orders.ts` — New handler
- `packages/domain/src/server/routes/stocks/handlers/db-operations/queries/get-stock-orders.query.ts` — New query
- `packages/domain/src/server/routes/stocks/index.ts` — Registered `getStockOrders` procedure

### Phase 2: Frontend — Route Structure & Stock List ✅
- `stocks.tsx` — Changed from UnderDevelopment to Outlet layout
- `stocks/index.tsx` — Stock List route
- `stocks/new.tsx` — Create Stock route
- `stocks/orders/new.tsx` — New Stock Order route
- `stocks/orders/$orderId.tsx` — Review Stock Order route
- `features/stocks/list/StockList.tsx` — Stock list with search, filters, metrics, table
- `features/stocks/list/FilterStocksDialog.tsx` — Filter dialog
- `features/stocks/list/StockListLoaderItem.tsx` — Loading skeleton

### Phase 3: Frontend — Create Stock ✅
- `features/stocks/add/CreateStock.tsx` — Create stock form with all fields

### Phase 4: Frontend — New Stock Order ✅
- `features/stocks/orders/add/CreateStockOrder.tsx` — Create stock order form with vendor selection, line items

### Phase 5: Frontend — Review Stock Order ✅
- `features/stocks/orders/view/ReviewStockOrder.tsx` — Review page with receipt layout, status actions

### Phase 6: Integration & Validation ✅
- All routes wired together
- All feature components created
- Oracle review completed

## Oracle Review Fixes Applied
- **P0**: Fixed `excludeTotalCount` not being forwarded in `get-stock-orders.query.ts`
- **P1**: Fixed `useParams({ strict: false })` → `useParams({ from: '/_protected/(physical-asset)/stocks/orders/$orderId' })` in ReviewStockOrder

## Remaining Items (P2/P3 — nice to have)
- P2: Add `getStockOrders` test coverage
- P2: Deduplicate query invalidation (use `__common/queries.ts` helpers)
- P3: Fix debounce cleanup in StockList
- P3: Extract `formatDate` helper to `__helpers.ts`
- P3: Extract `OrderStatusBadge` to `components/StockOrderStatusBadge.tsx`
- Nice: Add "New Order" button to Stock List page