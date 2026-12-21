'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLParagraphElement> & {
  ref?: React.Ref<HTMLParagraphElement>;
};

export const TimelineDescription: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => (
  <p
    ref={ref}
    className={cn('max-w-sm text-sm text-muted-foreground', className)}
    {...props}
  />
);

TimelineDescription.displayName = 'TimelineDescription';
