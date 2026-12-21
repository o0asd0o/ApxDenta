import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getAccess } from './db-operations/queries/get-access.query';
import { getAllAssets } from './db-operations/queries/get-all-assets.query';

export const inputSchema = z.object({});

export const handler = async ({
  ctx,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const data = await getAllAssets(await getAccess(ctx, 'view'));

  return {
    status: 'SUCCESS' as const,
    data,
    count: data.accounts.length,
    endCursor: null,
  };
};
