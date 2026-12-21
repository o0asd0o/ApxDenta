import {
  medicalDataSchema,
  oralCheckSchema,
  treatmentPlanSchema,
} from '@repo/schemas';

import type { CheckupData, Draft } from './__types';

export type MedicalCheckupValues = Omit<
  Draft,
  'bloodPressureMm' | 'bloodPressureHg'
> & {
  bloodPressureMm: number;
  bloodPressureHg: number;
};

export const toMedicalCheckupValues = (draft: Draft): MedicalCheckupValues => ({
  ...draft,
  bloodPressureMm: Number(draft.bloodPressureMm),
  bloodPressureHg: Number(draft.bloodPressureHg),
});

export const validateCheckupStep = ({
  index,
  page,
  values,
  draft,
  data,
}: {
  index: number;
  page: number;
  values: MedicalCheckupValues;
  draft: Draft;
  data: CheckupData;
}) => {
  let message = '';

  if (index === 0 && !medicalDataSchema.safeParse(values).success)
    message = 'Enter both blood pressure readings as positive whole numbers.';

  if (page === 2) {
    const plan = treatmentPlanSchema.safeParse(draft);

    if (!plan.success) message = plan.error.issues[0].message;
    else if (
      [...draft.medicalServices, ...draft.cosmeticServices].some(
        (s) => !data.treatments.some((t) => t.id === s.treatmentId),
      )
    ) {
      message = 'Replace treatments no longer assigned to this doctor.';
    }
  }

  if (index === 2) {
    if (
      !oralCheckSchema.safeParse(values).success ||
      draft.hasDiastema === undefined ||
      draft.hasAnomaly === undefined
    )
      message = 'Choose an answer for each oral finding.';
    else if (
      (draft.hasDiastema && !draft.diastema.trim()) ||
      (draft.hasAnomaly && !draft.anomalous.trim())
    )
      message = 'Describe each finding marked Yes.';
  }

  return message;
};
