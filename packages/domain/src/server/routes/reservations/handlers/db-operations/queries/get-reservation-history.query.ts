import { sql } from 'kysely';

import type { DatabaseInstance, ReservationStatus } from '@/db';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { ReservationHistoryInput } from '../../get-reservation-history';
import { reservationListQuery } from './get-all-reservations.query';

export const getReservationHistory = async (
  db: DatabaseInstance,
  organizationId: string,
  input: ReservationHistoryInput,
  canViewBilling: boolean,
) => {
  const reservations = reservationListQuery(db, organizationId, canViewBilling);
  let query = reservations.where('Reservation.startTime', '<', input.until);

  if (input.from)
    query = query.where('Reservation.startTime', '>=', input.from);

  if (input.staffId)
    query = query.where('Reservation.staffId', '=', input.staffId);

  if (input.statuses?.length)
    query = query.where('Reservation.status', 'in', input.statuses);

  if (input.treatmentIds?.length)
    query = query.where(
      'Reservation.initialTreatmentId',
      'in',
      input.treatmentIds,
    );

  if (input.hasNotes) query = query.where('Reservation.note', '!=', '');

  if (input.timeOfDay?.length === 1) {
    const serverZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hour = sql<number>`extract(hour from ("Reservation"."startTime" at time zone ${serverZone}) at time zone ${input.timeZone})`;
    query = query.where(
      hour,
      input.timeOfDay[0] === 'morning' ? '<' : '>=',
      12,
    );
  }

  if (input.search) {
    const pattern = '%' + input.search.replace(/[\\%_]/g, '\\$&') + '%';
    query = query.where(({ exists, selectFrom, or }) =>
      or([
        exists(
          selectFrom('Patient')
            .select('id')
            .whereRef('id', '=', 'Reservation.patientId')
            .where(
              sql<string>`concat_ws(' ', "Patient"."firstName", "Patient"."lastName")`,
              'ilike',
              pattern,
            ),
        ),
        exists(
          selectFrom('Staff')
            .select('id')
            .whereRef('id', '=', 'Reservation.staffId')
            .where(
              sql<string>`concat_ws(' ', "Staff"."firstName", "Staff"."lastName")`,
              'ilike',
              pattern,
            ),
        ),
        exists(
          selectFrom('Treatment')
            .select('id')
            .whereRef('id', '=', 'Reservation.initialTreatmentId')
            .where('name', 'ilike', pattern),
        ),
      ]),
    );
  }

  const [page, groups, treatments] = await Promise.all([
    executeWithOffsetPagination(
      query
        .orderBy('Reservation.startTime', 'desc')
        .orderBy('Reservation.id', 'desc'),
      {
        page: input.page,
        perPage: input.perPage,
        excludeTotalCount: true,
      },
    ),
    query
      .clearSelect()
      .select('Reservation.status')
      .select((eb) => eb.fn.countAll().as('total'))
      .groupBy('Reservation.status')
      .execute(),
    db
      .selectFrom('Treatment')
      .select(['id', 'name'])
      .where('organizationId', '=', organizationId)
      .where(
        'id',
        'in',
        reservations.clearSelect().select('Reservation.initialTreatmentId'),
      )
      .orderBy('name')
      .execute(),
  ]);

  const summary: Record<ReservationStatus, number> = {
    PENDING: 0,
    ENCOUNTER: 0,
    DONE: 0,
    CANCELLED: 0,
    NO_SHOW: 0,
  };

  for (const group of groups) summary[group.status] = Number(group.total);
  const count = Object.values(summary).reduce((sum, value) => sum + value, 0);

  return { ...page, count, summary, treatments };
};
