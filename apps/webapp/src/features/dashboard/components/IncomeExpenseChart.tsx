import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { TrendingDown, TrendingUp } from 'lucide-react';
import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  formatCompactAxisCurrency,
  formatDashboardCurrency,
} from '../__helpers';
import type { DashboardGranularity, DashboardIncomeExpense } from '../__types';
import IncomeExpenseTooltip from './IncomeExpenseTooltip';

const GRANULARITY_LABELS: Record<DashboardGranularity, string> = {
  day: 'Daily',
  week: 'Weekly',
  month: 'Monthly',
  year: 'Yearly',
};

type Props = {
  data?: DashboardIncomeExpense;
  granularity?: DashboardGranularity;
  isLoading: boolean;
};

const IncomeExpenseChart: React.FC<Props> = ({
  data,
  granularity,
  isLoading,
}) => {
  const series = data?.series ?? [];
  const totalIncome = data?.totalIncome ?? 0;
  const totalExpense = data?.totalExpense ?? 0;
  const incomeChange = data?.incomeChangePercent ?? null;
  const expenseChange = data?.expenseChangePercent ?? null;
  const hasActivity = totalIncome > 0 || totalExpense > 0;
  const isDenseSeries = series.length > 12;
  const granularityLabel = granularity ? GRANULARITY_LABELS[granularity] : null;

  return (
    <Card className="gap-4 p-4 h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">Income & Expense</p>
        {granularityLabel && !isLoading && (
          <span className="text-xs font-medium text-gray-500">
            {granularityLabel}
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-4 px-0 @container">
        <div className="flex flex-col @[270px]:items-center @[270px]:flex-row items-baseline w-full justify-between gap-4 @[270px]:gap-2 px-2">
          <div className="flex items-start gap-2 flex-col">
            <div className="relative flex pl-5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 absolute left-0 top-1.5" />
              <span className="text-xs text-gray-500 font-semibold uppercase">
                Total Income
              </span>
            </div>
            {isLoading ? (
              <Skeleton className="ml-5 h-5 w-24" />
            ) : (
              <div className="flex items-center gap-1.5 pl-5">
                <span className="text-sm font-semibold text-gray-900 tabular-nums">
                  {formatDashboardCurrency(totalIncome)}
                </span>
                {incomeChange !== null && (
                  <span
                    className={
                      incomeChange >= 0
                        ? 'inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700'
                        : 'inline-flex items-center gap-0.5 text-xs font-medium text-rose-600'
                    }
                  >
                    {incomeChange >= 0 ? (
                      <TrendingUp className="size-3" />
                    ) : (
                      <TrendingDown className="size-3" />
                    )}
                    {Math.abs(incomeChange).toFixed(2)}%
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 flex-col">
            <div className="relative flex pl-5">
              <span className="w-3 h-1 rounded-full bg-amber-500 absolute left-0 top-1.5" />
              <span className="text-xs text-gray-500 font-semibold uppercase">
                Total Expenses
              </span>
            </div>
            {isLoading ? (
              <Skeleton className="ml-5 h-5 w-24" />
            ) : (
              <div className="flex items-center gap-1.5 pl-5">
                <span className="text-sm font-semibold text-gray-900 tabular-nums">
                  {formatDashboardCurrency(totalExpense)}
                </span>
                {expenseChange !== null && (
                  <span
                    className={
                      expenseChange <= 0
                        ? 'inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700'
                        : 'inline-flex items-center gap-0.5 text-xs font-medium text-rose-600'
                    }
                  >
                    {expenseChange >= 0 ? (
                      <TrendingUp className="size-3" />
                    ) : (
                      <TrendingDown className="size-3" />
                    )}
                    {Math.abs(expenseChange).toFixed(2)}%
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="h-[220px]">
          {isLoading ? (
            <Skeleton className="h-full w-full rounded-md" />
          ) : !hasActivity ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-gray-200 px-4 text-center text-sm text-gray-500">
              No income or expenses recorded in this date range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 10, right: 10, left: 4, bottom: 0 }}
                barGap={isDenseSeries ? 2 : 4}
                barCategoryGap={isDenseSeries ? '16%' : '22%'}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#f0f0f0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  tickFormatter={(value) =>
                    formatCompactAxisCurrency(Number(value))
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.14)', radius: 6 }}
                  content={<IncomeExpenseTooltip />}
                />
                <Bar
                  dataKey="income"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                  name="Income"
                />
                <Bar
                  dataKey="expense"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                  name="Expense"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default IncomeExpenseChart;
