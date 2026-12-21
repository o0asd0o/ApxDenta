import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetStockOrdersParams } from '../../get-stock-orders';

export const getStockOrders = async ({ ctx, input }: GetStockOrdersParams) => {
  const { db, organizationId } = ctx;

  let query = db
    .selectFrom('StockOrder')
    .selectAll('StockOrder')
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
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['StockOrder.orderNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['StockOrder.note']), 'like', `%${search}%`),
      ]),
    );
  }

  if (input.statusIn?.length) {
    query = query.where('StockOrder.status', 'in', input.statusIn);
  }

  if (input.vendorId) {
    query = query.where('StockOrder.vendorId', '=', input.vendorId);
  }

  if (input.orderBy) {
    query = query.orderBy(
      `StockOrder.${input.orderBy.field}` as
        | 'StockOrder.createdAt'
        | 'StockOrder.orderNumber'
        | 'StockOrder.status',
      input.orderBy.direction,
    );
  } else {
    query = query.orderBy('StockOrder.createdAt', 'desc');
  }

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
    excludeTotalCount: input.excludeTotalCount,
  });
};
