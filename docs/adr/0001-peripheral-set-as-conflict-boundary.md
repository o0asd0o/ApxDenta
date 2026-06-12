# PeripheralSet is the reservation conflict boundary

Reservations are scheduled against a `PeripheralSet` (a configured facility like a chair + equipment), not against a doctor, so multiple doctors can use different chairs in the same time window. The backend's overlap check is keyed on `peripheralSetId`; the webapp's reservation add flow exposes the peripheral set inside the Treatment & Dentist step.

## Considered Options

- Keep the doctor-level check and raise a cap on concurrent doctors per window.
- Allow unlimited overlap and rely on UI warnings.
- Make `PeripheralSet` a sub-resource of `Treatment` (1:N owned by Treatment).
- Derive the saved reservation duration from the form's `endTime` field instead of from the treatment record.

## Consequences

- `Reservation.peripheralSetId` is nullable for backward compat; historic rows keep `NULL` and are excluded from the overlap check until backfilled.
- `Peripheral` (per-asset inventory) and `PeripheralSet` (bookable facility) are linked via a nullable `Peripheral.peripheralSetId` FK (`onDelete: SetNull`). A peripheral may belong to zero or one set; a set bundles one or more peripherals. A peripheral without a set is allowed and stays visible in inventory; a set with zero peripherals is allowed (sets are the booking unit, peripherals are an inventory detail). See `docs/features/physical-assets/seams.md` for the updated invariant.
- Saved reservation duration is always derived from `treatment.duration` at submit time; the form's `endTime` is UX-only.
- The webapp's `getReservationConflict` and backend's `hasReservationOverlap` both use the half-open range `[startTime, endTime)`, so back-to-back reservations on the same peripheral set are allowed.

**Affects**: `packages/domain/src/db/prisma/schema.prisma`, `packages/domain/src/server/routes/reservations/**`, `packages/domain/src/server/routes/peripherals/**`, `packages/schemas/src/reservation.schema.ts`, `apps/webapp/src/features/reservations/**`, `apps/webapp/src/features/peripherals/**`
