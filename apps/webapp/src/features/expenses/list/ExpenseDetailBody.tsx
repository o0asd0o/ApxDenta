'use client';

import { Building2, ExternalLink, Paperclip, Repeat } from 'lucide-react';
import type React from 'react';

import { assetFileUrl } from '@/components/inventory/asset-file-url';

import {
  formatExpenseCurrency,
  formatExpenseDate,
  formatRecurringCadence,
} from '../__helpers';
import type { ExpenseRow } from '../__types';
import ExpenseStatusText from '../ExpenseStatusText';

type Props = {
  expense: ExpenseRow & { actorName: string | null };
};

const ExpenseDetailBody: React.FC<Props> = ({ expense }) => {
  return (
    <div className="space-y-5 text-sm">
      <div className="rounded-lg border bg-slate-50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-semibold text-foreground">
              {expense.title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: expense.categoryColor }}
                />
                {expense.categoryName}
              </span>
              {expense.recurringExpenseId && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                  <Repeat className="size-3" aria-hidden="true" />
                  {expense.recurringExpense
                    ? formatRecurringCadence(
                        expense.recurringExpense.frequency,
                        expense.recurringExpense.interval,
                      )
                    : 'Recurring'}
                </span>
              )}
            </div>
          </div>
          <ExpenseStatusText status={expense.status} />
        </div>
        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-bold tabular-nums text-foreground">
            {expense.amount !== null
              ? formatExpenseCurrency(expense.amount)
              : 'Amount TBD'}
          </p>
          {expense.isAmountEstimated && expense.status === 'UNPAID' && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Estimated
            </span>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Expense date
          </dt>
          <dd className="mt-1 font-medium">
            {formatExpenseDate(expense.expenseDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Invoice #
          </dt>
          <dd className="mt-1 font-medium">{expense.invoiceNumber || '—'}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Payee / Vendor
          </dt>
          <dd className="mt-1 flex items-center gap-1.5 font-medium">
            {expense.vendor ? (
              <>
                <Building2 className="size-3.5 text-muted-foreground" />
                <span>{expense.vendor.name}</span>
              </>
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Recorded by
          </dt>
          <dd className="mt-1 font-medium">{expense.actorName || '—'}</dd>
        </div>
      </dl>

      {expense.status === 'PAID' && (
        <div className="space-y-2 rounded-lg border border-teal-100 bg-teal-50/50 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            Settlement
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">Clinic account</span>
              <p className="mt-0.5 font-medium text-foreground">
                {expense.account?.name ?? '—'}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Paid on</span>
              <p className="mt-0.5 font-medium text-foreground">
                {formatExpenseDate(expense.paidAt)}
              </p>
            </div>
            {expense.paymentReference && (
              <div className="col-span-2">
                <span className="text-muted-foreground">Reference</span>
                <p className="mt-0.5 font-medium text-foreground">
                  {expense.paymentReference}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {expense.attachment && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Receipt / Statement attachment
          </p>
          <a
            href={assetFileUrl(expense.attachment.url)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium text-primary hover:bg-slate-50"
          >
            <Paperclip className="size-4" />
            <span className="max-w-56 truncate">{expense.attachment.name}</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      )}

      {expense.note && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Note</p>
          <p className="whitespace-pre-wrap rounded-md border bg-slate-50/60 p-3 text-sm text-foreground">
            {expense.note}
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpenseDetailBody;
