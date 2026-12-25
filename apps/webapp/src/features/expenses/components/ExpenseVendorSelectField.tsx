'use client';

import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import { Building2 } from 'lucide-react';
import type React from 'react';

import { SelectField } from '@/components/SelectField';

import type { ExpenseVendorOption } from '../__types';

type Props = {
  value: string | null | undefined;
  vendors: ExpenseVendorOption[];
  hasError: boolean;
  onChange: (value: string | null) => void;
};

const ExpenseVendorSelectField: React.FC<Props> = ({
  value,
  vendors,
  hasError,
  onChange,
}) => {
  return (
    <FormItem className="flex min-w-0 flex-col">
      <FormLabel>Payee / Vendor</FormLabel>
      <FormControl>
        <SelectField
          value={value ?? 'none'}
          onValueChange={(next) => onChange(next === 'none' ? null : next)}
          hasError={hasError}
          icon={<Building2 className="size-4 text-gray-600" />}
          options={[
            { value: 'none', label: 'No vendor selected' },
            ...vendors.map((vendor) => ({
              value: vendor.id,
              label: vendor.name,
            })),
          ]}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  );
};

export default ExpenseVendorSelectField;
