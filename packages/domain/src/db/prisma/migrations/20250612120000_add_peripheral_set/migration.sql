-- CreateTable
CREATE TABLE "PeripheralSet" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "organizationId" TEXT,

    CONSTRAINT "PeripheralSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_TreatmentPeripheralSets" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_TreatmentPeripheralSets_AB_unique" ON "_TreatmentPeripheralSets"("A", "B");

-- CreateIndex
CREATE INDEX "_TreatmentPeripheralSets_B_index" ON "_TreatmentPeripheralSets"("B");

-- CreateIndex
CREATE INDEX "idx_peripheral_set_org_active" ON "PeripheralSet"("organizationId", "isActive");

-- AddForeignKey
ALTER TABLE "PeripheralSet" ADD CONSTRAINT "PeripheralSet_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TreatmentPeripheralSets" ADD CONSTRAINT "_TreatmentPeripheralSets_A_fkey" FOREIGN KEY ("A") REFERENCES "PeripheralSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_TreatmentPeripheralSets" ADD CONSTRAINT "_TreatmentPeripheralSets_B_fkey" FOREIGN KEY ("B") REFERENCES "Treatment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN "peripheralSetId" TEXT;

-- CreateIndex
CREATE INDEX "idx_reservation_peripheral_time" ON "Reservation"("peripheralSetId", "startTime");

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_peripheralSetId_fkey" FOREIGN KEY ("peripheralSetId") REFERENCES "PeripheralSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;
