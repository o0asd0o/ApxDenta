'use client';

import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import { Wallet } from 'lucide-react';
import type React from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { SelectField } from '@/components/SelectField';

import { formatPurchaseCurrency } from '../__helpers';
import type { PurchaseAccountOption } from '../__types';

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  hasError: boolean;
  accounts: PurchaseAccountOption[];
  insufficient: boolean;
};

const PurchaseAccountSelectField: React.FC<Props> = ({
  value,
  onValueChange,
  hasError,
  accounts,
  insufficient,
}) => {
  return (
    <FormItem className="flex flex-col">
      <FormLabel>Clinic account</FormLabel>
      {accounts.length > 0 ? (
        <FormControl>
          <SelectField
            value={value}
            onValueChange={onValueChange}
            hasError={hasError || insufficient}
            placeholder="Select clinic account"
            icon={<Wallet className="size-4 text-gray-600" />}
            options={accounts.map((account) => ({
              value: account.id,
              label: `${account.name} (${formatPurchaseCurrency(account.currentAmount)})`,
              icon: (
                <ClinicAccountIcon
                  account={account}
                  className="size-5 rounded-[5px]"
                />
              ),
            }))}
          />
        </FormControl>
      ) : (
        <p className="text-xs text-destructive">
          No active clinic accounts available. Create one under Accounts first.
        </p>
      )}
      {insufficient && (
        <p className="text-xs text-destructive">
          Selected clinic account does not have enough balance.
        </p>
      )}
      <FormMessage />
    </FormItem>
  );
};

export default PurchaseAccountSelectField;
