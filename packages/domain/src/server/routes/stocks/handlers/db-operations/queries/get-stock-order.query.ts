import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export const getStockOrder = async (
  db: DatabaseInstance,
  {
    id,
    organizationId,
    forUpdate = false,
  }: { id: string; organizationId: string; forUpdate?: boolean },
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
          .select((item) =>
            item
              .selectFrom('Stock')
              .innerJoin('File', 'File.id', 'Stock.fileId')
              .select('File.url')
              .whereRef('Stock.id', '=', 'StockOrderItem.stockId')
              .where('Stock.organizationId', '=', organizationId)
              .as('imageUrl'),
          )
          .whereRef('StockOrderItem.orderId', '=', 'StockOrder.id')
          .orderBy('StockOrderItem.createdAt', 'asc'),
      ).as('items'),
    )
    .$if(forUpdate, (query) => query.forUpdate('StockOrder'))
    .executeTakeFirst();
};
