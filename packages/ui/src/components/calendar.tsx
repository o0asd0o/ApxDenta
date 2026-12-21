'use client';

import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { cn, focusRing } from '@repo/ui/lib/utils';
import * as React from 'react';
import { DayPicker } from 'react-day-picker';

import { CalendarCaption } from './calendar-caption';
import { CalendarDay } from './calendar-day';
import type { CalendarProps, RangeProps, SingleProps } from './calendar-types';

type Props = CalendarProps & { enableYearNavigation?: boolean };

export const Calendar: React.FC<Props> = ({
  mode = 'single',
  weekStartsOn = 1,
  numberOfMonths = 1,
  enableYearNavigation = false,
  disableNavigation,
  locale,
  className,
  classNames,
  ...props
}) => {
  return (
    <DayPicker
      mode={mode}
      weekStartsOn={weekStartsOn}
      numberOfMonths={numberOfMonths}
      locale={locale}
      showOutsideDays={numberOfMonths === 1}
      className={cn(className)}
      classNames={{
        months: 'flex space-y-0',
        month: 'space-y-4 p-3',
        nav: 'gap-1 flex items-center rounded-full size-full justify-between p-4',
        table: 'w-full border-collapse space-y-1',
        head_cell:
          'w-9 font-medium text-sm sm:text-xs text-center text-gray-400 dark:text-gray-600 pb-2',
        row: 'w-full mt-0.5',
        cell: cn(
          'relative p-0 text-center focus-within:relative',
          'text-gray-900 dark:text-gray-50',
        ),
        day: cn(
          'size-9 rounded-sm text-sm focus:z-10',
          'text-gray-900 dark:text-gray-50',
          'hover:bg-gray-200 dark:hover:bg-gray-700',
          focusRing,
        ),
        day_today: 'font-semibold',
        day_selected: cn(
          'rounded-sm',
          'aria-selected:bg-blue-500 aria-selected:text-white',
          'dark:aria-selected:bg-blue-500 dark:aria-selected:text-white',
        ),
        day_disabled:
          'text-gray-300! dark:text-gray-700! line-through disabled:hover:bg-transparent',
        day_outside: 'text-gray-400 dark:text-gray-600',
        day_range_middle: cn(
          'rounded-none!',
          'aria-selected:bg-gray-100! aria-selected:text-gray-900!',
          'dark:aria-selected:bg-gray-900! dark:aria-selected:text-gray-50!',
        ),
        day_range_start: 'rounded-r-none rounded-l!',
        day_range_end: 'rounded-l-none rounded-r!',
        day_hidden: 'invisible',
        ...classNames,
      }}
      components={{
        IconLeft: () => (
          <RiArrowLeftSLine aria-hidden="true" className="size-4" />
        ),
        IconRight: () => (
          <RiArrowRightSLine aria-hidden="true" className="size-4" />
        ),
        Caption: ({ displayMonth }) => (
          <CalendarCaption
            displayMonth={displayMonth}
            enableYearNavigation={enableYearNavigation}
            disableNavigation={disableNavigation}
            locale={locale}
          />
        ),
        Day: ({ date, displayMonth }) => (
          <CalendarDay date={date} displayMonth={displayMonth} />
        ),
      }}
      tremor-id="tremor-raw"
      {...(props as SingleProps & RangeProps)}
    />
  );
};

Calendar.displayName = 'Calendar';

export { type Matcher } from 'react-day-picker';
