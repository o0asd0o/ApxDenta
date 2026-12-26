import { salesInput } from '@repo/schemas';
import type { z } from 'zod';

import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { sales } from './db-operations/queries/sales.query';

export const inputSchema = salesInput;

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  return {
    status: 'SUCCESS' as const,
    ...(await sales(access, input)),
    endCursor: null,
  };
};
