import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';

import type { ProvidersReportData } from '../../__types';

type Props = {
  sets: ProvidersReportData['peripheralSets'];
  isLoading: boolean;
};

const OperatoryUtilizationCard: React.FC<Props> = ({ sets, isLoading }) => {
  const maxHours = Math.max(1, ...sets.map((item) => item.bookedHours));

  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="p-0">
        <h2 className="text-sm font-semibold text-slate-900">
          PeripheralSet workload share
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Booked chair hours and share of total clinic chair time per facility
        </p>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : sets.length === 0 ? (
          <p className="py-4 text-xs text-slate-600">
            No PeripheralSets configured for this organization.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {sets.map((set) => (
              <div
                key={set.id}
                className="rounded-lg border border-gray-200 p-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-slate-900">
                    {set.name}
                    {!set.isActive && (
                      <span className="ml-1.5 text-slate-600">(Inactive)</span>
                    )}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-900 font-semibold">
                    {set.bookedHours}h
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#0D9488]"
                    style={{
                      width: `${set.bookedHours > 0 ? Math.max(8, (set.bookedHours / maxHours) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-600 tabular-nums">
                  {set.totalVisits} {set.totalVisits === 1 ? 'visit' : 'visits'}{' '}
                  · {set.utilizationShare.toFixed(1)}% share ·{' '}
                  {set.assignedUnitsCount}{' '}
                  {set.assignedUnitsCount === 1 ? 'unit' : 'units'}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OperatoryUtilizationCard;
