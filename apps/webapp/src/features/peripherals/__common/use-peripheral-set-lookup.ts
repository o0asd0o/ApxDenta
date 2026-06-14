import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import type { PeripheralSetColumnType } from '../__set-types';

const EMPTY_ARRAY: PeripheralSetColumnType[] = [];

/**
 * Returns a function that looks up a PeripheralSet name by id from the
 * most recent managed-set list query. Used by the single-archive dialog
 * to render the set name without a second query.
 */
export const usePeripheralSetItemLookup = () => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.peripherals.getManagedPeripheralSets.queryOptions({
      perPage: 100,
      page: 1,
    }),
  );

  const items = (data?.data ?? EMPTY_ARRAY) as unknown as PeripheralSetColumnType[];

  return (peripheralSetId: string): string | undefined => {
    const found = items.find((item) => item.id === peripheralSetId);
    return found?.name;
  };
};
