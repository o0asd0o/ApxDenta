'use client';

import type { AriaTimeFieldProps, TimeValue } from '@react-aria/datepicker';
import { useTimeField } from '@react-aria/datepicker';
import { useTimeFieldState } from '@react-stately/datepicker';
import * as React from 'react';

import { TimeSegment } from './date-picker-time-segment';

type Props = Omit<
  AriaTimeFieldProps<TimeValue>,
  'label' | 'shouldForceLeadingZeros' | 'description' | 'errorMessage'
> & { ref?: React.Ref<HTMLDivElement> };

export const TimeInput: React.FC<Props> = ({ hourCycle, ref, ...props }) => {
  const innerRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    ref,
    () => innerRef?.current,
  );

  const locale = window !== undefined ? window.navigator.language : 'en-US';

  const state = useTimeFieldState({
    hourCycle: hourCycle,
    locale: locale,
    shouldForceLeadingZeros: true,
    autoFocus: true,
    ...props,
  });

  const { fieldProps } = useTimeField(
    {
      ...props,
      hourCycle: hourCycle,
      shouldForceLeadingZeros: true,
    },
    state,
    innerRef,
  );

  return (
    <div
      {...fieldProps}
      ref={innerRef}
      className="group/time-input inline-flex w-full gap-x-2"
    >
      {state.segments.map((segment, i) => (
        <TimeSegment
          key={`segment-${segment.value}-${i}`}
          segment={segment}
          state={state}
        />
      ))}
    </div>
  );
};

TimeInput.displayName = 'TimeInput';
