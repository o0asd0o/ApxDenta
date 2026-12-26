import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getFinanceAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import {
  getCheckupContext,
  getCheckupDraft,
  getRecordDraft,
} from './db-operations/queries/get-medical-checkup.query';

const inputSchema = z.object({ reservationId: z.string().min(1) });

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');

  const data = await getCheckupContext(
    ctx.db,
    ctx.organizationId,
    input.reservationId,
  );

  const active =
    data.reservation.status === 'PENDING' ||
    data.reservation.status === 'ENCOUNTER';

  const [progress, recordProgress, finance] = await Promise.all([
    data.editable
      ? getCheckupDraft(
          ctx.db,
          ctx.organizationId,
          input.reservationId,
          ctx.session.user.id,
        )
      : undefined,
    active && data.current
      ? getRecordDraft(
          ctx.db,
          ctx.organizationId,
          data.current.id,
          ctx.session.user.id,
        )
      : undefined,
    getFinanceAccess(ctx, 'billing'),
  ]);

  const billingAccess = finance && {
    canCreate: finance.canCreate,
    canUpdate: finance.canUpdate,
  };

  const bills = (finance ? data.bills : []).map((bill) => ({
    ...bill,
    amount: finance ? bill.amount : null,
  }));

  return {
    status: 'SUCCESS' as const,
    data: { ...data, bills, progress, recordProgress, billingAccess },
    count: 1,
    endCursor: null,
  };
};

export { handler, inputSchema };
