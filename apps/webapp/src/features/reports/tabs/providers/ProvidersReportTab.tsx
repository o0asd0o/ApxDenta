import type { ReportDocument } from '@repo/domain/reports';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';
import { useEffect, useMemo } from 'react';

import CompactValue from '@/components/CompactValue';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import { buildProvidersReportDocument } from '../../__export-builders';
import { formatPercentValue } from '../../__helpers';
import type { ReportMetricItem, ReportQueryRange } from '../../__types';
import ReportErrorState from '../../components/ReportErrorState';
import ReportMetricStrip from '../../components/ReportMetricStrip';
import CertificationComplianceSection from './CertificationComplianceSection';
import DoctorProductivityTable from './DoctorProductivityTable';
import OperatoryUtilizationCard from './OperatoryUtilizationCard';

type Props = {
  queryInput: ReportQueryRange;
  periodLabel: string;
  canLinkStaff?: boolean;
  onDocumentChange: (document: ReportDocument | null) => void;
};

const ProvidersReportTab: React.FC<Props> = ({
  queryInput,
  periodLabel,
  canLinkStaff = true,
  onDocumentChange,
}) => {
  const trpc = useTRPC();
  const viewer = useViewer();
  const allowFinance = viewer?.role !== 'doctor';

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getProviders.queryOptions(queryInput),
  );

  const report = data?.data;

  useEffect(() => {
    if (!report) {
      onDocumentChange(null);

      return;
    }

    onDocumentChange(
      buildProvidersReportDocument(
        report,
        periodLabel,
        new Date(),
        allowFinance,
      ),
    );
  }, [report, periodLabel, onDocumentChange, allowFinance]);

  const certAlertCount =
    (report?.summary.expiredCertificationsCount ?? 0) +
    (report?.summary.expiringSoonCertificationsCount ?? 0);

  const metrics: ReportMetricItem[] = useMemo(() => {
    const summary = report?.summary;
    const canViewFinance = Boolean(report?.canViewFinance) && allowFinance;

    const productivityMetric: ReportMetricItem = canViewFinance
      ? {
          id: 'billed-per-chair-hour',
          label: 'Billed / Chair Hr',
          value:
            summary?.averageBilledPerChairHour !== null &&
            summary?.averageBilledPerChairHour !== undefined ? (
              <CompactValue
                value={summary.averageBilledPerChairHour}
                format="currency"
              />
            ) : (
              'N/A'
            ),
          detail: `${summary?.activePeripheralSetsCount ?? 0} active PeripheralSets`,
        }
      : {
          id: 'avg-visits-per-doctor',
          label: 'Avg Visits / Doctor',
          value: (summary?.averageVisitsPerDoctor ?? 0).toFixed(1),
          detail: `${summary?.activePeripheralSetsCount ?? 0} active PeripheralSets`,
        };

    return [
      {
        id: 'active-doctors',
        label: 'Active Doctors',
        value: `${summary?.activeDoctorsCount ?? 0} / ${summary?.totalDoctorsCount ?? 0}`,
        detail: `${summary?.totalDoctorVisits ?? 0} scheduled visits`,
        tone: 'brand',
      },
      {
        id: 'chair-hours',
        label: 'Total Chair Hours',
        value: `${(summary?.totalChairHours ?? 0).toFixed(1)} hrs`,
        detail: `${formatPercentValue(summary?.doctorCompletionRate ?? 0)} completion rate`,
      },
      productivityMetric,
      {
        id: 'cert-alerts',
        label: 'Certification Alerts',
        scopeLabel: 'As of today',
        value: <CompactValue value={certAlertCount} />,
        detail: `${summary?.expiredCertificationsCount ?? 0} expired, ${summary?.expiringSoonCertificationsCount ?? 0} expiring soon`,
        tone:
          (summary?.expiredCertificationsCount ?? 0) > 0
            ? 'danger'
            : certAlertCount > 0
              ? 'warning'
              : 'success',
      },
    ];
  }, [report?.summary, report?.canViewFinance, allowFinance, certAlertCount]);

  return (
    <div
      id="report-panel-providers"
      role="tabpanel"
      aria-labelledby="report-tab-providers"
      className="space-y-5"
    >
      {isError && (
        <ReportErrorState
          message="Could not load provider and PeripheralSet metrics."
          onRetry={() => refetch()}
        />
      )}

      <ReportMetricStrip
        label="Provider summary metrics"
        items={metrics}
        isLoading={isPending}
      />

      <OperatoryUtilizationCard
        sets={report?.peripheralSets ?? []}
        isLoading={isPending}
      />

      <DoctorProductivityTable
        queryInput={queryInput}
        canLinkStaff={canLinkStaff}
      />

      {!isPending && report && (
        <CertificationComplianceSection
          certifications={report.certifications}
          alertCount={certAlertCount}
        />
      )}
    </div>
  );
};

export default ProvidersReportTab;
