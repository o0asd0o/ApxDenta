import type { DatabaseInstance } from '@/db';

type AnyDb = DatabaseInstance;

/**
 * Archives (deactivates) a single peripheral unit. Assignments and history
 * are preserved; the unit just stops showing in default active lists.
 */
export const archivePeripheralUnit = async (
  db: AnyDb,
  params: { id: string; organizationId: string },
) => {
  return db
    .updateTable('PeripheralUnit')
    .set({ isActive: false, updatedAt: new Date() })
    .where('PeripheralUnit.id', '=', params.id)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirst();
};

/**
 * Archives a batch of peripheral units. The unit row is the only side
 * effect; assignments are preserved.
 */
export const archivePeripheralUnits = async (
  db: AnyDb,
  params: { ids: string[]; organizationId: string },
) => {
  if (params.ids.length === 0) {
    return [];
  }
  return db
    .updateTable('PeripheralUnit')
    .set({ isActive: false, updatedAt: new Date() })
    .where('PeripheralUnit.id', 'in', params.ids)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .returningAll()
    .execute();
};
