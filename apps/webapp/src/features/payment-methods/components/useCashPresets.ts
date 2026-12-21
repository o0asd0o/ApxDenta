import {
  DEFAULT_CASH_PRESETS,
  MAX_CASH_PRESETS,
  cashPresetSchema,
  normalizeCashPresets,
} from '@repo/schemas';
import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { CashFormValues } from './cashFormSchema';

export function useCashPresets(form: UseFormReturn<CashFormValues>) {
  const [draftAmount, setDraftAmount] = useState('');
  const [draftError, setDraftError] = useState('');
  const presets = form.watch('cashPresets');

  const handleAddPreset = () => {
    const trimmed = draftAmount.trim().replaceAll(',', '');

    if (!trimmed) {
      setDraftError('Enter an amount to add.');

      return;
    }

    const numeric = Number(trimmed);
    const parsed = cashPresetSchema.safeParse(numeric);

    if (!parsed.success) {
      setDraftError(parsed.error.issues[0]?.message ?? 'Enter a valid amount.');

      return;
    }

    if (presets.length >= MAX_CASH_PRESETS) {
      setDraftError(`Up to ${MAX_CASH_PRESETS} quick-amount presets allowed.`);

      return;
    }

    const rounded = Math.round(parsed.data * 100) / 100;

    const isDuplicate = presets.some(
      (item) => Math.round(item * 100) === Math.round(rounded * 100),
    );

    if (isDuplicate) {
      setDraftError('That amount is already in your presets.');

      return;
    }

    const nextPresets = normalizeCashPresets([...presets, rounded]);
    form.setValue('cashPresets', nextPresets, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setDraftAmount('');
    setDraftError('');
  };

  const handleRemovePreset = (amount: number) => {
    form.setValue(
      'cashPresets',
      presets.filter((item) => item !== amount),
      { shouldDirty: true, shouldValidate: true },
    );
    setDraftError('');
  };

  const handleResetDefaults = () => {
    form.setValue('cashPresets', [...DEFAULT_CASH_PRESETS], {
      shouldDirty: true,
      shouldValidate: true,
    });
    setDraftError('');
  };

  const changeDraftAmount = (value: string) => {
    setDraftAmount(value);

    if (draftError) setDraftError('');
  };

  return {
    presets,
    draftAmount,
    draftError,
    changeDraftAmount,
    handleAddPreset,
    handleRemovePreset,
    handleResetDefaults,
  };
}
