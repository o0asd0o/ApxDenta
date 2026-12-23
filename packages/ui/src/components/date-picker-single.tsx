'use client';

import * as PopoverPrimitives from '@radix-ui/react-popover';
import { cn } from '@repo/ui/lib/utils';
import { enUS } from 'date-fns/locale';
import * as React from 'react';

import { Button } from './button';
import { Calendar as CalendarPrimitive } from './calendar';
import { CalendarPopover } from './date-picker';
import { PresetContainer } from './date-picker-preset-container';
import { TimeInput } from './date-picker-time-input';
import { Trigger } from './date-picker-trigger';
import type { SingleProps } from './date-picker-types';
import { useSingleDatePicker } from './date-picker-use-single';

type Props = SingleProps;

export const SingleDatePicker: React.FC<Props> = ({
  defaultValue,
  value,
  onChange,
  presets,
  disabled,
  disabledDays,
  disableNavigation,
  className,
  showTimePicker,
  placeholder = 'Select date',
  hasError,
  translations,
  enableYearNavigation = false,
  locale = enUS,
  align = 'center',
  ...props
}) => {
  const {
    open,
    date,
    month,
    setMonth,
    time,
    onCancel,
    onOpenChange,
    onDateChange,
    onPresetSelect,
    onTimeChange,
    formattedDate,
    onApply,
  } = useSingleDatePicker({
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
        {formattedDate}
      </Trigger>
      <CalendarPopover align={align}>
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {presets && presets.length > 0 && (
            <div
              className={cn(
                'relative flex h-14 w-full shrink-0 items-center sm:h-auto sm:w-40',
                'border-b border-gray-300 sm:border-r sm:border-b-0 dark:border-gray-800',
                'overflow-auto',
              )}
            >
              <div className="absolute px-2 pr-2 sm:inset-0 sm:left-0 sm:py-2">
                <PresetContainer
                  currentValue={date}
                  presets={presets}
                  onSelect={(value) =>
                    onPresetSelect(value as Date | undefined)
                  }
                />
              </div>
            </div>
          )}
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
              <CalendarPrimitive
                mode="single"
                month={month}
                onMonthChange={setMonth}
                selected={date}
                onSelect={onDateChange}
                disabled={disabledDays}
                locale={locale}
                enableYearNavigation={enableYearNavigation}
                disableNavigation={disableNavigation}
                initialFocus
                {...props}
              />
              {showTimePicker && (
                <div className="border-t border-gray-300 p-3 dark:border-gray-800">
                  <TimeInput
                    aria-label="Time"
                    onChange={onTimeChange}
                    isDisabled={!date}
                    value={time}
                    isRequired={props.required}
                  />
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-x-2 border-t border-gray-300 p-3 dark:border-gray-800">
              <Button
                variant="secondary"
                className="h-8 w-full"
                type="button"
                onClick={onCancel}
              >
                {translations?.cancel ?? 'Cancel'}
              </Button>
              <Button
                variant="primary"
                className="h-8 w-full"
                type="button"
                onClick={onApply}
              >
                {translations?.apply ?? 'Apply'}
              </Button>
            </div>
          </div>
        </div>
      </CalendarPopover>
    </PopoverPrimitives.Root>
  );
};
