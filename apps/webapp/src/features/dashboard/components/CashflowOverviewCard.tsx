import { cn } from '@repo/ui/lib/utils';
import type React from 'react';
import { useState } from 'react';

import type {
  DashboardCashflow,
  DashboardGranularity,
  DashboardIncomeExpense,
} from '../__types';
import CashflowChart from './CashflowChart';
import IncomeExpenseChart from './IncomeExpenseChart';

type ChartView = 'cashflow' | 'income-expense';

type Props = {
  cashflow?: DashboardCashflow;
  incomeExpense?: DashboardIncomeExpense;
  granularity?: DashboardGranularity;
  liquidBalance?: number;
  rangeLabel: string;
  isLoading: boolean;
};

const CashflowOverviewCard: React.FC<Props> = ({
  cashflow,
  incomeExpense,
  granularity,
  liquidBalance,
  rangeLabel,
  isLoading,
}) => {
  const [view, setView] = useState<ChartView>('cashflow');

  const viewToggle = (
    <div
      role="group"
      aria-label="Cashflow chart view"
      className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5"
    >
      <button
        type="button"
        aria-pressed={view === 'cashflow'}
        onClick={() => setView('cashflow')}
        className={cn(
          'min-h-11 sm:min-h-7 rounded-md px-2.5 text-xs font-medium transition-colors',
          view === 'cashflow'
            ? 'bg-white text-gray-900 shadow-xs'
            : 'text-gray-600 hover:text-gray-900',
        )}
      >
        Cashflow
      </button>
      <button
        type="button"
        aria-pressed={view === 'income-expense'}
        onClick={() => setView('income-expense')}
        className={cn(
          'min-h-11 sm:min-h-7 rounded-md px-2.5 text-xs font-medium transition-colors',
          view === 'income-expense'
            ? 'bg-white text-gray-900 shadow-xs'
            : 'text-gray-600 hover:text-gray-900',
        )}
      >
        Income & Expense
      </button>
    </div>
  );

  if (view === 'income-expense') {
    return (
      <div className="lg:col-span-2">
        <IncomeExpenseChart
          data={incomeExpense}
          granularity={granularity}
          isLoading={isLoading}
          headerAction={viewToggle}
        />
      </div>
    );
  }

  return (
    <CashflowChart
      data={cashflow}
      liquidBalance={liquidBalance}
      rangeLabel={rangeLabel}
      isLoading={isLoading}
      headerAction={viewToggle}
    />
  );
};

export default CashflowOverviewCard;
