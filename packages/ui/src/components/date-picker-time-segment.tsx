'use client';

import { useDateSegment } from '@react-aria/datepicker';
import type { DateFieldState, DateSegment } from '@react-stately/datepicker';
import { cn, focusInput } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = {
  segment: DateSegment;
  state: DateFieldState;
};

export const TimeSegment: React.FC<Props> = ({ segment, state }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const { segmentProps } = useDateSegment(segment, state, ref);

  if (
    !segment.isEditable &&
    segment.type === 'literal' &&
    segment.text !== ':'
  ) {
    return null;
  }

  return (
    <div
      {...segmentProps}
      ref={ref}
      className={cn(
        'relative block w-full appearance-none rounded-md border px-2.5 py-1.5 text-left uppercase tabular-nums shadow-xs outline-hidden transition sm:text-sm',
        'border-gray-300 dark:border-gray-800',
        'text-gray-900 dark:text-gray-50',
        'bg-white dark:bg-gray-950',
        focusInput,
        'group-aria-invalid/time-input:border-red-500 group-aria-invalid/time-input:ring-2 group-aria-invalid/time-input:ring-red-200 invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 dark:group-aria-invalid/time-input:ring-red-400/20',
        {
          'w-fit! border-none bg-transparent px-0 text-gray-400 shadow-none':
            segment.type === 'literal',
          'border-gray-300 bg-gray-100 text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500':
            state.isDisabled && segment.text !== ':',
        },
      )}
    >
      {segment.isPlaceholder ? segment.placeholder : segment.text}
    </div>
  );
};
