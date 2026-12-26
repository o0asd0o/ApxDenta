import { requirePermission, router } from '@/server/trpc';

import * as createSpecialistRecord from './handlers/create-specialist-record';
import * as getAllSpecialistRecords from './handlers/get-specialist-records';

const staffProcedure = requirePermission('staff');

const specialistRecord = router({
  createSpecialistRecord: staffProcedure
    .input(createSpecialistRecord.inputSchema)
    .mutation(createSpecialistRecord.handler),
  getAllSpecialistRecords: staffProcedure
    .input(getAllSpecialistRecords.inputSchema)
    .query(getAllSpecialistRecords.handler),
});

export default specialistRecord;
