import { Card, CardContent } from '@repo/ui/components';
import { Boxes } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import type { StocksShellProps } from './__types';

type Props = StocksShellProps;

const DEFAULT_HIGHLIGHTS = [
  'Use the same shell for stock inventory, create flows, and procurement review.',
  'Keep procurement-only language so incoming orders never imply receiving or fulfillment.',
  'Lean on the shared cards, badges, and columns instead of inventing a second table system.',
];

const Stocks: React.FC<Props> = ({
  eyebrow,
  title,
  description,
  icon,
  action,
  highlights = DEFAULT_HIGHLIGHTS,
  summary,
  children,
  className,
  contentClassName,
}) => {
  return (
    <div className={cn('flex flex-1 flex-col gap-5', className)}>
      <Card className="overflow-hidden border-primary-100 bg-linear-to-br from-white via-primary-50/40 to-white py-0 shadow-sm">
        <CardContent
          className={cn(
            'grid gap-6 px-6 py-6 md:px-8 md:py-8',
            highlights.length > 0 &&
              'md:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.95fr)]',
          )}
        >
          <div className="space-y-4">
            <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </div>

            <div className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                {icon ?? <Boxes className="size-5" />}
              </span>

              <div className="space-y-2">
                <h1 className="max-w-3xl text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                  {title}
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                  {description}
                </p>
              </div>
            </div>

            {action ? (
              <div className="flex flex-wrap items-center gap-3">{action}</div>
            ) : null}
          </div>

          {highlights.length > 0 ? (
            <div className="grid gap-3 rounded-[28px] border border-primary-100/80 bg-white/88 p-4 shadow-sm backdrop-blur">
              {highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="rounded-2xl border border-dashed border-primary-100 bg-primary-50/45 px-4 py-3 text-sm leading-6 text-muted-foreground"
                >
                  {highlight}
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {summary ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {summary}
        </div>
      ) : null}

      <div className={cn('grid gap-5', contentClassName)}>{children}</div>
    </div>
  );
};

export default Stocks;
