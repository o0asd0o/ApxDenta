import { useQueryClient } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

export function useRefreshAccounts() {
  const client = useQueryClient();
  const trpc = useTRPC();

  return () => client.invalidateQueries({ queryKey: trpc.assets.pathKey() });
}
