import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import reservations from '../reservations';
import notifications from './index';

const databaseUrl = process.env.CHECKUP_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('Reservation notifications', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const org = crypto.randomUUID();
  const otherOrg = crypto.randomUUID();
  const owner = crypto.randomUUID();
  const admin = crypto.randomUUID();
  const doctor = crypto.randomUUID();
  const peer = crypto.randomUUID();
  const staff = crypto.randomUUID();
  const inactive = crypto.randomUUID();
  const users = [owner, admin, doctor, peer, staff, inactive];
  const now = new Date();

  const context = (id: string, organizationId: string = org) => ({
    db,
    organizationId,
    session: { user: { id } } as TrpcContextSession['session'],
  });

  const api = (id: string) => reservations.createCaller(context(id));

  const inbox = (id: string, organizationId = org) =>
    notifications.createCaller(context(id, organizationId));

  beforeAll(async () => {
    await db
      .insertInto('organization')
      .values(
        [org, otherOrg].map((id) => ({
          id,
          name: id,
          slug: id,
          createdAt: now,
          slogan: '',
        })),
      )
      .execute();
    await db
      .insertInto('user')
      .values(
        users.map((id) => ({
          id,
          name: id,
          email: id + '@example.invalid',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        })),
      )
      .execute();
    await db
      .insertInto('member')
      .values(
        users.map((userId, i) => ({
          id: userId,
          userId,
          organizationId: org,
          role:
            ['owner', 'admin', 'doctor', 'doctor', 'genStaff', 'admin'][i] ??
            'doctor',
          createdAt: now,
        })),
      )
      .execute();
    await db
      .insertInto('member')
      .values({
        id: otherOrg,
        userId: owner,
        organizationId: otherOrg,
        role: 'owner',
        createdAt: now,
      })
      .execute();

    for (const id of [doctor, peer, inactive]) {
      await db
        .insertInto('account')
        .values({
          id,
          accountId: id,
          providerId: 'credential',
          userId: id,
          createdAt: now,
          updatedAt: now,
        })
        .execute();
      await db
        .insertInto('Staff')
        .values({
          id,
          organizationId: org,
          accountId: id,
          status: id === inactive ? 'INACTIVE' : 'ACTIVE',
          type: 'DOCTOR',
          contactNumber: '',
          employmentType: 'FULL_TIME',
          firstName: 'Test',
          lastName: 'Doctor',
          position: 'Dentist',
        })
        .execute();
    }

    await db
      .insertInto('Patient')
      .values({
        id: org,
        organizationId: org,
        firstName: 'Test',
        lastName: 'Patient',
        address: '',
        age: 30,
        email: org + '@example.invalid',
        gender: 'MALE',
        phoneNumber: '',
        dentalCareStart: 'TEENAGER',
        lastDentalVisit: 'A_YEAR_AGO',
        oralHygieneDuration: 'AROUND_1_MINUTE',
        washTeethFrequency: 'TWICE',
        changeToothBrushFrequency: 'EVERY_3_MONTHS',
      })
      .execute();
    await db
      .insertInto('Treatment')
      .values({
        id: org,
        organizationId: org,
        name: org,
        category: 'MEDICAL_SERVICE',
        duration: 1,
        pricePerDuration: 100,
        visitType: 'SINGLE_VISIT',
      })
      .execute();
    await db
      .insertInto('PeripheralSet')
      .values({ id: org, organizationId: org, name: org })
      .execute();
    await db
      .insertInto('_TreatmentPeripheralSets')
      .values({ A: org, B: org })
      .execute();
  });
  afterAll(async () => {
    await db
      .deleteFrom('Reservation')
      .where('organizationId', '=', org)
      .execute();
    await db
      .deleteFrom('_TreatmentPeripheralSets')
      .where('A', '=', org)
      .execute();
    await db
      .deleteFrom('Treatment')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('PeripheralSet')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('Patient')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('Staff')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('member')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('organization')
      .where('id', 'in', [org, otherOrg])
      .execute();
    await db.deleteFrom('account').where('userId', 'in', users).execute();
    await db.deleteFrom('user').where('id', 'in', users).execute();
    await db.destroy();
  });

  const slot = (hour: number, staffId: string = doctor) => ({
    staffId,
    peripheralSetId: org,
    initialTreatmentId: org,
    duration: 60,
    startTime: new Date(Date.UTC(2027, 0, 1, hour)),
    endTime: new Date(Date.UTC(2027, 0, 1, hour + 1)),
  });

  const cancel = (reservationId: string) => ({
    reservationId,
    previousStatus: 'PENDING' as const,
    previousNote: null,
    note: '',
    status: 'CANCELLED' as const,
  });

  it.each([
    [doctor, [owner, admin]],
    [owner, [doctor]],
    [admin, [doctor]],
    [staff, [doctor]],
  ] as const)(
    'routes create, change and cancel by %s to active recipients only',
    async (actor, expected) => {
      const client = api(actor);

      const { id } = await client.createReservation({
        ...slot(17),
        patientId: org,
      });

      await client.rescheduleReservation({ ...slot(18), id });
      await client.rescheduleReservation({ ...slot(18), id });
      await client.updateReservationDetails(cancel(id));

      const rows = await db
        .selectFrom('Notification')
        .selectAll()
        .where('entityId', '=', id)
        .execute();

      expect(rows).toHaveLength(3 * expected.length);

      for (const recipient of expected) {
        const own = rows.filter((row) => row.recipientUserId === recipient);
        expect(own.map((row) => row.type).sort()).toEqual([
          'RESERVATION_CANCELLED',
          'RESERVATION_CREATED',
          'RESERVATION_RESCHEDULED',
        ]);
        expect(
          own.find((row) => row.type === 'RESERVATION_RESCHEDULED')?.metadata,
        ).toMatchObject({
          reservationDate: '2027-01-02',
          oldStartTime: slot(17).startTime.toISOString(),
          newStartTime: slot(18).startTime.toISOString(),
        });
      }
    },
  );
  it('includes the referred Doctor and both sides of reassignment', async () => {
    const { id } = await api(doctor).createReservation({
      ...slot(2, peer),
      patientId: org,
    });

    await api(staff).rescheduleReservation({ ...slot(2), id });

    const rows = await db
      .selectFrom('Notification')
      .selectAll()
      .where('entityId', '=', id)
      .execute();

    expect(
      rows
        .filter((row) => row.type === 'RESERVATION_CREATED')
        .map((row) => row.recipientUserId)
        .sort(),
    ).toEqual([owner, admin, peer].sort());
    expect(
      rows
        .filter((row) => row.type === 'RESERVATION_RESCHEDULED')
        .map((row) => row.recipientUserId)
        .sort(),
    ).toEqual([doctor, peer].sort());
  });
  it('scopes pages, read actions and counts to the recipient and Organization', async () => {
    await api(doctor).createReservation({ ...slot(6), patientId: org });
    const calendar = await api(doctor).getAllReservations({});
    expect(calendar.data.length).toBeGreaterThan(0);
    expect(calendar.data[0]).not.toHaveProperty('hasPaidBill');
    expect(calendar.data[0]).not.toHaveProperty('hasUnpaidBill');
    const mine = inbox(owner);
    const other = inbox(owner, otherOrg);
    const count = (await mine.getUnreadCount()).data;
    expect(count).toBeGreaterThan(0);
    const { data } = await mine.list({ perPage: 1, unreadOnly: true });
    const item = data.items[0];

    if (!item) throw new Error('Missing notification');
    expect(data.items).toHaveLength(1);
    expect((await other.list({})).data.items).toEqual([]);
    await inbox(admin).markAsRead({ id: item.id });
    await other.markAllAsRead();
    expect((await mine.getUnreadCount()).data).toBe(count);
    await mine.markAsRead({ id: item.id });
    expect((await mine.getUnreadCount()).data).toBe(count - 1);
    await mine.markAllAsRead();
    expect((await mine.list({ unreadOnly: true })).data.items).toEqual([]);
    expect((await inbox(admin).getUnreadCount()).data).toBeGreaterThan(0);
  });
});
