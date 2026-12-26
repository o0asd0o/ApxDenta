import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetClinicalTreatmentsInput } from '../../get-clinical-treatments';
import { toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type Params = {
  access: ReportAccess;
  input: GetClinicalTreatmentsInput;
};

export const getClinicalTreatments = async ({ access, input }: Params) => {
  const { db, organizationId, canViewFinance, scopedStaffId } = access;
  const { from, until, search, category } = input;
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 10;

  let baseQuery = db
    .selectFrom('Reservation as r')
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .where('r.organizationId', '=', organizationId)
    .where('t.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  if (scopedStaffId) {
    baseQuery = baseQuery.where('r.staffId', '=', scopedStaffId);
  }

  if (category) {
    baseQuery = baseQuery.where('t.category', '=', category);
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    baseQuery = baseQuery.where('t.name', 'ilike', term);
  }

  const groupedQuery = baseQuery
    .groupBy(['t.id', 't.name', 't.category', 't.visitType'])
    .select([
      't.id',
      't.name',
      't.category',
      't.visitType',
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
      sql<number>`coalesce(sum(r.duration), 0)::int`.as('totalMinutes'),
      sql<
        number | null
      >`(select round(avg(rt.rate)::numeric, 1)::float8 from "Rating" rt where rt."treatmentId" = t.id)`.as(
        'averageRating',
      ),
      sql<number>`(select count(*)::int from "Rating" rt where rt."treatmentId" = t.id)`.as(
        'ratingCount',
      ),
    ])
    .orderBy(sql`count(r.id)`, 'desc')
    .orderBy('t.name', 'asc');

  const paged = await executeWithOffsetPagination(groupedQuery, {
    page,
    perPage,
    excludeTotalCount: input.excludeTotalCount,
  });

  if (paged.items.length === 0) {
    return {
      ...paged,
      canViewFinance,
      items: [],
    };
  }

  const treatmentIds = paged.items.map((item) => item.id);

  let medicalQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('ms.organizationId', '=', organizationId)
    .where('ms.treatmentId', 'in', treatmentIds)
    .where(
      sql<boolean>`coalesce(r."startTime", mc."createdAt") >= ${from} and coalesce(r."startTime", mc."createdAt") < ${until}`,
    );

  let cosmeticQuery = db
    .selectFrom('CosmeticService as cs')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'cs.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('cs.organizationId', '=', organizationId)
    .where('cs.treatmentId', 'in', treatmentIds)
    .where(
      sql<boolean>`coalesce(r."startTime", mc."createdAt") >= ${from} and coalesce(r."startTime", mc."createdAt") < ${until}`,
    );

  if (scopedStaffId) {
    medicalQuery = medicalQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    cosmeticQuery = cosmeticQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
  }

  const [medicalRows, cosmeticRows, billRows] = await Promise.all([
    medicalQuery
      .groupBy('ms.treatmentId')
      .select([
        'ms.treatmentId',
        sql<number>`count(ms.id)::int`.as('proposed'),
        sql<number>`count(ms.id) filter (where ms.approved = true)::int`.as(
          'approved',
        ),
      ])
      .execute(),
    cosmeticQuery
      .groupBy('cs.treatmentId')
      .select([
        'cs.treatmentId',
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
          .where('r.initialTreatmentId', 'in', treatmentIds)
          .where('r.startTime', '>=', from)
          .where('r.startTime', '<', until)
          .groupBy('r.initialTreatmentId')
          .select([
            'r.initialTreatmentId as treatmentId',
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

  const planMap = new Map<string, { proposed: number; approved: number }>();

  for (const row of [...medicalRows, ...cosmeticRows]) {
    const bucket = planMap.get(row.treatmentId) ?? { proposed: 0, approved: 0 };
    bucket.proposed += row.proposed;
    bucket.approved += row.approved;
    planMap.set(row.treatmentId, bucket);
  }

  const billMap = new Map(
    billRows.map((row) => [
      row.treatmentId,
      {
        billedTotal: roundMoney(Number(row.billedTotal)),
        collectedTotal: roundMoney(Number(row.collectedTotal)),
      },
    ]),
  );

  return {
    ...paged,
    canViewFinance,
    items: paged.items.map((row) => {
      const plan = planMap.get(row.id) ?? { proposed: 0, approved: 0 };
      const bill = billMap.get(row.id);

      return {
        id: row.id,
        name: row.name,
        category: row.category,
        visitType: row.visitType,
        totalVisits: row.totalVisits,
        completedVisits: row.completedVisits,
        cancelledVisits: row.cancelledVisits,
        noShowVisits: row.noShowVisits,
        completionRate: toRate(row.completedVisits, row.totalVisits),
        proposedServices: plan.proposed,
        approvedServices: plan.approved,
        acceptanceRate: toRate(plan.approved, plan.proposed),
        averageDurationMinutes:
          row.totalVisits > 0
            ? Math.round(row.totalMinutes / row.totalVisits)
            : 0,
        averageRating: row.averageRating,
        ratingCount: row.ratingCount,
        billedTotal: canViewFinance ? (bill?.billedTotal ?? 0) : null,
        collectedTotal: canViewFinance ? (bill?.collectedTotal ?? 0) : null,
      };
    }),
  };
};
