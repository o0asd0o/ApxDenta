import type { ReportDocument } from '@repo/domain/reports';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useEffect, useMemo } from 'react';

import CompactValue from '@/components/CompactValue';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import { buildClinicalReportDocument } from '../../__export-builders';
import { formatPercentValue } from '../../__helpers';
import type { ReportMetricItem, ReportQueryRange } from '../../__types';
import ReportErrorState from '../../components/ReportErrorState';
import ReportMetricStrip from '../../components/ReportMetricStrip';
import ClinicalTrendChart from './ClinicalTrendChart';
import ToothConditionsCard from './ToothConditionsCard';
import TreatmentProductionTable from './TreatmentProductionTable';

type Props = {
  queryInput: ReportQueryRange;
  periodLabel: string;
  onDocumentChange: (document: ReportDocument | null) => void;
  onResetRange: () => void;
};

const ClinicalReportTab: React.FC<Props> = ({
  queryInput,
  periodLabel,
  onDocumentChange,
  onResetRange,
}) => {
  const trpc = useTRPC();
  const viewer = useViewer();
  const allowFinance = viewer?.role !== 'doctor';

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getClinical.queryOptions(queryInput),
  );

  const report = data?.data;

  useEffect(() => {
    if (!report) {
      onDocumentChange(null);

      return;
    }

    onDocumentChange(
      buildClinicalReportDocument(
        report,
        periodLabel,
        new Date(),
        allowFinance,
      ),
    );
  }, [report, periodLabel, onDocumentChange, allowFinance]);

  const metrics: ReportMetricItem[] = useMemo(() => {
    const summary = report?.summary;
    const leakageRate = summary?.noShowCancelRate ?? 0;

    return [
      {
        id: 'total-reservations',
        label: 'Total Reservations',
        value: <CompactValue value={summary?.totalReservations ?? 0} />,
        detail: `${summary?.completedReservations ?? 0} finished, ${summary?.activeReservations ?? 0} scheduled`,
        delta: summary?.reservationsChangePercent ?? null,
        tone: 'brand',
      },
      {
        id: 'completion-rate',
        label: 'Completion Rate',
        value: formatPercentValue(summary?.completionRate ?? 0),
        detail: `${summary?.medicalServicesCount ?? 0} medical, ${summary?.cosmeticServicesCount ?? 0} cosmetic`,
        tone: 'success',
      },
      {
        id: 'case-acceptance',
        label: 'Case Acceptance',
        value: formatPercentValue(summary?.caseAcceptanceRate ?? 0),
        detail: `${summary?.approvedServices ?? 0} of ${summary?.proposedServices ?? 0} proposed services`,
      },
      {
        id: 'no-show-cancel',
        label: 'No-Show & Cancel',
        value: formatPercentValue(leakageRate),
        detail: `${summary?.cancelledReservations ?? 0} cancelled, ${summary?.noShowReservations ?? 0} no-show`,
        tone:
          leakageRate >= 15
            ? 'danger'
            : leakageRate > 5
              ? 'warning'
              : 'success',
      },
    ];
  }, [report?.summary]);

  return (
    <div
      id="report-panel-clinical"
      role="tabpanel"
      aria-labelledby="report-tab-clinical"
      className="space-y-5"
    >
      {isError && (
        <ReportErrorState
          message="Could not load clinical and treatment metrics for this date range."
          onRetry={() => refetch()}
        />
      )}

      <ReportMetricStrip
        label="Clinical summary metrics"
        items={metrics}
        isLoading={isPending}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ClinicalTrendChart
          data={report}
          isLoading={isPending}
          onResetRange={onResetRange}
        />
        <ToothConditionsCard data={report} isLoading={isPending} />
      </div>

      <TreatmentProductionTable queryInput={queryInput} />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
        <span>
          Individual appointment logs are included in Excel and PDF exports.
        </span>
        <Link
          to="/reservations"
          className="inline-flex min-h-11 sm:min-h-0 items-center font-medium text-primary hover:underline"
        >
          Open Reservations Log
        </Link>
      </div>
    </div>
  );
};

export default ClinicalReportTab;
