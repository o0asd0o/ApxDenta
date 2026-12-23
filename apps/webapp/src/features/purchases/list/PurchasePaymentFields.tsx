'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
} from '@repo/ui/components';
import { Hash } from 'lucide-react';
import React from 'react';
import { type UseFormReturn, useWatch } from 'react-hook-form';

import type { PurchaseAccountOption } from '../__types';
import type {
  PurchaseFormOutput,
  PurchaseFormValues,
} from './purchase-form-schema';
import PurchaseAccountSelectField from './PurchaseAccountSelectField';

type Props = {
  form: UseFormReturn<PurchaseFormValues, unknown, PurchaseFormOutput>;
  accounts: PurchaseAccountOption[];
};

const PurchasePaymentFields: React.FC<Props> = ({ form, accounts }) => {
  const paymentLabelId = React.useId();

  const [markAsPaid, assetId, amount] = useWatch({
    control: form.control,
    name: ['markAsPaid', 'assetId', 'amount'],
  });

  const selectedAccount = accounts.find((account) => account.id === assetId);
  const numericAmount = Number(amount);

  const insufficient =
    Boolean(markAsPaid && selectedAccount) &&
    Number.isFinite(numericAmount) &&
    numericAmount > Number(selectedAccount?.currentAmount ?? 0);

  return (
    <div className="flex flex-col gap-4">
      <FormField
        control={form.control}
        name="markAsPaid"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel id={paymentLabelId}>Payment</FormLabel>
            <FormControl>
              <RadioCardGroup
                aria-labelledby={paymentLabelId}
                className="grid-cols-2 text-sm"
                value={field.value ? 'paid' : 'unpaid'}
                onValueChange={(next) => {
                  const paid = next === 'paid';
                  field.onChange(paid);

                  if (paid && !form.getValues('assetId') && accounts[0]) {
                    form.setValue('assetId', accounts[0].id, {
                      shouldValidate: true,
                    });
                  }
                }}
              >
                <RadioCardItem
                  className="flex items-center justify-center gap-1.5 whitespace-nowrap px-2"
                  value="unpaid"
                >
                  <RadioCardIndicator />
                  <span>Unpaid</span>
                </RadioCardItem>
                <RadioCardItem
                  disabled={accounts.length === 0}
                  className="flex items-center justify-center gap-1.5 whitespace-nowrap px-2"
                  value="paid"
                >
                  <RadioCardIndicator />
                  <span>Pay now</span>
                </RadioCardItem>
              </RadioCardGroup>
            </FormControl>
            {accounts.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Add an active clinic account under Accounts to pay immediately.
              </p>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      {markAsPaid && accounts.length > 0 && (
        <div className="flex flex-col gap-4">
          <FormField
            control={form.control}
            name="assetId"
            render={({ field, fieldState }) => (
              <PurchaseAccountSelectField
                value={field.value ?? ''}
                onValueChange={field.onChange}
                hasError={fieldState.invalid}
                accounts={accounts}
                insufficient={insufficient}
              />
            )}
          />

          <FormField
            control={form.control}
            name="paymentReference"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Payment reference</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter check #, transfer ref, or OR #"
                    icon={<Hash className="size-4" />}
                    hasError={fieldState.invalid}
                    value={field.value ?? ''}
                    onChange={(event) => field.onChange(event.target.value)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
    </div>
  );
};

export default PurchasePaymentFields;
