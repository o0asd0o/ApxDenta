import type { DatabaseInstance } from '@/db';

type AnyDb = DatabaseInstance;

export const archivePeripheralProduct = async (
  db: AnyDb,
  params: { id: string; organizationId: string },
) => {
  return db
    .updateTable('Peripheral')
    .set({ isActive: false, updatedAt: new Date() })
    .where('Peripheral.id', '=', params.id)
    .where('Peripheral.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirst();
};

export const archivePeripheralProducts = async (
  db: AnyDb,
  params: { ids: string[]; organizationId: string },
) => {
  if (params.ids.length === 0) {
    return [];
  }

  return db
    .updateTable('Peripheral')
    .set({ isActive: false, updatedAt: new Date() })
    .where('Peripheral.id', 'in', params.ids)
    .where('Peripheral.organizationId', '=', params.organizationId)
    .returningAll()
    .execute();
};
