import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import {
  decorateManagedPeripheralSet,
  getManagedPeripheralSet,
} from './db-operations/queries/get-managed-peripheral-set.query';

const inputSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export type GetManagedPeripheralSetParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: GetManagedPeripheralSetParams) => {
  const row = await getManagedPeripheralSet(ctx.db, {
    id: input.id,
    organizationId: ctx.organizationId as string,
  });

  if (!row) {
    throw errors.notFound('PeripheralSet', { id: input.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: decorateManagedPeripheralSet(row),
  };
};

export { handler, inputSchema };
