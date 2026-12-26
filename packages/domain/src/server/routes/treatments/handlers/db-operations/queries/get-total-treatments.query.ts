import type { DatabaseInstance } from '@/db';

export const getAllTreatmentCount = async (
  db: DatabaseInstance,
  orgId: string,
  status?: 'ACTIVE' | 'INACTIVE',
  assignedStaffId?: string,
) => {
  let query = db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', orgId)
    .where('Treatment.isArchived', '=', false)
    .select((eb) => eb.fn.countAll().as('count'));

  if (status === 'ACTIVE') {
    query = query.where('status', '!=', 'INACTIVE');
  }

  if (status === 'INACTIVE') {
    query = query.where('status', '=', 'INACTIVE');
  }

  if (assignedStaffId) {
    query = query.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_StaffAssignedTreatment')
          .innerJoin('Staff', 'Staff.id', '_StaffAssignedTreatment.A')
          .select('_StaffAssignedTreatment.A')
          .whereRef('_StaffAssignedTreatment.B', '=', 'Treatment.id')
          .where('_StaffAssignedTreatment.A', '=', assignedStaffId)
          .where('Staff.organizationId', '=', orgId),
      ),
    );
  }

  return query
    .executeTakeFirstOrThrow()
    .then((result) => Number(result.count || 0));
};
