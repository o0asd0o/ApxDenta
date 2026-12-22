import { payBillInput } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { addHistory } from './db-operations/commands/billing.command';

export const inputSchema = payBillInput;

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getAccess(ctx, 'update');

  return {
    status: 'SUCCESS' as const,
    data: await addHistory(access, input, ctx.session?.user.name ?? 'Staff'),
  };
};
