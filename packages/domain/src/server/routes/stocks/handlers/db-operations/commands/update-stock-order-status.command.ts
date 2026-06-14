import type { DatabaseInstance } from '@/db';

export const updateStockOrderStatus = async (
  db: DatabaseInstance,
  {
    id,
    organizationId,
    patch,
  }: {
    id: string;
    organizationId: string;
    patch: {
      status: 'SENT' | 'CANCELLED';
      sentAt?: Date;
      cancelledAt?: Date;
    };
  },
) => {
  return db
    .updateTable('StockOrder')
    .set(patch)
    .where('StockOrder.id', '=', id)
    .where('StockOrder.organizationId', '=', organizationId)
    .returningAll()
    .executeTakeFirst();
};
