# ApxDenta

Dental clinic management platform. Tracks patients, staff, treatments, and reservations across one or more chairs/rooms in a single clinic organization.

## Language

**PeripheralSet**:
A configured facility (chair + equipment) that reservations book against. Two reservations on the same set in the same window conflict; two on different sets do not.
_Avoid_: Chair, room, station, suite

**PeripheralUnit**:
An individually identifiable physical instance of a `Peripheral` product (e.g. "Scaler SN-4042"), tracked via a per-product unique identifier. A unit may be assigned to zero or one `PeripheralSet` at a time, or to no set. Archive sets `isActive=false`; it does not break existing reservations.
_Avoid_: Unit, item, instance

**Peripheral**:
A single physical asset tracked in clinic inventory (drill, scaler, X-ray unit), with SKU, vendor, and purchase metadata. Not directly bookable. The product record; individual physical instances are `PeripheralUnit` rows.
_Avoid_: Equipment, device, asset, instrument

**Treatment**:
A dental service a patient can be booked for (cleaning, filling, extraction), with a duration stored in hours and a price per unit.
_Avoid_: Procedure, service, operation

**Reservation**:
A scheduled appointment tying a patient, a doctor (`Staff` of type `DOCTOR`), a treatment, and a peripheral set to a specific time window.
_Avoid_: Appointment, booking, slot

**Reservation notification**:
A private clinic notice of a new, rescheduled, reassigned or cancelled Reservation for the affected Doctor or clinic managers.
_Avoid_: Patient reminder, booking email

**Staff**:
A clinic employee. May be a `DOCTOR` (can perform treatments and owns reservations) or `STAFF` (front desk, hygienist, etc., cannot own reservations).
_Avoid_: Employee, worker, practitioner

**Patient**:
A person receiving dental care at the clinic, with oral-hygiene habits and medical history attached.
_Avoid_: Client, customer, member

**Patient Portal**:
A Patient’s private view of their visits, dental care, contact details and Bills.
_Avoid_: Patient workspace, clinic dashboard

**Appointment request**:
A Patient’s proposal to book, move or cancel a Reservation, pending a clinic decision.
_Avoid_: Reservation, confirmed booking

**Pre-visit intake**:
A Patient’s own answers about their health and oral hygiene for an upcoming Reservation, separate from the clinician’s findings.
_Avoid_: Medical Checkup, clinical record

**Organization**:
The clinic itself. All other entities are scoped to a single organization; cross-organization access is not supported.
_Avoid_: Clinic, tenant, account, workspace

**Reservation status**:
Workflow label on a `Reservation`: `PENDING` (waitlist), `ENCOUNTER` (in chair), `DONE`, `CANCELLED`, `NO_SHOW`. Independent of the visual/payment state shown on the calendar card.
_Avoid_: State, stage, phase

**Clinic Account**:
A named balance held by one Organization for a particular purpose, such as free cash or treatment funds.
_Avoid_: Login account, bank account

**Account Transfer**:
A movement of money between two active Clinic Accounts in the same Organization that preserves their combined balance.
_Avoid_: Payment, sale

**Payment Method**:
A configured way an Organization accepts patient payments at billing (built-in `Cash`, clinic receiving `Bank Account`, or a future third-party gateway). Distinct from a `Clinic Account`: a Payment Method describes _how_ a patient pays and may optionally link to a `Clinic Account` where collected funds settle.
_Avoid_: Clinic account, payment channel, payout account

**Odontogram**:
A Patient’s dental chart showing individual teeth and their recorded conditions and Treatments.
_Avoid_: Tooth map, dental diagram

**Medical Checkup**:
A Patient's medical history, oral findings and proposed Treatments with the Patient's decisions for one Reservation.
_Avoid_: Medical record, completed treatment

**Medical Checkup Draft**:
One user's unfinished Medical Checkup for a Reservation. It stays private to the author until they submit the checkup.
_Avoid_: Medical history, completed checkup

**Medical Service**:
A proposed Treatment for a specific tooth and its condition.
_Avoid_: Cosmetic Service, performed treatment

**Cosmetic Service**:
A proposed Treatment for the upper arch, lower arch or both.
_Avoid_: Medical Service, tooth finding

**Medical Record**:
The outcome of one Reservation, including each tooth or arch outcome, components and medicines used, and follow-up advice.
_Avoid_: Medical Checkup, treatment plan, appointment note

**Medical Record Draft**:
One user's unfinished outcomes and Treatment Summary for a submitted Medical Checkup. Only the author can resume it.
_Avoid_: Medical Checkup Draft, completed Medical Record

**Treatment Summary**:
The completed Treatments for one Reservation and the components and medicines used for each.
_Avoid_: Treatment plan, bill

**Bill**:
A charge issued for a Reservation’s booking fee or itemized Treatment, payable in full to a Clinic Account.
_Avoid_: Receipt, Treatment Summary

**Balance due**:
The sum of unpaid Bills issued for a Reservation. A paid booking fee does not imply that the Treatment has been billed.
_Avoid_: Treatment estimate, total billed

**Expense**:
A recorded clinic operating cost (rent, lab fees, utilities, maintenance, software, marketing, or custom clinic categories), payable from an active Clinic Account and optionally linked to a Vendor.
_Avoid_: Purchase, bill, stock order

**Expense Category**:
An organization-scoped classification label (seeded with standard clinic overhead categories and extensible inline) attached to Expenses and Recurring Expenses.
_Avoid_: Tag, GL code, cost center

**Recurring Expense**:
A scheduled clinic operating expense template (fixed or variable with optional estimate and early-generation lead time) that automatically generates unpaid Expense records without auto-debiting a Clinic Account.
_Avoid_: Auto-pay, subscription debit, standing order

**Purchase**:
A recorded clinic acquisition of supplies, office goods, stock orders, or Peripherals, payable from an active Clinic Account and optionally linked to a Vendor.
_Avoid_: Bill, operating expense, rent

**Vendor**:
An external supplier that provides supplies, stock orders, or Peripherals to the Organization.
_Avoid_: Supplier, merchant, partner
