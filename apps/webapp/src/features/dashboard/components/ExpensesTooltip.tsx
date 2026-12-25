import React from 'react';

import { formatDashboardCurrency } from '../__helpers';

type PayloadItem = {
  payload?: {
    name: string;
    color: string;
    amount: number;
    percentage: number;
  };
};

type Props = {
  active?: boolean;
  payload?: PayloadItem[];
};

const ExpensesTooltip: React.FC<Props> = ({ active, payload }) => {
  const slice = payload?.[0]?.payload;

  if (!active || !slice) return null;

  return (
    <div className="min-w-[172px] rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-lg">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-1.5">
        <span
          className="size-2 rounded-full shrink-0"
          style={{ backgroundColor: slice.color }}
        />
        <span className="text-xs font-semibold text-gray-900">
          {slice.name}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-4 text-xs">
        <span className="whitespace-nowrap text-gray-500">
          {slice.percentage}% of spend
        </span>
        <span className="whitespace-nowrap font-semibold text-gray-900 tabular-nums">
          {formatDashboardCurrency(slice.amount, true)}
        </span>
      </div>
    </div>
  );
};

export default ExpensesTooltip;
