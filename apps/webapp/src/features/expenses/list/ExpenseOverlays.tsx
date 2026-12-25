'use client';

import type React from 'react';

import type {
  ExpenseAccountOption,
  ExpenseCategoryOption,
  ExpenseFilterState,
  ExpenseRow,
  ExpenseVendorOption,
} from '../__types';
import ExpenseDetailDrawer from './ExpenseDetailDrawer';
import FilterExpensesDialog from './FilterExpensesDialog';
import PayExpenseDialog from './PayExpenseDialog';
import SaveExpenseSheet from './SaveExpenseSheet';

export type SaveExpenseState =
  | { mode: 'create' }
  | { mode: 'edit'; expense: ExpenseRow };

type Props = {
  filterOpen: boolean;
  setFilterOpen: (open: boolean) => void;
  filters: ExpenseFilterState;
  onApplyFilters: (next: ExpenseFilterState) => void;
  viewingId?: string;
  setViewingId: (id?: string) => void;
  saving?: SaveExpenseState;
  setSaving: (next?: SaveExpenseState) => void;
  settling: ExpenseRow | null;
  setSettling: (next: ExpenseRow | null) => void;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  accounts: ExpenseAccountOption[];
  canUpdate: boolean;
  onPay: (expense: ExpenseRow) => void;
  onCancel: (expense: ExpenseRow) => void;
};

const ExpenseOverlays: React.FC<Props> = ({
  filterOpen,
  setFilterOpen,
  filters,
  onApplyFilters,
  viewingId,
  setViewingId,
  saving,
  setSaving,
  settling,
  setSettling,
  categories,
  vendors,
  accounts,
  canUpdate,
  onPay,
  onCancel,
}) => {
  return (
    <>
      <FilterExpensesDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        categories={categories}
        vendors={vendors}
        defaultFilters={filters}
        applyFilters={onApplyFilters}
      />

      {viewingId && (
        <ExpenseDetailDrawer
          expenseId={viewingId}
          canUpdate={canUpdate}
          onClose={() => setViewingId(undefined)}
          onEdit={(expense) => {
            setViewingId(undefined);
            setSaving({ mode: 'edit', expense });
          }}
          onPay={(expense) => {
            setViewingId(undefined);
            onPay(expense);
          }}
          onCancel={onCancel}
        />
      )}

      {saving && (
        <SaveExpenseSheet
          key={saving.mode === 'edit' ? saving.expense.id : 'create'}
          expense={saving.mode === 'edit' ? saving.expense : undefined}
          categories={categories}
          vendors={vendors}
          accounts={accounts}
          onClose={() => setSaving(undefined)}
        />
      )}

      <PayExpenseDialog
        expense={settling}
        accounts={accounts}
        onClose={() => setSettling(null)}
      />
    </>
  );
};

export default ExpenseOverlays;
