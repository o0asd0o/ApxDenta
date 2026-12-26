import type { Viewer } from '@/server/common/access';

export const canViewTreatmentPrices = (viewer: Viewer) =>
  viewer.role !== 'doctor' &&
  (viewer.permissions.billing ||
    viewer.permissions.finance ||
    viewer.permissions.treatmentsManage);
