import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { GetPatientParams } from '../../get-patient';

export const getPatientRecord = async ({
  ctx: { db, organizationId },
  input,
}: GetPatientParams) => {
  return db
    .selectFrom('Patient as p')
    .where('p.id', '=', input.patientId)
    .where('p.organizationId', '=', organizationId)
    .select('p.id')
    .select(({ selectFrom }) => [
      jsonArrayFrom(
        selectFrom('Reservation as r')
          .innerJoin('Staff as d', 'd.id', 'r.staffId')
          .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
          .whereRef('r.patientId', '=', 'p.id')
          .whereRef('r.organizationId', '=', 'p.organizationId')
          .whereRef('d.organizationId', '=', 'p.organizationId')
          .whereRef('t.organizationId', '=', 'p.organizationId')
          .where('r.isArchived', '=', false)
          .select([
            'r.id',
            'r.startTime',
            'r.endTime',
            'r.status',
            'r.note',
            'd.firstName',
            'd.lastName',
            't.name as treatment',
            't.id as treatmentId',
          ])
          .select((eb) =>
            jsonArrayFrom(
              eb
                .selectFrom('File')
                .whereRef('reservationId', '=', 'r.id')
                .select(['id', 'name', 'type', 'url'])
                .orderBy('id'),
            ).as('attachments'),
          )
          .orderBy('r.startTime', 'desc')
          .orderBy('r.id'),
      ).as('reservations'),
      jsonArrayFrom(
        selectFrom('MedicalCheckup as c')
          .leftJoin('Reservation as r', 'r.id', 'c.reservationId')
          .leftJoin('Staff as d', (join) =>
            join
              .onRef('d.id', '=', 'r.staffId')
              .onRef('d.organizationId', '=', 'r.organizationId'),
          )
          // Both references are optional. When present they must agree.
          .where((eb) =>
            eb.or([
              eb.and([
                eb('c.reservationId', 'is', null),
                eb('c.patientRefId', '=', eb.ref('p.id')),
              ]),
              eb.and([
                eb('r.organizationId', '=', eb.ref('p.organizationId')),
                eb('r.patientId', '=', eb.ref('p.id')),
                eb.or([
                  eb('c.patientRefId', 'is', null),
                  eb('c.patientRefId', '=', eb.ref('p.id')),
                ]),
              ]),
            ]),
          )
          .select([
            'c.id',
            'c.status',
            'c.createdAt',
            'c.updatedAt',
            'c.bloodPressureMm',
            'c.bloodPressureHg',
            'c.particularSickness',
            'c.allergies',
            'c.occlusi',
            'c.torusPalatinus',
            'c.torusMandibularis',
            'c.palatum',
            'c.diastema',
            'c.anomalous',
            'c.othersNotListed',
            'd.firstName',
            'd.lastName',
          ])
          .select((eb) => [
            jsonArrayFrom(
              eb
                .selectFrom('MedicalService as m')
                .innerJoin('Treatment as t', 't.id', 'm.treatmentId')
                .innerJoin('ToothCondition as f', 'f.id', 'm.toothConditionId')
                .whereRef('m.medicalCheckupId', '=', 'c.id')
                .whereRef('m.organizationId', '=', 'p.organizationId')
                .whereRef('t.organizationId', '=', 'p.organizationId')
                .select([
                  'm.id',
                  'm.toothNumber',
                  'm.note',
                  'm.status',
                  'm.unapprovedReason',
                  't.name as treatment',
                  'f.name as condition',
                ])
                .orderBy('m.id'),
            ).as('medical'),
            jsonArrayFrom(
              eb
                .selectFrom('CosmeticService as s')
                .innerJoin('Treatment as t', 't.id', 's.treatmentId')
                .whereRef('s.medicalCheckupId', '=', 'c.id')
                .whereRef('s.organizationId', '=', 'p.organizationId')
                .whereRef('t.organizationId', '=', 'p.organizationId')
                .select([
                  's.id',
                  's.condition',
                  's.maxilla',
                  's.mandible',
                  's.approved',
                  's.unapprovedReason',
                  't.name as treatment',
                ])
                .orderBy('s.id'),
            ).as('cosmetic'),
          ])
          .orderBy('c.createdAt', 'desc')
          .orderBy('c.id'),
      ).as('checkups'),
    ])
    .executeTakeFirst();
};
