import { executeWithOffsetPagination } from '@/server/utils/pagination';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { GetStocksParams } from '../../get-stocks';

export const getStocks = async ({ ctx, input }: GetStocksParams) => {
  const { db, organizationId } = ctx;

  let query = db
    .selectFrom('Stock')
    .selectAll('Stock')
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
        eb(db.fn('lower', ['Stock.category']), 'like', `%${search}%`),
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

  if (input.orderBy) {
    query = query.orderBy(
      `Stock.${input.orderBy.field}` as
        | 'Stock.name'
        | 'Stock.category'
        | 'Stock.quantity'
        | 'Stock.status'
        | 'Stock.createdAt'
        | 'Stock.updatedAt',
      input.orderBy.direction,
    );
  } else {
    query = query.orderBy('Stock.createdAt', 'desc');
  }

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
    excludeTotalCount: input.excludeTotalCount,
  });
};
