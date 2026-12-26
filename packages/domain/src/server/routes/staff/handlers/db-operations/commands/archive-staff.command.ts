import type { DatabaseInstance } from '@/db';

export const archiveStaffByIds = async (
  db: DatabaseInstance,
  organizationId: string | null,
  staffIds: string[],
) => {
  const qb = db.updateTable('Staff').set({ isArchived: true });

  return qb
    .where('organizationId', '=', organizationId)
    .where('id', 'in', staffIds)
    .execute();
};
