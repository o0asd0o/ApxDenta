import { useQuery, useQueryClient } from '@tanstack/react-query';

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
