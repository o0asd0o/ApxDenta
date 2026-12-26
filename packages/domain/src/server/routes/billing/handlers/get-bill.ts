import { billKey } from '@repo/schemas';
import type { z } from 'zod';

import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { bill } from './db-operations/queries/bill.query';

export const inputSchema = billKey;

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  return { status: 'SUCCESS' as const, data: await bill(access, input.billId) };
};
