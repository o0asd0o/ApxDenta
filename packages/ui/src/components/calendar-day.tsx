import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';
import { type DayProps, useDayRender } from 'react-day-picker';

type Props = DayProps;

export const CalendarDay: React.FC<Props> = ({ date, displayMonth }) => {
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const { activeModifiers, buttonProps, divProps, isButton, isHidden } =
    useDayRender(
      date,
      displayMonth,
      buttonRef as React.RefObject<HTMLButtonElement>,
    );

  const { selected, today, disabled, range_middle } = activeModifiers;

  if (isHidden) {
    return <></>;
  }

  if (!isButton) {
    return (
      <div
        {...divProps}
        className={cn('flex items-center justify-center', divProps.className)}
      />
    );
  }

  const {
    children: buttonChildren,
    className: buttonClassName,
    ...buttonPropsRest
  } = buttonProps;

  return (
    <button
      ref={buttonRef}
      {...buttonPropsRest}
      type="button"
      className={cn('relative', buttonClassName)}
    >
      {buttonChildren}
      {today && (
        <span
          className={cn(
            'absolute inset-x-1/2 bottom-1.5 h-0.5 w-4 -translate-x-1/2 rounded-[2px]',
            {
              'bg-blue-500 dark:bg-blue-500': !selected,
              'bg-white! dark:bg-gray-950!': selected,
              'bg-gray-400! dark:bg-gray-600!': selected && range_middle,
              'bg-gray-400 text-gray-400 dark:bg-gray-400 dark:text-gray-600':
                disabled,
            },
          )}
        />
      )}
    </button>
  );
};
