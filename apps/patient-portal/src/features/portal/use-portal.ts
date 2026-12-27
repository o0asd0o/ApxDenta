import { useTRPC } from '@repo/browser/trpc';
import { useQueryClient } from '@tanstack/react-query';

export function usePortal() {
  const { portal } = useTRPC();
  const client = useQueryClient();

  const refresh = () =>
    client.invalidateQueries({ queryKey: portal.pathKey() });

  return { portal, refresh };
}
