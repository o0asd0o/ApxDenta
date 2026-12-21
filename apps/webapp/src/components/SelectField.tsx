import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import type React from 'react';

import { cn } from '@/lib/utils';

export type SelectFieldOption<T extends string = string> = {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  textValue?: string;
  disabled?: boolean;
};

type Props<T extends string = string> = {
  value?: string;
  onValueChange: (value: T) => void;
  options: ReadonlyArray<SelectFieldOption<T>>;
  placeholder?: string;
  icon?: React.ReactNode;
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

const selectField = <T extends string = string>({
  value,
  onValueChange,
  options,
  placeholder,
  icon,
  id,
  name,
  disabled,
  hasError,
  className,
  contentClassName,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  ref,
}: Props<T>) => {
  const invalid = hasError ?? (ariaInvalid === true || ariaInvalid === 'true');
  const selectedOption = options.find((option) => option.value === value);
  const triggerIcon = selectedOption?.icon ?? icon;

  return (
    <Select
      value={value}
      name={name}
      disabled={disabled}
      onValueChange={(next) => onValueChange(next as T)}
    >
      <SelectTrigger
        ref={ref}
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        hasError={invalid}
        icon={triggerIcon}
        className={cn(
          'w-full rounded-md px-3 py-2 text-sm shadow-none',
          !invalid && 'border-border',
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            icon={option.icon}
            textValue={option.textValue}
            disabled={option.disabled}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const SelectField = selectField;

export default SelectField;
