import { updateBankAccountPaymentMethodSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { updateBankAccountCommand } from './db-operations/commands/save-payment-method.command';
import { getPaymentMethodAccess } from './db-operations/queries/get-access.query';

const inputSchema = updateBankAccountPaymentMethodSchema;

export type UpdateBankAccountProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: UpdateBankAccountProps) => {
  const access = await getPaymentMethodAccess(ctx, 'manage');
  const data = await updateBankAccountCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
    endCursor: null,
    count: 1,
  };
};

export { handler, inputSchema };
