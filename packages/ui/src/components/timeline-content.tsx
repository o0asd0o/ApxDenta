'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  ref?: React.Ref<HTMLDivElement>;
};

export const TimelineContent: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => (
  <div
    ref={ref}
    className={cn('flex flex-col gap-2 pl-2', className)}
    {...props}
  />
);

TimelineContent.displayName = 'TimelineContent';
