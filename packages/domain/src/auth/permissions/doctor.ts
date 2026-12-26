import { accessControl, statement } from './__common';

export const doctor = accessControl.newRole({
  clinic: [...statement.clinic],
  clinicalRecords: [...statement.clinicalRecords],
});
