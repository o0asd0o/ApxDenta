import { medicalRecordSchema } from '@repo/schemas';

import { getPatientRecord } from './db-operations/queries/get-patient-record.query';
import type { GetPatientParams } from './get-patient';

export { inputSchema } from './get-patient';

export const handler = async (context: GetPatientParams) => {
  const data = await getPatientRecord(context);

  if (!data) return { status: 'SUCCESS' as const, data: undefined };

  for (const visit of data.reservations) {
    visit.startTime = new Date(visit.startTime);
    visit.endTime = new Date(visit.endTime);
  }

  const checkups = data.checkups.map((checkup) => {
    checkup.createdAt = new Date(checkup.createdAt);
    checkup.updatedAt = new Date(checkup.updatedAt);

    return {
      ...checkup,
      record: checkup.record ? medicalRecordSchema.parse(checkup.record) : null,
    };
  });

  return { status: 'SUCCESS' as const, data: { ...data, checkups } };
};
