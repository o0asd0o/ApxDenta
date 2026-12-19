BEGIN;

-- Require review of fractional cents instead of silently rounding existing balances.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Asset" WHERE "currentAmount" <> round("currentAmount"::numeric, 2)::float8)
     OR EXISTS (SELECT 1 FROM "AssetTransfer" WHERE amount <> round(amount::numeric, 2)::float8) THEN
    RAISE EXCEPTION 'Review fractional cents before migrating clinic accounts';
  END IF;
END $$;

-- AlterTable
ALTER TABLE "AssetTransfer" ADD COLUMN     "userId" TEXT,
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(15,2),
ALTER COLUMN "staffId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "openingAmount" DECIMAL(15,2),
ADD COLUMN     "userId" TEXT,
ALTER COLUMN "currentAmount" SET DATA TYPE DECIMAL(15,2),
ALTER COLUMN "staffId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "AssetTransfer_organizationId_fromAssetId_createdAt_idx" ON "AssetTransfer"("organizationId", "fromAssetId", "createdAt");

-- CreateIndex
CREATE INDEX "AssetTransfer_organizationId_toAssetId_createdAt_idx" ON "AssetTransfer"("organizationId", "toAssetId", "createdAt");

-- CreateIndex
CREATE INDEX "Asset_organizationId_isActive_idx" ON "Asset"("organizationId", "isActive");

-- AddForeignKey
ALTER TABLE "AssetTransfer" ADD CONSTRAINT "AssetTransfer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Asset" ADD CONSTRAINT "Asset_actor" CHECK ("staffId" IS NOT NULL OR "userId" IS NOT NULL);
ALTER TABLE "AssetTransfer"
  ADD CONSTRAINT "AssetTransfer_actor" CHECK ("staffId" IS NOT NULL OR "userId" IS NOT NULL),
  ADD CONSTRAINT "AssetTransfer_valid" CHECK ("fromAssetId" <> "toAssetId" AND amount > 0);

COMMIT;
