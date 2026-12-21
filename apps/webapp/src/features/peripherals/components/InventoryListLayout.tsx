import { useQuery } from '@tanstack/react-query';
import React from 'react';

import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import { getPeripheralInventoryColumns } from '../__columns';
import {
  useShowArchiveMultipleProductsAction,
  useShowArchiveProductAction,
  useShowViewProductAction,
} from '../__common/context/context';
import { getPeripheralInventoryOrderBy } from '../__helpers';
import type { InventoryLayoutProps } from '../__types';
import InventoryListLoaderItem from './InventoryListLoaderItem';

type Props = InventoryLayoutProps;

const InventoryListLayout: React.FC<Props> = ({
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
  const orderBy = getPeripheralInventoryOrderBy(sorting);

  const queryInput = {
    search: filters.search,
    category: filters.category,
    statusIn: filters.statusIn,
    perPage: pagination.pageSize,
    page: pagination.current,
  };

  const {
    data: products,
    isLoading,
    isError,
  } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions(
      orderBy ? { ...queryInput, orderBy } : queryInput,
    ),
  );

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-auto">
      <div>
        <DataTable
          variant="inventory"
          emptyMessage={
            isError ? 'Unable to load peripherals.' : 'No peripherals found.'
          }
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
      </div>
      {!!products?.count && !isLoading && (
        <Paginate
          listCount={products?.count || 0}
          pagination={{ setState: setPagination, state: pagination }}
        />
      )}
    </div>
  );
};

export default InventoryListLayout;
