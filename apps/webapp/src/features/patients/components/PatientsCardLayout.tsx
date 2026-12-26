import { Loader, Separator } from '@repo/ui/components';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';

import type { PaginationState } from '@/components/__types';
import { useTRPCClient } from '@/lib/trpc';

import type { PatientFilterType, PatientScope } from '../__types';
import PatientCard from './PatientCard';

type Props = {
  isActive: boolean;
  scope: PatientScope;
  filters: PatientFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

const PatientsCardLayout: React.FC<Props> = ({
  isActive,
  scope,
  filters,
  pagination,
  sorting,
}) => {
  const trpc = useTRPCClient();

  const {
    data: patientsList = { pages: [], pageParams: [] },
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      'patientsList',
      { isActive, scope, filters, pagination, sorting },
    ],
    queryFn: ({ pageParam = 1 }) => {
      return trpc.patients.getAllPatients.query({
        isActive,
        scope,
        excludeTotalCount: true,
        search: filters.search,
        perPage: 12,
        page: pageParam,
        ...(sorting.length > 0 && {
          orderBy: {
            field: 'firstName',
            direction: sorting[0]?.desc ? 'desc' : 'asc',
          },
        }),
      });
    },
    getNextPageParam: (lastPage, _, lastPageParam) => {
      return lastPage.hasNextPage ? lastPageParam + 1 : undefined;
    },
    initialPageParam: pagination.current,
  });

  const flatten = patientsList.pages.flatMap((page) => page.data);

  return (
    <InfiniteScroll
      dataLength={flatten.length}
      next={fetchNextPage}
      hasMore={hasNextPage}
      loader={
        <div className="h-[100px]">
          <Loader className="[&>svg]:size-9 [&>svg]:text-gray-300 h-full" />
        </div>
      }
      endMessage={
        !isLoading &&
        flatten.length !== 0 && (
          <div className="relative mt-10 mb-6 flex items-center justify-center overflow-hidden">
            <Separator />
            <div className="text-gray-500 px-4 text-center bg-background text-sm whitespace-nowrap">
              Nothing follows
            </div>
            <Separator />
          </div>
        )
      }
      refreshFunction={refetch}
      pullDownToRefresh={false}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {(flatten || []).map((patient) => (
          <PatientCard key={patient.id} patient={patient} scope={scope} />
        ))}
        {isLoading && (
          <div className="h-[400px] justify-center items-center w-full col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4">
            <Loader className="[&>svg]:size-[50px] [&>svg]:text-gray-300 h-full" />
          </div>
        )}
        {!isLoading && flatten.length === 0 && (
          <div className="col-span-full text-center text-gray-400 py-10">
            {scope === 'mine'
              ? 'No patients found in your list.'
              : 'No patients found.'}
          </div>
        )}
      </div>
    </InfiniteScroll>
  );
};

export default PatientsCardLayout;
