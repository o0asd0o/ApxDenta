# Patients Context

## Scope

Patient management UI, clinic patient route entrypoint, domain patient routes, patient validation schema, and patient database model behavior.

## Current Baseline

- `apps/webapp/src/features/patients/**`
- `apps/webapp/src/routes/_protected/(clinic)/patients/**`
- `packages/domain/src/server/routes/patient/**`
- `packages/schemas/src/patient.schema.ts`
- `packages/domain/src/db/prisma/schema.prisma`

## Load When

Load this context for patient list, create, update, delete, status, validation, route, or patient persistence changes.

## Update Triggers

Update this file when patient business rules, lifecycle states, schema contracts, route ownership, or patient persistence invariants change.

## Patient details

- Both list layouts link to `/patients/$patientId`. Profile edits reuse `getPatient`. The separate `getPatientRecord` query returns the Organization-scoped history, checkups and Reservation attachments.
- A checkup can belong directly to the Patient or through a Reservation. When both references exist, they must agree. The latest checkup supplies current findings. Prior checkups remain part of the Odontogram timeline.
- The Odontogram displays permanent teeth using two-digit FDI numbers. Unassigned and other tooth numbers remain accessible under Other records. Cosmetic services use arch information and approval status.
- Next Treatment shows pending and in-progress Reservations until their end time, soonest first. Appointment History shows the remainder, newest first. Both omit archived Reservations.
- Medical Record shows outcomes per tooth and per arch, including reasons for unfinished work. Approval is separate from completion.
