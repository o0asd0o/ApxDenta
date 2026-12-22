import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { mapApiTreatmentToTreatmentOption } from '@/features/reservations/components/__helpers';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

export function useRefreshSales() {
  const trpc = useTRPC();
  const client = useQueryClient();

  return () =>
    Promise.all(
      [
        trpc.billing.pathKey(),
        trpc.assets.pathKey(),
        trpc.reservations.pathKey(),
        trpc.paymentMethods.pathKey(),
      ].map((queryKey) => client.invalidateQueries({ queryKey })),
    );
}

export function useBillingCandidates(search: string, enabled: boolean) {
  const trpc = useTRPC();
  const filter = { search: useDebouncedValue(search, 250) };

  return useQuery(
    trpc.billing.findReservations.queryOptions(filter, { enabled }),
  );
}

export function useBillTreatments(reservationId?: string) {
  const trpc = useTRPC();

  const catalog = useQuery({
    ...trpc.billing.treatments.queryOptions({
      reservationId: reservationId ?? '',
    }),
    enabled: !!reservationId,
  });

  const treatments =
    catalog.data?.data.options.map(mapApiTreatmentToTreatmentOption) ?? [];

  const base = treatments.find((item) => item.id === catalog.data?.data.baseId);

  return { base, treatments, pending: catalog.isPending };
}

export function useIssueBill(issued: (id: number) => void) {
  const trpc = useTRPC();
  const refresh = useRefreshSales();

  return useMutation(
    trpc.billing.issue.mutationOptions({
      onSuccess: async (result) => {
        await refresh();
        issued(result.data.id);
      },
      onError: (error) => toast.error(error.message),
    }),
  );
}
