import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { invalidatePatientsList } from '@/features/patients/__common/queries';
import { useTRPC } from '@/lib/trpc';

import { invalidateReservationLists } from '../__common/queries';

export function useReservationCheckup(
  reservationId: string,
  close: () => void,
) {
  const trpc = useTRPC();
  const client = useQueryClient();
  const checkup = trpc.reservations.getMedicalCheckup;
  const visit = { reservationId };
  const key = checkup.queryKey(visit);
  const scope = { id: `checkup:${reservationId}` };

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
          invalidateReservationLists(client, trpc),
        ]);
      },
    }),
  );

  const save = useMutation(
    trpc.reservations.saveMedicalCheckup.mutationOptions({
      scope,
      onSuccess: async () => {
        draft.reset();
        await Promise.all([
          refresh(),
          invalidateReservationLists(client, trpc),
          invalidatePatientsList(client, trpc),
          client.invalidateQueries({
            queryKey: trpc.patients.getPatientRecord.queryKey(),
          }),
        ]);
        close();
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

  return { data, isError, refetch, isFetching, draft, update, save };
}
