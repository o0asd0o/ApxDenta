import { SelectField } from '@/components/SelectField';
import { AssetUpload } from '@/components/inventory/AssetUpload';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  type BankAccountDetailsInput,
  bankAccountDetailsSchema,
} from '@repo/schemas';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
} from '@repo/ui/components';
import { Landmark } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  buildClinicAccountOptions,
  fromFormAssetId,
  toFormAssetId,
} from '../__helpers';
import type {
  AvailableClinicAccount,
  BankAccountPaymentMethod,
} from '../__types';
import { PaymentMethodFormFooter } from './PaymentMethodFormFooter';

const bankAccountFormSchema = bankAccountDetailsSchema.extend({
  assetId: z.string(),
});

type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>;

type Props = {
  account?: BankAccountPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  busy: boolean;
  onSave: (values: BankAccountDetailsInput) => void;
  onClose: () => void;
};

export function BankAccountForm({
  account,
  availableAccounts,
  busy,
  onSave,
  onClose,
}: Props) {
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

  const accountOptions = buildClinicAccountOptions(
    availableAccounts,
    account?.linkedAccount,
  );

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
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={handleSubmit}
      >
        <fieldset
          disabled={busy}
          className="flex-1 space-y-5 overflow-y-auto p-6"
        >
          <FormField
            control={form.control}
            name="imageId"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium">
                  Bank logo or QR image{' '}
                  <span className="font-normal text-slate-500">(optional)</span>
                </FormLabel>
                <AssetUpload
                  initial={account?.image}
                  disabled={busy}
                  onUploading={setIsUploading}
                  onChange={(nextId) => {
                    field.onChange(nextId);
                  }}
                />
                <FormDescription className="text-xs text-slate-500">
                  Upload a JPG or PNG bank logo or scannable transfer QR code.
                </FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bankName"
            render={({ field, fieldState }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-sm font-medium">Bank name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={80}
                    placeholder="e.g. BDO Unibank, BPI, UnionBank"
                    inputClassName={cn(
                      'rounded-md',
                      !fieldState.invalid && 'border-gray-200',
                    )}
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountName"
            render={({ field, fieldState }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-sm font-medium">
                  Account name
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={120}
                    placeholder="Registered receiving account name"
                    inputClassName={cn(
                      'rounded-md',
                      !fieldState.invalid && 'border-gray-200',
                    )}
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountNumber"
            render={({ field, fieldState }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-sm font-medium">
                  Account number
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={64}
                    placeholder="e.g. 0012-3456-7890"
                    inputClassName={cn(
                      'rounded-md tabular-nums',
                      !fieldState.invalid && 'border-gray-200',
                    )}
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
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
                  <SelectField
                    id="bank-linked-account"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={accountOptions}
                    placeholder="Select clinic account"
                    icon={<Landmark className="size-4 text-slate-400" />}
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
        </fieldset>

        <PaymentMethodFormFooter
          label={account ? 'Save changes' : 'Add bank account'}
          onClose={onClose}
          busy={busy || isUploading}
        />
      </form>
    </Form>
  );
}
