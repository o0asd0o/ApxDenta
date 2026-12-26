import { sql } from 'kysely';

import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetPatientsRegistryInput } from '../../get-patients-registry';
import { isElevatedBloodPressure, normalizeClinicalTags } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type Params = {
  access: ReportAccess;
  input: GetPatientsRegistryInput;
};

export const getPatientsRegistry = async ({ access, input }: Params) => {
  const { db, organizationId, scopedStaffId } = access;
  const { from, until, search, filter } = input;
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 10;
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 86_400_000);

  const staffCheckupFilter = scopedStaffId
    ? sql`and r."organizationId" = ${organizationId} and r."isArchived" = false and r."staffId" = ${scopedStaffId}`
    : sql``;

  const nrStaffFilter = scopedStaffId
    ? sql`and nr."staffId" = ${scopedStaffId}`
    : sql``;

  const lrStaffFilter = scopedStaffId
    ? sql`and lr."staffId" = ${scopedStaffId}`
    : sql``;

  const lr2StaffFilter = scopedStaffId
    ? sql`and lr2."staffId" = ${scopedStaffId}`
    : sql``;

  const rStaffFilter = scopedStaffId
    ? sql`and r."staffId" = ${scopedStaffId}`
    : sql``;

  let baseQuery = db
    .selectFrom('Patient as p')
    .where('p.organizationId', '=', organizationId);

  if (scopedStaffId) {
    baseQuery = baseQuery.where((eb) =>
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
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    baseQuery = baseQuery.where(
      sql<boolean>`concat_ws(' ', p."firstName", p."lastName") ilike ${term}`,
    );
  }

  if (filter === 'ACTIVE' || filter === 'NEW') {
    baseQuery = baseQuery.where('p.status', '=', filter);
  }

  if (filter === 'ALERTS') {
    baseQuery = baseQuery.where(
      sql<boolean>`exists (
        select 1
        from (
          select mc."bloodPressureMm", mc."bloodPressureHg", mc.allergies, mc."particularSickness"
          from "MedicalCheckup" mc
          left join "Reservation" r on r.id = mc."reservationId"
          where coalesce(mc."patientRefId", r."patientId") = p.id
            ${staffCheckupFilter}
          order by coalesce(mc."recordedAt", mc."createdAt") desc
          limit 1
        ) latest_mc
        where latest_mc."bloodPressureMm" >= 140
          or latest_mc."bloodPressureHg" >= 90
          or exists (
            select 1 from unnest(latest_mc.allergies) as a
            where lower(trim(a)) not in ('', 'none', 'n/a', 'na', 'nil', 'no', '-')
          )
          or exists (
            select 1 from unnest(latest_mc."particularSickness") as s
            where lower(trim(s)) not in ('', 'none', 'n/a', 'na', 'nil', 'no', '-')
          )
      )`,
    );
  }

  if (filter === 'RECALL') {
    baseQuery = baseQuery.where(
      sql<boolean>`not exists (
        select 1 from "Reservation" nr
        where nr."patientId" = p.id
          and nr."organizationId" = ${organizationId}
          and nr."isArchived" = false
          and nr.status in ('PENDING', 'ENCOUNTER')
          and nr."endTime" >= ${now}
          ${nrStaffFilter}
      ) and (
        exists (
          select 1
          from "MedicalService" ms
          inner join "MedicalCheckup" mc on mc.id = ms."medicalCheckupId"
          left join "Reservation" r on r.id = mc."reservationId"
          where ms."organizationId" = ${organizationId}
            and ms.approved = true
            and ms.status = 'PENDING'
            and coalesce(mc."patientRefId", r."patientId") = p.id
            ${staffCheckupFilter}
        )
        or (
          select max(lr."startTime")
          from "Reservation" lr
          where lr."patientId" = p.id
            and lr."organizationId" = ${organizationId}
            and lr."isArchived" = false
            and lr.status = 'DONE'
            ${lrStaffFilter}
        ) < ${sixMonthsAgo}
        or (
          not exists (
            select 1 from "Reservation" lr2
            where lr2."patientId" = p.id
              and lr2."organizationId" = ${organizationId}
              and lr2."isArchived" = false
              and lr2.status = 'DONE'
              ${lr2StaffFilter}
          )
          and p."lastDentalVisit" in ('A_YEAR_AGO', 'DONT_REMEMBER')
        )
      )`,
    );
  }

  const orderedQuery = baseQuery
    .select([
      'p.id',
      'p.firstName',
      'p.lastName',
      'p.age',
      'p.gender',
      'p.status',
      'p.lastDentalVisit',
      sql<number>`(
        select count(*)::int from "Reservation" r
        where r."patientId" = p.id
          and r."organizationId" = ${organizationId}
          and r."isArchived" = false
          and r.status not in ('CANCELLED', 'NO_SHOW')
          and r."startTime" >= ${from}
          and r."startTime" < ${until}
          ${rStaffFilter}
      )`.as('visitsInPeriod'),
    ])
    .orderBy(
      sql`(
        select count(*)::int from "Reservation" r
        where r."patientId" = p.id
          and r."organizationId" = ${organizationId}
          and r."isArchived" = false
          and r.status not in ('CANCELLED', 'NO_SHOW')
          and r."startTime" >= ${from}
          and r."startTime" < ${until}
          ${rStaffFilter}
      )`,
      'desc',
    )
    .orderBy('p.firstName', 'asc')
    .orderBy('p.lastName', 'asc');

  const paged = await executeWithOffsetPagination(orderedQuery, {
    page,
    perPage,
    excludeTotalCount: input.excludeTotalCount,
  });

  if (paged.items.length === 0) {
    return { ...paged, items: [] };
  }

  const patientIds = paged.items.map((item) => item.id);

  let reservationQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.patientId', 'in', patientIds);

  let checkupQuery = db
    .selectFrom('MedicalCheckup as mc')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where(
      sql<boolean>`coalesce(mc."patientRefId", r."patientId") = any(${patientIds})`,
    );

  let pendingQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('ms.organizationId', '=', organizationId)
    .where('ms.approved', '=', true)
    .where('ms.status', '=', 'PENDING')
    .where(
      sql<boolean>`coalesce(mc."patientRefId", r."patientId") = any(${patientIds})`,
    );

  if (scopedStaffId) {
    reservationQuery = reservationQuery.where('r.staffId', '=', scopedStaffId);
    checkupQuery = checkupQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
    pendingQuery = pendingQuery
      .where('r.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.staffId', '=', scopedStaffId);
  }

  const [reservationRows, checkupRows, pendingRows] = await Promise.all([
    reservationQuery
      .groupBy('r.patientId')
      .select([
        'r.patientId',
        sql<number>`count(*) filter (where r.status not in ('CANCELLED', 'NO_SHOW'))::int`.as(
          'totalVisits',
        ),
        sql<Date | null>`max(r."startTime") filter (where r.status = 'DONE')`.as(
          'lastCompletedVisitAt',
        ),
        sql<Date | null>`min(r."startTime") filter (where r.status in ('PENDING', 'ENCOUNTER') and r."endTime" >= ${now})`.as(
          'nextVisitAt',
        ),
      ])
      .execute(),
    checkupQuery
      .select([
        sql<string | null>`coalesce(mc."patientRefId", r."patientId")`.as(
          'patientId',
        ),
        'mc.bloodPressureMm',
        'mc.bloodPressureHg',
        'mc.particularSickness',
        'mc.allergies',
      ])
      .orderBy(sql`coalesce(mc."recordedAt", mc."createdAt")`, 'desc')
      .execute(),
    pendingQuery
      .groupBy(sql`coalesce(mc."patientRefId", r."patientId")`)
      .select([
        sql<string | null>`coalesce(mc."patientRefId", r."patientId")`.as(
          'patientId',
        ),
        sql<number>`count(ms.id)::int`.as('pendingCount'),
      ])
      .execute(),
  ]);

  const resMap = new Map(reservationRows.map((row) => [row.patientId, row]));

  const checkupMap = new Map<
    string,
    {
      bloodPressureMm: number;
      bloodPressureHg: number;
      particularSickness: string[];
      allergies: string[];
    }
  >();

  for (const row of checkupRows) {
    if (!row.patientId || checkupMap.has(row.patientId)) continue;

    checkupMap.set(row.patientId, row);
  }

  const pendingMap = new Map<string, number>();

  for (const row of pendingRows) {
    if (row.patientId) pendingMap.set(row.patientId, row.pendingCount);
  }

  return {
    ...paged,
    items: paged.items.map((patient) => {
      const res = resMap.get(patient.id);
      const checkup = checkupMap.get(patient.id);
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

      const lastCompleted = res?.lastCompletedVisitAt ?? null;
      const nextVisitAt = res?.nextVisitAt ?? null;
      const pendingServicesCount = pendingMap.get(patient.id) ?? 0;

      const needsRecall =
        !nextVisitAt &&
        (pendingServicesCount > 0 ||
          (lastCompleted !== null && lastCompleted < sixMonthsAgo) ||
          (lastCompleted === null &&
            (patient.lastDentalVisit === 'A_YEAR_AGO' ||
              patient.lastDentalVisit === 'DONT_REMEMBER')));

      return {
        id: patient.id,
        name: `${patient.firstName} ${patient.lastName}`.trim(),
        age: patient.age,
        gender: patient.gender,
        status: patient.status,
        visitsInPeriod: patient.visitsInPeriod,
        totalVisits: res?.totalVisits ?? 0,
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
    }),
  };
};
