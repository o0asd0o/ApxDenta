import { sql } from 'kysely';
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export const getStock = async (
  db: DatabaseInstance,
  { id, organizationId }: { id: string; organizationId: string },
) => {
  return db
    .selectFrom('Stock')
    .selectAll('Stock')
    .where('Stock.id', '=', id)
    .where('Stock.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.thumb', 'File.name'])
          .whereRef('File.id', '=', 'Stock.fileId'),
      ).as('file'),
    )
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('_VendorStock')
          .innerJoin('Vendor', 'Vendor.id', '_VendorStock.B')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.contactPerson',
            'Vendor.contactNumber',
            'Vendor.email',
            'Vendor.address',
          ])
          .whereRef('_VendorStock.A', '=', 'Stock.id')
          .where('Vendor.organizationId', '=', organizationId)
          .orderBy('Vendor.name', 'asc'),
      ).as('vendors'),
    )
    .select((eb) =>
      eb
        .selectFrom('StockOrderItem')
        .innerJoin('StockOrder', 'StockOrder.id', 'StockOrderItem.orderId')
        .innerJoin('Vendor', 'Vendor.id', 'StockOrder.vendorId')
        .select('StockOrder.vendorId')
        .whereRef('StockOrderItem.stockId', '=', 'Stock.id')
        .where('StockOrder.organizationId', '=', organizationId)
        .where('StockOrder.status', '!=', 'CANCELLED')
        .where('Vendor.organizationId', '=', organizationId)
        .groupBy(['StockOrder.vendorId', 'Vendor.name'])
        .orderBy(sql`count(distinct "StockOrder"."id")`, 'desc')
        .orderBy(sql`max("StockOrder"."createdAt")`, 'desc')
        .orderBy('Vendor.name', 'asc')
        .limit(1)
        .as('preferredVendorId'),
    )
    .executeTakeFirst();
};
