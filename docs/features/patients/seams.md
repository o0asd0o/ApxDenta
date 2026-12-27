# Patients Seams

## Known Seams

Document stable patient extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Webapp patient list, create, update, and delete flows.
- Domain patient routes and patient validation schema.
- Patient status badges and shared patient display helpers.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:

### Patient details and editing

`/patients/$patientId` and the calendar handoff share the basic Patient query. Profile updates must match both the active Organization and the requested Patient. The separate record query restores nested timestamps as dates before transport so the detail tabs and calendar interpret times consistently.

## Role workspaces

Doctor lists default to My Patients. Keep scope=mine|all independent from tab=active|inactive. Only unarchived Reservations for the linked Doctor in the active Organization qualify for My Patients. Clinic-wide lookups remain available for intake. Safety alerts come from the latest Medical Checkup. Doctor record summaries omit prices.

## Portal access

Clinic invitations grant access to one existing Patient after email verification. Changing the email or deactivating the Patient revokes portal access. See [Patient Portal](../portal/seams.md).
