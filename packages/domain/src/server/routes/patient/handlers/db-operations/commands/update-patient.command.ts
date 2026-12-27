import type { DatabaseInstance } from '@/db';

import type { UpdatePatientParams } from '../../update-patient';

type UpdateData = Omit<UpdatePatientParams['input'], 'patientId'>;

type PatientUpdateValues = Partial<UpdateData> & { updatedAt: Date };

export const updatePatient = async (
  db: DatabaseInstance,
  organizationId: string,
  patientId: string,
  data: UpdateData,
) => {
  const updateValues: PatientUpdateValues = {
    updatedAt: new Date(),
  };

  if (data.firstName !== undefined) updateValues.firstName = data.firstName;

  if (data.lastName !== undefined) updateValues.lastName = data.lastName;

  if (data.email !== undefined) updateValues.email = data.email;

  if (data.phoneNumber !== undefined)
    updateValues.phoneNumber = data.phoneNumber;

  if (data.address !== undefined) updateValues.address = data.address;

  if (data.age !== undefined) updateValues.age = data.age;

  if (data.gender !== undefined) updateValues.gender = data.gender;

  if (data.avatarId !== undefined) updateValues.avatarId = data.avatarId;

  if (data.dentalCareStart !== undefined)
    updateValues.dentalCareStart = data.dentalCareStart;

  if (data.lastDentalVisit !== undefined)
    updateValues.lastDentalVisit = data.lastDentalVisit;

  if (data.oralHygieneDuration !== undefined)
    updateValues.oralHygieneDuration = data.oralHygieneDuration;

  if (data.washTeethFrequency !== undefined)
    updateValues.washTeethFrequency = data.washTeethFrequency;

  if (data.changeToothBrushFrequency !== undefined)
    updateValues.changeToothBrushFrequency = data.changeToothBrushFrequency;

  if (data.usingDentalFloss !== undefined)
    updateValues.usingDentalFloss = data.usingDentalFloss;

  if (data.usingMouthWash !== undefined)
    updateValues.usingMouthWash = data.usingMouthWash;

  if (data.status !== undefined) updateValues.status = data.status;

  if (data.lat !== undefined) updateValues.lat = data.lat;

  if (data.long !== undefined) updateValues.long = data.long;

  return db.transaction().execute(async (tx) => {
    if (data.email !== undefined) {
      const previous = await tx
        .selectFrom('Patient')
        .where('id', '=', patientId)
        .where('organizationId', '=', organizationId)
        .select('email')
        .forUpdate()
        .executeTakeFirst();

      if (
        previous &&
        previous.email.trim().toLowerCase() !== data.email.trim().toLowerCase()
      ) {
        await tx
          .updateTable('Patient')
          .set({ accountId: null })
          .where('id', '=', patientId)
          .where('organizationId', '=', organizationId)
          .where(
            'accountId',
            'in',
            tx
              .selectFrom('account')
              .where('providerId', '=', 'patient-portal')
              .where('accountId', '=', patientId)
              .select('id'),
          )
          .execute();
      }
    }

    const updated = await tx
      .updateTable('Patient')
      .set(updateValues)
      .where('id', '=', patientId)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirst();

    if (updated && (data.email !== undefined || data.status === 'INACTIVE')) {
      let revoke = tx
        .deleteFrom('PortalAccess')
        .where('patientId', '=', patientId)
        .where('organizationId', '=', organizationId);

      if (data.status !== 'INACTIVE' && data.email)
        revoke = revoke.where('email', '!=', data.email.trim().toLowerCase());
      await revoke.execute();
    }

    return updated;
  });
};
