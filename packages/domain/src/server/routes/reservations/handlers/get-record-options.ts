import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getRecordOptions } from './db-operations/queries/get-record-options.query';

const inputSchema = z.void();

type Params = HandlerType<void>;

const handler = async ({ ctx }: Params) => {
  if (!ctx.organizationId)
    throw errors.unauthorized('Missing organization context');
  const data = await getRecordOptions(ctx.db, ctx.organizationId);

  return { status: 'SUCCESS' as const, data, count: 1, endCursor: null };
};

export { handler, inputSchema };
