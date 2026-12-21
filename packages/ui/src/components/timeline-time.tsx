'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLTimeElement> & {
  date?: string | Date | number;
  format?: Intl.DateTimeFormatOptions;
  ref?: React.Ref<HTMLTimeElement>;
};

const defaultDateFormat: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
};

export const TimelineTime: React.FC<Props> = ({
  className,
  date,
  format,
  children,
  ref,
  ...props
}) => {
  const formattedDate = React.useMemo(() => {
    if (!date) return '';

    try {
      const dateObj = new Date(date);

      if (Number.isNaN(dateObj.getTime())) return '';

      return new Intl.DateTimeFormat('en-US', {
        ...defaultDateFormat,
        ...format,
      }).format(dateObj);
    } catch (error) {
      console.error('Error formatting date:', error);

      return '';
    }
  }, [date, format]);

  return (
    <time
      ref={ref}
      dateTime={date ? new Date(date).toISOString() : undefined}
      className={cn(
        'text-sm font-medium tracking-tight text-muted-foreground',
        className,
      )}
      {...props}
    >
      {children || formattedDate}
    </time>
  );
};

TimelineTime.displayName = 'TimelineTime';
