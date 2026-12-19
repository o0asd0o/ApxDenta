import { useTRPC } from '@/lib/trpc';
import { queryClient } from '@/providers/Root';
import { useQueryClient } from '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';
import React, { useMemo } from 'react';
import { toast } from 'sonner';
import {
  useMultiArchivePeripheralVisibility,
} from '../__common/context/context';
import {
  invalidatePeripheralInventoryQueries,
  invalidatePeripheralSetActivityQueries,
} from '../__common/queries';
import ArchiveMultipleInventoryPeripheralsDialog from '../components/ArchiveMultipleInventoryPeripheralsDialog';
import type { PeripheralProductColumnType } from '../__types';

const ArchiveMultipleInventoryPeripherals: React.FC = () => {
  const [open, setOpen, ids, callback, mode] =
    useMultiArchivePeripheralVisibility();

  const trpc = useTRPC();
  const queryClientInternal = useQueryClient();

  const isProductMode = mode === 'multi-archive-product';

  const products = useMemo<PeripheralProductColumnType[]>(() => {
    if (!isProductMode) {
      return [];
    }
    const cache = queryClientInternal.getQueryCache();
    const matching = cache.findAll({
      queryKey: trpc.peripherals.getPeripheralProducts.queryKey(),
    });
    const collected: PeripheralProductColumnType[] = [];
    for (const entry of matching) {
      const data = entry.state.data as
        | { data?: PeripheralProductColumnType[] }
        | undefined;
      if (!data?.data) {
        continue;
      }
      for (const product of data.data) {
        if (ids.includes(product.id)) {
          collected.push(product);
        }
      }
    }
    return collected;
  }, [ids, isProductMode, queryClientInternal, trpc]);

  const { mutateAsync, isPending } = useMutation(
    trpc.peripherals.archivePeripheralProducts.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          invalidatePeripheralInventoryQueries(queryClient, trpc),
          invalidatePeripheralSetActivityQueries(queryClient, trpc),
        ]);
        toast.success('Peripherals archived successfully');
        if (callback) {
          callback();
        }
      },
      onSettled: () => setOpen(false),
    }),
  );

  return (
    <ArchiveMultipleInventoryPeripheralsDialog
      loading={isPending}
      open={open && isProductMode}
      setOpen={setOpen}
      onArchive={() => {
        if (ids.length === 0) {
          return Promise.resolve();
        }
        return mutateAsync({ ids });
      }}
      products={isProductMode ? products : []}
    />
  );
};

export default ArchiveMultipleInventoryPeripherals;
