import type { DatabaseInstance } from '@/db';
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

export const getStockOrder = async (
  db: DatabaseInstance,
  { id, organizationId }: { id: string; organizationId: string },
) => {
  return db
    .selectFrom('StockOrder')
    .selectAll('StockOrder')
    .where('StockOrder.id', '=', id)
    .where('StockOrder.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.contactPerson',
            'Vendor.contactNumber',
            'Vendor.email',
            'Vendor.address',
          ])
          .whereRef('Vendor.id', '=', 'StockOrder.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('StockOrderItem')
          .selectAll('StockOrderItem')
          .whereRef('StockOrderItem.orderId', '=', 'StockOrder.id')
          .orderBy('StockOrderItem.createdAt', 'asc'),
      ).as('items'),
    )
    .executeTakeFirst();
};
