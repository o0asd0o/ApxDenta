# Role permissions and in-app Reservation notifications

Resolve Organization membership and linked Staff on the server before protected operations. Owners and admins manage the clinic. Doctors can chart and make referrals without access to financial figures or inventory. General Staff can handle billing and inventory without treasury or clinical write access. Separate billing from finance so issuing a Bill never requires reading Clinic Account balances.

Use a recipient-specific inbox for Reservation changes. Notify managers of Doctor activity and linked Doctors of scheduling changes by others, including both Doctors on reassignment. Exclude the actor. Storing read state per recipient allows independent acknowledgement and avoids sending patient details by email.

**Affects**: `packages/domain/src/auth/**`, `packages/domain/src/server/**`, `packages/domain/src/db/prisma/schema.prisma`, `apps/webapp/src/components/header/**`, `apps/webapp/src/components/side-bar/**`, `apps/webapp/src/routes/_protected/**`, `apps/webapp/src/features/**`
