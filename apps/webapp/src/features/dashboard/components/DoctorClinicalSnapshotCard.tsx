import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import {
  CalendarCheck2,
  CalendarX2,
  CheckCircle2,
  ClipboardCheck,
  Users,
} from 'lucide-react';
import React from 'react';

import CompactValue from '@/components/CompactValue';

import type { DoctorClinicalSnapshot } from '../__types';

const SKELETON_KEYS = ['snap-1', 'snap-2', 'snap-3', 'snap-4', 'snap-5'];

type Props = {
  data?: DoctorClinicalSnapshot;
  rangeLabel: string;
  isLoading: boolean;
};

const DoctorClinicalSnapshotCard: React.FC<Props> = ({
  data,
  rangeLabel,
  isLoading,
}) => {
  const totalVisits = data?.totalVisits ?? 0;
  const completedVisits = data?.completedVisits ?? 0;
  const uniquePatientsSeen = data?.uniquePatientsSeen ?? 0;
  const completionRate = data?.completionRate ?? 0;
  const caseAcceptanceRate = data?.caseAcceptanceRate ?? 0;
  const approvedServicesCount = data?.approvedServicesCount ?? 0;
  const proposedServicesCount = data?.proposedServicesCount ?? 0;
  const cancelledCount = data?.cancelledCount ?? 0;
  const noShowCount = data?.noShowCount ?? 0;
  const cancelledOrNoShowCount = data?.cancelledOrNoShowCount ?? 0;

  const metrics = [
    {
      key: 'completed',
      label: 'Completed Visits',
      value: <CompactValue value={completedVisits} />,
      subtext: `of ${totalVisits} scheduled`,
      icon: CalendarCheck2,
      spanMobile: false,
    },
    {
      key: 'patients',
      label: 'Unique Patients',
      value: <CompactValue value={uniquePatientsSeen} />,
      subtext: 'Seen in period',
      icon: Users,
      spanMobile: false,
    },
    {
      key: 'completion',
      label: 'Completion Rate',
      value: `${completionRate.toFixed(1)}%`,
      subtext: `${completedVisits} finished`,
      icon: CheckCircle2,
      spanMobile: false,
    },
    {
      key: 'acceptance',
      label: 'Case Acceptance',
      value:
        proposedServicesCount > 0 ? `${caseAcceptanceRate.toFixed(1)}%` : '—',
      subtext:
        proposedServicesCount > 0
          ? `${approvedServicesCount}/${proposedServicesCount} approved`
          : 'No proposed plans',
      icon: ClipboardCheck,
      spanMobile: false,
    },
    {
      key: 'cancelled',
      label: 'Cancelled / No-Show',
      value: <CompactValue value={cancelledOrNoShowCount} />,
      subtext: `${cancelledCount} cancelled · ${noShowCount} no-show`,
      icon: CalendarX2,
      spanMobile: true,
    },
  ];

  return (
    <Card className="gap-3 p-4">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-1 pl-1 pr-0">
        <div>
          <p className="text-sm font-semibold text-gray-900">
            My Clinical Snapshot
          </p>
          <p className="text-xs text-gray-500">{rangeLabel}</p>
        </div>
        <Link
          to="/reports"
          search={{ tab: 'clinical' }}
          className="inline-flex min-h-11 sm:min-h-0 items-center text-xs font-medium text-primary hover:underline"
        >
          Clinical report
        </Link>
      </CardHeader>

      <CardContent className="px-0">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {SKELETON_KEYS.map((key) => (
              <div
                key={key}
                className="rounded-xl border border-gray-200 p-3 space-y-2"
              >
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {metrics.map((metric) => (
              <div
                key={metric.key}
                className={
                  metric.spanMobile
                    ? 'col-span-2 sm:col-span-1 rounded-xl border border-gray-200 bg-white p-3'
                    : 'rounded-xl border border-gray-200 bg-white p-3'
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-600">
                    {metric.label}
                  </p>
                  <metric.icon
                    className="size-4 shrink-0 text-gray-400"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-2xl font-semibold text-gray-900 tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 truncate text-xs text-gray-500">
                  {metric.subtext}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DoctorClinicalSnapshotCard;
