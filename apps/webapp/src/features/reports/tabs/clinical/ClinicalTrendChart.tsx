import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { ClinicalReportData } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportTooltip from '../../components/ReportTooltip';

const GRANULARITY_LABELS: Record<ClinicalReportData['granularity'], string> = {
  day: 'Daily',
  week: 'Weekly',
  month: 'Monthly',
  year: 'Yearly',
};

type Props = {
  data?: ClinicalReportData;
  isLoading: boolean;
  onResetRange?: () => void;
};

const CHART_HEIGHT = 250;

const ClinicalTrendChart: React.FC<Props> = ({
  data,
  isLoading,
  onResetRange,
}) => {
  const series = data?.series ?? [];
  const hasActivity = series.some((point) => point.total > 0);
  const granularityLabel = data ? GRANULARITY_LABELS[data.granularity] : null;

  return (
    <Card className="lg:col-span-2 gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Reservation outcomes over time
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Completed, active, cancelled, and no-show visits across the selected
            period
          </p>
        </div>
        {granularityLabel && !isLoading && (
          <span className="text-xs font-medium text-slate-600 shrink-0">
            {granularityLabel}
          </span>
        )}
      </CardHeader>
      <CardContent className="p-0 space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#4258EB]" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#10B981]" />
            Active / Scheduled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#F59E0B]" />
            Cancelled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#EF4444]" />
            No-show
          </span>
        </div>

        <div style={{ height: CHART_HEIGHT }}>
          {isLoading ? (
            <Skeleton className="h-full w-full rounded-lg" />
          ) : !hasActivity ? (
            <ReportEmptyState
              title="No reservations in this period"
              description="Try expanding the date range to inspect clinical visit trends and completion rates."
              actionLabel={onResetRange ? 'Reset to last 30 days' : undefined}
              onAction={onResetRange}
            />
          ) : (
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <BarChart
                data={series}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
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
                  minTickGap={16}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.14)' }}
                  content={<ReportTooltip />}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  stackId="visits"
                  fill="#4258EB"
                  maxBarSize={28}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="active"
                  name="Active / Scheduled"
                  stackId="visits"
                  fill="#10B981"
                  maxBarSize={28}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="cancelled"
                  name="Cancelled"
                  stackId="visits"
                  fill="#F59E0B"
                  maxBarSize={28}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="noShow"
                  name="No-show"
                  stackId="visits"
                  fill="#EF4444"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ClinicalTrendChart;
