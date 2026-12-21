import { useQuery } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

import type { PeripheralProductColumnType } from '../__types';

export const usePeripheralInventoryItemLookup = () => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      perPage: 100,
      page: 1,
    }),
  );

  const items: PeripheralProductColumnType[] = data?.data ?? [];

  return (productId: string): string | undefined => {
    const found = items.find((item) => item.id === productId);

    return found?.name;
  };
};
