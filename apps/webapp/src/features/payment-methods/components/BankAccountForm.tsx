import { zodResolver } from '@hookform/resolvers/zod';
import type { BankAccountDetailsInput } from '@repo/schemas';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Textarea,
} from '@repo/ui/components';
import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ClinicAccountSelect } from '@/components/ClinicAccountSelect';
import { SheetFormLayout } from '@/components/dialog/SheetFormLayout';

import {
  UNLINKED_ACCOUNT_VALUE,
  fromFormAssetId,
  toFormAssetId,
} from '../__helpers';
import type {
  AvailableClinicAccount,
  BankAccountPaymentMethod,
} from '../__types';
import {
  type BankAccountFormValues,
  bankAccountFormSchema,
} from './bankAccountFormSchema';
import { BankAccountImageField } from './BankAccountImageField';
import { BankAccountTextField } from './BankAccountTextField';

type Props = {
  account?: BankAccountPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  busy: boolean;
  onSave: (values: BankAccountDetailsInput) => void;
  onClose: () => void;
};

export const BankAccountForm: React.FC<Props> = ({
  account,
  availableAccounts,
  busy,
  onSave,
  onClose,
}) => {
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<BankAccountFormValues>({
    mode: 'onChange',
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: {
      bankName: account?.bankName ?? '',
      accountName: account?.accountName ?? '',
      accountNumber: account?.accountNumber ?? '',
      instructions: account?.instructions ?? '',
      assetId: toFormAssetId(account?.assetId),
      imageId: account?.imageId ?? null,
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    if (busy || isUploading) return;
    onSave({
      bankName: values.bankName.trim(),
      accountName: values.accountName.trim(),
      accountNumber: values.accountNumber.trim(),
      instructions: values.instructions.trim(),
      assetId: fromFormAssetId(values.assetId),
      imageId: values.imageId,
    });
  });

  return (
    <Form {...form}>
      <SheetFormLayout
        onSubmit={handleSubmit}
        busy={busy}
        onCancel={onClose}
        submitLabel={account ? 'Save changes' : 'Add bank account'}
        submitDisabled={isUploading}
      >
        <BankAccountImageField
          control={form.control}
          account={account}
          busy={busy}
          onUploading={setIsUploading}
        />

        <BankAccountTextField
          control={form.control}
          name="bankName"
          label="Bank name"
          placeholder="e.g. BDO Unibank, BPI, UnionBank"
          maxLength={80}
        />

        <BankAccountTextField
          control={form.control}
          name="accountName"
          label="Account name"
          placeholder="Registered receiving account name"
          maxLength={120}
        />

        <BankAccountTextField
          control={form.control}
          name="accountNumber"
          label="Account number"
          placeholder="e.g. 0012-3456-7890"
          maxLength={64}
          tabular
        />

        <FormField
          control={form.control}
          name="assetId"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-sm font-medium">
                Linked Clinic Account
              </FormLabel>
              <FormControl>
                <ClinicAccountSelect
                  id="bank-linked-account"
                  value={field.value}
                  onValueChange={field.onChange}
                  accounts={availableAccounts}
                  currentLinked={account?.linkedAccount}
                  unlinkedOption={{
                    value: UNLINKED_ACCOUNT_VALUE,
                    label: 'None (choose at billing)',
                  }}
                  placeholder="Select clinic account"
                  hasError={fieldState.invalid}
                />
              </FormControl>
              <FormDescription className="text-xs text-slate-500">
                Optional. Payments via this bank account will default to this
                Clinic Account during billing.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="instructions"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className="text-sm font-medium">
                Payment instructions{' '}
                <span className="font-normal text-slate-500">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={3}
                  maxLength={300}
                  placeholder="e.g. Ask patients to present the transfer confirmation at the front desk."
                  className="rounded-md border-gray-200"
                  aria-invalid={fieldState.invalid}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </SheetFormLayout>
    </Form>
  );
};

export default BankAccountForm;
