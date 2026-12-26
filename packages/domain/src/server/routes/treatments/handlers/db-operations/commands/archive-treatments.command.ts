import type { DatabaseInstance } from '@/db';

export const archiveTreatmentsByIds = async (
  db: DatabaseInstance,
  organizationId: string | null,
  treatmentIds: string[],
) => {
  const qb = db.updateTable('Treatment').set({ isArchived: true });

  return qb
    .where('organizationId', '=', organizationId)
    .where('id', 'in', treatmentIds)
    .execute();
};
