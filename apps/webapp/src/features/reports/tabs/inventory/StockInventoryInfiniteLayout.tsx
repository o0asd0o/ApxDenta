import { cn } from '@repo/ui/lib/utils';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { useTRPCClient } from '@/lib/trpc';

import {
  formatEnumLabel,
  formatReportMoney,
  lookupText,
  STOCK_STATUS_LABELS,
  STOCK_STATUS_STYLES,
} from '../../__helpers';
import ReportInfiniteList from '../../components/ReportInfiniteList';

type Props = {
  search: string;
  status?: 'ALERTS' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  hasFilters: boolean;
  onClearFilters: () => void;
};

const StockInventoryInfiniteLayout: React.FC<Props> = ({
  search,
  status,
  hasFilters,
  onClearFilters,
}) => {
  const client = useTRPCClient();

  const {
    data = { pages: [], pageParams: [] },
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['reports-inventory-stocks-infinite', search, status],
    queryFn: ({ pageParam = 1 }) =>
      client.reports.getInventoryStocks.query({
        search: search || undefined,
        status,
        excludeTotalCount: true,
        page: pageParam,
        perPage: 10,
      }),
    getNextPageParam: (lastPage, _, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    initialPageParam: 1,
  });

  const rows = data.pages.flatMap((page) => page.data);

  const isAlertsOnly = status === 'ALERTS' && !search;

  return (
    <ReportInfiniteList
      itemCount={rows.length}
      hasMore={Boolean(hasNextPage)}
      isLoading={isPending}
      isError={isError}
      errorMessage="Could not load clinical stock records."
      emptyTitle={
        isAlertsOnly
          ? 'All stock levels are healthy'
          : 'No stock items match this filter'
      }
      emptyDescription={
        isAlertsOnly
          ? 'No clinical supplies are currently low or out of stock.'
          : hasFilters
            ? 'Clear the search or status filter to inspect all clinical stock.'
            : 'No stock products have been recorded yet.'
      }
      hasActiveFilters={hasFilters}
      onClearFilters={onClearFilters}
      onLoadMore={() => {
        void fetchNextPage();
      }}
      onRetry={() => {
        void refetch();
      }}
    >
      {rows.map((item) => (
        <div
          key={item.id}
          className="rounded-lg border border-gray-200 p-3.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                {item.name}
              </p>
              <p className="text-xs text-slate-600">
                {item.sku} · {formatEnumLabel(item.category)}
              </p>
            </div>
            <span
              className={cn(
                'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium shrink-0',
                lookupText(
                  STOCK_STATUS_STYLES,
                  item.status,
                  'bg-slate-100 text-slate-700 border-slate-200',
                ),
              )}
            >
              {lookupText(STOCK_STATUS_LABELS, item.status)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="tabular-nums">
              Qty:{' '}
              <strong className="text-slate-900">
                {item.quantity} {item.unit ?? ''}
              </strong>{' '}
              · {formatReportMoney(item.totalValue, true)}
            </span>
            {item.status !== 'IN_STOCK' ? (
              <Link
                to="/stocks/orders/new"
                search={{ stockId: item.id }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-primary/25 bg-primary/5 px-3 text-xs font-medium text-primary hover:bg-primary/10 shrink-0"
              >
                Order
              </Link>
            ) : (
              <span className="shrink-0 text-slate-600">Healthy</span>
            )}
          </div>
        </div>
      ))}
    </ReportInfiniteList>
  );
};

export default StockInventoryInfiniteLayout;
