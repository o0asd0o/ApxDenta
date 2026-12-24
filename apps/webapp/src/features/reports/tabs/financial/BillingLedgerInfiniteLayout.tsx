import { cn } from '@repo/ui/lib/utils';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { useTRPCClient } from '@/lib/trpc';

import {
  BILL_STATUS_STYLES,
  BILL_TYPE_LABELS,
  formatReportMoney,
  formatShortDate,
  lookupText,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportInfiniteList from '../../components/ReportInfiniteList';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  status?: 'PAID' | 'UNPAID';
  hasFilters: boolean;
  onClearFilters: () => void;
};

const BillingLedgerInfiniteLayout: React.FC<Props> = ({
  queryInput,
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
    queryKey: ['reports-financial-ledger-infinite', queryInput, search, status],
    queryFn: ({ pageParam = 1 }) =>
      client.reports.getFinancialLedger.query({
        ...queryInput,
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

  return (
    <ReportInfiniteList
      itemCount={rows.length}
      hasMore={Boolean(hasNextPage)}
      isLoading={isPending}
      isError={isError}
      errorMessage="Could not load billing ledger records."
      emptyTitle="No bills match this filter"
      emptyDescription={
        hasFilters
          ? 'Reset search or status filters to inspect all bills in range.'
          : 'No bills were issued or settled in the selected period.'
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
      {rows.map((row) => (
        <div
          key={row.id}
          className="rounded-lg border border-gray-200 p-3.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                to="/bills/$billId"
                params={{ billId: String(row.id) }}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
              >
                Bill #{row.id} · {row.patientName}
              </Link>
              <p className="-mt-1 text-xs text-slate-600">
                {formatShortDate(row.date)} ·{' '}
                {lookupText(BILL_TYPE_LABELS, row.billType)}
              </p>
            </div>
            <span
              className={cn(
                'mt-2.5 inline-flex rounded-md border px-2 py-0.5 text-xs font-medium shrink-0',
                lookupText(
                  BILL_STATUS_STYLES,
                  row.status,
                  'bg-slate-100 text-slate-700 border-slate-200',
                ),
              )}
            >
              {row.status === 'PAID' ? 'Paid' : 'Unpaid'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="truncate">{row.paymentMethod}</span>
            <strong className="text-slate-900 tabular-nums shrink-0">
              {formatReportMoney(row.amount, true)}
            </strong>
          </div>
        </div>
      ))}
    </ReportInfiniteList>
  );
};

export default BillingLedgerInfiniteLayout;
