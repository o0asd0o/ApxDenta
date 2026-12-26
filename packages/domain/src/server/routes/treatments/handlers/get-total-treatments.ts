import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import { getAllTreatmentCount } from './db-operations/queries/get-total-treatments.query';

const inputSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
  assignedOnly: z.boolean().optional(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: Params) => {
  const viewer = await getViewer(ctx);

  if (input.assignedOnly && !viewer.staffId) {
    return { status: 'SUCCESS' as const, data: 0 };
  }

  const result = await getAllTreatmentCount(
    ctx.db,
    viewer.organizationId,
    input.status,
    input.assignedOnly ? (viewer.staffId ?? undefined) : undefined,
  );

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
