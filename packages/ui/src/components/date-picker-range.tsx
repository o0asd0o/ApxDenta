'use client';

import * as PopoverPrimitives from '@radix-ui/react-popover';
import { RiSubtractFill } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import { enUS } from 'date-fns/locale';
import * as React from 'react';

import { Button } from './button';
import { Calendar as CalendarPrimitive } from './calendar';
import { CalendarPopover } from './date-picker';
import { PresetContainer } from './date-picker-preset-container';
import { TimeInput } from './date-picker-time-input';
import { Trigger } from './date-picker-trigger';
import type { DateRange, RangeProps } from './date-picker-types';
import { useRangeDatePicker } from './date-picker-use-range';

type Props = RangeProps;

export const RangeDatePicker: React.FC<Props> = ({
  defaultValue,
  value,
  onChange,
  presets,
  disabled,
  disableNavigation,
  disabledDays,
  enableYearNavigation = false,
  locale = enUS,
  showTimePicker,
  placeholder = 'Select date range',
  hasError,
  translations,
  align = 'center',
  className,
  ...props
}) => {
  const {
    open,
    range,
    month,
    setMonth,
    startTime,
    endTime,
    onRangeChange,
    onCancel,
    onOpenChange,
    onTimeChange,
    displayRange,
    onApply,
  } = useRangeDatePicker({
    defaultValue,
    value,
    onChange,
    showTimePicker,
    locale,
  });

  return (
    <PopoverPrimitives.Root
      tremor-id="tremor-raw"
      open={open}
      onOpenChange={onOpenChange}
    >
      <Trigger
        placeholder={placeholder}
        disabled={disabled}
        className={className}
        hasError={hasError}
        aria-required={props.required || props['aria-required']}
        aria-invalid={props['aria-invalid']}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
      >
        {displayRange}
      </Trigger>
      <CalendarPopover align={align}>
        <div className="flex">
          <div className="flex flex-col overflow-x-auto sm:flex-row sm:items-start">
            {presets && presets.length > 0 && (
              <div
                className={cn(
                  'relative flex h-16 w-full items-center sm:h-full sm:w-40',
                  'border-b border-gray-300 sm:border-r sm:border-b-0 dark:border-gray-800',
                  'overflow-auto',
                )}
              >
                <div className="absolute px-3 sm:inset-0 sm:left-0 sm:p-2">
                  <PresetContainer
                    currentValue={range}
                    presets={presets}
                    onSelect={(value) =>
                      onRangeChange(value as DateRange | undefined)
                    }
                  />
                </div>
              </div>
            )}
            <div className="overflow-x-auto">
              <CalendarPrimitive
                mode="range"
                selected={range}
                onSelect={onRangeChange}
                month={month}
                onMonthChange={setMonth}
                numberOfMonths={2}
                disabled={disabledDays}
                disableNavigation={disableNavigation}
                enableYearNavigation={enableYearNavigation}
                locale={locale}
                initialFocus
                classNames={{
                  months:
                    'flex flex-row divide-x divide-gray-200 dark:divide-gray-800 overflow-x-auto',
                }}
                {...props}
              />
              {showTimePicker && (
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
                      isRequired={props.required}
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
                      isRequired={props.required}
                    />
                  </div>
                </div>
              )}
              <div className="border-t border-gray-300 p-3 sm:flex sm:items-center sm:justify-between dark:border-gray-800">
                <p className="text-gray-900 tabular-nums dark:text-gray-50">
                  <span className="text-gray-700 dark:text-gray-300">
                    {translations?.range ?? 'Range'}:
                  </span>{' '}
                  <span className="font-medium">{displayRange}</span>
                </p>
                <div className="mt-2 flex items-center gap-x-2 sm:mt-0">
                  <Button
                    variant="secondary"
                    className="h-8 w-full sm:w-fit"
                    type="button"
                    onClick={onCancel}
                  >
                    {translations?.cancel ?? 'Cancel'}
                  </Button>
                  <Button
                    variant="primary"
                    className="h-8 w-full sm:w-fit"
                    type="button"
                    onClick={onApply}
                  >
                    {translations?.apply ?? 'Apply'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CalendarPopover>
    </PopoverPrimitives.Root>
  );
};
