import type { DatabaseInstance } from '@/db';

export const getStockMetrics = async ({
  db,
  organizationId,
}: {
  db: DatabaseInstance;
  organizationId: string;
}) => {
  const rows = await db
    .selectFrom('Stock')
    .select(['Stock.id', 'Stock.quantity', 'Stock.unitPrice', 'Stock.status'])
    .where('Stock.organizationId', '=', organizationId)
    .execute();

  return rows.reduce(
    (acc, row) => {
      acc.totalStocks += 1;
      acc.totalQuantity += row.quantity;
      acc.totalInventoryValue += row.quantity * row.unitPrice;

      if (row.status === 'IN_STOCK') acc.inStockCount += 1;

      if (row.status === 'LOW_STOCK') acc.lowStockCount += 1;

      if (row.status === 'OUT_OF_STOCK') acc.outOfStockCount += 1;

      return acc;
    },
    {
      totalStocks: 0,
      totalQuantity: 0,
      totalInventoryValue: 0,
      inStockCount: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
    },
  );
};
