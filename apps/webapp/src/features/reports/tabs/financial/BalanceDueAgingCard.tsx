import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import CompactValue from '@/components/CompactValue';

import {
  formatCompactAxisCurrency,
  formatReportMoney,
  lookupText,
} from '../../__helpers';
import type { FinancialReportData } from '../../__types';
import ReportTooltip from '../../components/ReportTooltip';

const AGING_COLORS = {
  '0_30': '#4258EB',
  '31_60': '#F59E0B',
  '61_90': '#F97316',
  '90_PLUS': '#BE123C',
} as const;

type Props = {
  data?: FinancialReportData;
  isLoading: boolean;
};

const BalanceDueAgingCard: React.FC<Props> = ({ data, isLoading }) => {
  const buckets = data?.agingBuckets ?? [];
  const totalBalanceDue = data?.summary.totalBalanceDue ?? 0;

  return (
    <Card className="lg:col-span-2 gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="flex flex-row items-start justify-between gap-2 p-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Balance due aging (A/R)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Unpaid patient bills grouped by days outstanding (as of today)
          </p>
        </div>
        {!isLoading && (
          <span className="shrink-0 text-xs font-medium text-slate-600 tabular-nums">
            {data?.summary.totalUnpaidBillsCount ?? 0} open
          </span>
        )}
      </CardHeader>

      <CardContent className="p-0 space-y-4">
        {isLoading ? (
          <Skeleton className="h-[220px] w-full rounded-lg" />
        ) : totalBalanceDue === 0 ? (
          <div className="flex h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 px-4 text-center">
            <p className="text-sm font-medium text-slate-900">
              All patient bills are settled
            </p>
            <p className="mt-1 text-xs text-slate-600">
              There is no unpaid balance due across any aging bracket right now.
            </p>
          </div>
        ) : (
          <>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={buckets}
                  margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#E5E7EB"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    tickFormatter={(value) =>
                      formatCompactAxisCurrency(Number(value))
                    }
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.14)' }}
                    content={
                      <ReportTooltip
                        formatValue={(value) => formatReportMoney(value, true)}
                      />
                    }
                  />
                  <Bar
                    dataKey="amount"
                    name="Unpaid balance"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                    isAnimationActive={false}
                  >
                    {buckets.map((bucket) => (
                      <Cell
                        key={bucket.key}
                        fill={lookupText(AGING_COLORS, bucket.key, '#4258EB')}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-gray-200 pt-3 sm:grid-cols-4">
              {buckets.map((bucket) => (
                <div key={bucket.key} className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-600">
                    {bucket.label}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                    <CompactValue value={bucket.amount} format="currency" />
                  </p>
                  <p className="text-[11px] text-slate-600 tabular-nums">
                    {bucket.count} {bucket.count === 1 ? 'bill' : 'bills'} (
                    {bucket.sharePercent.toFixed(0)}%)
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default BalanceDueAgingCard;
