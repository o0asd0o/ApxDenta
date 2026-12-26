import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useQueryState } from 'nuqs';
import React from 'react';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTRPC } from '@/lib/trpc';
import { Route } from '@/routes/_protected/(clinic)/staff-list/$staffId';

import {
  useArchiveStaffIdAction,
  useCopyStaffInviteLinkAction,
  usePendingInviteStaffId,
  useResendStaffInvitationAction,
  useUpdateStaffIdAction,
} from '../__common/context/context';
import Appointments from './sub-pages/Appointments';
import EmployeeData from './sub-pages/EmployeeData';
import Overview from './sub-pages/Overview';
import Patients from './sub-pages/Patients';
import ViewStaffHeader from './ViewStaffHeader';

const ViewStaff: React.FC = () => {
  const { staffId } = Route.useParams();
  const navigate = useNavigate();

  const trpc = useTRPC();

  const { data: routeData } = useQuery(
    trpc.staffs.getStaff.queryOptions({ id: staffId }),
  );

  const { data: servicesData } = useQuery(
    trpc.staffs.getStaffServices.queryOptions({ id: staffId }),
  );

  const [tab, setTab] = useQueryState('tab', {
    defaultValue: 'overview',
    history: 'replace',
  });

  const isMobile = useIsMobile();

  const onShowUpdateModal = useUpdateStaffIdAction();
  const onShowArchiveModal = useArchiveStaffIdAction();
  const onResendInvitation = useResendStaffInvitationAction();
  const onCopyInviteLink = useCopyStaffInviteLinkAction();
  const pendingInviteStaffId = usePendingInviteStaffId();

  const handleArchiveSuccess = () => {
    navigate({ to: '/staff-list' });
  };

  if (!routeData) {
    return <div>No staff data found.</div>;
  }

  const staff = routeData.data;

  if (staff.isArchived) {
    navigate({ to: '/staff-list' });

    return null;
  }

  const name = `${staff.firstName} ${staff.lastName}`;
  const profile = staff.avatar?.url || '/avatars/placeholder.png';

  return (
    <div className="flex flex-col h-full">
      <ViewStaffHeader
        name={name}
        profile={profile}
        staff={staff}
        staffId={staffId}
        isMobile={isMobile}
        isInviteActionPending={pendingInviteStaffId === staffId}
        onShowUpdateModal={onShowUpdateModal}
        onShowArchiveModal={onShowArchiveModal}
        onResendInvitation={onResendInvitation}
        onCopyInviteLink={onCopyInviteLink}
        onArchiveSuccess={handleArchiveSuccess}
      />
      <div className="flex-1 flex flex-col">
        <Root defaultValue={tab} onChangeTab={setTab}>
          <List>
            <ListItem value="overview">Overview</ListItem>
            <ListItem value="appointments">Appointments</ListItem>
            <ListItem value="patients">Patients</ListItem>
            <ListItem value="employee-data">Employee Data</ListItem>
          </List>
          <TabContent
            value="overview"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <Overview
              staffId={staffId}
              services={(servicesData?.data?.assignedServices || []).map(
                (s) => ({ id: s.id, name: s.name }),
              )}
            />
          </TabContent>
          <TabContent
            value="appointments"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <Appointments staffId={staffId} />
          </TabContent>
          <TabContent
            value="patients"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <Patients staffId={staffId} />
          </TabContent>
          <TabContent
            value="employee-data"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <EmployeeData staffId={staffId} />
          </TabContent>
        </Root>
      </div>
    </div>
  );
};

export default ViewStaff;
