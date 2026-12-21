import { sql } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetStocksParams } from '../../get-stocks';

export const getStocks = async ({ ctx, input }: GetStocksParams) => {
  const { db, organizationId } = ctx;

  let query = db
    .selectFrom('Stock')
    .selectAll('Stock')
    .select((eb) =>
      eb
        .selectFrom('File')
        .select('url')
        .whereRef('File.id', '=', 'Stock.fileId')
        .as('imageUrl'),
    )
    .where('Stock.organizationId', '=', organizationId)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('_VendorStock')
          .innerJoin('Vendor', 'Vendor.id', '_VendorStock.B')
          .select(['Vendor.id', 'Vendor.name', 'Vendor.shortName'])
          .whereRef('_VendorStock.A', '=', 'Stock.id')
          .where('Vendor.organizationId', '=', organizationId)
          .orderBy('Vendor.name', 'asc'),
      ).as('vendors'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Stock.name']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Stock.sku']), 'like', `%${search}%`),
        eb(
          sql<string>`lower(replace("Stock"."category"::text, '_', ' '))`,
          'like',
          `%${search.replaceAll('_', ' ')}%`,
        ),
      ]),
    );
  }

  if (input.categoryIn?.length) {
    query = query.where('Stock.category', 'in', input.categoryIn);
  }

  if (input.statusIn?.length) {
    query = query.where('Stock.status', 'in', input.statusIn);
  }

  if (input.vendorId) {
    const vendorId = input.vendorId;
    query = query.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_VendorStock')
          .select('_VendorStock.A')
          .whereRef('_VendorStock.A', '=', 'Stock.id')
          .where('_VendorStock.B', '=', vendorId),
      ),
    );
  }

  const sort = input.orderBy;

  if (sort?.field === 'assetValue') {
    query = query.orderBy(
      sql`"Stock"."quantity" * "Stock"."unitPrice"`,
      sort.direction,
    );
  } else if (sort?.field === 'vendor') {
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('_VendorStock')
          .innerJoin('Vendor', 'Vendor.id', '_VendorStock.B')
          .select('Vendor.name')
          .whereRef('_VendorStock.A', '=', 'Stock.id')
          .where('Vendor.organizationId', '=', organizationId)
          .orderBy('Vendor.name')
          .limit(1),
      sort.direction,
    );
  } else if (sort) {
    query = query.orderBy(sort.field, sort.direction);
  } else {
    query = query.orderBy('Stock.createdAt', 'desc');
  }

  query = query.orderBy('Stock.id');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
    excludeTotalCount: input.excludeTotalCount,
  });
};
