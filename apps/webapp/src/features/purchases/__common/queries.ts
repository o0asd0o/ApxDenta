import { useQueryClient } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

export function useRefreshPurchases() {
  const client = useQueryClient();
  const trpc = useTRPC();

  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: trpc.purchases.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.expenses.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.assets.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.stocks.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.peripherals.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.dashboard.pathKey() }),
    ]);
  };
}
