import type { PurchaseStockOrderFilters } from '@repo/schemas';
import { sql } from 'kysely';
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getPurchaseStockOrders(
  { db, organizationId }: Access,
  input: PurchaseStockOrderFilters,
) {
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
            'Vendor.email',
          ])
          .whereRef('Vendor.id', '=', 'StockOrder.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select(['Asset.id', 'Asset.name', 'Asset.color', 'Asset.icon'])
          .whereRef('Asset.id', '=', 'StockOrder.assetId')
          .where('Asset.organizationId', '=', organizationId),
      ).as('account'),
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
    .select((eb) =>
      eb
        .selectFrom('StockOrderItem')
        .select(
          sql<string>`coalesce(sum(round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity), 0)`.as(
            'total',
          ),
        )
        .whereRef('StockOrderItem.orderId', '=', 'StockOrder.id')
        .as('totalAmount'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['StockOrder.orderNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['StockOrder.note']), 'like', `%${search}%`),
        eb.exists(
          eb
            .selectFrom('Vendor')
            .select('Vendor.id')
            .whereRef('Vendor.id', '=', 'StockOrder.vendorId')
            .where('Vendor.organizationId', '=', organizationId)
            .where(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        ),
      ]),
    );
  }

  if (input.statusIn?.length) {
    query = query.where('StockOrder.status', 'in', input.statusIn);
  }

  if (input.paymentState === 'PAID') {
    query = query.where('StockOrder.paidAt', 'is not', null);
  } else if (input.paymentState === 'UNPAID') {
    query = query
      .where('StockOrder.paidAt', 'is', null)
      .where('StockOrder.status', '!=', 'CANCELLED');
  }

  if (input.vendorId) {
    query = query.where('StockOrder.vendorId', '=', input.vendorId);
  }

  if (input.orderBy?.field === 'vendor') {
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('Vendor')
          .select('Vendor.name')
          .whereRef('Vendor.id', '=', 'StockOrder.vendorId'),
      input.orderBy.direction,
    );
  } else if (input.orderBy?.field === 'total') {
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('StockOrderItem')
          .select(
            sql<string>`coalesce(sum(round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity), 0)`.as(
              'total',
            ),
          )
          .whereRef('StockOrderItem.orderId', '=', 'StockOrder.id'),
      input.orderBy.direction,
    );
  } else if (input.orderBy) {
    query = query.orderBy(
      `StockOrder.${input.orderBy.field}`,
      input.orderBy.direction,
    );
  } else {
    query = query.orderBy('StockOrder.createdAt', 'desc');
  }

  query = query.orderBy('StockOrder.id', 'desc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
