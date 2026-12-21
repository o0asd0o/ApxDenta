'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { type HTMLMotionProps, motion } from 'motion/react';
import * as React from 'react';

import { cn } from '../lib';
import { TimelineConnector } from './timeline-connector';
import { TimelineContent } from './timeline-content';
import { TimelineDescription } from './timeline-description';
import { TimelineHeader } from './timeline-header';
import { TimelineIcon } from './timeline-icon';
import { TimelineTime } from './timeline-time';
import { TimelineTitle } from './timeline-title';

type Props = Omit<HTMLMotionProps<'li'>, 'ref'> & {
  date?: string;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  iconColor?: 'primary' | 'secondary' | 'muted' | 'accent' | 'destructive';
  status?: 'completed' | 'in-progress' | 'pending';
  connectorColor?: 'primary' | 'secondary' | 'muted' | 'accent' | 'destructive';
  showConnector?: boolean;
  iconsize?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  error?: string;
  ref?: React.Ref<HTMLLIElement>;
};

export const TimelineItem: React.FC<Props> = ({
  className,
  date,
  title,
  description,
  icon,
  iconColor,
  status = 'completed',
  connectorColor,
  showConnector = true,
  iconsize,
  loading,
  error,
  initial,
  animate,
  transition,
  ref,
  ...props
}) => {
  const commonClassName = cn('relative w-full mb-8 last:mb-0', className);

  if (loading) {
    return (
      <motion.li
        ref={ref}
        className={commonClassName}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        {...props}
      >
        <output className="sr-only">Loading</output>
        <div className="grid grid-cols-[minmax(auto,8rem)_auto_1fr] items-start px-4">
          <div className="pr-4 text-right">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          </div>

          <div className="mx-3 flex flex-col items-center justify-start gap-y-2">
            <div className="relative flex h-8 w-8 animate-pulse items-center justify-center rounded-full bg-muted ring-8 ring-background">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
            {showConnector && (
              <div className="h-full w-0.5 animate-pulse bg-muted" />
            )}
          </div>

          <div className="flex flex-col gap-2 pl-2">
            <div className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-3 w-48 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </motion.li>
    );
  }

  if (error) {
    return (
      <motion.li
        ref={ref}
        className={cn(
          commonClassName,
          'border border-destructive/50 bg-destructive/10',
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="alert"
        {...props}
      >
        <div className="grid grid-cols-[minmax(auto,8rem)_auto_1fr] items-start px-4">
          <div className="pr-4 text-right">
            <TimelineTime className="text-destructive">{date}</TimelineTime>
          </div>

          <div className="mx-3 flex flex-col items-center justify-start gap-y-2">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-destructive/20 ring-8 ring-background">
              <AlertCircle className="h-4 w-4 text-destructive" />
            </div>
            {showConnector && (
              <TimelineConnector status="pending" className="h-full" />
            )}
          </div>

          <div className="flex flex-col gap-2 pl-2">
            <TimelineHeader>
              <TimelineTitle className="text-destructive">
                {title || 'Error'}
              </TimelineTitle>
            </TimelineHeader>
            <TimelineDescription className="text-destructive">
              {error}
            </TimelineDescription>
          </div>
        </div>
      </motion.li>
    );
  }

  const content = (
    <div
      className="grid grid-cols-[100px_auto_1fr] md:grid-cols-[150px_auto_1fr] gap-4 items-start"
      {...(status === 'in-progress' ? { 'aria-current': 'step' } : {})}
    >
      <div className="flex flex-col justify-start pt-1">
        <TimelineTime className="text-right pr-4">{date}</TimelineTime>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative z-10">
          <TimelineIcon icon={icon} color={iconColor} iconSize={iconsize} />
        </div>
        {showConnector && <div className="h-16 w-0.5 bg-border mt-2" />}
      </div>

      <TimelineContent>
        <TimelineHeader>
          <TimelineTitle>{title}</TimelineTitle>
        </TimelineHeader>
        <TimelineDescription>{description}</TimelineDescription>
      </TimelineContent>
    </div>
  );

  const {
    style,
    onDrag,
    onDragStart,
    onDragEnd,
    onAnimationStart,
    onAnimationComplete,
    transformTemplate,
    whileHover,
    whileTap,
    whileDrag,
    whileFocus,
    whileInView,
    ...filteredProps
  } = props;

  return (
    <li ref={ref} className={commonClassName} {...filteredProps}>
      {content}
    </li>
  );
};

TimelineItem.displayName = 'TimelineItem';
