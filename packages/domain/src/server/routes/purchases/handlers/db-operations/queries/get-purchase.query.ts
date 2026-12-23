import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export async function getPurchaseById(
  db: DatabaseInstance,
  params: { id: string; organizationId: string },
) {
  const { id, organizationId } = params;

  return db
    .selectFrom('Purchase')
    .leftJoin('user as u', 'u.id', 'Purchase.userId')
    .leftJoin('Staff as s', (join) =>
      join
        .onRef('s.id', '=', 'Purchase.staffId')
        .on('s.organizationId', '=', organizationId),
    )
    .selectAll('Purchase')
    .select(
      sql<
        string | null
      >`coalesce(u.name, nullif(concat_ws(' ', s."firstName", s."lastName"), ''))`.as(
        'actorName',
      ),
    )
    .where('Purchase.id', '=', id)
    .where('Purchase.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.contactPerson',
            'Vendor.contactNumber',
            'Vendor.email',
            'Vendor.address',
          ])
          .whereRef('Vendor.id', '=', 'Purchase.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select([
            'Asset.id',
            'Asset.name',
            'Asset.color',
            'Asset.icon',
            'Asset.isActive',
          ])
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
    )
    .executeTakeFirst();
}
