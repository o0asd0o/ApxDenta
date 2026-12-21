import { z } from 'zod';

import type { HandlerType } from '@/server/types';

const inputSchema = z.void();

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx }: Params) => {
  const result = await ctx.db
    .selectFrom('SpecialistsRecord')
    .select(['id', 'title', 'code'])
    .execute();

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
