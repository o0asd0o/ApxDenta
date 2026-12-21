import {
  RiArrowLeftDoubleLine,
  RiArrowLeftSLine,
  RiArrowRightDoubleLine,
  RiArrowRightSLine,
} from '@remixicon/react';
import { type Locale, addYears, format, isSameMonth } from 'date-fns';
import * as React from 'react';
import { useDayPicker, useNavigation } from 'react-day-picker';

import { NavigationButton } from './calendar-navigation-button';

type Props = {
  displayMonth: Date;
  enableYearNavigation?: boolean;
  disableNavigation?: boolean;
  locale?: Locale;
};

export const CalendarCaption: React.FC<Props> = ({
  displayMonth,
  enableYearNavigation = false,
  disableNavigation,
  locale,
}) => {
  const { goToMonth, nextMonth, previousMonth, currentMonth, displayMonths } =
    useNavigation();

  const { numberOfMonths, fromDate, toDate } = useDayPicker();

  const displayIndex = displayMonths.findIndex((month) =>
    isSameMonth(displayMonth, month),
  );

  const isFirst = displayIndex === 0;
  const isLast = displayIndex === displayMonths.length - 1;

  const hideNextButton = numberOfMonths > 1 && (isFirst || !isLast);
  const hidePreviousButton = numberOfMonths > 1 && (isLast || !isFirst);

  const goToPreviousYear = () => {
    const targetMonth = addYears(currentMonth, -1);

    if (
      previousMonth &&
      (!fromDate || targetMonth.getTime() >= fromDate.getTime())
    ) {
      goToMonth(targetMonth);
    }
  };

  const goToNextYear = () => {
    const targetMonth = addYears(currentMonth, 1);

    if (nextMonth && (!toDate || targetMonth.getTime() <= toDate.getTime())) {
      goToMonth(targetMonth);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1">
        {enableYearNavigation && !hidePreviousButton && (
          <NavigationButton
            disabled={
              disableNavigation ||
              !previousMonth ||
              (fromDate &&
                addYears(currentMonth, -1).getTime() < fromDate.getTime())
            }
            aria-label="Go to previous year"
            onClick={goToPreviousYear}
            icon={RiArrowLeftDoubleLine}
          />
        )}
        {!hidePreviousButton && (
          <NavigationButton
            disabled={disableNavigation || !previousMonth}
            aria-label="Go to previous month"
            onClick={() => previousMonth && goToMonth(previousMonth)}
            icon={RiArrowLeftSLine}
          />
        )}
      </div>

      <div
        role="presentation"
        aria-live="polite"
        className="text-sm font-medium capitalize tabular-nums text-gray-900 dark:text-gray-50"
      >
        {format(displayMonth, 'LLLL yyy', { locale })}
      </div>

      <div className="flex items-center gap-1">
        {!hideNextButton && (
          <NavigationButton
            disabled={disableNavigation || !nextMonth}
            aria-label="Go to next month"
            onClick={() => nextMonth && goToMonth(nextMonth)}
            icon={RiArrowRightSLine}
          />
        )}
        {enableYearNavigation && !hideNextButton && (
          <NavigationButton
            disabled={
              disableNavigation ||
              !nextMonth ||
              (toDate && addYears(currentMonth, 1).getTime() > toDate.getTime())
            }
            aria-label="Go to next year"
            onClick={goToNextYear}
            icon={RiArrowRightDoubleLine}
          />
        )}
      </div>
    </div>
  );
};
