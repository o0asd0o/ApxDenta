BEGIN;

-- CreateEnum
CREATE TYPE "PaymentMethodKind" AS ENUM ('CASH', 'BANK_ACCOUNT', 'GATEWAY');

-- CreateTable
CREATE TABLE "PaymentMethod" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizationId" TEXT NOT NULL,
    "kind" "PaymentMethodKind" NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "assetId" TEXT,
    "cashPresets" JSONB,
    "bankName" TEXT,
    "accountName" TEXT,
    "accountNumber" TEXT,
    "imageId" TEXT,
    "instructions" TEXT,
    "providerCode" TEXT,
    "providerConfig" JSONB,
    "userId" TEXT,
    "staffId" TEXT,

    CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PaymentMethod_cash_always_active" CHECK ("kind" <> 'CASH' OR "isActive" = true)
);

-- AlterTable
ALTER TABLE "Bill" ADD COLUMN "paymentMethodId" TEXT;

-- CreateIndex
CREATE INDEX "idx_bill_payment_method" ON "Bill"("paymentMethodId");

-- CreateIndex
CREATE INDEX "idx_payment_method_org_kind_active" ON "PaymentMethod"("organizationId", "kind", "isActive");

-- CreateIndex
CREATE INDEX "idx_payment_method_asset" ON "PaymentMethod"("assetId");

-- CreateIndex (at most one CASH method per organization)
CREATE UNIQUE INDEX "uniq_payment_method_org_cash" ON "PaymentMethod"("organizationId") WHERE "kind" = 'CASH';

-- CreateIndex (at most one GATEWAY row per organization + providerCode)
CREATE UNIQUE INDEX "uniq_payment_method_org_gateway_provider" ON "PaymentMethod"("organizationId", "providerCode") WHERE "kind" = 'GATEWAY' AND "providerCode" IS NOT NULL;

-- AddForeignKey
ALTER TABLE "Bill" ADD CONSTRAINT "Bill_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES "PaymentMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
