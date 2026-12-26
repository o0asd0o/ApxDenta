import { ownerAc } from 'better-auth/plugins/organization/access';

import { accessControl, statement } from './__common';

export const owner = accessControl.newRole({
  ...ownerAc.statements,
  clinic: [...statement.clinic],
  clinicalRecords: [...statement.clinicalRecords],
  billing: [...statement.billing],
  physicalAsset: [...statement.physicalAsset],
  staff: [...statement.staff],
  treatmentsManage: [...statement.treatmentsManage],
  finance: [...statement.finance],
});
