import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import { useTRPC } from '@/lib/trpc';

const QueueLabel: React.FC = () => {
  const { portal } = useTRPC();

  const { data } = useQuery(
    portal.pendingCount.queryOptions(undefined, {
      refetchInterval: 30000,
      refetchOnMount: 'always',
    }),
  );

  return <>Patient requests{data ? ' (' + data + ')' : ''}</>;
};

export default QueueLabel;
