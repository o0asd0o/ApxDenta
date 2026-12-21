import { Card, CardContent } from '@repo/ui/components';
import type React from 'react';

import { cn } from '@/lib/utils';

import type { StocksSectionCardProps } from '../__types';

type Props = StocksSectionCardProps;

const TONE_CLASSNAMES: Record<NonNullable<Props['tone']>, string> = {
  default: 'border-primary-100/80 bg-white/92 shadow-sm',
  muted: 'border-border bg-muted/20 shadow-sm',
  accent: 'border-primary-100 bg-primary-50/40 shadow-sm',
  spotlight:
    'border-primary-100 bg-linear-to-br from-white via-primary-50/35 to-white shadow-sm',
};

export const StocksSectionCard: React.FC<Props> = ({
  title,
  description,
  action,
  tone = 'default',
  className,
  contentClassName,
  children,
  ...props
}) => {
  return (
    <Card
      className={cn(
        'overflow-hidden rounded-[28px] py-0',
        TONE_CLASSNAMES[tone],
        className,
      )}
      {...props}
    >
      <CardContent className={cn('p-5 md:p-6', contentClassName)}>
        {title || description || action ? (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              {title ? (
                <h3 className="text-base font-semibold tracking-tight text-foreground md:text-lg">
                  {title}
                </h3>
              ) : null}
              {description ? (
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>

            {action ? (
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                {action}
              </div>
            ) : null}
          </div>
        ) : null}

        {children}
      </CardContent>
    </Card>
  );
};

export default StocksSectionCard;
