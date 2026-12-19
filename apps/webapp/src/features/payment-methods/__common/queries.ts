import { useTRPC } from '@/lib/trpc';
import { useQueryClient } from '@tanstack/react-query';

export function useRefreshPaymentMethods() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: trpc.paymentMethods.pathKey(),
    });
}
