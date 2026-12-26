import { issueBillInput } from '@repo/schemas';
import type { z } from 'zod';

import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { issueBill } from './db-operations/commands/billing.command';

export const inputSchema = issueBillInput;

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  return { status: 'SUCCESS' as const, data: await issueBill(access, input) };
};
