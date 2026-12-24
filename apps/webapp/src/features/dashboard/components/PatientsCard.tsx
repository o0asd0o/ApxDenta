import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import React from 'react';

import CompactValue from '@/components/CompactValue';

import type { DashboardPatients } from '../__types';

type Props = {
  data?: DashboardPatients;
  isLoading: boolean;
};

const PatientsCard: React.FC<Props> = ({ data, isLoading }) => {
  const newPatients = data?.newPatients ?? 0;
  const newPatientsPercent = data?.newPatientsPercent ?? 0;
  const returningPatients = data?.returningPatients ?? 0;
  const returningPatientsPercent = data?.returningPatientsPercent ?? 0;

  return (
    <Card className="gap-3 p-4">
      <CardHeader className="flex flex-row items-center justify-between pb-1 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">Patients</p>
        <Link
          to="/reports"
          search={{ tab: 'patients' }}
          className="inline-flex min-h-11 sm:min-h-0 items-center text-xs font-medium text-primary hover:underline"
        >
          Recall report
        </Link>
      </CardHeader>
      <CardContent className="px-0 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <div className="flex">
              <div className="flex-1 pr-4 border-r border-gray-200 space-y-2">
                <Skeleton className="h-8 w-14" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              <div className="flex-1 pl-4 space-y-2">
                <Skeleton className="h-8 w-14" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        ) : (
          <>
            <div className="flex">
              <div className="flex-1 pr-4 border-r border-gray-200">
                <p className="text-2xl font-semibold text-gray-900 tabular-nums">
                  <CompactValue value={newPatients} />
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-gray-600">
                  <span
                    className="size-2 rounded-full bg-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">New patients</span>
                  <span className="tabular-nums font-medium text-gray-900">
                    ({newPatientsPercent.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="flex-1 pl-4">
                <p className="text-2xl font-semibold text-gray-900 tabular-nums">
                  <CompactValue value={returningPatients} />
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-gray-600">
                  <span
                    className="size-2 rounded-full bg-teal-500 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">Returning</span>
                  <span className="tabular-nums font-medium text-gray-900">
                    ({returningPatientsPercent.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="bg-primary transition-all duration-300"
                style={{ width: `${newPatientsPercent}%` }}
              />
              <div
                className="bg-teal-500 transition-all duration-300"
                style={{ width: `${returningPatientsPercent}%` }}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientsCard;
