'use client';

import FilterButton from '@/components/FilterButton';
import Paginate from '@/components/Paginate';
import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import { List, ListItem, Root } from '@/components/tabs/NavigationTabs';
import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import { Input } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Plus, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { getStockColumns } from '../__columns';
import type { StockColumnType, StockListFilterType } from '../__types';
import StockSummaryMetrics from '../components/StockSummaryMetrics';
import FilterStocksDialog from './FilterStocksDialog';
import StockListLoaderItem from './StockListLoaderItem';

const ORDERABLE_FIELDS = [
  'name',
  'category',
  'quantity',
  'status',
  'createdAt',
  'updatedAt',
] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

const tableShellClassName = cn(
  'overflow-hidden rounded-2xl border border-border bg-card',
  '[&_table]:border-separate [&_table]:border-spacing-0',
  '[&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-muted/40',
  '[&_td]:h-14 [&_td]:border-b [&_td]:border-border/60 [&_td]:py-2.5',
  '[&_th]:h-11',
);

const StockList: React.FC = () => {
  const trpc = useTRPC();
  const navigate = useNavigate();
  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });
  const [filters, setFilters] = useState<StockListFilterType>({});
  const [searchInput, setSearchInput] = useState<string>('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterOpen, setFilterOpen] = useState<boolean>(false);

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 300),
    [],
  );

  const { data: stocksData, isLoading } = useQuery(
    trpc.stocks.getStocks.queryOptions({
      search: filters.search,
      categoryIn: filters.categoryIn,
      statusIn: filters.statusIn,
      vendorId: filters.vendorId,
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

  const stocks = (stocksData?.data ?? []) as unknown as StockColumnType[];

  return (
    <div className="flex flex-col gap-5">
      <StockSummaryMetrics />

      <Root
        defaultValue="inventory"
        onChangeTab={(nextTab) => {
          if (nextTab === 'order-stock') {
            navigate({ to: '/stocks/orders/new' });
          }
        }}
      >
        <List>
          <ListItem value="inventory">Inventory</ListItem>
          <ListItem value="order-stock">Order Stock</ListItem>
        </List>

        <div className="flex flex-col gap-5 pt-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative w-full lg:w-[360px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                placeholder="Search name, SKU, or category"
                className="h-9 rounded-full bg-muted/40 pl-9 text-sm shadow-none"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchInput(e.target.value);
                  handleSearchChange(e.target.value);
                }}
                type="search"
              />
            </div>
            <div className="flex items-center gap-2 lg:ml-auto">
              <FilterButton
                onClick={() => setFilterOpen(true)}
                hasFilters={Object.entries(filters).some(
                  ([key, value]) =>
                    key !== 'search' && value !== undefined && value !== '',
                )}
              />
              <a
                href="/stocks/orders/new"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted/60"
              >
                Order Stock
              </a>
              <a
                href="/stocks/new"
                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                <Plus className="size-4" />
                New Product
              </a>
            </div>
          </div>

          <div className={tableShellClassName}>
            <DataTable
              data={stocks}
              sort={{ sorting, setSorting }}
              loading={isLoading}
              columns={getStockColumns()}
              LoaderRow={StockListLoaderItem}
              loaderCount={pagination.pageSize}
            />
          </div>

          {stocksData?.count !== 0 && !isLoading && (
            <Paginate
              listCount={stocksData?.count || 0}
              pagination={{ setState: setPagination, state: pagination }}
            />
          )}
        </div>
      </Root>

      <FilterStocksDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        applyFilters={(next) => {
          setFilters(next);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        defaultFilters={filters}
      />
    </div>
  );
};

export default StockList;
