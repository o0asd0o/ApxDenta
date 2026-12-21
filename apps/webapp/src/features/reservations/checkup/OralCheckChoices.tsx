import {
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
} from '@repo/ui/components';
import React from 'react';

const labels = {
  NORMAL: 'Normal bite',
  CROSS: 'Cross bite',
  STEEP: 'Steep bite',
  LEFT: 'Left side',
  RIGHT: 'Right side',
  BOTH: 'Both sides',
};

const labelFor = (option: string) =>
  Object.entries(labels).find(([key]) => key === option)?.[1] ??
  option[0] + option.slice(1).toLowerCase();

type Props = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
};

const OralCheckChoices: React.FC<Props> = ({
  label,
  options,
  value,
  onChange,
}) => {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-semibold">{label}</legend>
      <RadioCardGroup
        aria-label={label}
        value={value}
        onValueChange={onChange}
        className={options.length % 2 ? 'grid-cols-3' : 'grid-cols-2'}
      >
        {options.map((option) => (
          <RadioCardItem
            key={option}
            value={option}
            className="flex items-center gap-1.5 text-xs cursor-pointer data-[state=checked]:bg-primary/5 data-[state=checked]:text-primary-700"
          >
            <RadioCardIndicator />
            {labelFor(option)}
          </RadioCardItem>
        ))}
      </RadioCardGroup>
    </fieldset>
  );
};

export { OralCheckChoices };

export default OralCheckChoices;
