'use client';

import { Button } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2, Paperclip } from 'lucide-react';
import type React from 'react';

import {
  EXPENSE_CATEGORY_LABELS,
  formatExpenseCurrency,
  formatExpenseDate,
} from './__helpers';
import type { ExpenseRow } from './__types';
import ExpenseStatusText from './ExpenseStatusText';

const sortableHeaderClassName =
  'h-auto gap-1 p-0 text-xs uppercase text-slate-500 hover:bg-transparent hover:text-foreground';

export const getExpenseColumns = ({
  onView,
  renderActions,
}: {
  onView: (expense: ExpenseRow) => void;
  renderActions: (expense: ExpenseRow) => React.ReactNode;
}): ColumnDef<ExpenseRow>[] => [
  {
    accessorKey: 'expenseNumber',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Expense #
      </Button>
    ),
    cell: ({ row }) => (
      <button
        type="button"
        onClick={() => onView(row.original)}
        className="cursor-pointer text-left text-[13px] font-medium text-primary hover:underline"
      >
        {row.original.expenseNumber}
      </button>
    ),
  },
  {
    accessorKey: 'title',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Description
      </Button>
    ),
    cell: ({ row }) => {
      const expense = row.original;

      return (
        <div className="min-w-44">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium text-foreground">
              {expense.title}
            </span>
            {expense.attachment && (
              <Paperclip
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-label="Has receipt attachment"
              />
            )}
          </div>
          {expense.vendor && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Building2 className="size-3" />
              <span className="max-w-40 truncate">{expense.vendor.name}</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Category
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-foreground">
        {EXPENSE_CATEGORY_LABELS[row.original.category]}
      </span>
    ),
  },
  {
    accessorKey: 'expenseDate',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Date / Invoice
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-[13px]">
        <div className="text-foreground">
          {formatExpenseDate(row.original.expenseDate)}
        </div>
        {row.original.invoiceNumber && (
          <div className="text-xs text-muted-foreground">
            {row.original.invoiceNumber}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'status',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Status
      </Button>
    ),
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <ExpenseStatusText status={row.original.status} />
        {row.original.account && (
          <div className="max-w-36 truncate text-xs text-muted-foreground">
            {row.original.account.name}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'amount',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Amount
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] font-medium tabular-nums text-foreground">
        {formatExpenseCurrency(row.original.amount)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];
