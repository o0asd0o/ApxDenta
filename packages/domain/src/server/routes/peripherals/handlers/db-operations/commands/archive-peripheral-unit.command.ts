import type { DatabaseInstance } from '@/db';

type AnyDb = DatabaseInstance;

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
