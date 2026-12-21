import { jsonObjectFrom } from 'kysely/helpers/postgres';

import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetAllPatientsProps } from '../../get-all-patients';

export const getAllPatients = async (context: GetAllPatientsProps) => {
  const {
    ctx: { db, organizationId },
    input,
  } = context;

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  let query = db
    .selectFrom('Patient')
    .selectAll('Patient')
    .where('Patient.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Reservation')
          .select([
            'Reservation.createdAt',
            'Reservation.initialTreatmentId',
            'Reservation.id',
          ])
          .whereRef('Reservation.patientId', '=', 'Patient.id')
          .orderBy('Reservation.createdAt', 'desc')
          .limit(1),
      ).as('lastReservation'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.url'])
          .whereRef('File.id', '=', 'Patient.avatarId'),
      ).as('avatar'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Reservation as R')
          .innerJoin('Treatment', 'Treatment.id', 'R.initialTreatmentId')
          .select(['Treatment.name', 'Treatment.id'])
          .whereRef('R.patientId', '=', 'Patient.id')
          .orderBy('R.createdAt', 'desc')
          .limit(1),
      ).as('lastTreatment'),
    );

  if (input.isActive !== undefined) {
    query = query.where(
      'Patient.status',
      'in',
      input.isActive ? ['ACTIVE', 'NEW'] : ['INACTIVE'],
    );
  }

  if (input.search) {
    query = query.where((eb) => {
      const search = input.search?.toLowerCase();

      return eb.or([
        eb(db.fn('lower', ['firstName']), 'like', `%${search}%`),
        eb(db.fn('lower', ['lastName']), 'like', `%${search}%`),
        eb(db.fn('lower', ['email']), 'like', `%${search}%`),
        eb(db.fn('lower', ['phoneNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['address']), 'like', `%${search}%`),
      ]);
    });
  }

  if (input.orderBy) {
    const { field, direction } = input.orderBy;
    query = query.orderBy(field, direction);
  } else {
    query = query.orderBy('createdAt', 'desc');
  }

  if (input.perPage) {
    return executeWithOffsetPagination(query, {
      page: input.page || 1,
      perPage: input.perPage,
      excludeTotalCount: input.excludeTotalCount,
    });
  }

  const items = await query.execute();

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};
