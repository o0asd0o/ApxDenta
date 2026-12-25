'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Building2 } from 'lucide-react';
import type React from 'react';

import {
  formatExpenseCurrency,
  formatExpenseDate,
  formatRecurringCadence,
} from '../__helpers';
import type { RecurringExpenseRow } from '../__types';
import RecurringStatusBadge from './RecurringStatusBadge';

export const getRecurringExpenseColumns = ({
  renderActions,
}: {
  renderActions: (rule: RecurringExpenseRow) => React.ReactNode;
}): ColumnDef<RecurringExpenseRow>[] => [
  {
    accessorKey: 'title',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Description</span>
    ),
    cell: ({ row }) => {
      const rule = row.original;

      return (
        <div className="min-w-44">
          <div className="truncate text-[13px] font-medium text-foreground">
            {rule.title}
          </div>
          {rule.vendor && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Building2 className="size-3" />
              <span className="max-w-40 truncate">{rule.vendor.name}</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'categoryName',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Category</span>
    ),
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
        <span
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: row.original.categoryColor }}
        />
        <span className="max-w-36 truncate">{row.original.categoryName}</span>
      </span>
    ),
  },
  {
    accessorKey: 'frequency',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Schedule</span>
    ),
    cell: ({ row }) => {
      const rule = row.original;

      return (
        <div className="text-[13px]">
          <div className="font-medium text-foreground">
            {formatRecurringCadence(rule.frequency, rule.interval)}
          </div>
          <div className="text-xs text-muted-foreground">
            {rule.generateDaysBefore > 0
              ? `Creates ${rule.generateDaysBefore}d before due`
              : 'Creates on due date'}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'nextDueDate',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Next Due</span>
    ),
    cell: ({ row }) => {
      const rule = row.original;

      return (
        <div className="text-[13px]">
          <div className="text-foreground">
            {rule.status === 'COMPLETED'
              ? '—'
              : formatExpenseDate(rule.nextDueDate)}
          </div>
          {rule.endDate && (
            <div className="text-xs text-muted-foreground">
              Ends {formatExpenseDate(rule.endDate)}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'amount',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Amount</span>
    ),
    cell: ({ row }) => {
      const rule = row.original;

      if (rule.amountMode === 'FIXED') {
        return (
          <div className="text-[13px]">
            <div className="font-medium tabular-nums text-foreground">
              {formatExpenseCurrency(rule.amount)}
            </div>
            <div className="text-xs text-muted-foreground">Fixed</div>
          </div>
        );
      }

      return (
        <div className="text-[13px]">
          <div className="font-medium tabular-nums text-foreground">
            {rule.amount !== null
              ? formatExpenseCurrency(rule.amount)
              : 'Variable'}
          </div>
          <div className="text-xs text-amber-700">
            {rule.amount !== null ? 'Estimated' : 'Enter per bill'}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Status</span>
    ),
    cell: ({ row }) => <RecurringStatusBadge status={row.original.status} />,
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];
