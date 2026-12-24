import { useQueryClient } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

export function useRefreshExpenses() {
  const client = useQueryClient();
  const trpc = useTRPC();

  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: trpc.expenses.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.purchases.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.assets.pathKey() }),
      client.invalidateQueries({ queryKey: trpc.dashboard.pathKey() }),
    ]);
  };
}
