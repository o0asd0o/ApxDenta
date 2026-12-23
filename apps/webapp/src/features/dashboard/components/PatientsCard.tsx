import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import React from 'react';

import { toStripeCount } from '../__helpers';
import type { DashboardPatients } from '../__types';

type Props = {
  data?: DashboardPatients;
  isLoading: boolean;
};

const STRIPE_SLOTS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;

const PatientsCard: React.FC<Props> = ({ data, isLoading }) => {
  const newPatients = data?.newPatients ?? 0;
  const newPatientsPercent = data?.newPatientsPercent ?? 0;
  const returningPatients = data?.returningPatients ?? 0;
  const returningPatientsPercent = data?.returningPatientsPercent ?? 0;

  const newPatientsStripes = toStripeCount(newPatientsPercent);
  const returningPatientsStripes = toStripeCount(returningPatientsPercent);

  return (
    <Card className="gap-2 p-4">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">Patients</p>
      </CardHeader>
      <CardContent className="px-0">
        {isLoading ? (
          <div className="flex">
            <div className="flex-1 pr-4 border-r border-gray-200 space-y-2">
              <Skeleton className="h-8 w-14" />
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3 w-full" />
            </div>
            <div className="flex-1 pl-4 space-y-2">
              <Skeleton className="h-8 w-14" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
        ) : (
          <div className="flex">
            <div className="flex-1 pr-4 border-r border-gray-200">
              <p className="text-2xl font-semibold text-gray-900 tabular-nums">
                {newPatients.toLocaleString()}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 tabular-nums">
                  {newPatientsPercent.toFixed(2)}%
                </p>
                <p className="text-xs text-gray-500 font-medium">
                  New patients
                </p>
              </div>
              <div className="flex gap-0.5 mt-3">
                {STRIPE_SLOTS.map((slot) => (
                  <div
                    key={`new-${slot}`}
                    className={`w-1 h-3 rounded-[2px] ${
                      slot <= newPatientsStripes ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex-1 pl-4">
              <p className="text-2xl font-semibold text-gray-900 tabular-nums">
                {returningPatients.toLocaleString()}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 tabular-nums">
                  {returningPatientsPercent.toFixed(2)}%
                </p>
                <p className="text-xs text-gray-500 font-medium">
                  Returning patients
                </p>
              </div>
              <div className="flex gap-0.5 mt-3">
                {STRIPE_SLOTS.map((slot) => (
                  <div
                    key={`returning-${slot}`}
                    className={`w-1 h-3 rounded-[2px] ${
                      slot <= returningPatientsStripes
                        ? 'bg-blue-500'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientsCard;
