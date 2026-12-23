import { Time } from '@internationalized/date';
import type { TimeValue } from '@react-aria/datepicker';
import type { Locale } from 'date-fns';
import * as React from 'react';

import { formatDate } from './date-picker-helpers';

type Params = {
  defaultValue?: Date;
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  showTimePicker?: boolean;
  locale: Locale;
};

export const useSingleDatePicker = ({
  defaultValue,
  value,
  onChange,
  showTimePicker,
  locale,
}: Params) => {
  const [open, setOpen] = React.useState(false);

  const [date, setDate] = React.useState<Date | undefined>(
    value ?? defaultValue ?? undefined,
  );

  const [month, setMonth] = React.useState<Date | undefined>(date);

  const [time, setTime] = React.useState<TimeValue | null>(
    value
      ? new Time(value.getHours(), value.getMinutes())
      : defaultValue
        ? new Time(defaultValue.getHours(), defaultValue.getMinutes())
        : new Time(0, 0),
  );

  const initialDate = React.useMemo(() => {
    return date;
  }, [open]);

  React.useEffect(() => {
    setDate(value ?? defaultValue ?? undefined);
  }, [value, defaultValue]);

  React.useEffect(() => {
    if (date) {
      setMonth(date);
    }
  }, [date]);

  React.useEffect(() => {
    if (!open) {
      setMonth(date);
    }
  }, [open]);

  const onCancel = () => {
    setDate(initialDate);
    setTime(
      initialDate
        ? new Time(initialDate.getHours(), initialDate.getMinutes())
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

  const prepareDate = (nextDate: Date | undefined) => {
    const newDate = nextDate ? new Date(nextDate.getTime()) : undefined;

    if (showTimePicker) {
      if (newDate && !time) {
        setTime(new Time(0, 0));
      }

      if (newDate && time) {
        newDate.setHours(time.hour);
        newDate.setMinutes(time.minute);
      }
    }

    return newDate;
  };

  const onDateChange = (nextDate: Date | undefined) => {
    setDate(prepareDate(nextDate));
  };

  const onPresetSelect = (nextDate: Date | undefined) => {
    const prepared = prepareDate(nextDate);
    setDate(prepared);
    setMonth(prepared);
    setOpen(false);
    onChange?.(prepared);
  };

  const onTimeChange = (time: TimeValue | null) => {
    setTime(time);

    if (!date) {
      return;
    }

    const newDate = new Date(date.getTime());

    if (!time) {
      newDate.setHours(0);
      newDate.setMinutes(0);
    } else {
      newDate.setHours(time.hour);
      newDate.setMinutes(time.minute);
    }

    setDate(newDate);
  };

  const formattedDate = React.useMemo(() => {
    if (!date) {
      return null;
    }

    return formatDate(date, locale, showTimePicker);
  }, [date, locale, showTimePicker]);

  const onApply = () => {
    setOpen(false);
    onChange?.(date);
  };

  React.useEffect(() => {
    setDate(value ?? defaultValue ?? undefined);
    setTime(
      value
        ? new Time(value.getHours(), value.getMinutes())
        : defaultValue
          ? new Time(defaultValue.getHours(), defaultValue.getMinutes())
          : new Time(0, 0),
    );
  }, [value, defaultValue]);

  return {
    open,
    setOpen,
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
  };
};
