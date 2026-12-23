import { Time } from '@internationalized/date';
import type { TimeValue } from '@react-aria/datepicker';
import type { Locale } from 'date-fns';
import * as React from 'react';

import { formatDate } from './date-picker-helpers';
import type { DateRange } from './date-picker-types';

type Params = {
  defaultValue?: DateRange;
  value?: DateRange;
  onChange?: (dateRange: DateRange | undefined) => void;
  showTimePicker?: boolean;
  locale: Locale;
};

export const useRangeDatePicker = ({
  defaultValue,
  value,
  onChange,
  showTimePicker,
  locale,
}: Params) => {
  const [open, setOpen] = React.useState(false);

  const [range, setRange] = React.useState<DateRange | undefined>(
    value ?? defaultValue ?? undefined,
  );

  const [month, setMonth] = React.useState<Date | undefined>(range?.from);

  const [startTime, setStartTime] = React.useState<TimeValue | null>(
    value?.from
      ? new Time(value.from.getHours(), value.from.getMinutes())
      : defaultValue?.from
        ? new Time(defaultValue.from.getHours(), defaultValue.from.getMinutes())
        : new Time(0, 0),
  );

  const [endTime, setEndTime] = React.useState<TimeValue | null>(
    value?.to
      ? new Time(value.to.getHours(), value.to.getMinutes())
      : defaultValue?.to
        ? new Time(defaultValue.to.getHours(), defaultValue.to.getMinutes())
        : new Time(0, 0),
  );

  const initialRange = React.useMemo(() => {
    return range;
  }, [open]);

  React.useEffect(() => {
    setMonth(range?.from);
  }, [open]);

  const normalizeRange = (nextRange: DateRange | undefined) => {
    const newRange = nextRange
      ? {
          from: nextRange.from ? new Date(nextRange.from.getTime()) : undefined,
          to: nextRange.to ? new Date(nextRange.to.getTime()) : undefined,
        }
      : undefined;

    if (showTimePicker) {
      if (newRange?.from && !startTime) {
        setStartTime(new Time(0, 0));
      }

      if (newRange?.to && !endTime) {
        setEndTime(new Time(0, 0));
      }

      if (newRange?.from && startTime) {
        newRange.from.setHours(startTime.hour);
        newRange.from.setMinutes(startTime.minute);
      }

      if (newRange?.to && endTime) {
        newRange.to.setHours(endTime.hour);
        newRange.to.setMinutes(endTime.minute);
      }
    }

    return newRange;
  };

  const onRangeChange = (nextRange: DateRange | undefined) => {
    setRange(normalizeRange(nextRange));
  };

  const onPresetSelect = (nextRange: DateRange | undefined) => {
    const prepared = normalizeRange(nextRange);

    const normalizedRange = prepared?.from
      ? { from: prepared.from, to: prepared.to ?? prepared.from }
      : undefined;

    setRange(normalizedRange);
    setMonth(normalizedRange?.from);
    setOpen(false);
    onChange?.(normalizedRange);
  };

  const onCancel = () => {
    setRange(initialRange);
    setStartTime(
      initialRange?.from
        ? new Time(initialRange.from.getHours(), initialRange.from.getMinutes())
        : new Time(0, 0),
    );
    setEndTime(
      initialRange?.to
        ? new Time(initialRange.to.getHours(), initialRange.to.getMinutes())
        : new Time(0, 0),
    );
    setOpen(false);
  };

  const onOpenChange = (open: boolean) => {
    if (!open) {
      onCancel();
    }

    setOpen(open);
  };

  const onTimeChange = (time: TimeValue | null, pos: 'start' | 'end') => {
    switch (pos) {
      case 'start':
        setStartTime(time);
        break;
      case 'end':
        setEndTime(time);
        break;
    }

    if (!range) {
      return;
    }

    if (pos === 'start') {
      if (!range.from) {
        return;
      }

      const newDate = new Date(range.from.getTime());

      if (!time) {
        newDate.setHours(0);
        newDate.setMinutes(0);
      } else {
        newDate.setHours(time.hour);
        newDate.setMinutes(time.minute);
      }

      setRange({
        ...range,
        from: newDate,
      });
    }

    if (pos === 'end') {
      if (!range.to) {
        return;
      }

      const newDate = new Date(range.to.getTime());

      if (!time) {
        newDate.setHours(0);
        newDate.setMinutes(0);
      } else {
        newDate.setHours(time.hour);
        newDate.setMinutes(time.minute);
      }

      setRange({
        ...range,
        to: newDate,
      });
    }
  };

  React.useEffect(() => {
    const nextRange = value ?? defaultValue ?? undefined;
    setRange(nextRange);
    setMonth(nextRange?.from);

    setStartTime(
      value?.from
        ? new Time(value.from.getHours(), value.from.getMinutes())
        : defaultValue?.from
          ? new Time(
              defaultValue.from.getHours(),
              defaultValue.from.getMinutes(),
            )
          : new Time(0, 0),
    );
    setEndTime(
      value?.to
        ? new Time(value.to.getHours(), value.to.getMinutes())
        : defaultValue?.to
          ? new Time(defaultValue.to.getHours(), defaultValue.to.getMinutes())
          : new Time(0, 0),
    );
  }, [value, defaultValue]);

  const displayRange = React.useMemo(() => {
    if (!range) {
      return null;
    }

    return `${range.from ? formatDate(range.from, locale, showTimePicker) : ''} - ${
      range.to ? formatDate(range.to, locale, showTimePicker) : ''
    }`;
  }, [range, locale, showTimePicker]);

  const onApply = () => {
    const normalizedRange = range?.from
      ? { from: range.from, to: range.to ?? range.from }
      : undefined;

    setRange(normalizedRange);
    setOpen(false);
    onChange?.(normalizedRange);
  };

  return {
    open,
    setOpen,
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
  };
};
