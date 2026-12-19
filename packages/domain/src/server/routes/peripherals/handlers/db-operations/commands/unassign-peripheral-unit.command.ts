import { notFound } from '@/server/common/errors';
import type { DatabaseInstance, DB } from '@/db';
import type { Transaction } from 'kysely';

type AnyDb = DatabaseInstance | Transaction<DB>;

/**
 * Removes a unit's assignment to a peripheral set. The unit itself is not
 * archived; only its `peripheralSetId` is nulled. This is the inverse of
 * `assignPeripheralUnitToSet` and must NEVER touch `isActive` or
 * `lifecycleStatus`.
 */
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
