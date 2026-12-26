import { useQuery } from '@tanstack/react-query';

import { useTRPC } from '@/lib/trpc';

export const useViewer = () => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.staffs.getViewerContext.queryOptions(undefined, { staleTime: 60000 }),
  );

  return data?.data;
};
