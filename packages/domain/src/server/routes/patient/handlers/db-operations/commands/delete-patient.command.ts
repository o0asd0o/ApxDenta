import type { DatabaseInstance } from '@/db';

export const deletePatients = async (
  db: DatabaseInstance,
  organizationId: string | null,
  patientIds: string[],
) => {
  await db
    .deleteFrom('Patient')
    .where('organizationId', '=', organizationId)
    .where('id', 'in', patientIds)
    .execute();
};
