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

import CompactValue from '@/components/CompactValue';

import { formatCompactAxisCurrency, formatDeltaPercent } from '../__helpers';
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
  headerAction?: React.ReactNode;
};

const CHART_HEIGHT = 220;

const IncomeExpenseChart: React.FC<Props> = ({
  data,
  granularity,
  isLoading,
  headerAction,
}) => {
  const series = data?.series ?? [];
  const totalIncome = data?.totalIncome ?? 0;
  const totalExpense = data?.totalExpense ?? 0;
  const incomeChange = data?.incomeChangePercent ?? null;
  const expenseChange = data?.expenseChangePercent ?? null;
  const hasActivity = totalIncome > 0 || totalExpense > 0;
  const isDenseSeries = series.length > 12;
  const granularityLabel = granularity ? GRANULARITY_LABELS[granularity] : null;

  const summaryItems = [
    {
      label: 'Total Income',
      dotClass: 'bg-emerald-500',
      amount: totalIncome,
      change: incomeChange,
      isPositive: incomeChange !== null && incomeChange >= 0,
    },
    {
      label: 'Total Expenses',
      dotClass: 'bg-amber-500',
      amount: totalExpense,
      change: expenseChange,
      isPositive: expenseChange !== null && expenseChange <= 0,
    },
  ];

  return (
    <Card className="gap-4 p-4 h-full">
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 pb-2 pl-1 pr-0">
        {headerAction ?? (
          <p className="text-sm font-semibold text-gray-900">
            Income & Expense
          </p>
        )}
        {granularityLabel && !isLoading && (
          <span className="text-xs font-medium text-gray-500">
            {granularityLabel}
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-4 px-0 @container">
        <div className="flex flex-col @[320px]:items-center @[320px]:flex-row items-baseline w-full justify-between gap-3 @[320px]:gap-2 px-1">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-1.5 flex-col min-w-0"
            >
              <div className="relative flex pl-5">
                <span
                  className={`w-3 h-1 rounded-full ${item.dotClass} absolute left-0 top-1.5`}
                />
                <span className="text-xs text-gray-500 font-semibold uppercase">
                  {item.label}
                </span>
              </div>
              {isLoading ? (
                <Skeleton className="ml-5 h-5 w-24" />
              ) : (
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pl-5">
                  <span className="text-sm font-semibold text-gray-900 tabular-nums">
                    <CompactValue value={item.amount} format="currency" />
                  </span>
                  {item.change !== null && (
                    <span
                      className={
                        item.isPositive
                          ? 'inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700'
                          : 'inline-flex items-center gap-0.5 text-xs font-medium text-rose-600'
                      }
                    >
                      {item.change >= 0 ? (
                        <TrendingUp className="size-3" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="size-3" aria-hidden="true" />
                      )}
                      {formatDeltaPercent(item.change, 2)}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ height: CHART_HEIGHT }}>
          {isLoading ? (
            <Skeleton className="h-full w-full rounded-md" />
          ) : !hasActivity ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-gray-200 px-4 text-center text-sm text-gray-500">
              No income or expenses recorded in this date range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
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
