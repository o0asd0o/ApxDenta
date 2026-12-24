import { medicalRecordSchema, type ReportDateRangeInput } from '@repo/schemas';
import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';
import { getStockMetrics } from '@/server/routes/stocks/handlers/db-operations/queries/get-stock-metrics.query';

import { extractClinicalRecordUsage, toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type InventoryParams = {
  access: ReportAccess;
  input: ReportDateRangeInput;
};

export const getInventoryReport = async ({
  access,
  input,
}: InventoryParams) => {
  const { db, organizationId, canViewFinance } = access;
  const { from, until } = input;

  const [
    stockMetrics,
    stockRows,
    stockOrderRows,
    recordRows,
    peripheralRows,
    peripheralUnitCounts,
    periodRevenueRow,
  ] = await Promise.all([
    getStockMetrics({ db, organizationId }),
    db
      .selectFrom('Stock as st')
      .where('st.organizationId', '=', organizationId)
      .select([
        'st.id',
        'st.name',
        'st.sku',
        'st.category',
        'st.status',
        'st.quantity',
        'st.unit',
        'st.unitPrice',
        sql<
          string[]
        >`coalesce((select array_agg(v.name order by v.name) from "_VendorStock" vs inner join "Vendor" v on v.id = vs."B" where vs."A" = st.id), '{}'::text[])`.as(
          'vendors',
        ),
      ])
      .orderBy(
        sql`case when st.status = 'OUT_OF_STOCK' then 0 when st.status = 'LOW_STOCK' then 1 else 2 end`,
        'asc',
      )
      .orderBy('st.quantity', 'asc')
      .orderBy('st.name', 'asc')
      .execute(),
    db
      .selectFrom('StockOrder as so')
      .innerJoin('Vendor as v', 'v.id', 'so.vendorId')
      .leftJoin('StockOrderItem as soi', 'soi.orderId', 'so.id')
      .where('so.organizationId', '=', organizationId)
      .where('so.status', '!=', 'CANCELLED')
      .where(
        sql<boolean>`coalesce(so."paidAt", so."createdAt") >= ${from} and coalesce(so."paidAt", so."createdAt") < ${until}`,
      )
      .groupBy(['v.id', 'v.name'])
      .select([
        'v.id as vendorId',
        'v.name as vendorName',
        sql<number>`count(distinct so.id)::int`.as('orderCount'),
        sql<number>`coalesce(sum(soi.quantity), 0)::int`.as('totalUnits'),
        sql<string>`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity), 0)`.as(
          'totalSpend',
        ),
        sql<string>`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity) filter (where so."paidAt" is not null), 0)`.as(
          'paidSpend',
        ),
      ])
      .orderBy(
        sql`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity), 0)`,
        'desc',
      )
      .execute(),
    db
      .selectFrom('MedicalCheckup as mc')
      .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('mc.record', 'is not', null)
      .where('r.startTime', '>=', from)
      .where('r.startTime', '<', until)
      .select(['mc.id', 'mc.record'])
      .execute(),
    db
      .selectFrom('Peripheral as per')
      .innerJoin('Vendor as v', 'v.id', 'per.vendorId')
      .where('per.organizationId', '=', organizationId)
      .where('per.isActive', '=', true)
      .select([
        'per.id',
        'per.name',
        'per.sku',
        'per.category',
        'per.quantity',
        'per.price',
        'per.purchaseDate',
        'v.name as vendorName',
        sql<number>`(select count(*)::int from "PeripheralUnit" pu where pu."peripheralId" = per.id and pu."isActive" = true and pu."peripheralSetId" is not null)`.as(
          'assignedUnits',
        ),
        sql<number>`(select count(*)::int from "PeripheralUnit" pu where pu."peripheralId" = per.id and pu."isActive" = true and pu."peripheralSetId" is null and pu."lifecycleStatus" = 'ACTIVE')`.as(
          'spareUnits',
        ),
        sql<number>`(select count(*)::int from "PeripheralUnit" pu where pu."peripheralId" = per.id and pu."isActive" = true and pu."lifecycleStatus" = 'DRAFT')`.as(
          'draftUnits',
        ),
      ])
      .orderBy('per.name', 'asc')
      .execute(),
    db
      .selectFrom('PeripheralUnit as pu')
      .innerJoin('Peripheral as per', 'per.id', 'pu.peripheralId')
      .where('per.organizationId', '=', organizationId)
      .where('per.isActive', '=', true)
      .where('pu.isActive', '=', true)
      .select([
        sql<number>`count(pu.id)::int`.as('totalUnits'),
        sql<number>`count(pu.id) filter (where pu."peripheralSetId" is not null)::int`.as(
          'assignedUnits',
        ),
        sql<number>`count(pu.id) filter (where pu."peripheralSetId" is null and pu."lifecycleStatus" = 'ACTIVE')::int`.as(
          'spareUnits',
        ),
        sql<number>`count(pu.id) filter (where pu."lifecycleStatus" = 'DRAFT')::int`.as(
          'draftUnits',
        ),
      ])
      .executeTakeFirstOrThrow(),
    canViewFinance
      ? db
          .selectFrom('Bill as b')
          .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
          .innerJoin('Asset as a', 'a.id', 'b.assetId')
          .where('r.organizationId', '=', organizationId)
          .where('a.organizationId', '=', organizationId)
          .where('b.status', '=', 'PAID')
          .where(
            sql<boolean>`coalesce(b."paidAt", b."createdAt") >= ${from} and coalesce(b."paidAt", b."createdAt") < ${until}`,
          )
          .select(
            sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as(
              'total',
            ),
          )
          .executeTakeFirstOrThrow()
      : Promise.resolve(null),
  ]);

  const categoryTotals = new Map<
    string,
    {
      category: string;
      skuCount: number;
      totalQuantity: number;
      totalValue: number;
      alertCount: number;
    }
  >();

  const stocks = stockRows.map((row) => {
    const totalValue = roundMoney(row.quantity * row.unitPrice);

    const current = categoryTotals.get(row.category) ?? {
      category: row.category,
      skuCount: 0,
      totalQuantity: 0,
      totalValue: 0,
      alertCount: 0,
    };

    current.skuCount += 1;
    current.totalQuantity += row.quantity;
    current.totalValue = roundMoney(current.totalValue + totalValue);

    if (row.status !== 'IN_STOCK') current.alertCount += 1;

    categoryTotals.set(row.category, current);

    return {
      id: row.id,
      name: row.name,
      sku: row.sku,
      category: row.category,
      status: row.status,
      quantity: row.quantity,
      unit: row.unit,
      unitPrice: roundMoney(row.unitPrice),
      totalValue,
      vendors: row.vendors,
    };
  });

  const stockValue = roundMoney(stockMetrics.totalInventoryValue);

  const stockCategories = Array.from(categoryTotals.values())
    .sort((a, b) => b.totalValue - a.totalValue || b.skuCount - a.skuCount)
    .map((entry) => ({
      ...entry,
      valueShare: toRate(entry.totalValue, stockValue),
    }));

  const usageMap = new Map<
    string,
    {
      key: string;
      itemType: 'COMPONENT' | 'MEDICINE';
      name: string;
      totalQuantity: number;
      visitCount: number;
    }
  >();

  for (const row of recordRows) {
    const parsed = medicalRecordSchema.safeParse(row.record);

    if (!parsed.success) continue;

    const extracted = extractClinicalRecordUsage(parsed.data);

    const seenInVisit = new Set<string>();

    for (const item of extracted) {
      const key = `${item.itemType}:${item.id || item.name.toLowerCase()}`;

      const existing = usageMap.get(key) ?? {
        key,
        itemType: item.itemType,
        name: item.name,
        totalQuantity: 0,
        visitCount: 0,
      };

      existing.totalQuantity += item.quantity;

      if (!seenInVisit.has(key)) {
        seenInVisit.add(key);
        existing.visitCount += 1;
      }

      usageMap.set(key, existing);
    }
  }

  const clinicalUsage = Array.from(usageMap.values()).sort(
    (a, b) =>
      b.totalQuantity - a.totalQuantity ||
      b.visitCount - a.visitCount ||
      a.name.localeCompare(b.name),
  );

  let stockOrdersTotalSpend = 0;
  let stockOrdersTotalCount = 0;

  const vendorOrders = stockOrderRows.map((row) => {
    const spend = roundMoney(Number(row.totalSpend));
    stockOrdersTotalSpend += spend;
    stockOrdersTotalCount += row.orderCount;

    return {
      vendorId: row.vendorId,
      vendorName: row.vendorName,
      orderCount: row.orderCount,
      totalUnits: row.totalUnits,
      totalSpend: spend,
      paidSpend: roundMoney(Number(row.paidSpend)),
    };
  });

  let peripheralValue = 0;

  const peripherals = peripheralRows.map((row) => {
    const totalValue = roundMoney(row.price * row.quantity);
    peripheralValue += totalValue;

    return {
      id: row.id,
      name: row.name,
      sku: row.sku,
      category: row.category,
      quantity: row.quantity,
      unitPrice: roundMoney(row.price),
      totalValue,
      purchaseDate: row.purchaseDate,
      vendorName: row.vendorName,
      assignedUnits: row.assignedUnits,
      spareUnits: row.spareUnits,
      draftUnits: row.draftUnits,
    };
  });

  peripheralValue = roundMoney(peripheralValue);

  const periodCollectedRevenue = periodRevenueRow
    ? roundMoney(Number(periodRevenueRow.total))
    : 0;

  return {
    canViewFinance,
    summary: {
      totalPhysicalAssetValue: roundMoney(stockValue + peripheralValue),
      stockValue,
      peripheralValue,
      totalStockSkus: stockMetrics.totalStocks,
      inStockCount: stockMetrics.inStockCount,
      lowStockCount: stockMetrics.lowStockCount,
      outOfStockCount: stockMetrics.outOfStockCount,
      stockOrdersCount: stockOrdersTotalCount,
      stockOrdersSpend: roundMoney(stockOrdersTotalSpend),
      supplyCostRatio:
        canViewFinance && periodCollectedRevenue > 0
          ? toRate(stockOrdersTotalSpend, periodCollectedRevenue)
          : null,
      totalPeripheralProducts: peripherals.length,
      totalPeripheralUnits: peripheralUnitCounts.totalUnits,
      assignedPeripheralUnits: peripheralUnitCounts.assignedUnits,
      sparePeripheralUnits: peripheralUnitCounts.spareUnits,
      draftPeripheralUnits: peripheralUnitCounts.draftUnits,
      clinicalUsageItemsCount: clinicalUsage.length,
    },
    stockCategories,
    stocks,
    vendorOrders,
    clinicalUsage,
    peripherals,
  };
};
