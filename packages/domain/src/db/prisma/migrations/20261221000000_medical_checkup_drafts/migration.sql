CREATE TABLE "MedicalCheckupDraft" (
    "reservationId" TEXT NOT NULL REFERENCES "Reservation"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "organizationId" TEXT NOT NULL,
    "progress" JSONB NOT NULL,
    PRIMARY KEY ("reservationId", "userId")
);
