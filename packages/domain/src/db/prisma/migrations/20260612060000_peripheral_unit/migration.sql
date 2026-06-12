-- Migration: peripheral_unit
-- Adds the PeripheralUnit table (one row per physical unit of a Peripheral
-- product), drops the deprecated aggregate Peripheral.peripheralSetId
-- foreign key, and backfills existing Peripherals into one PeripheralUnit
-- per unit-of-quantity (clamped to a minimum of one).
--
-- Card:
-- - Peripheral product (SKU/vendor/purchase metadata) stays non-bookable.
-- - PeripheralSet stays the reservation conflict boundary.
-- - The assignment target is now PeripheralUnit.peripheralSetId
--   (nullable; at most one PeripheralSet per unit).
-- - Unique constraint over (organizationId, peripheralId, identifier) lets
--   the webapp surface duplicate-identifier errors via the Prisma client
--   even if a hand-rolled insert slips past application validation.
--
-- Backfill rules (deterministic, no data loss):
-- - For every existing Peripheral, create GREATEST(quantity, 1) units.
-- - Identifiers are `<sku>-<n>` (n = 1..N) so the unique key is satisfied
--   and identifiers remain stable for future reads.
-- - If the deprecated Peripheral.peripheralSetId was populated, only the
--   first generated unit is assigned to that set; the rest are unassigned.
-- - All backfilled units are lifecycleStatus=ACTIVE and isActive=true so
--   they are visible in active unit lists.

-- CreateEnum
CREATE TYPE "PeripheralUnitLifecycleStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateTable
CREATE TABLE "PeripheralUnit" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizationId" TEXT,
    "peripheralId" TEXT NOT NULL,
    "peripheralSetId" TEXT,
    "identifier" TEXT NOT NULL,
    "serialNumber" TEXT,
    "barcode" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lifecycleStatus" "PeripheralUnitLifecycleStatus" NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT "PeripheralUnit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uniq_peripheral_unit_org_peripheral_identifier" ON "PeripheralUnit"("organizationId", "peripheralId", "identifier");

-- CreateIndex
CREATE INDEX "idx_peripheral_unit_peripheral_set" ON "PeripheralUnit"("peripheralSetId");

-- AddForeignKey
ALTER TABLE "PeripheralUnit" ADD CONSTRAINT "PeripheralUnit_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeripheralUnit" ADD CONSTRAINT "PeripheralUnit_peripheralId_fkey" FOREIGN KEY ("peripheralId") REFERENCES "Peripheral"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeripheralUnit" ADD CONSTRAINT "PeripheralUnit_peripheralSetId_fkey" FOREIGN KEY ("peripheralSetId") REFERENCES "PeripheralSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill: generate PeripheralUnit rows for every existing Peripheral.
-- The deprecated Peripheral.peripheralSetId is read but not yet dropped
-- so the assignment is preserved. GREATEST(quantity, 1) ensures a
-- peripheral with quantity = 0 still has a single backfilled unit, which
-- matches the cardinality expected by downstream code.
DO $$
DECLARE
    p_record RECORD;
    target_count INT;
    idx INT;
BEGIN
    FOR p_record IN
        SELECT "id", "organizationId", "sku", "quantity", "peripheralSetId"
        FROM "Peripheral"
    LOOP
        target_count := GREATEST(COALESCE(p_record.quantity, 1), 1);
        FOR idx IN 1..target_count LOOP
            INSERT INTO "PeripheralUnit" (
                "id",
                "createdAt",
                "updatedAt",
                "organizationId",
                "peripheralId",
                "peripheralSetId",
                "identifier",
                "isActive",
                "lifecycleStatus"
            )
            VALUES (
                gen_random_uuid(),
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP,
                p_record."organizationId",
                p_record."id",
                -- Only the first unit inherits the deprecated aggregate
                -- assignment; the rest are unassigned to preserve the
                -- "at most one PeripheralSet per unit" invariant once
                -- new code starts writing assignments.
                CASE WHEN idx = 1 THEN p_record."peripheralSetId" ELSE NULL END,
                p_record."sku" || '-' || idx::text,
                true,
                'ACTIVE'::"PeripheralUnitLifecycleStatus"
            );
        END LOOP;
    END LOOP;
END $$;

-- DropForeignKey
ALTER TABLE "Peripheral" DROP CONSTRAINT "Peripheral_peripheralSetId_fkey";

-- DropIndex
DROP INDEX "idx_peripheral_peripheral_set";

-- AlterTable: drop the deprecated aggregate assignment column now that
-- every Peripheral has its data carried on individual PeripheralUnit rows.
ALTER TABLE "Peripheral" DROP COLUMN "peripheralSetId";

-- AlterTable: add Peripheral.isActive so the product can be archived
-- (replaces the previous aggregate deactivation via the deprecated FK).
ALTER TABLE "Peripheral" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex: replaces the dropped idx_peripheral_peripheral_set with a
-- composite that matches the new active-only default list query.
CREATE INDEX "idx_peripheral_org_active" ON "Peripheral"("organizationId", "isActive");
