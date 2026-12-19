import { zodResolver } from '@hookform/resolvers/zod';
import {
  type AssetDetails,
  assetColors,
  assetIcons,
  createAssetSchema,
} from '@repo/schemas';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Account } from '../__types';
import { AccountNote } from './AccountNote';
import { AccountPicker } from './AccountPicker';
import { FormFooter } from './FormFooter';

const accountFormSchema = createAssetSchema.extend({
  openingAmount: z
    .string()
    .trim()
    .transform((value) => (value === '' ? '0' : value))
    .pipe(createAssetSchema.shape.openingAmount),
});

type AccountFormInput = z.input<typeof accountFormSchema>;
type AccountFormOutput = z.output<typeof accountFormSchema>;

type Props = {
  account?: Account;
  busy: boolean;
  onSave: (details: AssetDetails, amount: string) => void;
  onClose: () => void;
};

export function AccountForm({ account, busy, onSave, onClose }: Props) {
  const form = useForm<AccountFormInput, unknown, AccountFormOutput>({
    mode: 'onChange',
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      name: account?.name ?? '',
      description: account?.description ?? '',
      icon: assetIcons.find((icon) => icon === account?.icon) ?? 'cash',
      color: assetColors.find((color) => color === account?.color) ?? 'mint',
      openingAmount: '',
    },
  });

  const appearance = {
    icon: form.watch('icon'),
    color: form.watch('color'),
  };

  const handleSubmit = form.handleSubmit((values) => {
    if (busy) return;
    const { openingAmount, ...details } = values;
    onSave(details, openingAmount);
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
          <FormField
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <FormItem className="space-y-0">
                <FormLabel className="text-sm font-medium">
                  Account name
                </FormLabel>
                <div className="mt-2 flex items-center gap-4 rounded-lg border border-gray-200 p-3">
                  <AccountPicker
                    value={appearance}
                    onChange={(next) => {
                      form.setValue('icon', next.icon, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      form.setValue('color', next.color, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                  />
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={80}
                      placeholder="e.g. Treatment fund"
                      inputClassName="rounded-md border-gray-200"
                      hasError={fieldState.invalid}
                    />
                  </FormControl>
                </div>
                <FormMessage className="mt-1.5" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <AccountNote
                description
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />

          {!account && (
            <FormField
              control={form.control}
              name="openingAmount"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-0">
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-primary-500">
                      Opening balance{' '}
                      <span className="font-normal text-slate-500">
                        (optional)
                      </span>
                    </summary>
                    <FormControl>
                      <Input
                        {...field}
                        className="mt-2"
                        aria-label="Opening balance"
                        inputMode="decimal"
                        icon={<span>$</span>}
                        placeholder="0.00"
                        inputClassName="rounded-md border-gray-200"
                        hasError={fieldState.invalid}
                      />
                    </FormControl>
                    <FormMessage role="alert" className="mt-2 text-sm" />
                  </details>
                </FormItem>
              )}
            />
          )}
        </fieldset>
        <FormFooter
          label="Save"
          onClose={onClose}
          busy={busy}
          disabled={!form.formState.isValid}
        />
      </form>
    </Form>
  );
}
