# Reservations Seams

## Known Seams

### Calendar Visual Contract

Reservation cards currently use a two-layer visual model:

- workflow status: label/dot semantics such as finished, doing treatment, registered, cancelled, or no-show,
- visual/payment state: background color and top-left icon.

Do not collapse these into one status without checking product intent. A finished workflow can still need an unpaid visual treatment.

### Dentist Filter

Calendar queries `staffs.getAllStaffs` with `statusIn: ['ACTIVE']` so only
active doctors appear in the booking calendar and its dentist filter. Log
History queries all non-archived doctors so historical visits remain filterable.
Use `specialistRecord.title` for the specialty. Older records may have only a
position, and newly created staff can have the placeholder position `N/A`.
Keep the doctor ID as the selection value even when names match.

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

- List responses return calendar-ready nested `doctor`, `patient`,
  `treatment`, and `peripheralSet` objects and are scoped by `organizationId`
  plus `isArchived = false`.
- Create derives `organizationId` from auth context and forces workflow
  `status: PENDING`; the client must send existing `staffId`, `patientId`,
  `initialTreatmentId`, and `peripheralSetId`.
- Reschedule updates `staffId`, `startTime`, `endTime`, `duration`,
  `peripheralSetId`, and `initialTreatmentId` for an existing
  organization-scoped reservation.
- The backend re-checks time overlap on the **peripheral set** for create and
  reschedule; frontend validation is UX only, not the authority. Two
  reservations may share the same staff (or use different staff) as long as
  they target different peripheral sets.

### Log History

Log History shows one current row per non-archived Reservation through today.
It does not store prior edits. `getReservationHistory` filters scheduled
starts from local midnight through the selected end date (exclusive next
midnight). Preset weeks start Monday like the calendar. Rolling ranges
include today, and previous weeks and months cover the full calendar period.
Calendar overlap rules stay separate. Status totals cover all
filtered pages. Treatment choices include historical Treatments outside
the current page. Invalidate both lists when a Reservation changes.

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

When the user picks a treatment, the form must recompute `endTime` from
`startTime + treatment.duration` (in minutes) as the source of truth for the
saved reservation. Do not read the duration back from the form's `endTime`
field at submit time, because the form's `endTime` can drift from the
treatment's duration when the user adjusts the start or end time selector.

### Peripheral Set Boundary

Reservations are scheduled against a `peripheralSet` (a configured facility
such as a chair + equipment), not against a doctor. The peripheral set
determines whether a time slot is bookable; the doctor is a separate axis.

- `PeripheralSet` is an organization-scoped, activatable entity. Each set is
  compatible with zero or more `Treatment` rows through the implicit
  `_TreatmentPeripheralSets` join table.
- The `Reservation` row stores `peripheralSetId` and uses it as the conflict
  boundary. Two reservations on different peripheral sets in the same window
  are allowed, even if they share a doctor. Two reservations on the same
  peripheral set in the same window are rejected.
- The reservation add flow exposes the peripheral-set selector inside the
  Treatment & Dentist step, after the treatment is selected. Only sets that are
  active, compatible with the chosen treatment, and free in the requested
  window are listed as available; occupied sets remain visible with an
  "Occupied" tag for context.
- The backend revalidates that the chosen peripheral set belongs to the
  organization, is active, and is compatible with the chosen treatment. The
  overlap check uses the half-open range `[startTime, endTime)` so back-to-back
  reservations are allowed.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:

## Booking from patient details

`/reservations?patientId=…` loads the selected Patient independently of list pagination. Choosing a calendar slot prefills the waitlist form. Cancel on the calendar or successful creation clears the patient selection. Creation and rescheduling invalidate the patient record query.

## Booking from staff details

`/reservations?doctorId=…` initializes the calendar dentist filter to that Doctor (falling back to all active doctors if the ID is not an active Doctor in the list). Staff Details keeps "Create appointment" visible for all staff: active `DOCTOR` staff pre-filter `?doctorId=…`, non-active `DOCTOR` staff show the action disabled with their status label, and `STAFF` open `/reservations` unfiltered. Reservation creation/rescheduling invalidates staff appointments, overview, and patients queries.

## Medical Checkup

Day and Week cards open the same drawer stack as Treatments. The reservation
stays mounted behind the checkup. Cancel or closing the checkup returns to
the reservation. Oral hygiene is a read-only dialog over the current draft.
The detail query loads patient information, bills and medical data. Payment
labels come from Bill rows, independent of the calendar card's color.
`reservations.updateReservationDetails` can edit the note, switch between Registered (PENDING) and Doing Treatment (ENCOUNTER), or cancel an active Reservation. It checks
the previous note and status to avoid overwriting another staff member's edit.

A new checkup carries forward the Patient's latest
illnesses, allergies and oral findings for review. Eligible pending tooth
treatments from that checkup enter the new draft as recommendations. Each
needs a fresh decision. On reopen, an unchanged tooth, condition, Treatment
and note match the prior recommendation. Completed treatments stay in tooth
history. Enter fresh blood pressure readings for each visit.

Treatment Plan advances from Medical to Cosmetic. Plan Agreement advances
from decisions to printable documents. Every service requires Approve or
Not now. Reasons are optional. Print reads the draft. Only Done
writes the checkup. No signature or completed treatment is inferred.

The Medical Checkup Draft belongs to one user and Reservation. Text edits
save on blur, choices and page changes save immediately, and closing keeps
progress. Reopening resumes the draft, including unfinished tooth edits.
The overview and patient history only use submitted data. Done invalidates
all drafts based on the previous version for that Reservation.

`reservations.saveMedicalCheckup` locks the Reservation and Patient, validates
doctor-assigned Treatments by category, and saves both service types together.
A new Reservation's checkup archives the Patient's prior latest checkup.
Editing replaces pending services on the current checkup. Archived checkups,
completed services and closed Reservations are read-only. Saving a plan
does not complete treatment or change billing or Reservation status.

## Medical Record and Finish

A submitted Medical Checkup supplies the approved services for a Medical Record.
Registered and Doing Treatment visits can record outcomes from the scheduled
start onward, including after the end time.
Each approved tooth and arch needs a separate Done or Not Done decision.
The Medical Record drawer moves from outcomes to Treatment Summary with Next.
Both steps share a private Medical Record Draft. Text saves on blur or close.
Choices, quantities and step changes save immediately. Reopening resumes
the last step. A draft cannot complete work or unlock Finish.
The Treatment Summary covers completed work only. Saving it locks the plan,
clears drafts based on that plan, and prevents rescheduling.
Clinical editors can correct the record until Finish closes the Reservation. Follow-up
advice is recorded without scheduling another visit. Finish requires a saved
record and leaves payments and stock quantities unchanged.

## Doctor schedule and Reservation notifications

Calendar and Log History share the dentist filter. An absent doctorId selects the linked Doctor's schedule. Persist doctorId=all for an explicit clinic-wide view across tabs and reloads. A local date and reservationId open a visit independently of the filtered calendar. Dashboard draft links may add resume=checkup or resume=record.

Create, reschedule and cancellation write notifications in the same transaction as the Reservation. Lock the previous schedule before comparing times and Doctor. Reassignment includes both linked Doctors. Doctor actions also reach active owners and admins. Exclude the actor, inactive Staff and other Organizations. Finish and note-only edits stay silent. Each recipient has independent read state. The inbox filters by both membership Organization and user. Store the clinic date in Asia/Manila for deep links.

General Staff can check in Patients and review clinical information. Only owners, admins and Doctors can submit checkups, save drafts and records or Finish. Doctor responses omit financial figures.

Doctor calendars and history show Finished for closed visits without querying Bill flags. The Doctor dashboard limits the queue, snapshot and schedule alerts to linked Staff. Pending Documentation includes private drafts and incomplete records. Dashboard date range changes affect the snapshot independently of today's queue.

## Portal requests

The [Patient Portal](../portal/seams.md) records Patient confirmation separately from Reservation status. Staff-created bookings, moves and portal approvals lock the PeripheralSet before the final overlap check. Preserve this ordering for new booking paths.
