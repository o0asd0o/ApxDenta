import { describe, expect, it } from 'vitest';

import {
  medicalCheckupSchema,
  treatmentPlanSchema,
} from '../medical-checkup.schema';

const tooth = {
  toothNumber: 18,
  toothConditionId: 'condition',
  treatmentId: 'filling',
  note: '',
};

const arch = {
  treatmentId: 'cleaning',
  maxilla: true,
  mandible: false,
  condition: '',
};

const checkup = {
  reservationId: 'visit',
  expectedUpdatedAt: null,
  bloodPressureMm: 118,
  bloodPressureHg: 76,
  particularSickness: [],
  allergies: [],
  occlusi: 'NORMAL',
  torusPalatinus: 'NO',
  torusMandibularis: 'NO',
  palatum: 'NO',
  diastema: '',
  anomalous: '',
  othersNotListed: '',
  medicalServices: [{ ...tooth, approved: true, unapprovedReason: '' }],
  cosmeticServices: [],
};

describe('medical checkup validation', () => {
  it('allows a plan before agreement and requires an explicit decision at save', () => {
    const draft = { ...checkup, medicalServices: [tooth] };
    expect(treatmentPlanSchema.safeParse(draft).success).toBe(true);
    expect(medicalCheckupSchema.safeParse(draft).success).toBe(false);
    expect(medicalCheckupSchema.safeParse(checkup).success).toBe(true);
  });
  it('accepts Not now with or without a reason on cosmetic-only visits', () => {
    const declined = { ...arch, approved: false, unapprovedReason: '  ' };

    const draft = {
      ...checkup,
      medicalServices: [],
      cosmeticServices: [declined],
    };

    expect(medicalCheckupSchema.safeParse(draft).success).toBe(true);
    expect(
      medicalCheckupSchema.safeParse({
        ...draft,
        cosmeticServices: [{ ...declined, unapprovedReason: 'Deferred' }],
      }).success,
    ).toBe(true);
  });
  it.each([
    { medicalServices: [] },
    { medicalServices: [tooth, tooth] },
    { medicalServices: [{ ...tooth, toothNumber: 29 }] },
    { cosmeticServices: [{ ...arch, maxilla: false }] },
    { cosmeticServices: [arch, { ...arch, mandible: true }] },
  ])('rejects empty, duplicate or invalid treatment targets %j', (changes) => {
    expect(
      treatmentPlanSchema.safeParse({ ...checkup, ...changes }).success,
    ).toBe(false);
  });
});
