import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { useViewer } from '@/hooks/use-viewer';
import { useTRPCClient } from '@/lib/trpc';

import {
  EMPLOYMENT_TYPE_LABELS,
  formatPercentValue,
  formatReportMoney,
  lookupText,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportInfiniteList from '../../components/ReportInfiniteList';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  canLinkStaff?: boolean;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const DoctorProductivityInfiniteLayout: React.FC<Props> = ({
  queryInput,
  search,
  canLinkStaff = true,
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
    queryKey: ['reports-provider-doctors-infinite', queryInput, search],
    queryFn: ({ pageParam = 1 }) =>
      client.reports.getProviderDoctors.query({
        ...queryInput,
        search: search || undefined,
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

  const showStaffLink = canLinkStaff && viewer?.role !== 'doctor';

  return (
    <ReportInfiniteList
      itemCount={rows.length}
      hasMore={Boolean(hasNextPage)}
      isLoading={isPending}
      isError={isError}
      errorMessage="Could not load doctor productivity records."
      emptyTitle="No matching doctors"
      emptyDescription={
        hasFilters
          ? 'Clear the search query to see all providers.'
          : 'No doctor profiles exist in this organization.'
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
      {rows.map((doc) => (
        <div
          key={doc.id}
          className="rounded-lg border border-gray-200 p-3.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              {showStaffLink ? (
                <Link
                  to="/staff-list/$staffId"
                  params={{ staffId: doc.id }}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-900 hover:text-primary"
                >
                  {doc.name}
                </Link>
              ) : (
                <span className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-900">
                  {doc.name}
                </span>
              )}
              <p className="-mt-1 text-xs text-slate-600">{doc.specialty}</p>
            </div>
            <span className="mt-3 text-xs text-slate-600 shrink-0">
              {lookupText(EMPLOYMENT_TYPE_LABELS, doc.employmentType)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600">
            <div>
              Visits:{' '}
              <strong className="text-slate-900 tabular-nums">
                {doc.totalVisits} ({formatPercentValue(doc.completionRate)})
              </strong>
            </div>
            <div>
              Chair time:{' '}
              <strong className="text-slate-900 tabular-nums">
                {doc.chairHours.toFixed(1)}h
              </strong>
            </div>
            {canViewFinance && (
              <>
                <div>
                  Billed / Hr:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {doc.billedPerChairHour !== null
                      ? formatReportMoney(doc.billedPerChairHour, true)
                      : 'N/A'}
                  </strong>
                </div>
                <div>
                  Billed:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatReportMoney(doc.billedTotal ?? 0, true)}
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </ReportInfiniteList>
  );
};

export default DoctorProductivityInfiniteLayout;
