import type { DatabaseInstance } from '@/db';

type AnyDb = DatabaseInstance;

/**
 * Archives (deactivates) a peripheral product. Units remain in the table
 * unchanged; the display layer derives `ARCHIVED` from `isActive=false` on
 * the product row and propagates that into unit displays.
 */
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

/**
 * Archives (deactivates) a batch of peripheral products. Returns the
 * updated rows.
 */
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
