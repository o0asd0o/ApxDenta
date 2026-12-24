# Physical Assets Context

## Scope

Stock and peripheral management UI plus matching domain routes. Also
covers the `PeripheralSet` model that aggregates chair + equipment into a
single bookable facility and is the conflict boundary for reservations.

## Current Baseline

- `apps/webapp/src/features/stocks/**`
- `apps/webapp/src/features/peripherals/**`
- `apps/webapp/src/routes/_protected/(physical-asset)/**`
- `packages/domain/src/server/routes/stocks/**`
- `packages/domain/src/server/routes/peripherals/**`
- `packages/domain/src/db/prisma/schema.prisma` — `PeripheralSet` model
  with `_TreatmentPeripheralSets` join table to `Treatment`; inventory
  assignment is owned by `PeripheralUnit.peripheralSetId`, not a
  product-level `Peripheral` foreign key
- `packages/domain/src/db/seeder-fixtures/peripheral-sets.ts` and `packages/domain/src/db/seeder-fixtures/stocks.ts` — backend seeder fixtures for `PeripheralSet` facilities, `Peripheral` products, `PeripheralUnit` instances (assigned, spare, and draft), `Stock` items, and `StockOrder` records seeded via `bun run db:seed`
- `apps/webapp/src/features/reservations/**` — peripheral set is selected
  inside the Treatment & Dentist step of the reservation add flow and is
  used as the conflict boundary there

## PeripheralSet vs Peripheral

`Peripheral` is the inventory product row with SKU, vendor, and purchase
metadata. `PeripheralUnit` is the identifiable physical unit that can be
assigned or unassigned. `PeripheralSet` is the configured facility that
reservations book against and remains the reservation conflict boundary.
The three are intentionally separate concerns: inventory tracks what the
clinic owns, units model assignable instances, and peripheral sets track
what the clinic can schedule. Assignment is owned by
`PeripheralUnit.peripheralSetId`, so a unit can belong to zero or one
set while the product itself stays non-bookable. See
`docs/features/physical-assets/seams.md` for the invariant and admin-path
scope.

## Domain Routes

`peripherals.getPeripheralSets({ treatmentId? })` lists active sets in the
organization, optionally filtered to sets compatible with a given
treatment. `peripherals.getAvailablePeripheralSets({ treatmentId,
startTime, endTime, excludeReservationId? })` adds the half-open range
overlap check and returns only sets that are free in the requested
window.

Admin management now lives in the same router:

- `getManagedPeripheralSets` and `getManagedPeripheralSet` for active-list
  and detail reads. The list returns filtered set and unit totals with
  the page. The details sheet shows assigned units and recent reservations.
- `getAssignablePeripheralUnits` for paginated search by product name, SKU
  or unit identifier in the set editor
- `getPeripheralProductSummary` for the inventory list summary band: an
  organization-scoped, active-product-only aggregate over the filtered
  inventory (`search`, `category`, `statusIn`) that returns product count,
  total asset value, and display-status buckets without paginating rows
- `getPeripheralProductView` for the Inventory View Sheet read model: one
  organization-scoped product with modeled references, unit assignment
  detail, aggregate counts/status/value, and a bounded reservation preview
  pulled through the product's assigned `PeripheralSet` ids (one unit may
  be assigned to zero or one set; multiple units of the same product can
  share a set, but the reservation view deduplicates by set so the same
  reservation does not appear twice)
- `createPeripheralSet` and `updatePeripheralSet` for metadata plus unit
  assignment synchronization
- `archivePeripheralSet` and `archivePeripheralSets` for soft deactivate

Selector queries stay active-only; detail reads can still load inactive
sets so reservation history remains readable.

## Web Route Surface

`/peripherals` keeps the active list mounted while the URL selects a
PeripheralSet create or edit sheet. The existing
`/peripherals/peripheral-sets/**` links open the sheet directly over the
sets tab. Assign units temporarily replaces the editor in the sheet.
Returning restores the unsaved draft. Inventory product create and edit
remain full pages under `/peripherals/inventory/**`.

The Stock Product create page, Peripheral inventory create and edit pages,
and New Stock Order share form actions. The inline actions sit below the
form on mobile and beside the title on desktop. They float at the matching
viewport edge when the inline actions leave view.

## Stock inventory and orders

The Stocks summary reads organization-wide counts and value from
`getStockMetrics`. Zero quantity is allowed for out-of-stock products.
The Order Stock tab lists previous orders. Review creates an order with
snapshotted line items. Review Order downloads a PDF from those items
and the displayed totals. Send Email uses the same PDF generator and the
organization's saved vendor email. Provider acceptance marks the order sent.
Mark as sent remains available for orders sent outside the app. Neither action
receives stock.

## Load When

Load this context for stock, peripheral, peripheral-set, physical-asset
route, inventory table, or physical-asset domain changes. Also load when
changing reservation conflict semantics, because the peripheral set is
the conflict boundary.

## Update Triggers

Update this file when stock/peripheral/peripheral-set lifecycle,
inventory rules, physical-asset ownership, or domain route contracts
change.
