import type { SaveCheckupDraftInput } from '@repo/schemas';

import type { DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';

export function saveCheckupDraft(
  db: DatabaseInstance,
  organizationId: string,
  userId: string,
  { reservationId, expectedUpdatedAt, progress }: SaveCheckupDraftInput,
) {
  return db.transaction().execute(async (trx) => {
    const visit = await trx
      .selectFrom('Reservation')
      .innerJoin('Patient', 'Patient.id', 'Reservation.patientId')
      .innerJoin('Staff', 'Staff.id', 'Reservation.staffId')
      .select(['Reservation.patientId', 'Reservation.status'])
      .where('Reservation.id', '=', reservationId)
      .where('Reservation.isArchived', '=', false)
      .where('Reservation.organizationId', '=', organizationId)
      .where('Patient.organizationId', '=', organizationId)
      .where('Staff.organizationId', '=', organizationId)
      .forUpdate('Reservation')
      .executeTakeFirst();

    if (!visit) throw errors.notFound('Reservation');

    const current = await trx
      .selectFrom('MedicalCheckup')
      .where('reservationId', '=', reservationId)
      .where('patientRefId', '=', visit.patientId)
      .select(['updatedAt', 'status', 'recordedAt'])
      .select((eb) =>
        eb
          .exists(
            eb
              .selectFrom('MedicalService')
              .select('id')
              .whereRef('medicalCheckupId', '=', 'MedicalCheckup.id')
              .where('organizationId', '=', organizationId)
              .where('status', '!=', 'PENDING'),
          )
          .as('completed'),
      )
      .orderBy('createdAt', 'desc')
      .orderBy('id')
      .executeTakeFirst();

    if (
      (visit.status !== 'PENDING' && visit.status !== 'ENCOUNTER') ||
      (current &&
        (current.status !== 'LATEST' ||
          current.recordedAt ||
          current.completed)) ||
      current?.updatedAt.getTime() !== expectedUpdatedAt?.getTime()
    ) {
      throw errors.invalid(
        'Medical Checkup',
        'Checkup changed or is read-only. Reopen the reservation.',
      );
    }

    await trx
      .insertInto('MedicalCheckupDraft')
      .values({ organizationId, reservationId, userId, progress })
      .onConflict((oc) =>
        oc
          .columns(['reservationId', 'userId'])
          .doUpdateSet({ progress })
          .where('MedicalCheckupDraft.organizationId', '=', organizationId),
      )
      .execute();
  });
}
