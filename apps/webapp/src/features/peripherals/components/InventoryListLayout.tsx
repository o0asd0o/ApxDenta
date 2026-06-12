import Paginate from '@/components/Paginate';
import { DataTable } from '@/components/data-table/DataTable';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { getPeripheralInventoryColumns } from '../__columns';
import {
  useShowArchiveMultipleProductsAction,
  useShowArchiveProductAction,
  useShowViewProductAction,
} from '../__common/context/context';
import type { InventoryLayoutProps } from '../__types';
import InventoryListLoaderItem from './InventoryListLoaderItem';

const ORDERABLE_FIELDS = ['name', 'category', 'createdAt'] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

const InventoryListLayout: React.FC<InventoryLayoutProps> = ({
  filters,
  pagination,
  sorting,
  setSorting,
  setPagination,
}) => {
  const trpc = useTRPC();
  const onShowView = useShowViewProductAction();
  const onShowArchive = useShowArchiveProductAction();
  const onShowArchiveMultiple = useShowArchiveMultipleProductsAction();

  const { data: products, isLoading } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      search: filters.search,
      category: filters.category,
      statusIn: filters.statusIn,
      perPage: pagination.pageSize,
      page: pagination.current,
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
        data={products?.data || []}
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getPeripheralInventoryColumns({
          onShowView,
          onShowArchive,
        })}
        LoaderRow={InventoryListLoaderItem}
        loaderCount={pagination.pageSize}
        onDeleteItems={async (items, callback) => {
          const ids = items.map((item) => item.id);
          if (ids.length === 0) {
            callback();
            return;
          }
          onShowArchiveMultiple(ids, callback);
        }}
      />
      {products?.count !== 0 && !isLoading && (
        <Paginate
          listCount={products?.count || 0}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
};

export default InventoryListLayout;
