import { useTRPC } from '@/lib/trpc';
import { useQueryClient } from '@tanstack/react-query';

export function useRefreshAccounts() {
  const client = useQueryClient();
  const trpc = useTRPC();
  return () => client.invalidateQueries({ queryKey: trpc.assets.pathKey() });
}
