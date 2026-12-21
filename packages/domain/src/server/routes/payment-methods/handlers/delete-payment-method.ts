import { deletePaymentMethodSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { deletePaymentMethodCommand } from './db-operations/commands/delete-payment-method.command';
import { getPaymentMethodAccess } from './db-operations/queries/get-access.query';

const inputSchema = deletePaymentMethodSchema;

export type DeletePaymentMethodProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: DeletePaymentMethodProps) => {
  const access = await getPaymentMethodAccess(ctx, 'manage');
  const data = await deletePaymentMethodCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
    endCursor: null,
    count: 1,
  };
};

export { handler, inputSchema };
