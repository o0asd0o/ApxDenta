import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archiveStaffByIds } from './db-operations/commands/archive-staff.command';

const inputSchema = z.object({
  staffIds: z.array(z.string()),
});

export type ArchiveStaffParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: ArchiveStaffParams) => {
  try {
    await archiveStaffByIds(ctx.db, ctx.organizationId, input.staffIds);

    return { data: null, status: 'SUCCESS' };
  } catch (error) {
    console.error('Error updating staff information:', error);
    throw errors.serverError();
  }
};

export { handler, inputSchema };
