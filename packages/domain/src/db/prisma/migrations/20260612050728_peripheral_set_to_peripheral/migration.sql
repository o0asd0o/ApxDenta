-- AlterTable
ALTER TABLE "Peripheral" ADD COLUMN     "peripheralSetId" TEXT;

-- CreateIndex
CREATE INDEX "idx_peripheral_peripheral_set" ON "Peripheral"("peripheralSetId");

-- AddForeignKey
ALTER TABLE "Peripheral" ADD CONSTRAINT "Peripheral_peripheralSetId_fkey" FOREIGN KEY ("peripheralSetId") REFERENCES "PeripheralSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;
