import React from 'react';

import type { DashboardDoctorOverview } from '../__types';
import DoctorClinicalSnapshotCard from './DoctorClinicalSnapshotCard';
import DoctorPendingDocsCard from './DoctorPendingDocsCard';
import DoctorScheduleAlertsCard from './DoctorScheduleAlertsCard';
import DoctorTodayQueueCard from './DoctorTodayQueueCard';

type Props = {
  overview?: DashboardDoctorOverview;
  rangeLabel: string;
  isLoading: boolean;
};

const DoctorDashboardContent: React.FC<Props> = ({
  overview,
  rangeLabel,
  isLoading,
}) => {
  const hasLinkedStaff = overview?.hasLinkedStaff ?? true;

  return (
    <div className="space-y-6">
      {!isLoading && overview && !overview.hasLinkedStaff && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Your user account is not linked to a Staff profile yet. Ask your
          clinic administrator to link your Staff record to view your schedule
          and clinical metrics.
        </div>
      )}

      <DoctorClinicalSnapshotCard
        data={overview?.clinicalSnapshot}
        rangeLabel={rangeLabel}
        isLoading={isLoading}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DoctorTodayQueueCard
          items={overview?.todayQueue}
          isLoading={isLoading}
        />

        <div className="flex flex-col gap-6">
          <DoctorPendingDocsCard
            items={overview?.pendingDocumentation.items}
            totalCount={overview?.pendingDocumentation.totalCount}
            isLoading={isLoading}
          />
          <DoctorScheduleAlertsCard
            upcomingDaysOff={overview?.upcomingDaysOff}
            certificationAlerts={overview?.certificationAlerts}
            hasLinkedStaff={hasLinkedStaff}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboardContent;
