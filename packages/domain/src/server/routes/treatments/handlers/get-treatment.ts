import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import { canViewTreatmentPrices } from './__helpers';
import { getTreatmentById } from './db-operations/queries/get-treatment.query';
import { requireTreatment } from './db-operations/queries/require-treatment.query';

const inputSchema = z.object({
  id: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  const viewer = await getViewer(ctx);
  const includePricing = canViewTreatmentPrices(viewer);

  await requireTreatment(ctx, input.id);

  const result = await getTreatmentById(
    ctx.db,
    viewer.organizationId,
    input.id,
    includePricing,
  );

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
