'use client';

import type { TimeValue } from '@react-aria/datepicker';
import { RiSubtractFill } from '@remixicon/react';
import * as React from 'react';

import { TimeInput } from './date-picker-time-input';
import type { DateRange, Translations } from './date-picker-types';

type Props = {
  range?: DateRange;
  startTime: TimeValue | null;
  endTime: TimeValue | null;
  onTimeChange: (time: TimeValue | null, pos: 'start' | 'end') => void;
  required?: boolean;
  translations?: Translations;
};

export const RangeTimeInputs: React.FC<Props> = ({
  range,
  startTime,
  endTime,
  onTimeChange,
  required,
  translations,
}) => {
  return (
    <div className="flex items-center justify-evenly gap-x-3 border-t border-gray-300 p-3 dark:border-gray-800">
      <div className="flex flex-1 items-center gap-x-2">
        <span className="dark:text-gray-30 text-gray-700">
          {translations?.start ?? 'Start'}:
        </span>
        <TimeInput
          value={startTime}
          onChange={(v) => onTimeChange(v, 'start')}
          aria-label="Start date time"
          isDisabled={!range?.from}
          isRequired={required}
        />
      </div>
      <RiSubtractFill className="size-4 shrink-0 text-gray-400" />
      <div className="flex flex-1 items-center gap-x-2">
        <span className="dark:text-gray-30 text-gray-700">
          {translations?.end ?? 'End'}:
        </span>
        <TimeInput
          value={endTime}
          onChange={(v) => onTimeChange(v, 'end')}
          aria-label="End date time"
          isDisabled={!range?.to}
          isRequired={required}
        />
      </div>
    </div>
  );
};
