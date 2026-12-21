import type { AppRouter } from '@repo/domain/server';
import type { CheckupProgress } from '@repo/schemas';
import type { inferRouterOutputs } from '@trpc/server';

export type CheckupData =
  inferRouterOutputs<AppRouter>['reservations']['getMedicalCheckup']['data'];

export type Draft = CheckupProgress['fields'];

export type Decision = { approved?: boolean; unapprovedReason: string };

export type ToothPlan = Draft['medicalServices'][number];

export type ToothEdit = NonNullable<Draft['toothEdits']>[number];

export type ArchPlan = Draft['cosmeticServices'][number];

export type StepProps = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
};
