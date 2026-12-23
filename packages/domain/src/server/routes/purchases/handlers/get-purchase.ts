import { getPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getPurchaseById } from './db-operations/queries/get-purchase.query';

export const inputSchema = getPurchaseSchema;

export type GetPurchaseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: GetPurchaseParams) => {
  const access = await getAccess(ctx, 'view');

  const data = await getPurchaseById(access.db, {
    id: input.id,
    organizationId: access.organizationId,
  });

  if (!data) {
    throw errors.notFound('Purchase', { id: input.id });
  }

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
