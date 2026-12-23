import { updatePurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { updatePurchaseCommand } from './db-operations/commands/purchase.command';
import { getPurchaseById } from './db-operations/queries/get-purchase.query';

export const inputSchema = updatePurchaseSchema;

export type UpdatePurchaseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: UpdatePurchaseParams) => {
  const access = await getAccess(ctx, 'update');
  const updated = await updatePurchaseCommand(access, input);

  const row = await getPurchaseById(access.db, {
    id: updated.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Purchase', { id: updated.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
