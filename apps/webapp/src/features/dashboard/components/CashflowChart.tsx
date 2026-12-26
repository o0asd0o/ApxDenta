import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { TrendingDown, TrendingUp } from 'lucide-react';
import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import CompactValue from '@/components/CompactValue';

import { formatCompactAxisCurrency, formatDeltaPercent } from '../__helpers';
import type { DashboardCashflow } from '../__types';
import CashflowTooltip from './CashflowTooltip';

type Props = {
  data?: DashboardCashflow;
  liquidBalance?: number;
  rangeLabel: string;
  isLoading: boolean;
  headerAction?: React.ReactNode;
};

const CHART_HEIGHT = 240;

const CashflowChart: React.FC<Props> = ({
  data,
  liquidBalance,
  rangeLabel,
  isLoading,
  headerAction,
}) => {
  const series = data?.series ?? [];

  const hasActivity = series.some(
    (point) => point.income !== 0 || point.expense !== 0,
  );

  const changePercent = data?.changePercent ?? null;
  const isPositiveChange = changePercent !== null && changePercent >= 0;

  return (
    <Card className="lg:col-span-2 gap-4 p-4">
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 pb-2 pl-1 pr-0">
        {headerAction ?? (
          <p className="text-sm font-semibold text-gray-900">Cashflow</p>
        )}
        {isLoading ? (
          <Skeleton className="h-4 w-36" />
        ) : (
          liquidBalance !== undefined && (
            <p className="text-xs text-gray-500">
              Accounts balance:{' '}
              <span className="font-medium text-gray-700">
                <CompactValue value={liquidBalance} format="currency" />
              </span>
            </p>
          )
        )}
      </CardHeader>
      <CardContent className="space-y-4 px-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">
              Net Cashflow
            </p>
            {isLoading ? (
              <Skeleton className="mt-1 h-9 w-36" />
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-3xl font-semibold text-gray-900 tabular-nums">
                  <CompactValue
                    value={data?.totalNetCashflow ?? 0}
                    format="currency"
                  />
                </span>
                {changePercent !== null && (
                  <span
                    className={
                      isPositiveChange
                        ? 'inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full'
                        : 'inline-flex items-center gap-1 text-xs font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full'
                    }
                  >
                    {isPositiveChange ? (
                      <TrendingUp className="size-3" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="size-3" aria-hidden="true" />
                    )}
                    {formatDeltaPercent(changePercent, 2)}
                  </span>
                )}
              </div>
            )}
          </div>
          <p className="text-xs text-gray-500">{rangeLabel}</p>
        </div>

        <div style={{ height: CHART_HEIGHT }}>
          {isLoading ? (
            <Skeleton className="h-full w-full rounded-md" />
          ) : !hasActivity ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-gray-200 text-sm text-gray-500">
              No cashflow recorded in this date range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <AreaChart
                data={series}
                margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="colorCashflow"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={20}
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
                  cursor={{ stroke: '#cbd5e1', strokeDasharray: '3 3' }}
                  content={<CashflowTooltip />}
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#colorCashflow)"
                  isAnimationActive={false}
                  dot={
                    series.length <= 12
                      ? { fill: '#3b82f6', strokeWidth: 0, r: 3 }
                      : false
                  }
                  activeDot={{ r: 5, fill: '#3b82f6' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CashflowChart;
