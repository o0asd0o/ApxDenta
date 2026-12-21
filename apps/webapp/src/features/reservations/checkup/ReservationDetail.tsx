import { StackDialogDrawer } from '@/components/dialog/stacked/StackDialogDrawer';
import StackProvider, {
  useCurrentIndexAction,
} from '@/components/dialog/stacked/StackProvider';
import { useTRPC } from '@/lib/trpc';
import { Button } from '@repo/ui/components';
import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useRef } from 'react';
import { toast } from 'sonner';
import type { Reservation } from '../components/types';
import { MedicalCheckup } from './MedicalCheckup';
import { ReservationOverview } from './ReservationOverview';

type Props = {
  reservation: Reservation;
  open: boolean;
  setOpen: (open: boolean) => void;
};

export function ReservationDetail(props: Props) {
  return (
    <StackProvider stackCount={2}>
      <ReservationStack {...props} />
    </StackProvider>
  );
}

function ReservationStack({ reservation, open, setOpen }: Props) {
  const checkupTrigger = useRef<HTMLButtonElement>(null);
  const setIndex = useCurrentIndexAction('set');
  const trpc = useTRPC();
  const client = useQueryClient();
  const checkup = trpc.reservations.getMedicalCheckup;
  const visit = { reservationId: reservation.id };
  const key = checkup.queryKey(visit);
  // Preserve write order, including Done, without disabling inputs on autosave.
  const scope = { id: `checkup:${reservation.id}` };
  const writing = useIsMutating({
    predicate: (mutation) => mutation.options.scope?.id === scope.id,
  });
  const {
    data: response,
    isError,
    refetch,
    isFetching,
  } = useQuery(
    checkup.queryOptions(visit, {
      gcTime: 0,
      refetchOnMount: 'always',
      // A quick reopen after both drawers close must wait for the last blur.
      enabled: (query) => !!query.state.data || !writing,
    }),
  );
  const data = response?.data;
  const draft = useMutation(
    trpc.reservations.saveCheckupDraft.mutationOptions({
      scope,
      gcTime: 1000,
      networkMode: 'always',
      onSuccess: (_, input) => {
        toast.dismiss(scope.id);
        client.setQueryData(key, (previous) =>
          previous &&
          previous.data.current?.updatedAt.getTime() ===
            input.expectedUpdatedAt?.getTime()
            ? {
                ...previous,
                data: { ...previous.data, progress: input.progress },
              }
            : previous,
        );
      },
      onError: (error) => toast.error(error.message, { id: scope.id }),
    }),
  );
  const refresh = () =>
    client.invalidateQueries({ queryKey: checkup.queryKey() });
  const update = useMutation(
    trpc.reservations.updateReservationDetails.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          refresh(),
          client.invalidateQueries({
            queryKey: trpc.reservations.getAllReservations.queryKey(),
          }),
        ]);
      },
    }),
  );
  const save = useMutation(
    trpc.reservations.saveMedicalCheckup.mutationOptions({
      scope,
      onSuccess: async () => {
        draft.reset();
        await refresh();
        setIndex(0);
        toast.success('Medical checkup saved', {
          position: 'top-left',
          id: 'medical-checkup-saved',
          duration: 2000,
        });
      },
      onError: (error) =>
        toast.error(error.message, { position: 'top-center' }),
    }),
  );
  return (
    <StackDialogDrawer
      open={open}
      setOpen={setOpen}
      busy={save.isPending || update.isPending}
      dismissTopOnly
      stacks={[
        {
          id: 'reservation',
          title: 'Reservation details',
          rawBody: true,
          headerClassName: 'sr-only',
          // Match the overlay layer so later dialog portals can dim both drawers.
          contentClassName: 'z-50 sm:max-w-[620px]',
          component: isError ? (
            <div role="alert" className="p-6">
              Could not load reservation.{' '}
              <Button variant="secondary" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : data ? (
            <ReservationOverview
              reservation={reservation}
              data={data}
              fetching={isFetching}
              saving={update.isPending}
              error={update.error?.message}
              resetError={update.reset}
              onUpdate={(input, onSuccess) =>
                update.mutate(
                  { reservationId: reservation.id, ...input },
                  { onSuccess },
                )
              }
              onCheckup={(button) => {
                checkupTrigger.current = button;
                toast.dismiss('medical-checkup-saved');
                setIndex(1);
              }}
            />
          ) : (
            <output className="p-6 text-sm">Loading reservation…</output>
          ),
        },
        {
          id: 'checkup',
          title: 'Medical Checkup',
          contentClassName: 'z-50',
          returnFocusRef: checkupTrigger,
          rawBody: true,
          component: data ? (
            <MedicalCheckup
              data={
                (draft.isPending || draft.isError) &&
                data.current?.updatedAt.getTime() ===
                  draft.variables.expectedUpdatedAt?.getTime()
                  ? { ...data, progress: draft.variables.progress }
                  : data
              }
              reservationId={reservation.id}
              busy={save.isPending}
              onSaveDraft={draft.mutate}
              draftStatus={draft.status}
              onSave={save.mutate}
              onCancel={() => setIndex(0)}
            />
          ) : (
            <></>
          ),
        },
      ]}
    />
  );
}
