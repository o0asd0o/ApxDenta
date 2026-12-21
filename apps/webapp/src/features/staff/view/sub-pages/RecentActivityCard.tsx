import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import React from 'react';

import { cn, formatRelativeTime } from '@/lib/utils';

import type { RecentActivity } from './__overview-types';

type Props = {
  isLoading: boolean;
  recentActivities: RecentActivity[];
};

const RecentActivityCard: React.FC<Props> = ({
  isLoading,
  recentActivities,
}) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Recent Activity</h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 pb-4 border-b last:border-b-0 last:pb-0"
                >
                  <Skeleton className="size-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </>
          ) : recentActivities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent activity
            </p>
          ) : (
            recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 pb-4 border-b last:border-b-0 last:pb-0"
              >
                <div
                  className={cn('p-2 rounded-full', {
                    'bg-green-50': activity.status === 'completed',
                    'bg-blue-50': activity.status === 'scheduled',
                    'bg-red-50': activity.status === 'cancelled',
                  })}
                >
                  {activity.status === 'completed' && (
                    <CheckCircle2 className="size-5 text-green-400" />
                  )}
                  {activity.status === 'scheduled' && (
                    <Clock className="size-5 text-blue-400" />
                  )}
                  {activity.status === 'cancelled' && (
                    <XCircle className="size-5 text-red-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatRelativeTime(activity.time)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivityCard;
