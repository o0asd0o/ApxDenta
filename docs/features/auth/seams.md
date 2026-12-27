# Auth Seams

## Known Seams

Document stable auth extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Webapp auth routes for login, registration, password reset, verification, and invitation flows.
- Domain auth services, permissions, and persistence helpers.
- User email templates for verification, password reset, and organization invitation workflows.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:

## Workspace access

Protected procedures resolve membership and linked Staff with getViewer. Use requirePermission for restricted routers and actions. The webapp reads staffs.getViewerContext for routing and visibility. Owners can operate without a Staff link.

Both email sign-in and new sessions reject archived or non-active linked Staff. The account link uses the local account primary key. Build clinic email links from PUBLIC_WEB_URL and Patient Portal invitations from PUBLIC_PATIENT_PORTAL_URL.

Email verification redirects to login only after success. Missing, invalid and expired links stay on an error page. Temporary verification failures let the user retry without requesting a new link.

The [Patient Portal](../portal/seams.md) verifies its own session and Patient link independently of the clinic session. Do not create clinic memberships for Patients. Keep internal notes, drafts and bill comments private. Resolve household email sharing before adding dependent accounts.
