import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { TrpcContextSession } from '@/server/types';

export function bookingDoctors(
  { db, organizationId }: TrpcContextSession,
  history: boolean,
) {
  return db
    .selectFrom('Staff')
    .where('Staff.organizationId', '=', organizationId)
    .where('isArchived', '=', false)
    .where('type', '=', 'DOCTOR')
    .$if(!history, (query) => query.where('Staff.status', '=', 'ACTIVE'))
    .select(['Staff.id', 'firstName', 'lastName', 'position', 'status'])
    .select((eb) => [
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select('url')
          .whereRef('File.id', '=', 'Staff.avatarId'),
      ).as('avatar'),
      jsonObjectFrom(
        eb
          .selectFrom('SpecialistsRecord')
          .select('title')
          .whereRef('SpecialistsRecord.id', '=', 'Staff.specialistsRecordId'),
      ).as('specialistRecord'),
      jsonArrayFrom(
        eb
          .selectFrom('_StaffAssignedTreatment')
          .innerJoin('Treatment', 'Treatment.id', '_StaffAssignedTreatment.B')
          .whereRef('_StaffAssignedTreatment.A', '=', 'Staff.id')
          .where('Treatment.organizationId', '=', organizationId)
          .select(['Treatment.id', 'Treatment.name']),
      ).as('assignedServices'),
    ])
    .orderBy('Staff.createdAt', 'desc')
    .execute();
}
