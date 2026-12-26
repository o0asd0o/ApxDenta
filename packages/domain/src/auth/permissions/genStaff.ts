import { accessControl, statement } from './__common';

export const genStaff = accessControl.newRole({
  clinic: [...statement.clinic],
  billing: [...statement.billing],
  physicalAsset: [...statement.physicalAsset],
});
