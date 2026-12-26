# Staff Seams

## Known Seams

Document stable staff extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Webapp staff list, detail, create, update, and archive flows.
- Domain staff routes and staff validation schema.
- Staff account confirmation email template and auth/permission interactions.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:

## Workspace access

Staff directory queries require staff management access. Reservation pickers use reservations.getBookingDoctors for names, avatars, specialty and assigned Treatments. Do not request directory records to populate a calendar.

Use the staff management actions to resend or copy an invitation. Public registration requires both the Staff and invitation identifiers to load the name, email and inviting Organization.

The Account menu opens /my-profile for linked Staff. staffs.getMyProfile resolves the viewer in the active Organization, takes no Staff ID and reuses the read-only Staff detail cards. Directory access stays manager-only.
