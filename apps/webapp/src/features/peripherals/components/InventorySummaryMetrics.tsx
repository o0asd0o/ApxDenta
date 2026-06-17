import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';
import { formatAssetValue } from '../__helpers';

const STATUS_SEGMENTS = [
  {
    key: 'used',
    label: 'Used',
    className: 'bg-cyan-400',
  },
  {
    key: 'notUsed',
    label: 'Not used',
    className: 'bg-rose-400',
  },
  {
    key: 'draft',
    label: 'Draft',
    className: 'bg-slate-400',
  },
] as const;

type Props = {
  filters: {
    search?: string;
    category?: import('@repo/domain/db').PeripheralCategory;
    statusIn?: import('@repo/schemas').PeripheralUnitLifecycleStatus[];
  };
};

const EMPTY_SUMMARY = {
  productCount: 0,
  totalAssetValue: 0,
  usedProducts: 0,
  notUsedProducts: 0,
  draftProducts: 0,
};

const InventorySummaryMetrics: React.FC<Props> = ({ filters }) => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.peripherals.getPeripheralProductSummary.queryOptions({
      search: filters.search,
      category: filters.category,
      statusIn: filters.statusIn,
    }),
  );

  const summary = data?.data ?? EMPTY_SUMMARY;
  const statusCounts = {
    used: summary.usedProducts,
    notUsed: summary.notUsedProducts,
    draft: summary.draftProducts,
  } satisfies Record<(typeof STATUS_SEGMENTS)[number]['key'], number>;
  const totalStatusCount = Math.max(summary.productCount, 1);

  const getSegmentWidth = (count: number) => {
    if (count === 0) {
      return '0%';
    }

    return `${Math.max((count / totalStatusCount) * 100, 8)}%`;
  };

  return (
    <div className="flex flex-col gap-6 border-b border-slate-100 bg-white px-1 pb-7 pt-1 md:flex-row md:items-center md:gap-8">
      <div className="flex min-w-58 items-start gap-3">
        <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-[13px] font-semibold text-blue-600">
          ₱
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Total asset value
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
            {formatAssetValue(summary.totalAssetValue)}
          </p>
        </div>
      </div>

      <div className="hidden h-16 w-px bg-slate-100 md:block" />

      <div className="w-full max-w-sm space-y-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-semibold tracking-[-0.03em] text-slate-950">
            {summary.productCount}
          </span>
          <span className="text-xs font-medium text-slate-500">product</span>
        </div>

        <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-100">
          {STATUS_SEGMENTS.map((segment) => (
            <span
              key={segment.key}
              className={cn('h-full', segment.className)}
              style={{ width: getSegmentWidth(statusCounts[segment.key]) }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-medium text-slate-500">
          {STATUS_SEGMENTS.map((segment) => (
            <span
              key={segment.key}
              className="inline-flex items-center gap-1.5"
            >
              <span className={cn('size-1.5 rounded-sm', segment.className)} />
              {segment.label}
              <span className="text-slate-800">
                {statusCounts[segment.key]}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InventorySummaryMetrics;
