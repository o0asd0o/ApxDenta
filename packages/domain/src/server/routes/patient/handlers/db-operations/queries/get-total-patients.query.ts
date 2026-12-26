import { sql } from 'kysely';

import type { GetTotalPatientsProps } from '../../get-total-patients';

type GetTotalPatientsQueryParams = GetTotalPatientsProps & {
  organizationId: string;
  staffId: string | null;
};

export const getTotalPatients = async (
  context: GetTotalPatientsQueryParams,
) => {
  const {
    ctx: { db },
    input: { isActive },
    organizationId,
    staffId,
  } = context;

  let query = db
    .selectFrom('Patient')
    .select(db.fn.countAll().as('count'))
    .where('Patient.organizationId', '=', organizationId);

  if (staffId) {
    query = query.where((eb) =>
      eb.exists(
        eb
          .selectFrom('Reservation')
          .select(sql`1`.as('one'))
          .whereRef('Reservation.patientId', '=', 'Patient.id')
          .where('Reservation.organizationId', '=', organizationId)
          .where('Reservation.staffId', '=', staffId)
          .where('Reservation.isArchived', '=', false),
      ),
    );
  }

  if (isActive !== undefined) {
    query = query.where(
      'Patient.status',
      'in',
      isActive ? ['ACTIVE', 'NEW'] : ['INACTIVE'],
    );
  }

  const result = await query.executeTakeFirst();

  return {
    count: Number(result?.count || 0),
  };
};
