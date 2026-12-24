import type { EquipmentPurchaseFilters } from '@repo/schemas';
import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getEquipmentPurchases(
  { db, organizationId }: Access,
  input: EquipmentPurchaseFilters,
) {
  let query = db
    .selectFrom('Peripheral')
    .where('Peripheral.organizationId', '=', organizationId)
    .where('Peripheral.isActive', '=', true)
    .select([
      'Peripheral.id',
      'Peripheral.name',
      'Peripheral.sku',
      'Peripheral.category',
      'Peripheral.invoiceNumber',
      'Peripheral.purchaseDate',
      'Peripheral.price',
      'Peripheral.quantity',
      'Peripheral.paidAt',
      'Peripheral.assetId',
      'Peripheral.paymentReference',
      'Peripheral.createdAt',
      sql<number>`round("Peripheral"."price"::numeric, 2) * "Peripheral"."quantity"`.as(
        'totalCost',
      ),
    ])
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select(['Asset.id', 'Asset.name', 'Asset.color', 'Asset.icon'])
          .whereRef('Asset.id', '=', 'Peripheral.assetId')
          .where('Asset.organizationId', '=', organizationId),
      ).as('account'),
    )
    .select((eb) =>
      eb
        .selectFrom('File')
        .select('File.url')
        .whereRef('File.id', '=', 'Peripheral.fileId')
        .as('imageUrl'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.name', 'File.type'])
          .whereRef('File.id', '=', 'Peripheral.attachmentId'),
      ).as('attachment'),
    )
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
          .whereRef('Vendor.id', '=', 'Peripheral.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Peripheral.name']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Peripheral.sku']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Peripheral.invoiceNumber']), 'like', `%${search}%`),
        eb.exists(
          eb
            .selectFrom('Vendor')
            .select('Vendor.id')
            .whereRef('Vendor.id', '=', 'Peripheral.vendorId')
            .where('Vendor.organizationId', '=', organizationId)
            .where(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        ),
      ]),
    );
  }

  if (input.categoryIn?.length) {
    query = query.where('Peripheral.category', 'in', input.categoryIn);
  }

  if (input.paymentState === 'PAID') {
    query = query.where('Peripheral.paidAt', 'is not', null);
  } else if (input.paymentState === 'UNPAID') {
    query = query.where('Peripheral.paidAt', 'is', null);
  }

  if (input.vendorId) {
    query = query.where('Peripheral.vendorId', '=', input.vendorId);
  }

  if (input.orderBy?.field === 'totalCost') {
    query = query.orderBy(
      sql`round("Peripheral"."price"::numeric, 2) * "Peripheral"."quantity"`,
      input.orderBy.direction,
    );
  } else if (input.orderBy?.field === 'vendor') {
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('Vendor')
          .select('Vendor.name')
          .whereRef('Vendor.id', '=', 'Peripheral.vendorId'),
      input.orderBy.direction,
    );
  } else if (input.orderBy) {
    query = query.orderBy(
      `Peripheral.${input.orderBy.field}`,
      input.orderBy.direction,
    );
  } else {
    query = query
      .orderBy('Peripheral.purchaseDate', 'desc')
      .orderBy('Peripheral.createdAt', 'desc');
  }

  query = query.orderBy('Peripheral.id', 'desc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
