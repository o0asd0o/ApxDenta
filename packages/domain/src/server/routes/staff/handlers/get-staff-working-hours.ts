import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStaffWorkingHours } from './db-operations/queries/get-working-hours.query';
import { requireStaff } from './db-operations/queries/require-staff.query';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  await requireStaff(ctx, input.id);

  const result = await getStaffWorkingHours(ctx.db, input.id);

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
