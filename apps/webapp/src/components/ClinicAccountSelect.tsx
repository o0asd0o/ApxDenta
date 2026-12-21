import { Landmark } from 'lucide-react';
import type React from 'react';

import {
  type ClinicAccountAppearance,
  ClinicAccountIcon,
} from '@/components/ClinicAccountIcon';
import { SelectField, type SelectFieldOption } from '@/components/SelectField';

export type ClinicAccountOption = ClinicAccountAppearance & {
  id: string;
  name: string;
  isActive: boolean;
};

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  accounts: readonly ClinicAccountOption[];
  currentLinked?: ClinicAccountOption | null;
  unlinkedOption?: {
    value: string;
    label: string;
  };
  placeholder?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
  contentClassName?: string;
  'aria-label'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-describedby'?: string;
  ref?: React.Ref<HTMLButtonElement>;
};

const defaultPrefixIcon = (
  <span
    aria-hidden="true"
    className="inline-grid size-5 shrink-0 place-items-center text-slate-400"
  >
    <Landmark className="size-4" />
  </span>
);

export const ClinicAccountSelect: React.FC<Props> = ({
  value,
  onValueChange,
  accounts,
  currentLinked,
  unlinkedOption,
  placeholder = 'Select clinic account',
  ...selectProps
}: Props) => {
  const options: SelectFieldOption[] = [];

  if (unlinkedOption) {
    options.push({
      value: unlinkedOption.value,
      label: unlinkedOption.label,
      icon: defaultPrefixIcon,
    });
  }

  const seen = new Set<string>();

  if (currentLinked && !currentLinked.isActive) {
    seen.add(currentLinked.id);
    options.push({
      value: currentLinked.id,
      label: `${currentLinked.name} (Inactive)`,
      icon: (
        <ClinicAccountIcon
          account={currentLinked}
          muted
          className="size-5 rounded-[5px]"
        />
      ),
    });
  }

  for (const account of accounts) {
    if (seen.has(account.id)) continue;
    seen.add(account.id);
    options.push({
      value: account.id,
      label: account.name,
      icon: (
        <ClinicAccountIcon
          account={account}
          muted={!account.isActive}
          className="size-5 rounded-[5px]"
        />
      ),
    });
  }

  return (
    <SelectField
      {...selectProps}
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder={placeholder}
      icon={defaultPrefixIcon}
    />
  );
};

export default ClinicAccountSelect;
