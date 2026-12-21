import { z } from 'zod';

import type { HandlerType } from '@/server/types';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  const result = await ctx.db
    .selectFrom('DayOff')
    .selectAll()
    .where('DayOff.id', '=', input.id)
    .executeTakeFirstOrThrow();

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
