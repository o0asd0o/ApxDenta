import { createBankAccountPaymentMethodSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { createBankAccountCommand } from './db-operations/commands/save-payment-method.command';
import { getPaymentMethodAccess } from './db-operations/queries/get-access.query';

const inputSchema = createBankAccountPaymentMethodSchema;

export type CreateBankAccountProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: CreateBankAccountProps) => {
  const access = await getPaymentMethodAccess(ctx, 'manage');
  const data = await createBankAccountCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
    endCursor: null,
    count: 1,
  };
};

export { handler, inputSchema };
