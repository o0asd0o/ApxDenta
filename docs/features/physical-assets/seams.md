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
exposes two procedures:

- `getPeripheralSets({ treatmentId? })` — list active sets in the
  organization, optionally filtered by treatment compatibility. Use this
  for the reservation add flow's peripheral-set selector.
- `getAvailablePeripheralSets({ treatmentId, startTime, endTime,
  excludeReservationId? })` — same as above, but additionally filters
  out sets that are occupied in the requested window. Use this when the
  slot is known and the UI needs to show only bookable sets.

Both procedures are organization-scoped through `ctx.organizationId`.
No peripheral-set management (create/archive/rename) endpoints exist
yet; sets are expected to be seeded or created by an admin path that
is out of scope for the reservation flow.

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
