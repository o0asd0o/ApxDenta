'use client';

import type { VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../lib';
import { timelineVariants } from './timeline-classes';
import { TimelineEmpty } from './timeline-empty';
import { TimelineItem } from './timeline-item';

type Props = React.HTMLAttributes<HTMLOListElement> &
  VariantProps<typeof timelineVariants> & {
    iconsize?: 'sm' | 'md' | 'lg';
    ref?: React.Ref<HTMLOListElement>;
  };

export const Timeline: React.FC<Props> = ({
  className,
  iconsize,
  size,
  children,
  ref,
  ...props
}) => {
  const items = React.Children.toArray(children);

  if (items.length === 0) {
    return <TimelineEmpty />;
  }

  return (
    <ol
      ref={ref}
      aria-label="Timeline"
      className={cn(
        timelineVariants({ size }),
        'relative min-h-[600px] w-full max-w-2xl mx-auto py-8',
        className,
      )}
      {...props}
    >
      {React.Children.map(children, (child, index) => {
        if (
          React.isValidElement(child) &&
          child.type instanceof Object &&
          'displayName' in child.type &&
          child.type.displayName === 'TimelineItem'
        ) {
          return React.cloneElement(child, {
            iconsize,
            showConnector: index !== items.length - 1,
          } as React.ComponentProps<typeof TimelineItem>);
        }

        return child;
      })}
    </ol>
  );
};

Timeline.displayName = 'Timeline';

export { TimelineConnector } from './timeline-connector';

export { TimelineContent } from './timeline-content';

export { TimelineDescription } from './timeline-description';

export { TimelineEmpty } from './timeline-empty';

export { TimelineHeader } from './timeline-header';

export { TimelineIcon } from './timeline-icon';

export { TimelineItem } from './timeline-item';

export { TimelineTime } from './timeline-time';

export { TimelineTitle } from './timeline-title';

export {
  type TimelineColor,
  type TimelineElement,
  type TimelineSize,
  type TimelineStatus,
} from './timeline-types';
