import { zodResolver } from '@hookform/resolvers/zod';
import {
  type UpdateCashPaymentMethodInput,
  normalizeCashPresets,
} from '@repo/schemas';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import type React from 'react';
import { useForm } from 'react-hook-form';

import { ClinicAccountSelect } from '@/components/ClinicAccountSelect';
import { SheetFormLayout } from '@/components/dialog/SheetFormLayout';

import {
  UNLINKED_ACCOUNT_VALUE,
  fromFormAssetId,
  toFormAssetId,
} from '../__helpers';
import type { AvailableClinicAccount, CashPaymentMethod } from '../__types';
import { type CashFormValues, cashFormSchema } from './cashFormSchema';
import { CashPresetsField } from './CashPresetsField';

type Props = {
  cash: CashPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  busy: boolean;
  onSave: (values: UpdateCashPaymentMethodInput) => void;
  onClose: () => void;
};

export const CashMethodForm: React.FC<Props> = ({
  cash,
  availableAccounts,
  busy,
  onSave,
  onClose,
}) => {
  const form = useForm<CashFormValues>({
    mode: 'onChange',
    resolver: zodResolver(cashFormSchema),
    defaultValues: {
      assetId: toFormAssetId(cash.assetId),
      cashPresets: cash.cashPresets,
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    if (busy) return;
    onSave({
      assetId: fromFormAssetId(values.assetId),
      cashPresets: normalizeCashPresets(values.cashPresets),
    });
  });

  return (
    <Form {...form}>
      <SheetFormLayout
        onSubmit={handleSubmit}
        busy={busy}
        onCancel={onClose}
        submitLabel="Save changes"
        bodyClassName="space-y-6"
      >
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs leading-relaxed text-emerald-900">
          Cash is the default payment method in PHP and always stays enabled.
          Link a Clinic Account below to automatically credit cash payments when
          billing is recorded.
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
                <ClinicAccountSelect
                  id="cash-linked-account"
                  value={field.value}
                  onValueChange={field.onChange}
                  accounts={availableAccounts}
                  currentLinked={cash.linkedAccount}
                  unlinkedOption={{
                    value: UNLINKED_ACCOUNT_VALUE,
                    label: 'None (choose at billing)',
                  }}
                  placeholder="Select clinic account"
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

        <CashPresetsField form={form} />
      </SheetFormLayout>
    </Form>
  );
};

export default CashMethodForm;
