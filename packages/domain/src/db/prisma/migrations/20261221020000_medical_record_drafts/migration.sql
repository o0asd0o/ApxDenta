CREATE TABLE "MedicalRecordDraft" (
    "checkupId" TEXT NOT NULL REFERENCES "MedicalCheckup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "organizationId" TEXT NOT NULL,
    "progress" JSONB NOT NULL,
    PRIMARY KEY ("checkupId", "userId")
);
