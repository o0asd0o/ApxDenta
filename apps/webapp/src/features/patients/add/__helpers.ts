import type {
  PatientBasicInfoFormType,
  PatientOralHygieneFormType,
} from '@repo/schemas';
import type { FieldErrors, Resolver } from 'react-hook-form';
import type { z } from 'zod';

export type CombinedPatientForm = PatientBasicInfoFormType &
  PatientOralHygieneFormType;

export const createPatientStepResolver =
  (getSchema: () => z.ZodTypeAny | undefined): Resolver<CombinedPatientForm> =>
  async (values) => {
    const schema = getSchema();

    if (!schema) return { values, errors: {} };

    const parsed = await schema.safeParseAsync(values);

    if (parsed.success) {
      return {
        values: { ...values, ...parsed.data },
        errors: {},
      };
    }

    const errors: FieldErrors<CombinedPatientForm> = {};

    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? '') as keyof CombinedPatientForm;

      if (key && !errors[key]) {
        errors[key] = { type: issue.code, message: issue.message };
      }
    }

    return { values: {}, errors };
  };

export const buildCreatePatientPayload = (
  basicInfo: PatientBasicInfoFormType,
  oralHygiene: PatientOralHygieneFormType,
  avatarId?: string,
) => ({
  firstName: basicInfo.firstName,
  lastName: basicInfo.lastName,
  email: basicInfo.email,
  phoneNumber: basicInfo.phoneNumber,
  address: basicInfo.address,
  lat: basicInfo.lat,
  long: basicInfo.long,
  age: basicInfo.age,
  gender: basicInfo.gender,
  avatarId,
  dentalCareStart: oralHygiene.dentalCareStart,
  lastDentalVisit: oralHygiene.lastDentalVisit,
  oralHygieneDuration: oralHygiene.oralHygieneDuration,
  washTeethFrequency: oralHygiene.washTeethFrequency,
  changeToothBrushFrequency: oralHygiene.changeToothBrushFrequency,
  usingDentalFloss: oralHygiene.usingDentalFloss,
  usingMouthWash: oralHygiene.usingMouthWash,
});
