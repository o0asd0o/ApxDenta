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
  with `_TreatmentPeripheralSets` join table to `Treatment` and a
  nullable `Peripheral.peripheralSetId` FK (`onDelete: SetNull`) that
  bundles peripherals into a set
- `packages/domain/src/db/seeder-fixtures/peripheral-sets.ts` — sample
  chair/suite records, each carrying a bundle of `Peripherals` to seed
- `apps/webapp/src/features/reservations/**` — peripheral set is selected
  inside the Treatment & Dentist step of the reservation add flow and is
  used as the conflict boundary there

## PeripheralSet vs Peripheral

`Peripheral` (existing) is a per-asset inventory row with SKU, vendor, and
purchase metadata. `PeripheralSet` (new) is a configured facility that
groups one or more peripherals and is what reservations book against.
The two are intentionally separate concerns: inventory tracks what the
clinic owns; peripheral sets track what the clinic can schedule. They
are now linked via a nullable `Peripheral.peripheralSetId` FK so a
peripheral can be assigned to (at most) one set. See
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
  and detail reads
- `getPeripheralProductView` for the Inventory View Sheet read model: one
  organization-scoped product with modeled references, unit assignment
  detail, aggregate counts/status/value, and a bounded reservation preview
  derived through distinct assigned `PeripheralSet` ids
- `createPeripheralSet` and `updatePeripheralSet` for metadata plus unit
  assignment synchronization
- `archivePeripheralSet` and `archivePeripheralSets` for soft deactivate

Selector queries stay active-only; detail reads can still load inactive
sets so reservation history remains readable.

## Load When

Load this context for stock, peripheral, peripheral-set, physical-asset
route, inventory table, or physical-asset domain changes. Also load when
changing reservation conflict semantics, because the peripheral set is
the conflict boundary.

## Update Triggers

Update this file when stock/peripheral/peripheral-set lifecycle,
inventory rules, physical-asset ownership, or domain route contracts
change.
