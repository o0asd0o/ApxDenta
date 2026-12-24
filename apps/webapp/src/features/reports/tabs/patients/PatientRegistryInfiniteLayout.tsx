import { useInfiniteQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { useTRPCClient } from '@/lib/trpc';

import type { ReportQueryRange } from '../../__types';
import ReportInfiniteList from '../../components/ReportInfiniteList';

type PatientFilter = 'ALL' | 'RECALL' | 'ALERTS' | 'ACTIVE' | 'NEW';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  filter: PatientFilter;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const PatientRegistryInfiniteLayout: React.FC<Props> = ({
  queryInput,
  search,
  filter,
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
    queryKey: [
      'reports-patients-registry-infinite',
      queryInput,
      search,
      filter,
    ],
    queryFn: ({ pageParam = 1 }) =>
      client.reports.getPatientsRegistry.query({
        ...queryInput,
        search: search || undefined,
        filter,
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
      errorMessage="Could not load patient registry records."
      emptyTitle="No patients match this view"
      emptyDescription={
        hasFilters
          ? 'Adjust your search or registry filter to view all patients.'
          : 'No patients have been registered yet.'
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
      {rows.map((patient) => (
        <div
          key={patient.id}
          className="rounded-lg border border-gray-200 p-3.5 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                to="/patients/$patientId"
                params={{ patientId: patient.id }}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-900 hover:text-primary"
              >
                {patient.name}
              </Link>
              <p className="-mt-1 text-xs text-slate-600">
                {patient.age} yrs,{' '}
                {patient.gender === 'MALE' ? 'Male' : 'Female'}
              </p>
            </div>
            {patient.needsRecall && (
              <span className="mt-2.5 rounded-md border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 text-xs font-medium text-[#B45309] shrink-0">
                Recall due
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600">
            <div>
              Visits:{' '}
              <strong className="text-slate-900 tabular-nums">
                {patient.visitsInPeriod}
              </strong>
            </div>
            <div>
              BP:{' '}
              <strong
                className={
                  patient.elevatedBp ? 'text-[#BE123C]' : 'text-slate-900'
                }
              >
                {patient.latestBp ?? 'Not recorded'}
              </strong>
            </div>
          </div>
        </div>
      ))}
    </ReportInfiniteList>
  );
};

export default PatientRegistryInfiniteLayout;
