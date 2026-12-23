'use client';

import * as PopoverPrimitives from '@radix-ui/react-popover';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof PopoverPrimitives.Content> & {
  ref?: React.Ref<React.ElementRef<typeof PopoverPrimitives.Content>>;
};

export const CalendarPopover: React.FC<Props> = ({
  align,
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <PopoverPrimitives.Portal>
      <PopoverPrimitives.Content
        ref={ref}
        sideOffset={10}
        side="bottom"
        align={align}
        avoidCollisions
        collisionPadding={12}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          'pointer-events-auto relative z-[52] flex w-fit flex-col overflow-hidden rounded-md border text-sm shadow-xl shadow-black/[2.5%]',
          'max-h-[min(var(--radix-popover-content-available-height),calc(100dvh-1.5rem))] max-w-[95vw] min-w-[calc(var(--radix-select-trigger-width)-2px)]',
          'border-gray-300 dark:border-gray-800',
          'bg-white dark:bg-gray-950',
          'will-change-[transform,opacity]',
          'data-[state=closed]:animate-hide',
          'data-[state=open]:data-[side=bottom]:animate-slide-down-and-fade data-[state=open]:data-[side=left]:animate-slide-left-and-fade data-[state=open]:data-[side=right]:animate-slide-right-and-fade data-[state=open]:data-[side=top]:animate-slide-up-and-fade',
          className,
        )}
        {...props}
      >
        {children}
      </PopoverPrimitives.Content>
    </PopoverPrimitives.Portal>
  );
};

CalendarPopover.displayName = 'DatePicker.CalendarPopover';

export { DateRangePicker } from './date-picker-date-range-picker';

export { getDefaultDateRangePresets } from './date-picker-helpers';

export { DatePicker } from './date-picker-date-picker';

export {
  type DatePreset,
  type DateRange,
  type DateRangePreset,
} from './date-picker-types';
