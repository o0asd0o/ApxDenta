import type { AssetDetails } from '@repo/schemas';

import * as errors from '@/server/common/errors';

import type { Access } from '../queries/get-access.query';

export async function createAsset(
  { db, organizationId, userId, staffId }: Access,
  input: AssetDetails & { openingAmount: string },
) {
  return db
    .insertInto('Asset')
    .values({
      ...input,
      currentAmount: input.openingAmount,
      organizationId,
      userId,
      staffId,
    })
    .returning('id')
    .executeTakeFirstOrThrow();
}

export async function updateAsset(
  { db, organizationId }: Access,
  { id, ...changes }: { id: string } & (AssetDetails | { isActive: boolean }),
) {
  const row = await db
    .updateTable('Asset')
    .set({ ...changes, updatedAt: new Date() })
    .where('organizationId', '=', organizationId)
    .where('id', '=', id)
    .returning('id')
    .executeTakeFirst();

  if (!row) throw errors.notFound('Account');

  return row;
}
