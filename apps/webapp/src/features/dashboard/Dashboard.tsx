import { Button, type DateRange, DateRangePicker } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import React, { useMemo, useState } from 'react';

import { useViewer } from '@/hooks/use-viewer';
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
import ClinicDashboardContent from './components/ClinicDashboardContent';
import DoctorDashboardContent from './components/DoctorDashboardContent';

const Dashboard: React.FC = () => {
  const trpc = useTRPC();
  const viewer = useViewer();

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
    trpc.dashboard.getOverview.queryOptions(queryInput, {
      refetchOnMount: 'always',
    }),
  );

  const overview = data?.data;

  const isDoctor = overview
    ? overview.role === 'doctor'
    : viewer?.role === 'doctor';

  const canViewFinance =
    !isDoctor &&
    (overview ? overview.canViewFinance : Boolean(viewer?.permissions.finance));

  const canViewPhysicalAsset =
    !isDoctor &&
    (overview
      ? overview.canViewPhysicalAsset
      : Boolean(viewer?.permissions.physicalAsset));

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
    <div className="p-4 sm:p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            {getGreeting(today)}
            {greetingName ? `, ${greetingName}!` : '!'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {formatHeaderDate(today)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DateRangePicker
            aria-label="Dashboard date range"
            placeholder="Select date range"
            className="flex-1 sm:flex-none sm:w-auto min-h-11 sm:min-h-9 bg-white"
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
              className="min-h-11 sm:min-h-9 px-3 py-1.5 text-xs shrink-0"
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
            className="px-3 py-1.5 text-xs"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </div>
      )}

      {isDoctor ? (
        <DoctorDashboardContent
          overview={overview?.doctorOverview ?? undefined}
          rangeLabel={rangeLabel}
          isLoading={isPending}
        />
      ) : (
        <ClinicDashboardContent
          canViewFinance={canViewFinance}
          canViewPhysicalAsset={canViewPhysicalAsset}
          finance={overview?.finance ?? undefined}
          patients={overview?.patients ?? undefined}
          popularTreatments={overview?.popularTreatments}
          stockAvailability={overview?.stockAvailability ?? undefined}
          rangeLabel={rangeLabel}
          isLoading={isPending}
        />
      )}
    </div>
  );
};

export default Dashboard;
