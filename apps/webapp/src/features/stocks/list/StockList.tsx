'use client';

import Paginate from '@/components/Paginate';
import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';
import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useTRPC } from '@/lib/trpc';
import { toast } from 'sonner';
import StockOrders from './StockOrders';

import { Button, V2 } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { MoreVertical, Plus } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { getStockColumns } from '../__columns';
import type { StockListFilterType } from '../__types';
import StockSummaryMetrics from '../components/StockSummaryMetrics';
import FilterStocksDialog from './FilterStocksDialog';
import StockListLoaderItem from './StockListLoaderItem';

const ORDERABLE_FIELDS = [
  'name',
  'category',
  'sku',
  'vendor',
  'assetValue',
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

  const {
    data: stocksData,
    isLoading,
    isError,
  } = useQuery(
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

  return (
    <div className="flex min-w-0 flex-col">
      <StockSummaryMetrics />
      <Root defaultValue="inventory">
        <List className="sm:px-1">
          <ListItem value="inventory">Inventory</ListItem>
          <ListItem value="order-stock">Order Stock</ListItem>
        </List>
        <TabContent value="order-stock" className="py-5 sm:px-6">
          <StockOrders />
        </TabContent>
        <TabContent
          value="inventory"
          className="flex flex-col gap-5 py-5 sm:px-6"
        >
          <InventoryToolbar
            value={searchInput}
            placeholder="Search name, SKU or category"
            onSearch={(value) => {
              setSearchInput(value);
              handleSearchChange(value);
            }}
            onFilter={() => setFilterOpen(true)}
            hasFilters={
              !!(
                filters.statusIn?.length ||
                filters.categoryIn?.length ||
                filters.vendorId
              )
            }
          >
            <Button
              variant="outline"
              className="border-border text-primary"
              asChild
            >
              <Link to="/stocks/orders/new">Order Stock</Link>
            </Button>
            <Button asChild>
              <Link to="/stocks/new">
                <Plus className="mr-1.5 size-4" />
                New Product
              </Link>
            </Button>
          </InventoryToolbar>
          <DataTable
            data={stocksData?.data ?? []}
            variant="inventory"
            emptyMessage={
              isError ? 'Unable to load stocks.' : 'No products found.'
            }
            sort={{ sorting, setSorting }}
            loading={isLoading}
            columns={getStockColumns({
              renderActions: (stock) => (
                <V2.DropdownMenu modal={false}>
                  <V2.DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="size-8 p-0 text-grayish-blue"
                      aria-label={`Actions for ${stock.name}`}
                    >
                      <MoreVertical className="size-4" />
                    </Button>
                  </V2.DropdownMenuTrigger>
                  <V2.DropdownMenuContent align="end">
                    <V2.DropdownMenuItem
                      onClick={() => {
                        navigator.clipboard.writeText(stock.sku).then(
                          () => toast.success('SKU copied'),
                          () => toast.error('Unable to copy SKU'),
                        );
                      }}
                    >
                      Copy SKU
                    </V2.DropdownMenuItem>
                    {stock.vendors.map((vendor) => (
                      <V2.DropdownMenuItem
                        key={vendor.id}
                        onClick={() => {
                          setFilters((prev) => ({
                            ...prev,
                            vendorId: vendor.id,
                          }));
                          setPagination((prev) => ({ ...prev, current: 1 }));
                        }}
                      >
                        Filter by {vendor.name}
                      </V2.DropdownMenuItem>
                    ))}
                  </V2.DropdownMenuContent>
                </V2.DropdownMenu>
              ),
            })}
            LoaderRow={StockListLoaderItem}
            loaderCount={pagination.pageSize}
          />

          {!!stocksData?.count && !isLoading && (
            <Paginate
              listCount={stocksData?.count || 0}
              pagination={{ setState: setPagination, state: pagination }}
            />
          )}
        </TabContent>
      </Root>

      <FilterStocksDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        applyFilters={(next) => {
          setFilters({ ...next, search: searchInput });
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        defaultFilters={filters}
      />
    </div>
  );
};

export default StockList;
