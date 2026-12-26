import type { AppRouter } from '@repo/domain/server';
import type { ServiceOutcome, TreatmentUsage } from '@repo/schemas';
import type { inferRouterOutputs } from '@trpc/server';

import { toothNames } from './__helpers';
import type { CheckupData } from './__types';

export type SubmittedCheckup = NonNullable<CheckupData['current']>;

export type RecordOptions =
  inferRouterOutputs<AppRouter>['reservations']['getRecordOptions']['data'];

export type RecordRow = Omit<ServiceOutcome, 'done'> & {
  done?: boolean;
  label: string;
  badge: string;
};

export type RecordGroup = {
  treatmentId: string;
  name: string;
  cosmetic: boolean;
  rows: RecordRow[];
};

export type RecordPanel = 'checkup' | 'record' | 'finish';

export const panelTitle = (panel: RecordPanel, hasRecord: boolean) =>
  panel === 'record'
    ? hasRecord
      ? 'Edit Medical Record'
      : 'Add Medical Record'
    : panel === 'finish'
      ? 'Finish Treatment'
      : 'Medical Checkup';

export const canResumePanel = (
  resume: 'record' | 'checkup',
  data: CheckupData,
) =>
  resume === 'checkup'
    ? data.editable
    : !!data.current &&
      (data.reservation.status === 'PENDING' ||
        data.reservation.status === 'ENCOUNTER');

export function recordGroups(
  current: SubmittedCheckup,
  outcomes = current.record?.outcomes,
) {
  const groups = new Map<string, RecordGroup>();

  const add = (
    s: { id: string; treatmentId: string; name: string; approved: boolean },
    area: ServiceOutcome['area'],
    label: string,
    badge: string,
  ) => {
    if (!s.approved) return;

    const existing = outcomes?.find(
      (o) => o.serviceId === s.id && o.area === area,
    );

    const group: RecordGroup = groups.get(s.treatmentId) ?? {
      treatmentId: s.treatmentId,
      name: s.name,
      cosmetic: area !== 'TOOTH',
      rows: [],
    };

    group.rows.push({
      serviceId: s.id,
      area,
      label,
      badge,
      done: existing?.done,
      reason: existing?.reason ?? '',
    });
    groups.set(s.treatmentId, group);
  };

  for (const s of current.medicalServices) {
    add(
      s,
      'TOOTH',
      s.toothNumber ? toothNames[(s.toothNumber % 10) - 1] : 'General',
      String(s.toothNumber ?? '—'),
    );
  }

  for (const s of current.cosmeticServices) {
    if (s.maxilla) add(s, 'MAXILLA', 'Maxilla', 'Q1 Q2');

    if (s.mandible) add(s, 'MANDIBLE', 'Mandible', 'Q3 Q4');
  }

  return [...groups.values()];
}

export function sanitizeTreatmentUsage(
  item: TreatmentUsage,
  canViewPrices: boolean,
): TreatmentUsage {
  if (canViewPrices) return item;

  return {
    treatmentId: item.treatmentId,
    components: item.components,
    medicines: item.medicines,
  };
}

export function initialUsage(
  group: RecordGroup,
  current: SubmittedCheckup,
  options: RecordOptions,
  canViewPrices: boolean,
): TreatmentUsage {
  const saved = current.record?.summary.find(
    (s) => s.treatmentId === group.treatmentId,
  );

  if (saved) return sanitizeTreatmentUsage(saved, canViewPrices);
  const components = new Map<string, number>();

  for (const row of options.defaults) {
    if (row.treatmentId === group.treatmentId && row.quantity > 0)
      components.set(row.id, (components.get(row.id) ?? 0) + row.quantity);
  }

  const base: TreatmentUsage = {
    treatmentId: group.treatmentId,
    components: [...components].map(([id, quantity]) => ({ id, quantity })),
    medicines: [],
  };

  if (!canViewPrices) return base;

  return {
    ...base,
    price:
      options.prices
        .find((p) => p.id === group.treatmentId)
        ?.price?.toFixed(2) ?? '',
  };
}
