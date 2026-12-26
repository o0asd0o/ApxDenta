import { sql } from 'kysely';

import type { DatabaseInstance, ReservationStatus } from '@/db';

import type { DashboardOverviewInput } from '../../get-overview';
import {
  classifyCertificationExpiry,
  cleanClinicalAlerts,
  mergePendingDocumentation,
  toRate,
} from './__helpers';

const CERTIFICATION_WINDOW_DAYS = 90;
const DAY_MS = 86_400_000;
const PENDING_DOCS_LIMIT = 10;
const UPCOMING_DAYS_OFF_LIMIT = 5;

export type DoctorQueueItem = {
  reservationId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: ReservationStatus;
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientAvatarUrl: string | null;
  treatmentId: string;
  treatmentName: string;
  peripheralSetName: string | null;
  hasCheckup: boolean;
  hasCheckupDraft: boolean;
  hasRecord: boolean;
  hasRecordDraft: boolean;
  allergies: string[];
  particularSickness: string[];
};

export type DoctorPendingDocKind =
  | 'checkup_draft'
  | 'record_draft'
  | 'missing_record';

export type DoctorPendingDocResume = 'checkup' | 'record';

export type DoctorPendingDocItem = {
  reservationId: string;
  startTime: Date;
  endTime: Date;
  reservationStatus: ReservationStatus;
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientAvatarUrl: string | null;
  treatmentName: string;
  kind: DoctorPendingDocKind;
  resume: DoctorPendingDocResume;
};

export type DoctorClinicalSnapshot = {
  totalVisits: number;
  completedVisits: number;
  uniquePatientsSeen: number;
  completionRate: number;
  caseAcceptanceRate: number;
  approvedServicesCount: number;
  proposedServicesCount: number;
  cancelledCount: number;
  noShowCount: number;
  cancelledOrNoShowCount: number;
};

export type DoctorUpcomingDayOff = {
  id: string;
  name: string;
  from: Date;
  to: Date | null;
  repeat: boolean;
};

export type DoctorCertificationAlertStatus = 'EXPIRED' | 'EXPIRING_SOON';

export type DoctorCertificationAlert = {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date;
  credentialId: string | null;
  credentialUrl: string | null;
  status: DoctorCertificationAlertStatus;
  daysUntilExpiry: number;
};

export type DoctorDashboardOverview = {
  hasLinkedStaff: boolean;
  todayQueue: DoctorQueueItem[];
  pendingDocumentation: {
    totalCount: number;
    items: DoctorPendingDocItem[];
  };
  clinicalSnapshot: DoctorClinicalSnapshot;
  upcomingDaysOff: DoctorUpcomingDayOff[];
  certificationAlerts: DoctorCertificationAlert[];
};

type DoctorDashboardQueryParams = {
  db: DatabaseInstance;
  organizationId: string;
  staffId: string | null;
  userId: string;
  input: DashboardOverviewInput;
  now?: Date;
};

const emptyClinicalSnapshot = (): DoctorClinicalSnapshot => ({
  totalVisits: 0,
  completedVisits: 0,
  uniquePatientsSeen: 0,
  completionRate: 0,
  caseAcceptanceRate: 0,
  approvedServicesCount: 0,
  proposedServicesCount: 0,
  cancelledCount: 0,
  noShowCount: 0,
  cancelledOrNoShowCount: 0,
});

const queryTodayQueue = async (
  db: DatabaseInstance,
  organizationId: string,
  staffId: string,
  userId: string,
  timeZone: string,
  now: Date,
): Promise<DoctorQueueItem[]> => {
  const rows = await db
    .selectFrom('Reservation as r')
    .innerJoin('Patient as p', 'p.id', 'r.patientId')
    .leftJoin('File as pf', 'pf.id', 'p.avatarId')
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .leftJoin('PeripheralSet as ps', 'ps.id', 'r.peripheralSetId')
    .where('r.organizationId', '=', organizationId)
    .where('p.organizationId', '=', organizationId)
    .where('t.organizationId', '=', organizationId)
    .where('r.staffId', '=', staffId)
    .where('r.isArchived', '=', false)
    .where(
      sql<boolean>`((r."startTime")::timestamptz at time zone ${timeZone})::date = (${now}::timestamptz at time zone ${timeZone})::date`,
    )
    .select([
      'r.id as reservationId',
      'r.startTime',
      'r.endTime',
      'r.duration',
      'r.status',
      'p.id as patientId',
      'p.firstName as patientFirstName',
      'p.lastName as patientLastName',
      'pf.url as patientAvatarUrl',
      't.id as treatmentId',
      't.name as treatmentName',
      'ps.name as peripheralSetName',
      sql<boolean>`exists (select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id)`.as(
        'hasCheckup',
      ),
      sql<boolean>`exists (select 1 from "MedicalCheckupDraft" mcd where mcd."reservationId" = r.id and mcd."userId" = ${userId} and mcd."organizationId" = ${organizationId})`.as(
        'hasCheckupDraft',
      ),
      sql<boolean>`exists (select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id and mc."recordedAt" is not null)`.as(
        'hasRecord',
      ),
      sql<boolean>`exists (select 1 from "MedicalRecordDraft" mrd inner join "MedicalCheckup" mc on mc.id = mrd."checkupId" where mc."reservationId" = r.id and mrd."userId" = ${userId} and mrd."organizationId" = ${organizationId} and mc."recordedAt" is null)`.as(
        'hasRecordDraft',
      ),
    ])
    .orderBy('r.startTime', 'asc')
    .orderBy('r.id', 'asc')
    .execute();

  if (rows.length === 0) return [];

  const patientIds = Array.from(new Set(rows.map((row) => row.patientId)));

  const alertRows = await db
    .selectFrom('MedicalCheckup as mc')
    .leftJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('mc.patientRefId', 'in', patientIds)
    .where((eb) =>
      eb.or([
        eb('mc.reservationId', 'is', null),
        eb.and([
          eb('r.organizationId', '=', organizationId),
          eb('r.isArchived', '=', false),
        ]),
      ]),
    )
    .distinctOn('mc.patientRefId')
    .select(['mc.patientRefId', 'mc.allergies', 'mc.particularSickness'])
    .orderBy('mc.patientRefId', 'asc')
    .orderBy(sql`case when mc.status = 'LATEST' then 0 else 1 end`, 'asc')
    .orderBy('mc.createdAt', 'desc')
    .orderBy('mc.id', 'desc')
    .execute();

  const alertsByPatient = new Map<
    string,
    { allergies: string[]; particularSickness: string[] }
  >();

  for (const alertRow of alertRows) {
    if (!alertRow.patientRefId) continue;

    alertsByPatient.set(alertRow.patientRefId, {
      allergies: cleanClinicalAlerts(alertRow.allergies),
      particularSickness: cleanClinicalAlerts(alertRow.particularSickness),
    });
  }

  return rows.map((row) => {
    const alerts = alertsByPatient.get(row.patientId);

    return {
      reservationId: row.reservationId,
      startTime: row.startTime,
      endTime: row.endTime,
      duration: row.duration,
      status: row.status,
      patientId: row.patientId,
      patientFirstName: row.patientFirstName,
      patientLastName: row.patientLastName,
      patientAvatarUrl: row.patientAvatarUrl,
      treatmentId: row.treatmentId,
      treatmentName: row.treatmentName,
      peripheralSetName: row.peripheralSetName,
      hasCheckup: row.hasCheckup,
      hasCheckupDraft: row.hasCheckupDraft,
      hasRecord: row.hasRecord,
      hasRecordDraft: row.hasRecordDraft,
      allergies: alerts?.allergies ?? [],
      particularSickness: alerts?.particularSickness ?? [],
    };
  });
};

const queryPendingDocumentation = async (
  db: DatabaseInstance,
  organizationId: string,
  staffId: string | null,
  userId: string,
): Promise<{ totalCount: number; items: DoctorPendingDocItem[] }> => {
  const [checkupDraftRows, recordDraftRows, unfinalizedRows] =
    await Promise.all([
      db
        .selectFrom('MedicalCheckupDraft as mcd')
        .innerJoin('Reservation as r', 'r.id', 'mcd.reservationId')
        .innerJoin('Patient as p', 'p.id', 'r.patientId')
        .leftJoin('File as pf', 'pf.id', 'p.avatarId')
        .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
        .where('mcd.organizationId', '=', organizationId)
        .where('mcd.userId', '=', userId)
        .where('r.organizationId', '=', organizationId)
        .where('p.organizationId', '=', organizationId)
        .where('t.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
        .where(
          sql<boolean>`not exists (select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id and mc."recordedAt" is not null)`,
        )
        .select([
          'r.id as reservationId',
          'r.startTime',
          'r.endTime',
          'r.status as reservationStatus',
          'p.id as patientId',
          'p.firstName as patientFirstName',
          'p.lastName as patientLastName',
          'pf.url as patientAvatarUrl',
          't.name as treatmentName',
        ])
        .execute(),
      db
        .selectFrom('MedicalRecordDraft as mrd')
        .innerJoin('MedicalCheckup as mc', 'mc.id', 'mrd.checkupId')
        .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
        .innerJoin('Patient as p', 'p.id', 'r.patientId')
        .leftJoin('File as pf', 'pf.id', 'p.avatarId')
        .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
        .where('mrd.organizationId', '=', organizationId)
        .where('mrd.userId', '=', userId)
        .where('mc.recordedAt', 'is', null)
        .where('r.organizationId', '=', organizationId)
        .where('p.organizationId', '=', organizationId)
        .where('t.organizationId', '=', organizationId)
        .where('r.isArchived', '=', false)
        .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
        .select([
          'r.id as reservationId',
          'r.startTime',
          'r.endTime',
          'r.status as reservationStatus',
          'p.id as patientId',
          'p.firstName as patientFirstName',
          'p.lastName as patientLastName',
          'pf.url as patientAvatarUrl',
          't.name as treatmentName',
        ])
        .execute(),
      staffId
        ? db
            .selectFrom('Reservation as r')
            .innerJoin('Patient as p', 'p.id', 'r.patientId')
            .leftJoin('File as pf', 'pf.id', 'p.avatarId')
            .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
            .where('r.organizationId', '=', organizationId)
            .where('p.organizationId', '=', organizationId)
            .where('t.organizationId', '=', organizationId)
            .where('r.staffId', '=', staffId)
            .where('r.isArchived', '=', false)
            .where('r.status', 'in', ['ENCOUNTER', 'DONE'])
            .where(
              sql<boolean>`not exists (select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id and mc."recordedAt" is not null)`,
            )
            .select([
              'r.id as reservationId',
              'r.startTime',
              'r.endTime',
              'r.status as reservationStatus',
              'p.id as patientId',
              'p.firstName as patientFirstName',
              'p.lastName as patientLastName',
              'pf.url as patientAvatarUrl',
              't.name as treatmentName',
              sql<boolean>`exists (select 1 from "MedicalCheckup" mc where mc."reservationId" = r.id)`.as(
                'hasCheckup',
              ),
            ])
            .execute()
        : Promise.resolve([]),
    ]);

  const merged = mergePendingDocumentation(
    recordDraftRows,
    checkupDraftRows,
    unfinalizedRows,
  );

  return {
    totalCount: merged.length,
    items: merged.slice(0, PENDING_DOCS_LIMIT),
  };
};

const queryClinicalSnapshot = async (
  db: DatabaseInstance,
  organizationId: string,
  staffId: string,
  from: Date,
  until: Date,
): Promise<DoctorClinicalSnapshot> => {
  const [visitStats, medicalStats, cosmeticStats] = await Promise.all([
    db
      .selectFrom('Reservation as r')
      .where('r.organizationId', '=', organizationId)
      .where('r.staffId', '=', staffId)
      .where('r.isArchived', '=', false)
      .where('r.startTime', '>=', from)
      .where('r.startTime', '<', until)
      .select([
        sql<number>`count(*)::int`.as('totalVisits'),
        sql<number>`count(*) filter (where r.status = 'DONE')::int`.as(
          'completedVisits',
        ),
        sql<number>`count(*) filter (where r.status = 'CANCELLED')::int`.as(
          'cancelledCount',
        ),
        sql<number>`count(*) filter (where r.status = 'NO_SHOW')::int`.as(
          'noShowCount',
        ),
        sql<number>`count(distinct r."patientId") filter (where r.status not in ('CANCELLED', 'NO_SHOW'))::int`.as(
          'uniquePatientsSeen',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('MedicalService as ms')
      .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
      .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
      .where('ms.organizationId', '=', organizationId)
      .where('r.organizationId', '=', organizationId)
      .where('r.staffId', '=', staffId)
      .where('r.isArchived', '=', false)
      .where('r.startTime', '>=', from)
      .where('r.startTime', '<', until)
      .select([
        sql<number>`count(*)::int`.as('proposed'),
        sql<number>`count(*) filter (where ms.approved = true)::int`.as(
          'approved',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('CosmeticService as cs')
      .innerJoin('MedicalCheckup as mc', 'mc.id', 'cs.medicalCheckupId')
      .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
      .where('cs.organizationId', '=', organizationId)
      .where('r.organizationId', '=', organizationId)
      .where('r.staffId', '=', staffId)
      .where('r.isArchived', '=', false)
      .where('r.startTime', '>=', from)
      .where('r.startTime', '<', until)
      .select([
        sql<number>`count(*)::int`.as('proposed'),
        sql<number>`count(*) filter (where cs.approved = true)::int`.as(
          'approved',
        ),
      ])
      .executeTakeFirstOrThrow(),
  ]);

  const proposedServicesCount = medicalStats.proposed + cosmeticStats.proposed;
  const approvedServicesCount = medicalStats.approved + cosmeticStats.approved;

  const cancelledOrNoShowCount =
    visitStats.cancelledCount + visitStats.noShowCount;

  return {
    totalVisits: visitStats.totalVisits,
    completedVisits: visitStats.completedVisits,
    uniquePatientsSeen: visitStats.uniquePatientsSeen,
    completionRate: toRate(visitStats.completedVisits, visitStats.totalVisits),
    caseAcceptanceRate: toRate(approvedServicesCount, proposedServicesCount),
    approvedServicesCount,
    proposedServicesCount,
    cancelledCount: visitStats.cancelledCount,
    noShowCount: visitStats.noShowCount,
    cancelledOrNoShowCount,
  };
};

const queryUpcomingDaysOff = async (
  db: DatabaseInstance,
  organizationId: string,
  staffId: string,
  timeZone: string,
  now: Date,
): Promise<DoctorUpcomingDayOff[]> => {
  const rows = await db
    .selectFrom('DayOff as d')
    .innerJoin('_StaffDayOff as sd', 'sd.A', 'd.id')
    .innerJoin('Staff as s', 's.id', 'sd.B')
    .where('sd.B', '=', staffId)
    .where('s.organizationId', '=', organizationId)
    .where(
      sql<boolean>`((coalesce(d."to", d."from"))::timestamptz at time zone ${timeZone})::date >= (${now}::timestamptz at time zone ${timeZone})::date`,
    )
    .select(['d.id', 'd.name', 'd.from', 'd.to', 'd.repeat'])
    .orderBy('d.from', 'asc')
    .orderBy('d.id', 'asc')
    .limit(UPCOMING_DAYS_OFF_LIMIT)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    from: row.from,
    to: row.to,
    repeat: Boolean(row.repeat),
  }));
};

const queryCertificationAlerts = async (
  db: DatabaseInstance,
  organizationId: string,
  staffId: string,
  timeZone: string,
  now: Date,
): Promise<DoctorCertificationAlert[]> => {
  const queryCutoff = new Date(
    now.getTime() + (CERTIFICATION_WINDOW_DAYS + 1) * DAY_MS,
  );

  const rows = await db
    .selectFrom('StaffCertification as sc')
    .innerJoin('Staff as s', 's.id', 'sc.staffId')
    .where('sc.staffId', '=', staffId)
    .where('s.organizationId', '=', organizationId)
    .where('sc.expiryDate', 'is not', null)
    .where('sc.expiryDate', '<=', queryCutoff)
    .select([
      'sc.id',
      'sc.name',
      'sc.issuer',
      'sc.issueDate',
      'sc.expiryDate',
      'sc.credentialId',
      'sc.credentialUrl',
    ])
    .orderBy('sc.expiryDate', 'asc')
    .orderBy('sc.id', 'asc')
    .execute();

  const alerts: DoctorCertificationAlert[] = [];

  for (const row of rows) {
    if (!row.expiryDate) continue;

    const classification = classifyCertificationExpiry(
      row.expiryDate,
      now,
      timeZone,
      CERTIFICATION_WINDOW_DAYS,
    );

    if (!classification) continue;

    alerts.push({
      id: row.id,
      name: row.name,
      issuer: row.issuer,
      issueDate: row.issueDate,
      expiryDate: row.expiryDate,
      credentialId: row.credentialId,
      credentialUrl: row.credentialUrl,
      status: classification.status,
      daysUntilExpiry: classification.daysUntilExpiry,
    });
  }

  return alerts;
};

export const getDoctorDashboardOverview = async ({
  db,
  organizationId,
  staffId,
  userId,
  input,
  now = new Date(),
}: DoctorDashboardQueryParams): Promise<DoctorDashboardOverview> => {
  if (!staffId) {
    const pendingDocumentation = await queryPendingDocumentation(
      db,
      organizationId,
      null,
      userId,
    );

    return {
      hasLinkedStaff: false,
      todayQueue: [],
      pendingDocumentation,
      clinicalSnapshot: emptyClinicalSnapshot(),
      upcomingDaysOff: [],
      certificationAlerts: [],
    };
  }

  const [
    todayQueue,
    pendingDocumentation,
    clinicalSnapshot,
    upcomingDaysOff,
    certificationAlerts,
  ] = await Promise.all([
    queryTodayQueue(db, organizationId, staffId, userId, input.timeZone, now),
    queryPendingDocumentation(db, organizationId, staffId, userId),
    queryClinicalSnapshot(db, organizationId, staffId, input.from, input.until),
    queryUpcomingDaysOff(db, organizationId, staffId, input.timeZone, now),
    queryCertificationAlerts(db, organizationId, staffId, input.timeZone, now),
  ]);

  return {
    hasLinkedStaff: true,
    todayQueue,
    pendingDocumentation,
    clinicalSnapshot,
    upcomingDaysOff,
    certificationAlerts,
  };
};
