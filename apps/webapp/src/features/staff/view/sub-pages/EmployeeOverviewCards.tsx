import { Card, CardContent } from '@repo/ui/components';
import { Briefcase, Calendar, Shield, User } from 'lucide-react';
import React from 'react';

import CompactValue from '@/components/CompactValue';

import type { EmployeeOverviewStats } from './__employee-data-types';

type Props = {
  stats?: EmployeeOverviewStats;
};

const EmployeeOverviewCards: React.FC<Props> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Total Appointments
              </p>
              <p className="text-2xl font-semibold mt-1">
                <CompactValue value={stats?.totalAppointments ?? 0} />
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <Calendar className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Average Rating
              </p>
              <p className="text-2xl font-semibold mt-1">
                {stats?.averageRating?.toFixed(1) || '0.0'}
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <Shield className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Active Patients
              </p>
              <p className="text-2xl font-semibold mt-1">
                <CompactValue value={stats?.activePatients ?? 0} />
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <User className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Completion Rate
              </p>
              <p className="text-2xl font-semibold mt-1">
                {stats?.completionRate || 0}%
              </p>
            </div>
            <div className="p-3 rounded-lg">
              <Briefcase className="size-10 md:size-12 text-gray-200" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeOverviewCards;
