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
metadata. `PeripheralSet` is a configured facility that one or more
reservations book against. They remain separate concerns and must not
be collapsed: inventory tracks what the clinic owns; peripheral sets
track what the clinic can schedule. The two are now linked via a
nullable `Peripheral.peripheralSetId` FK (`onDelete: SetNull`) — a
peripheral belongs to zero or one set, and a set bundles one or more
peripherals. An admin path for assigning/unassigning peripherals to
sets is intentionally out of scope for the reservation flow; the
seeder creates the link for dev environments.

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
- Archiving a set is a soft deactivate (`isActive=false`), not a delete,
  and it does not rewrite `Reservation.peripheralSetId`.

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
