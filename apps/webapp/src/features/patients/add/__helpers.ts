import type {
  PatientBasicInfoFormType,
  PatientOralHygieneFormType,
} from '@repo/schemas';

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
