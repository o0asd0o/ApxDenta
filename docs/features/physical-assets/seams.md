# Physical Assets Seams

## Known Seams

### PeripheralSet as Reservation Conflict Boundary

`PeripheralSet` is the conflict boundary for reservations, not
`Peripheral` (the per-asset inventory row) and not `Staff` (the doctor).
A peripheral set can be the target of at most one non-archived
reservation at a time. Two reservations on different peripheral sets in
the same window are allowed even if they share a doctor; two
reservations on the same peripheral set in the same window are rejected
by the backend.

The overlap check uses the half-open range `[startTime, endTime)`, so
back-to-back reservations on the same peripheral set are allowed. The
check is centralized in
`packages/domain/src/server/routes/reservations/handlers/db-operations/queries/validate-reservation-resources.query.ts`
(`hasReservationOverlap`); the matching webapp helper
(`getReservationConflict` in
`apps/webapp/src/features/reservations/components/__helpers.ts`) uses
the same semantics.

### PeripheralSet ↔ Treatment Compatibility

`PeripheralSet` is compatible with zero or more `Treatment` rows through
the implicit `_TreatmentPeripheralSets` join table. The reservation
backend revalidates that the chosen peripheral set is compatible with
the chosen treatment on both create and reschedule, so a treatment that
requires a "Surgical Suite" cannot be booked onto a "Chair 1" set even
if the client sends the wrong id.

### PeripheralSet vs Peripheral (Inventory)

`Peripheral` is per-asset inventory with SKU, vendor, and purchase
metadata. `PeripheralUnit` is the individually identifiable physical
instance with a per-product unique identifier. `PeripheralSet` is a
configured facility that reservations book against. The three are
separate: inventory tracks what the clinic owns, units model assignable
instances, and peripheral sets track what the clinic can schedule.

Assignment is owned by `PeripheralUnit.peripheralSetId` (nullable, FK on
the unit). A unit belongs to zero or one active set; the product itself
is never the assignment target. This means the reservation conflict
boundary (`PeripheralSet`) and the inventory tracking surface
(`Peripheral` / `PeripheralUnit`) stay decoupled: a reservation can only
conflict with another reservation on the same set, not with a product
or a unit directly.

### PeripheralSet Domain Surface

The `peripherals` tRPC router (`packages/domain/src/server/routes/peripherals/`)
now exposes two API surfaces with different visibility rules:

- Reservation selectors: `getPeripheralSets({ treatmentId? })` and
  `getAvailablePeripheralSets({ treatmentId, startTime, endTime,
  excludeReservationId? })` return only active sets in the current
  organization. Use these for new reservation flows and any active-only
  selectors.
- Admin management: `getManagedPeripheralSets`, `getManagedPeripheralSet`,
  `createPeripheralSet`, `updatePeripheralSet`, `archivePeripheralSet`,
  and `archivePeripheralSets` manage organization-scoped sets without
  changing reservation rows.

The invariant is split deliberately:

- Active-only selector/list queries must hide `isActive=false` sets.
- Detail reads for an existing reservation or admin view may still load an
  inactive set so historical reservations remain readable.
- Archive is soft deactivate (`isActive=false`), not hard delete. For
  products, units, and sets, bulk archive removes rows from active
  selectors without rewriting reservation links or assignment foreign
  keys. This is the replacement for hard delete in all UI bulk-action
  flows.

## Initial candidates to validate before documenting deeply

- Webapp stock and peripheral management views.
- Domain routes for stocks and peripherals.
- Inventory-facing data table and filtering patterns.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
