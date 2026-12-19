import { SelectField } from '@/components/SelectField';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEFAULT_CASH_PRESETS,
  MAX_CASH_PRESETS,
  type UpdateCashPaymentMethodInput,
  cashPresetSchema,
  cashPresetsSchema,
  normalizeCashPresets,
} from '@repo/schemas';
import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Landmark, Plus, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  buildClinicAccountOptions,
  formatPhpAmount,
  fromFormAssetId,
  toFormAssetId,
} from '../__helpers';
import type { AvailableClinicAccount, CashPaymentMethod } from '../__types';
import { PaymentMethodFormFooter } from './PaymentMethodFormFooter';

const cashFormSchema = z.object({
  assetId: z.string(),
  cashPresets: cashPresetsSchema,
});

type CashFormValues = z.infer<typeof cashFormSchema>;

type Props = {
  cash: CashPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  busy: boolean;
  onSave: (values: UpdateCashPaymentMethodInput) => void;
  onClose: () => void;
};

export function CashMethodForm({
  cash,
  availableAccounts,
  busy,
  onSave,
  onClose,
}: Props) {
  const [draftAmount, setDraftAmount] = useState('');
  const [draftError, setDraftError] = useState('');

  const form = useForm<CashFormValues>({
    mode: 'onChange',
    resolver: zodResolver(cashFormSchema),
    defaultValues: {
      assetId: toFormAssetId(cash.assetId),
      cashPresets: cash.cashPresets,
    },
  });

  const presets = form.watch('cashPresets');
  const accountOptions = buildClinicAccountOptions(
    availableAccounts,
    cash.linkedAccount,
  );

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

  const handleSubmit = form.handleSubmit((values) => {
    if (busy) return;
    onSave({
      assetId: fromFormAssetId(values.assetId),
      cashPresets: normalizeCashPresets(values.cashPresets),
    });
  });

  return (
    <Form {...form}>
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={handleSubmit}
      >
        <fieldset
          disabled={busy}
          className="flex-1 space-y-6 overflow-y-auto p-6"
        >
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs leading-relaxed text-emerald-900">
            Cash is the default payment method in PHP and always stays enabled.
            Link a Clinic Account below to automatically credit cash payments
            when billing is recorded.
          </div>

          <FormField
            control={form.control}
            name="assetId"
            render={({ field, fieldState }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">
                  Linked Clinic Account
                </FormLabel>
                <FormControl>
                  <SelectField
                    id="cash-linked-account"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={accountOptions}
                    placeholder="Select clinic account"
                    icon={<Landmark className="size-4 text-slate-400" />}
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormDescription className="text-xs text-slate-500">
                  Optional. If left unlinked, staff will pick a Clinic Account
                  when collecting payment.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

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
                        setDraftAmount(event.target.value);
                        if (draftError) setDraftError('');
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
        </fieldset>

        <PaymentMethodFormFooter
          label="Save changes"
          onClose={onClose}
          busy={busy}
        />
      </form>
    </Form>
  );
}
