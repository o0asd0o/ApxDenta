import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import {
  getCheckupContext,
  getCheckupDraft,
} from './db-operations/queries/get-medical-checkup.query';

const inputSchema = z.object({ reservationId: z.string().min(1) });

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');

  const data = await getCheckupContext(
    ctx.db,
    ctx.organizationId,
    input.reservationId,
  );

  const progress = data.editable
    ? await getCheckupDraft(
        ctx.db,
        ctx.organizationId,
        input.reservationId,
        ctx.session.user.id,
      )
    : undefined;

  return {
    status: 'SUCCESS' as const,
    data: { ...data, progress },
    count: 1,
    endCursor: null,
  };
};

export { handler, inputSchema };
