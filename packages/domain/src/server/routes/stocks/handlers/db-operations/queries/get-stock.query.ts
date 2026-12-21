import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export const getStock = async (
  db: DatabaseInstance,
  { id, organizationId }: { id: string; organizationId: string },
) => {
  return db
    .selectFrom('Stock')
    .selectAll('Stock')
    .where('Stock.id', '=', id)
    .where('Stock.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.thumb', 'File.name'])
          .whereRef('File.id', '=', 'Stock.fileId'),
      ).as('file'),
    )
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('_VendorStock')
          .innerJoin('Vendor', 'Vendor.id', '_VendorStock.B')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.contactPerson',
            'Vendor.contactNumber',
            'Vendor.email',
            'Vendor.address',
          ])
          .whereRef('_VendorStock.A', '=', 'Stock.id')
          .where('Vendor.organizationId', '=', organizationId)
          .orderBy('Vendor.name', 'asc'),
      ).as('vendors'),
    )
    .executeTakeFirst();
};
