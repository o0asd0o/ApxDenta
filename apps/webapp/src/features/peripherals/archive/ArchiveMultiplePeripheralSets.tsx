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
  invalidatePeripheralSetActivityQueries,
} from '../__common/queries';
import ArchiveMultiplePeripheralSetsDialog from '../components/ArchiveMultiplePeripheralSetsDialog';
import type { PeripheralSetColumnType } from '../__set-types';

const ArchiveMultiplePeripheralSets: React.FC = () => {
  const [open, setOpen, ids, callback, mode] =
    useMultiArchivePeripheralVisibility();

  const trpc = useTRPC();
  const queryClientInternal = useQueryClient();

  const isSetMode = mode === 'multi-archive-set';

  const sets = useMemo<PeripheralSetColumnType[]>(() => {
    if (!isSetMode) {
      return [];
    }
    const cache = queryClientInternal.getQueryCache();
    const matching = cache.findAll({
      queryKey: trpc.peripherals.getManagedPeripheralSets.queryKey(),
    });
    const collected: PeripheralSetColumnType[] = [];
    for (const entry of matching) {
      const data = entry.state.data as
        | { data?: PeripheralSetColumnType[] }
        | undefined;
      if (!data?.data) {
        continue;
      }
      for (const set of data.data) {
        if (ids.includes(set.id)) {
          collected.push(set);
        }
      }
    }
    return collected;
  }, [ids, isSetMode, queryClientInternal, trpc]);

  const { mutateAsync, isPending } = useMutation(
    trpc.peripherals.archivePeripheralSets.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
        toast.success('Peripheral Sets archived successfully');
        if (callback) {
          callback();
        }
      },
      onSettled: () => setOpen(false),
    }),
  );

  return (
    <ArchiveMultiplePeripheralSetsDialog
      loading={isPending}
      open={open && isSetMode}
      setOpen={setOpen}
      onArchive={() => {
        if (ids.length === 0) {
          return Promise.resolve();
        }
        return mutateAsync({ ids });
      }}
      sets={isSetMode ? sets : []}
    />
  );
};

export default ArchiveMultiplePeripheralSets;