'use client';

import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import React, { useState } from 'react';

import { DataTable } from '@/components/data-table/DataTable';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';
import Paginate from '@/components/Paginate';
import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useTRPC } from '@/lib/trpc';

import { getStockColumns } from '../__columns';
import StockSummaryMetrics from '../components/StockSummaryMetrics';
import FilterStocksDialog from './FilterStocksDialog';
import StockListLoaderItem from './StockListLoaderItem';
import StockListRowActions from './StockListRowActions';
import StockOrders from './StockOrders';
import { useStockListState } from './useStockListState';

const StockList: React.FC = () => {
  const trpc = useTRPC();
  const [filterOpen, setFilterOpen] = useState<boolean>(false);

  const {
    activeFilters,
    applyFilters,
    hasFilters,
    onFilterVendor,
    onSearch,
    pagination,
    queryInput,
    searchInput,
    setPagination,
    setSorting,
    sorting,
  } = useStockListState();

  const {
    data: stocksData,
    isLoading,
    isError,
  } = useQuery(trpc.stocks.getStocks.queryOptions(queryInput));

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
            onSearch={onSearch}
            onFilter={() => setFilterOpen(true)}
            hasFilters={hasFilters}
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
                <StockListRowActions
                  stock={stock}
                  onFilterVendor={onFilterVendor}
                />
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
        applyFilters={applyFilters}
        defaultFilters={activeFilters}
      />
    </div>
  );
};

export default StockList;
