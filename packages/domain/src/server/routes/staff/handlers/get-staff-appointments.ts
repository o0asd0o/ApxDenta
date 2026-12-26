import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStaffAppointments } from './db-operations/queries/get-staff-appointments.query';
import { requireStaff } from './db-operations/queries/require-staff.query';

const inputSchema = z.object({
  staffId: z.string(),
  page: z.number().min(1).default(1),
  perPage: z.number().min(1).max(100).default(10),
  status: z
    .enum(['PENDING', 'DONE', 'CANCELLED', 'ENCOUNTER', 'NO_SHOW'])
    .optional(),
  search: z.string().optional(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  await requireStaff(ctx, input.staffId);

  const result = await getStaffAppointments(ctx.db, {
    staffId: input.staffId,
    page: input.page,
    perPage: input.perPage,
    status: input.status,
    search: input.search,
  });

  return {
    status: 'SUCCESS' as const,
    ...result,
  };
};

export { handler, inputSchema };
