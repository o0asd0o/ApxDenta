import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import { notFound } from '@/server/common/errors';

type AnyDb = DatabaseInstance | Transaction<DB>;

export const unassignPeripheralUnit = async (
  db: AnyDb,
  params: { unitId: string; organizationId: string },
) => {
  const existing = await db
    .selectFrom('PeripheralUnit')
    .selectAll()
    .where('PeripheralUnit.id', '=', params.unitId)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .executeTakeFirst();

  if (!existing) {
    throw notFound('PeripheralUnit', { id: params.unitId });
  }

  return db
    .updateTable('PeripheralUnit')
    .set({ peripheralSetId: null, updatedAt: new Date() })
    .where('PeripheralUnit.id', '=', params.unitId)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirstOrThrow();
};
