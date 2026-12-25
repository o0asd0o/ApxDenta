'use client';

import { Button } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import type { PaginationState } from '@/components/__types';
import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { SearchInput } from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { useRefreshExpenses } from '../__common/queries';
import type {
  ExpenseCategoryOption,
  ExpenseVendorOption,
  RecurringExpenseRow,
} from '../__types';
import ExpenseListLoaderItem from '../components/ExpenseListLoaderItem';
import { getRecurringExpenseColumns } from './__columns';
import RecurringRowActions from './RecurringRowActions';
import SaveRecurringExpenseSheet from './SaveRecurringExpenseSheet';

type SaveRecurringState =
  | { mode: 'create' }
  | { mode: 'edit'; rule: RecurringExpenseRow };

type Props = {
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  canCreate: boolean;
  canUpdate: boolean;
};

const RecurringExpensesTab: React.FC<Props> = ({
  categories,
  vendors,
  canCreate,
  canUpdate,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [saving, setSaving] = useState<SaveRecurringState>();

  const { data, isLoading, isError } = useQuery(
    trpc.expenses.getRecurringExpenses.queryOptions({
      search: debouncedSearch || undefined,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  const toggleMutation = useMutation(
    trpc.expenses.toggleRecurringExpenseStatus.mutationOptions({
      onSuccess: async (_, variables) => {
        await refresh();
        toast.success(
          variables.status === 'PAUSED'
            ? 'Recurring schedule paused'
            : 'Recurring schedule resumed',
        );
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const generateNowMutation = useMutation(
    trpc.expenses.generateRecurringExpenseNow.mutationOptions({
      onSuccess: async (result) => {
        await refresh();
        toast.success(
          result.data.generated
            ? 'Unpaid expense generated'
            : 'Expense for this cycle already existed',
        );
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const deleteMutation = useMutation(
    trpc.expenses.deleteRecurringExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Recurring schedule deleted');
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const handleDelete = (rule: RecurringExpenseRow) => {
    if (
      !window.confirm(
        `Delete recurring schedule "${rule.title}"? Previously generated expenses will remain in your history.`,
      )
    ) {
      return;
    }

    deleteMutation.mutate({ id: rule.id });
  };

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
          aria-label="Search recurring expenses"
          placeholder="Search description, category or vendor"
        />
        {canCreate && (
          <Button onClick={() => setSaving({ mode: 'create' })}>
            <Plus className="mr-1.5 size-4" />
            New Recurring
          </Button>
        )}
      </div>

      <DataTable
        data={data?.data ?? []}
        variant="inventory"
        emptyMessage={
          isError
            ? 'Unable to load recurring expenses.'
            : 'No recurring expense schedules set up yet.'
        }
        loading={isLoading}
        columns={getRecurringExpenseColumns({
          renderActions: (rule) => (
            <RecurringRowActions
              rule={rule}
              canUpdate={canUpdate}
              onEdit={(item) => setSaving({ mode: 'edit', rule: item })}
              onGenerateNow={(item) =>
                generateNowMutation.mutate({ id: item.id })
              }
              onToggleStatus={(item, status) =>
                toggleMutation.mutate({ id: item.id, status })
              }
              onDelete={handleDelete}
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

      {saving && (
        <SaveRecurringExpenseSheet
          key={saving.mode === 'edit' ? saving.rule.id : 'create-recurring'}
          rule={saving.mode === 'edit' ? saving.rule : undefined}
          categories={categories}
          vendors={vendors}
          onClose={() => setSaving(undefined)}
        />
      )}
    </div>
  );
};

export default RecurringExpensesTab;
