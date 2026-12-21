import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import React from 'react';

import { useTRPC } from '@/lib/trpc';

const PeripheralSetSeeder: React.FC = () => {
  const trpc = useTRPC();

  const queryClient = useQueryClient();

  const { data: peripheralSets, isLoading } = useQuery({
    ...trpc.peripherals.getPeripheralSets.queryOptions({}),
    enabled: import.meta.env.VITE_ENABLE_SEEDERS === '1',
  });

  const { mutate: seedPeripheralSets, isPending } = useMutation(
    trpc.seeder.seedPeripheralSets.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.peripherals.getPeripheralSets.queryKey(),
        });
        queryClient.invalidateQueries({
          queryKey: trpc.peripherals.getAvailablePeripheralSets.queryKey(),
        });
      },
    }),
  );

  if (
    import.meta.env.VITE_ENABLE_SEEDERS === '0' ||
    peripheralSets?.data.length !== 0
  ) {
    return null;
  }

  const loading = isLoading || isPending;

  return (
    <button
      className="bg-none border-none underline text-primary-400 text-sm ml-2 font-normal"
      type="button"
      onClick={() => seedPeripheralSets({})}
    >
      <>
        {!loading && 'seed'}
        {loading && <Loader2 className="animate-spin size-4" />}
      </>
    </button>
  );
};

export default PeripheralSetSeeder;
