import { Skeleton } from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type React from 'react';

import { formatReportDelta } from '../__helpers';
import type { ReportMetricItem } from '../__types';

type Props = {
  items: ReportMetricItem[];
  isLoading: boolean;
  label: string;
};

const VALUE_TONE_CLASSES: Record<
  NonNullable<ReportMetricItem['tone']>,
  string
> = {
  default: 'text-slate-900',
  brand: 'text-primary',
  success: 'text-[#047857]',
  warning: 'text-[#B45309]',
  danger: 'text-[#BE123C]',
};

const ReportMetricStrip: React.FC<Props> = ({ items, isLoading, label }) => {
  return (
    <section
      aria-label={label}
      aria-busy={isLoading}
      className="rounded-xl border border-gray-200 bg-white"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => {
          const delta = item.delta;

          const isPositive =
            delta !== null && delta !== undefined
              ? item.deltaInverted
                ? delta <= 0
                : delta >= 0
              : null;

          return (
            <div
              key={item.id}
              className={cn(
                'min-w-0 p-3.5 sm:p-5',
                idx >= 2 && 'border-t border-gray-200 lg:border-t-0',
                idx % 2 === 1 && 'border-l border-gray-200',
                idx === 2 && 'lg:border-l lg:border-gray-200',
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {item.label}
                </p>
                {item.scopeLabel && (
                  <span className="text-[11px] font-medium text-slate-600">
                    {item.scopeLabel}
                  </span>
                )}
              </div>
              {isLoading ? (
                <div className="mt-2 space-y-2">
                  <Skeleton className="h-7 sm:h-8 w-24 sm:w-28" />
                  <Skeleton className="h-3.5 w-28 sm:w-36" />
                </div>
              ) : (
                <>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                    <p
                      className={cn(
                        'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums break-words',
                        VALUE_TONE_CLASSES[item.tone ?? 'default'],
                      )}
                    >
                      {item.value}
                    </p>
                    {delta !== null && delta !== undefined && (
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
                          isPositive
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#FFF1F2] text-[#BE123C]',
                        )}
                      >
                        {delta >= 0 ? (
                          <TrendingUp className="size-3" aria-hidden="true" />
                        ) : (
                          <TrendingDown className="size-3" aria-hidden="true" />
                        )}
                        {formatReportDelta(delta, 1)}
                      </span>
                    )}
                  </div>
                  {item.detail && (
                    <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ReportMetricStrip;
