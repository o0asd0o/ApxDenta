import { medicalRecordSchema } from '@repo/schemas';

import { getViewer } from '@/server/common/access';
import { sanitizeRecord } from '@/server/common/clinical-record';

import { getPatientRecord } from './db-operations/queries/get-patient-record.query';
import type { GetPatientParams } from './get-patient';

export { inputSchema } from './get-patient';

export const handler = async (context: GetPatientParams) => {
  const viewer = await getViewer(context.ctx);
  const canViewPrices = viewer.permissions.billing;

  const data = await getPatientRecord({
    ...context,
    ctx: { ...context.ctx, organizationId: viewer.organizationId },
  });

  if (!data) return { status: 'SUCCESS' as const, data: undefined };

  for (const visit of data.reservations) {
    visit.startTime = new Date(visit.startTime);
    visit.endTime = new Date(visit.endTime);
  }

  const checkups = data.checkups.map((checkup) => {
    checkup.createdAt = new Date(checkup.createdAt);
    checkup.updatedAt = new Date(checkup.updatedAt);

    const parsed = checkup.record
      ? medicalRecordSchema.parse(checkup.record)
      : null;

    return {
      ...checkup,
      record: sanitizeRecord(parsed, canViewPrices),
    };
  });

  return { status: 'SUCCESS' as const, data: { ...data, checkups } };
};
