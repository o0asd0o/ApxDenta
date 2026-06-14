import { cn } from '@/lib/utils';
import type React from 'react';
import type { StocksSectionProps } from '../__types';

export const StocksSection: React.FC<StocksSectionProps> = ({
  eyebrow,
  title,
  description,
  action,
  children,
  className,
  ...props
}) => {
  return (
    <section className={cn('flex flex-col gap-4', className)} {...props}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          {eyebrow ? (
            <span className="inline-flex rounded-full border border-primary-100 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </span>
          ) : null}

          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-foreground md:text-xl">
              {title}
            </h2>
            {description ? (
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        {action ? <div className="flex flex-wrap items-center gap-3">{action}</div> : null}
      </div>

      {children}
    </section>
  );
};
