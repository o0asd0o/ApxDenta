'use client';

import * as React from 'react';

import { validatePresets } from './date-picker-helpers';
import { RangeDatePicker } from './date-picker-range';
import type { RangeDatePickerProps, RangeProps } from './date-picker-types';

type Props = RangeDatePickerProps;

export const DateRangePicker: React.FC<Props> = ({ presets, ...props }) => {
  if (presets) {
    validatePresets(presets, props);
  }

  return <RangeDatePicker presets={presets} {...(props as RangeProps)} />;
};

DateRangePicker.displayName = 'DateRangePicker';
