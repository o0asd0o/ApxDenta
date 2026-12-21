import { updateCashPaymentMethodSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { updateCashPaymentMethodCommand } from './db-operations/commands/save-payment-method.command';
import { getPaymentMethodAccess } from './db-operations/queries/get-access.query';

const inputSchema = updateCashPaymentMethodSchema;

export type UpdateCashPaymentMethodProps = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: UpdateCashPaymentMethodProps) => {
  const access = await getPaymentMethodAccess(ctx, 'manage');
  const data = await updateCashPaymentMethodCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
    endCursor: null,
    count: 1,
  };
};

export { handler, inputSchema };
