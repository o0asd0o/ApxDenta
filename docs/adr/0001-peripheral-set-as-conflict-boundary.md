# PeripheralSet is the reservation conflict boundary

Reservations are scheduled against a `PeripheralSet` (a configured facility like a chair + equipment), not against a doctor, so multiple doctors can use different chairs in the same time window. The backend's overlap check is keyed on `peripheralSetId`; the webapp's reservation add flow exposes the peripheral set inside the Treatment & Dentist step.

## Considered Options

- Keep the doctor-level check and raise a cap on concurrent doctors per window.
- Allow unlimited overlap and rely on UI warnings.
- Make `PeripheralSet` a sub-resource of `Treatment` (1:N owned by Treatment).
- Derive the saved reservation duration from the form's `endTime` field instead of from the treatment record.

## Consequences

- `Reservation.peripheralSetId` is nullable for backward compat; historic rows keep `NULL` and are excluded from the overlap check until backfilled.
- `PeripheralUnit` (the per-asset inventory instance) and `PeripheralSet` (the bookable facility) are linked via a nullable `PeripheralUnit.peripheralSetId` FK (`onDelete: SetNull`). A unit may belong to zero or one set; a set bundles one or more units. A unit without a set is allowed and stays visible in inventory; a set with zero units is allowed (sets are the booking unit, units are an inventory detail). The product-level `Peripheral` row is not the assignment target — only the individual `PeripheralUnit` rows are. See `docs/features/physical-assets/seams.md` for the updated invariant.
- Saved reservation duration is always derived from `treatment.duration` at submit time; the form's `endTime` is UX-only.
- The webapp's `getReservationConflict` and backend's `hasReservationOverlap` both use the half-open range `[startTime, endTime)`, so back-to-back reservations on the same peripheral set are allowed.
- The inventory create/update paths validate that a unit's `peripheralSetId` references an active set in the same organization before persisting the assignment, mirroring the unit-level assign mutation. Inactive or out-of-org assignments fail with the typed `PERIPHERAL_SET_INACTIVE` / `PERIPHERAL_SET_NOT_FOUND` errors.

**Affects**: `packages/domain/src/db/prisma/schema.prisma`, `packages/domain/src/server/routes/reservations/**`, `packages/domain/src/server/routes/peripherals/**`, `packages/schemas/src/reservation.schema.ts`, `packages/schemas/src/peripheral.schema.ts`, `apps/webapp/src/features/reservations/**`, `apps/webapp/src/features/peripherals/**`
