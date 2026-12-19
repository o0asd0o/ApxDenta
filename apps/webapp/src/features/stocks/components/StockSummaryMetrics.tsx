'use client';

import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import type { StockStatus } from '@repo/schemas';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';
import {
  formatStockStatusLabel,
  formatWholeStockCurrency,
  summarizeStocksInventory,
} from '../__helpers';
import type { StockColumnType } from '../__types';

const STATUS_SEGMENTS: ReadonlyArray<{
  key: StockStatus;
  className: string;
}> = [
  { key: 'IN_STOCK', className: 'bg-teal-500' },
  { key: 'LOW_STOCK', className: 'bg-amber-500' },
  { key: 'OUT_OF_STOCK', className: 'bg-red-500' },
];

const MIN_SEGMENT_PERCENT = 6;

const StockSummaryMetrics: React.FC = () => {
  const trpc = useTRPC();

  const { data: metricsData } = useQuery(
    trpc.stocks.getStockMetrics.queryOptions({}),
  );
  const { data: stocksData } = useQuery(
    trpc.stocks.getStocks.queryOptions({ perPage: 100 }),
  );

  const metrics = metricsData?.data;
  const stocks = (stocksData?.data ?? []) as unknown as StockColumnType[];
  const summary = summarizeStocksInventory(stocks);

  const totalCount = Math.max(metrics?.totalStocks ?? stocks.length, 1);

  const getSegmentWidth = (count: number) => {
    if (count === 0) {
      return '0%';
    }

    return `${Math.max((count / totalCount) * 100, MIN_SEGMENT_PERCENT)}%`;
  };

  const statusEntries = STATUS_SEGMENTS.map((segment) => ({
    ...segment,
    label: formatStockStatusLabel(segment.key),
    count: summary.statusCounts[segment.key] ?? 0,
  }));

  return (
    <div className="flex flex-col gap-6 border-b border-border px-1 pb-6 pt-1 md:flex-row md:items-center md:gap-8">
      <div className="flex min-w-[14rem] items-start gap-3">
        <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary-100 bg-primary-50 text-sm font-semibold text-primary">
          $
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Total Asset Value
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-foreground">
            {formatWholeStockCurrency(metrics?.totalInventoryValue ?? 0)}
          </p>
        </div>
      </div>

      <div className="hidden h-16 w-px bg-border md:block" />

      <div className="w-full max-w-sm space-y-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-semibold tracking-[-0.03em] text-foreground">
            {metrics?.totalStocks ?? 0}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            product{(metrics?.totalStocks ?? 0) === 1 ? '' : 's'}
          </span>
        </div>

        <div
          aria-label="Stock status distribution"
          className="flex h-1.5 overflow-hidden rounded-full bg-muted"
        >
          {statusEntries.map((segment) => (
            <span
              key={segment.key}
              className={cn('h-full', segment.className)}
              style={{ width: getSegmentWidth(segment.count) }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-medium text-muted-foreground">
          {statusEntries.map((segment) => (
            <span key={segment.key} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn('size-1.5 rounded-sm', segment.className)}
              />
              {segment.label}
              <span className="text-foreground">{segment.count}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StockSummaryMetrics;
