CREATE TYPE "PurchaseCategory" AS ENUM (
  'SUPPLIES',
  'LAB_FEES',
  'UTILITIES',
  'RENT',
  'MAINTENANCE',
  'SOFTWARE',
  'EQUIPMENT',
  'OFFICE',
  'MARKETING',
  'OTHER'
);

CREATE TYPE "PurchaseStatus" AS ENUM ('UNPAID', 'PAID', 'CANCELLED');

ALTER TABLE "StockOrder"
  ADD COLUMN "paidAt" TIMESTAMP(3),
  ADD COLUMN "assetId" TEXT,
  ADD COLUMN "paidByUserId" TEXT,
  ADD COLUMN "paidByStaffId" TEXT,
  ADD COLUMN "paymentReference" TEXT;

CREATE INDEX "idx_stock_order_asset" ON "StockOrder"("assetId");

ALTER TABLE "StockOrder"
  ADD CONSTRAINT "StockOrder_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "StockOrder_paidByUserId_fkey"
    FOREIGN KEY ("paidByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "StockOrder_paidByStaffId_fkey"
    FOREIGN KEY ("paidByStaffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "Purchase" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
  "purchaseNumber" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" "PurchaseCategory" NOT NULL,
  "amount" DECIMAL(15, 2) NOT NULL,
  "purchaseDate" TIMESTAMP(3) NOT NULL,
  "invoiceNumber" TEXT,
  "note" TEXT,
  "status" "PurchaseStatus" NOT NULL DEFAULT 'UNPAID',
  "paidAt" TIMESTAMP(3),
  "paymentReference" TEXT,
  "vendorId" TEXT,
  "assetId" TEXT,
  "attachmentId" TEXT,
  "userId" TEXT,
  "staffId" TEXT,
  "organizationId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "Purchase_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uniq_purchase_org_purchase_number" ON "Purchase"("organizationId", "purchaseNumber");
CREATE INDEX "idx_purchase_org_status" ON "Purchase"("organizationId", "status");
CREATE INDEX "idx_purchase_org_date" ON "Purchase"("organizationId", "purchaseDate");
CREATE INDEX "idx_purchase_vendor" ON "Purchase"("vendorId");
CREATE INDEX "idx_purchase_asset" ON "Purchase"("assetId");

ALTER TABLE "Purchase"
  ADD CONSTRAINT "Purchase_vendorId_fkey"
    FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Purchase_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Purchase_attachmentId_fkey"
    FOREIGN KEY ("attachmentId") REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Purchase_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Purchase_staffId_fkey"
    FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Purchase_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
