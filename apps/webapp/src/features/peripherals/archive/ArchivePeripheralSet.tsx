import { useMutation, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useArchivePeripheralVisibility } from '../__common/context/context';
import { invalidatePeripheralSetActivityQueries } from '../__common/queries';
import type { PeripheralSetColumnType } from '../__set-types';
import ArchivePeripheralSetDialog from '../components/ArchivePeripheralSetDialog';

type Props = {
  rows: PeripheralSetColumnType[];
};

const ArchivePeripheralSet: React.FC<Props> = ({ rows }) => {
  const queryClient = useQueryClient();
  const [open, setOpen, ids, callback, mode] = useArchivePeripheralVisibility();

  const trpc = useTRPC();

  const isSetMode = mode === 'archive-set';
  const setId = isSetMode ? ids.peripheralSetId : undefined;

  const { mutate, isPending } = useMutation(
    trpc.peripherals.archivePeripheralSet.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
        toast.success('Peripheral Set archived successfully');
        callback?.();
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
        if (setId) mutate({ id: setId });
      }}
      sets={rows.filter((row) => row.id === setId)}
    />
  );
};

export default ArchivePeripheralSet;
