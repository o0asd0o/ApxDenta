import type { CreateStock } from '@repo/schemas';
import type { Transaction } from 'kysely';

import type { DB } from '@/db/prisma/out/types';
import * as errors from '@/server/common/errors';

export const insertStock = async (
  trx: Transaction<DB>,
  params: CreateStock & { organizationId: string },
) => {
  if (params.vendorIds.length > 0) {
    const vendors = await trx
      .selectFrom('Vendor')
      .select('Vendor.id')
      .where('Vendor.organizationId', '=', params.organizationId)
      .where('Vendor.id', 'in', params.vendorIds)
      .execute();

    if (vendors.length !== params.vendorIds.length) {
      throw errors.badRequest(
        'vendorNotFound',
        'Vendor must belong to organization',
      );
    }
  }

  const created = await trx
    .insertInto('Stock')
    .values({
      name: params.name,
      category: params.category,
      sku: params.sku,
      quantity: params.quantity,
      status: params.status,
      unit: params.unit ?? null,
      unitPrice: params.unitPrice,
      fileId: params.fileId ?? null,
      organizationId: params.organizationId,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  if (params.vendorIds.length > 0) {
    await trx
      .insertInto('_VendorStock')
      .values(
        params.vendorIds.map((vendorId) => ({ A: created.id, B: vendorId })),
      )
      .execute();
  }

  return created;
};
