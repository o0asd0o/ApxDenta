import { useQueryClient } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

export function useRefreshPaymentMethods() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: trpc.paymentMethods.pathKey(),
    });
}
