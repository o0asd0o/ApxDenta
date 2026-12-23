'use client';

import { cn, focusRing } from '@repo/ui/lib/utils';
import * as React from 'react';

import type {
  DatePreset,
  DateRange,
  DateRangePreset,
} from './date-picker-types';

type Props = {
  presets: (DatePreset | DateRangePreset)[];
  onSelect: (value: Date | DateRange) => void;
  currentValue?: Date | DateRange;
  orientation?: 'horizontal' | 'vertical';
};

export const PresetContainer: React.FC<Props> = ({
  presets,
  onSelect,
  currentValue,
  orientation,
}) => {
  const isDateRangePresets = (
    preset: DatePreset | DateRangePreset,
  ): preset is DateRangePreset => {
    return 'dateRange' in preset;
  };

  const isDatePresets = (
    preset: DatePreset | DateRangePreset,
  ): preset is DatePreset => {
    return 'date' in preset;
  };

  const handleClick = (preset: DatePreset | DateRangePreset) => {
    if (isDateRangePresets(preset)) {
      onSelect(preset.dateRange);
    } else if (isDatePresets(preset)) {
      onSelect(preset.date);
    }
  };

  const compareDates = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const compareRanges = (range1: DateRange, range2: DateRange) => {
    const from1 = range1.from;
    const from2 = range2.from;

    let equalFrom = false;

    if (from1 && from2) {
      const sameFrom = compareDates(from1, from2);

      if (sameFrom) {
        equalFrom = true;
      }
    }

    const to1 = range1.to;
    const to2 = range2.to;

    let equalTo = false;

    if (to1 && to2) {
      const sameTo = compareDates(to1, to2);

      if (sameTo) {
        equalTo = true;
      }
    }

    return equalFrom && equalTo;
  };

  const matchesCurrent = (preset: DatePreset | DateRangePreset) => {
    if (isDateRangePresets(preset)) {
      const value = currentValue as DateRange | undefined;

      return value ? compareRanges(value, preset.dateRange) : false;
    }

    if (isDatePresets(preset)) {
      const value = currentValue as Date | undefined;

      return value ? compareDates(value, preset.date) : false;
    }

    return false;
  };

  const isHorizontal = orientation === 'horizontal';
  const isVertical = orientation === 'vertical';

  return (
    <ul
      className={cn(
        'flex items-start gap-x-2',
        isHorizontal && 'w-max items-center',
        isVertical && 'flex-col',
        !orientation && 'sm:flex-col',
      )}
    >
      {presets.map((preset) => {
        return (
          <li
            key={`preset-${preset.label}`}
            className={cn(
              isVertical && 'w-full py-px',
              !orientation && 'sm:w-full sm:py-px',
            )}
          >
            <button
              type="button"
              title={preset.label}
              className={cn(
                'relative w-full overflow-hidden rounded-sm text-left text-ellipsis whitespace-nowrap outline-hidden transition-all',
                isHorizontal && 'border px-2.5 py-1.5 text-sm shadow-xs',
                isVertical && 'border-none px-2.5 py-2 text-sm shadow-none',
                !orientation &&
                  'border px-2.5 py-1.5 text-base shadow-xs sm:border-none sm:py-2 sm:text-sm sm:shadow-none',
                'text-gray-700 dark:text-gray-300',
                'border-gray-300 dark:border-gray-800',
                focusRing,
                'focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900',
                'hover:bg-gray-100 dark:hover:bg-gray-900',
                {
                  'bg-gray-100 dark:bg-gray-900': matchesCurrent(preset),
                },
              )}
              onClick={() => handleClick(preset)}
              aria-label={`Select ${preset.label}`}
            >
              <span>{preset.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

PresetContainer.displayName = 'DatePicker.PresetContainer';
