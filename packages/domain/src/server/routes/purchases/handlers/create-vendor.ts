import { createVendorSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { createVendorCommand } from './db-operations/commands/vendor.command';

export const inputSchema = createVendorSchema;

export type CreateVendorParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: CreateVendorParams) => {
  const access = await getAccess(ctx, 'create');
  const data = await createVendorCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
