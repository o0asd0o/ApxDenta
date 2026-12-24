import type { ReportDocument } from '@repo/domain/reports';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';
import { useEffect, useMemo } from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

import { buildPatientsReportDocument } from '../../__export-builders';
import type { ReportMetricItem, ReportQueryRange } from '../../__types';
import ReportErrorState from '../../components/ReportErrorState';
import ReportMetricStrip from '../../components/ReportMetricStrip';
import PatientMedicalAlertsCard from './PatientMedicalAlertsCard';
import PatientRegistryTable from './PatientRegistryTable';

type Props = {
  queryInput: ReportQueryRange;
  periodLabel: string;
  onDocumentChange: (document: ReportDocument | null) => void;
};

const PatientsReportTab: React.FC<Props> = ({
  queryInput,
  periodLabel,
  onDocumentChange,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getPatients.queryOptions(queryInput),
  );

  const report = data?.data;

  useEffect(() => {
    if (!report) {
      onDocumentChange(null);

      return;
    }

    onDocumentChange(
      buildPatientsReportDocument(report, periodLabel, new Date()),
    );
  }, [report, periodLabel, onDocumentChange]);

  const metrics: ReportMetricItem[] = useMemo(() => {
    const summary = report?.summary;

    return [
      {
        id: 'total-patients',
        label: 'Total Patients',
        scopeLabel: 'As of today',
        value: <CompactValue value={summary?.totalPatients ?? 0} />,
        detail: `${summary?.activeStatusCount ?? 0} active, ${summary?.newStatusCount ?? 0} new`,
        tone: 'brand',
      },
      {
        id: 'new-patients',
        label: 'New in Period',
        scopeLabel: 'In period',
        value: <CompactValue value={summary?.newPatientsInPeriod ?? 0} />,
        detail: `${summary?.returningPatientsInPeriod ?? 0} returning seen`,
        delta: summary?.newPatientsChangePercent ?? null,
      },
      {
        id: 'medical-alerts',
        label: 'Medical Risk Alerts',
        scopeLabel: 'As of today',
        value: <CompactValue value={summary?.patientsWithAnyRiskAlert ?? 0} />,
        detail: `${summary?.patientsWithCheckup ?? 0} patients with checkups`,
        tone:
          (summary?.patientsWithAnyRiskAlert ?? 0) > 0 ? 'warning' : 'default',
      },
      {
        id: 'recall-due',
        label: 'Recall Needed',
        scopeLabel: 'As of today',
        value: <CompactValue value={summary?.overdueRecallCount ?? 0} />,
        detail: 'Pending work or overdue checkup',
        tone: (summary?.overdueRecallCount ?? 0) > 0 ? 'danger' : 'success',
      },
    ];
  }, [report?.summary]);

  return (
    <div
      id="report-panel-patients"
      role="tabpanel"
      aria-labelledby="report-tab-patients"
      className="space-y-5"
    >
      {isError && (
        <ReportErrorState
          message="Could not load patient and oral health report data."
          onRetry={() => refetch()}
        />
      )}

      <ReportMetricStrip
        label="Patient summary metrics"
        items={metrics}
        isLoading={isPending}
      />

      <PatientMedicalAlertsCard data={report} isLoading={isPending} />

      <PatientRegistryTable queryInput={queryInput} />
    </div>
  );
};

export default PatientsReportTab;
