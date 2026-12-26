import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { bookingDoctors } from './db-operations/queries/booking-options.query';

export const inputSchema = z.object({ history: z.boolean().default(false) });

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const data = await bookingDoctors(ctx, input.history);

  return {
    status: 'SUCCESS' as const,
    data,
    count: data.length,
    endCursor: null,
  };
};
