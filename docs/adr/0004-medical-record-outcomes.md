# Record outcomes per tooth and arch

One Cosmetic Service can cover both arches, and a patient may complete only one. A single completion flag on that service would lose the distinction. Store a validated Medical Record snapshot on the submitted Medical Checkup, keyed by service and area, with the Treatment Summary and follow-up advice. Keep the existing Medical Service status synchronized in the same transaction for tooth history and recommendations.

Saving a record locks the plan because replacing services would invalidate the recorded references. The record can be corrected until Finish closes the Reservation. A record documents usage independently of billing and inventory movements.

**Affects**: `packages/domain/src/db/prisma/schema.prisma`, `packages/domain/src/server/routes/reservations/**`, `packages/schemas/src/medical-record.schema.ts`, `apps/webapp/src/features/reservations/checkup/**`
