import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import CompactValue from '@/components/CompactValue';

import { lookupExpenseCategoryMeta } from '../__helpers';
import type { DashboardExpenses } from '../__types';
import ExpensesTooltip from './ExpensesTooltip';

type Props = {
  data?: DashboardExpenses;
  isLoading: boolean;
};

const ExpensesChart: React.FC<Props> = ({ data, isLoading }) => {
  const totalExpense = data?.totalExpense ?? 0;

  const slices = (data?.breakdown ?? []).map((entry) => {
    const fallbackMeta = lookupExpenseCategoryMeta(entry.category);

    return {
      category: entry.category,
      name: entry.label || fallbackMeta?.label || entry.category,
      color: entry.color || fallbackMeta?.color || '#64748b',
      amount: entry.amount,
      percentage: entry.percentage,
    };
  });

  const topExpenses = slices.slice(0, 4);

  return (
    <Card className="lg:col-span-1 gap-4 p-4">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">Expenses</p>
      </CardHeader>
      <CardContent className="space-y-4 px-0 @container">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="size-[140px] rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-5/6" />
                <Skeleton className="h-3.5 w-4/6" />
                <Skeleton className="h-3.5 w-3/6" />
              </div>
            </div>
            <div className="pt-2 border-t grid grid-cols-2 gap-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : slices.length === 0 ? (
          <div className="flex h-[260px] items-center justify-center rounded-md border border-dashed border-gray-200 px-4 text-center text-sm text-gray-500">
            No expenses recorded in this date range.
          </div>
        ) : (
          <>
            <div className="flex flex-col @[300px]:flex-row items-center gap-4">
              <div className="relative w-[140px] h-[140px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={2}
                      dataKey="amount"
                      isAnimationActive={false}
                    >
                      {slices.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={<ExpensesTooltip />}
                      wrapperStyle={{ zIndex: 20 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center px-2 text-center">
                  <p className="text-[10px] text-gray-500">Total Expense</p>
                  <p className="pointer-events-auto text-sm font-semibold text-gray-900 tabular-nums">
                    <CompactValue value={totalExpense} format="currency" />
                  </p>
                </div>
              </div>

              <div className="w-full @[300px]:flex-1 space-y-1.5">
                {slices.slice(0, 6).map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-gray-600 truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-gray-900 font-medium tabular-nums shrink-0">
                      {item.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t">
              <p className="text-xs text-gray-500 uppercase font-semibold mb-3">
                Top Expense
              </p>
              <div className="grid grid-cols-2 gap-3">
                {topExpenses.map((expense) => (
                  <div
                    key={expense.category}
                    className="flex items-center gap-2 min-w-0"
                  >
                    <span
                      className="w-1 h-8 rounded-full shrink-0"
                      style={{ backgroundColor: expense.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500 truncate">
                        {expense.name}
                      </p>
                      <p className="text-sm font-semibold text-gray-900 tabular-nums truncate">
                        <CompactValue
                          value={expense.amount}
                          format="currency"
                        />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ExpensesChart;
