import Paginate from '@/components/Paginate';
import { DataTable } from '@/components/data-table/DataTable';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { getPeripheralSetColumns } from '../__set-columns';
import {
  useShowArchiveMultipleSetsAction,
  useShowArchiveSetAction,
} from '../__common/context/context';
import type { PeripheralSetLayoutProps } from '../__set-types';
import InventoryListLoaderItem from './InventoryListLoaderItem';

const ORDERABLE_FIELDS = ['name', 'createdAt'] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

const PeripheralSetListLayout: React.FC<PeripheralSetLayoutProps> = ({
  filters,
  pagination,
  sorting,
  setSorting,
  setPagination,
}) => {
  const trpc = useTRPC();
  const onShowArchiveSet = useShowArchiveSetAction();
  const onShowArchiveMultipleSets = useShowArchiveMultipleSetsAction();

  const { data: sets, isLoading } = useQuery(
    trpc.peripherals.getManagedPeripheralSets.queryOptions({
      search: filters.search,
      page: pagination.current,
      perPage: pagination.pageSize,
      excludeTotalCount: false,
      ...(sorting.length > 0 && isOrderableField(sorting[0]?.id ?? '')
        ? {
            orderBy: {
              field: sorting[0]?.id as (typeof ORDERABLE_FIELDS)[number],
              direction: sorting[0]?.desc ? 'desc' : 'asc',
            },
          }
        : {}),
    }),
  );

  return (
    <div className="flex flex-col gap-4 flex-1 overflow-auto">
      <DataTable
        data={sets?.data || []}
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getPeripheralSetColumns({
          onShowArchive: onShowArchiveSet,
        })}
        LoaderRow={InventoryListLoaderItem}
        loaderCount={pagination.pageSize}
        onDeleteItems={async (items, callback) => {
          const ids = items.map((item) => item.id);
          if (ids.length === 0) {
            callback();
            return;
          }
          onShowArchiveMultipleSets(ids, callback);
        }}
      />
      {sets?.count !== 0 && !isLoading && (
        <Paginate
          listCount={sets?.count || 0}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
};

export default PeripheralSetListLayout;
