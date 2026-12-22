ALTER TYPE "PaymentType" ADD VALUE 'CREDIT_CARD';
ALTER TABLE "BillHistory" ADD COLUMN "actorName" TEXT, ADD COLUMN "replyToId" TEXT;
ALTER TABLE "Bill" ADD COLUMN "paidAt" TIMESTAMP(3), ADD COLUMN "tendered" DECIMAL(15,2),
 ADD COLUMN "directCost" DECIMAL(15,2), ADD COLUMN "items" JSONB, ADD COLUMN "methodName" TEXT;

CREATE INDEX "BillHistory_billId_createdAt_idx" ON "BillHistory"("billId","createdAt");
CREATE INDEX "Bill_reservationId_idx" ON "Bill"("reservationId");
CREATE INDEX "Bill_paidAt_idx" ON "Bill"("paidAt");

UPDATE "Bill" b SET "paidAt" = COALESCE((
 SELECT MAX(h."createdAt") FROM "BillHistory" h JOIN "Reservation" r ON r.id=b."reservationId"
 WHERE h."billId"=b.id AND h.type='PAYMENT' AND h."organizationId"=r."organizationId"
), b."createdAt") WHERE b.status='PAID';
