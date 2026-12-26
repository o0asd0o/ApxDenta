# Reservations Context

## Scope

Clinic reservation calendar UI, reservation route entrypoint, reservation visual semantics, and matching domain route behavior.

## Current Baseline

- Prior OMX work captured a visual alignment rule for reservation cards: workflow status and visual/payment state are separate layers.
- Workflow status controls the right-side status pill label and dot.
- Visual/payment state controls the event card background and top-left icon.
- For `DONE` visits the pill stays Finished. Both calendars derive color and icon from issued bills for viewers with billing access. Doctors see the clinical completion state only. No bills means not billed (gray), unpaid only means unpaid (pink), mixed paid and unpaid means partially paid (amber), and paid only means fully paid (green).
- Finish leaves billing manual. The appointment panel shares Sales issuance and payment drawers with the visit locked. Billing permission governs issuing and settling Bills. Issuing and settling bills refresh both calendar and visit detail queries.
- `apps/webapp/src/features/reservations/**`
- `apps/webapp/src/routes/_protected/(clinic)/reservations.tsx`
- `packages/domain/src/server/routes/reservations/**`
- The calendar add flow is slot-driven in the webapp: Day view exposes only valid
  one-hour hover ghost tiles; Week view opens the same waitlist sheet from empty
  doctor-day cells and lets the user choose the exact time in the sheet.
- Day view reservation cards can be dragged to a different valid 30-minute
  slot; the actual time/doctor mutation happens only after the reschedule
  confirmation dialog is accepted.
- The waitlist create flow is API-backed. The webapp lists reservations from
  `trpc.reservations.getAllReservations`, creates `PENDING` waitlist
  reservations through `trpc.reservations.createReservation`, and persists
  reschedules through `trpc.reservations.rescheduleReservation`.
- Waitlist reservation creation requires selecting an existing patient. The
  reservation form may collect typed patient details for UI continuity, but it
  must not silently create incomplete `Patient` records.
- When an existing patient is selected in the waitlist form, the patient's
  saved oral-hygiene habits should prefill the oral-hygiene step and advance
  the user to that final submit step.

## Load When

Load this context for reservation calendar UI, day/week views, reservation cards, visual state, reservation route, or reservation domain changes.

## Update Triggers

Update this file when reservation workflow states, visual/payment semantics, calendar data shape, route ownership, or reservation domain contracts change.
