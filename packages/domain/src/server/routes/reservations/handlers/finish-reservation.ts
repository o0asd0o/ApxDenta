import {
  finishReservationSchema as inputSchema,
  type FinishReservationInput,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { finishReservation } from './db-operations/commands/medical-record.command';

type Params = HandlerType<FinishReservationInput>;

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');
  const data = await finishReservation(ctx.db, ctx.organizationId, input);

  return { status: 'SUCCESS' as const, data, count: 1, endCursor: null };
};

export { handler, inputSchema };
