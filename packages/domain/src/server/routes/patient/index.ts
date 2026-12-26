import { requirePermission, router } from '@/server/trpc';

import * as createPatient from './handlers/create-patient';
import * as deletePatient from './handlers/delete-patient';
import * as getAllPatients from './handlers/get-all-patients';
import * as getPatient from './handlers/get-patient';
import * as getPatientRecord from './handlers/get-patient-record';
import * as getTotalPatients from './handlers/get-total-patients';
import * as updatePatient from './handlers/update-patient';

const clinicProcedure = requirePermission('clinic');

const patients = router({
  createPatient: clinicProcedure
    .input(createPatient.inputSchema)
    .mutation(createPatient.handler),
  updatePatient: clinicProcedure
    .input(updatePatient.inputSchema)
    .mutation(updatePatient.handler),
  deletePatient: clinicProcedure
    .input(deletePatient.inputSchema)
    .mutation(deletePatient.handler),
  getPatient: clinicProcedure
    .input(getPatient.inputSchema)
    .query(getPatient.handler),
  getPatientRecord: clinicProcedure
    .input(getPatientRecord.inputSchema)
    .query(getPatientRecord.handler),
  getAllPatients: clinicProcedure
    .input(getAllPatients.inputSchema)
    .query(getAllPatients.handler),
  getTotalPatients: clinicProcedure
    .input(getTotalPatients.inputSchema)
    .query(getTotalPatients.handler),
});

export default patients;
