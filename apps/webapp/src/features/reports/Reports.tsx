import type { ReportDocument } from '@repo/domain/reports';
import { type ReportTab, reportTabSchema } from '@repo/schemas';
import { type DateRange, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useQueryState } from 'nuqs';
import type React from 'react';
import { useCallback, useMemo, useState } from 'react';

import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import {
  formatRangeLabel,
  getDefaultReportRange,
  isSameReportRange,
  REPORT_TAB_DEFINITIONS,
  reportDatePresets,
} from './__helpers';
import type { ReportRange } from './__types';
import ReportErrorState from './components/ReportErrorState';
import ReportHeaderBar from './components/ReportHeaderBar';
import ReportTabBar from './components/ReportTabBar';
import ReportTabContent from './components/ReportTabContent';

const Reports: React.FC = () => {
  const trpc = useTRPC();
  const today = useMemo(() => new Date(), []);
  const defaultRange = useMemo(() => getDefaultReportRange(today), [today]);
  const presets = useMemo(() => reportDatePresets(today), [today]);

  const [range, setRange] = useState<ReportRange>(defaultRange);
  const [tabParam, setTabParam] = useQueryState('tab');

  const [activeDocument, setActiveDocument] = useState<ReportDocument | null>(
    null,
  );

  const timeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );

  const viewer = useViewer();
  const accessQuery = useQuery(trpc.reports.getAccess.queryOptions({}));
  const access = accessQuery.data?.data;
  const isDoctor = access?.role === 'doctor' || viewer?.role === 'doctor';
  const isGenStaff = access?.role === 'genStaff' || viewer?.role === 'genStaff';

  const allowedTabs = useMemo(() => {
    const perms = access?.permissions;

    if (!perms) return [];

    return REPORT_TAB_DEFINITIONS.filter((item) => {
      if (item.permission === 'clinic') return perms.canViewClinic;

      if (item.permission === 'providers')
        return perms.canViewProviders && !isGenStaff;

      if (item.permission === 'finance')
        return perms.canViewFinance && !isDoctor;

      return perms.canViewPhysicalAsset && !isDoctor;
    });
  }, [access?.permissions, isDoctor, isGenStaff]);

  const activeTab: ReportTab | null = useMemo(() => {
    if (allowedTabs.length === 0) return null;

    const parsed = reportTabSchema.safeParse(tabParam);

    if (parsed.success && allowedTabs.some((tab) => tab.id === parsed.data)) {
      return parsed.data;
    }

    return allowedTabs[0]?.id ?? null;
  }, [tabParam, allowedTabs]);

  const queryInput = useMemo(
    () => ({
      from: dayjs(range.from).startOf('day').toDate(),
      until: dayjs(range.to).startOf('day').add(1, 'day').toDate(),
      timeZone,
    }),
    [range.from, range.to, timeZone],
  );

  const periodLabel = formatRangeLabel(range.from, range.to);
  const isCustomRange = !isSameReportRange(range, defaultRange);

  const handleRangeChange = (next: DateRange | undefined) => {
    if (!next?.from) {
      setRange(defaultRange);

      return;
    }

    setRange({ from: next.from, to: next.to ?? next.from });
  };

  const handleSelectTab = useCallback(
    (nextTab: ReportTab) => {
      setActiveDocument(null);
      void setTabParam(nextTab);
    },
    [setTabParam],
  );

  const handleResetRange = useCallback(() => {
    setRange(defaultRange);
  }, [defaultRange]);

  const accessErrorCode = accessQuery.error?.data?.code;

  if (accessErrorCode === 'FORBIDDEN' || accessErrorCode === 'UNAUTHORIZED') {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        You do not have permission to view clinic reports.
      </div>
    );
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col bg-gray-50">
      <ReportHeaderBar
        clinicName={access?.clinic.name}
        periodLabel={periodLabel}
        today={today}
        presets={presets}
        range={range}
        isCustomRange={isCustomRange}
        activeDocument={activeDocument}
        timeZone={timeZone}
        exportDisabled={accessQuery.isPending}
        onRangeChange={handleRangeChange}
        onResetRange={handleResetRange}
      />

      {activeTab && (
        <ReportTabBar
          tabs={allowedTabs}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
        />
      )}

      <div className="min-w-0 flex-1 p-4 sm:p-6">
        {accessQuery.isPending ? (
          <div className="space-y-5" aria-busy="true">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : accessQuery.isError && !access ? (
          <ReportErrorState
            message="Could not verify report access for your clinic role."
            onRetry={() => accessQuery.refetch()}
          />
        ) : !activeTab ? (
          <div role="alert" className="p-10 text-center text-sm text-slate-600">
            You do not have permission to view clinic reports.
          </div>
        ) : (
          <ReportTabContent
            activeTab={activeTab}
            queryInput={queryInput}
            periodLabel={periodLabel}
            canLinkStaff={!isDoctor && !access?.isSelfScoped}
            onDocumentChange={setActiveDocument}
            onResetRange={handleResetRange}
          />
        )}
      </div>
    </div>
  );
};

export default Reports;
