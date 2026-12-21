import { MAX_CASH_PRESETS } from '@repo/schemas';
import {
  Button,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Plus, RotateCcw, X } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { cn } from '@/lib/utils';

import { formatPhpAmount } from '../__helpers';
import type { CashFormValues } from './cashFormSchema';
import { useCashPresets } from './useCashPresets';

type Props = {
  form: UseFormReturn<CashFormValues>;
};

export const CashPresetsField: React.FC<Props> = ({ form }) => {
  const {
    presets,
    draftAmount,
    draftError,
    changeDraftAmount,
    handleAddPreset,
    handleRemovePreset,
    handleResetDefaults,
  } = useCashPresets(form);

  return (
    <FormField
      control={form.control}
      name="cashPresets"
      render={() => (
        <FormItem className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <FormLabel className="text-sm font-medium">
              Quick-amount presets (PHP)
            </FormLabel>
            <span className="text-xs tabular-nums text-slate-500">
              {presets.length} / {MAX_CASH_PRESETS}
            </span>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                aria-label="New quick-amount preset"
                inputMode="decimal"
                value={draftAmount}
                onChange={(event) => {
                  changeDraftAmount(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddPreset();
                  }
                }}
                placeholder="e.g. 1500"
                icon={<span className="text-sm font-medium">₱</span>}
                hasError={Boolean(draftError)}
                inputClassName={cn(
                  'rounded-md',
                  !draftError && 'border-gray-200',
                )}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={presets.length >= MAX_CASH_PRESETS}
              onClick={handleAddPreset}
              className="shrink-0 cursor-pointer gap-1.5 border-gray-200"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add
            </Button>
          </div>

          {draftError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {draftError}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {presets.map((amount) => (
              <span
                key={amount}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-slate-50 px-2.5 py-1 text-sm font-medium tabular-nums text-[#233248]"
              >
                {formatPhpAmount(amount)}
                <button
                  type="button"
                  onClick={() => handleRemovePreset(amount)}
                  aria-label={`Remove ${formatPhpAmount(amount)} preset`}
                  className="grid size-4 cursor-pointer place-items-center rounded-full text-slate-500 hover:bg-gray-200 hover:text-[#233248]"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </span>
            ))}
            {presets.length === 0 && (
              <p className="text-xs text-slate-500">
                No presets added. Add quick-tap PHP amounts or restore the
                defaults.
              </p>
            )}
          </div>

          <div className="pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetDefaults}
              className="h-auto cursor-pointer gap-1.5 px-0 text-xs font-medium text-primary-600 hover:bg-transparent hover:text-primary-700"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset to default presets (₱500, ₱1,000, ₱2,000, ₱5,000)
            </Button>
          </div>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default CashPresetsField;
