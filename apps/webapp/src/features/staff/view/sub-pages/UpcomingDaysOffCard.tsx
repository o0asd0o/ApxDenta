import { Badge, Card, CardContent, CardHeader } from '@repo/ui/components';
import { Calendar } from 'lucide-react';
import React from 'react';

import { formatDateRange } from './__employee-data-helpers';
import type { DayOff } from './__employee-data-types';

type Props = {
  daysOff: DayOff[];
};

const UpcomingDaysOffCard: React.FC<Props> = ({ daysOff }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="size-5" />
          Upcoming Days Off
        </h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {daysOff.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No upcoming days off
            </p>
          ) : (
            daysOff.map((dayOff) => (
              <div
                key={dayOff.id}
                className="flex justify-between items-start p-3 rounded-lg border"
              >
                <div>
                  <p className="text-sm font-medium">{dayOff.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDateRange(dayOff.from, dayOff.to)}
                  </p>
                </div>
                {dayOff.repeat && (
                  <Badge variant="secondary" className="text-xs">
                    Recurring
                  </Badge>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UpcomingDaysOffCard;
