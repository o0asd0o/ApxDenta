import { z } from 'zod';

import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { candidates } from './db-operations/queries/sales.query';

export const inputSchema = z.object({ search: z.string().trim().max(200) });

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  return {
    status: 'SUCCESS' as const,
    data: await candidates(access, input.search),
  };
};
