import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetProviderDoctorsInput } from '../../get-provider-doctors';
import { toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type Params = {
  access: ReportAccess;
  input: GetProviderDoctorsInput;
};

export const getProviderDoctors = async ({ access, input }: Params) => {
  const { db, organizationId, canViewFinance, scopedStaffId } = access;
  const { from, until, search } = input;
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 10;

  let baseQuery = db
    .selectFrom('Staff as s')
    .leftJoin('SpecialistsRecord as sr', 'sr.id', 's.specialistsRecordId')
    .where('s.organizationId', '=', organizationId)
    .where('s.type', '=', 'DOCTOR')
    .where((eb) =>
      eb.or([eb('s.isArchived', '=', false), eb('s.isArchived', 'is', null)]),
    );

  if (scopedStaffId) {
    baseQuery = baseQuery.where('s.id', '=', scopedStaffId);
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    baseQuery = baseQuery.where((eb) =>
      eb.or([
        eb(
          sql<string>`concat_ws(' ', s."firstName", s."lastName")`,
          'ilike',
          term,
        ),
        eb('sr.title', 'ilike', term),
      ]),
    );
  }

  const orderedQuery = baseQuery
    .select([
      's.id',
      sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as('name'),
      's.position',
      's.employmentType',
      's.status',
      'sr.title as specialty',
    ])
    .orderBy(
      sql`(
        select count(*)::int from "Reservation" r
        where r."staffId" = s.id
          and r."organizationId" = ${organizationId}
          and r."isArchived" = false
          and r.status = 'DONE'
          and r."startTime" >= ${from}
          and r."startTime" < ${until}
      )`,
      'desc',
    )
    .orderBy('s.firstName', 'asc')
    .orderBy('s.lastName', 'asc');

  const paged = await executeWithOffsetPagination(orderedQuery, {
    page,
    perPage,
    excludeTotalCount: input.excludeTotalCount,
  });

  if (paged.items.length === 0) {
    return { ...paged, canViewFinance, items: [] };
  }

  const doctorIds = paged.items.map((doc) => doc.id);

  const [resRows, checkupRows, medPlanRows, cosPlanRows, billRows] =
    await Promise.all([
      db
        .selectFrom('Reservation as r')
        .where('r.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.staffId', 'in', doctorIds)
        .where('r.startTime', '>=', from)
        .where('r.startTime', '<', until)
        .groupBy('r.staffId')
        .select([
          'r.staffId',
          sql<number>`count(r.id)::int`.as('totalVisits'),
          sql<number>`count(r.id) filter (where r.status = 'DONE')::int`.as(
            'completedVisits',
          ),
          sql<number>`count(r.id) filter (where r.status = 'CANCELLED')::int`.as(
            'cancelledVisits',
          ),
          sql<number>`count(r.id) filter (where r.status = 'NO_SHOW')::int`.as(
            'noShowVisits',
          ),
          sql<number>`count(distinct r."patientId")::int`.as('uniquePatients'),
          sql<number>`coalesce(sum(r.duration) filter (where r.status not in ('CANCELLED', 'NO_SHOW')), 0)::int`.as(
            'chairMinutes',
          ),
        ])
        .execute(),
      db
        .selectFrom('MedicalCheckup as mc')
        .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
        .where('r.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.staffId', 'in', doctorIds)
        .where('r.startTime', '>=', from)
        .where('r.startTime', '<', until)
        .groupBy('r.staffId')
        .select([
          'r.staffId',
          sql<number>`count(mc.id)::int`.as('checkupsCount'),
          sql<number>`count(mc.id) filter (where mc."recordedAt" is not null)::int`.as(
            'recordsCount',
          ),
        ])
        .execute(),
      db
        .selectFrom('MedicalService as ms')
        .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
        .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
        .where('r.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.staffId', 'in', doctorIds)
        .where('r.startTime', '>=', from)
        .where('r.startTime', '<', until)
        .groupBy('r.staffId')
        .select([
          'r.staffId',
          sql<number>`count(ms.id)::int`.as('proposed'),
          sql<number>`count(ms.id) filter (where ms.approved = true)::int`.as(
            'approved',
          ),
        ])
        .execute(),
      db
        .selectFrom('CosmeticService as cs')
        .innerJoin('MedicalCheckup as mc', 'mc.id', 'cs.medicalCheckupId')
        .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
        .where('r.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.staffId', 'in', doctorIds)
        .where('r.startTime', '>=', from)
        .where('r.startTime', '<', until)
        .groupBy('r.staffId')
        .select([
          'r.staffId',
          sql<number>`count(cs.id)::int`.as('proposed'),
          sql<number>`count(cs.id) filter (where cs.approved = true)::int`.as(
            'approved',
          ),
        ])
        .execute(),
      canViewFinance
        ? db
            .selectFrom('Reservation as r')
            .innerJoin('Bill as b', 'b.reservationId', 'r.id')
            .innerJoin('Asset as a', 'a.id', 'b.assetId')
            .where('r.organizationId', '=', organizationId)
            .where('a.organizationId', '=', organizationId)
            .where('r.isArchived', '=', false)
            .where('r.staffId', 'in', doctorIds)
            .where('r.startTime', '>=', from)
            .where('r.startTime', '<', until)
            .groupBy('r.staffId')
            .select([
              'r.staffId',
              sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as(
                'billedTotal',
              ),
              sql<string>`coalesce(sum(round(b.amount::numeric, 2)) filter (where b.status = 'PAID'), 0)`.as(
                'collectedTotal',
              ),
            ])
            .execute()
        : Promise.resolve([]),
    ]);

  const resMap = new Map(resRows.map((row) => [row.staffId, row]));
  const checkupMap = new Map(checkupRows.map((row) => [row.staffId, row]));

  const billMap = new Map(
    billRows.map((row) => [
      row.staffId,
      {
        billedTotal: roundMoney(Number(row.billedTotal)),
        collectedTotal: roundMoney(Number(row.collectedTotal)),
      },
    ]),
  );

  const planMap = new Map<string, { proposed: number; approved: number }>();

  for (const row of [...medPlanRows, ...cosPlanRows]) {
    const current = planMap.get(row.staffId) ?? { proposed: 0, approved: 0 };
    current.proposed += row.proposed;
    current.approved += row.approved;
    planMap.set(row.staffId, current);
  }

  return {
    ...paged,
    canViewFinance,
    items: paged.items.map((doc) => {
      const res = resMap.get(doc.id);
      const checkup = checkupMap.get(doc.id);
      const plan = planMap.get(doc.id) ?? { proposed: 0, approved: 0 };
      const bill = billMap.get(doc.id);
      const totalVisits = res?.totalVisits ?? 0;
      const completedVisits = res?.completedVisits ?? 0;
      const chairHours = Math.round(((res?.chairMinutes ?? 0) / 60) * 10) / 10;
      const billedTotal = canViewFinance ? (bill?.billedTotal ?? 0) : null;

      return {
        id: doc.id,
        name: doc.name,
        position: doc.position,
        specialty: doc.specialty ?? 'General Dentistry',
        employmentType: doc.employmentType,
        status: doc.status ?? 'ACTIVE',
        totalVisits,
        completedVisits,
        cancelledVisits: res?.cancelledVisits ?? 0,
        noShowVisits: res?.noShowVisits ?? 0,
        completionRate: toRate(completedVisits, totalVisits),
        uniquePatients: res?.uniquePatients ?? 0,
        chairHours,
        checkupsCount: checkup?.checkupsCount ?? 0,
        recordsCount: checkup?.recordsCount ?? 0,
        proposedServices: plan.proposed,
        approvedServices: plan.approved,
        acceptanceRate: toRate(plan.approved, plan.proposed),
        billedTotal,
        billedPerChairHour:
          billedTotal !== null && chairHours > 0
            ? roundMoney(billedTotal / chairHours)
            : null,
        collectedTotal: canViewFinance ? (bill?.collectedTotal ?? 0) : null,
      };
    }),
  };
};
