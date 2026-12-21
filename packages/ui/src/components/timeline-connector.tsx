'use client';

import * as React from 'react';

import { cn } from '../lib';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  status?: 'completed' | 'in-progress' | 'pending';
  color?: 'primary' | 'secondary' | 'muted' | 'accent';
  ref?: React.Ref<HTMLDivElement>;
};

export const TimelineConnector: React.FC<Props> = ({
  className,
  status = 'completed',
  color,
  ref,
  ...props
}) => (
  <div
    ref={ref}
    className={cn(
      'w-0.5',
      {
        'bg-primary': color === 'primary' || (!color && status === 'completed'),
        'bg-muted': color === 'muted' || (!color && status === 'pending'),
        'bg-secondary': color === 'secondary',
        'bg-accent': color === 'accent',
        'bg-gradient-to-b from-primary to-muted':
          !color && status === 'in-progress',
      },
      className,
    )}
    {...props}
  />
);

TimelineConnector.displayName = 'TimelineConnector';
