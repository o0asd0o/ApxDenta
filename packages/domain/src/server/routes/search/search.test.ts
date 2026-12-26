import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import {
  buildContainsPattern,
  escapeLikePattern,
  extractNumericToken,
  formatEnumLabel,
  formatPesoAmount,
  normalizeSearchQuery,
} from './handlers/db-operations/queries/search-matcher';
import search from './index';

describe('search-matcher helpers', () => {
  it('normalizes whitespace, escapes LIKE metacharacters, and extracts numeric bill tokens', () => {
    expect(normalizeSearchQuery('  juan   cruz  ')).toBe('juan cruz');
    expect(escapeLikePattern('100%_off\\x')).toBe('100\\%\\_off\\\\x');
    expect(buildContainsPattern('50%')).toBe('%50\\%%');
    expect(extractNumericToken('#42')).toBe('42');
    expect(extractNumericToken('bill #108')).toBe('108');
    expect(extractNumericToken('juan')).toBeNull();
    expect(formatEnumLabel('TREATMENT_FEE')).toBe('Treatment Fee');
    expect(formatPesoAmount(1500)).toBe('₱1,500');
  });
});

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'global search across clinic, finance, and physical asset entities on migrated PostgreSQL',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const ownerUserId = crypto.randomUUID();
    const doctorUserId = crypto.randomUUID();
    const org = crypto.randomUUID();
    const now = new Date();

    const ownerSession = {
      user: { id: ownerUserId },
    } as TrpcContextSession['session'];

    const doctorSession = {
      user: { id: doctorUserId },
    } as TrpcContextSession['session'];

    const ownerApi = search.createCaller({
      db,
      session: ownerSession,
      organizationId: org,
    });

    const doctorApi = search.createCaller({
      db,
      session: doctorSession,
      organizationId: org,
    });

    let billId = 0;

    beforeAll(async () => {
      await db
        .insertInto('user')
        .values([
          {
            id: ownerUserId,
            name: 'Search Owner',
            email: `${ownerUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorUserId,
            name: 'Search Doctor',
            email: `${doctorUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('organization')
        .values({
          id: org,
          name: 'Search Clinic',
          slug: org,
          createdAt: now,
          slogan: '',
        })
        .execute();

      await db
        .insertInto('member')
        .values([
          {
            id: crypto.randomUUID(),
            organizationId: org,
            userId: ownerUserId,
            role: 'owner',
            createdAt: now,
          },
          {
            id: crypto.randomUUID(),
            organizationId: org,
            userId: doctorUserId,
            role: 'doctor',
            createdAt: now,
          },
        ])
        .execute();

      const asset = await db
        .insertInto('Asset')
        .values({
          name: 'Main Operating Cash',
          userId: ownerUserId,
          description: 'Primary clinic fund',
          color: 'mint',
          icon: 'cash',
          openingAmount: '10000.00',
          currentAmount: '10000.00',
          organizationId: org,
          isActive: true,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const patient = await db
        .insertInto('Patient')
        .values({
          firstName: 'Clarissa',
          lastName: 'Mendoza',
          email: `clarissa-${org}@example.invalid`,
          phoneNumber: '+63 917 555 1234',
          address: 'Makati',
          age: 29,
          gender: 'FEMALE',
          dentalCareStart: 'ABOUT_20',
          lastDentalVisit: 'LESS_THAN_6_MONTHS',
          oralHygieneDuration: 'ABOUNT_2_MINUTES',
          washTeethFrequency: 'TWICE',
          changeToothBrushFrequency: 'EVERY_3_MONTHS',
          organizationId: org,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const doctor = await db
        .insertInto('Staff')
        .values({
          type: 'DOCTOR',
          firstName: 'Lorenzo',
          lastName: 'Villanueva',
          position: 'Orthodontist',
          contactNumber: '+63 917 444 9876',
          employmentType: 'FULL_TIME',
          email: `lorenzo-${org}@example.invalid`,
          organizationId: org,
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const treatment = await db
        .insertInto('Treatment')
        .values({
          name: 'Orthodontic Braces Adjustment',
          category: 'MEDICAL_SERVICE',
          visitType: 'MULTIPLE_VISIT',
          duration: 1,
          pricePerDuration: 2500,
          organizationId: org,
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const reservation = await db
        .insertInto('Reservation')
        .values({
          status: 'PENDING',
          staffId: doctor.id,
          patientId: patient.id,
          initialTreatmentId: treatment.id,
          organizationId: org,
          duration: 60,
          startTime: now,
          endTime: new Date(now.getTime() + 3_600_000),
          note: 'Routine checkup',
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const bill = await db
        .insertInto('Bill')
        .values({
          assetId: asset.id,
          billType: 'TREATMENT_FEE',
          amount: 2500,
          status: 'UNPAID',
          methodName: 'BDO Transfer',
          reservationId: reservation.id,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      billId = bill.id;

      await db
        .insertInto('Stock')
        .values({
          name: 'Amoxicillin 500mg Capsule',
          sku: `AMX-${org.slice(0, 6)}`,
          category: 'ANTIBIOTIC',
          quantity: 40,
          unit: 'boxes',
          unitPrice: 120,
          status: 'IN_STOCK',
          organizationId: org,
        })
        .execute();
    });

    afterAll(async () => {
      await db.deleteFrom('Bill').where('id', '=', billId).execute();
      await db
        .deleteFrom('Reservation')
        .where('organizationId', '=', org)
        .execute();
      await db
        .deleteFrom('Treatment')
        .where('organizationId', '=', org)
        .execute();
      await db.deleteFrom('Staff').where('organizationId', '=', org).execute();
      await db
        .deleteFrom('Patient')
        .where('organizationId', '=', org)
        .execute();
      await db.deleteFrom('Stock').where('organizationId', '=', org).execute();
      await db.deleteFrom('Asset').where('organizationId', '=', org).execute();
      await db.deleteFrom('member').where('organizationId', '=', org).execute();
      await db.deleteFrom('organization').where('id', '=', org).execute();
      await db
        .deleteFrom('user')
        .where('id', 'in', [ownerUserId, doctorUserId])
        .execute();
      await db.destroy();
    });

    it('matches patients, bills, and stocks with pg_trgm typo tolerance and enforces role scope', async () => {
      const fuzzyPatient = await ownerApi.global({ query: 'Clarisa Mendoz' });
      expect(fuzzyPatient.data.groups.map((group) => group.kind)).toContain(
        'patient',
      );

      const billLookup = await ownerApi.global({ query: `#${billId}` });
      expect(billLookup.data.groups.map((group) => group.kind)).toContain(
        'bill',
      );

      const ownerStockLookup = await ownerApi.global({ query: 'amoxcilin' });
      expect(ownerStockLookup.data.groups.map((group) => group.kind)).toContain(
        'stock',
      );

      const catalog = await doctorApi.global({ query: 'Orthodontic Braces' });
      expect(catalog.data.groups.map((group) => group.kind)).toContain(
        'treatment',
      );
      expect(JSON.stringify(catalog.data)).not.toMatch(/₱|2500|2,500/);
      const doctorStockLookup = await doctorApi.global({ query: 'amoxcilin' });
      expect(
        doctorStockLookup.data.groups.map((group) => group.kind),
      ).not.toContain('stock');
    });
  },
);
