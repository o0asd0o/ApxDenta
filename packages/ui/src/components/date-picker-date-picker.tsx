'use client';

import * as React from 'react';

import { validatePresets } from './date-picker-helpers';
import { SingleDatePicker } from './date-picker-single';
import type { SingleDatePickerProps, SingleProps } from './date-picker-types';

type Props = SingleDatePickerProps;

export const DatePicker: React.FC<Props> = ({ presets, ...props }) => {
  if (presets) {
    validatePresets(presets, props);
  }

  return <SingleDatePicker presets={presets} {...(props as SingleProps)} />;
};

DatePicker.displayName = 'DatePicker';
