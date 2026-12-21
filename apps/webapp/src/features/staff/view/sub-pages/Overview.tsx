import { useQuery } from '@tanstack/react-query';
import React from 'react';

import { useTRPC } from '@/lib/trpc';

import CertificationsCard from './CertificationsCard';
import EducationCard from './EducationCard';
import OverviewStatCards from './OverviewStatCards';
import RecentActivityCard from './RecentActivityCard';
import SkillsCard from './SkillsCard';

type Props = {
  staffId: string;
  services: { id: string; name: string }[];
};

const Overview: React.FC<Props> = ({ staffId, services }) => {
  const trpc = useTRPC();

  const { data: overviewData, isLoading } = useQuery(
    trpc.staffs.getStaffOverview.queryOptions({ staffId }),
  );

  const stats = overviewData?.data.stats;
  const recentActivities = overviewData?.data.recentActivities || [];
  const certifications = overviewData?.data.certifications || [];
  const educations = overviewData?.data.educations || [];

  return (
    <div className="space-y-5">
      <OverviewStatCards stats={stats} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RecentActivityCard
            isLoading={isLoading}
            recentActivities={recentActivities}
          />
        </div>
        <div>
          <SkillsCard services={services} />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CertificationsCard
          isLoading={isLoading}
          certifications={certifications}
        />
        <EducationCard isLoading={isLoading} educations={educations} />
      </div>
    </div>
  );
};

export default Overview;
