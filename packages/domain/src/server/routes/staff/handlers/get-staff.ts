import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStaffById } from './db-operations/queries/get-staff.query';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  const result = await getStaffById(ctx.db, input.id, ctx.organizationId);

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
