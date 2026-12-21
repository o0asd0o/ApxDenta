import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getAccess } from './db-operations/queries/get-access.query';
import { getAsset } from './db-operations/queries/get-asset.query';

export const inputSchema = z.object({
  id: z.string().min(1),
  page: z.number().int().positive().default(1),
});

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const { account, history } = await getAsset(
    await getAccess(ctx, 'view'),
    input,
  );

  return {
    status: 'SUCCESS' as const,
    data: { account, activity: history.items },
    count: history.items.length,
    endCursor: null,
    hasNextPage: history.hasNextPage,
    hasPrevPage: history.hasPrevPage,
  };
};
