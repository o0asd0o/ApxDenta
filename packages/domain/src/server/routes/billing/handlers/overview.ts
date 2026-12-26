import { z } from 'zod';

import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { totals } from './db-operations/queries/sales.query';

export const inputSchema = z.object({
  previous: z.date(),
  from: z.date(),
  until: z.date(),
});

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  const [current, previous] = await Promise.all([
    totals(access, input.from, input.until),
    totals(access, input.previous, input.from),
  ]);

  return { status: 'SUCCESS' as const, data: { current, previous } };
};
