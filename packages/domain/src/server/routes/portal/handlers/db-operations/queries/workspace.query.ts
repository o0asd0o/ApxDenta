import { billItems, intakeDetails, medicalRecordSchema } from '@repo/schemas';

import type { DatabaseInstance } from '@/db';

import type { Scope } from './access.query';

function visits({ db, patientId, organizationId }: Scope) {
  return db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.patientId', '=', patientId)
    .where('r.isArchived', '=', false);
}

export function requestRows(db: DatabaseInstance, organizationId: string) {
  return db
    .selectFrom('PatientRequest as q')
    .innerJoin('Patient as p', 'p.id', 'q.patientId')
    .innerJoin('Staff as d', 'd.id', 'q.staffId')
    .innerJoin('Treatment as t', 't.id', 'q.treatmentId')
    .where('q.organizationId', '=', organizationId)
    .where('p.organizationId', '=', organizationId)
    .where('d.organizationId', '=', organizationId)
    .where('t.organizationId', '=', organizationId)
    .select([
      'q.id',
      'q.kind',
      'q.status',
      'q.startTime',
      'q.originalStart',
      'q.reviewedAt',
      'q.reservationId',
      't.name as treatment',
      'd.firstName',
      'd.lastName',
    ])
    .orderBy('q.createdAt', 'desc');
}

async function history(scope: Scope) {
  const { organizationId } = scope;

  const finished = visits(scope)
    .innerJoin('MedicalCheckup as c', 'c.reservationId', 'r.id')
    .where('r.status', '=', 'DONE')
    .where('c.recordedAt', 'is not', null)
    .where((eb) =>
      eb.or([
        eb('c.patientRefId', 'is', null),
        eb('c.patientRefId', '=', scope.patientId),
      ]),
    );

  const [records, teeth, arches] = await Promise.all([
    finished
      .select(['r.id as reservationId', 'c.id', 'c.record', 'r.startTime'])
      .orderBy('r.startTime', 'desc')
      .execute(),
    finished
      .innerJoin('MedicalService as s', 's.medicalCheckupId', 'c.id')
      .innerJoin('ToothCondition as f', 'f.id', 's.toothConditionId')
      .innerJoin('Treatment as t', 't.id', 's.treatmentId')
      .where('s.organizationId', '=', organizationId)
      .where('t.organizationId', '=', organizationId)
      .select([
        's.id',
        's.medicalCheckupId',
        's.toothNumber',
        's.status',
        's.approved',
        'f.name as condition',
        't.name as name',
      ])
      .execute(),
    finished
      .innerJoin('CosmeticService as s', 's.medicalCheckupId', 'c.id')
      .innerJoin('Treatment as t', 't.id', 's.treatmentId')
      .where('s.organizationId', '=', organizationId)
      .where('t.organizationId', '=', organizationId)
      .select(['s.id', 's.medicalCheckupId', 't.name as name'])
      .execute(),
  ]);

  return records.flatMap(({ id, record, reservationId, startTime }) => {
    const parsed = medicalRecordSchema.safeParse(record);

    if (!parsed.success && record !== null) return [];
    const advice = parsed.success ? parsed.data.advice : undefined;

    const outcomes = parsed.success
      ? parsed.data.outcomes
      : teeth
          .filter(
            (t) =>
              t.medicalCheckupId === id && t.approved && t.status === 'DONE',
          )
          .map((t) => ({
            serviceId: t.id,
            area: 'TOOTH' as const,
            done: true,
          }));

    if (!outcomes.length && !advice) return [];

    const services = outcomes.flatMap(({ serviceId, area, done }) => {
      const tooth = teeth.find(
        (t) => t.id === serviceId && t.medicalCheckupId === id,
      );

      const service =
        area === 'TOOTH'
          ? tooth
          : arches.find((t) => t.id === serviceId && t.medicalCheckupId === id);

      return service
        ? [
            {
              id: service.id,
              name: service.name,
              area,
              done,
              tooth: tooth?.toothNumber,
              condition: tooth?.condition,
            },
          ]
        : [];
    });

    const suggested =
      advice?.action === 'SUGGEST'
        ? teeth
            .filter(
              (t) =>
                t.medicalCheckupId === id && advice.serviceIds.includes(t.id),
            )
            .map(
              (t) =>
                t.name + (t.toothNumber ? ' · tooth ' + t.toothNumber : ''),
            )
        : [];

    return [
      {
        id,
        reservationId,
        startTime,
        services,
        followUp: advice?.action === 'RECOMMEND' ? [advice.name] : suggested,
      },
    ];
  });
}

export async function workspace(scope: Scope) {
  const { db, organizationId, patientId } = scope;

  const [appointments, requests, bills, records, intakes] = await Promise.all([
    visits(scope)
      .innerJoin('Staff as d', 'd.id', 'r.staffId')
      .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
      .where('d.organizationId', '=', organizationId)
      .where('t.organizationId', '=', organizationId)
      .select([
        'r.id',
        'r.startTime',
        'r.endTime',
        'r.confirmedAt',
        'r.status',
        'r.updatedAt',
        'r.staffId',
        'r.initialTreatmentId',
        'd.firstName',
        'd.lastName',
        't.name as treatment',
      ])
      .orderBy('r.startTime')
      .execute(),
    requestRows(db, organizationId)
      .where('q.patientId', '=', patientId)
      .execute(),
    visits(scope)
      .innerJoin('Bill as b', 'b.reservationId', 'r.id')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('a.organizationId', '=', organizationId)
      .select([
        'b.id',
        'b.billType',
        'b.status',
        'b.amount',
        'b.reservationId',
        'b.items',
        'b.tendered',
        'b.paidAt',
        'b.createdAt',
        'b.methodName',
        'b.paymentType',
      ])
      .orderBy('b.createdAt', 'desc')
      .execute(),
    history(scope),
    visits(scope)
      .innerJoin('PatientIntake as i', 'i.reservationId', 'r.id')
      .where('i.organizationId', '=', organizationId)
      .where('i.patientId', '=', patientId)
      .select(['i.reservationId', 'i.details', 'i.submittedAt', 'i.reviewedAt'])
      .execute(),
  ]);

  return {
    appointments,
    requests,
    records,
    intakes: intakes.map((i) => ({
      ...i,
      details: intakeDetails.parse(i.details),
    })),
    bills: bills.map((b) => {
      const items = billItems.safeParse(b.items);

      return {
        ...b,
        amount: b.amount.toFixed(2),
        items: items.success
          ? items.data.map(({ name, quantity, category, amount }) => ({
              name,
              quantity,
              category,
              amount,
            }))
          : [],
      };
    }),
  };
}
