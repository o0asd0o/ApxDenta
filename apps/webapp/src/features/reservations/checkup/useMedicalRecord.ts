import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invalidatePatientsList } from '@/features/patients/__common/queries';
import { useTRPC } from '@/lib/trpc';

export function useMedicalRecord(reservationId: string, close: () => void) {
  const trpc = useTRPC();
  const client = useQueryClient();
  const scope = { id: 'checkup:' + reservationId };

  const refresh = async (message: string) => {
    await Promise.all([
      invalidatePatientsList(client, trpc),
      client.invalidateQueries({
        queryKey: trpc.reservations.getMedicalCheckup.queryKey(),
      }),
      client.invalidateQueries({
        queryKey: trpc.reservations.getAllReservations.queryKey(),
      }),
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

  return { record, finish };
}
