'use client';

import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';
import Paginate from '@/components/Paginate';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { getEquipmentPurchaseColumns } from '../__columns';
import type {
  EquipmentFilterState,
  EquipmentPurchaseRow,
  PurchaseAccountOption,
  PurchaseVendorOption,
  SettlementTarget,
} from '../__types';
import PurchaseListLoaderItem from '../components/PurchaseListLoaderItem';
import EquipmentRowActions from './EquipmentRowActions';
import FilterEquipmentDialog from './FilterEquipmentDialog';
import PayPurchaseDialog from './PayPurchaseDialog';

const ORDERABLE_FIELDS = [
  'name',
  'category',
  'vendor',
  'purchaseDate',
  'totalCost',
  'createdAt',
] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

type Props = {
  vendors: PurchaseVendorOption[];
  accounts: PurchaseAccountOption[];
  canUpdate: boolean;
};

const EquipmentPurchasesTab: React.FC<Props> = ({
  vendors,
  accounts,
  canUpdate,
}) => {
  const trpc = useTRPC();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<EquipmentFilterState>({
    paymentState: 'ALL',
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [settling, setSettling] = useState<SettlementTarget | null>(null);

  const sort = sorting[0];
  const orderByField = sort && isOrderableField(sort.id) ? sort.id : null;

  const queryInput = {
    search: debouncedSearch || undefined,
    categoryIn: filters.categoryIn,
    paymentState: filters.paymentState,
    vendorId: filters.vendorId,
    page: pagination.current,
    perPage: pagination.pageSize,
  };

  const queryOptions = orderByField
    ? trpc.purchases.getEquipmentPurchases.queryOptions({
        ...queryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      })
    : trpc.purchases.getEquipmentPurchases.queryOptions(queryInput);

  const { data, isLoading, isError } = useQuery(queryOptions);

  const handlePay = (item: EquipmentPurchaseRow) => {
    setSettling({
      kind: 'equipment',
      id: item.id,
      referenceNumber: item.sku,
      title: item.name,
      amount: Number(item.totalCost ?? 0),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <InventoryToolbar
        value={searchInput}
        placeholder="Search equipment, SKU or invoice"
        onSearch={(value) => {
          setSearchInput(value);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        onFilter={() => setFilterOpen(true)}
        hasFilters={
          !!(
            filters.categoryIn?.length ||
            filters.vendorId ||
            filters.paymentState !== 'ALL'
          )
        }
      >
        <Button asChild>
          <Link to="/peripherals/inventory/new">
            <Plus className="mr-1.5 size-4" />
            Add Equipment
          </Link>
        </Button>
      </InventoryToolbar>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError
            ? 'Unable to load equipment purchases.'
            : 'No equipment purchases recorded.'
        }
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getEquipmentPurchaseColumns({
          renderActions: (item) => (
            <EquipmentRowActions
              item={item}
              canUpdate={canUpdate}
              onPay={handlePay}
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

      <FilterEquipmentDialog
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

export default EquipmentPurchasesTab;
