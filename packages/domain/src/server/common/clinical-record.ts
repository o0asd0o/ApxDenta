import type { MedicalRecordData } from '@repo/schemas';

type VisibleSummaryRow = Omit<MedicalRecordData['summary'][number], 'price'> & {
  price?: string;
};

type VisibleMedicalRecord = Omit<MedicalRecordData, 'summary'> & {
  summary: VisibleSummaryRow[];
};

export const sanitizeRecord = (
  record: MedicalRecordData | null,
  canViewPrices: boolean,
): VisibleMedicalRecord | null => {
  if (!record || canViewPrices) return record;

  return {
    ...record,
    summary: record.summary.map(({ price: _price, ...row }) => row),
  };
};
