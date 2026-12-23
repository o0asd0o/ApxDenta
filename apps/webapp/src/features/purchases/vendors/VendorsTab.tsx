'use client';

import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { SearchInput } from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { getVendorColumns } from '../__columns';
import type { VendorRow } from '../__types';
import PurchaseListLoaderItem from '../components/PurchaseListLoaderItem';
import DeleteVendorDialog from './DeleteVendorDialog';
import SaveVendorSheet from './SaveVendorSheet';
import VendorRowActions from './VendorRowActions';

const ORDERABLE_FIELDS = [
  'name',
  'shortName',
  'contactPerson',
  'createdAt',
] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

type Props = {
  canCreate: boolean;
  canUpdate: boolean;
};

const VendorsTab: React.FC<Props> = ({ canCreate, canUpdate }) => {
  const trpc = useTRPC();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);

  const [saving, setSaving] = useState<
    { mode: 'create' } | { mode: 'edit'; vendor: VendorRow }
  >();

  const [deleting, setDeleting] = useState<VendorRow | null>(null);

  const sort = sorting[0];
  const orderByField = sort && isOrderableField(sort.id) ? sort.id : null;

  const queryInput = {
    search: debouncedSearch || undefined,
    page: pagination.current,
    perPage: pagination.pageSize,
  };

  const queryOptions = orderByField
    ? trpc.purchases.getVendors.queryOptions({
        ...queryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      })
    : trpc.purchases.getVendors.queryOptions(queryInput);

  const { data, isLoading, isError } = useQuery(queryOptions);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          className="sm:max-w-[280px]"
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          aria-label="Search vendors"
          placeholder="Search name, contact or email"
        />
        {canCreate && (
          <Button onClick={() => setSaving({ mode: 'create' })}>
            <Plus className="mr-1.5 size-4" />
            New Vendor
          </Button>
        )}
      </div>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError ? 'Unable to load vendors.' : 'No vendors added yet.'
        }
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getVendorColumns({
          renderActions: (vendor) => (
            <VendorRowActions
              vendor={vendor}
              canUpdate={canUpdate}
              onEdit={(item) => setSaving({ mode: 'edit', vendor: item })}
              onDelete={setDeleting}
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

      {saving && (
        <SaveVendorSheet
          key={saving.mode === 'edit' ? saving.vendor.id : 'create'}
          vendor={saving.mode === 'edit' ? saving.vendor : undefined}
          onClose={() => setSaving(undefined)}
        />
      )}

      <DeleteVendorDialog vendor={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
};

export default VendorsTab;
