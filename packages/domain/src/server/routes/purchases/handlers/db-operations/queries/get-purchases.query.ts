import type { PurchaseListFilters } from '@repo/schemas';
import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getPurchases(
  { db, organizationId }: Access,
  input: PurchaseListFilters,
) {
  let query = db
    .selectFrom('Purchase')
    .selectAll('Purchase')
    .where('Purchase.organizationId', '=', organizationId)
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
          .whereRef('Vendor.id', '=', 'Purchase.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select(['Asset.id', 'Asset.name', 'Asset.color', 'Asset.icon'])
          .whereRef('Asset.id', '=', 'Purchase.assetId')
          .where('Asset.organizationId', '=', organizationId),
      ).as('account'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.name', 'File.type'])
          .whereRef('File.id', '=', 'Purchase.attachmentId'),
      ).as('attachment'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Purchase.purchaseNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Purchase.title']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Purchase.invoiceNumber']), 'like', `%${search}%`),
        eb.exists(
          eb
            .selectFrom('Vendor')
            .select('Vendor.id')
            .whereRef('Vendor.id', '=', 'Purchase.vendorId')
            .where('Vendor.organizationId', '=', organizationId)
            .where(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        ),
      ]),
    );
  }

  if (input.categoryIn?.length) {
    query = query.where('Purchase.category', 'in', input.categoryIn);
  }

  if (input.statusIn?.length) {
    query = query.where('Purchase.status', 'in', input.statusIn);
  }

  if (input.vendorId) {
    query = query.where('Purchase.vendorId', '=', input.vendorId);
  }

  if (input.orderBy?.field === 'amount') {
    query = query.orderBy(sql`"Purchase"."amount"`, input.orderBy.direction);
  } else if (input.orderBy) {
    query = query.orderBy(
      `Purchase.${input.orderBy.field}`,
      input.orderBy.direction,
    );
  } else {
    query = query
      .orderBy('Purchase.purchaseDate', 'desc')
      .orderBy('Purchase.createdAt', 'desc');
  }

  query = query.orderBy('Purchase.id', 'desc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
