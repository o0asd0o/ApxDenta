'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLHeadingElement> & {
  ref?: React.Ref<HTMLHeadingElement>;
};

export const TimelineTitle: React.FC<Props> = ({
  className,
  children,
  ref,
  ...props
}) => (
  <h3
    ref={ref}
    className={cn(
      'font-semibold leading-none tracking-tight text-secondary-foreground',
      className,
    )}
    {...props}
  >
    {children}
  </h3>
);

TimelineTitle.displayName = 'TimelineTitle';
