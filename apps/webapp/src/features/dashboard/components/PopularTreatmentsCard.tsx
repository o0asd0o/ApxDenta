import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import React from 'react';

import type { DashboardPopularTreatment } from '../__types';

type Props = {
  data?: DashboardPopularTreatment[];
  isLoading: boolean;
};

const PopularTreatmentsCard: React.FC<Props> = ({ data, isLoading }) => {
  const treatments = data ?? [];

  return (
    <Card className="gap-2 p-4 flex-1">
      <CardHeader className="pb-2 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">Popular Treatment</p>
      </CardHeader>
      <CardContent className="px-0">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-4/6" />
          </div>
        ) : treatments.length === 0 ? (
          <p className="py-4 text-sm text-gray-500">
            No treatments booked in this date range.
          </p>
        ) : (
          <div className="space-y-3">
            {treatments.map((treatment) => (
              <Link
                key={treatment.id}
                to="/treatments/$treatmentId"
                params={{ treatmentId: treatment.id }}
                className="flex items-center justify-between gap-3 rounded-md py-0.5 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-4 w-[3px] rounded-full bg-blue-500 shrink-0" />
                  <span className="text-sm text-gray-800 truncate">
                    {treatment.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-gray-500 tabular-nums">
                    {treatment.bookingsCount}{' '}
                    {treatment.bookingsCount === 1 ? 'visit' : 'visits'}
                  </span>
                  {treatment.averageRating !== null && (
                    <div className="flex items-center gap-1">
                      <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium text-gray-900 tabular-nums">
                        {treatment.averageRating.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PopularTreatmentsCard;
