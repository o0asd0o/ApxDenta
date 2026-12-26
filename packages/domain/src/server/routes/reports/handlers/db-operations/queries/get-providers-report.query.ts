import type { ReportDateRangeInput } from '@repo/schemas';
import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';

import { toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type ProvidersParams = {
  access: ReportAccess;
  input: ReportDateRangeInput;
};

const SIXTY_DAYS_MS = 60 * 86_400_000;

export const getProvidersReport = async ({
  access,
  input,
}: ProvidersParams) => {
  const { db, organizationId, canViewFinance, scopedStaffId } = access;
  const { from, until } = input;
  const now = new Date();
  const soonThreshold = new Date(now.getTime() + SIXTY_DAYS_MS);

  let doctorsQuery = db
    .selectFrom('Staff as s')
    .leftJoin('SpecialistsRecord as sr', 'sr.id', 's.specialistsRecordId')
    .where('s.organizationId', '=', organizationId)
    .where('s.type', '=', 'DOCTOR')
    .where((eb) =>
      eb.or([eb('s.isArchived', '=', false), eb('s.isArchived', 'is', null)]),
    );

  let doctorReservationsQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let doctorCheckupsQuery = db
    .selectFrom('MedicalCheckup as mc')
    .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let doctorMedicalPlanQuery = db
    .selectFrom('MedicalService as ms')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'ms.medicalCheckupId')
    .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let doctorCosmeticPlanQuery = db
    .selectFrom('CosmeticService as cs')
    .innerJoin('MedicalCheckup as mc', 'mc.id', 'cs.medicalCheckupId')
    .innerJoin('Reservation as r', 'r.id', 'mc.reservationId')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let peripheralSetReservationsQuery = db
    .selectFrom('Reservation as r')
    .where('r.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.peripheralSetId', 'is not', null)
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until);

  let certificationsQuery = db
    .selectFrom('StaffCertification as sc')
    .innerJoin('Staff as s', 's.id', 'sc.staffId')
    .where('s.organizationId', '=', organizationId)
    .where((eb) =>
      eb.or([eb('s.isArchived', '=', false), eb('s.isArchived', 'is', null)]),
    );

  if (scopedStaffId) {
    doctorsQuery = doctorsQuery.where('s.id', '=', scopedStaffId);
    doctorReservationsQuery = doctorReservationsQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    doctorCheckupsQuery = doctorCheckupsQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    doctorMedicalPlanQuery = doctorMedicalPlanQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    doctorCosmeticPlanQuery = doctorCosmeticPlanQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    peripheralSetReservationsQuery = peripheralSetReservationsQuery.where(
      'r.staffId',
      '=',
      scopedStaffId,
    );
    certificationsQuery = certificationsQuery.where(
      'sc.staffId',
      '=',
      scopedStaffId,
    );
  }

  const [
    doctorRows,
    doctorReservationRows,
    doctorCheckupRows,
    doctorMedicalPlanRows,
    doctorCosmeticPlanRows,
    doctorBillRows,
    peripheralSetRows,
    peripheralSetReservationRows,
    certificationRows,
  ] = await Promise.all([
    doctorsQuery
      .select([
        's.id',
        sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as('name'),
        's.position',
        's.employmentType',
        's.status',
        'sr.title as specialty',
      ])
      .orderBy('s.firstName', 'asc')
      .orderBy('s.lastName', 'asc')
      .execute(),
    doctorReservationsQuery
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
    doctorCheckupsQuery
      .groupBy('r.staffId')
      .select([
        'r.staffId',
        sql<number>`count(mc.id)::int`.as('checkupsCount'),
        sql<number>`count(mc.id) filter (where mc."recordedAt" is not null)::int`.as(
          'recordsCount',
        ),
      ])
      .execute(),
    doctorMedicalPlanQuery
      .groupBy('r.staffId')
      .select([
        'r.staffId',
        sql<number>`count(ms.id)::int`.as('proposed'),
        sql<number>`count(ms.id) filter (where ms.approved = true)::int`.as(
          'approved',
        ),
      ])
      .execute(),
    doctorCosmeticPlanQuery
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
    db
      .selectFrom('PeripheralSet as ps')
      .where('ps.organizationId', '=', organizationId)
      .select([
        'ps.id',
        'ps.name',
        'ps.description',
        'ps.isActive',
        sql<number>`(select count(*)::int from "PeripheralUnit" pu where pu."peripheralSetId" = ps.id and pu."isActive" = true)`.as(
          'assignedUnitsCount',
        ),
      ])
      .orderBy('ps.isActive', 'desc')
      .orderBy('ps.name', 'asc')
      .execute(),
    peripheralSetReservationsQuery
      .groupBy('r.peripheralSetId')
      .select([
        'r.peripheralSetId',
        sql<number>`count(r.id)::int`.as('totalVisits'),
        sql<number>`count(r.id) filter (where r.status = 'DONE')::int`.as(
          'completedVisits',
        ),
        sql<number>`coalesce(sum(r.duration) filter (where r.status not in ('CANCELLED', 'NO_SHOW')), 0)::int`.as(
          'bookedMinutes',
        ),
      ])
      .execute(),
    certificationsQuery
      .select([
        'sc.id',
        'sc.name',
        'sc.issuer',
        'sc.issueDate',
        'sc.expiryDate',
        'sc.credentialId',
        's.type as staffType',
        sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as(
          'staffName',
        ),
      ])
      .orderBy('sc.expiryDate', 'asc')
      .execute(),
  ]);

  const resByDoctor = new Map(
    doctorReservationRows.map((row) => [row.staffId, row]),
  );

  const checkupsByDoctor = new Map(
    doctorCheckupRows.map((row) => [row.staffId, row]),
  );

  const billsByDoctor = new Map(
    doctorBillRows.map((row) => [
      row.staffId,
      {
        billedTotal: roundMoney(Number(row.billedTotal)),
        collectedTotal: roundMoney(Number(row.collectedTotal)),
      },
    ]),
  );

  const planByDoctor = new Map<
    string,
    { proposed: number; approved: number }
  >();

  for (const row of [...doctorMedicalPlanRows, ...doctorCosmeticPlanRows]) {
    const current = planByDoctor.get(row.staffId) ?? {
      proposed: 0,
      approved: 0,
    };

    current.proposed += row.proposed;
    current.approved += row.approved;
    planByDoctor.set(row.staffId, current);
  }

  let totalChairMinutes = 0;
  let totalDoctorVisits = 0;
  let totalDoctorCompleted = 0;
  let totalDoctorBilled = 0;

  const doctors = doctorRows
    .map((doc) => {
      const res = resByDoctor.get(doc.id);
      const checkup = checkupsByDoctor.get(doc.id);
      const plan = planByDoctor.get(doc.id) ?? { proposed: 0, approved: 0 };
      const bill = billsByDoctor.get(doc.id);

      const totalVisits = res?.totalVisits ?? 0;
      const completedVisits = res?.completedVisits ?? 0;
      const cancelledVisits = res?.cancelledVisits ?? 0;
      const noShowVisits = res?.noShowVisits ?? 0;
      const chairMinutes = res?.chairMinutes ?? 0;
      const chairHours = Math.round((chairMinutes / 60) * 10) / 10;
      const billedTotal = canViewFinance ? (bill?.billedTotal ?? 0) : null;

      totalChairMinutes += chairMinutes;
      totalDoctorVisits += totalVisits;
      totalDoctorCompleted += completedVisits;

      if (billedTotal !== null) {
        totalDoctorBilled = roundMoney(totalDoctorBilled + billedTotal);
      }

      return {
        id: doc.id,
        name: doc.name,
        position: doc.position,
        specialty: doc.specialty ?? 'General Dentistry',
        employmentType: doc.employmentType,
        status: doc.status ?? 'ACTIVE',
        totalVisits,
        completedVisits,
        cancelledVisits,
        noShowVisits,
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
    })
    .sort(
      (a, b) =>
        b.completedVisits - a.completedVisits ||
        b.totalVisits - a.totalVisits ||
        a.name.localeCompare(b.name),
    );

  const resBySet = new Map<
    string,
    { totalVisits: number; completedVisits: number; bookedMinutes: number }
  >();

  let totalSetMinutes = 0;

  for (const row of peripheralSetReservationRows) {
    if (!row.peripheralSetId) continue;

    totalSetMinutes += row.bookedMinutes;
    resBySet.set(row.peripheralSetId, {
      totalVisits: row.totalVisits,
      completedVisits: row.completedVisits,
      bookedMinutes: row.bookedMinutes,
    });
  }

  const peripheralSets = peripheralSetRows
    .map((set) => {
      const usage = resBySet.get(set.id);
      const bookedMinutes = usage?.bookedMinutes ?? 0;

      return {
        id: set.id,
        name: set.name,
        description: set.description,
        isActive: set.isActive,
        assignedUnitsCount: set.assignedUnitsCount,
        totalVisits: usage?.totalVisits ?? 0,
        completedVisits: usage?.completedVisits ?? 0,
        bookedHours: Math.round((bookedMinutes / 60) * 10) / 10,
        utilizationShare: toRate(bookedMinutes, totalSetMinutes),
      };
    })
    .sort(
      (a, b) =>
        b.bookedHours - a.bookedHours ||
        b.totalVisits - a.totalVisits ||
        a.name.localeCompare(b.name),
    );

  let expiredCertificationsCount = 0;
  let expiringSoonCertificationsCount = 0;

  const certifications = certificationRows.map((cert) => {
    let complianceStatus: 'EXPIRED' | 'EXPIRING_SOON' | 'VALID' | 'NO_EXPIRY' =
      'NO_EXPIRY';

    if (cert.expiryDate) {
      if (cert.expiryDate < now) {
        complianceStatus = 'EXPIRED';
        expiredCertificationsCount += 1;
      } else if (cert.expiryDate <= soonThreshold) {
        complianceStatus = 'EXPIRING_SOON';
        expiringSoonCertificationsCount += 1;
      } else {
        complianceStatus = 'VALID';
      }
    }

    return {
      id: cert.id,
      staffName: cert.staffName,
      staffType: cert.staffType,
      name: cert.name,
      issuer: cert.issuer,
      credentialId: cert.credentialId,
      issueDate: cert.issueDate,
      expiryDate: cert.expiryDate,
      complianceStatus,
    };
  });

  const activeDoctorsCount = doctors.filter(
    (doc) => doc.status === 'ACTIVE',
  ).length;

  const activePeripheralSetsCount = peripheralSets.filter(
    (set) => set.isActive,
  ).length;

  const totalChairHours = Math.round((totalChairMinutes / 60) * 10) / 10;

  return {
    canViewFinance,
    summary: {
      activeDoctorsCount,
      totalDoctorsCount: doctors.length,
      totalChairHours,
      totalDoctorVisits,
      doctorCompletionRate: toRate(totalDoctorCompleted, totalDoctorVisits),
      averageVisitsPerDoctor:
        activeDoctorsCount > 0
          ? Math.round((totalDoctorVisits / activeDoctorsCount) * 10) / 10
          : 0,
      averageBilledPerChairHour:
        canViewFinance && totalChairHours > 0
          ? roundMoney(totalDoctorBilled / totalChairHours)
          : null,
      activePeripheralSetsCount,
      expiredCertificationsCount,
      expiringSoonCertificationsCount,
    },
    doctors,
    peripheralSets,
    certifications,
  };
};
