# Patient Portal

## Run the two apps

Run `bun run dev` from the workspace root or `bun run dev:patient-portal` to start only the patient frontend. The clinic runs on port 8085 and the portal on 8086. Both use the API on 3035. Build the portal with `bun run build:patient-portal` and serve `apps/patient-portal/dist` with SPA fallback for direct links.

Set the clinic build's `VITE_PUBLIC_PATIENT_PORTAL_URL` and the API's `PUBLIC_PATIENT_PORTAL_URL` to the patient origin. Set the API's `PUBLIC_WEB_URL` to the clinic origin. Both builds use `VITE_PUBLIC_SERVER_URL`. The patient sign-in page has no staff login link, so the portal build only needs the API URL. Deploy all three on the same site for cookie delivery. Use distinct origins for the two frontends.

The portal owns `/portal` and its subpages. Clinic bookmarks redirect to the same path on the portal origin, preserving visit links. Clinic invitations, the request queue and intake review stay in the clinic app.

## Patient access

The clinic invites an existing Patient from their profile. The Patient opens `/portal` and verifies an email code. Invitation and booking decisions are available to owners, admins and general staff. They can revoke access from the same profile.

- Home highlights the next visit, outstanding balance and recent care.
- Visits supports confirmation, new bookings, changes, cancellations and pre-visit forms. Requests are reviewed under Reservations → Patient requests. The calendar shows a checkmark for Patient confirmation.
- Dental shows completed visits, tooth and arch outcomes, and recorded follow-up advice.
- Bills lists charges and provides paid PDF receipts. Collection remains with the clinic.
- Updates derives in-app notices from visits, decisions and bills. Profile edits contact information and controls the 24-hour in-app reminder.

The release covers one Patient per invited email. No household access, independent sign-up, online settlement or treatment-plan approval.
