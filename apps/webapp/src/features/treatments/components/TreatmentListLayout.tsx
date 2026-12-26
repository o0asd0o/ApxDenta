import { useQuery } from '@tanstack/react-query';
import React from 'react';

import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import { getTreatmentColumns } from '../__columns';
import { useArchiveMultipleTreatmentIdAction } from '../__common/context/context';
import type { LayoutProps } from '../__types';
import TreatmentListLoaderItem from './TreatmentListLoaderItem';

type Props = LayoutProps;

const TreatmentListLayout: React.FC<Props> = ({
  filters,
  pagination,
  status,
  sorting,
  setSorting,
  setPagination,
  assignedOnly,
  canManage,
  canViewPricing,
}) => {
  const trpc = useTRPC();
  const onShowArchiveMultipleModal = useArchiveMultipleTreatmentIdAction();

  const { data: treatmentsList, isLoading } = useQuery(
    trpc.treatments.getAllTreatments.queryOptions({
      search: filters.search,
      status,
      assignedOnly,
      type: filters.type === 'ALL' ? undefined : filters.type,
      priceRange: canViewPricing ? filters.priceRange : undefined,
      rating: filters.rating,
      perPage: pagination.pageSize,
      page: pagination.current,
      ...(sorting.length > 0 && {
        orderBy: {
          field: 'name',
          direction: sorting[0]?.desc ? 'desc' : 'asc',
        },
      }),
    }),
  );

  return (
    <div className="flex flex-col gap-4 flex-1 overflow-auto">
      <DataTable
        data={treatmentsList?.data || []}
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getTreatmentColumns({ canManage, canViewPricing })}
        loaderCount={pagination.pageSize}
        LoaderRow={TreatmentListLoaderItem}
        loaderMeta={{ canManage, canViewPricing }}
        emptyMessage={
          assignedOnly
            ? 'No assigned treatments found.'
            : 'No treatments found.'
        }
        onDeleteItems={
          canManage
            ? async (items, callback) =>
                onShowArchiveMultipleModal(items, callback)
            : undefined
        }
      />
      {treatmentsList?.count !== 0 && !isLoading && (
        <Paginate
          listCount={treatmentsList?.count || 0}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
};

export default TreatmentListLayout;
