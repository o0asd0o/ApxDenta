import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStaffDaysOff } from './db-operations/queries/get-staff-days-off.query';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  const result = await getStaffDaysOff(ctx.db, input.id);

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
