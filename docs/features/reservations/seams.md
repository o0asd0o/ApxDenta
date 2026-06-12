# Reservations Seams

## Known Seams

### Calendar Visual Contract

Reservation cards currently use a two-layer visual model:

- workflow status: label/dot semantics such as finished, doing treatment, registered, cancelled, or no-show,
- visual/payment state: background color and top-left icon.

Do not collapse these into one status without checking product intent. A finished workflow can still need an unpaid visual treatment.

### Scope Boundary

Frontend-only visual state may be acceptable for mock or presentation alignment work. Backend/domain schema changes require explicit product need and matching updates to domain routes, schemas, and persistence.

### Slot Add Boundary

The webapp waitlist add flow performs client-side slot validation before
calling the backend. It must reject unavailable doctors, break time, invalid
ranges, and visible overlaps before submitting a pending reservation.

Drag-to-reschedule uses the same validation boundary. A dragged reservation may
ignore its own current range during collision checks, but it must still reject
unavailable doctors, break time, invalid ranges, and other reservations. The
calendar must request confirmation before calling
`trpc.reservations.rescheduleReservation`.

### Reservation Persistence Contract

The reservation domain router is mounted as `reservations` and exposes protected
procedures for `getAllReservations`, `getReservation`, `createReservation`, and
`rescheduleReservation`.

- List responses return calendar-ready nested `doctor`, `patient`, and
  `treatment` objects and are scoped by `organizationId` plus
  `isArchived = false`.
- Create derives `organizationId` from auth context and forces workflow
  `status: PENDING`; the client must send existing `staffId`, `patientId`, and
  `initialTreatmentId`.
- Reschedule updates only `staffId`, `startTime`, `endTime`, and `duration` for
  an existing organization-scoped reservation.
- The backend re-checks same-staff time overlaps for create and reschedule;
  frontend validation is UX only, not the authority.

### Add Form Schema Boundary

Reservation add-flow Zod schemas and inferred form-value types live in
`packages/schemas/src/reservation.schema.ts` and are exported through
`@repo/schemas`. Keep `apps/webapp/src/features/reservations/add/context` focused
on stepper wiring and UI state; do not define durable reservation form schemas
there. UI-only reservation composition types can remain feature-local.

Initial candidates to validate before documenting deeply:

- Day and week calendar views in the webapp reservation feature.
- Domain reservation routes and reservation data shape.
- Calendar visual mapping helpers shared by reservation cards.

### Treatment Option Boundary

Reservation treatment suggestions are doctor-scoped. The reservation add drawer
loads `trpc.treatments.getReservationTreatmentOptions` only after a slot doctor
is selected, and that endpoint filters through `_StaffAssignedTreatment`.

Treatment records store duration in hours, but reservation scheduling and tile
validation use minutes. Keep the conversion at the reservation option mapping
boundary so `0.5` treatment hours becomes a 30-minute reservation duration and
display text becomes `30m` instead of `0.5hr`.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
