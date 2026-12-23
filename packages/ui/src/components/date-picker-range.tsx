'use client';

import * as PopoverPrimitives from '@radix-ui/react-popover';
import { useIsMobile } from '@repo/ui/hooks/use-mobile';
import { cn } from '@repo/ui/lib/utils';
import { enUS } from 'date-fns/locale';
import * as React from 'react';

import { Button } from './button';
import { Calendar as CalendarPrimitive } from './calendar';
import { CalendarPopover } from './date-picker';
import { PresetContainer } from './date-picker-preset-container';
import { RangeDatePickerDialog } from './date-picker-range-dialog';
import { RangeTimeInputs } from './date-picker-range-time';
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
  const isMobile = useIsMobile();

  const {
    open,
    range,
    month,
    setMonth,
    startTime,
    endTime,
    onRangeChange,
    onPresetSelect,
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

  const triggerProps = {
    placeholder,
    disabled,
    className,
    hasError,
    'aria-required': props.required || props['aria-required'],
    'aria-invalid': props['aria-invalid'],
    'aria-label': props['aria-label'],
    'aria-labelledby': props['aria-labelledby'],
  };

  const handlePresetSelect = (nextValue: Date | DateRange) => {
    onPresetSelect(nextValue as DateRange | undefined);
  };

  const timePickerSection = showTimePicker && (
    <RangeTimeInputs
      range={range}
      startTime={startTime}
      endTime={endTime}
      onTimeChange={onTimeChange}
      required={props.required}
      translations={translations}
    />
  );

  const calendarProps = {
    mode: 'range' as const,
    selected: range,
    onSelect: (nextRange: DateRange | undefined) => onRangeChange(nextRange),
    month,
    onMonthChange: setMonth,
    disabled: disabledDays,
    disableNavigation,
    enableYearNavigation,
    locale,
    ...props,
  };

  if (isMobile) {
    return (
      <RangeDatePickerDialog
        open={open}
        onOpenChange={onOpenChange}
        triggerProps={triggerProps}
        displayRange={displayRange}
        presets={presets}
        range={range}
        onPresetSelect={handlePresetSelect}
        translations={translations}
        onCancel={onCancel}
        onApply={onApply}
      >
        <div className="flex justify-center">
          <CalendarPrimitive {...calendarProps} numberOfMonths={1} />
        </div>
        {timePickerSection}
      </RangeDatePickerDialog>
    );
  }

  return (
    <PopoverPrimitives.Root
      tremor-id="tremor-raw"
      open={open}
      onOpenChange={onOpenChange}
    >
      <Trigger {...triggerProps}>{displayRange}</Trigger>
      <CalendarPopover align={align}>
        <div className="flex min-h-0 flex-1 flex-row">
          {presets && presets.length > 0 && (
            <div
              className={cn(
                'relative w-40 shrink-0',
                'border-r border-gray-300 dark:border-gray-800',
              )}
            >
              <div className="absolute inset-0 overflow-y-auto p-2">
                <PresetContainer
                  currentValue={range}
                  presets={presets}
                  orientation="vertical"
                  onSelect={handlePresetSelect}
                />
              </div>
            </div>
          )}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-auto">
              <CalendarPrimitive
                {...calendarProps}
                numberOfMonths={2}
                initialFocus
                classNames={{
                  months:
                    'flex flex-row divide-x divide-gray-200 dark:divide-gray-800 overflow-x-auto',
                }}
              />
              {timePickerSection}
            </div>
            <div className="flex shrink-0 items-center justify-between gap-x-3 border-t border-gray-300 p-3 dark:border-gray-800">
              <p className="text-gray-900 tabular-nums dark:text-gray-50">
                <span className="text-gray-700 dark:text-gray-300">
                  {translations?.range ?? 'Range'}:
                </span>{' '}
                <span className="font-medium">{displayRange}</span>
              </p>
              <div className="flex items-center gap-x-2">
                <Button
                  variant="secondary"
                  className="h-8 w-fit"
                  type="button"
                  onClick={onCancel}
                >
                  {translations?.cancel ?? 'Cancel'}
                </Button>
                <Button
                  variant="primary"
                  className="h-8 w-fit"
                  type="button"
                  onClick={onApply}
                >
                  {translations?.apply ?? 'Apply'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CalendarPopover>
    </PopoverPrimitives.Root>
  );
};
