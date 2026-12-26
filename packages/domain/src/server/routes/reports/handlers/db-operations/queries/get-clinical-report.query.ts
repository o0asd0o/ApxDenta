import type { ReportDateRangeInput } from '@repo/schemas';
import { sql } from 'kysely';

import {
  buildTimeBuckets,
  calculateChangePercent,
  getPreviousPeriod,
  resolveGranularity,
  roundMoney,
} from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';

import { reportBucketExpression, toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type ClinicalParams = {
  access: ReportAccess;
  input: ReportDateRangeInput;
};

export const getClinicalReport = async ({ access, input }: ClinicalParams) => {
  const { db, organizationId, canViewFinance, scopedStaffId } = access;
  const { from, until, timeZone } = input;
  const granularity = resolveGranularity(from, until);
  const { previousFrom, previousUntil } = getPreviousPeriod(from, until);
  const buckets = buildTimeBuckets(from, until, timeZone, granularity);

  const reservationBucket = reportBucketExpression(
    sql`r."startTime"`,
    granularity,
    timeZone,
  );

  let trendQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let previousSummaryQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', previousFrom)
    .where('r.startTime', '<', previousUntil);

  let treatmentQuery = db
    .selectFrom('Reservation as r')
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .where('r.organizationId', '=', organizationId)
    .where('t.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let medicalServiceQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('ms.organizationId', '=', organizationId)
    .where(
      sql<boolean>`coalesce(r."startTime", mc."createdAt") >= ${from} and coalesce(r."startTime", mc."createdAt") < ${until}`,
    );

  let cosmeticServiceQuery = db
    .selectFrom('CosmeticService as cs')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'cs.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('cs.organizationId', '=', organizationId)
    .where(
      sql<boolean>`coalesce(r."startTime", mc."createdAt") >= ${from} and coalesce(r."startTime", mc."createdAt") < ${until}`,
    );

  let toothConditionQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('ToothCondition as tc', 'tc.id', 'ms.toothConditionId')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('ms.organizationId', '=', organizationId)
    .where(
      sql<boolean>`coalesce(r."startTime", mc."createdAt") >= ${from} and coalesce(r."startTime", mc."createdAt") < ${until}`,
    );

  let recentEncountersQuery = db
    .selectFrom('Reservation as r')
    .innerJoin('Patient as p', 'p.id', 'r.patientId')
    .innerJoin('Staff as s', 's.id', 'r.staffId')
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .leftJoin('PeripheralSet as ps', 'ps.id', 'r.peripheralSetId')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  if (scopedStaffId) {
    trendQuery = trendQuery.where('r.staffId', '=', scopedStaffId);
    previousSummaryQuery = previousSummaryQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    treatmentQuery = treatmentQuery.where('r.staffId', '=', scopedStaffId);
    medicalServiceQuery = medicalServiceQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    cosmeticServiceQuery = cosmeticServiceQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    toothConditionQuery = toothConditionQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    recentEncountersQuery = recentEncountersQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
  }

  const [
    trendRows,
    previousSummaryRow,
    treatmentRows,
    treatmentBillRows,
    medicalServiceRows,
    cosmeticServiceRows,
    toothConditionRows,
    recentEncounters,
  ] = await Promise.all([
    trendQuery
      .select([
        reservationBucket.as('bucket'),
        sql<number>`count(*)::int`.as('total'),
        sql<number>`count(*) filter (where r.status = 'DONE')::int`.as(
          'completed',
        ),
        sql<number>`count(*) filter (where r.status = 'CANCELLED')::int`.as(
          'cancelled',
        ),
        sql<number>`count(*) filter (where r.status = 'NO_SHOW')::int`.as(
          'noShow',
        ),
        sql<number>`count(*) filter (where r.status in ('PENDING', 'ENCOUNTER'))::int`.as(
          'active',
        ),
        sql<number>`coalesce(sum(r.duration), 0)::int`.as('durationMinutes'),
      ])
      .groupBy(sql`bucket`)
      .execute(),
    previousSummaryQuery
      .select([
        sql<number>`count(*)::int`.as('total'),
        sql<number>`count(*) filter (where r.status = 'DONE')::int`.as(
          'completed',
        ),
      ])
      .executeTakeFirstOrThrow(),
    treatmentQuery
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
      .orderBy('t.name', 'asc')
      .execute(),
    canViewFinance
      ? db
          .selectFrom('Reservation as r')
          .innerJoin('Bill as b', 'b.reservationId', 'r.id')
          .innerJoin('Asset as a', 'a.id', 'b.assetId')
          .where('r.organizationId', '=', organizationId)
          .where('a.organizationId', '=', organizationId)
          .where('r.isArchived', '=', false)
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
    medicalServiceQuery
      .select([
        'ms.treatmentId',
        'ms.approved',
        'ms.status',
        'ms.unapprovedReason',
      ])
      .execute(),
    cosmeticServiceQuery
      .select(['cs.treatmentId', 'cs.approved', 'cs.unapprovedReason'])
      .execute(),
    toothConditionQuery
      .groupBy(['tc.id', 'tc.code', 'tc.name'])
      .select([
        'tc.id',
        'tc.code',
        'tc.name',
        sql<number>`count(ms.id)::int`.as('totalCases'),
        sql<number>`count(ms.id) filter (where ms.approved = true)::int`.as(
          'approvedCases',
        ),
        sql<number>`count(ms.id) filter (where ms.status = 'DONE')::int`.as(
          'completedCases',
        ),
      ])
      .orderBy(sql`count(ms.id)`, 'desc')
      .orderBy('tc.name', 'asc')
      .execute(),
    recentEncountersQuery
      .select([
        'r.id',
        'r.startTime',
        'r.duration',
        'r.status',
        sql<string>`concat_ws(' ', p."firstName", p."lastName")`.as(
          'patientName',
        ),
        sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as(
          'doctorName',
        ),
        't.name as treatmentName',
        't.category as treatmentCategory',
        'ps.name as peripheralSetName',
        sql<boolean>`exists(select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id)`.as(
          'hasCheckup',
        ),
        sql<boolean>`exists(select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id and mc."recordedAt" is not null)`.as(
          'hasRecord',
        ),
      ])
      .orderBy('r.startTime', 'desc')
      .limit(500)
      .execute(),
  ]);

  const trendByBucket = new Map(trendRows.map((row) => [row.bucket, row]));

  let totalReservations = 0;
  let completedReservations = 0;
  let cancelledReservations = 0;
  let noShowReservations = 0;
  let activeReservations = 0;
  let totalDurationMinutes = 0;

  const series = buckets.map((bucket) => {
    const row = trendByBucket.get(bucket.key);
    const total = row?.total ?? 0;
    const completed = row?.completed ?? 0;
    const cancelled = row?.cancelled ?? 0;
    const noShow = row?.noShow ?? 0;
    const active = row?.active ?? 0;

    totalReservations += total;
    completedReservations += completed;
    cancelledReservations += cancelled;
    noShowReservations += noShow;
    activeReservations += active;
    totalDurationMinutes += row?.durationMinutes ?? 0;

    return {
      key: bucket.key,
      label: bucket.label,
      rangeLabel: bucket.rangeLabel,
      total,
      completed,
      cancelled,
      noShow,
      active,
    };
  });

  const proposedByTreatment = new Map<
    string,
    { proposed: number; approved: number }
  >();

  let medicalProposed = 0;
  let medicalApproved = 0;
  let medicalCompleted = 0;

  for (const row of medicalServiceRows) {
    medicalProposed += 1;

    if (row.approved) medicalApproved += 1;

    if (row.status === 'DONE') medicalCompleted += 1;

    const bucket = proposedByTreatment.get(row.treatmentId) ?? {
      proposed: 0,
      approved: 0,
    };

    bucket.proposed += 1;

    if (row.approved) bucket.approved += 1;

    proposedByTreatment.set(row.treatmentId, bucket);
  }

  let cosmeticProposed = 0;
  let cosmeticApproved = 0;

  for (const row of cosmeticServiceRows) {
    cosmeticProposed += 1;

    if (row.approved) cosmeticApproved += 1;

    const bucket = proposedByTreatment.get(row.treatmentId) ?? {
      proposed: 0,
      approved: 0,
    };

    bucket.proposed += 1;

    if (row.approved) bucket.approved += 1;

    proposedByTreatment.set(row.treatmentId, bucket);
  }

  const totalProposedServices = medicalProposed + cosmeticProposed;
  const totalApprovedServices = medicalApproved + cosmeticApproved;

  const billsByTreatment = new Map(
    treatmentBillRows.map((row) => [
      row.treatmentId,
      {
        billedTotal: roundMoney(Number(row.billedTotal)),
        collectedTotal: roundMoney(Number(row.collectedTotal)),
      },
    ]),
  );

  const treatments = treatmentRows.map((row) => {
    const planStats = proposedByTreatment.get(row.id) ?? {
      proposed: 0,
      approved: 0,
    };

    const billStats = billsByTreatment.get(row.id);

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
      proposedServices: planStats.proposed,
      approvedServices: planStats.approved,
      acceptanceRate: toRate(planStats.approved, planStats.proposed),
      averageDurationMinutes:
        row.totalVisits > 0
          ? Math.round(row.totalMinutes / row.totalVisits)
          : 0,
      averageRating: row.averageRating,
      ratingCount: row.ratingCount,
      billedTotal: canViewFinance ? (billStats?.billedTotal ?? 0) : null,
      collectedTotal: canViewFinance ? (billStats?.collectedTotal ?? 0) : null,
    };
  });

  const totalConditionCases = toothConditionRows.reduce(
    (sum, row) => sum + row.totalCases,
    0,
  );

  const toothConditions = toothConditionRows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    totalCases: row.totalCases,
    approvedCases: row.approvedCases,
    completedCases: row.completedCases,
    sharePercent: toRate(row.totalCases, totalConditionCases),
  }));

  return {
    granularity,
    canViewFinance,
    summary: {
      totalReservations,
      completedReservations,
      cancelledReservations,
      noShowReservations,
      activeReservations,
      completionRate: toRate(completedReservations, totalReservations),
      noShowCancelRate: toRate(
        cancelledReservations + noShowReservations,
        totalReservations,
      ),
      reservationsChangePercent: calculateChangePercent(
        totalReservations,
        previousSummaryRow.total,
      ),
      completedChangePercent: calculateChangePercent(
        completedReservations,
        previousSummaryRow.completed,
      ),
      averageDurationMinutes:
        totalReservations > 0
          ? Math.round(totalDurationMinutes / totalReservations)
          : 0,
      proposedServices: totalProposedServices,
      approvedServices: totalApprovedServices,
      caseAcceptanceRate: toRate(totalApprovedServices, totalProposedServices),
      medicalServicesCount: medicalProposed,
      medicalServicesCompleted: medicalCompleted,
      cosmeticServicesCount: cosmeticProposed,
    },
    series,
    treatments,
    toothConditions,
    recentEncounters: recentEncounters.map((row) => ({
      id: row.id,
      startTime: row.startTime,
      duration: row.duration,
      status: row.status,
      patientName: row.patientName,
      doctorName: row.doctorName,
      treatmentName: row.treatmentName,
      treatmentCategory: row.treatmentCategory,
      peripheralSetName: row.peripheralSetName,
      hasCheckup: row.hasCheckup,
      hasRecord: row.hasRecord,
    })),
  };
};
