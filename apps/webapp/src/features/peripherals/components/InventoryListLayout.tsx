import Paginate from '@/components/Paginate';
import { DataTable } from '@/components/data-table/DataTable';
import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { getPeripheralInventoryColumns } from '../__columns';
import {
  useShowArchiveMultipleProductsAction,
  useShowArchiveProductAction,
  useShowViewProductAction,
} from '../__common/context/context';
import { getPeripheralInventoryOrderBy } from '../__helpers';
import type { InventoryLayoutProps } from '../__types';
import InventoryListLoaderItem from './InventoryListLoaderItem';

const tableShellClassName = cn(
  'overflow-hidden rounded-2xl border border-slate-100 bg-white',
  'shadow-[0_18px_45px_rgba(15,23,42,0.04)]',
  '[&_table]:border-separate [&_table]:border-spacing-0',
  '[&_tbody_tr]:border-slate-100 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-slate-50/60',
  '[&_td]:h-14 [&_td]:border-b [&_td]:border-slate-100 [&_td]:py-2.5',
  '[&_th]:h-10 [&_th]:bg-slate-50/80 [&_th]:text-slate-500',
);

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
  const orderBy = getPeripheralInventoryOrderBy(sorting);

  const { data: products, isLoading } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      search: filters.search,
      category: filters.category,
      statusIn: filters.statusIn,
      perPage: pagination.pageSize,
      page: pagination.current,
      ...(orderBy ? { orderBy } : {}),
    }),
  );

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-auto">
      <div className={tableShellClassName}>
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
      </div>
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
