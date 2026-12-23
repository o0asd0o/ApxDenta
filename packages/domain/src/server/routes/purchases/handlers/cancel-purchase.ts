import { cancelPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { cancelPurchaseCommand } from './db-operations/commands/purchase.command';
import { getPurchaseById } from './db-operations/queries/get-purchase.query';

export const inputSchema = cancelPurchaseSchema;

export type CancelPurchaseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: CancelPurchaseParams) => {
  const access = await getAccess(ctx, 'update');
  const cancelled = await cancelPurchaseCommand(access, input);

  const row = await getPurchaseById(access.db, {
    id: cancelled.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Purchase', { id: cancelled.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
