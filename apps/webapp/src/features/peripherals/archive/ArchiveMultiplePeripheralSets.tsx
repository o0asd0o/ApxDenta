import { useMutation, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useMultiArchivePeripheralVisibility } from '../__common/context/context';
import { invalidatePeripheralSetActivityQueries } from '../__common/queries';
import type { PeripheralSetColumnType } from '../__set-types';
import ArchivePeripheralSetDialog from '../components/ArchivePeripheralSetDialog';

type Props = {
  rows: PeripheralSetColumnType[];
};

const ArchiveMultiplePeripheralSets: React.FC<Props> = ({ rows }) => {
  const queryClient = useQueryClient();

  const [open, setOpen, ids, callback, mode] =
    useMultiArchivePeripheralVisibility();

  const trpc = useTRPC();
  const isSetMode = mode === 'multi-archive-set';
  const sets = rows.filter((row) => ids.includes(row.id));

  const { mutate, isPending } = useMutation(
    trpc.peripherals.archivePeripheralSets.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
        toast.success('Peripheral Sets archived successfully');

        if (callback) {
          callback();
        }

        setOpen(false);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  return (
    <ArchivePeripheralSetDialog
      loading={isPending}
      open={open && isSetMode}
      setOpen={setOpen}
      onArchive={() => {
        if (sets.length) mutate({ ids: sets.map((set) => set.id) });
      }}
      sets={isSetMode ? sets : []}
    />
  );
};

export default ArchiveMultiplePeripheralSets;
