import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@repo/ui/components';
import type React from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';

import { money } from '../__helpers';
import type { Account } from '../__types';

type Props = {
  label: string;
  value?: Account;
  accounts: Account[];
  onChange: (id: string) => void;
};

export const AccountSelect: React.FC<Props> = ({
  label,
  value,
  accounts,
  onChange,
}) => {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase text-slate-500">
        {label}
      </p>
      <Select value={value?.id ?? ''} onValueChange={onChange}>
        <SelectTrigger
          aria-label={label}
          className="rounded-lg border-gray-200 p-3 text-left data-[state=open]:border-primary-500 data-[state=open]:ring-1 data-[state=open]:ring-primary-500"
        >
          {value ? (
            <span className="flex items-center gap-3">
              <ClinicAccountIcon account={value} />
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium uppercase text-slate-500">
                  {value.name}
                </span>
                <span className="mt-1 block text-lg font-bold">
                  {money(value.currentAmount)}
                </span>
              </span>
            </span>
          ) : (
            'Select account'
          )}
        </SelectTrigger>
        <SelectContent className="max-h-80 w-[var(--radix-select-trigger-width)] border-gray-100 shadow-xl">
          {accounts.map((account) => (
            <SelectItem
              key={account.id}
              value={account.id}
              textValue={account.name}
              className="items-center rounded-none border-b border-gray-100 p-3 last:border-0 hover:bg-[#eff2fc] data-[highlighted]:bg-[#eff2fc] data-[state=checked]:bg-[#eff2fc]"
            >
              <span className="flex items-center gap-3 text-xs font-medium uppercase text-slate-500">
                <ClinicAccountIcon account={account} className="size-10" />
                <span className="break-all">{account.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default AccountSelect;
