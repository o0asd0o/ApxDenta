import { Card, CardContent, CardHeader } from '@repo/ui/components';
import { Clock } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import { formatTime } from './__employee-data-helpers';
import type { ScheduleDay } from './__employee-data-types';

type Props = {
  fullSchedule: ScheduleDay[];
};

const WorkingScheduleCard: React.FC<Props> = ({ fullSchedule }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="size-5" />
          Working Schedule
        </h3>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {fullSchedule.map((schedule) => (
            <div
              key={schedule.day}
              className={cn('p-4 rounded-lg border', {
                'bg-primary/10 border-primary/30': schedule.active,
                'bg-gray-50 border-gray-300': !schedule.active,
              })}
            >
              <p className="font-semibold text-sm mb-1">{schedule.day}</p>
              <p
                className={`text-xs ${
                  schedule.active ? 'text-muted-foreground' : 'text-gray-500'
                }`}
              >
                {schedule.active && schedule.schedule
                  ? `${formatTime(schedule.schedule.from)} - ${formatTime(schedule.schedule.to)}`
                  : 'Off'}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WorkingScheduleCard;
