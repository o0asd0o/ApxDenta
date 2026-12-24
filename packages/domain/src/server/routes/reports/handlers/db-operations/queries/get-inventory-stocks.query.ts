import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetInventoryStocksInput } from '../../get-inventory-stocks';
import type { ReportAccess } from './get-report-access.query';

type Params = {
  access: ReportAccess;
  input: GetInventoryStocksInput;
};

export const getInventoryStocks = async ({ access, input }: Params) => {
  const { db, organizationId } = access;
  const { search, status } = input;
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 10;

  let query = db
    .selectFrom('Stock as st')
    .where('st.organizationId', '=', organizationId);

  if (status === 'ALERTS') {
    query = query.where('st.status', 'in', ['OUT_OF_STOCK', 'LOW_STOCK']);
  } else if (status) {
    query = query.where('st.status', '=', status);
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    query = query.where((eb) =>
      eb.or([
        eb('st.name', 'ilike', term),
        eb('st.sku', 'ilike', term),
        eb(sql<string>`replace(st.category::text, '_', ' ')`, 'ilike', term),
      ]),
    );
  }

  const orderedQuery = query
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
    .orderBy('st.name', 'asc');

  const paged = await executeWithOffsetPagination(orderedQuery, {
    page,
    perPage,
    excludeTotalCount: input.excludeTotalCount,
  });

  return {
    ...paged,
    items: paged.items.map((row) => ({
      id: row.id,
      name: row.name,
      sku: row.sku,
      category: row.category,
      status: row.status,
      quantity: row.quantity,
      unit: row.unit,
      unitPrice: roundMoney(row.unitPrice),
      totalValue: roundMoney(row.quantity * row.unitPrice),
      vendors: row.vendors,
    })),
  };
};
