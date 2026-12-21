import React from 'react';

import { cn } from '@/lib/utils';

import type { Option } from './reservationFilterDialogHelpers';
import type { ReservationTimeOfDay } from './reservationFilters';

type Props = {
  options: Option<ReservationTimeOfDay>[];
  selectedValues?: ReservationTimeOfDay[];
  onToggle: (value: ReservationTimeOfDay) => void;
};

const ToggleGroup: React.FC<Props> = ({
  options,
  selectedValues,
  onToggle,
}) => (
  <div className="flex flex-wrap gap-2">
    {options.map((option) => {
      const selected = selectedValues?.includes(option.value);

      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={Boolean(selected)}
          onClick={() => onToggle(option.value)}
          className={cn(
            'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
            selected
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border bg-white text-gray-600 hover:bg-gray-50',
          )}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

export default ToggleGroup;
