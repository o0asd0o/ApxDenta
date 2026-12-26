import type { TreatmentComponent, TreatmentVisit } from '@repo/domain/db';

export type TreatmentComponents = (Omit<
  TreatmentComponent,
  'id' | 'createdAt' | 'updatedAt' | 'treatmentId' | 'medicalComponentId'
> & {
  id: string;
  medicalComponent: {
    name: string;
    price?: number;
  } | null;
})[];

export type TreatmentVisits = (Omit<
  TreatmentVisit,
  'id' | 'treatmentId' | 'visitTreatmentId'
> & {
  id: string;
  visitTreatment: {
    description: string;
    name: string;
    id: string;
  } | null;
})[];
