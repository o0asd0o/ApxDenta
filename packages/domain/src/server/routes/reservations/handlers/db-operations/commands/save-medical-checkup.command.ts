import type { MedicalCheckupInput } from '@repo/schemas';

import type { DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';

import { getCheckupContext } from '../queries/get-medical-checkup.query';
import { clearRecordDrafts } from './medical-record.command';

export const saveMedicalCheckup = (
  db: DatabaseInstance,
  organizationId: string,
  input: MedicalCheckupInput,
) =>
  db.transaction().execute(async (trx) => {
    const { expectedUpdatedAt, medicalServices, cosmeticServices, ...fields } =
      input;

    const { reservation, current, editable, treatments, conditions } =
      await getCheckupContext(trx, organizationId, input.reservationId, true);

    if (!editable)
      throw errors.invalid('Medical Checkup', 'This checkup is read-only.');

    if (current?.updatedAt.getTime() !== expectedUpdatedAt?.getTime()) {
      throw errors.invalid(
        'Medical Checkup',
        'The checkup changed. Reopen the reservation to reload it.',
      );
    }

    const categories = new Map(treatments.map((t) => [t.id, t.category]));

    if (
      medicalServices.some(
        (s) =>
          categories.get(s.treatmentId) !== 'MEDICAL_SERVICE' ||
          !conditions.some((c) => c.id === s.toothConditionId),
      ) ||
      cosmeticServices.some(
        (s) => categories.get(s.treatmentId) !== 'COSMETIC_SERVICE',
      )
    ) {
      throw errors.invalid(
        'Treatment Plan',
        'Check the selected conditions and assigned treatments.',
      );
    }

    const patientRefId = reservation.patientId;
    let medicalCheckupId: string;

    if (current) {
      medicalCheckupId = current.id;
      await clearRecordDrafts(trx, organizationId, current.id);
      await trx
        .updateTable('MedicalCheckup')
        .set({ ...fields, updatedAt: new Date() })
        .where('id', '=', current.id)
        .where('patientRefId', '=', patientRefId)
        .execute();
      await trx
        .deleteFrom('MedicalService')
        .where('medicalCheckupId', '=', current.id)
        .where('organizationId', '=', organizationId)
        .where('status', '=', 'PENDING')
        .execute();
      await trx
        .deleteFrom('CosmeticService')
        .where('medicalCheckupId', '=', current.id)
        .where('organizationId', '=', organizationId)
        .execute();
    } else {
      await trx
        .updateTable('MedicalCheckup')
        .set({ status: 'ARCHIVED', updatedAt: new Date() })
        .where('patientRefId', '=', patientRefId)
        .where('status', '=', 'LATEST')
        .execute();

      const created = await trx
        .insertInto('MedicalCheckup')
        .values({ ...fields, patientRefId, status: 'LATEST' })
        .returning('id')
        .executeTakeFirstOrThrow();

      medicalCheckupId = created.id;
    }

    const serviceFields = (s: {
      approved: boolean;
      unapprovedReason: string;
    }) => ({
      organizationId,
      medicalCheckupId,
      unapprovedReason: s.approved ? null : s.unapprovedReason || null,
    });

    if (medicalServices.length) {
      await trx
        .insertInto('MedicalService')
        .values(
          medicalServices.map((s) => ({
            ...s,
            ...serviceFields(s),
            status: 'PENDING' as const,
          })),
        )
        .execute();
    }

    if (cosmeticServices.length) {
      await trx
        .insertInto('CosmeticService')
        .values(cosmeticServices.map((s) => ({ ...s, ...serviceFields(s) })))
        .execute();
    }

    await trx
      .deleteFrom('MedicalCheckupDraft')
      .where('organizationId', '=', organizationId)
      .where('reservationId', '=', input.reservationId)
      .execute();

    return { id: medicalCheckupId };
  });
