import { sql } from 'kysely';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

export async function getPurchaseSummary(access: Access) {
  const { db, organizationId, canCreate, canUpdate } = access;

  const [
    purchaseAgg,
    stockOrderAgg,
    equipmentAgg,
    vendorCountRow,
    activeAccounts,
    vendors,
  ] = await Promise.all([
    db
      .selectFrom('Purchase')
      .where('organizationId', '=', organizationId)
      .where('status', '!=', 'CANCELLED')
      .select([
        sql<string>`coalesce(sum(amount), 0)`.as('total'),
        sql<string>`coalesce(sum(case when status = 'PAID' then amount else 0 end), 0)`.as(
          'paidTotal',
        ),
        sql<string>`coalesce(sum(case when status = 'UNPAID' then amount else 0 end), 0)`.as(
          'unpaidTotal',
        ),
        sql<number>`count(*)::int`.as('count'),
        sql<number>`count(*) filter (where status = 'PAID')::int`.as(
          'paidCount',
        ),
        sql<number>`count(*) filter (where status = 'UNPAID')::int`.as(
          'unpaidCount',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('StockOrder')
      .leftJoin('StockOrderItem', 'StockOrderItem.orderId', 'StockOrder.id')
      .where('StockOrder.organizationId', '=', organizationId)
      .where('StockOrder.status', '!=', 'CANCELLED')
      .select([
        sql<string>`coalesce(sum(round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity), 0)`.as(
          'total',
        ),
        sql<string>`coalesce(sum(case when "StockOrder"."paidAt" is not null then round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity else 0 end), 0)`.as(
          'paidTotal',
        ),
        sql<string>`coalesce(sum(case when "StockOrder"."paidAt" is null then round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity else 0 end), 0)`.as(
          'unpaidTotal',
        ),
        sql<number>`count(distinct "StockOrder".id)::int`.as('count'),
        sql<number>`count(distinct "StockOrder".id) filter (where "StockOrder"."paidAt" is not null)::int`.as(
          'paidCount',
        ),
        sql<number>`count(distinct "StockOrder".id) filter (where "StockOrder"."paidAt" is null)::int`.as(
          'unpaidCount',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Peripheral')
      .where('organizationId', '=', organizationId)
      .where('isActive', '=', true)
      .select([
        sql<string>`coalesce(sum(round(price::numeric, 2) * quantity), 0)`.as(
          'total',
        ),
        sql<string>`coalesce(sum(case when "paidAt" is not null then round(price::numeric, 2) * quantity else 0 end), 0)`.as(
          'paidTotal',
        ),
        sql<string>`coalesce(sum(case when "paidAt" is null then round(price::numeric, 2) * quantity else 0 end), 0)`.as(
          'unpaidTotal',
        ),
        sql<number>`count(*)::int`.as('count'),
        sql<number>`count(*) filter (where "paidAt" is not null)::int`.as(
          'paidCount',
        ),
        sql<number>`count(*) filter (where "paidAt" is null)::int`.as(
          'unpaidCount',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Vendor')
      .where('organizationId', '=', organizationId)
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Asset')
      .where('organizationId', '=', organizationId)
      .where('isActive', '=', true)
      .select(['id', 'name', 'color', 'icon', 'currentAmount'])
      .orderBy('isDefault', 'desc')
      .orderBy('createdAt')
      .orderBy('id')
      .execute(),
    db
      .selectFrom('Vendor')
      .where('organizationId', '=', organizationId)
      .select(['id', 'name', 'shortName', 'email'])
      .orderBy('name', 'asc')
      .execute(),
  ]);

  const generalSpend = Number(purchaseAgg.total);
  const stockOrdersSpend = Number(stockOrderAgg.total);
  const equipmentSpend = Number(equipmentAgg.total);
  const totalSpend = generalSpend + stockOrdersSpend + equipmentSpend;

  const paidSpend =
    Number(purchaseAgg.paidTotal) +
    Number(stockOrderAgg.paidTotal) +
    Number(equipmentAgg.paidTotal);

  const unpaidSpend =
    Number(purchaseAgg.unpaidTotal) +
    Number(stockOrderAgg.unpaidTotal) +
    Number(equipmentAgg.unpaidTotal);

  return {
    totalSpend,
    generalSpend,
    stockOrdersSpend,
    equipmentSpend,
    paidSpend,
    unpaidSpend,
    totalRecords: purchaseAgg.count + stockOrderAgg.count + equipmentAgg.count,
    generalCount: purchaseAgg.count,
    stockOrdersCount: stockOrderAgg.count,
    equipmentCount: equipmentAgg.count,
    paidCount:
      purchaseAgg.paidCount + stockOrderAgg.paidCount + equipmentAgg.paidCount,
    unpaidCount:
      purchaseAgg.unpaidCount +
      stockOrderAgg.unpaidCount +
      equipmentAgg.unpaidCount,
    vendorCount: vendorCountRow.count,
    activeAccounts,
    vendors,
    canCreate,
    canUpdate,
  };
}
