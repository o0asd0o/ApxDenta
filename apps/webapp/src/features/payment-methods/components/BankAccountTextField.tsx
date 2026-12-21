import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import type React from 'react';
import type { Control } from 'react-hook-form';

import { cn } from '@/lib/utils';

import type { BankAccountFormValues } from './bankAccountFormSchema';

type Props = {
  control: Control<BankAccountFormValues>;
  name: 'bankName' | 'accountName' | 'accountNumber';
  label: string;
  placeholder: string;
  maxLength: number;
  tabular?: boolean;
};

export const BankAccountTextField: React.FC<Props> = ({
  control,
  name,
  label,
  placeholder,
  maxLength,
  tabular,
}) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className="space-y-1.5">
          <FormLabel className="text-sm font-medium">{label}</FormLabel>
          <FormControl>
            <Input
              {...field}
              maxLength={maxLength}
              placeholder={placeholder}
              inputClassName={cn(
                'rounded-md',
                tabular && 'tabular-nums',
                !fieldState.invalid && 'border-gray-200',
              )}
              hasError={fieldState.invalid}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default BankAccountTextField;
