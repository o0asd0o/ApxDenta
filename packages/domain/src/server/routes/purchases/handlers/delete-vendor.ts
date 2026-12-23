import { deleteVendorSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { deleteVendorCommand } from './db-operations/commands/vendor.command';

export const inputSchema = deleteVendorSchema;

export type DeleteVendorParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: DeleteVendorParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await deleteVendorCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
