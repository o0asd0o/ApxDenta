import type { QueryClient } from '@tanstack/react-query';

import type { useTRPC } from '@/lib/trpc';

export const invalidateStaffList = async (
  queryClient: QueryClient,
  trpc: ReturnType<typeof useTRPC>,
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: trpc.staffs.getTotalStaffs.queryKey(),
    }),
    queryClient.invalidateQueries({
      queryKey: trpc.staffs.getAllStaffs.queryKey(),
    }),
    queryClient.invalidateQueries({ queryKey: ['staffList'] }),
  ]);
};
