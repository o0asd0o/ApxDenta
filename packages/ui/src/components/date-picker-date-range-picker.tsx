'use client';

import * as React from 'react';

import {
  getDefaultDateRangePresets,
  validatePresets,
} from './date-picker-helpers';
import { RangeDatePicker } from './date-picker-range';
import type { RangeDatePickerProps, RangeProps } from './date-picker-types';

type Props = RangeDatePickerProps;

export const DateRangePicker: React.FC<Props> = ({ presets, ...props }) => {
  if (presets) {
    validatePresets(presets, props);
  }

  const resolvedPresets = presets ?? getDefaultDateRangePresets();

  return (
    <RangeDatePicker presets={resolvedPresets} {...(props as RangeProps)} />
  );
};

DateRangePicker.displayName = 'DateRangePicker';
