import { useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import React from 'react';

import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import { getPatientColumns } from '../__columns';
import { useDeleteMultiplePatientAction } from '../__common/context/context';
import type { PatientFilterType, PatientScope } from '../__types';
import PatientsListLoaderItem from './PatientsListLoaderItem';

type Props = {
  isActive: boolean;
  scope: PatientScope;
  filters: PatientFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

const PatientsListLayout: React.FC<Props> = ({
  isActive,
  scope,
  filters,
  pagination,
  sorting,
  setSorting,
  setPagination,
}) => {
  const trpc = useTRPC();
  const onShowDeleteMultipleModal = useDeleteMultiplePatientAction();

  const { data: patientsList, isLoading } = useQuery(
    trpc.patients.getAllPatients.queryOptions({
      isActive,
      scope,
      search: filters.search,
      perPage: pagination.pageSize,
      page: pagination.current,
      ...(sorting.length > 0 && {
        orderBy: {
          field: 'firstName',
          direction: sorting[0]?.desc ? 'desc' : 'asc',
        },
      }),
    }),
  );

  return (
    <div className="flex flex-col gap-4 flex-1 overflow-auto">
      <DataTable
        data={patientsList?.data || []}
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getPatientColumns(scope)}
        LoaderRow={PatientsListLoaderItem}
        loaderCount={pagination.pageSize}
        emptyMessage={
          scope === 'mine'
            ? 'No patients found in your list.'
            : 'No patients found.'
        }
        onDeleteItems={async (items, callback) =>
          onShowDeleteMultipleModal(
            items.map((item) => ({
              id: item.id,
              name: `${item.firstName} ${item.lastName}`,
              avatar: item.avatar?.url || null,
            })),
            callback,
          )
        }
      />
      {patientsList?.count !== 0 && !isLoading && (
        <Paginate
          listCount={patientsList?.count || 0}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
};

export default PatientsListLayout;
