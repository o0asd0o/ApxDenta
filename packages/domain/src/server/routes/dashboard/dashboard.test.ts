import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import {
  buildTimeBuckets,
  calculateChangePercent,
  calculatePatientBreakdown,
  classifyCertificationExpiry,
  cleanClinicalAlerts,
  getPreviousPeriod,
  mergeExpenseCategories,
  mergePendingDocumentation,
  resolveGranularity,
  toRate,
} from './handlers/db-operations/queries/__helpers';
import { inputSchema } from './handlers/get-overview';
import dashboardRouter from './index';

describe('dashboard overview helpers', () => {
  it('selects day, week, month, or year granularity from the date span', () => {
    expect(
      resolveGranularity(
        new Date('2026-12-01T00:00:00Z'),
        new Date('2026-12-22T00:00:00Z'),
      ),
    ).toBe('day');
    expect(
      resolveGranularity(
        new Date('2026-12-01T00:00:00Z'),
        new Date('2026-12-23T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-11-24T00:00:00Z'),
        new Date('2026-12-24T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-10-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-07-01T00:00:00Z'),
        new Date('2026-12-24T00:00:00Z'),
      ),
    ).toBe('month');
    expect(
      resolveGranularity(
        new Date('2024-01-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('month');
    expect(
      resolveGranularity(
        new Date('2023-01-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('year');
  });

  it('builds contiguous day buckets in the requested timezone', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-12-20T16:00:00Z'),
      new Date('2026-12-23T16:00:00Z'),
      'Asia/Manila',
      'day',
    );

    expect(buckets).toEqual([
      { key: '2026-12-21', label: 'Dec 21', rangeLabel: 'Dec 21, 2026' },
      { key: '2026-12-22', label: 'Dec 22', rangeLabel: 'Dec 22, 2026' },
      { key: '2026-12-23', label: 'Dec 23', rangeLabel: 'Dec 23, 2026' },
    ]);
  });

  it('builds month buckets with year suffixes when spanning years', () => {
    const sameYear = buildTimeBuckets(
      new Date('2026-07-01T00:00:00Z'),
      new Date('2026-10-01T00:00:00Z'),
      'UTC',
      'month',
    );

    expect(sameYear).toEqual([
      { key: '2026-07-01', label: 'JUL', rangeLabel: 'July 2026' },
      { key: '2026-08-01', label: 'AUG', rangeLabel: 'August 2026' },
      { key: '2026-09-01', label: 'SEP', rangeLabel: 'September 2026' },
    ]);

    const crossYear = buildTimeBuckets(
      new Date('2025-11-01T00:00:00Z'),
      new Date('2026-02-01T00:00:00Z'),
      'UTC',
      'month',
    );

    expect(crossYear).toEqual([
      { key: '2025-11-01', label: 'NOV 25', rangeLabel: 'November 2025' },
      { key: '2025-12-01', label: 'DEC 25', rangeLabel: 'December 2025' },
      { key: '2026-01-01', label: 'JAN 26', rangeLabel: 'January 2026' },
    ]);
  });

  it('aligns week buckets to ISO Mondays with clamped date-range labels', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-11-24T00:00:00Z'),
      new Date('2026-12-24T00:00:00Z'),
      'UTC',
      'week',
    );

    expect(buckets).toEqual([
      {
        key: '2026-11-23',
        label: 'Nov 24–29',
        rangeLabel: 'Nov 24 – Nov 29, 2026',
      },
      {
        key: '2026-11-30',
        label: 'Nov 30–Dec 6',
        rangeLabel: 'Nov 30 – Dec 6, 2026',
      },
      {
        key: '2026-12-07',
        label: 'Dec 7–13',
        rangeLabel: 'Dec 7 – Dec 13, 2026',
      },
      {
        key: '2026-12-14',
        label: 'Dec 14–20',
        rangeLabel: 'Dec 14 – Dec 20, 2026',
      },
      {
        key: '2026-12-21',
        label: 'Dec 21–23',
        rangeLabel: 'Dec 21 – Dec 23, 2026',
      },
    ]);
  });

  it('builds year buckets when the date span exceeds three years', () => {
    const buckets = buildTimeBuckets(
      new Date('2023-03-01T00:00:00Z'),
      new Date('2026-12-24T00:00:00Z'),
      'UTC',
      'year',
    );

    expect(buckets).toEqual([
      { key: '2023-01-01', label: '2023', rangeLabel: '2023' },
      { key: '2024-01-01', label: '2024', rangeLabel: '2024' },
      { key: '2025-01-01', label: '2025', rangeLabel: '2025' },
      { key: '2026-01-01', label: '2026', rangeLabel: '2026' },
    ]);
  });

  it('calculates previous comparison period and percentage deltas', () => {
    const from = new Date('2026-12-10T00:00:00Z');
    const until = new Date('2026-12-20T00:00:00Z');
    const previous = getPreviousPeriod(from, until);

    expect(previous.previousFrom.toISOString()).toBe(
      '2026-11-30T00:00:00.000Z',
    );
    expect(previous.previousUntil.toISOString()).toBe(
      '2026-12-10T00:00:00.000Z',
    );

    expect(calculateChangePercent(150, 100)).toBe(50);
    expect(calculateChangePercent(75, 100)).toBe(-25);
    expect(calculateChangePercent(100, 0)).toBeNull();
  });

  it('merges and ranks expense, purchase, stock order, and equipment categories with percentages', () => {
    const breakdown = mergeExpenseCategories([
      {
        category: 'RENT',
        label: 'Rent & Lease',
        color: '#0ea5e9',
        amount: 300,
      },
      {
        category: 'LAB_FEES',
        label: 'Lab Fees',
        color: '#ef4444',
        amount: 100,
      },
      {
        category: 'SUPPLIES',
        label: 'Dental Supplies',
        color: '#10b981',
        amount: 100,
      },
      {
        category: 'STOCK_ORDERS',
        label: 'Stock Orders',
        color: '#4258eb',
        amount: 200,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 150,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 150,
      },
      { category: 'OTHER', label: 'Other', color: '#64748b', amount: 0 },
    ]);

    expect(breakdown).toEqual([
      {
        category: 'RENT',
        label: 'Rent & Lease',
        color: '#0ea5e9',
        amount: 300,
        percentage: 30,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 300,
        percentage: 30,
      },
      {
        category: 'STOCK_ORDERS',
        label: 'Stock Orders',
        color: '#4258eb',
        amount: 200,
        percentage: 20,
      },
      {
        category: 'LAB_FEES',
        label: 'Lab Fees',
        color: '#ef4444',
        amount: 100,
        percentage: 10,
      },
      {
        category: 'SUPPLIES',
        label: 'Dental Supplies',
        color: '#10b981',
        amount: 100,
        percentage: 10,
      },
    ]);
  });

  it('computes patient percentages and handles zero activity', () => {
    expect(calculatePatientBreakdown(0, 0)).toEqual({
      newPatients: 0,
      newPatientsPercent: 0,
      returningPatients: 0,
      returningPatientsPercent: 0,
    });

    expect(calculatePatientBreakdown(25, 75)).toEqual({
      newPatients: 25,
      newPatientsPercent: 25,
      returningPatients: 75,
      returningPatientsPercent: 75,
    });
  });

  it('validates overview input range and timezone', () => {
    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-01T00:00:00Z'),
        until: new Date('2026-12-24T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(true);

    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-24T00:00:00Z'),
        until: new Date('2026-12-01T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(false);

    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-01T00:00:00Z'),
        until: new Date('2026-12-24T00:00:00Z'),
        timeZone: 'Not/A_Zone',
      }).success,
    ).toBe(false);
  });

  it('computes doctor clinical rates, cleans alerts, and classifies certification expiry', () => {
    expect(toRate(0, 0)).toBe(0);
    expect(toRate(2, 3)).toBe(66.7);

    expect(
      cleanClinicalAlerts([
        ' Latex ',
        'none',
        'N/A',
        '',
        'latex',
        'Penicillin',
        '-',
      ]),
    ).toEqual(['Latex', 'Penicillin']);

    const now = new Date('2026-12-26T04:00:00Z');

    expect(
      classifyCertificationExpiry(
        new Date('2026-12-20T00:00:00Z'),
        now,
        'Asia/Manila',
      ),
    ).toEqual({ status: 'EXPIRED', daysUntilExpiry: -6 });

    expect(
      classifyCertificationExpiry(
        new Date('2026-12-26T00:00:00Z'),
        now,
        'Asia/Manila',
      ),
    ).toEqual({ status: 'EXPIRING_SOON', daysUntilExpiry: 0 });

    expect(
      classifyCertificationExpiry(
        new Date('2027-03-26T00:00:00Z'),
        now,
        'Asia/Manila',
      ),
    ).toEqual({ status: 'EXPIRING_SOON', daysUntilExpiry: 90 });

    expect(
      classifyCertificationExpiry(
        new Date('2027-03-27T00:00:00Z'),
        now,
        'Asia/Manila',
      ),
    ).toBeNull();
  });

  it('merges and deduplicates pending documentation by priority', () => {
    const baseRow = (id: string, startIso: string) => ({
      reservationId: id,
      startTime: new Date(startIso),
      endTime: new Date(startIso),
      reservationStatus: 'ENCOUNTER' as const,
      patientId: `p-${id}`,
      patientFirstName: 'Ana',
      patientLastName: 'Cruz',
      patientAvatarUrl: null,
      treatmentName: 'Oral Prophylaxis',
    });

    const merged = mergePendingDocumentation(
      [baseRow('res-1', '2026-12-26T01:00:00Z')],
      [
        baseRow('res-1', '2026-12-26T01:00:00Z'),
        baseRow('res-2', '2026-12-26T02:00:00Z'),
      ],
      [
        { ...baseRow('res-1', '2026-12-26T01:00:00Z'), hasCheckup: true },
        { ...baseRow('res-3', '2026-12-25T03:00:00Z'), hasCheckup: true },
        { ...baseRow('res-4', '2026-12-25T04:00:00Z'), hasCheckup: false },
      ],
    );

    expect(
      merged.map((item) => ({
        id: item.reservationId,
        kind: item.kind,
        resume: item.resume,
      })),
    ).toEqual([
      { id: 'res-1', kind: 'record_draft', resume: 'record' },
      { id: 'res-2', kind: 'checkup_draft', resume: 'checkup' },
      { id: 'res-4', kind: 'missing_record', resume: 'checkup' },
      { id: 'res-3', kind: 'missing_record', resume: 'record' },
    ]);
  });
});

const FORBIDDEN_DOCTOR_KEYS = new Set([
  'amount',
  'price',
  'pricePerDuration',
  'unitPrice',
  'totalAsset',
  'liquidBalance',
  'income',
  'expense',
  'totalIncome',
  'totalExpense',
  'totalNetCashflow',
  'bills',
  'bill',
  'directCost',
  'tendered',
]);

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('dashboard.getOverview role integration', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const orgId = crypto.randomUUID();
  const ownerUserId = crypto.randomUUID();
  const adminUserId = crypto.randomUUID();
  const genStaffUserId = crypto.randomUUID();
  const doctorAUserId = crypto.randomUUID();
  const doctorBUserId = crypto.randomUUID();
  const unlinkedDoctorUserId = crypto.randomUUID();
  const doctorAAccountId = crypto.randomUUID();
  const doctorBAccountId = crypto.randomUUID();
  const doctorAStaffId = crypto.randomUUID();
  const doctorBStaffId = crypto.randomUUID();
  const treatmentId = crypto.randomUUID();
  const peripheralSetId = crypto.randomUUID();
  const stockId = crypto.randomUUID();
  const assetId = crypto.randomUUID();
  const patient1Id = crypto.randomUUID();
  const patient2Id = crypto.randomUUID();
  const toothConditionId = crypto.randomUUID();
  const resTodayEncounterId = crypto.randomUUID();
  const resTodayPendingId = crypto.randomUUID();
  const resYesterdayDoneId = crypto.randomUUID();
  const resTwoDaysDoneNoRecordId = crypto.randomUUID();
  const resCancelledId = crypto.randomUUID();
  const resNoShowId = crypto.randomUUID();
  const resOtherDoctorTodayId = crypto.randomUUID();
  const checkupEncounterId = crypto.randomUUID();
  const checkupFinalizedId = crypto.randomUUID();
  const pastDayOffId = crypto.randomUUID();
  const upcomingDayOffId = crypto.randomUUID();
  const certExpiredId = crypto.randomUUID();
  const certSoonId = crypto.randomUUID();
  const certFarId = crypto.randomUUID();
  const certNoExpiryId = crypto.randomUUID();

  const now = new Date();
  const dayMs = 86_400_000;

  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9, 0),
  );

  const todayAfternoonUtc = new Date(todayUtc.getTime() + 2 * 3_600_000);
  const yesterdayUtc = new Date(todayUtc.getTime() - dayMs);
  const twoDaysAgoUtc = new Date(todayUtc.getTime() - 2 * dayMs);
  const threeDaysAgoUtc = new Date(todayUtc.getTime() - 3 * dayMs);
  const fourDaysAgoUtc = new Date(todayUtc.getTime() - 4 * dayMs);
  const rangeFrom = new Date(todayUtc.getTime() - 10 * dayMs);
  const rangeUntil = new Date(todayUtc.getTime() + dayMs);

  const callerFor = (userId: string, name: string) =>
    dashboardRouter.createCaller({
      db,
      organizationId: orgId,
      session: {
        user: { id: userId, name },
      } as TrpcContextSession['session'],
    });

  beforeAll(async () => {
    await db
      .insertInto('organization')
      .values({
        id: orgId,
        name: `Dash Org ${orgId.slice(0, 6)}`,
        slug: `dash-org-${orgId}`,
        slogan: '',
        createdAt: now,
      })
      .execute();

    await db
      .insertInto('user')
      .values([
        {
          id: ownerUserId,
          email: `owner-${orgId}@example.invalid`,
          name: 'Maria Owner',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: adminUserId,
          email: `admin-${orgId}@example.invalid`,
          name: 'Alex Admin',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: genStaffUserId,
          email: `staff-${orgId}@example.invalid`,
          name: 'Liza Desk',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: doctorAUserId,
          email: `doca-${orgId}@example.invalid`,
          name: 'Dr. Rafael Santos',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: doctorBUserId,
          email: `docb-${orgId}@example.invalid`,
          name: 'Dr. Nina Cruz',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: unlinkedDoctorUserId,
          email: `docu-${orgId}@example.invalid`,
          name: 'Dr. Unlinked',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
      ])
      .execute();

    await db
      .insertInto('account')
      .values([
        {
          id: doctorAAccountId,
          accountId: doctorAAccountId,
          providerId: 'credential',
          userId: doctorAUserId,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: doctorBAccountId,
          accountId: doctorBAccountId,
          providerId: 'credential',
          userId: doctorBUserId,
          createdAt: now,
          updatedAt: now,
        },
      ])
      .execute();

    await db
      .insertInto('member')
      .values([
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: ownerUserId,
          role: 'owner',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: adminUserId,
          role: 'admin',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: genStaffUserId,
          role: 'genStaff',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: doctorAUserId,
          role: 'doctor',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: doctorBUserId,
          role: 'doctor',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: unlinkedDoctorUserId,
          role: 'doctor',
          createdAt: now,
        },
      ])
      .execute();

    await db
      .insertInto('Staff')
      .values([
        {
          id: doctorAStaffId,
          organizationId: orgId,
          accountId: doctorAAccountId,
          type: 'DOCTOR',
          employmentType: 'FULL_TIME',
          status: 'ACTIVE',
          isArchived: false,
          firstName: 'Rafael',
          lastName: 'Santos',
          position: 'Dentist',
          contactNumber: '09170000001',
          email: `doca-${orgId}@example.invalid`,
        },
        {
          id: doctorBStaffId,
          organizationId: orgId,
          accountId: doctorBAccountId,
          type: 'DOCTOR',
          employmentType: 'FULL_TIME',
          status: 'ACTIVE',
          isArchived: false,
          firstName: 'Nina',
          lastName: 'Cruz',
          position: 'Dentist',
          contactNumber: '09170000002',
          email: `docb-${orgId}@example.invalid`,
        },
      ])
      .execute();

    await db
      .insertInto('Treatment')
      .values({
        id: treatmentId,
        organizationId: orgId,
        name: 'Oral Prophylaxis',
        category: 'MEDICAL_SERVICE',
        visitType: 'SINGLE_VISIT',
        duration: 1,
        pricePerDuration: 3500,
        status: 'FINALIZED',
        isArchived: false,
      })
      .execute();

    await db
      .insertInto('PeripheralSet')
      .values({
        id: peripheralSetId,
        organizationId: orgId,
        name: 'Operatory 1',
        isActive: true,
      })
      .execute();

    await db
      .insertInto('Stock')
      .values({
        id: stockId,
        organizationId: orgId,
        name: 'Composite Resin',
        sku: `SKU-${orgId}`,
        category: 'ANTISEPTIC',
        quantity: 2,
        unit: 'syringe',
        unitPrice: 1200,
        status: 'LOW_STOCK',
      })
      .execute();

    await db
      .insertInto('Asset')
      .values({
        id: assetId,
        organizationId: orgId,
        userId: ownerUserId,
        name: 'Clinic Cash',
        icon: 'wallet',
        color: '#10b981',
        currentAmount: '50000.00',
        isActive: true,
      })
      .execute();

    await db
      .insertInto('Patient')
      .values([
        {
          id: patient1Id,
          organizationId: orgId,
          firstName: 'Clara',
          lastName: 'Reyes',
          email: `p1-${orgId}@example.invalid`,
          phoneNumber: '09171111111',
          address: 'Manila',
          age: 29,
          gender: 'FEMALE',
          dentalCareStart: 'TEENAGER',
          lastDentalVisit: 'LESS_THAN_6_MONTHS',
          oralHygieneDuration: 'ABOUNT_2_MINUTES',
          washTeethFrequency: 'TWICE',
          changeToothBrushFrequency: 'EVERY_3_MONTHS',
          createdAt: new Date(todayUtc.getTime() - 30 * dayMs),
        },
        {
          id: patient2Id,
          organizationId: orgId,
          firstName: 'Marco',
          lastName: 'Diaz',
          email: `p2-${orgId}@example.invalid`,
          phoneNumber: '09172222222',
          address: 'Makati',
          age: 34,
          gender: 'MALE',
          dentalCareStart: 'ABOUT_20',
          lastDentalVisit: 'A_YEAR_AGO',
          oralHygieneDuration: 'ABOUNT_2_MINUTES',
          washTeethFrequency: 'TWICE',
          changeToothBrushFrequency: 'EVERY_3_MONTHS',
          createdAt: yesterdayUtc,
        },
      ])
      .execute();

    await db
      .insertInto('ToothCondition')
      .values({
        id: toothConditionId,
        code: `TC-${orgId.slice(0, 8)}`,
        name: 'Caries',
      })
      .execute();

    await db
      .insertInto('Reservation')
      .values([
        {
          id: resTodayEncounterId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient1Id,
          initialTreatmentId: treatmentId,
          peripheralSetId,
          status: 'ENCOUNTER',
          isArchived: false,
          duration: 45,
          startTime: todayUtc,
          endTime: new Date(todayUtc.getTime() + 45 * 60_000),
        },
        {
          id: resTodayPendingId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient2Id,
          initialTreatmentId: treatmentId,
          peripheralSetId,
          status: 'PENDING',
          isArchived: false,
          duration: 30,
          startTime: todayAfternoonUtc,
          endTime: new Date(todayAfternoonUtc.getTime() + 30 * 60_000),
        },
        {
          id: resYesterdayDoneId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient1Id,
          initialTreatmentId: treatmentId,
          peripheralSetId,
          status: 'DONE',
          isArchived: false,
          duration: 45,
          startTime: yesterdayUtc,
          endTime: new Date(yesterdayUtc.getTime() + 45 * 60_000),
        },
        {
          id: resTwoDaysDoneNoRecordId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient2Id,
          initialTreatmentId: treatmentId,
          peripheralSetId,
          status: 'DONE',
          isArchived: false,
          duration: 30,
          startTime: twoDaysAgoUtc,
          endTime: new Date(twoDaysAgoUtc.getTime() + 30 * 60_000),
        },
        {
          id: resCancelledId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient1Id,
          initialTreatmentId: treatmentId,
          status: 'CANCELLED',
          isArchived: false,
          duration: 30,
          startTime: threeDaysAgoUtc,
          endTime: new Date(threeDaysAgoUtc.getTime() + 30 * 60_000),
        },
        {
          id: resNoShowId,
          organizationId: orgId,
          staffId: doctorAStaffId,
          patientId: patient2Id,
          initialTreatmentId: treatmentId,
          status: 'NO_SHOW',
          isArchived: false,
          duration: 30,
          startTime: fourDaysAgoUtc,
          endTime: new Date(fourDaysAgoUtc.getTime() + 30 * 60_000),
        },
        {
          id: resOtherDoctorTodayId,
          organizationId: orgId,
          staffId: doctorBStaffId,
          patientId: patient1Id,
          initialTreatmentId: treatmentId,
          status: 'PENDING',
          isArchived: false,
          duration: 30,
          startTime: todayUtc,
          endTime: new Date(todayUtc.getTime() + 30 * 60_000),
        },
      ])
      .execute();

    await db
      .insertInto('Bill')
      .values({
        assetId,
        reservationId: resYesterdayDoneId,
        billType: 'TREATMENT_FEE',
        amount: 3500,
        status: 'PAID',
        paidAt: yesterdayUtc,
      })
      .execute();

    await db
      .insertInto('MedicalCheckup')
      .values([
        {
          id: checkupEncounterId,
          reservationId: resTodayEncounterId,
          patientRefId: patient1Id,
          status: 'LATEST',
          bloodPressureMm: 120,
          bloodPressureHg: 80,
          particularSickness: ['Heart disease', 'None'],
          allergies: ['Latex', 'N/A'],
          occlusi: 'NORMAL',
          torusPalatinus: 'NO',
          torusMandibularis: 'NO',
          palatum: 'NO',
          diastema: 'None',
          anomalous: 'None',
          recordedAt: null,
        },
        {
          id: checkupFinalizedId,
          reservationId: resYesterdayDoneId,
          patientRefId: patient1Id,
          status: 'ARCHIVED',
          bloodPressureMm: 118,
          bloodPressureHg: 78,
          particularSickness: [],
          allergies: [],
          occlusi: 'NORMAL',
          torusPalatinus: 'NO',
          torusMandibularis: 'NO',
          palatum: 'NO',
          diastema: 'None',
          anomalous: 'None',
          recordedAt: yesterdayUtc,
          recordedById: doctorAUserId,
        },
      ])
      .execute();

    await db
      .insertInto('MedicalService')
      .values([
        {
          organizationId: orgId,
          medicalCheckupId: checkupEncounterId,
          treatmentId,
          toothConditionId,
          toothNumber: 14,
          status: 'PENDING',
          approved: true,
        },
        {
          organizationId: orgId,
          medicalCheckupId: checkupEncounterId,
          treatmentId,
          toothConditionId,
          toothNumber: 15,
          status: 'PENDING',
          approved: false,
        },
      ])
      .execute();

    await db
      .insertInto('CosmeticService')
      .values({
        organizationId: orgId,
        medicalCheckupId: checkupEncounterId,
        treatmentId,
        maxilla: true,
        mandible: false,
        approved: true,
      })
      .execute();

    await db
      .insertInto('MedicalRecordDraft')
      .values({
        checkupId: checkupEncounterId,
        userId: doctorAUserId,
        organizationId: orgId,
        progress: JSON.stringify({ step: 1 }),
      })
      .execute();

    await db
      .insertInto('MedicalCheckupDraft')
      .values({
        reservationId: resTodayPendingId,
        userId: doctorAUserId,
        organizationId: orgId,
        progress: JSON.stringify({ step: 1 }),
      })
      .execute();

    await db
      .insertInto('DayOff')
      .values([
        {
          id: pastDayOffId,
          name: 'Past Holiday',
          from: new Date(todayUtc.getTime() - 10 * dayMs),
          to: new Date(todayUtc.getTime() - 9 * dayMs),
          repeat: false,
        },
        {
          id: upcomingDayOffId,
          name: 'Dental Conference',
          from: new Date(todayUtc.getTime() + 5 * dayMs),
          to: new Date(todayUtc.getTime() + 6 * dayMs),
          repeat: true,
        },
      ])
      .execute();

    await db
      .insertInto('_StaffDayOff')
      .values([
        { A: pastDayOffId, B: doctorAStaffId },
        { A: upcomingDayOffId, B: doctorAStaffId },
      ])
      .execute();

    await db
      .insertInto('StaffCertification')
      .values([
        {
          id: certExpiredId,
          staffId: doctorAStaffId,
          name: 'PRC License',
          issuer: 'PRC',
          issueDate: new Date(todayUtc.getTime() - 400 * dayMs),
          expiryDate: new Date(todayUtc.getTime() - 5 * dayMs),
          credentialId: 'PRC-001',
        },
        {
          id: certSoonId,
          staffId: doctorAStaffId,
          name: 'BLS Renewal',
          issuer: 'Red Cross',
          issueDate: new Date(todayUtc.getTime() - 335 * dayMs),
          expiryDate: new Date(todayUtc.getTime() + 30 * dayMs),
          credentialId: 'BLS-002',
        },
        {
          id: certFarId,
          staffId: doctorAStaffId,
          name: 'Implant Fellowship',
          issuer: 'PDA',
          issueDate: new Date(todayUtc.getTime() - 100 * dayMs),
          expiryDate: new Date(todayUtc.getTime() + 180 * dayMs),
        },
        {
          id: certNoExpiryId,
          staffId: doctorAStaffId,
          name: 'DDS Diploma',
          issuer: 'UP Manila',
          issueDate: new Date(todayUtc.getTime() - 1000 * dayMs),
          expiryDate: null,
        },
      ])
      .execute();
  });

  afterAll(async () => {
    await db
      .deleteFrom('MedicalRecordDraft')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('MedicalCheckupDraft')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('MedicalService')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('CosmeticService')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('MedicalCheckup')
      .where('id', 'in', [checkupEncounterId, checkupFinalizedId])
      .execute();
    await db
      .deleteFrom('Bill')
      .where('reservationId', '=', resYesterdayDoneId)
      .execute();
    await db
      .deleteFrom('Reservation')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('ToothCondition')
      .where('id', '=', toothConditionId)
      .execute();
    await db
      .deleteFrom('_StaffDayOff')
      .where('B', '=', doctorAStaffId)
      .execute();
    await db
      .deleteFrom('DayOff')
      .where('id', 'in', [pastDayOffId, upcomingDayOffId])
      .execute();
    await db
      .deleteFrom('StaffCertification')
      .where('staffId', '=', doctorAStaffId)
      .execute();
    await db.deleteFrom('Stock').where('organizationId', '=', orgId).execute();
    await db.deleteFrom('Asset').where('organizationId', '=', orgId).execute();
    await db
      .deleteFrom('PeripheralSet')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('Treatment')
      .where('organizationId', '=', orgId)
      .execute();
    await db
      .deleteFrom('Patient')
      .where('organizationId', '=', orgId)
      .execute();
    await db.deleteFrom('Staff').where('organizationId', '=', orgId).execute();
    await db.deleteFrom('member').where('organizationId', '=', orgId).execute();
    await db
      .deleteFrom('account')
      .where('id', 'in', [doctorAAccountId, doctorBAccountId])
      .execute();
    await db.deleteFrom('organization').where('id', '=', orgId).execute();
    await db
      .deleteFrom('user')
      .where('id', 'in', [
        ownerUserId,
        adminUserId,
        genStaffUserId,
        doctorAUserId,
        doctorBUserId,
        unlinkedDoctorUserId,
      ])
      .execute();
    await db.destroy();
  });

  it('returns clinical-only overview with strict zero monetary or stock data for doctor', async () => {
    const result = await callerFor(
      doctorAUserId,
      'Dr. Rafael Santos',
    ).getOverview({
      from: rangeFrom,
      until: rangeUntil,
      timeZone: 'UTC',
    });

    expect(result.status).toBe('SUCCESS');
    expect(result.data.role).toBe('doctor');
    expect(result.data.canViewFinance).toBe(false);
    expect(result.data.canViewPhysicalAsset).toBe(false);
    expect(result.data.finance).toBeNull();
    expect(result.data.stockAvailability).toBeNull();
    expect(result.data.patients).toBeNull();
    expect(result.data.popularTreatments).toEqual([]);

    const returnedKeys = new Set<string>();

    const serialized = JSON.stringify(result.data, (key, value) => {
      if (key) returnedKeys.add(key);

      return value;
    });

    expect(serialized).not.toContain('₱');

    for (const forbidden of FORBIDDEN_DOCTOR_KEYS) {
      expect(returnedKeys.has(forbidden)).toBe(false);
    }

    const doctor = result.data.doctorOverview;
    expect(doctor).not.toBeNull();
    expect(doctor?.hasLinkedStaff).toBe(true);

    expect(doctor?.todayQueue.map((item) => item.reservationId)).toEqual([
      resTodayEncounterId,
      resTodayPendingId,
    ]);
    expect(doctor?.todayQueue[0]).toMatchObject({
      reservationId: resTodayEncounterId,
      peripheralSetName: 'Operatory 1',
      hasCheckup: true,
      hasCheckupDraft: false,
      hasRecord: false,
      hasRecordDraft: true,
      allergies: ['Latex'],
      particularSickness: ['Heart disease'],
    });
    expect(doctor?.todayQueue[1]).toMatchObject({
      reservationId: resTodayPendingId,
      hasCheckup: false,
      hasCheckupDraft: true,
      hasRecord: false,
      hasRecordDraft: false,
    });

    expect(doctor?.pendingDocumentation.totalCount).toBe(3);
    expect(
      doctor?.pendingDocumentation.items.map((item) => ({
        id: item.reservationId,
        kind: item.kind,
        resume: item.resume,
      })),
    ).toEqual([
      { id: resTodayEncounterId, kind: 'record_draft', resume: 'record' },
      { id: resTodayPendingId, kind: 'checkup_draft', resume: 'checkup' },
      {
        id: resTwoDaysDoneNoRecordId,
        kind: 'missing_record',
        resume: 'checkup',
      },
    ]);

    expect(doctor?.clinicalSnapshot).toEqual({
      totalVisits: 6,
      completedVisits: 2,
      uniquePatientsSeen: 2,
      completionRate: 33.3,
      caseAcceptanceRate: 66.7,
      approvedServicesCount: 2,
      proposedServicesCount: 3,
      cancelledCount: 1,
      noShowCount: 1,
      cancelledOrNoShowCount: 2,
    });

    expect(doctor?.upcomingDaysOff.map((d) => d.name)).toEqual([
      'Dental Conference',
    ]);
    expect(doctor?.upcomingDaysOff[0]?.repeat).toBe(true);

    expect(
      doctor?.certificationAlerts.map((c) => ({
        name: c.name,
        status: c.status,
      })),
    ).toEqual([
      { name: 'PRC License', status: 'EXPIRED' },
      { name: 'BLS Renewal', status: 'EXPIRING_SOON' },
    ]);
  });

  it('handles unlinked doctor member cleanly without leaking finance or stock', async () => {
    const result = await callerFor(
      unlinkedDoctorUserId,
      'Dr. Unlinked',
    ).getOverview({
      from: rangeFrom,
      until: rangeUntil,
      timeZone: 'UTC',
    });

    expect(result.data.role).toBe('doctor');
    expect(result.data.canViewFinance).toBe(false);
    expect(result.data.canViewPhysicalAsset).toBe(false);
    expect(result.data.finance).toBeNull();
    expect(result.data.stockAvailability).toBeNull();
    expect(result.data.doctorOverview?.hasLinkedStaff).toBe(false);
    expect(result.data.doctorOverview?.todayQueue).toEqual([]);
    expect(result.data.doctorOverview?.clinicalSnapshot.totalVisits).toBe(0);
  });

  it.each([
    ['owner', ownerUserId, 'Maria Owner'],
    ['admin', adminUserId, 'Alex Admin'],
  ] as const)(
    'preserves full executive overview for %s',
    async (role, userId, name) => {
      const result = await callerFor(userId, name).getOverview({
        from: rangeFrom,
        until: rangeUntil,
        timeZone: 'UTC',
      });

      expect(result.data.role).toBe(role);
      expect(result.data.canViewFinance).toBe(true);
      expect(result.data.canViewPhysicalAsset).toBe(true);
      expect(result.data.finance?.liquidBalance).toBe(50000);
      expect(result.data.finance?.incomeExpense.totalIncome).toBe(3500);
      expect(result.data.stockAvailability?.totalProduct).toBe(1);
      expect(result.data.stockAvailability?.totalAsset).toBe(2400);
      expect(result.data.patients?.newPatients).toBe(1);
      expect(result.data.patients?.returningPatients).toBe(1);
      expect(result.data.popularTreatments[0]?.name).toBe('Oral Prophylaxis');
      expect(result.data.doctorOverview).toBeNull();
    },
  );

  it('preserves genStaff overview with stock and patients but no finance', async () => {
    const result = await callerFor(genStaffUserId, 'Liza Desk').getOverview({
      from: rangeFrom,
      until: rangeUntil,
      timeZone: 'UTC',
    });

    expect(result.data.role).toBe('genStaff');
    expect(result.data.canViewFinance).toBe(false);
    expect(result.data.canViewPhysicalAsset).toBe(true);
    expect(result.data.finance).toBeNull();
    expect(result.data.stockAvailability?.totalProduct).toBe(1);
    expect(result.data.patients?.newPatients).toBe(1);
    expect(result.data.popularTreatments[0]?.name).toBe('Oral Prophylaxis');
    expect(result.data.doctorOverview).toBeNull();
  });
});
