import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type React from 'react';

import LoaderCard from '@/components/LoaderCard';
import { useTRPC } from '@/lib/trpc';

import { DAY_NAMES, DAY_ORDER } from './sub-pages/__employee-data-helpers';
import AssignedServicesCard from './sub-pages/AssignedServicesCard';
import CertificationsCard from './sub-pages/CertificationsCard';
import EducationCard from './sub-pages/EducationCard';
import EmploymentDetailsCard from './sub-pages/EmploymentDetailsCard';
import PersonalInformationCard from './sub-pages/PersonalInformationCard';
import UpcomingDaysOffCard from './sub-pages/UpcomingDaysOffCard';
import WorkingScheduleCard from './sub-pages/WorkingScheduleCard';

const MyProfile: React.FC = () => {
  const trpc = useTRPC();
  const { data, isPending } = useQuery(trpc.staffs.getMyProfile.queryOptions());

  if (isPending)
    return (
      <div className="grid place-items-center p-6">
        <LoaderCard />
      </div>
    );

  if (!data)
    return (
      <p role="alert" className="p-10 text-center">
        Could not load your staff profile.
      </p>
    );

  const {
    staff,
    workSchedules,
    daysOff,
    assignedServices,
    certifications,
    educations,
  } = data.data;

  const fullSchedule = DAY_ORDER.map((day) => {
    const schedule = workSchedules.find((row) => row.day === day);

    return { day: DAY_NAMES[day], schedule, active: !!schedule };
  });

  const today = dayjs().startOf('day');

  const upcoming = daysOff
    .filter((item) => !dayjs(item.to ?? item.from).isBefore(today))
    .sort((a, b) => dayjs(a.from).diff(b.from));

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PersonalInformationCard staff={staff} />
        <EmploymentDetailsCard staff={staff} />
      </div>
      <WorkingScheduleCard fullSchedule={fullSchedule} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <UpcomingDaysOffCard daysOff={upcoming} />
        {assignedServices && (
          <AssignedServicesCard services={assignedServices} />
        )}
        <CertificationsCard certifications={certifications} isLoading={false} />
        <EducationCard educations={educations} isLoading={false} />
      </div>
    </div>
  );
};

export default MyProfile;
