import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useQueryState } from 'nuqs';
import React from 'react';
import { toast } from 'sonner';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTRPC } from '@/lib/trpc';
import { queryClient } from '@/providers/Root';
import { Route } from '@/routes/_protected/(clinic)/treatments/$treatmentId';

import {
  useArchiveTreatmentIdAction,
  useUpdateTreatmentIdAction,
} from '../__common/context/context';
import { invalidateTreatmentList } from '../__common/queries';
import type { TreatmentColumnType } from '../__types';
import ArchiveTreatment from '../archive/ArchiveTreatment';
import UpdateTreatment from '../update/UpdateTreatment';
import OverviewTab from './sub-pages/OverviewTab';
import RatingsTab from './sub-pages/RatingsTab';
import ReviewsTab from './sub-pages/ReviewsTab';
import VisitsTab from './sub-pages/VisitsTab';
import ViewTreatmentBreadcrumb from './ViewTreatmentBreadcrumb';
import ViewTreatmentHeader from './ViewTreatmentHeader';
import ViewTreatmentStats from './ViewTreatmentStats';

const ViewTreatmentContent: React.FC = () => {
  const { treatmentId } = Route.useParams();
  const navigate = useNavigate();

  const trpc = useTRPC();

  const { data: routeData } = useQuery(
    trpc.treatments.getTreatment.queryOptions({ id: treatmentId }),
  );

  const [tab, setTab] = useQueryState('tab', {
    defaultValue: 'overview',
    history: 'replace',
  });

  const isMobile = useIsMobile();

  const onShowUpdateModal = useUpdateTreatmentIdAction();
  const onShowArchiveModal = useArchiveTreatmentIdAction();

  const { mutateAsync: duplicateTreatment, isPending: isDuplicating } =
    useMutation(
      trpc.treatments.duplicateTreatment.mutationOptions({
        onSuccess: async (data) => {
          await invalidateTreatmentList(queryClient, trpc);
          toast.success('Treatment duplicated successfully');
          navigate({
            to: '/treatments/$treatmentId',
            params: { treatmentId: data.id },
          });
        },
        onError: () => {
          toast.error('Failed to duplicate treatment');
        },
      }),
    );

  const handleArchiveSuccess = () => {
    navigate({ to: '/treatments' });
  };

  if (!routeData) {
    return <div>No treatment data found.</div>;
  }

  const treatment = routeData.data;
  const totalPrice = treatment.pricePerDuration * treatment.duration;
  const duration = treatment.averageDuration || treatment.duration;

  const visits =
    treatment.visitType === 'SINGLE_VISIT'
      ? '1'
      : treatment.visits?.length || 0;

  const componentsCount = treatment.components?.length || 0;

  const handleArchive = () => {
    onShowArchiveModal?.(
      {
        id: treatmentId,
        name: treatment.name,
        category: treatment.category,
        visitType: treatment.visitType,
        duration: treatment.duration,
        pricePerDuration: treatment.pricePerDuration,
        organizationId: treatment.organizationId,
        unit: treatment.unit,
        averageDuration: treatment.averageDuration,
        startingPrice: null,
        totalReviews: null,
        averageRating: null,
        createdAt: treatment.createdAt,
        updatedAt: treatment.updatedAt,
        status: treatment.status,
        description: treatment.description || '',
        isArchived: treatment.isArchived || false,
      } as TreatmentColumnType,
      handleArchiveSuccess,
    );
  };

  return (
    <div>
      <ViewTreatmentBreadcrumb />

      <div>
        <div className="p-5 pb-0">
          <ViewTreatmentHeader
            treatment={treatment}
            isMobile={isMobile}
            isDuplicating={isDuplicating}
            onEdit={() =>
              onShowUpdateModal?.({
                treatmentId,
                name: treatment.name,
              })
            }
            onDuplicate={() => duplicateTreatment({ treatmentId })}
            onArchive={handleArchive}
          />
          <ViewTreatmentStats
            totalPrice={totalPrice}
            duration={duration}
            visits={visits}
            componentsCount={componentsCount}
          />
        </div>

        <Root
          defaultValue={tab || 'overview'}
          onChangeTab={(value) => {
            if (value) setTab(value);
          }}
        >
          <List>
            <ListItem value="overview">Overview</ListItem>
            <ListItem value="visits">
              Visits{' '}
              {treatment.visitType === 'MULTIPLE_VISIT' &&
                `(${treatment.visits?.length || 0})`}
            </ListItem>
            <ListItem value="ratings">Ratings</ListItem>
            <ListItem value="reviews">Reviews</ListItem>
          </List>

          <TabContent
            value="overview"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <OverviewTab treatment={treatment} />
          </TabContent>

          <TabContent
            value="visits"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <VisitsTab treatment={treatment} />
          </TabContent>

          <TabContent
            value="ratings"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <RatingsTab treatmentId={treatmentId} />
          </TabContent>

          <TabContent
            value="reviews"
            className="py-5 gap-5 flex flex-col bg-sidebar flex-1"
          >
            <ReviewsTab treatmentId={treatmentId} />
          </TabContent>
        </Root>
      </div>
      <UpdateTreatment />
      <ArchiveTreatment />
    </div>
  );
};

export default ViewTreatmentContent;
