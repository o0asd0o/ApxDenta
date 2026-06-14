CREATE TYPE "StockOrderStatus" AS ENUM ('DRAFT', 'REVIEWED', 'SENT', 'CANCELLED');

CREATE TABLE "StockOrder" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "orderNumber" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "organizationId" TEXT,
    "status" "StockOrderStatus" NOT NULL DEFAULT 'REVIEWED',
    "note" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StockOrderItem" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "orderId" TEXT NOT NULL,
    "stockId" TEXT,
    "stockName" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "category" "StockCategory" NOT NULL,
    "unit" TEXT,
    "quantity" INTEGER NOT NULL,
    "unitCost" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockOrderItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "uniq_stock_order_org_order_number" ON "StockOrder"("organizationId", "orderNumber");

CREATE INDEX "idx_stock_order_org_status" ON "StockOrder"("organizationId", "status");

CREATE INDEX "idx_stock_order_vendor" ON "StockOrder"("vendorId");

CREATE INDEX "idx_stock_order_item_order" ON "StockOrderItem"("orderId");

CREATE INDEX "idx_stock_order_item_stock" ON "StockOrderItem"("stockId");

ALTER TABLE "StockOrder" ADD CONSTRAINT "StockOrder_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StockOrder" ADD CONSTRAINT "StockOrder_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "StockOrderItem" ADD CONSTRAINT "StockOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "StockOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StockOrderItem" ADD CONSTRAINT "StockOrderItem_stockId_fkey" FOREIGN KEY ("stockId") REFERENCES "Stock"("id") ON DELETE SET NULL ON UPDATE CASCADE;
