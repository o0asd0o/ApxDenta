import type { ReportDocument } from '@repo/domain/reports';
import type { ReportTab } from '@repo/schemas';
import type React from 'react';

import type { ReportQueryRange } from '../__types';
import ClinicalReportTab from '../tabs/clinical/ClinicalReportTab';
import FinancialReportTab from '../tabs/financial/FinancialReportTab';
import InventoryReportTab from '../tabs/inventory/InventoryReportTab';
import PatientsReportTab from '../tabs/patients/PatientsReportTab';
import ProvidersReportTab from '../tabs/providers/ProvidersReportTab';

type Props = {
  activeTab: ReportTab;
  queryInput: ReportQueryRange;
  periodLabel: string;
  canLinkStaff: boolean;
  onDocumentChange: (document: ReportDocument | null) => void;
  onResetRange: () => void;
};

const ReportTabContent: React.FC<Props> = ({
  activeTab,
  queryInput,
  periodLabel,
  canLinkStaff,
  onDocumentChange,
  onResetRange,
}) => {
  if (activeTab === 'clinical') {
    return (
      <ClinicalReportTab
        queryInput={queryInput}
        periodLabel={periodLabel}
        onDocumentChange={onDocumentChange}
        onResetRange={onResetRange}
      />
    );
  }

  if (activeTab === 'patients') {
    return (
      <PatientsReportTab
        queryInput={queryInput}
        periodLabel={periodLabel}
        onDocumentChange={onDocumentChange}
      />
    );
  }

  if (activeTab === 'providers') {
    return (
      <ProvidersReportTab
        queryInput={queryInput}
        periodLabel={periodLabel}
        canLinkStaff={canLinkStaff}
        onDocumentChange={onDocumentChange}
      />
    );
  }

  if (activeTab === 'financial') {
    return (
      <FinancialReportTab
        queryInput={queryInput}
        periodLabel={periodLabel}
        onDocumentChange={onDocumentChange}
      />
    );
  }

  return (
    <InventoryReportTab
      queryInput={queryInput}
      periodLabel={periodLabel}
      onDocumentChange={onDocumentChange}
    />
  );
};

export default ReportTabContent;
