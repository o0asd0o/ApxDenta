import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getBillingAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import {
  reservations,
  treatmentOptions,
} from './db-operations/queries/sales.query';

export const inputSchema = z.object({ reservationId: z.string().min(1) });

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const access = await getBillingAccess(ctx);

  const visit = await reservations(access, '')
    .where('r.id', '=', input.reservationId)
    .select(['r.initialTreatmentId', 'r.staffId'])
    .executeTakeFirst();

  if (!visit) throw errors.notFound('Reservation');

  const options = await treatmentOptions(access, visit).execute();

  return {
    status: 'SUCCESS' as const,
    data: { baseId: visit.initialTreatmentId, options },
  };
};
