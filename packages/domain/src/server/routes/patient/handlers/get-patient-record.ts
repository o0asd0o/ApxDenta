import { getPatientRecord } from './db-operations/queries/get-patient-record.query';
import type { GetPatientParams } from './get-patient';

export { inputSchema } from './get-patient';

export const handler = async (context: GetPatientParams) => {
  const data = await getPatientRecord(context);
  // Postgres JSON projections serialize timestamps. Restore them before
  // SuperJSON transport to match the calendar's native timestamp columns.
  if (data) {
    for (const visit of data.reservations) {
      visit.startTime = new Date(visit.startTime);
      visit.endTime = new Date(visit.endTime);
    }
    for (const checkup of data.checkups) {
      checkup.createdAt = new Date(checkup.createdAt);
      checkup.updatedAt = new Date(checkup.updatedAt);
    }
  }
  return { status: 'SUCCESS' as const, data };
};
