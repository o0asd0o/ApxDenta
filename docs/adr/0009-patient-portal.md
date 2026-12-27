# Separate Patient access and clinic approval

Using another Organization role would make staff procedures and clinic navigation the default boundary for a Patient. Instead, an explicit invitation and email code bind an independent portal session to a Patient and their account. We accept one current session and one Patient per email until guardian access has its own authorization model.

Appointment requests persist separately from Reservations. This avoids blocking equipment on an unapproved request and preserves the original visit through review. The trade-off is that displayed availability can change before approval. Pre-visit intake also remains separate so a Patient cannot overwrite a clinician’s findings.

**Affects**: `apps/patient-portal/**`, `packages/domain/src/db/prisma/schema.prisma`, `packages/domain/src/server/routes/portal/**`, `packages/domain/src/server/routes/reservations/**`, `apps/webapp/src/features/portal/**`, `apps/webapp/src/routes/portal/**`
