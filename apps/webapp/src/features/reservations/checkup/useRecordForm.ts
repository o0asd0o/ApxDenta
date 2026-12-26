import {
  recordPriceSchema,
  type RecordProgress,
  type SaveRecordDraftInput,
  type TreatmentUsage,
} from '@repo/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  initialUsage,
  recordGroups,
  sanitizeTreatmentUsage,
  type RecordOptions,
  type RecordRow,
  type SubmittedCheckup,
} from './record';
import { useDraftAutosave } from './useDraftAutosave';

type Params = {
  reservationId: string;
  checkup: SubmittedCheckup;
  options?: RecordOptions;
  progress?: RecordProgress;
  canViewPrices: boolean;
  onSaveDraft: (draft: SaveRecordDraftInput) => void;
};

export function useRecordForm({
  reservationId,
  checkup,
  options,
  progress,
  canViewPrices,
  onSaveDraft,
}: Params) {
  const [current] = useState(checkup);

  const version = {
    reservationId,
    checkupId: current.id,
    expectedUpdatedAt: current.updatedAt,
  };

  const form = useForm<RecordProgress>({
    mode: 'onBlur',
    defaultValues: progress ?? {
      step: 0,
      outcomes: current.record?.outcomes ?? [],
      summary: current.record?.summary ?? [],
    },
  });

  const { step, outcomes, summary: usages } = form.watch();

  const { schedule, flush, editingText, persist } = useDraftAutosave(() => {
    const values = form.getValues();
    onSaveDraft({
      ...version,
      progress: canViewPrices
        ? values
        : {
            ...values,
            summary: values.summary.map((item) =>
              sanitizeTreatmentUsage(item, false),
            ),
          },
    });
  });

  const groups = recordGroups(current, outcomes);

  const incomplete = groups.some((g) =>
    g.rows.some((row) => row.done === undefined),
  );

  const completed = groups.flatMap((group) => {
    const rows = group.rows.filter((row) => row.done);

    return rows.length ? [{ ...group, rows }] : [];
  });

  const summary = options
    ? completed.map((group) => {
        const existing = usages.find(
          (item) => item.treatmentId === group.treatmentId,
        );

        return existing
          ? sanitizeTreatmentUsage(existing, canViewPrices)
          : initialUsage(group, current, options, canViewPrices);
      })
    : [];

  const invalidPrice =
    canViewPrices &&
    summary.some((row) => !recordPriceSchema.safeParse(row.price).success);

  const changeOutcome = (
    { serviceId, area, done, reason }: RecordRow,
    timing?: 'blur',
  ) => {
    if (done === undefined) return;

    const remaining = outcomes.filter(
      (row) => row.serviceId !== serviceId || row.area !== area,
    );

    form.setValue('outcomes', [
      ...remaining,
      { serviceId, area, done, reason },
    ]);
    schedule(timing);
  };

  const changeUsage = (usage: TreatmentUsage, timing?: 'blur') => {
    const remaining = usages.filter(
      (item) => item.treatmentId !== usage.treatmentId,
    );

    form.setValue('summary', [
      ...remaining,
      sanitizeTreatmentUsage(usage, canViewPrices),
    ]);
    schedule(timing);
  };

  const goTo = (target: RecordProgress['step']) => {
    if (target === step || (target === 1 && (incomplete || !options))) return;

    if (target === 1) {
      const hidden = usages
        .filter(
          (item) =>
            !summary.some((row) => row.treatmentId === item.treatmentId),
        )
        .map((item) => sanitizeTreatmentUsage(item, canViewPrices));

      form.setValue('summary', [...summary, ...hidden]);
    }

    form.setValue('step', target);
    persist();
  };

  return {
    step,
    groups,
    completed,
    incomplete,
    invalidPrice,
    changeOutcome,
    changeUsage,
    goTo,
    flush,
    persist,
    editingText,
    record: { ...version, outcomes, summary },
  };
}
