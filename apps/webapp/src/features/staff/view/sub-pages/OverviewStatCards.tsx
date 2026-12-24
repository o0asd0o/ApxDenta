import { Card, CardContent } from '@repo/ui/components';
import { CalendarDays, Clock, Star, TrendingUp, Users } from 'lucide-react';
import React from 'react';

import CompactValue from '@/components/CompactValue';

import type { OverviewStats } from './__overview-types';

type Props = {
  stats?: OverviewStats;
};

const OverviewStatCards: React.FC<Props> = ({ stats }) => {
  const statsData = [
    {
      title: 'Total Appointments',
      value: <CompactValue value={stats?.totalAppointments ?? 0} />,
      change: `${stats?.completionRate || 0}% completed`,
      icon: CalendarDays,
    },
    {
      title: 'Active Patients',
      value: <CompactValue value={stats?.activePatients ?? 0} />,
      change: 'Unique patients',
      icon: Users,
    },
    {
      title: 'Weekly Hours',
      value: `${stats?.weeklyWorkingHours || 0}h`,
      change: 'Per week',
      icon: Clock,
    },
    {
      title: 'Average Rating',
      value: stats?.averageRating?.toFixed(1) || '0.0',
      change: 'Based on reviews',
      icon: Star,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {statsData.map((stat) => (
        <Card key={stat.title} className="py-3">
          <CardContent className="px-6 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">
                  {stat.title}
                </p>
                <p className="text-2xl font-semibold mt-2">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <TrendingUp className="size-4" />
                  {stat.change}
                </p>
              </div>
              <div className="p-3 rounded-lg">
                <stat.icon className="size-10 md:size-12 text-gray-200" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default OverviewStatCards;
