import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetAllReservationsParams } from '../../get-all-reservations';

export const reservationListQuery = (
  db: DatabaseInstance,
  organizationId: string | null,
  canViewBilling: boolean,
) =>
  db
    .selectFrom('Reservation')
    .select([
      'Reservation.id',
      'Reservation.startTime',
      'Reservation.endTime',
      'Reservation.duration',
      'Reservation.confirmedAt',
      'Reservation.status',
      'Reservation.note',
      'Reservation.peripheralSetId',
    ])
    .select((eb) => [
      eb
        .exists(
          eb
            .selectFrom('MedicalCheckup')
            .select('id')
            .whereRef('reservationId', '=', 'Reservation.id')
            .where('recordedAt', 'is not', null),
        )
        .$castTo<boolean>()
        .as('hasMedicalRecord'),
    ])
    .$if(canViewBilling, (q) =>
      q.select((eb) => [
        eb
          .exists(
            eb
              .selectFrom('Bill')
              .select('id')
              .whereRef('reservationId', '=', 'Reservation.id')
              .where('status', '=', 'UNPAID'),
          )
          .$castTo<boolean>()
          .as('hasUnpaidBill'),
        eb
          .exists(
            eb
              .selectFrom('Bill')
              .select('id')
              .whereRef('reservationId', '=', 'Reservation.id')
              .where('status', '=', 'PAID'),
          )
          .$castTo<boolean>()
          .as('hasPaidBill'),
      ]),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Staff')
          .select([
            'Staff.id',
            'Staff.firstName',
            'Staff.lastName',
            'Staff.position',
          ])
          .select((staffEb) =>
            staffEb
              .selectFrom('File')
              .select('File.url')
              .whereRef('File.id', '=', 'Staff.avatarId')
              .as('avatar'),
          )
          .whereRef('Staff.id', '=', 'Reservation.staffId'),
      ).as('doctor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Patient')
          .select(['Patient.id'])
          .select((patientEb) =>
            patientEb
              .fn<string>('concat', [
                patientEb.ref('Patient.firstName'),
                sql<string>`' '`,
                patientEb.ref('Patient.lastName'),
              ])
              .as('name'),
          )
          .select((patientEb) =>
            patientEb
              .selectFrom('File')
              .select('File.url')
              .whereRef('File.id', '=', 'Patient.avatarId')
              .as('avatar'),
          )
          .whereRef('Patient.id', '=', 'Reservation.patientId'),
      ).as('patient'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Treatment')
          .select(['Treatment.id', 'Treatment.name'])
          .whereRef('Treatment.id', '=', 'Reservation.initialTreatmentId'),
      ).as('treatment'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('PeripheralSet')
          .select([
            'PeripheralSet.id',
            'PeripheralSet.name',
            'PeripheralSet.description',
            'PeripheralSet.isActive',
          ])
          .whereRef('PeripheralSet.id', '=', 'Reservation.peripheralSetId'),
      ).as('peripheralSet'),
    )
    .where('Reservation.organizationId', '=', organizationId)
    .where('Reservation.isArchived', '=', false);

export const getAllReservations = async ({
  ctx: { db, organizationId, viewer },
  input,
}: GetAllReservationsParams) => {
  let query = reservationListQuery(
    db,
    organizationId,
    viewer?.permissions.billing ?? false,
  );

  if (input.staffId) {
    query = query.where('Reservation.staffId', '=', input.staffId);
  }

  if (input.patientId) {
    query = query.where('Reservation.patientId', '=', input.patientId);
  }

  if (input.status) {
    query = query.where('Reservation.status', '=', input.status);
  }

  if (input.from) {
    query = query.where(
      'Reservation.endTime',
      '>=',
      sql<Date>`cast(${input.from} as timestamp)`,
    );
  }

  if (input.to) {
    query = query.where(
      'Reservation.startTime',
      '<=',
      sql<Date>`cast(${input.to} as timestamp)`,
    );
  }

  query = query.orderBy('Reservation.startTime', 'asc');

  if (input.perPage) {
    return executeWithOffsetPagination(query, {
      page: input.page || 1,
      perPage: input.perPage,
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
