import React from 'react';

import { formatDashboardCurrency } from '../__helpers';

type PayloadItem = {
  payload?: {
    label: string;
    rangeLabel?: string;
    income: number;
    expense: number;
    net: number;
  };
};

type Props = {
  active?: boolean;
  label?: string;
  payload?: PayloadItem[];
};

const CashflowTooltip: React.FC<Props> = ({ active, label, payload }) => {
  const point = payload?.[0]?.payload;

  if (!active || !point) return null;

  return (
    <div className="min-w-[196px] rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="border-b border-gray-100 pb-1.5 text-xs font-semibold text-gray-900">
        {point.rangeLabel ?? label ?? point.label}
      </p>
      <div className="mt-2 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <span className="size-2 rounded-full bg-blue-500 shrink-0" />
            <span>Net Cashflow</span>
          </div>
          <span
            className={
              point.net >= 0
                ? 'font-semibold text-gray-900 tabular-nums'
                : 'font-semibold text-rose-600 tabular-nums'
            }
          >
            {formatDashboardCurrency(point.net, true)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-gray-500">
          <span>Income</span>
          <span className="font-medium text-emerald-700 tabular-nums">
            {formatDashboardCurrency(point.income, true)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-gray-500">
          <span>Expenses</span>
          <span className="font-medium text-amber-700 tabular-nums">
            {formatDashboardCurrency(point.expense, true)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CashflowTooltip;
