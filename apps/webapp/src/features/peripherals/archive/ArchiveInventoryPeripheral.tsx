import { useTRPC } from '@/lib/trpc';
import { queryClient } from '@/providers/Root';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { toast } from 'sonner';
import { useArchivePeripheralVisibility } from '../__common/context/context';
import {
  invalidatePeripheralInventoryQueries,
  invalidatePeripheralSetActivityQueries,
} from '../__common/queries';
import ArchiveInventoryPeripheralDialog from '../components/ArchiveInventoryPeripheralDialog';
import { usePeripheralInventoryItemLookup } from '../__common/use-peripheral-inventory-lookup';

const ArchiveInventoryPeripheral: React.FC = () => {
  const [open, setOpen, ids, callback, mode] =
    useArchivePeripheralVisibility();

  const trpc = useTRPC();
  const lookupName = usePeripheralInventoryItemLookup();

  const isProductMode = mode === 'archive-product';
  const productId = isProductMode ? ids.productId : undefined;

  const { mutateAsync, isPending } = useMutation(
    trpc.peripherals.archivePeripheralProduct.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          invalidatePeripheralInventoryQueries(queryClient, trpc),
          invalidatePeripheralSetActivityQueries(queryClient, trpc),
        ]);
        toast.success('Peripheral archived successfully');
        callback?.();
      },
      onSettled: () => setOpen(false),
    }),
  );

  return (
    <ArchiveInventoryPeripheralDialog
      loading={isPending}
      open={open && isProductMode}
      setOpen={setOpen}
      onArchive={() => {
        if (productId) {
          return mutateAsync({ id: productId });
        }
        return Promise.resolve();
      }}
      productName={productId ? lookupName(productId) : undefined}
    />
  );
};

export default ArchiveInventoryPeripheral;
