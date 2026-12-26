import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getTreatmentById } from './db-operations/queries/get-treatment.query';
import { requireTreatment } from './db-operations/queries/require-treatment.query';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  await requireTreatment(ctx, input.id);

  const result = await getTreatmentById(ctx.db, input.id);

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
