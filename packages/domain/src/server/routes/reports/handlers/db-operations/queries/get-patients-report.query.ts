import type { ReportDateRangeInput } from '@repo/schemas';
import { sql } from 'kysely';

import {
  calculateChangePercent,
  getPreviousPeriod,
} from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';

import {
  AGE_GROUPS,
  type AgeGroupKey,
  classifyAgeGroup,
  countClinicalTags,
  isElevatedBloodPressure,
  normalizeClinicalTags,
  toRate,
} from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type PatientsParams = {
  access: ReportAccess;
  input: ReportDateRangeInput;
};

export const getPatientsReport = async ({ access, input }: PatientsParams) => {
  const { db, organizationId, scopedStaffId } = access;
  const { from, until } = input;
  const { previousFrom, previousUntil } = getPreviousPeriod(from, until);
  const now = new Date();

  let patientQuery = db
    .selectFrom('Patient as p')
    .where('p.organizationId', '=', organizationId);

  let previousNewPatientsQuery = db
    .selectFrom('Patient as p')
    .where('p.organizationId', '=', organizationId)
    .where('p.createdAt', '>=', previousFrom)
    .where('p.createdAt', '<', previousUntil);

  let reservationStatsQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false);

  let latestCheckupQuery = db
    .selectFrom('MedicalCheckup as mc')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .leftJoin('Patient as p', 'p.id', 'mc.patientRefId')
    .where((eb) =>
      eb.or([
        eb('r.organizationId', '=', organizationId),
        eb('p.organizationId', '=', organizationId),
      ]),
    );

  let pendingServiceQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('ms.organizationId', '=', organizationId)
    .where('ms.approved', '=', true)
    .where('ms.status', '=', 'PENDING');

  if (scopedStaffId) {
    patientQuery = patientQuery.where((eb) =>
      eb.exists(
        eb
          .selectFrom('Reservation as sr')
          .select(sql.lit(1).as('one'))
          .whereRef('sr.patientId', '=', 'p.id')
          .where('sr.organizationId', '=', organizationId)
          .where('sr.isArchived', '=', false)
          .where('sr.staffId', '=', scopedStaffId),
      ),
    );
    previousNewPatientsQuery = previousNewPatientsQuery.where((eb) =>
      eb.exists(
        eb
          .selectFrom('Reservation as sr')
          .select(sql.lit(1).as('one'))
          .whereRef('sr.patientId', '=', 'p.id')
          .where('sr.organizationId', '=', organizationId)
          .where('sr.isArchived', '=', false)
          .where('sr.staffId', '=', scopedStaffId),
      ),
    );
    reservationStatsQuery = reservationStatsQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    latestCheckupQuery = latestCheckupQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    pendingServiceQuery = pendingServiceQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
  }

  const [
    patientRows,
    previousNewPatientsRow,
    reservationStatsRows,
    latestCheckupRows,
    pendingServiceRows,
  ] = await Promise.all([
    patientQuery
      .select([
        'p.id',
        'p.firstName',
        'p.lastName',
        'p.age',
        'p.gender',
        'p.status',
        'p.createdAt',
        'p.lastDentalVisit',
        'p.washTeethFrequency',
        'p.usingDentalFloss',
        'p.usingMouthWash',
        'p.changeToothBrushFrequency',
        'p.oralHygieneDuration',
      ])
      .orderBy('p.createdAt', 'desc')
      .execute(),
    previousNewPatientsQuery
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow(),
    reservationStatsQuery
      .groupBy('r.patientId')
      .select([
        'r.patientId',
        sql<number>`count(*) filter (where r.status not in ('CANCELLED', 'NO_SHOW'))::int`.as(
          'totalVisits',
        ),
        sql<number>`count(*) filter (where r.status not in ('CANCELLED', 'NO_SHOW') and r."startTime" >= ${from} and r."startTime" < ${until})::int`.as(
          'visitsInPeriod',
        ),
        sql<Date | null>`max(r."startTime") filter (where r.status = 'DONE')`.as(
          'lastCompletedVisitAt',
        ),
        sql<Date | null>`min(r."startTime") filter (where r.status in ('PENDING', 'ENCOUNTER') and r."endTime" >= ${now})`.as(
          'nextVisitAt',
        ),
      ])
      .execute(),
    latestCheckupQuery
      .select([
        sql<string | null>`coalesce(mc."patientRefId", r."patientId")`.as(
          'patientId',
        ),
        'mc.bloodPressureMm',
        'mc.bloodPressureHg',
        'mc.particularSickness',
        'mc.allergies',
        'mc.occlusi',
        sql<Date>`coalesce(mc."recordedAt", mc."createdAt")`.as('checkedAt'),
      ])
      .orderBy(sql`coalesce(mc."recordedAt", mc."createdAt")`, 'desc')
      .execute(),
    pendingServiceQuery
      .groupBy(sql`coalesce(mc."patientRefId", r."patientId")`)
      .select([
        sql<string | null>`coalesce(mc."patientRefId", r."patientId")`.as(
          'patientId',
        ),
        sql<number>`count(ms.id)::int`.as('pendingCount'),
      ])
      .execute(),
  ]);

  const statsByPatient = new Map(
    reservationStatsRows.map((row) => [row.patientId, row]),
  );

  const pendingByPatient = new Map<string, number>();

  for (const row of pendingServiceRows) {
    if (row.patientId) {
      pendingByPatient.set(row.patientId, row.pendingCount);
    }
  }

  const latestCheckupByPatient = new Map<
    string,
    {
      bloodPressureMm: number;
      bloodPressureHg: number;
      particularSickness: string[];
      allergies: string[];
      occlusi: string;
    }
  >();

  for (const row of latestCheckupRows) {
    if (!row.patientId || latestCheckupByPatient.has(row.patientId)) continue;

    latestCheckupByPatient.set(row.patientId, {
      bloodPressureMm: row.bloodPressureMm,
      bloodPressureHg: row.bloodPressureHg,
      particularSickness: row.particularSickness,
      allergies: row.allergies,
      occlusi: row.occlusi,
    });
  }

  let newPatientsInPeriod = 0;
  let returningPatientsInPeriod = 0;
  let newStatusCount = 0;
  let activeStatusCount = 0;
  let inactiveStatusCount = 0;
  let maleCount = 0;
  let femaleCount = 0;
  let brushingTwiceOrMore = 0;
  let flossingCount = 0;
  let mouthwashCount = 0;
  let overdueRecallCount = 0;

  const ageCounts = new Map<AgeGroupKey, { male: number; female: number }>();

  for (const group of AGE_GROUPS) {
    ageCounts.set(group, { male: 0, female: 0 });
  }

  const lastVisitCounts = new Map<string, number>();
  const occlusionCounts = new Map<string, number>();
  const allAllergyLists: string[][] = [];
  const allConditionLists: string[][] = [];

  let patientsWithCheckup = 0;
  let patientsWithAllergies = 0;
  let patientsWithConditions = 0;
  let patientsWithElevatedBp = 0;
  let patientsWithAnyRiskAlert = 0;

  const registry = patientRows.map((patient) => {
    const resStats = statsByPatient.get(patient.id);
    const visitsInPeriod = resStats?.visitsInPeriod ?? 0;
    const totalVisits = resStats?.totalVisits ?? 0;

    const isNewInPeriod =
      patient.createdAt >= from && patient.createdAt < until;

    if (isNewInPeriod) {
      newPatientsInPeriod += 1;
    } else if (visitsInPeriod > 0 && patient.createdAt < from) {
      returningPatientsInPeriod += 1;
    }

    if (patient.status === 'NEW') newStatusCount += 1;

    if (patient.status === 'ACTIVE') activeStatusCount += 1;

    if (patient.status === 'INACTIVE') inactiveStatusCount += 1;

    const ageGroup = classifyAgeGroup(patient.age);
    const ageBucket = ageCounts.get(ageGroup);

    if (patient.gender === 'MALE') {
      maleCount += 1;

      if (ageBucket) ageBucket.male += 1;
    } else {
      femaleCount += 1;

      if (ageBucket) ageBucket.female += 1;
    }

    if (
      patient.washTeethFrequency === 'TWICE' ||
      patient.washTeethFrequency === 'THRICE' ||
      patient.washTeethFrequency === 'MORE_THAN_THRICE'
    ) {
      brushingTwiceOrMore += 1;
    }

    if (patient.usingDentalFloss) flossingCount += 1;

    if (patient.usingMouthWash) mouthwashCount += 1;

    lastVisitCounts.set(
      patient.lastDentalVisit,
      (lastVisitCounts.get(patient.lastDentalVisit) ?? 0) + 1,
    );

    const checkup = latestCheckupByPatient.get(patient.id);
    const allergies = checkup ? normalizeClinicalTags(checkup.allergies) : [];

    const conditions = checkup
      ? normalizeClinicalTags(checkup.particularSickness)
      : [];

    const elevatedBp = checkup
      ? isElevatedBloodPressure(
          checkup.bloodPressureMm,
          checkup.bloodPressureHg,
        )
      : false;

    if (checkup) {
      patientsWithCheckup += 1;
      occlusionCounts.set(
        checkup.occlusi,
        (occlusionCounts.get(checkup.occlusi) ?? 0) + 1,
      );

      if (allergies.length > 0) {
        patientsWithAllergies += 1;
        allAllergyLists.push(allergies);
      }

      if (conditions.length > 0) {
        patientsWithConditions += 1;
        allConditionLists.push(conditions);
      }

      if (elevatedBp) patientsWithElevatedBp += 1;

      if (allergies.length > 0 || conditions.length > 0 || elevatedBp) {
        patientsWithAnyRiskAlert += 1;
      }
    }

    const sixMonthsAgo = new Date(now.getTime() - 180 * 86_400_000);
    const lastCompleted = resStats?.lastCompletedVisitAt ?? null;
    const nextVisitAt = resStats?.nextVisitAt ?? null;
    const pendingServicesCount = pendingByPatient.get(patient.id) ?? 0;

    const needsRecall =
      !nextVisitAt &&
      (pendingServicesCount > 0 ||
        (lastCompleted !== null && lastCompleted < sixMonthsAgo) ||
        (lastCompleted === null &&
          (patient.lastDentalVisit === 'A_YEAR_AGO' ||
            patient.lastDentalVisit === 'DONT_REMEMBER')));

    if (needsRecall) overdueRecallCount += 1;

    return {
      id: patient.id,
      name: `${patient.firstName} ${patient.lastName}`.trim(),
      age: patient.age,
      gender: patient.gender,
      status: patient.status,
      visitsInPeriod,
      totalVisits,
      lastVisitAt: lastCompleted,
      nextVisitAt,
      latestBp: checkup
        ? `${checkup.bloodPressureMm}/${checkup.bloodPressureHg}`
        : null,
      elevatedBp,
      allergies,
      conditions,
      pendingServicesCount,
      needsRecall,
    };
  });

  registry.sort(
    (a, b) =>
      b.visitsInPeriod - a.visitsInPeriod ||
      Number(b.needsRecall) - Number(a.needsRecall) ||
      b.totalVisits - a.totalVisits ||
      a.name.localeCompare(b.name),
  );

  const totalPatients = patientRows.length;
  const activePeriodPatients = newPatientsInPeriod + returningPatientsInPeriod;

  return {
    summary: {
      totalPatients,
      newPatientsInPeriod,
      returningPatientsInPeriod,
      newPatientsPercent: toRate(newPatientsInPeriod, activePeriodPatients),
      returningPatientsPercent: toRate(
        returningPatientsInPeriod,
        activePeriodPatients,
      ),
      newPatientsChangePercent: calculateChangePercent(
        newPatientsInPeriod,
        previousNewPatientsRow.count,
      ),
      newStatusCount,
      activeStatusCount,
      inactiveStatusCount,
      patientsWithCheckup,
      patientsWithAnyRiskAlert,
      patientsWithAllergies,
      patientsWithConditions,
      patientsWithElevatedBp,
      overdueRecallCount,
    },
    demographics: {
      maleCount,
      femaleCount,
      ageGroups: AGE_GROUPS.map((group) => {
        const counts = ageCounts.get(group) ?? { male: 0, female: 0 };

        return {
          group,
          male: counts.male,
          female: counts.female,
          total: counts.male + counts.female,
        };
      }),
    },
    oralHygiene: {
      brushingTwiceDailyRate: toRate(brushingTwiceOrMore, totalPatients),
      flossingRate: toRate(flossingCount, totalPatients),
      mouthwashRate: toRate(mouthwashCount, totalPatients),
      lastDentalVisitBreakdown: [
        'LESS_THAN_3_MONTHS',
        'LESS_THAN_6_MONTHS',
        'A_YEAR_AGO',
        'DONT_REMEMBER',
      ].map((bucket) => ({
        key: bucket,
        count: lastVisitCounts.get(bucket) ?? 0,
        percent: toRate(lastVisitCounts.get(bucket) ?? 0, totalPatients),
      })),
    },
    medicalAlerts: {
      topAllergies: countClinicalTags(allAllergyLists).slice(0, 8),
      topConditions: countClinicalTags(allConditionLists).slice(0, 8),
      occlusionBreakdown: ['NORMAL', 'CROSS', 'STEEP'].map((key) => ({
        key,
        count: occlusionCounts.get(key) ?? 0,
        percent: toRate(occlusionCounts.get(key) ?? 0, patientsWithCheckup),
      })),
    },
    patients: registry,
  };
};
