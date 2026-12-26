import { z } from 'zod';

import { ReservationStatus } from '@/db/prisma/out/enums';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getReservationHistory } from './db-operations/queries/get-reservation-history.query';

const inputSchema = z
  .object({
    from: z.date().optional(),
    until: z.date(),
    timeZone: z
      .string()
      .max(100)
      .refine((timeZone) => {
        try {
          new Intl.DateTimeFormat('en', { timeZone });

          return true;
        } catch {
          return false;
        }
      }),
    search: z.string().trim().max(200).optional(),
    staffId: z.string().optional(),
    statuses: z.array(z.nativeEnum(ReservationStatus)).optional(),
    treatmentIds: z.array(z.string()).optional(),
    timeOfDay: z.array(z.enum(['morning', 'afternoon'])).optional(),
    hasNotes: z.boolean().optional(),
    page: z.number().int().positive(),
    perPage: z.number().int().min(1).max(100),
  })
  .refine(({ from, until }) => !from || from < until, {
    message: 'End must follow start',
    path: ['until'],
  });

export type ReservationHistoryInput = z.infer<typeof inputSchema>;

const handler = async ({
  ctx,
  input,
}: HandlerType<ReservationHistoryInput>) => {
  if (!ctx.organizationId)
    throw errors.unauthorized('Missing organization context');

  const { items, ...result } = await getReservationHistory(
    ctx.db,
    ctx.organizationId,
    input,
    ctx.viewer?.permissions.billing ?? false,
  );

  return { status: 'SUCCESS' as const, data: items, ...result };
};

export { handler, inputSchema };
