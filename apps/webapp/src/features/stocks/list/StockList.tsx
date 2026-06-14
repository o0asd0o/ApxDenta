'use client';

import FilterButton from '@/components/FilterButton';
import Paginate from '@/components/Paginate';
import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import { useTRPC } from '@/lib/trpc';
import type { StockStatus } from '@repo/schemas';
import { Input, Separator } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Boxes, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { getStockColumns } from '../__columns';
import {
  formatCompactStockCurrency,
  formatStockCurrency,
  summarizeStocksInventory,
} from '../__helpers';
import type { StockColumnType, StockListFilterType } from '../__types';
import { StockStatusBadge } from '../components/StockStatusBadge';
import { StocksSectionCard } from '../components/StocksSectionCard';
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

const StockList: React.FC = () => {
  const trpc = useTRPC();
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

  const { data: metricsData } = useQuery(
    trpc.stocks.getStockMetrics.queryOptions({}),
  );

  const stocks = (stocksData?.data ?? []) as unknown as StockColumnType[];
  const metrics = metricsData?.data;

  const summary = summarizeStocksInventory(stocks);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-8 items-center justify-center rounded-sm bg-accent text-accent-foreground">
            <Boxes className="size-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Stock Inventory
            </span>
            <span className="text-sm text-foreground">
              Track stock items, quantities, and procurement orders.
            </span>
          </div>
        </div>
        <div className="lg:ml-auto flex items-center gap-2">
          <div className="relative w-full lg:w-[400px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              placeholder="Search stocks by name, SKU, or category"
              className="pl-9"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchInput(e.target.value);
                handleSearchChange(e.target.value);
              }}
              type="search"
            />
          </div>
          <FilterButton
            onClick={() => setFilterOpen(true)}
            hasFilters={Object.entries(filters).some(
              ([key, value]) =>
                key !== 'search' && value !== undefined && value !== '',
            )}
          />
          <Separator
            orientation="vertical"
            className="mx-1 hidden lg:block"
            style={{ height: '30px', width: '1px' }}
          />
          <a
            href="/stocks/new"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            New Stock
          </a>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StocksSectionCard tone="default">
          <div className="flex items-center gap-3">
            <div className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <Boxes className="size-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Total Items
              </span>
              <span className="truncate text-lg font-semibold leading-tight text-foreground">
                {metrics?.totalStocks ?? summary.totalItems}
              </span>
            </div>
          </div>
        </StocksSectionCard>
        <StocksSectionCard tone="default">
          <div className="flex items-center gap-3">
            <div className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <Boxes className="size-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Total Quantity
              </span>
              <span className="truncate text-lg font-semibold leading-tight text-foreground">
                {metrics?.totalQuantity ?? summary.totalQuantity}
              </span>
            </div>
          </div>
        </StocksSectionCard>
        <StocksSectionCard tone="default">
          <div className="flex items-center gap-3">
            <div className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <Boxes className="size-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Asset Value
              </span>
              <span className="truncate text-lg font-semibold leading-tight text-foreground">
                {formatCompactStockCurrency(
                  metrics?.totalInventoryValue ?? summary.totalAssetValue,
                )}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {formatStockCurrency(
                  metrics?.totalInventoryValue ?? summary.totalAssetValue,
                )}{' '}
                total
              </span>
            </div>
          </div>
        </StocksSectionCard>
        <StocksSectionCard tone="accent">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Status Breakdown
            </span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(summary.statusCounts).map(([status, count]) => (
                <div key={status} className="flex items-center gap-1.5">
                  <StockStatusBadge status={status as StockStatus} />
                  <span className="text-xs text-muted-foreground">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </StocksSectionCard>
      </div>

      {/* Data Table */}
      <div className="flex flex-1 flex-col gap-4 overflow-auto">
        <DataTable
          data={stocks}
          sort={{ sorting, setSorting }}
          loading={isLoading}
          columns={getStockColumns({
            enableSelection: true,
          })}
          LoaderRow={StockListLoaderItem}
          loaderCount={pagination.pageSize}
        />
        {stocksData?.count !== 0 && !isLoading && (
          <Paginate
            listCount={stocksData?.count || 0}
            pagination={{ setState: setPagination, state: pagination }}
          />
        )}
      </div>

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
