import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { useViewer } from '@/hooks/use-viewer';
import { useTRPCClient } from '@/lib/trpc';

import {
  formatPercentValue,
  formatReportMoney,
  lookupText,
  TREATMENT_CATEGORY_LABELS,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportInfiniteList from '../../components/ReportInfiniteList';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  category?: 'MEDICAL_SERVICE' | 'COSMETIC_SERVICE';
  hasFilters: boolean;
  onClearFilters: () => void;
};

const TreatmentProductionInfiniteLayout: React.FC<Props> = ({
  queryInput,
  search,
  category,
  hasFilters,
  onClearFilters,
}) => {
  const client = useTRPCClient();
  const viewer = useViewer();

  const {
    data = { pages: [], pageParams: [] },
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      'reports-clinical-treatments-infinite',
      queryInput,
      search,
      category,
    ],
    queryFn: ({ pageParam = 1 }) =>
      client.reports.getClinicalTreatments.query({
        ...queryInput,
        search: search || undefined,
        category,
        excludeTotalCount: true,
        page: pageParam,
        perPage: 10,
      }),
    getNextPageParam: (lastPage, _, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    initialPageParam: 1,
  });

  const rows = data.pages.flatMap((page) => page.data);

  const canViewFinance =
    Boolean(data.pages[0]?.canViewFinance) && viewer?.role !== 'doctor';

  return (
    <ReportInfiniteList
      itemCount={rows.length}
      hasMore={Boolean(hasNextPage)}
      isLoading={isPending}
      isError={isError}
      errorMessage="Could not load treatment production records."
      emptyTitle="No matching treatment production records"
      emptyDescription={
        hasFilters
          ? 'Clear the search or category filter to view all booked treatments.'
          : 'No treatments were booked during the selected date range.'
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
            <Link
              to="/treatments/$treatmentId"
              params={{ treatmentId: row.id }}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-900 hover:text-primary"
            >
              {row.name}
            </Link>
            <span className="mt-3 text-xs font-medium text-slate-600 shrink-0">
              {lookupText(TREATMENT_CATEGORY_LABELS, row.category)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
            <div>
              Visits:{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {row.totalVisits} ({formatPercentValue(row.completionRate)}{' '}
                done)
              </span>
            </div>
            <div>
              Acceptance:{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {row.proposedServices > 0
                  ? formatPercentValue(row.acceptanceRate)
                  : 'N/A'}
              </span>
            </div>
            {canViewFinance && (
              <div className="col-span-2">
                Billed:{' '}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatReportMoney(row.billedTotal ?? 0, true)}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </ReportInfiniteList>
  );
};

export default TreatmentProductionInfiniteLayout;
