import type { CreateStockOrder } from '@repo/schemas';
import type { Transaction } from 'kysely';

import type { DB } from '@/db/prisma/out/types';
import * as errors from '@/server/common/errors';

export const insertStockOrder = async (
  trx: Transaction<DB>,
  params: CreateStockOrder & { organizationId: string; orderNumber: string },
) => {
  const vendor = await trx
    .selectFrom('Vendor')
    .select('Vendor.id')
    .where('Vendor.id', '=', params.vendorId)
    .where('Vendor.organizationId', '=', params.organizationId)
    .executeTakeFirst();

  if (!vendor) {
    throw errors.badRequest(
      'vendorNotFound',
      'Vendor must belong to organization',
    );
  }

  const stockIds = params.items
    .map((item) => item.stockId)
    .filter((value): value is string => Boolean(value));

  if (stockIds.length > 0) {
    const stocks = await trx
      .selectFrom('Stock')
      .select(['Stock.id'])
      .where('Stock.organizationId', '=', params.organizationId)
      .where('Stock.id', 'in', stockIds)
      .execute();

    if (stocks.length !== stockIds.length) {
      throw errors.badRequest(
        'stockNotFound',
        'Stock must belong to organization',
      );
    }
  }

  const reviewedAt = new Date();

  const order = await trx
    .insertInto('StockOrder')
    .values({
      orderNumber: params.orderNumber,
      vendorId: params.vendorId,
      organizationId: params.organizationId,
      status: 'REVIEWED',
      note: params.note?.trim() || null,
      reviewedAt,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  await trx
    .insertInto('StockOrderItem')
    .values(
      params.items.map((item) => ({
        orderId: order.id,
        stockId: item.stockId ?? null,
        stockName: item.stockName,
        sku: item.sku,
        category: item.category,
        unit: item.unit ?? null,
        quantity: item.quantity,
        unitCost: item.unitCost,
      })),
    )
    .execute();

  return order;
};
