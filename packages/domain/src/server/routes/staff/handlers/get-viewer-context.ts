import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

export const handler = async ({ ctx }: HandlerType<void>) => {
  const { role, staffId, staffType, permissions } = await getViewer(ctx);

  return {
    status: 'SUCCESS' as const,
    data: { role, staffId, staffType, permissions },
    count: 1,
    endCursor: null,
  };
};
