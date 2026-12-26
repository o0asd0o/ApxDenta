import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getTreatmentReviews } from './db-operations/queries/get-treatment-reviews.query';
import { requireTreatment } from './db-operations/queries/require-treatment.query';

const inputSchema = z.object({
  treatmentId: z.string(),
  page: z.number().default(1),
  perPage: z.number().default(10),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  await requireTreatment(ctx, input.treatmentId);

  const reviews = await getTreatmentReviews(ctx.db, {
    treatmentId: input.treatmentId,
    page: input.page,
    perPage: input.perPage,
  });

  return {
    status: 'SUCCESS' as const,
    data: reviews,
  };
};

export { handler, inputSchema };
