import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invalidatePatientsList } from '@/features/patients/__common/queries';
import { useTRPC } from '@/lib/trpc';

import { invalidateReservationLists } from '../__common/queries';

export function useMedicalRecord(reservationId: string, close: () => void) {
  const trpc = useTRPC();
  const client = useQueryClient();
  const scope = { id: 'checkup:' + reservationId };
  const key = trpc.reservations.getMedicalCheckup.queryKey({ reservationId });

  const recordDraft = useMutation(
    trpc.reservations.saveRecordDraft.mutationOptions({
      scope,
      gcTime: 1000,
      networkMode: 'always',
      onSuccess: (_, input) => {
        toast.dismiss('record:' + reservationId);
        client.setQueryData(key, (previous) =>
          previous?.data.current?.id === input.checkupId &&
          previous.data.current.updatedAt.getTime() ===
            input.expectedUpdatedAt.getTime()
            ? {
                ...previous,
                data: { ...previous.data, recordProgress: input.progress },
              }
            : previous,
        );
      },
      onError: (error) =>
        toast.error(error.message, { id: 'record:' + reservationId }),
    }),
  );

  const refresh = async (message: string) => {
    recordDraft.reset();
    await Promise.all([
      invalidatePatientsList(client, trpc),
      client.invalidateQueries({
        queryKey: trpc.reservations.getMedicalCheckup.queryKey(),
      }),
      invalidateReservationLists(client, trpc),
      client.invalidateQueries({
        queryKey: trpc.patients.getPatientRecord.queryKey(),
      }),
    ]);
    close();
    toast.success(message);
  };

  const record = useMutation(
    trpc.reservations.saveMedicalRecord.mutationOptions({
      scope,
      onSuccess: () => refresh('Medical record saved'),
    }),
  );

  const finish = useMutation(
    trpc.reservations.finishReservation.mutationOptions({
      scope,
      onSuccess: () => refresh('Treatment finished'),
    }),
  );

  return { record, finish, recordDraft };
}
