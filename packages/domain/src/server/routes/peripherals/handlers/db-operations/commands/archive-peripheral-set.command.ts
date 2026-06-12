import type { DatabaseInstance } from '@/db';

type AnyDb = DatabaseInstance;

export const archivePeripheralSet = async (
  db: AnyDb,
  params: { id: string; organizationId: string },
) => {
  return db
    .updateTable('PeripheralSet')
    .set({ isActive: false, updatedAt: new Date() })
    .where('PeripheralSet.id', '=', params.id)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirst();
};

export const archivePeripheralSets = async (
  db: AnyDb,
  params: { ids: string[]; organizationId: string },
) => {
  if (params.ids.length === 0) {
    return [];
  }

  return db
    .updateTable('PeripheralSet')
    .set({ isActive: false, updatedAt: new Date() })
    .where('PeripheralSet.id', 'in', params.ids)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .returningAll()
    .execute();
};
