import { zodResolver } from '@hookform/resolvers/zod';
import { transferAssetSchema } from '@repo/schemas';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Account, TransferReview } from '../__types';
import { AccountNote } from '../components/AccountNote';
import { FormFooter } from '../components/FormFooter';
import { AccountSelect } from './AccountSelect';

const createTransferFormSchema = (accounts: ReadonlyArray<Account>) =>
  transferAssetSchema.superRefine((values, ctx) => {
    const from = accounts.find((a) => a.id === values.fromAssetId);
    const to = accounts.find((a) => a.id === values.toAssetId);
    if (!from || !to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Choose two active accounts.',
      });
      return;
    }
    if (Number(values.amount) > Number(from.currentAmount)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Insufficient funds in the source account.',
      });
    }
  });

type TransferFormValues = z.infer<typeof transferAssetSchema>;

type Props = {
  accounts: Account[];
  fromId?: string;
  onClose: () => void;
  onReview: (review: TransferReview) => void;
  draft?: TransferReview;
};

export function TransferForm({
  accounts,
  fromId,
  onClose,
  onReview,
  draft,
}: Props) {
  const [id] = useState(() => crypto.randomUUID());
  const defaultSource = draft?.from.id ?? fromId ?? accounts[0]?.id ?? '';
  const defaultTarget =
    draft?.to.id ?? accounts.find((a) => a.id !== defaultSource)?.id ?? '';

  const schema = useMemo(() => createTransferFormSchema(accounts), [accounts]);

  const form = useForm<TransferFormValues>({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: {
      id,
      fromAssetId: defaultSource,
      toAssetId: defaultTarget,
      amount: draft?.input.amount ?? '',
      note: draft?.input.note ?? '',
    },
  });

  const source = form.watch('fromAssetId');
  const target = form.watch('toAssetId');
  const from = accounts.find((a) => a.id === source);
  const to = accounts.find((a) => a.id === target);

  const handleSubmit = form.handleSubmit((values) => {
    if (!from || !to) return;
    onReview({
      input:
        draft &&
        draft.from.id === from.id &&
        draft.to.id === to.id &&
        draft.input.amount === values.amount &&
        draft.input.note === values.note
          ? draft.input
          : values,
      from,
      to,
    });
  });

  return (
    <Form {...form}>
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={handleSubmit}
      >
        <div className="flex-1 overflow-y-auto p-6">
          <FormField
            control={form.control}
            name="fromAssetId"
            render={({ field }) => (
              <FormItem className="space-y-0">
                <AccountSelect
                  label="Transfer from"
                  value={from}
                  accounts={accounts}
                  onChange={(next) => {
                    if (next === target) {
                      form.setValue('toAssetId', source, {
                        shouldValidate: true,
                      });
                    }
                    field.onChange(next);
                    void form.trigger('amount');
                  }}
                />
                <FormMessage className="mt-1.5" />
              </FormItem>
            )}
          />

          <div className="flex items-center gap-6 py-6 pl-5">
            <div
              aria-hidden="true"
              className="flex flex-col -space-y-1 text-gray-200"
            >
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <ChevronDown key={i} className="size-5" />
              ))}
            </div>
            <FormField
              control={form.control}
              name="amount"
              render={({ field, fieldState }) => (
                <FormItem className="min-w-0 flex-1 space-y-0">
                  <FormLabel className="text-xs font-medium uppercase text-slate-500">
                    Amount
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      inputMode="decimal"
                      icon={<span>$</span>}
                      placeholder="0"
                      className="mt-2"
                      inputClassName="rounded-lg border-gray-200 py-3"
                      hasError={fieldState.invalid}
                    />
                  </FormControl>
                  <FormMessage role="alert" className="mt-2 text-sm" />
                  {(!from || !to) && (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      Choose two active accounts.
                    </p>
                  )}
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="toAssetId"
            render={({ field }) => (
              <FormItem className="space-y-0">
                <AccountSelect
                  label="Transfer to"
                  value={to}
                  accounts={accounts.filter((a) => a.id !== source)}
                  onChange={field.onChange}
                />
                <FormMessage className="mt-1.5" />
              </FormItem>
            )}
          />

          <div className="mt-6">
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <AccountNote
                  name={field.name}
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
        <FormFooter
          busy={false}
          disabled={!form.formState.isValid || !from || !to}
          onClose={onClose}
          label="Transfer"
        />
      </form>
    </Form>
  );
}
