import type { TreatmentColumnType } from './__types';

type ViewerLike = {
  role: 'owner' | 'admin' | 'doctor' | 'genStaff';
  staffId: string | null;
  permissions: {
    billing: boolean;
    finance: boolean;
    treatmentsManage: boolean;
  };
};

export const getTreatmentCapabilities = (viewer?: ViewerLike) => {
  const canManage = Boolean(viewer?.permissions.treatmentsManage);

  const canViewPricing = Boolean(
    viewer &&
    viewer.role !== 'doctor' &&
    (viewer.permissions.billing ||
      viewer.permissions.finance ||
      viewer.permissions.treatmentsManage),
  );

  const isDoctor = viewer?.role === 'doctor';

  return { canManage, canViewPricing, isDoctor };
};

export const toArchiveTreatmentItem = (
  treatmentId: string,
  treatment: Omit<
    TreatmentColumnType,
    'id' | 'startingPrice' | 'totalReviews' | 'averageRating'
  >,
): TreatmentColumnType => ({
  id: treatmentId,
  name: treatment.name,
  category: treatment.category,
  visitType: treatment.visitType,
  duration: treatment.duration,
  pricePerDuration: treatment.pricePerDuration,
  organizationId: treatment.organizationId,
  unit: treatment.unit,
  averageDuration: treatment.averageDuration,
  startingPrice: null,
  totalReviews: null,
  averageRating: null,
  createdAt: treatment.createdAt,
  updatedAt: treatment.updatedAt,
  status: treatment.status,
  description: treatment.description || '',
  isArchived: treatment.isArchived || false,
});
