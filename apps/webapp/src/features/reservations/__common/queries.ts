import type { QueryClient } from '@tanstack/react-query';

import type { useTRPC } from '@/lib/trpc';

export const invalidateReservationLists = (
  client: QueryClient,
  trpc: ReturnType<typeof useTRPC>,
) =>
  Promise.all([
    client.invalidateQueries({ queryKey: trpc.notifications.pathKey() }),
    client.invalidateQueries({ queryKey: trpc.dashboard.pathKey() }),
    client.invalidateQueries({
      queryKey: trpc.reservations.getReservation.queryKey(),
    }),
    client.invalidateQueries({
      queryKey: trpc.reservations.getAllReservations.queryKey(),
    }),
    client.invalidateQueries({
      queryKey: trpc.reservations.getReservationHistory.queryKey(),
    }),
  ]);
