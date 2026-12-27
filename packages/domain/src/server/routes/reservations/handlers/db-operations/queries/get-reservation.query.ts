import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

type GetReservationByIdParams = {
  db: DatabaseInstance;
  organizationId: string;
  reservationId: string;
};

export const getReservationById = async ({
  db,
  organizationId,
  reservationId,
}: GetReservationByIdParams) => {
  return db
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
    .where('Reservation.id', '=', reservationId)
    .where('Reservation.organizationId', '=', organizationId)
    .where('Reservation.isArchived', '=', false)
    .executeTakeFirst();
};

export function lockReservation(
  db: DatabaseInstance,
  organizationId: string,
  id: string,
) {
  return db
    .selectFrom('Reservation')
    .select(['staffId', 'startTime', 'endTime'])
    .where('id', '=', id)
    .where('organizationId', '=', organizationId)
    .where('isArchived', '=', false)
    .forUpdate()
    .executeTakeFirst();
}
