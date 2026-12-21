import { Card, CardContent, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import React from 'react';

import { useTRPC } from '@/lib/trpc';

import { DAY_NAMES, DAY_ORDER } from './__employee-data-helpers';
import type {
  DayOff,
  Service,
  StaffData,
  WorkSchedule,
} from './__employee-data-types';
import AssignedServicesCard from './AssignedServicesCard';
import EmployeeOverviewCards from './EmployeeOverviewCards';
import EmploymentDetailsCard from './EmploymentDetailsCard';
import PersonalInformationCard from './PersonalInformationCard';
import UpcomingDaysOffCard from './UpcomingDaysOffCard';
import WorkingScheduleCard from './WorkingScheduleCard';

type Props = {
  staffId: string;
};

const EmployeeData: React.FC<Props> = ({ staffId }) => {
  const trpc = useTRPC();

  const { data: staffResult, isLoading: isLoadingStaff } = useQuery(
    trpc.staffs.getStaff.queryOptions({ id: staffId }),
  );

  const { data: workingHoursResult, isLoading: isLoadingHours } = useQuery(
    trpc.staffs.getStaffWorkingHours.queryOptions({ id: staffId }),
  );

  const { data: servicesResult, isLoading: isLoadingServices } = useQuery(
    trpc.staffs.getStaffServices.queryOptions({ id: staffId }),
  );

  const { data: daysOffResult, isLoading: isLoadingDaysOff } = useQuery(
    trpc.staffs.getStaffDaysOff.queryOptions({ id: staffId }),
  );

  const { data: overviewResult, isLoading: isLoadingOverview } = useQuery(
    trpc.staffs.getStaffOverview.queryOptions({ staffId }),
  );

  const staff = staffResult?.data as StaffData | undefined;

  const workingHours = (workingHoursResult?.data.workSchedules ||
    []) as WorkSchedule[];

  const services = (servicesResult?.data.assignedServices || []) as Service[];
  const daysOff = (daysOffResult?.data.daysOff || []) as DayOff[];
  const stats = overviewResult?.data.stats;

  const isLoading =
    isLoadingStaff ||
    isLoadingHours ||
    isLoadingServices ||
    isLoadingDaysOff ||
    isLoadingOverview;

  const workingScheduleMap = new Map(workingHours.map((w) => [w.day, w]));

  const fullSchedule = DAY_ORDER.map((day) => ({
    day: DAY_NAMES[day],
    schedule: workingScheduleMap.get(day),
    active: workingScheduleMap.has(day),
  }));

  const upcomingDaysOff = daysOff.filter((d) => new Date(d.from) >= new Date());

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="py-0">
              <CardContent className="p-5">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardContent className="p-5">
              <Skeleton className="h-48 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <Skeleton className="h-48 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!staff) {
    return <div className="md:px-5">Staff not found</div>;
  }

  return (
    <div className="space-y-5">
      <EmployeeOverviewCards stats={stats} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PersonalInformationCard staff={staff} />
        <EmploymentDetailsCard staff={staff} />
      </div>
      <WorkingScheduleCard fullSchedule={fullSchedule} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <UpcomingDaysOffCard daysOff={upcomingDaysOff} />
        <AssignedServicesCard services={services} />
      </div>
    </div>
  );
};

export default EmployeeData;
