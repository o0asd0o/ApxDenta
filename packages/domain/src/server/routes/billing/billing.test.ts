import { terminalPayment } from '@repo/schemas';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import paymentMethods from '../payment-methods';
import reservations from '../reservations';
import { reservationListQuery } from '../reservations/handlers/db-operations/queries/get-all-reservations.query';
import search from '../search';
import billing from './index';

const databaseUrl = process.env.SALES_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('Sales settlement', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const id = crypto.randomUUID();
  const now = new Date();

  const ctx = {
    db,
    organizationId: id,
    session: { user: { id, name: 'Owner' } } as NonNullable<
      TrpcContextSession['session']
    >,
  };

  const calendar = () =>
    reservationListQuery(db, id, true).executeTakeFirstOrThrow();

  const api = billing.createCaller(ctx);

  const filters = {
    search: 'Jane',
    page: 1,
    perPage: 10,
    sort: 'date',
    direction: 'desc',
    received: false,
  } as const;

  beforeAll(async () => {
    await db.transaction().execute(async (tx) => {
      await tx
        .insertInto('user')
        .values({
          id,
          name: 'Owner',
          email: id + '@example.invalid',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        })
        .execute();
      await tx
        .insertInto('organization')
        .values({
          id,
          name: id,
          slug: id,
          createdAt: now,
          slogan: '',
          address: 'Clinic address',
        })
        .execute();
      await tx
        .insertInto('member')
        .values({
          id,
          userId: id,
          organizationId: id,
          role: 'owner',
          createdAt: now,
        })
        .execute();
      await tx
        .insertInto('Patient')
        .values({
          id,
          organizationId: id,
          email: id + '@example.invalid',
          firstName: 'Jane',
          lastName: 'Smith',
          gender: 'FEMALE',
          address: 'Manila',
          age: 30,
          phoneNumber: '123',
          dentalCareStart: 'TEENAGER',
          lastDentalVisit: 'A_YEAR_AGO',
          oralHygieneDuration: 'AROUND_1_MINUTE',
          washTeethFrequency: 'TWICE',
          changeToothBrushFrequency: 'EVERY_YEAR',
        })
        .execute();
      await tx
        .insertInto('Staff')
        .values({
          id,
          organizationId: id,
          firstName: 'Jon',
          lastName: 'Smith',
          position: 'Dentist',
          type: 'DOCTOR',
          employmentType: 'FULL_TIME',
          contactNumber: '123',
        })
        .execute();
      await tx
        .insertInto('Treatment')
        .values({
          id,
          organizationId: id,
          name: 'Cleaning',
          duration: 30,
          pricePerDuration: 500,
          visitType: 'SINGLE_VISIT',
          category: 'MEDICAL_SERVICE',
        })
        .execute();
      await tx
        .insertInto('Reservation')
        .values({
          id,
          organizationId: id,
          staffId: id,
          patientId: id,
          initialTreatmentId: id,
          duration: 30,
          startTime: now,
          endTime: new Date(now.getTime() + 1800000),
          status: 'DONE',
        })
        .execute();
      await tx
        .insertInto('Asset')
        .values({
          id,
          organizationId: id,
          name: 'Cash',
          currentAmount: '10.00',
          icon: 'wallet',
          color: 'blue',
          userId: id,
        })
        .execute();
    });
  });
  afterAll(async () => {
    await db
      .deleteFrom('BillHistory')
      .where('organizationId', '=', id)
      .execute();
    await db.deleteFrom('Bill').where('reservationId', '=', id).execute();

    await db
      .deleteFrom('PaymentMethod')
      .where('organizationId', '=', id)
      .execute();
    await db.deleteFrom('Asset').where('organizationId', '=', id).execute();
    await db
      .deleteFrom('Reservation')
      .where('organizationId', '=', id)
      .execute();
    await db.deleteFrom('Treatment').where('organizationId', '=', id).execute();
    await db.deleteFrom('Staff').where('organizationId', '=', id).execute();
    await db.deleteFrom('Patient').where('organizationId', '=', id).execute();
    await db.deleteFrom('member').where('organizationId', '=', id).execute();
    await db.deleteFrom('organization').where('id', '=', id).execute();
    await db.deleteFrom('user').where('id', '=', id).execute();
    await db.destroy();
  });
  it('credits cash once under contention and settles the remaining bill by card', async () => {
    expect(await calendar()).toMatchObject({
      status: 'DONE',
      hasPaidBill: false,
      hasUnpaidBill: false,
    });
    const visit = { reservationId: id, assetId: id };

    const booking = {
      ...visit,
      billType: 'RESERVATION_FEE',
      amount: '125.50',
      directCost: '25.25',
    } as const;

    const billId = (await api.issue(booking)).data.id;
    await expect(api.issue(booking)).rejects.toThrow();

    const detail = await reservations
      .createCaller(ctx)
      .getMedicalCheckup({ reservationId: id });

    expect(detail.data.bills[0]).toMatchObject({ id: billId, amount: 125.5 });

    await expect(
      reservations
        .createCaller({
          ...ctx,
          session: {
            ...ctx.session,
            user: { ...ctx.session.user, id: crypto.randomUUID() },
          },
        })
        .getMedicalCheckup({ reservationId: id }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await db
      .updateTable('member')
      .set({ role: 'doctor' })
      .where('id', '=', id)
      .execute();

    const clinical = await reservations
      .createCaller(ctx)
      .getMedicalCheckup({ reservationId: id });

    const lookup = search.createCaller(ctx);
    const doctorResults = await lookup.global({ query: 'Smith' });
    expect(doctorResults.data.groups.map((group) => group.kind)).toEqual([
      'patient',
      'reservation',
    ]);
    const cleaning = await lookup.global({ query: 'Cleaning' });
    expect(
      cleaning.data.groups.find((group) => group.kind === 'treatment')?.items[0]
        ?.meta,
    ).toBeUndefined();
    expect(clinical.data.billingAccess).toBeNull();
    expect(clinical.data.bills).toEqual([]);
    await expect(api.issue(booking)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await db
      .updateTable('member')
      .set({ role: 'genStaff' })
      .where('id', '=', id)
      .execute();
    const frontDeskResults = await lookup.global({ query: 'Smith' });
    expect(frontDeskResults.data.groups.map((group) => group.kind)).toEqual([
      'patient',
      'bill',
      'reservation',
    ]);
    expect(
      (await api.findReservations({ search: 'Jane' })).data[0],
    ).toMatchObject({
      reservationId: id,
      status: 'DONE',
      issuedTypes: ['RESERVATION_FEE'],
    });

    expect((await api.treatments({ reservationId: id })).data).toMatchObject({
      baseId: id,
      options: [{ id, name: 'Cleaning', startingPrice: 15000 }],
    });
    await expect(
      api.issue({
        ...visit,
        billType: 'TREATMENT_FEE',
        amount: '500',
        items: [
          {
            category: 'Treatment',
            treatmentId: id,
            name: 'Edited',
            quantity: 1,
            amount: '500',
          },
        ],
      }),
    ).rejects.toThrow('Treatment changed');

    const treatment = await api.issue({
      ...visit,
      billType: 'TREATMENT_FEE',
      amount: '500',
      items: [
        {
          category: 'Treatment',
          treatmentId: id,
          name: 'Cleaning',
          quantity: 1,
          amount: '500',
        },
      ],
    });

    expect(await calendar()).toMatchObject({
      status: 'DONE',
      hasPaidBill: false,
      hasUnpaidBill: true,
    });

    const methodId = (
      await paymentMethods.createCaller(ctx).getAllPaymentMethods({})
    ).data.cash.id;

    const payment = {
      billId,
      assetId: id,
      methodId,
      tendered: '200',
      note: 'Cash',
    };

    await expect(api.pay({ ...payment, tendered: '125.49' })).rejects.toThrow();
    await expect(
      api.pay({ ...payment, assetId: crypto.randomUUID() }),
    ).rejects.toThrow();

    const attempts = await Promise.allSettled([
      api.pay(payment),
      api.pay(payment),
    ]);

    expect(
      attempts.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(
      await db
        .selectFrom('Asset')
        .select('currentAmount')
        .where('id', '=', id)
        .executeTakeFirst(),
    ).toEqual({ currentAmount: '135.50' });
    expect((await api.list(filters)).data[0]).toMatchObject({
      paid: 1,
      count: 2,
      amount: '625.50',
    });
    expect(
      (await api.list({ ...filters, received: true })).data[0],
    ).toMatchObject({ paid: 1, count: 1, amount: '125.50' });

    expect(await calendar()).toMatchObject({
      status: 'DONE',
      hasPaidBill: true,
      hasUnpaidBill: true,
    });

    const summary = await api.overview({
      previous: new Date(0),
      from: now,
      until: new Date(Date.now() + 60000),
    });

    expect(summary.data.current).toEqual({
      revenue: '125.50',
      profit: '100.25',
    });

    const card = {
      billId: treatment.data.id,
      assetId: id,
      methodId: terminalPayment.id,
      tendered: '500',
      note: 'Approved',
    };

    await expect(api.pay({ ...card, tendered: '501' })).rejects.toThrow();
    await api.pay(card);
    expect(await calendar()).toMatchObject({
      status: 'DONE',
      hasPaidBill: true,
      hasUnpaidBill: false,
    });
    const paidTreatment = (await api.getBill({ billId: card.billId })).data;
    expect(paidTreatment.paymentType).toBe('CREDIT_CARD');
    expect(paidTreatment.items[0]?.name).toBe('Cleaning');
    await api.comment({ billId, description: 'Confirmed' });
    const receipt = (await api.getBill({ billId })).data;
    expect(receipt.clinicName).toBe(id);
    expect(receipt.clinicAddress).toBe('Clinic address');
    expect(receipt.history).toHaveLength(2);
    expect(receipt.tendered).toBe('200.00');
    await expect(
      billing
        .createCaller({ ...ctx, organizationId: crypto.randomUUID() })
        .getBill({ billId }),
    ).rejects.toThrow();
  });
});
