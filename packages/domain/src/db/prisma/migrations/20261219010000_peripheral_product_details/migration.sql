ALTER TABLE "Peripheral"
    ADD COLUMN "series" TEXT,
    ADD COLUMN "description" TEXT,
    ADD COLUMN "tags" TEXT,
    ADD COLUMN "attachmentId" TEXT,
    ALTER COLUMN "roomId" DROP NOT NULL,
    ALTER COLUMN "staffId" DROP NOT NULL;

ALTER TABLE "Peripheral"
    ADD CONSTRAINT "Peripheral_attachmentId_fkey" FOREIGN KEY ("attachmentId")
    REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE;
