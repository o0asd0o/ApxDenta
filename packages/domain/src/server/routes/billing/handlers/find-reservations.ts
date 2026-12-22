import { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { candidates } from './db-operations/queries/sales.query';

export const inputSchema = z.object({ search: z.string().trim().max(200) });

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getAccess(ctx, 'create');

  return {
    status: 'SUCCESS' as const,
    data: await candidates(access, input.search),
  };
};
