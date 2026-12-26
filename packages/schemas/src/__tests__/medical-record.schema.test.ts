import { expect, it } from 'vitest';

import {
  finishReservationSchema,
  medicalRecordSchema,
  saveMedicalRecordSchema,
  saveRecordDraftSchema,
} from '../medical-record.schema';

const version = {
  reservationId: 'visit',
  checkupId: 'checkup',
  expectedUpdatedAt: new Date(),
};

const outcome = { serviceId: 'service', area: 'TOOTH', done: true, reason: '' };

const usage = {
  treatmentId: 'filling',
  price: '50.00',
  components: [{ id: 'component', quantity: 1 }],
  medicines: [],
};

const record = { ...version, outcomes: [outcome], summary: [usage] };

it('allows incomplete prices in a record draft only and bounds the step', () => {
  const progress = {
    step: 1,
    outcomes: [outcome],
    summary: [{ ...usage, price: '50.' }],
  };

  expect(
    saveRecordDraftSchema.safeParse({ ...version, progress }).success,
  ).toBe(true);
  expect(
    saveMedicalRecordSchema.safeParse({ ...version, ...progress }).success,
  ).toBe(false);
  expect(
    saveRecordDraftSchema.safeParse({
      ...version,
      progress: { ...progress, step: 2 },
    }).success,
  ).toBe(false);
});

it('keeps a reason of up to 200 characters only on unfinished work', () => {
  expect(saveMedicalRecordSchema.safeParse(record).success).toBe(true);

  const accepts = (done: boolean, reason: string) =>
    saveMedicalRecordSchema.safeParse({
      ...record,
      outcomes: [{ ...outcome, done, reason }],
    }).success;

  expect(accepts(true, 'Later')).toBe(false);
  expect(accepts(false, 'x'.repeat(200))).toBe(true);
  expect(accepts(false, 'x'.repeat(201))).toBe(false);
});

it('rejects invalid prices and nonpositive or fractional quantities', () => {
  for (const price of ['', '-5', '12.345', 'NaN']) {
    expect(
      saveMedicalRecordSchema.safeParse({
        ...record,
        summary: [{ ...usage, price }],
      }).success,
    ).toBe(false);
  }

  for (const quantity of [0, -1, 1.25]) {
    expect(
      saveMedicalRecordSchema.safeParse({
        ...record,
        summary: [{ ...usage, medicines: [{ id: 'item', quantity }] }],
      }).success,
    ).toBe(false);
  }
});

it('requires the target of follow-up advice', () => {
  expect(
    finishReservationSchema.safeParse({
      ...version,
      advice: { action: 'FINISH' },
    }).success,
  ).toBe(true);
  expect(
    finishReservationSchema.safeParse({
      ...version,
      advice: { action: 'RECOMMEND' },
    }).success,
  ).toBe(false);
  expect(
    finishReservationSchema.safeParse({
      ...version,
      advice: { action: 'SUGGEST', serviceIds: [] },
    }).success,
  ).toBe(false);
});

it('allows omitted prices on doctor save/draft inputs while requiring prices on stored records', () => {
  const { price: _price, ...clinicalUsage } = usage;

  expect(
    saveRecordDraftSchema.safeParse({
      ...version,
      progress: { step: 1, outcomes: [outcome], summary: [clinicalUsage] },
    }).success,
  ).toBe(true);
  expect(
    saveMedicalRecordSchema.safeParse({
      ...version,
      outcomes: [outcome],
      summary: [clinicalUsage],
    }).success,
  ).toBe(true);
  expect(
    medicalRecordSchema.safeParse({
      outcomes: [outcome],
      summary: [
        {
          ...clinicalUsage,
          components: [{ id: 'component', quantity: 1, name: 'Composite' }],
          medicines: [],
        },
      ],
    }).success,
  ).toBe(false);
});
