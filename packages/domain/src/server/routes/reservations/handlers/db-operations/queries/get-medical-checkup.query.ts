import {
  checkupProgressSchema,
  recordProgressSchema,
  medicalRecordSchema,
  type MedicalRecordData,
} from '@repo/schemas';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type {
  Bill,
  CosmeticService,
  DatabaseInstance,
  MedicalCheckup,
  MedicalService,
  Patient,
  Reservation,
  Selectable,
  ToothCondition,
  Treatment,
  TreatmentVisit,
} from '@/db';
import * as errors from '@/server/common/errors';

type CheckupContext = {
  reservation: Pick<
    Selectable<Reservation>,
    'staffId' | 'patientId' | 'status' | 'startTime' | 'note'
  > &
    Pick<
      Selectable<Patient>,
      | 'firstName'
      | 'lastName'
      | 'age'
      | 'gender'
      | 'phoneNumber'
      | 'email'
      | 'address'
      | 'lastDentalVisit'
      | 'dentalCareStart'
      | 'washTeethFrequency'
      | 'oralHygieneDuration'
      | 'changeToothBrushFrequency'
      | 'usingMouthWash'
      | 'usingDentalFloss'
    >;
  bills: Pick<Selectable<Bill>, 'id' | 'status' | 'billType' | 'amount'>[];
  dentist: { firstName: string; lastName: string };
  current:
    | (Omit<Selectable<MedicalCheckup>, 'record'> & {
        record: MedicalRecordData | null;
        medicalServices: (Omit<
          Selectable<MedicalService>,
          'organizationId' | 'medicalCheckupId'
        > & { name: string })[];
        cosmeticServices: (Omit<
          Selectable<CosmeticService>,
          'organizationId' | 'medicalCheckupId'
        > & { name: string })[];
      })
    | undefined;
  history:
    | Pick<
        Selectable<MedicalCheckup>,
        | 'id'
        | 'particularSickness'
        | 'allergies'
        | 'occlusi'
        | 'torusPalatinus'
        | 'torusMandibularis'
        | 'palatum'
        | 'diastema'
        | 'anomalous'
        | 'othersNotListed'
      >
    | undefined;
  toothHistory: (Pick<
    Selectable<MedicalService>,
    | 'id'
    | 'medicalCheckupId'
    | 'toothNumber'
    | 'toothConditionId'
    | 'treatmentId'
    | 'note'
    | 'status'
    | 'unapprovedReason'
  > & { name: string; firstName: string; lastName: string; startTime: Date })[];
  treatments: (Pick<
    Selectable<Treatment>,
    'id' | 'name' | 'category' | 'visitType'
  > & {
    visits: (Pick<
      Selectable<TreatmentVisit>,
      'sequence' | 'gracePeriod' | 'gracePeriodUnit'
    > & { name: string })[];
  })[];
  conditions: Selectable<ToothCondition>[];
  editable: boolean;
};

export async function getCheckupDraft(
  db: DatabaseInstance,
  organizationId: string,
  reservationId: string,
  userId: string,
) {
  const row = await db
    .selectFrom('MedicalCheckupDraft')
    .select('progress')
    .where('organizationId', '=', organizationId)
    .where('reservationId', '=', reservationId)
    .where('userId', '=', userId)
    .executeTakeFirst();

  return row && checkupProgressSchema.parse(row.progress);
}

export async function getRecordDraft(
  db: DatabaseInstance,
  organizationId: string,
  checkupId: string,
  userId: string,
) {
  const row = await db
    .selectFrom('MedicalRecordDraft')
    .select('progress')
    .where('organizationId', '=', organizationId)
    .where('checkupId', '=', checkupId)
    .where('userId', '=', userId)
    .executeTakeFirst();

  return row && recordProgressSchema.parse(row.progress);
}

export async function getCheckupContext(
  db: DatabaseInstance,
  organizationId: string,
  reservationId: string,
  lock = false,
  includeBills = true,
): Promise<CheckupContext> {
  let query = db
    .selectFrom('Reservation')
    .innerJoin('Patient', 'Patient.id', 'Reservation.patientId')
    .innerJoin('Staff', 'Staff.id', 'Reservation.staffId')
    .where('Staff.organizationId', '=', organizationId)
    .where('Reservation.id', '=', reservationId)
    .where('Reservation.organizationId', '=', organizationId)
    .where('Patient.organizationId', '=', organizationId)
    .where('Reservation.isArchived', '=', false)
    .select([
      'Reservation.staffId',
      'Reservation.startTime',
      'Staff.firstName as dentistFirstName',
      'Staff.lastName as dentistLastName',
      'Reservation.patientId',
      'Reservation.status',
      'Patient.firstName',
      'Patient.lastName',
      'Reservation.note',
      'Patient.age',
      'Patient.gender',
      'Patient.phoneNumber',
      'Patient.email',
      'Patient.address',
      'Patient.lastDentalVisit',
      'Patient.dentalCareStart',
      'Patient.washTeethFrequency',
      'Patient.oralHygieneDuration',
      'Patient.changeToothBrushFrequency',
      'Patient.usingMouthWash',
      'Patient.usingDentalFloss',
    ]);

  if (lock) query = query.forUpdate(['Patient', 'Reservation']);
  const row = await query.executeTakeFirst();

  if (!row) throw errors.notFound('Reservation');
  const { dentistFirstName, dentistLastName, ...reservation } = row;
  const dentist = { firstName: dentistFirstName, lastName: dentistLastName };

  const bills =
    lock || !includeBills
      ? []
      : await db
          .selectFrom('Bill')
          .select(['id', 'status', 'billType', 'amount'])
          .where('reservationId', '=', reservationId)
          .orderBy('id', 'desc')
          .execute();

  const checkups = db
    .selectFrom('MedicalCheckup')
    .where('patientRefId', '=', reservation.patientId)
    .orderBy('createdAt', 'desc')
    .orderBy('id');

  const saved = await checkups
    .where('reservationId', '=', reservationId)
    .selectAll()
    .select((eb) => [
      jsonArrayFrom(
        eb
          .selectFrom('MedicalService')
          .innerJoin('Treatment', 'Treatment.id', 'MedicalService.treatmentId')
          .whereRef('medicalCheckupId', '=', 'MedicalCheckup.id')
          .where('MedicalService.organizationId', '=', organizationId)
          .where('Treatment.organizationId', '=', organizationId)
          .select([
            'MedicalService.id',
            'toothNumber',
            'toothConditionId',
            'treatmentId',
            'note',
            'approved',
            'unapprovedReason',
            'MedicalService.status',
            'Treatment.name',
          ])
          .orderBy('toothNumber'),
      ).as('medicalServices'),
      jsonArrayFrom(
        eb
          .selectFrom('CosmeticService')
          .innerJoin('Treatment', 'Treatment.id', 'CosmeticService.treatmentId')
          .whereRef('medicalCheckupId', '=', 'MedicalCheckup.id')
          .where('CosmeticService.organizationId', '=', organizationId)
          .where('Treatment.organizationId', '=', organizationId)
          .select([
            'CosmeticService.id',
            'condition',
            'maxilla',
            'mandible',
            'treatmentId',
            'approved',
            'unapprovedReason',
            'Treatment.name',
          ])
          .orderBy('Treatment.name')
          .orderBy('CosmeticService.id'),
      ).as('cosmeticServices'),
    ])
    .executeTakeFirst();

  const current = saved && {
    ...saved,
    record: saved.record ? medicalRecordSchema.parse(saved.record) : null,
  };

  const editable =
    (reservation.status === 'PENDING' || reservation.status === 'ENCOUNTER') &&
    (!current ||
      (current.status === 'LATEST' &&
        !current.recordedAt &&
        current.medicalServices.every((s) => s.status === 'PENDING')));

  const history =
    lock || !editable
      ? undefined
      : await checkups
          .where('status', '=', current ? 'ARCHIVED' : 'LATEST')
          .where('reservationId', '!=', reservationId)
          .where(
            'reservationId',
            'in',
            db
              .selectFrom('Reservation')
              .where('organizationId', '=', organizationId)
              .where('patientId', '=', reservation.patientId)
              .where('isArchived', '=', false)
              .select('id'),
          )
          .select([
            'id',
            'particularSickness',
            'allergies',
            'occlusi',
            'torusPalatinus',
            'torusMandibularis',
            'palatum',
            'diastema',
            'anomalous',
            'othersNotListed',
          ])
          .executeTakeFirst();

  const toothHistory =
    lock || !editable
      ? []
      : await db
          .selectFrom('MedicalService as service')
          .innerJoin(
            'MedicalCheckup as checkup',
            'checkup.id',
            'service.medicalCheckupId',
          )
          .innerJoin(
            'Reservation as visit',
            'visit.id',
            'checkup.reservationId',
          )
          .innerJoin('Staff as doctor', 'doctor.id', 'visit.staffId')
          .innerJoin(
            'Treatment as treatment',
            'treatment.id',
            'service.treatmentId',
          )
          .where('service.organizationId', '=', organizationId)
          .where('visit.organizationId', '=', organizationId)
          .where('doctor.organizationId', '=', organizationId)
          .where('treatment.organizationId', '=', organizationId)
          .where('visit.isArchived', '=', false)
          .where('visit.id', '!=', reservationId)
          .where('visit.patientId', '=', reservation.patientId)
          .where('checkup.patientRefId', '=', reservation.patientId)
          .where('service.toothNumber', 'is not', null)
          .select([
            'service.id',
            'service.medicalCheckupId',
            'service.toothNumber',
            'service.toothConditionId',
            'service.treatmentId',
            'service.note',
            'service.status',
            'service.unapprovedReason',
            'doctor.firstName',
            'doctor.lastName',
            'visit.startTime',
            'treatment.name',
          ])
          .orderBy('visit.startTime', 'desc')
          .orderBy('checkup.createdAt', 'desc')
          .orderBy('service.id')
          .execute();

  const treatments = await db
    .selectFrom('Treatment')
    .innerJoin(
      '_StaffAssignedTreatment',
      '_StaffAssignedTreatment.B',
      'Treatment.id',
    )
    .where('_StaffAssignedTreatment.A', '=', reservation.staffId)
    .where('organizationId', '=', organizationId)
    .where('isArchived', '=', false)
    .where('status', 'in', ['FINALIZED', 'SAMPLE'])
    .select(['id', 'name', 'category', 'visitType'])
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('TreatmentVisit as visit')
          .innerJoin('Treatment as part', 'part.id', 'visit.visitTreatmentId')
          .where('part.organizationId', '=', organizationId)
          .whereRef('visit.treatmentId', '=', 'Treatment.id')
          .select([
            'visit.sequence',
            'visit.gracePeriod',
            'visit.gracePeriodUnit',
            'part.name',
          ])
          .orderBy('visit.sequence'),
      ).as('visits'),
    )
    .orderBy('name')
    .execute();

  const conditions = await db
    .selectFrom('ToothCondition')
    .select(['id', 'code', 'name'])
    .orderBy('name')
    .execute();

  return {
    reservation,
    bills,
    dentist,
    current,
    history,
    toothHistory,
    treatments,
    conditions,
    editable,
  };
}
