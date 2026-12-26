import { createAccessControl } from 'better-auth/plugins/access';
import { defaultStatements } from 'better-auth/plugins/organization/access';

export const statement = {
  ...defaultStatements,
  clinic: ['view', 'create', 'update', 'delete', 'cancel'],
  treatmentsManage: ['create', 'update', 'delete'],
  clinicalRecords: ['view', 'create', 'update'],
  billing: ['view', 'create', 'update'],
  staff: ['view', 'create', 'update', 'delete'],
  finance: ['view', 'create', 'update', 'delete'],
  physicalAsset: ['view', 'create', 'update', 'delete'],
} as const;

export const accessControl = createAccessControl(statement);
