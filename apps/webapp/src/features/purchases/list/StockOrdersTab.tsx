'use client';

import { Button } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';
import Paginate from '@/components/Paginate';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { getPurchaseStockOrderColumns } from '../__columns';
import { useRefreshPurchases } from '../__common/queries';
import { isStockOrderOrderableField } from '../__helpers';
import type {
  PurchaseAccountOption,
  PurchaseStockOrderRow,
  PurchaseVendorOption,
  SettlementTarget,
  StockOrderFilterState,
} from '../__types';
import PurchaseListLoaderItem from '../components/PurchaseListLoaderItem';
import FilterStockOrdersDialog from './FilterStockOrdersDialog';
import PayPurchaseDialog from './PayPurchaseDialog';
import StockOrderRowActions from './StockOrderRowActions';

type Props = {
  vendors: PurchaseVendorOption[];
  accounts: PurchaseAccountOption[];
  canUpdate: boolean;
};

const StockOrdersTab: React.FC<Props> = ({ vendors, accounts, canUpdate }) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<StockOrderFilterState>({
    paymentState: 'ALL',
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [settling, setSettling] = useState<SettlementTarget | null>(null);

  const sort = sorting[0];

  const orderByField =
    sort && isStockOrderOrderableField(sort.id) ? sort.id : null;

  const queryInput = {
    search: debouncedSearch || undefined,
    statusIn: filters.statusIn,
    paymentState: filters.paymentState,
    vendorId: filters.vendorId,
    page: pagination.current,
    perPage: pagination.pageSize,
  };

  const queryOptions = orderByField
    ? trpc.purchases.getStockOrders.queryOptions({
        ...queryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      })
    : trpc.purchases.getStockOrders.queryOptions(queryInput);

  const { data, isLoading, isError } = useQuery(queryOptions);

  const markSent = useMutation(
    trpc.stocks.markStockOrderSent.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Order marked as sent');
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const cancelOrder = useMutation(
    trpc.stocks.cancelStockOrder.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Stock order cancelled');
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const handlePay = (order: PurchaseStockOrderRow) => {
    setSettling({
      kind: 'stockOrder',
      id: order.id,
      referenceNumber: order.orderNumber,
      title: order.vendor?.name ?? 'Stock order',
      amount: Number(order.totalAmount ?? 0),
    });
  };

  const handleCancel = (order: PurchaseStockOrderRow) => {
    if (!window.confirm(`Cancel stock order ${order.orderNumber}?`)) return;
    cancelOrder.mutate({ id: order.id, status: 'CANCELLED' });
  };

  return (
    <div className="flex flex-col gap-5">
      <InventoryToolbar
        value={searchInput}
        placeholder="Search order #, vendor or note"
        onSearch={(value) => {
          setSearchInput(value);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        onFilter={() => setFilterOpen(true)}
        hasFilters={
          !!(
            filters.statusIn?.length ||
            filters.vendorId ||
            filters.paymentState !== 'ALL'
          )
        }
      >
        <Button asChild>
          <Link to="/stocks/orders/new">
            <Plus className="mr-1.5 size-4" />
            Order Stock
          </Link>
        </Button>
      </InventoryToolbar>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError ? 'Unable to load stock orders.' : 'No stock orders yet.'
        }
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getPurchaseStockOrderColumns({
          renderActions: (order) => (
            <StockOrderRowActions
              order={order}
              canUpdate={canUpdate}
              onPay={handlePay}
              onMarkSent={(item) =>
                markSent.mutate({ id: item.id, status: 'SENT' })
              }
              onCancel={handleCancel}
            />
          ),
        })}
        LoaderRow={PurchaseListLoaderItem}
        loaderCount={pagination.pageSize}
      />

      {!!data?.count && !isLoading && (
        <Paginate
          listCount={data.count}
          pagination={{ state: pagination, setState: setPagination }}
        />
      )}

      <FilterStockOrdersDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        vendors={vendors}
        defaultFilters={filters}
        applyFilters={(next) => {
          setFilters(next);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
      />

      <PayPurchaseDialog
        target={settling}
        accounts={accounts}
        onClose={() => setSettling(null)}
      />
    </div>
  );
};

export default StockOrdersTab;
