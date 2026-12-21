'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  ref?: React.Ref<HTMLDivElement>;
};

export const TimelineEmpty: React.FC<Props> = ({
  className,
  children,
  ref,
  ...props
}) => (
  <div
    ref={ref}
    className={cn(
      'flex flex-col items-center justify-center p-8 text-center',
      className,
    )}
    {...props}
  >
    <p className="text-sm text-muted-foreground">
      {children || 'No timeline items to display'}
    </p>
  </div>
);

TimelineEmpty.displayName = 'TimelineEmpty';
