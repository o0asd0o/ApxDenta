import { Button, type DateRange, DateRangePicker } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import React, { useMemo, useState } from 'react';

import { useTRPC } from '@/lib/trpc';

import {
  dashboardDatePresets,
  formatHeaderDate,
  formatRangeLabel,
  getDefaultDashboardRange,
  getFirstName,
  getGreeting,
  isSameDashboardRange,
} from './__helpers';
import CashflowChart from './components/CashflowChart';
import ExpensesChart from './components/ExpensesChart';
import IncomeExpenseChart from './components/IncomeExpenseChart';
import PatientsCard from './components/PatientsCard';
import PopularTreatmentsCard from './components/PopularTreatmentsCard';
import StockAvailabilityCard from './components/StockAvailabilityCard';

const Dashboard: React.FC = () => {
  const trpc = useTRPC();

  const today = useMemo(() => new Date(), []);
  const defaultRange = useMemo(() => getDefaultDashboardRange(today), [today]);
  const presets = useMemo(() => dashboardDatePresets(today), [today]);

  const [range, setRange] = useState<{ from: Date; to: Date }>(defaultRange);

  const timeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );

  const queryInput = useMemo(
    () => ({
      from: dayjs(range.from).startOf('day').toDate(),
      until: dayjs(range.to).startOf('day').add(1, 'day').toDate(),
      timeZone,
    }),
    [range.from, range.to, timeZone],
  );

  const { data, isPending, isError, refetch } = useQuery(
    trpc.dashboard.getOverview.queryOptions(queryInput),
  );

  const overview = data?.data;
  const canViewFinance = overview ? overview.canViewFinance : true;
  const rangeLabel = formatRangeLabel(range.from, range.to);
  const isCustomRange = !isSameDashboardRange(range, defaultRange);

  const greetingName = overview?.viewerName
    ? getFirstName(overview.viewerName)
    : null;

  const handleRangeChange = (next: DateRange | undefined) => {
    if (!next?.from) {
      setRange(defaultRange);

      return;
    }

    setRange({
      from: next.from,
      to: next.to ?? next.from,
    });
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {getGreeting(today)}
            {greetingName ? `, ${greetingName}!` : '!'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {formatHeaderDate(today)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DateRangePicker
            aria-label="Dashboard date range"
            placeholder="Select date range"
            className="flex-1 sm:flex-none sm:w-auto bg-white"
            align="end"
            disabledDays={{ after: today }}
            presets={presets}
            value={range}
            onChange={handleRangeChange}
          />
          {isCustomRange && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0"
              onClick={() => setRange(defaultRange)}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <span>Could not load dashboard metrics for this date range.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {canViewFinance && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <CashflowChart
            data={overview?.finance?.cashflow}
            liquidBalance={overview?.finance?.liquidBalance}
            rangeLabel={rangeLabel}
            isLoading={isPending}
          />

          <ExpensesChart
            data={overview?.finance?.expenses}
            isLoading={isPending}
          />
        </div>
      )}

      <div
        className={
          canViewFinance
            ? 'grid grid-cols-1 lg:grid-cols-3 gap-6'
            : 'grid grid-cols-1 lg:grid-cols-2 gap-6'
        }
      >
        {canViewFinance && (
          <div className="min-h-[370px]">
            <IncomeExpenseChart
              data={overview?.finance?.incomeExpense}
              granularity={overview?.finance?.granularity}
              isLoading={isPending}
            />
          </div>
        )}

        <div className="flex flex-col gap-6 min-h-[370px]">
          <PatientsCard data={overview?.patients} isLoading={isPending} />
          <PopularTreatmentsCard
            data={overview?.popularTreatments}
            isLoading={isPending}
          />
        </div>

        <div className="min-h-[370px]">
          <StockAvailabilityCard
            data={overview?.stockAvailability}
            isLoading={isPending}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
