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

import { getExpenseColumns } from '../__columns';
import { useRefreshExpenses } from '../__common/queries';
import { isExpenseOrderableField } from '../__helpers';
import type {
  ExpenseAccountOption,
  ExpenseCategoryOption,
  ExpenseFilterState,
  ExpenseRow,
  ExpenseVendorOption,
} from '../__types';
import ExpenseListLoaderItem from '../components/ExpenseListLoaderItem';
import ExpenseOverlays, { type SaveExpenseState } from './ExpenseOverlays';
import ExpenseRowActions from './ExpenseRowActions';

type Props = {
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  accounts: ExpenseAccountOption[];
  canCreate: boolean;
  canUpdate: boolean;
};

const ExpensesList: React.FC<Props> = ({
  categories,
  vendors,
  accounts,
  canCreate,
  canUpdate,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<ExpenseFilterState>({});
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewingId, setViewingId] = useState<string>();
  const [saving, setSaving] = useState<SaveExpenseState>();
  const [settling, setSettling] = useState<ExpenseRow | null>(null);

  const sort = sorting[0];

  const orderByField =
    sort && isExpenseOrderableField(sort.id) ? sort.id : null;

  const queryInput = {
    search: debouncedSearch || undefined,
    categoryIdIn: filters.categoryIdIn,
    statusIn: filters.statusIn,
    vendorId: filters.vendorId,
    page: pagination.current,
    perPage: pagination.pageSize,
  };

  const queryOptions = orderByField
    ? trpc.expenses.getExpenses.queryOptions({
        ...queryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      })
    : trpc.expenses.getExpenses.queryOptions(queryInput);

  const { data, isLoading, isError } = useQuery(queryOptions);

  const cancelMutation = useMutation(
    trpc.expenses.cancelExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Expense cancelled');
        setViewingId(undefined);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const handleCancel = (expense: ExpenseRow) => {
    if (!window.confirm(`Cancel expense ${expense.expenseNumber}?`)) return;
    cancelMutation.mutate({ id: expense.id });
  };

  return (
    <div className="flex flex-col gap-5">
      <InventoryToolbar
        value={searchInput}
        placeholder="Search #, description, category or vendor"
        onSearch={(value) => {
          setSearchInput(value);
          setPagination((prev) => ({ ...prev, current: 1 }));
        }}
        onFilter={() => setFilterOpen(true)}
        hasFilters={
          !!(
            filters.categoryIdIn?.length ||
            filters.statusIn?.length ||
            filters.vendorId
          )
        }
      >
        {canCreate && (
          <Button onClick={() => setSaving({ mode: 'create' })}>
            <Plus className="mr-1.5 size-4" />
            New Expense
          </Button>
        )}
      </InventoryToolbar>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError ? 'Unable to load expenses.' : 'No expenses recorded yet.'
        }
        sort={{ sorting, setSorting }}
        loading={isLoading}
        columns={getExpenseColumns({
          onView: (expense) => setViewingId(expense.id),
          renderActions: (expense) => (
            <ExpenseRowActions
              expense={expense}
              canUpdate={canUpdate}
              onView={(item) => setViewingId(item.id)}
              onEdit={(item) => setSaving({ mode: 'edit', expense: item })}
              onPay={(item) => setSettling(item)}
              onCancel={handleCancel}
            />
          ),
        })}
        LoaderRow={ExpenseListLoaderItem}
        loaderCount={pagination.pageSize}
      />

      {!!data?.count && !isLoading && (
        <Paginate
          listCount={data.count}
          pagination={{ state: pagination, setState: setPagination }}
        />
      )}

      <ExpenseOverlays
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
        categories={categories}
        vendors={vendors}
        accounts={accounts}
        canUpdate={canUpdate}
        onPay={(item) => setSettling(item)}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default ExpensesList;
