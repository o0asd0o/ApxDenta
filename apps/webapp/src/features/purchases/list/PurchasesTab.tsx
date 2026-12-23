'use client';

import { Button } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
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

import { getPurchaseColumns } from '../__columns';
import { useRefreshPurchases } from '../__common/queries';
import { isPurchaseOrderableField } from '../__helpers';
import type {
  PurchaseAccountOption,
  PurchaseFilterState,
  PurchaseRow,
  PurchaseVendorOption,
  SettlementTarget,
} from '../__types';
import PurchaseListLoaderItem from '../components/PurchaseListLoaderItem';
import PurchaseOverlays, { type SavePurchaseState } from './PurchaseOverlays';
import PurchaseRowActions from './PurchaseRowActions';

type Props = {
  vendors: PurchaseVendorOption[];
  accounts: PurchaseAccountOption[];
  canCreate: boolean;
  canUpdate: boolean;
};

const PurchasesTab: React.FC<Props> = ({
  vendors,
  accounts,
  canCreate,
  canUpdate,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<PurchaseFilterState>({});
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewingId, setViewingId] = useState<string>();
  const [saving, setSaving] = useState<SavePurchaseState>();
  const [settling, setSettling] = useState<SettlementTarget | null>(null);

  const sort = sorting[0];

  const orderByField =
    sort && isPurchaseOrderableField(sort.id) ? sort.id : null;

  const queryInput = {
    search: debouncedSearch || undefined,
    categoryIn: filters.categoryIn,
    statusIn: filters.statusIn,
    vendorId: filters.vendorId,
    page: pagination.current,
    perPage: pagination.pageSize,
  };

  const queryOptions = orderByField
    ? trpc.purchases.getPurchases.queryOptions({
        ...queryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      })
    : trpc.purchases.getPurchases.queryOptions(queryInput);

  const { data, isLoading, isError } = useQuery(queryOptions);

  const cancelMutation = useMutation(
    trpc.purchases.cancelPurchase.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Purchase cancelled');
        setViewingId(undefined);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const handleCancel = (purchase: PurchaseRow) => {
    if (!window.confirm(`Cancel purchase ${purchase.purchaseNumber}?`)) return;
    cancelMutation.mutate({ id: purchase.id });
  };

  const openPayDialog = (purchase: PurchaseRow) => {
    setSettling({
      kind: 'purchase',
      id: purchase.id,
      referenceNumber: purchase.purchaseNumber,
      title: purchase.title,
      amount: Number(purchase.amount),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <InventoryToolbar
        value={searchInput}
        placeholder="Search #, title or vendor"
        onSearch={(value) => {
          setSearchInput(value);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        onFilter={() => setFilterOpen(true)}
        hasFilters={
          !!(
            filters.categoryIn?.length ||
            filters.statusIn?.length ||
            filters.vendorId
          )
        }
      >
        {canCreate && (
          <Button onClick={() => setSaving({ mode: 'create' })}>
            <Plus className="mr-1.5 size-4" />
            New Purchase
          </Button>
        )}
      </InventoryToolbar>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError ? 'Unable to load purchases.' : 'No purchases recorded yet.'
        }
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getPurchaseColumns({
          onView: (purchase) => setViewingId(purchase.id),
          renderActions: (purchase) => (
            <PurchaseRowActions
              purchase={purchase}
              canUpdate={canUpdate}
              onView={(item) => setViewingId(item.id)}
              onEdit={(item) => setSaving({ mode: 'edit', purchase: item })}
              onPay={openPayDialog}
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

      <PurchaseOverlays
        filterOpen={filterOpen}
        setFilterOpen={setFilterOpen}
        filters={filters}
        onApplyFilters={(next) => {
          setFilters(next);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        viewingId={viewingId}
        setViewingId={setViewingId}
        saving={saving}
        setSaving={setSaving}
        settling={settling}
        setSettling={setSettling}
        vendors={vendors}
        accounts={accounts}
        canUpdate={canUpdate}
        onPay={openPayDialog}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default PurchasesTab;
