import { ReceiptText } from 'lucide-react';
import type React from 'react';

import SummaryBreakdown from '@/components/SummaryBreakdown';

import {
  formatExpenseCurrency,
  formatWholeExpenseCurrency,
} from '../__helpers';
import type { ExpenseSummaryData } from '../__types';

type Props = {
  summary?: ExpenseSummaryData;
  loading: boolean;
  error: boolean;
};

const ExpenseSummaryMetrics: React.FC<Props> = ({
  summary,
  loading,
  error,
}) => {
  if (error) {
    return (
      <p role="alert" className="px-6 py-10 text-sm text-destructive">
        Unable to load expense totals.
      </p>
    );
  }

  const totalRecords = summary?.totalRecords ?? 0;

  return (
    <section
      aria-label="Expenses summary"
      aria-busy={loading}
      className="flex flex-wrap items-center gap-x-8 gap-y-5 px-5 pt-8 pb-6 sm:px-6"
    >
      <div className="flex items-start gap-3 sm:border-r sm:pr-8">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eff1fc] text-primary">
          <ReceiptText className="size-[20px]" />
        </span>
        <div>
          <h2 className="text-xs font-semibold uppercase text-muted-foreground">
            Total expenses
          </h2>
          <p className="mt-2 text-[28px] leading-9 font-semibold tracking-tight tabular-nums">
            {loading
              ? '—'
              : formatWholeExpenseCurrency(summary?.totalExpenses ?? 0)}
          </p>
          {!loading && summary && (
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-medium text-teal-700">
                {formatExpenseCurrency(summary.paidExpenses)} paid
              </span>
              {' · '}
              <span className="font-medium text-amber-700">
                {formatExpenseCurrency(summary.unpaidExpenses)} unpaid
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <strong className="text-[21px] leading-6 font-semibold text-foreground">
            {loading ? '—' : totalRecords.toLocaleString()}
          </strong>
          <span>record{totalRecords !== 1 && 's'}</span>
        </div>
        <SummaryBreakdown
          loading={loading}
          segments={[
            {
              label: 'Paid',
              count: summary?.paidCount ?? 0,
              color: 'bg-[#10c4c5]',
            },
            {
              label: 'Unpaid',
              count: summary?.unpaidCount ?? 0,
              color: 'bg-[#ee9c30]',
            },
          ]}
        />
      </div>
    </section>
  );
};

export default ExpenseSummaryMetrics;
