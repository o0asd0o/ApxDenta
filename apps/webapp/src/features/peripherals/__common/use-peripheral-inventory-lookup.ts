import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import type { PeripheralProductColumnType } from '../__types';

const EMPTY_ARRAY: PeripheralProductColumnType[] = [];

/**
 * Returns a function that looks up a product name by id from the most recent
 * inventory list query. Used by the single-archive dialog to render the
 * product name without a second query.
 */
export const usePeripheralInventoryItemLookup = () => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      perPage: 100,
      page: 1,
    }),
  );

  const items = (data?.data ?? EMPTY_ARRAY) as unknown as PeripheralProductColumnType[];

  return (productId: string): string | undefined => {
    const found = items.find((item) => item.id === productId);
    return found?.name;
  };
};
