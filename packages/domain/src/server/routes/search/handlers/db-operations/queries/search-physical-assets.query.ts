import type { GlobalSearchHit } from '@repo/schemas';
import { sql } from 'kysely';

import type { EntitySearchParams } from './search-clinic.query';
import {
  buildFuzzyMatchCondition,
  buildRelevanceRank,
  formatEnumLabel,
} from './search-matcher';

export const searchStocks = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"Stock"."name"`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Stock"."sku", replace("Stock"."category"::text, '_', ' '))`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      primaryExpr,
      sql<string>`"Stock"."sku"`,
      sql<string>`replace("Stock"."category"::text, '_', ' ')`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Stock')
    .where('Stock.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Stock.id',
      'Stock.name',
      'Stock.sku',
      'Stock.category',
      'Stock.quantity',
      'Stock.unit',
      'Stock.status',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Stock.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'stock' as const,
    title: row.name,
    subtitle: [row.sku ? `SKU ${row.sku}` : null, formatEnumLabel(row.category)]
      .filter(Boolean)
      .join(' · '),
    meta: `${row.quantity}${row.unit ? ` ${row.unit}` : ''}`,
  }));
};

export const searchStockOrders = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"StockOrder"."orderNumber"`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Vendor"."name", "StockOrder"."note", replace("StockOrder"."status"::text, '_', ' '))`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      primaryExpr,
      sql<string>`"Vendor"."name"`,
      sql<string>`"StockOrder"."note"`,
      sql<string>`replace("StockOrder"."status"::text, '_', ' ')`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('StockOrder')
    .innerJoin('Vendor', 'Vendor.id', 'StockOrder.vendorId')
    .where('StockOrder.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'StockOrder.id',
      'StockOrder.orderNumber',
      'StockOrder.status',
      'Vendor.name as vendorName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('StockOrder.createdAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'stockOrder' as const,
    title: row.orderNumber,
    subtitle: row.vendorName,
    meta: formatEnumLabel(row.status),
  }));
};

export const searchPeripherals = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"Peripheral"."name"`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Peripheral"."sku", "Peripheral"."barcode", "Peripheral"."series", "Peripheral"."invoiceNumber")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      primaryExpr,
      sql<string>`"Peripheral"."sku"`,
      sql<string>`"Peripheral"."barcode"`,
      sql<string>`"Peripheral"."series"`,
      sql<string>`"Peripheral"."invoiceNumber"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Peripheral')
    .where('Peripheral.organizationId', '=', organizationId)
    .where('Peripheral.isActive', '=', true)
    .where(matchCondition)
    .select([
      'Peripheral.id',
      'Peripheral.name',
      'Peripheral.sku',
      'Peripheral.series',
      'Peripheral.category',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Peripheral.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'peripheral' as const,
    title: row.name,
    subtitle: [
      row.sku ? `SKU ${row.sku}` : null,
      row.series,
      formatEnumLabel(row.category),
    ]
      .filter(Boolean)
      .join(' · '),
  }));
};

export const searchPeripheralSets = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"PeripheralSet"."name"`;
  const secondaryExpr = sql<string>`COALESCE("PeripheralSet"."description", '')`;

  const matchCondition = buildFuzzyMatchCondition(
    [primaryExpr, secondaryExpr],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('PeripheralSet')
    .where('PeripheralSet.organizationId', '=', organizationId)
    .where('PeripheralSet.isActive', '=', true)
    .where(matchCondition)
    .select([
      'PeripheralSet.id',
      'PeripheralSet.name',
      'PeripheralSet.description',
    ])
    .orderBy(rank, 'desc')
    .orderBy('PeripheralSet.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'peripheralSet' as const,
    title: row.name,
    subtitle: row.description || 'Peripheral Set',
  }));
};
