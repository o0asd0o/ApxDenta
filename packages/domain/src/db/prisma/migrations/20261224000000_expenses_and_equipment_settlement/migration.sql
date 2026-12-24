CREATE TYPE "ExpenseCategory" AS ENUM (
  'RENT',
  'LAB_FEES',
  'UTILITIES',
  'MAINTENANCE',
  'SOFTWARE',
  'MARKETING',
  'OTHER'
);

CREATE TYPE "ExpenseStatus" AS ENUM ('UNPAID', 'PAID', 'CANCELLED');

CREATE TABLE "Expense" (
  "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
  "expenseNumber" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" "ExpenseCategory" NOT NULL,
  "amount" DECIMAL(15, 2) NOT NULL,
  "expenseDate" TIMESTAMP(3) NOT NULL,
  "invoiceNumber" TEXT,
  "note" TEXT,
  "status" "ExpenseStatus" NOT NULL DEFAULT 'UNPAID',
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

  CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uniq_expense_org_expense_number" ON "Expense"("organizationId", "expenseNumber");
CREATE INDEX "idx_expense_org_status" ON "Expense"("organizationId", "status");
CREATE INDEX "idx_expense_org_date" ON "Expense"("organizationId", "expenseDate");
CREATE INDEX "idx_expense_vendor" ON "Expense"("vendorId");
CREATE INDEX "idx_expense_asset" ON "Expense"("assetId");

ALTER TABLE "Expense"
  ADD CONSTRAINT "Expense_vendorId_fkey"
    FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_attachmentId_fkey"
    FOREIGN KEY ("attachmentId") REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_staffId_fkey"
    FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Expense_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "Expense" (
  "id",
  "expenseNumber",
  "title",
  "category",
  "amount",
  "expenseDate",
  "invoiceNumber",
  "note",
  "status",
  "paidAt",
  "paymentReference",
  "vendorId",
  "assetId",
  "attachmentId",
  "userId",
  "staffId",
  "organizationId",
  "createdAt",
  "updatedAt"
)
SELECT
  "id",
  CASE
    WHEN "purchaseNumber" LIKE 'PUR-%' THEN 'EXP-' || substr("purchaseNumber", 5)
    ELSE 'EXP-' || "purchaseNumber"
  END,
  "title",
  CASE "category"::text
    WHEN 'RENT' THEN 'RENT'::"ExpenseCategory"
    WHEN 'LAB_FEES' THEN 'LAB_FEES'::"ExpenseCategory"
    WHEN 'UTILITIES' THEN 'UTILITIES'::"ExpenseCategory"
    WHEN 'MAINTENANCE' THEN 'MAINTENANCE'::"ExpenseCategory"
    WHEN 'SOFTWARE' THEN 'SOFTWARE'::"ExpenseCategory"
    WHEN 'MARKETING' THEN 'MARKETING'::"ExpenseCategory"
    ELSE 'OTHER'::"ExpenseCategory"
  END,
  "amount",
  "purchaseDate",
  "invoiceNumber",
  "note",
  "status"::text::"ExpenseStatus",
  "paidAt",
  "paymentReference",
  "vendorId",
  "assetId",
  "attachmentId",
  "userId",
  "staffId",
  "organizationId",
  "createdAt",
  "updatedAt"
FROM "Purchase"
WHERE "category"::text NOT IN ('SUPPLIES', 'OFFICE');

DELETE FROM "Purchase"
WHERE "category"::text NOT IN ('SUPPLIES', 'OFFICE');

CREATE TYPE "PurchaseCategory_new" AS ENUM ('SUPPLIES', 'OFFICE');

ALTER TABLE "Purchase"
  ALTER COLUMN "category" TYPE "PurchaseCategory_new"
  USING ("category"::text::"PurchaseCategory_new");

ALTER TYPE "PurchaseCategory" RENAME TO "PurchaseCategory_old";
ALTER TYPE "PurchaseCategory_new" RENAME TO "PurchaseCategory";
DROP TYPE "PurchaseCategory_old";

ALTER TABLE "Peripheral"
  ADD COLUMN "paidAt" TIMESTAMP(3),
  ADD COLUMN "assetId" TEXT,
  ADD COLUMN "paidByUserId" TEXT,
  ADD COLUMN "paidByStaffId" TEXT,
  ADD COLUMN "paymentReference" TEXT;

CREATE INDEX "idx_peripheral_asset" ON "Peripheral"("assetId");

ALTER TABLE "Peripheral"
  ADD CONSTRAINT "Peripheral_assetId_fkey"
    FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Peripheral_paidByUserId_fkey"
    FOREIGN KEY ("paidByUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "Peripheral_paidByStaffId_fkey"
    FOREIGN KEY ("paidByStaffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
