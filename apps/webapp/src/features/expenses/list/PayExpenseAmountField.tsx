'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Hash } from 'lucide-react';
import type React from 'react';
import type { Control } from 'react-hook-form';

import type { PayExpenseFormValues } from './expense-form-schema';

type Props = {
  control: Control<PayExpenseFormValues>;
  canAdjustAmount: boolean;
  isTbd: boolean;
  isEstimated: boolean;
};

const PayExpenseAmountField: React.FC<Props> = ({
  control,
  canAdjustAmount,
  isTbd,
  isEstimated,
}) => {
  return (
    <>
      {canAdjustAmount && (
        <FormField
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel>
                {isTbd ? 'Actual amount (PHP)' : 'Confirm actual amount (PHP)'}
              </FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  placeholder="0.00"
                  icon={<span className="text-sm font-medium">₱</span>}
                  hasError={fieldState.invalid}
                  {...field}
                />
              </FormControl>
              {isEstimated && (
                <p className="text-xs text-amber-700">
                  Prefilled from your recurring estimate. Update if the final
                  statement differs.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        control={control}
        name="paymentReference"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Reference number</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter check #, transfer ref, or OR #"
                icon={<Hash className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
                value={field.value ?? ''}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

export default PayExpenseAmountField;
