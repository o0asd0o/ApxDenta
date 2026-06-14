import { useTRPC } from '@/lib/trpc';
import { queryClient } from '@/providers/Root';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { toast } from 'sonner';
import { useArchivePeripheralVisibility } from '../__common/context/context';
import {
  invalidatePeripheralSetActivityQueries,
} from '../__common/queries';
import { usePeripheralSetItemLookup } from '../__common/use-peripheral-set-lookup';
import ArchivePeripheralSetDialog from '../components/ArchivePeripheralSetDialog';

const ArchivePeripheralSet: React.FC = () => {
  const [open, setOpen, ids, callback, mode] =
    useArchivePeripheralVisibility();

  const trpc = useTRPC();
  const lookupName = usePeripheralSetItemLookup();

  const isSetMode = mode === 'archive-set';
  const setId = isSetMode ? ids.peripheralSetId : undefined;

  const { mutateAsync, isPending } = useMutation(
    trpc.peripherals.archivePeripheralSet.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
        toast.success('Peripheral Set archived successfully');
        callback?.();
      },
      onSettled: () => setOpen(false),
    }),
  );

  return (
    <ArchivePeripheralSetDialog
      loading={isPending}
      open={open && isSetMode}
      setOpen={setOpen}
      onArchive={() => {
        if (setId) {
          return mutateAsync({ id: setId });
        }
        return Promise.resolve();
      }}
      setName={setId ? lookupName(setId) : undefined}
    />
  );
};

export default ArchivePeripheralSet;