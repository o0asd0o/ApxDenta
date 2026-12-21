'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  ref?: React.Ref<HTMLDivElement>;
};

export const TimelineHeader: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-4', className)}
    {...props}
  />
);

TimelineHeader.displayName = 'TimelineHeader';
